const http=require('node:http'),crypto=require('node:crypto'),fs=require('node:fs'),zlib=require('node:zlib'),{monitorEventLoopDelay}=require('node:perf_hooks'),v8=require('node:v8'),os=require('node:os'),{Worker}=require('node:worker_threads')
const G=require('./public/game'),Audit=require('./public/audit'),Proof=require('./public/crypto')
const mode=process.env.PI_MODE||'production',local=mode==='local',rooms=new Map(),sessions=new Map()
const TURN=25000,BOT_TURN=1050,SESSION=3600000
const ROOM_IDLE=900000,ROOM_UNSTARTED=1800000,ROOM_FINISHED=600000
// Clients poll about twice a second. A seat silent for 15s has closed or lost the app,
// so its turns use the bot delay instead of stalling the table for 25s each.
const AWAY=15000
// A running room holds its transcript (about 50 KB on average, 130 KB for long rounds),
// so 3000 rooms stay well under 1 GB. Sessions are a few hundred bytes each.
const limit=(name,fallback)=>{const n=Number(process.env[name]);return Number.isInteger(n)&&n>0?n:fallback}
const MAX_ROOMS=limit('MAX_ROOMS',3000),MAX_SESSIONS=limit('MAX_SESSIONS',100000)
const id=()=>crypto.randomBytes(24).toString('hex')
class UserError extends Error{constructor(m,status=400){super(m);this.status=status}}
const fail=(m,status)=>{throw new UserError(m,status)}
const sessionByUid=new Map()

// Token buckets. Per-session limits stop one player from flooding; the per-address
// limit is loose because Pi Browser users on mobile carrier NAT share addresses.
// A polling client sends about 2 requests per second.
const buckets=new Map()
function allow(key,rate,burst){
 const now=Date.now(),b=buckets.get(key)
 if(!b){buckets.set(key,{tokens:burst-1,at:now});return true}
 b.tokens=Math.min(burst,b.tokens+(now-b.at)*rate/1000);b.at=now
 if(b.tokens<1)return false
 b.tokens--;return true
}
// Only a local reverse proxy (cloudflared, nginx) may name the real client address.
function clientAddress(req){
 const peer=req.socket.remoteAddress||''
 if(!/^(127\.|::1$|::ffff:127\.)/.test(peer))return peer
 const forwarded=req.headers['cf-connecting-ip']||String(req.headers['x-forwarded-for']||'').split(',')[0].trim()
 return forwarded||peer
}

// New tables are refused while the event loop is lagging or the heap is nearly full,
// so tables that are already playing keep their turn timing.
const lag=monitorEventLoopDelay({resolution:20});lag.enable()
let overloaded=false,lagMs=0
setInterval(()=>{
 lagMs=Math.round(lag.percentile(99)/1e6);lag.reset()
 const {used_heap_size:used,heap_size_limit:max}=v8.getHeapStatistics()
 overloaded=lagMs>250||used>max*0.8||jobs.size>POOL_SIZE*50
},2000).unref()
let piCalls=0


