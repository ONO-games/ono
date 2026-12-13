import {DurableObject} from 'cloudflare:workers'
import G from '../../public/game.js'
import Audit from '../../public/audit.js'
import Proof from '../../public/crypto.js'

// Same table rules as server.js. One Durable Object per room code.
const TURN=25000,BOT_TURN=1050,ROOM_IDLE=900000,ROOM_UNSTARTED=1800000,ROOM_FINISHED=600000
// A seat with no request and no live-connection ping for 15s has closed or lost the app,
// so its turns use the bot delay instead of stalling the table for 25s each.
const AWAY=15000

const LIVE_ACTIONS=new Set(['state','entropy','start','move','leave'])
class UserError extends Error{constructor(m,status=400){super(m);this.status=status}}
const fail=(m,status)=>{throw new UserError(m,status)}
const randomHex=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,'0')).join('')
function closeSocket(ws,code,reason){
 try{ws.close(code,reason)}catch(e){console.warn('Socket close failed:',e.message)}
}
function send(ws,value){
 try{ws.send(JSON.stringify(value))}catch(e){console.warn('Socket send failed:',e.message)}
}
// Clients that already hold a prefix of the transcript send its length and receive
// only the new steps and slot commitments.
function auditFor(r,have){
 const a=r.g?.record
 if(!a)return {}
 const [s,c]=Array.isArray(have)?have:[]
 if(!Number.isInteger(s)||!Number.isInteger(c)||s<0||c<0||s>a.steps.length||c>a.cards.length)return {audit:a}
 return {audit:{...a,steps:a.steps.slice(s),cards:a.cards.slice(c)},from:[s,c]}
}
// Rooms are saved as their inputs plus the list of moves. Rebuilding replays those moves
// through the same engine, which regenerates identical proofs, so a restart or a code
// deploy does not end live tables.
function restore(meta){
 const {moves,...r}=meta
 if(r.dealt){
  const {players,inputs,cards}=r.dealt
  const g=Audit.start(players,r.code,r.secret,inputs,r.options,cards)
  for(const [i,index,called] of moves)if(!G.move(g,i,index,called))throw Error('Saved move no longer applies')
  r.members.forEach((m,i)=>{g.players[i].bot=m.bot})
  r.g=g
 }
 r.last=Date.now()
 return r
}

