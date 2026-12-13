// Stateless sessions: base64url(JSON {u,n,e}) + "." + HMAC-SHA256 signature. Any Worker
// location can verify a session without a shared store, so players anywhere sign in once.
const enc=new TextEncoder(),dec=new TextDecoder()
export const SESSION_MS=12*3600000
const b64u=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
const unb64u=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
let cached,cachedFor
function signingKey(env){
 const secret=env.SESSION_SECRET
 if(typeof secret!=='string'||secret.length<32)throw Error('SESSION_SECRET must be set to at least 32 characters')
 if(cachedFor!==secret){cachedFor=secret;cached=crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])}
 return cached
}
export async function issue(env,uid,name){
 const payload=b64u(enc.encode(JSON.stringify({u:uid,n:name,e:Date.now()+SESSION_MS})))
 return payload+'.'+b64u(await crypto.subtle.sign('HMAC',await signingKey(env),enc.encode(payload)))
}
// Returns {uid,name} or null for anything malformed, forged or expired.
export async function verify(env,key){
 if(typeof key!=='string'||key.length>600)return null
 const parts=key.split('.')
 if(parts.length!==2||!/^[\w-]+$/.test(parts[0])||!/^[\w-]+$/.test(parts[1]))return null
 const ok=await crypto.subtle.verify('HMAC',await signingKey(env),unb64u(parts[1]),enc.encode(parts[0]))
 if(!ok)return null
 const s=JSON.parse(dec.decode(unb64u(parts[0])))
 if(!(s.e>Date.now())||typeof s.u!=='string'||typeof s.n!=='string')return null
 return {uid:s.u,name:s.n}
}
export const newCode=()=>[...crypto.getRandomValues(new Uint8Array(3))].map(b=>b.toString(16).padStart(2,'0')).join('').toUpperCase()
// Room codes are six hex digits, as shown to players and used in invite links.
export const codeOf=v=>typeof v==='string'&&/^[0-9a-fA-F]{6}$/.test(v)?v.toUpperCase():null