function schedule(r){
 r.turnAt=Date.now();r.deadline=r.turnAt+(r.g.players[r.g.turn].bot?(r.g.pending==null?BOT_TURN:2000):TURN)
 if(r.g.winner!==null&&!r.endedAt)r.endedAt=Date.now()
}
// Deck commitments are computed on worker threads so starting many tables at once does
// not stall turn timers and polls for tables that are already playing.
const pool=[],jobs=new Map(),POOL_SIZE=Math.max(1,Math.min(limit('COMMIT_WORKERS',4),os.availableParallelism()-1))
let jobId=0
function spawnWorker(){
 const w=new Worker(__dirname+'/commit-worker.js')
 w.pending=new Set()
 w.on('message',m=>{const job=jobs.get(m.id);if(!job)return;jobs.delete(m.id);w.pending.delete(m.id);clearTimeout(job.timer);m.error?job.reject(Error(m.error)):job.resolve(m.cards)})
 w.on('error',e=>console.error('Commit worker failed:',e))
 w.on('exit',()=>{
  pool.splice(pool.indexOf(w),1)
  for(const id of w.pending){const job=jobs.get(id);jobs.delete(id);clearTimeout(job?.timer);job?.reject(Error('Commit worker exited'))}
  if(!shuttingDown)spawnWorker()
 })
 pool.push(w)
}
let shuttingDown=false
for(let i=0;i<POOL_SIZE;i++)spawnWorker()
function commitOffThread(args){
 const w=pool.reduce((a,b)=>b.pending.size<a.pending.size?b:a)
 const id=++jobId
 return new Promise((resolve,reject)=>{
  // A stuck worker is replaced; its tables fall back to committing on this thread.
  const timer=setTimeout(()=>{jobs.delete(id);w.pending.delete(id);reject(Error('Commit worker timed out'));w.terminate()},15000)
  jobs.set(id,{resolve,reject,timer});w.pending.add(id);w.postMessage({id,args})
 })
}
// Seats and entropy are frozen while the deck is committed; leaving during that window
// turns the seat into a bot (see leaveSeat) so seat order stays as dealt.
function begin(r){
 if(r.g||r.starting)return
 r.starting=true
 const args=[r.members.map(({name,bot})=>({name,bot})),r.code,r.secret,r.members.map(m=>m.nonce||'bot'),r.options]
 const finish=cards=>{
  if(rooms.get(r.code)!==r)return
  r.g=Audit.start(r.members,...args.slice(1),cards);r.starting=false;schedule(r)
  if(r.members.every(m=>m.bot))rooms.delete(r.code)
  else r.members.forEach((m,i)=>{r.g.players[i].bot=m.bot})
 }
 commitOffThread(args).catch(e=>{console.error('Committing on main thread for room',r.code,'-',e.message);return null})
  .then(cards=>{try{finish(cards)}catch(e){console.error('Closing room',r.code,'after start error:',e);rooms.delete(r.code)}})
}
// A throw inside the engine or proof code can leave a room half-updated.
// Close only that room so one bad table never takes the process down.
function guard(r,step){
 try{return step()}catch(e){
  console.error('Closing room',r.code,'after internal error:',e)
  rooms.delete(r.code);fail('Room closed.')
 }
}
function tick(r){
 const now=Date.now()
 if(!r.g&&r.quick&&(now>=r.start||r.members.length===4&&r.members.every(m=>m.nonce))){
  if(now<r.start+2500&&r.members.some(m=>!m.nonce))return
  if(r.starting)return
  r.members=r.members.filter(m=>m.nonce)
  if(!r.members.length)return
  if(r.members.length<4)r.members.push(...G.botLineup(r.members,4-r.members.length));begin(r)
 }
 if(!r.g||r.g.winner!==null)return
 const seat=r.members[r.g.turn]
 if(!seat.bot&&now-seat.seen>AWAY)r.deadline=Math.min(r.deadline,Math.max(r.turnAt+BOT_TURN,now))
 const catcher=G.botCatcher(r.g)
 if(catcher>=0&&now>=r.turnAt+1500){
  G.move(r.g,catcher,-3);r.deadline=Math.max(r.deadline,now+750)
  
  return
 }
 if(now>=r.deadline){G.auto(r.g,r.g.players[r.g.turn].bot&&Math.random()>.22);schedule(r)}
}
function expired(r,now){
 if(now-r.last>ROOM_IDLE)return true
 if(!r.g)return now-r.created>ROOM_UNSTARTED
 return r.g.winner!==null&&now-r.endedAt>ROOM_FINISHED
}
setInterval(()=>{
 const now=Date.now()
 for(const [k,r] of rooms){
  if(expired(r,now)){rooms.delete(k);continue}
  try{tick(r)}catch(e){console.error('Closing room',k,'after tick error:',e);rooms.delete(k)}
 }
},500).unref()
setInterval(()=>{
 const now=Date.now()
 for(const [k,s] of sessions)if(s.exp<now){sessions.delete(k);if(sessionByUid.get(s.uid)===k)sessionByUid.delete(s.uid)}
 for(const [k,b] of buckets)if(now-b.at>60000)buckets.delete(k)
},10000).unref()

