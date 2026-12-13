import G from '../../public/game.js'
import {issue,verify,newCode,codeOf} from './session.js'
import {Room} from './room.js'
import {Matchmaker} from './match.js'
import {Account} from './account.js'
export {Room,Matchmaker,Account}

const headers={'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'}
const json=(status,value)=>new Response(JSON.stringify(value),{status,headers:status===429||status===503?{...headers,'retry-after':'5'}:headers})
const fail=(status,error)=>json(status,{error})
const relay=res=>json(res.status,res.body)
const room=(env,code)=>env.ROOM.get(env.ROOM.idFromName(code))
const allowed=async(binding,key)=>!binding||(await binding.limit({key})).success

async function piUser(env,token){
 let resp
 try{resp=await fetch((env.PI_API_BASE||'https://api.minepi.com')+'/v2/me',{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(8000)})}
 catch(e){console.error('Pi API request failed:',e.message);return {error:fail(503,'Pi sign-in is unavailable. Please retry.')}}
 if(!resp.ok)return {error:fail(400,'Pi sign-in failed. Please retry.')}
 const u=await resp.json().catch(()=>null)
 if(typeof u?.uid!=='string'||typeof u.username!=='string'||!u.uid||!u.username)return {error:fail(400,'Pi username unavailable.')}
 return {uid:u.uid,name:u.username}
}
async function login(b,env){
 if(env.PI_MODE==='guest'){
  const uid=crypto.randomUUID(),name='Guest '+(1000+crypto.getRandomValues(new Uint16Array(1))[0]%9000)
  return json(200,{key:await issue(env,uid,name),name})
 }
 if(typeof b.token!=='string'||!b.token||b.token.length>4096)return fail(400,'Sign in with Pi first.')
 const u=await piUser(env,b.token)
 if(u.error)return u.error
 return json(200,{key:await issue(env,'pi:'+u.uid,u.name),name:u.name})
}
// Purchases, rewards and the cloud profile copy live in the player's Account object.
// Only Pi accounts can use them; guest sessions get a clear refusal.
const accountActions=new Set(['store','buyApprove','buyComplete','buyResume','monthlyClaim','cloudSave','cloudLoad'])
async function account(env,s,b){
 if(!s.uid.startsWith('pi:'))return {status:403,body:{error:'Sign in with Pi in Pi Browser to use the store.'}}
 const a=env.ACCOUNT.get(env.ACCOUNT.idFromName(s.uid))
 if(b.action==='store')return a.status()
 if(b.action==='buyApprove')return a.approve(s.uid,b.paymentId)
 if(b.action==='buyComplete')return a.complete(s.uid,b.paymentId,b.txid)
 if(b.action==='buyResume')return a.resume(s.uid,b.paymentId)
 if(b.action==='monthlyClaim')return a.claim()
 if(b.action==='cloudSave')return a.saveProfile(b.profile)
 return a.loadProfile()
}
// One live table per account, as on the Node server: entering a table leaves the previous one.
async function switchRoom(env,uid,code){
 const prev=await env.ACCOUNT.get(env.ACCOUNT.idFromName(uid)).swap(code)
 if(prev&&prev!==code)await room(env,prev).leaveUid(uid)
}
async function enter(env,ctx,s,code,o){
 const res=await room(env,code).enter(s,{...o,code})
 if(res.status===200&&!res.body.entryQuote)ctx.waitUntil(switchRoom(env,s.uid,code).catch(e=>console.error('Leaving previous table failed:',e)))
 return res
}
async function create(env,ctx,s,options){
 for(let i=0;i<5;i++){
  const res=await enter(env,ctx,s,newCode(),{create:true,options})
  if(res.status!==409)return relay(res)
 }
 return fail(503,'Server busy. Please try again in a minute.')
}
// Quick match pools players by continent so tables seat nearby players, and the room
// object is created close to them.
async function quick(env,ctx,s,options,continent){
 const region=/^[A-Z]{2}$/.test(continent||'')?continent:'XX'
 const pool=env.MATCH.get(env.MATCH.idFromName(region+'|'+options.variant+'|'+(options.team?'team':'single')+'|'+(options.stake||1)))
 for(let i=0;i<3;i++){
  const {code,start}=await pool.claim()
  const res=await enter(env,ctx,s,code,{quick:{start},options})
  if(res.status!==409)return relay(res)
  await pool.full(code)
 }
 return fail(503,'Server busy. Please try again in a minute.')
}
async function api(req,env,ctx){
 if(req.method!=='POST'||!/^application\/json\b/i.test(req.headers.get('content-type')||''))return fail(404,'Not found.')
 // Cloud saves carry the whole profile (up to 60 KB); every other action stays under 8 KB.
 if(Number(req.headers.get('content-length'))>65536)return fail(400,'Too large')
 const text=await req.text()
 if(text.length>65536)return fail(400,'Too large')
 let b
 try{b=JSON.parse(text)}catch{return fail(400,'Invalid request.')}
 if(!b||typeof b!=='object'||Array.isArray(b))return fail(400,'Invalid request.')
 if(text.length>8192&&b.action!=='cloudSave')return fail(400,'Too large')
 if(b.action==='login'){
  if(!await allowed(env.LOGIN_LIMIT,'login:'+(req.headers.get('cf-connecting-ip')||'unknown')))return fail(429,'Too many sign-ins. Please wait a minute.')
  return login(b,env)
 }
 const s=await verify(env,b.key)
 if(!s)return fail(400,'Session expired. Return home and sign in.')
 if(!await allowed(env.ACTION_LIMIT,'player:'+s.uid))return fail(429,'Too many requests. Slow down.')
 if(accountActions.has(b.action))return relay(await account(env,s,b))
 const options=G.config({manual:true,stake:b.action==="quick"?b.options?.stake:undefined,variant:b.options?.variant==='wild'?'wild':'classic',team:b.options?.team})
 if(b.action==='create')return create(env,ctx,s,options)
 if(b.action==='quick')return quick(env,ctx,s,options,req.cf?.continent)
 const code=codeOf(b.code)
 if(b.action==='join')return code?relay(await enter(env,ctx,s,code,{options,acceptStake:b.acceptStake})):fail(400,'Room not found.')
 if(!code)return fail(400,'Room closed.')
 return relay(await room(env,code).api(b,s))
}
// The session key travels in Sec-WebSocket-Protocol (["ono", key]) rather than the URL,
// so it does not appear in request logs.
async function socket(req,env,url){
 if(req.headers.get('upgrade')?.toLowerCase()!=='websocket')return fail(426,'Expected a WebSocket upgrade.')
 const offered=(req.headers.get('sec-websocket-protocol')||'').split(',').map(x=>x.trim())
 const s=offered[0]==='ono'?await verify(env,offered[1]):null
 if(!s)return fail(401,'Session expired. Return home and sign in.')
 const code=codeOf(url.searchParams.get('code'))
 if(!code)return fail(400,'Room closed.')
 const forward=new Headers(req.headers)
 forward.set('x-ono-uid',s.uid)
 return room(env,code).fetch(new Request(req.url,{headers:forward}))
}
export default {
 async fetch(req,env,ctx){
  const url=new URL(req.url)
  try{
   if(url.pathname==='/api')return await api(req,env,ctx)
   if(url.pathname==='/ws')return await socket(req,env,url)
   if(url.pathname==='/healthz')return json(200,{ok:true,colo:req.cf?.colo||null})
   if(url.pathname==='/validation-key.txt'&&env.PI_VALIDATION_KEY)return new Response(env.PI_VALIDATION_KEY,{headers:{'content-type':'text/plain'}})
   return env.ASSETS.fetch(req)
  }catch(e){
   console.error('Request failed',url.pathname,e&&e.stack||e)
   return fail(500,'Request failed. Please retry.')
  }
 }
}
