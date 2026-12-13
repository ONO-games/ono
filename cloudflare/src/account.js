import {DurableObject} from 'cloudflare:workers'
import Catalog from '../../public/catalog.js'

// One object per signed-in account. It remembers the current table (forgotten a day after
// the last table change) and, for Pi accounts, purchases and a cloud copy of the profile.
// Payment steps for one account run one at a time here, so a payment is credited once.
//
// Purchases are kept as running totals of coins and diamonds bought. Each device records
// the totals it has already added to its balance and adds only the difference, so a
// purchase reaches every device and can't be lost by another device's older cloud save.

const DAY=86400000
const MAX_PROFILE=60000
const PAYMENT_ID=/^[A-Za-z0-9_-]{1,100}$/
const TXID=/^[A-Za-z0-9_-]{1,128}$/

class PaymentError extends Error{
 constructor(status,message){super(message);this.status=status}
}
const today=()=>new Date().toISOString().slice(0,10)
const ok=body=>({status:200,body})

export class Account extends DurableObject{
 async swap(code){
  const prev=await this.ctx.storage.get('room')
  await this.ctx.storage.put('room',code)
  await this.ctx.storage.setAlarm(Date.now()+DAY)
  return prev??null
 }
 async alarm(){await this.ctx.storage.delete('room')}

 // RPC results use {status, body} like Room. Expected failures become 4xx/5xx replies;
 // nothing is thrown out of blockConcurrencyWhile, which would reset the object.
 async guarded(step,exclusive){
  const run=async()=>{
   try{return await step()}
   catch(e){
    if(e instanceof PaymentError)return {status:e.status,body:{error:e.message}}
    console.error('Account step failed',e&&e.stack||e)
    return {status:500,body:{error:'Request failed. Please retry.'}}
   }
  }
  return exclusive?this.ctx.blockConcurrencyWhile(run):run()
 }

 // Pi platform API: https://github.com/pi-apps/pi-platform-docs/blob/master/platform_API.md
 async pi(path,method='GET',body){
  if(!this.env.PI_API_KEY)throw new PaymentError(503,'Payments are not set up yet.')
  const base=this.env.PI_API_BASE||'https://api.minepi.com'
  let res
  try{
   res=await fetch(base+'/v2'+path,{method,headers:{Authorization:'Key '+this.env.PI_API_KEY,'content-type':'application/json'},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(10000)})
  }catch(e){
   console.error('Pi API unreachable',method,path,e.message)
   throw new PaymentError(503,'Pi payments are unavailable. Please retry.')
  }
  if(!res.ok){
   console.error('Pi API error',method,path,res.status,(await res.text().catch(()=>'')).slice(0,300))
   throw new PaymentError(502,'Pi rejected the payment step. Please retry.')
  }
  return res.json()
 }

 // The payment must belong to this account and match a catalog product exactly. Product
 // and amount come from Pi's record of the payment, never from the browser.
 async load(uid,paymentId){
  if(typeof paymentId!=='string'||!PAYMENT_ID.test(paymentId))throw new PaymentError(400,'Invalid payment.')
  if(typeof uid!=='string'||!uid.startsWith('pi:'))throw new PaymentError(403,'Sign in with Pi to buy.')
  const p=await this.pi('/payments/'+encodeURIComponent(paymentId))
  if(p?.user_uid!==uid.slice(3))throw new PaymentError(403,'This payment belongs to another account.')
  const product=Catalog.find(p.metadata?.product)
  if(!product)throw new PaymentError(400,'Unknown product.')
  if(Math.abs(Number(p.amount)-product.pi)>1e-9)throw new PaymentError(400,'Payment amount does not match the price.')
  return {p,product}
 }

 // A one-per-account product is reserved for the first approved payment, so two payments
 // started at the same time cannot both be approved. The hold passes to a new payment only
 // once Pi reports the earlier one cancelled.
 async reserve(product,paymentId){
  if(await this.ctx.storage.get('bought:'+product.id))throw new PaymentError(409,'You already own the '+product.name.toLowerCase()+'.')
  const held=await this.ctx.storage.get('hold:'+product.id)
  if(held&&held!==paymentId){
   const prev=await this.pi('/payments/'+encodeURIComponent(held))
   if(!prev.status?.cancelled&&!prev.status?.user_cancelled)throw new PaymentError(409,'Finish or cancel your earlier '+product.name.toLowerCase()+' payment first.')
  }
  await this.ctx.storage.put('hold:'+product.id,paymentId)
 }