function leaveSeat(r,i){
 if(r.starting)r.members[i].bot=true
 else if(!r.g)r.members.splice(i,1)
 else{r.members[i].bot=r.g.players[i].bot=true;if(r.g.turn===i&&r.g.winner===null)schedule(r)}
 if(r.members.every(p=>p.bot))rooms.delete(r.code)
}
// One live table per account. This bounds the room table by the number of real
// accounts, so a single session cannot fill the server with empty rooms.
function leaveOtherRooms(uid,keep){
 for(const r of [...rooms.values()]){
  if(r.code===keep||r.g&&r.g.winner!==null)continue
  const i=r.members.findIndex(m=>m.uid===uid&&!m.bot)
  if(i>=0)leaveSeat(r,i)
 }
}
function openSession(uid,name){
 const known=sessionByUid.get(uid),old=sessions.get(known)
 if(old){old.name=name;old.exp=Date.now()+SESSION;return {key:known,name}}
 if(sessions.size>=MAX_SESSIONS)fail('Server full. Please try again in a few minutes.',503)
 const key=id();sessions.set(key,{uid,name,exp:Date.now()+SESSION});sessionByUid.set(uid,key);return {key,name}
}
// Bound outstanding Pi API calls so a burst of sign-ins cannot exhaust sockets.
async function piUser(token){
 if(piCalls>=100)fail('Sign-in is busy. Please retry in a moment.',503)
 piCalls++
 try{
  const resp=await fetch('https://api.minepi.com/v2/me',{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(8000)})
  if(!resp.ok)fail('Pi sign-in failed. Please retry.')
  return await resp.json().catch(()=>null)
 }catch(e){
  if(e instanceof UserError)throw e
  console.error('Pi API request failed:',e.message)
  fail('Pi sign-in is unavailable. Please retry.',503)
 }finally{piCalls--}
}
async function login(b){
 if(local)return openSession(id(),'Guest '+crypto.randomInt(1000,9999))
 if(typeof b.token!=='string'||!b.token||b.token.length>4096)fail('Sign in with Pi first.')
 const u=await piUser(b.token)
 if(typeof u?.uid!=='string'||typeof u.username!=='string'||!u.uid||!u.username)fail('Pi username unavailable.')
 return openSession(u.uid,u.username)
}
function enter(b,s,options){
 let code=b.code,r=b.action==='create'?undefined:rooms.get(code)
 if(b.action==='quick'){code=[...rooms.keys()].find(k=>{const a=rooms.get(k);return a.quick&&a.options.variant===options.variant&&a.options.stake===options.stake&&a.options.team===options.team&&!a.g&&a.members.length<4&&a.start>Date.now()});r=rooms.get(code)}
 if(!r&&b.action==='join')fail('Room not found.')
 if(r&&r.members.some(m=>m.uid===s.uid&&m.bot))fail('You already left this game.')
 if(r&&!r.members.some(m=>m.uid===s.uid)&&(r.g||r.members.length>=4))fail('Table already full or playing.')
 leaveOtherRooms(s.uid,r?.code)
 if(!r){
  if(rooms.size>=MAX_ROOMS||overloaded)fail('Server busy. Please try again in a minute.',503)
  do{code=crypto.randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(code))
  const secret=id(),now=Date.now()
  r={code,options,secret,prior:Proof.hash('before',code,secret),members:[],quick:b.action==='quick',created:now,start:now+10000,last:now};rooms.set(code,r)
 }
 if(!r.members.some(m=>m.uid===s.uid))r.members.push({uid:s.uid,name:s.name,bot:false,seen:Date.now()})
 return r
}
// Clients that already hold a prefix of the transcript send its length and receive
// only the new steps and slot commitments. Older clients still get the full record.
function auditFor(r,have){
 const a=r.g?.record
 if(!a)return {}
 const [s,c]=Array.isArray(have)?have:[]
 if(!Number.isInteger(s)||!Number.isInteger(c)||s<0||c<0||s>a.steps.length||c>a.cards.length)return {audit:a}
 return {audit:{...a,steps:a.steps.slice(s),cards:a.cards.slice(c)},from:[s,c]}
}
async function api(b,address){
 if(!b||typeof b!=='object'||Array.isArray(b))fail('Invalid request.')
 if(b.action==='login'){
  if(!allow('login:'+address,0.5,30))fail('Too many sign-ins. Please wait a minute.',429)
  return login(b)
 }
 const s=typeof b.key==='string'&&sessions.get(b.key)
 if(!s||s.exp<Date.now())fail('Session expired. Return home and sign in.')
 if(!allow('key:'+b.key,8,30))fail('Too many requests. Slow down.',429)
 s.exp=Date.now()+SESSION
 const options=G.config({manual:true,stake:b.action==="quick"?b.options?.stake:undefined,variant:b.options?.variant==='wild'?'wild':'classic',team:b.options?.team})
 const invite=b.action==='join'?rooms.get(b.code):null
 if(invite?.options.stake&&invite.options.stake!==b.acceptStake&&!invite.members.some(m=>m.uid===s.uid))return {entryQuote:invite.options}
 const r=['create','quick','join'].includes(b.action)?enter(b,s,options):rooms.get(b.code)
 if(!r)fail('Room closed.')
 const code=r.code,i=r.members.findIndex(m=>m.uid===s.uid)
 if(i<0||r.members[i].bot)fail('You left the table.')
 r.members[i].seen=Date.now()
 if(b.action==='leave'){leaveSeat(r,i);return {}}
 if(!r.g&&!r.starting&&b.action==='entropy'&&!r.members[i].nonce&&/^[0-9a-f]{64}$/.test(b.nonce))r.members[i].nonce=b.nonce
 r.last=Date.now();guard(r,()=>tick(r))
 const seat=r.members.findIndex(m=>m.uid===s.uid)
 if(seat<0)fail('Room closed.')
 const ready=r.members.every(m=>m.nonce||m.bot)
 if(ready&&b.action==='start'&&!r.g&&!r.quick&&seat===0&&r.members.length>=(r.options.team?4:2))guard(r,()=>begin(r))
 if(b.action==='state'&&r.g&&r.g.seq===b.seen&&JSON.stringify(b.bots)===JSON.stringify(r.members.map(m=>m.bot)))return {same:true,ms:r.deadline-Date.now()}
 let rejected=false
 if(b.action==='move'){
  if(r.g&&b.seq===r.g.seq&&guard(r,()=>G.move(r.g,seat,b.index,b.called===true))){if(b.index>=-1)schedule(r)}
  else rejected=true
 }
 return {code,options:r.options,rejected,ready,prior:r.prior,...auditFor(r,b.have),me:seat,quick:r.quick,names:r.members.map(m=>m.name),ms:(r.g?r.deadline:r.start)-Date.now(),game:r.g?G.view(r.g,seat):null}
}