export class Room extends DurableObject{
 constructor(ctx,env){
  super(ctx,env)
  this.r=null;this.dirty=false;this.closing=false;this.serving=null;this.alarmAt=null
  // Clients ping every 5s. The runtime answers without waking this object and records
  // the time, which counts as presence for the away rule.
  ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))
  ctx.blockConcurrencyWhile(async()=>{
   this.alarmAt=await ctx.storage.getAlarm()
   const meta=await ctx.storage.get('room')
   if(!meta)return
   try{this.r=restore(meta)}
   catch(e){console.error('Discarding room that failed to restore',meta.code,e);this.closing=true;await this.commit()}
  })
 }

 // RPC from the Worker: create, join or quick-join this room.
 async enter(s,o){
  return this.run(()=>{
   if(o.create){
    if(this.r)fail('Room code in use.',409)
    this.init(o)
   }else if(!this.r){
    if(!o.quick)fail('Room not found.')
    this.init(o)
   }
   const r=this.r,now=Date.now()
   if(!o.quick&&r.options.stake&&o.acceptStake!==r.options.stake&&!r.members.some(m=>m.uid===s.uid))return {entryQuote:r.options}
   if(o.quick&&(o.options.stake!==r.options.stake||!r.quick||r.g||r.start<=now+500))fail('Table already full or playing.',409)
   if(r.members.some(m=>m.uid===s.uid&&m.bot))fail('You already left this game.')
   if(!r.members.some(m=>m.uid===s.uid)){
    if(r.g||r.members.length>=4)fail('Table already full or playing.',409)
    r.members.push({uid:s.uid,name:s.name,bot:false,seen:now});this.dirty=true
   }
   return this.handle({action:'join'},s)
  })
 }
 // RPC from the Worker: a table action over HTTP (fallback when no live connection).
 async api(b,s){return this.run(()=>this.handle(b,s))}
 // RPC from the Worker: the account entered another table.
 async leaveUid(uid){
  return this.run(()=>{
   const r=this.r
   if(!r||r.g&&r.g.winner!==null)return {}
   const i=r.members.findIndex(m=>m.uid===uid&&!m.bot)
   if(i>=0)this.leaveSeat(i)
   return {}
  })
 }

 init(o){
  const now=Date.now(),secret=randomHex(24)
  this.r={code:o.code,options:o.options,secret,prior:Proof.hash('before',o.code,secret),members:[],quick:!!o.quick,created:now,start:o.quick?o.quick.start:now+10000,last:now}
  this.dirty=true
 }
 handle(b,s){
  const r=this.r
  if(!r)fail('Room closed.')
  const i=r.members.findIndex(m=>m.uid===s.uid)
  if(i<0||r.members[i].bot)fail('You left the table.')
  const now=Date.now()
  r.members[i].seen=now
  if(b.action==='leave'){this.leaveSeat(i);return {}}
  if(!r.g&&b.action==='entropy'&&!r.members[i].nonce&&typeof b.nonce==='string'&&/^[0-9a-f]{64}$/.test(b.nonce)){r.members[i].nonce=b.nonce;this.dirty=true}
  r.last=now
  this.guard(()=>this.tick(now))
  if(!this.r)fail('Room closed.')
  const seat=r.members.findIndex(m=>m.uid===s.uid)
  if(seat<0)fail('Room closed.')
  const ready=r.members.every(m=>m.nonce||m.bot)
  if(ready&&b.action==='start'&&!r.g&&!r.quick&&seat===0&&r.members.length>=(r.options.team?4:2))this.guard(()=>this.begin())
  if(b.action==='state'&&r.g&&r.g.seq===b.seen&&JSON.stringify(b.bots)===JSON.stringify(r.members.map(m=>m.bot)))return {same:true,ms:r.deadline-now}
  let rejected=false
  if(b.action==='move'){
   if(r.g&&b.seq===r.g.seq&&this.guard(()=>G.move(r.g,seat,b.index,b.called===true))){if(b.index>=-1)this.schedule();this.dirty=true}
   else rejected=true
  }
  return this.view(seat,b.have,rejected)
 }
 view(seat,have,rejected){
  const r=this.r,now=Date.now()
  return {code:r.code,options:r.options,rejected,ready:r.members.every(m=>m.nonce||m.bot),prior:r.prior,...auditFor(r,have),me:seat,quick:r.quick,names:r.members.map(m=>m.name),ms:(r.g?r.deadline:r.start)-now,game:r.g?G.view(r.g,seat):null}
 }
 // A throw inside the engine or proof code can leave the game half-updated.
 // Close the room rather than keep serving an inconsistent table.
 guard(step){
  try{return step()}catch(e){
   console.error('Closing room',this.r?.code,'after internal error:',e&&e.stack||e)
   this.r=null;this.closing=true
   fail('Room closed.')
  }
 }
 schedule(){
  const r=this.r
  r.turnAt=Date.now();r.deadline=r.turnAt+(r.g.players[r.g.turn].bot?(r.g.pending==null?BOT_TURN:2000):TURN)
  if(r.g.winner!==null&&!r.endedAt)r.endedAt=Date.now()
 }
 begin(){
  const r=this.r,inputs=r.members.map(m=>m.nonce||'bot')
  r.g=Audit.start(r.members,r.code,r.secret,inputs,r.options)
  r.dealt={players:r.members.map(({name,bot})=>({name,bot})),inputs,cards:r.g.record.cards.slice()}
  this.schedule();this.dirty=true
 }
 lastSeen(m){
  let t=m.seen||0
  for(const ws of this.ctx.getWebSockets(m.uid)){
   const ping=this.ctx.getWebSocketAutoResponseTimestamp(ws)
   if(ping)t=Math.max(t,ping.getTime())
  }
  return t
 }
 tick(now){
  const r=this.r
  if(!r.g&&r.quick&&(now>=r.start||r.members.length===4&&r.members.every(m=>m.nonce))){
   if(now<r.start+2500&&r.members.some(m=>!m.nonce))return
   r.members=r.members.filter(m=>m.nonce)
   if(!r.members.length){this.r=null;this.closing=true;return}
   if(r.members.length<4)r.members.push(...G.botLineup(r.members,4-r.members.length))
   this.begin()
  }
  if(!r.g||r.g.winner!==null)return
  const seat=r.members[r.g.turn]
  if(!seat.bot&&now-this.lastSeen(seat)>AWAY)r.deadline=Math.min(r.deadline,Math.max(r.turnAt+BOT_TURN,now))
  const catcher=G.botCatcher(r.g)
 if(catcher>=0&&now>=r.turnAt+1500){
  G.move(r.g,catcher,-3);r.deadline=Math.max(r.deadline,now+750)
  this.dirty=true
  return
 }
 if(now>=r.deadline){G.auto(r.g,r.g.players[r.g.turn].bot&&Math.random()>.22);this.schedule();this.dirty=true}
 }
 leaveSeat(i){
  const r=this.r
  if(!r.g)r.members.splice(i,1)
  else{r.members[i].bot=r.g.players[i].bot=true;if(r.g.turn===i&&r.g.winner===null)this.schedule()}
  this.dirty=true
  if(r.members.every(p=>p.bot)){this.r=null;this.closing=true}
 }
 expired(now){
  const r=this.r
  if(now-r.last>ROOM_IDLE)return true
  if(!r.g)return now-r.created>ROOM_UNSTARTED
  return r.g.winner!==null&&now-r.endedAt>ROOM_FINISHED
 }
 // The next moment this room must act: turn deadline, away check, quick start or expiry.
 wake(){
  const r=this.r,now=Date.now()
  let t=r.last+ROOM_IDLE
  if(!r.g){
   t=Math.min(t,r.created+ROOM_UNSTARTED)
   if(r.quick)t=Math.min(t,now<r.start?r.start:r.start+2500)
  }else if(r.g.winner!==null)t=Math.min(t,r.endedAt+ROOM_FINISHED)
  else{
   t=Math.min(t,r.deadline)
   if(G.botCatcher(r.g)>=0)t=Math.min(t,r.turnAt+1500)
   const m=r.members[r.g.turn]
   // Present seats are re-checked when they would turn away; seats already away move
   // at the bot delay (same rule as tick).
   if(!m.bot){const away=this.lastSeen(m)+AWAY;t=Math.min(t,away>=now?away+50:Math.max(r.turnAt+BOT_TURN,now))}
  }
  return Math.max(t,now+50)
 }
 async run(step){
  let res
  try{res={status:200,body:step()}}
  catch(e){
   if(!(e instanceof UserError)){
    console.error('Room',this.r?.code,'request failed:',e&&e.stack||e)
    return {status:500,body:{error:'Request failed. Please retry.'}}
   }
   res={status:e.status,body:{error:e.message}}
  }
  await this.commit()
  return res
 }
 // Persist, push to live connections and re-arm the alarm after any change.
 async commit(force=false){
  if(this.closing){
   this.closing=false;this.dirty=false
   for(const ws of this.ctx.getWebSockets())closeSocket(ws,4000,'Room closed.')
   await this.ctx.storage.deleteAlarm();this.alarmAt=null
   await this.ctx.storage.deleteAll()
   return
  }
  if(!this.r)return
  const changed=this.dirty
  if(changed){
   this.dirty=false
   const {g,...meta}=this.r
   meta.moves=g?g.record.steps.map(s=>[s.i,s.index,!!s.called]):[]
   await this.ctx.storage.put('room',meta)
   this.broadcast()
  }
  const at=this.wake()
  if(changed||force||this.alarmAt==null||at<this.alarmAt-50){await this.ctx.storage.setAlarm(at);this.alarmAt=at}
 }
 async alarm(){
  this.alarmAt=null
  if(!this.r)return
  const now=Date.now()
  if(this.expired(now)){this.r=null;this.closing=true;await this.commit();return}
  try{this.guard(()=>this.tick(now))}
  catch(e){if(!(e instanceof UserError))throw e}
  await this.commit(true)
 }

 // Live connections. The Worker has verified the session and passes the account id.
 async fetch(req){
  if(req.headers.get('upgrade')?.toLowerCase()!=='websocket')return new Response('Expected a WebSocket upgrade.',{status:426})
  const uid=req.headers.get('x-ono-uid'),r=this.r
  const seat=r&&uid?r.members.findIndex(m=>m.uid===uid&&!m.bot):-1
  if(seat<0)return new Response(r?'You left the table.':'Room closed.',{status:404})
  for(const old of this.ctx.getWebSockets(uid))closeSocket(old,4001,'Replaced by a newer connection')
  const [client,server]=Object.values(new WebSocketPair())
  this.ctx.acceptWebSocket(server,[uid])
  const url=new URL(req.url),s=Number(url.searchParams.get('s')),c=Number(url.searchParams.get('c'))
  r.members[seat].seen=Date.now()
  this.push(server,{uid,have:url.searchParams.has('s')?[s,c]:null,tokens:30,at:Date.now()},seat)
  return new Response(null,{status:101,webSocket:client,headers:{'sec-websocket-protocol':'ono'}})
 }
 push(ws,att,seat){
  const body=this.view(seat,att.have,false)
  if(body.audit)att.have=[this.r.g.record.steps.length,this.r.g.record.cards.length]
  ws.serializeAttachment(att)
  send(ws,{push:1,body})
 }
 broadcast(){
  const r=this.r
  for(const ws of this.ctx.getWebSockets()){
   if(ws===this.serving)continue
   const att=ws.deserializeAttachment()||{}
   const seat=r?r.members.findIndex(m=>m.uid===att.uid&&!m.bot):-1
   if(seat<0){closeSocket(ws,4000,r?'You left the table.':'Room closed.');continue}
   this.push(ws,att,seat)
  }
 }
 async webSocketMessage(ws,msg){
  if(typeof msg!=='string'||msg.length>8192){closeSocket(ws,1009,'Message too large');return}
  const att=ws.deserializeAttachment()||{},now=Date.now()
  // Token bucket: 8 messages per second, burst of 30.
  att.tokens=Math.min(30,(att.tokens??30)+(now-(att.at??now))*8/1000);att.at=now
  let b
  try{b=JSON.parse(msg)}catch{closeSocket(ws,1003,'Invalid message');return}
  if(!b||typeof b!=='object'||!Number.isInteger(b.id)){closeSocket(ws,1003,'Invalid message');return}
  let res
  if(att.tokens<1)res={status:429,body:{error:'Too many requests. Slow down.'}}
  else if(!LIVE_ACTIONS.has(b.action)){att.tokens--;res={status:400,body:{error:'Invalid request.'}}}
  else{
   att.tokens--
   // The requester gets its result as the reply; other seats get a push.
   this.serving=ws
   try{res=await this.run(()=>this.handle(b,{uid:att.uid}))}
   finally{this.serving=null}
   if(res.status===200&&res.body.audit)att.have=[this.r.g.record.steps.length,this.r.g.record.cards.length]
   else if(res.status===200&&res.body.same)att.have=Array.isArray(b.have)?b.have:null
  }
  ws.serializeAttachment(att)
  send(ws,{id:b.id,...res})
 }
 // A dropped connection starts the normal 15s away grace instead of counting as gone at
 // once, so a phone switching networks mid-turn can reconnect before its turn speeds up.
 async disconnected(ws){
  const uid=ws.deserializeAttachment()?.uid,m=this.r?.members.find(x=>x.uid===uid&&!x.bot)
  if(m){m.seen=Math.max(m.seen||0,Date.now());await this.commit()}
 }
 async webSocketClose(ws,code){
  closeSocket(ws,code===1005||code===1006?1000:code,'Closed')
  await this.disconnected(ws)
 }
 async webSocketError(ws,e){
  console.warn('Live connection error:',e&&e.message||e)
  await this.disconnected(ws)
 }
}
