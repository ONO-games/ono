// Products sold for Pi. The browser shows this list; the Cloudflare server checks every
// payment against it (product, amount, one-time limit) before approving or crediting it.
// Items are cosmetic game currency with no cash value and cannot be withdrawn or traded.
const Catalog=(()=>{
 // Pricing anchor: 1 Pi buys 5,000 coins or 250 diamonds at the base rate (1 diamond is
 // worth 20 coins, the same rate used when unlocking items with diamonds). Larger packs
 // add a bonus; the starter pack and monthly card are the best value to reward commitment.
 const products=[
  {id:'starter',kind:'offer',name:'Starter pack',pi:0.3,gold:3000,gems:100,once:true,note:'One per account'},
  {id:'monthly',kind:'offer',name:'Monthly card',pi:1,gold:500,gems:0,days:30,daily:{gold:250,gems:5},note:'500 coins now, then 250 coins and 5 diamonds every day for 30 days'},
  {id:'coins1',kind:'coins',name:'Coin stack',pi:0.2,gold:1000,gems:0},
  {id:'coins2',kind:'coins',name:'Coin pouch',pi:0.5,gold:3000,gems:0,bonus:20},
  {id:'coins3',kind:'coins',name:'Coin bag',pi:1,gold:6500,gems:0,bonus:30},
  {id:'coins4',kind:'coins',name:'Coin chest',pi:2,gold:15000,gems:0,bonus:50},
  {id:'gems1',kind:'gems',name:'Diamond handful',pi:0.2,gold:0,gems:50},
  {id:'gems2',kind:'gems',name:'Diamond pouch',pi:0.5,gold:0,gems:150,bonus:20},
  {id:'gems3',kind:'gems',name:'Diamond bag',pi:1,gold:0,gems:325,bonus:30},
  {id:'gems4',kind:'gems',name:'Diamond chest',pi:2,gold:0,gems:750,bonus:50}
 ]
 const gemValue=20
 // Cosmetic prices, paid from the in-game balance. null = free. {gold} items can also be
 // unlocked with diamonds at gemValue; {gems} items are diamond-only premium picks.
 // Typical free income is about 150-300 coins a day (wins, daily gift, free pass), so
 // 300-800 coin items take a few days of play and 1,000+ items about a week.
 const c=gold=>({gold}),d=gems=>({gems}),free=null
 const items={
  frame:[free,c(300),c(300),c(500),c(500),c(800),c(800),d(40),d(40)],
  playFx:[free,c(400),c(700),d(30)],
  callFx:[free,c(400),c(700),d(30)],
  wildFx:[free,c(400),c(700),d(30)],
  // 'Quiet' (last finale) stays free: it is the low-motion choice.
  finale:[free,c(400),c(700),free],
  scenePair:[free,c(800),c(800),c(1200),c(1200),d(50)],
  sceneExtra:[free,c(300),c(300),c(400),c(400),c(500),c(500),d(25)],
  sticker:[free,free,free,free,c(200),c(200),c(200),d(15),d(15)],
  // Avatar ids: 0-7 classic faces, 8-27 crew (8-13 are the free starter crew).
  avatar:id=>id<4||(id>=8&&id<14)?free:id<6?c(400):id<8?d(25):id<20?c(500):id<25?c(900):d(40)
 }
 function itemPrice(kind,i,pairs=0){
  if(kind==='avatar')return items.avatar(i)
  if(kind==='scene')return (i<pairs?items.scenePair[i]:items.sceneExtra[i-pairs])??c(1000)
  return items[kind]?.[i]??free
 }
 return {products,find:id=>products.find(p=>p.id===id),gemValue,gemsFor:coins=>Math.ceil(coins/gemValue),itemPrice}
})()
if(typeof module!=='undefined')module.exports=Catalog