 approve(uid,paymentId){
  return this.guarded(async()=>{
   const {p,product}=await this.load(uid,paymentId)
   if(p.status?.cancelled||p.status?.user_cancelled)throw new PaymentError(400,'Payment was cancelled.')
   const record=await this.ctx.storage.get('pay:'+paymentId)
   if(product.once)await this.reserve(product,paymentId)
   if(!p.status?.developer_approved)await this.pi('/payments/'+encodeURIComponent(paymentId)+'/approve','POST')
   if(!record)await this.ctx.storage.put('pay:'+paymentId,{product:product.id,status:'approved',at:Date.now()})
   return ok({approved:true})
  },true)
 }

 complete(uid,paymentId,txid){
  return this.guarded(async()=>{
   if(typeof txid!=='string'||!TXID.test(txid))throw new PaymentError(400,'Invalid transaction.')
   const {p,product}=await this.load(uid,paymentId)
   if(p.transaction?.txid&&p.transaction.txid!==txid)throw new PaymentError(400,'Transaction does not match the payment.')
   // Pi's guidance: deliver only after server-side completion succeeds.
   if(!p.status?.developer_completed)await this.pi('/payments/'+encodeURIComponent(paymentId)+'/complete','POST',{txid})
   await this.credit(paymentId,product)
   return ok(await this.summary())
  },true)
 }

 // For a payment the Pi SDK reports as unfinished (for example the app closed after the
 // user paid): paid ones are completed and credited, unpaid ones are cancelled so the
 // player can start a new purchase.
 resume(uid,paymentId){
  return this.guarded(async()=>{
   const {p,product}=await this.load(uid,paymentId)
   const txid=p.transaction?.txid
   if(p.status?.developer_completed||txid){
    if(!p.status?.developer_completed)await this.pi('/payments/'+encodeURIComponent(paymentId)+'/complete','POST',{txid})
    await this.credit(paymentId,product)
   }else if(!p.status?.cancelled&&!p.status?.user_cancelled){
    await this.pi('/payments/'+encodeURIComponent(paymentId)+'/cancel','POST')
    await this.ctx.storage.put('pay:'+paymentId,{product:product.id,status:'cancelled',at:Date.now()})
   }
   return ok(await this.summary())
  },true)
 }

 async totals(){return (await this.ctx.storage.get('totals'))||{gold:0,gems:0}}
 async credit(paymentId,product){
  const record=await this.ctx.storage.get('pay:'+paymentId)
  if(record?.status==='completed')return
  const t=await this.totals()
  const writes={['pay:'+paymentId]:{product:product.id,status:'completed',at:Date.now()},totals:{gold:t.gold+product.gold,gems:t.gems+product.gems}}
  if(product.once)writes['bought:'+product.id]=true
  if(product.days){
   const card=await this.ctx.storage.get('monthly')
   writes.monthly={until:Math.max(Date.now(),card?.until||0)+product.days*DAY,last:card?.last||''}
  }
  await this.ctx.storage.put(writes)
 }

 async summary(){
  const [card,starter]=await Promise.all([this.ctx.storage.get('monthly'),this.ctx.storage.get('bought:starter')])
  const active=!!card&&card.until>Date.now()
  return {totals:await this.totals(),owned:starter?['starter']:[],monthly:active?{until:card.until,claimable:card.last!==today()}:null}
 }

 status(){return this.guarded(async()=>ok(await this.summary()))}

 claim(){
  return this.guarded(async()=>{
   const card=await this.ctx.storage.get('monthly'),day=today()
   if(!card||card.until<=Date.now())throw new PaymentError(400,'No active monthly card.')
   if(card.last===day)throw new PaymentError(409,'Already collected today. Come back tomorrow.')
   const {daily}=Catalog.find('monthly'),t=await this.totals()
   await this.ctx.storage.put({monthly:{...card,last:day},totals:{gold:t.gold+daily.gold,gems:t.gems+daily.gems}})
   return ok(await this.summary())
  },true)
 }

 saveProfile(text){
  return this.guarded(async()=>{
   if(typeof text!=='string'||text.length>MAX_PROFILE)throw new PaymentError(400,'Profile too large.')
   let value
   try{value=JSON.parse(text)}catch{throw new PaymentError(400,'Invalid profile.')}
   if(!value||typeof value!=='object'||Array.isArray(value))throw new PaymentError(400,'Invalid profile.')
   const at=Date.now()
   await this.ctx.storage.put('profile',{text,at})
   return ok({at})
  })
 }
 loadProfile(){return this.guarded(async()=>ok({profile:(await this.ctx.storage.get('profile'))||null}))}
}