const types={'/lobby.js':'text/javascript','/lobby.css':'text/css','/atlas.webp':'image/webp','/index.html':'text/html','/game.js':'text/javascript','/audit.js':'text/javascript','/crypto.js':'text/javascript','/island.webp':'image/webp','/app.js':'text/javascript','/audio.js':'text/javascript','/motion.js':'text/javascript','/scene.js':'text/javascript','/world.js':'text/javascript','/style.css':'text/css','/privacy.html':'text/html','/terms.html':'text/html','/icon.png':'image/png'}
types['/languages.js']='text/javascript'
types['/effects.webp']='image/webp'
types['/bots.webp']='image/webp'
types['/social.webp']='image/webp'
types['/table-art.webp']='image/webp'
types['/scenery.js']='text/javascript'
types['/catalog.js']='text/javascript'
types['/backgrounds/manifest.json']='application/json'
for(const pair of require('./public/backgrounds/manifest.json').pairs){
 for(const variant of ['portrait','landscape'])types['/backgrounds/'+pair[variant]]='image/webp'
}
// Files are read once at startup. Restart the server after changing anything in public/.
const assets=new Map()
for(const [path,type] of Object.entries(types)){
 let body=fs.readFileSync(__dirname+'/public'+path)
 if(type==='text/html')body=Buffer.from(body.toString().replace('data-mode="offline"','data-mode="'+(local?'local':mode==='sandbox'?'sandbox':'production')+'"').replace('<!--SDK-->',local?'':'<script src="https://sdk.minepi.com/pi-sdk.js"></script>'))
 const text=!type.startsWith('image')
 assets.set(path,{type:text?type+'; charset=utf-8':type,body,gzip:text?zlib.gzipSync(body,{level:9}):null,etag:'"'+crypto.createHash('sha256').update(body).digest('base64url').slice(0,32)+'"'})
}
assets.set('/',assets.get('/index.html'))
const acceptsGzip=req=>/\bgzip\b/.test(req.headers['accept-encoding']||'')
function sendJson(req,res,status,value){
 let body=Buffer.from(JSON.stringify(value))
 res.setHeader('Content-Type','application/json')
 if(body.length>4096&&acceptsGzip(req)){body=zlib.gzipSync(body);res.setHeader('Content-Encoding','gzip')}
 res.writeHead(status);res.end(body)
}
function sendAsset(req,res,asset){
 res.setHeader('Cache-Control','no-cache')
 res.setHeader('ETag',asset.etag)
 res.setHeader('Vary','Accept-Encoding')
 if(asset.type.startsWith('text/html')){
  // Pi Sandbox embeds the app from a minepi.com page. Script directives are omitted
  // because the Pi SDK's loading requirements cannot be verified outside Pi Browser.
  res.setHeader('Content-Security-Policy',"frame-ancestors 'self' https://minepi.com https://*.minepi.com https://*.pinet.com; object-src 'none'; base-uri 'none'; form-action 'self'")
  res.setHeader('Referrer-Policy','no-referrer')
 }
 if(req.headers['if-none-match']===asset.etag){res.writeHead(304);return res.end()}
 const gzip=asset.gzip&&acceptsGzip(req)
 res.setHeader('Content-Type',asset.type)
 if(gzip)res.setHeader('Content-Encoding','gzip')
 res.end(req.method==='HEAD'?undefined:gzip?asset.gzip:asset.body)
}
const server=http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff')
 const path=(req.url||'/').split('?')[0]
 try{
  if(path==='/healthz')return sendJson(req,res,overloaded?503:200,{ok:!overloaded,rooms:rooms.size,sessions:sessions.size,lagMs})
  if(path==='/api'&&req.method==='POST'&&/^application\/json\b/i.test(req.headers['content-type']||'')){
   res.setHeader('Cache-Control','no-store')
   const address=clientAddress(req)
   if(!allow('ip:'+address,300,600))fail('Too many requests. Slow down.',429)
   let buf='';for await(const c of req){buf+=c;if(buf.length>8192)fail('Too large')}
   let body
   try{body=JSON.parse(buf)}catch{fail('Invalid request.')}
   return sendJson(req,res,200,await api(body,address))
  }
  if(path==='/validation-key.txt'&&process.env.PI_VALIDATION_KEY){res.setHeader('Content-Type','text/plain');return res.end(process.env.PI_VALIDATION_KEY)}
  const asset=assets.get(path)
  if(!asset||req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(404);return res.end()}
  sendAsset(req,res,asset)
 }catch(e){
  if(res.headersSent){console.error('Response failed after headers were sent:',e);return res.destroy()}
  if(e instanceof UserError){
   if(e.status===429||e.status===503)res.setHeader('Retry-After','5')
   return sendJson(req,res,e.status,{error:e.message})
  }
  console.error('Request failed:',e)
  sendJson(req,res,500,{error:'Request failed. Please retry.'})
 }
})
// Polling clients reuse connections every half second; idle sockets close after 30s.
// Slow or stalled requests are cut off at 15s (request bodies are at most 8 KB).
server.keepAliveTimeout=30000
server.headersTimeout=15000
server.requestTimeout=15000
server.maxConnections=limit('MAX_CONNECTIONS',20000)
server.on('clientError',(e,socket)=>{if(socket.writable)socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');else socket.destroy()})
// A deep accept queue absorbs connection bursts (the OS may cap it, e.g. net.core.somaxconn).
server.listen({port:Number(process.env.PORT)||8080,host:local?'127.0.0.1':'0.0.0.0',backlog:4096})

// All game state lives in this process, so exiting drops every table. Request and tick
// errors are already contained per request and per room; anything that still escapes
// is logged and the process keeps serving. A burst of escapes means something is
// systematically broken, so exit and let the supervisor restart a clean process.
let escapes=[]
function escaped(kind,e){
 console.error(kind,e)
 const now=Date.now();escapes=escapes.filter(t=>now-t<60000);escapes.push(now)
 if(escapes.length>20){console.error('Too many uncaught errors in one minute, exiting.');process.exit(1)}
}
process.on('uncaughtException',e=>escaped('Uncaught exception:',e))
process.on('unhandledRejection',e=>escaped('Unhandled rejection:',e))
function shutdown(){
 shuttingDown=true
 console.log('Shutting down.');server.close(()=>process.exit(0))
 setTimeout(()=>process.exit(0),5000).unref()
}
process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown)
