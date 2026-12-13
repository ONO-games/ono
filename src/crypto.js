import {secp256k1,secp256k1_hasher} from '@noble/curves/secp256k1.js'
import {sha256} from '@noble/hashes/sha2.js'
import {bytesToHex,utf8ToBytes} from '@noble/hashes/utils.js'
const hash=(...x)=>bytesToHex(sha256(utf8ToBytes(JSON.stringify(['ONO-v3',...x]))))
const P=secp256k1.Point,G=P.BASE,N=P.Fn.ORDER
// Window tables make every multiple of H a fixed-base multiplication, like G.
const H=secp256k1_hasher.hashToCurve(utf8ToBytes('ONO-v3 independent card generator')).precompute(8)
const scalar=(...args)=>BigInt('0x'+hash(...args))%N
const mod=n=>(n%N+N)%N
const hex=n=>mod(n).toString(16)
const parse=s=>{if(!/^[0-9a-f]{1,64}$/.test(s))throw Error('Invalid scalar');return BigInt('0x'+s)}
const ranks=['1','2','3','4','5','6','7','8','Skip','Reverse','+2']
function tags(x){
 const r=ranks.indexOf(x.r)
 if(!Number.isInteger(x.c)||x.c<0||x.c>3||r<0)throw Error('Invalid card')
 return [BigInt(x.c+1),BigInt(r+1)]
}
const points=Array.from({length:11},(_,i)=>H.multiply(BigInt(i+1)))
const blind=(seed,k,j)=>scalar('blind',seed,k,j)
const mulG=s=>{s=mod(s);return s===0n?P.ZERO:G.multiply(s)}
const mulH=s=>{s=mod(s);return s===0n?P.ZERO:H.multiply(s)}
// Decompressing a point needs a modular square root (~50 us), still far cheaper than the
// two multiplications (~250 us) that would rebuild it. Held cards are proven against on
// every draw, so keep recently used points; 100k entries is about 35 MB and covers the
// hands of a few thousand concurrent tables. Oldest entries are evicted first.
const parsed=new Map()
function point(hexValue){
 let p=parsed.get(hexValue)
 if(p){parsed.delete(hexValue);parsed.set(hexValue,p);return p}
 if(parsed.size>=100000)parsed.delete(parsed.keys().next().value)
 p=P.fromHex(hexValue);parsed.set(hexValue,p)
 return p
}
const commitment=(seed,k,x)=>tags(x).map((t,j)=>G.multiply(blind(seed,k,j)).add(points[Number(t)-1]).toHex())
// c: the card's published commitment, if known. C - value*H equals r*G, so parsing C
// replaces a multiplication and yields the same pub.
function prove(seed,k,x,bind,c){
 return tags(x).map((value,j)=>{
  const r=blind(seed,k,j),pub=(c?point(c[j]).subtract(points[Number(value)-1]):G.multiply(r)).toHex()
  const t=scalar('nonce',seed,k,j,bind,x.c,x.r)
  const a=G.multiply(t).toHex(),e=scalar('play',bind,k,j,x.c,x.r,pub,a)
  return [a,hex(t+e*r)]
 })
}
// Verification uses only public scalars, so the faster variable-time multiply is safe here.
function check(c,k,x,bind,proof){
 return tags(x).every((v,j)=>{
  const [a,z]=proof[j]
  const pub=point(c[j]).subtract(points[Number(v)-1]),e=scalar('play',bind,k,j,x.c,x.r,pub.toHex(),a)
  return G.multiply(parse(z)).equals(point(a).add(pub.multiplyUnsafe(e)))
 })
}
// Prove H = alpha*(C - target*H) + beta*G. A nonzero
// difference d gives alpha=1/d and beta=-blind/d.
// The prover knows the opening C = rG + value*H, so D = C - target*H = rG + dH and
// the nonce point uD + wG = (ur + w)G + (ud)H, computed with fixed-base tables.
function noMatch(seed,c,x,target,bind){
 const values=tags(x),k=x.k
 return tags(target).map((v,j)=>{
  const d=mod(values[j]-v),alpha=P.Fn.inv(d),r=blind(seed,k,j),beta=mod(-r*alpha)
  const D=point(c[j]).subtract(points[Number(v)-1])
  const u=scalar('u',seed,k,j,bind,target),w=scalar('w',seed,k,j,bind,target)
  const a=mulG(u*r+w).add(mulH(u*d)).toHex()
  const e=scalar('unequal',bind,k,j,D.toHex(),a)
  return [a,hex(u+alpha*e),hex(w+beta*e)]
 })
}
function checkDraw(c,k,target,bind,proof){
 return tags(target).every((v,j)=>{
  const [a,z,t]=proof[j],D=point(c[j]).subtract(points[Number(v)-1])
  const e=scalar('unequal',bind,k,j,D.toHex(),a)
  return D.multiplyUnsafe(parse(z)).add(G.multiply(parse(t))).equals(point(a).add(mulH(e)))
 })
}
function random(seed){
 let counter=0
 return upper=>{
  const limit=2**32-2**32%upper
  let t
  do{t=parseInt(hash('shuffle',seed,counter++).slice(0,8),16)}while(t>=limit)
  return t%upper
 }
}
export {hash,commitment,prove,check,random,noMatch,checkDraw}
