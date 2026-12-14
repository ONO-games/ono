const Game=(()=>{
const colors=['Red','Blue','Green','Yellow'],ranks=['1','2','3','4','5','6','7','8','Skip','Reverse','+2']
function shuffle(a,random){for(let i=a.length-1;i;i--){let j=random(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const variants=['classic','wild','mercy','duel','draft','contest']
function config(o={}){
 return {variant:variants.includes(o.variant)?o.variant:'classic',team:o.team===true,...(o.manual===true?{manual:true}:{}),...([4,8,20,40].includes(o.stake)||o.variant==="wild"&&o.stake===2?{stake:o.stake}:{})}
}
function deal(players,random=n=>Math.floor(Math.random()*n),legacy=false,options={}){
 const {variant,team}=config(options)
 const size=variant==='mercy'?10:variant==='duel'?5:7
 const deck=[]
 for(let c=0;c<4;c++)for(let copy=0;copy<2;copy++)for(let r of ranks)deck.push({c,r})

 shuffle(deck,random);deck.forEach((x,k)=>x.k=k)
 const top=deck.splice(deck.findIndex(x=>/^[1-8]$/.test(x.r)||(legacy&&x.r==='+2')),1)[0]
 return {manual:options.manual===true,pending:null,variant,team,size,legacy,serial:88,random,players:players.map(p=>({...p,hand:deck.splice(-size)})),deck,pile:[top],color:top.c,dir:1,turn:0,winner:null,msg:'Match the color or symbol',seq:0,stalls:0}
}
function valid(g,x){
 if(g.standard&&(g.opening||g.challenge||g.drawn!=null&&g.drawn!==x?.k))return false
 if(g.island&&x?.c===4)return x.r!=='+4'||!(g.hand||g.players[g.turn].hand).some(y=>y.c===g.color)
 return x&&(g.variant==='wild'&&x.r==='8'||g.color===x.c||x.r===g.pile.at(-1).r)}
const canDraw=g=>g.deck.length>0||g.pile.length>1
function draw(g,p){
 if(!g.deck.length&&g.pile.length>1){let t=g.pile.pop();g.deck=shuffle(g.pile,g.random).map(x=>({c:x.c,r:x.r,k:g.serial++}));g.pile=[t];g.recycled?.(g.deck)}
 if(!g.deck.length)return false
 p.hand.push(g.deck.pop());return true
}
// Call and catch actions have their own sequence numbers, but never take a turn.
// A move accepted by the host closes the previous call window.
function callAction(g,i,index){
 if(!g.manual||g.winner!==null||g.pending==null||!Number.isInteger(i)||!g.players[i])return false
 const who=g.pending,player=g.players[who]
 // Teammates (same seat parity) cannot catch each other.
 if(player.hand.length!==1||!(index===-2&&i===who||index===-3&&i!==who&&!(g.team&&i%2===who%2)))return false
 if(index===-3){
  const count=Number(draw(g,player))+Number(draw(g,player))
  g.msg=player.name+' missed ONO · +'+count
 }else g.msg=player.name+' · ONO!'
 g.pending=null;g.seq++
 g.onMove?.(i,index,null,null,null,false,who)
 return true
}
function finishMove(g,i,index,x,color,target,called){
 const one=g.manual&&!!x&&g.winner===null&&g.players[i].hand.length===1
 g.pending=one&&called!==true?i:null
 g.seq++
 g.onMove?.(i,index,x,color,target,one&&called===true,null)
 return true
}
function botCatcher(g){
 return g.pending==null?-1:g.players.findIndex((p,i)=>p.bot&&i!==g.pending&&!(g.team&&i%2===g.pending%2))
}
const names=['Bodhi','Anika','Roux','Indie','Ren','Maia','Bao','Dev','Rafi','Kiki','Otto','Mila','Tao','Noor','Mochi','Pearl',
 'Sunny','Riya','Rusty','Juno','Hiro','Faye','Boba','Ravi','Kofi','Yumi','Finn','Cleo','Ken','Amal','Snow','Iris',
 'Axel','Neha','Flint','Zuri','Jay','Maple','Bam','Raj','Dion','Lumi','Scout','Ivy','Ash','Sara','Biscuit','Opal']
let previousBots=[]
function botLineup(players,n,last=previousBots){
 if(n<=0)return []
 const used=new Set(players.map(p=>p.name)),avoid=new Set(last.map(s=>names.indexOf(s)%16))
 const pool=shuffle(names.map((name,id)=>({name,id})),m=>Math.floor(Math.random()*m))
 const out=[]
 for(const {name,id} of pool){
  if(used.has(name)||avoid.has(id%16))continue
  out.push({name,bot:true});avoid.add(id%16)
  if(out.length===n)break
 }
 previousBots=out.map(p=>p.name)
 return out
}

function move(g,i,index,called=false){
 if(index===-2||index===-3)return callAction(g,i,index)
 if(!Number.isInteger(i)||i<0||i>=g.players.length||i!==g.turn||g.winner!==null||!Number.isInteger(index))return false
 const p=g.players[i],n=g.players.length,x=p.hand[index]
 let advance=1
 const seat=steps=>(i+steps*g.dir+n*2)%n
 if(index===-1){
 // Drawing is always allowed, even with a playable card (official rule), except when
 // nothing is left to draw: passing then would let a player force a stalemate.
 if(!canDraw(g)&&p.hand.some(y=>valid(g,y)))return false
 g.beforeDraw?.(p.hand,g.pile.at(-1));const got=draw(g,p)
 g.msg=p.name+(got?' drew one':' passed')
 g.stalls=got?0:g.stalls+1
 if(g.stalls>=n)g.winner=-1
 }else{
 if(!valid(g,x))return false
 g.stalls=0;p.hand.splice(index,1);g.pile.push(x);g.color=x.c
 g.msg=p.name+' played '+colors[x.c]+' '+x.r
 if(!p.hand.length)g.winner=i
 if(x.r==='Skip'&&g.winner===null){
  advance=2
  g.msg=p.name+' skipped '+g.players[seat(1)].name
 }else if(x.r==='Reverse'&&g.winner===null){
  g.dir*=-1
  if(n===2)advance=2
  g.msg=p.name+(n===2?' reversed and plays again':' reversed the order')
 }else if(x.r==='+2'&&(g.manual||g.winner===null)){
  const target=g.players[seat(1)]
  const total=Number(draw(g,target))+Number(draw(g,target))
  if(g.manual||g.variant==='mercy')advance=2
  g.msg=target.name+' drew '+total+(advance===2?' and misses the turn':' and keeps the turn')
 }
 }
 g.turn=g.winner!==null&&!g.legacy?i:seat(advance);return finishMove(g,i,index,x,null,null,called)
}
function auto(g,called=true){
 if(g.island)return islandAuto(g,called)
 const h=g.players[g.turn].hand
 const count=c=>h.filter(x=>x.c===c).length
 const score=x=>count(x.c)+(x.r==='Skip'?6:x.r==='+2'?4:x.r==='Reverse'?2:0)
 const card=h.filter(x=>valid(g,x)).sort((a,b)=>score(b)-score(a))[0]
 return move(g,g.turn,h.indexOf(card),called)
}
function view(g,i){return {...(g.standard?{standard:true,opening:g.opening,drawn:g.drawn,challenge:g.challenge?.actor==null?null:{actor:g.challenge.actor},dealer:g.dealer}:{}),...(g.manual?{manual:true,pending:g.pending}:{}),...(g.island?{island:true,custom:g.custom}:{}),variant:g.variant,team:g.team,canDraw:canDraw(g),me:i,dir:g.dir,players:g.players.map(p=>({name:p.name,count:p.hand.length,bot:p.bot})),hand:g.players[i].hand,pile:g.pile.slice(-3),color:g.color,turn:g.turn,msg:g.msg,winner:g.winner,seq:g.seq}}
// Local island rules. Network rounds keep their original deck and protocol.
// Extra decisions in a Classic game against bots. All are recorded as moves.
function startClassic(g,cards){
 const n=g.players.length
 // Simulate a high-card cut for the first dealer. Symbols count as zero.
 const cut=cards.slice(0,n).map(x=>Number(x.r)||0)
 const dealer=cut.indexOf(Math.max(...cut))
 shuffle(cards,g.random)
 g.deck=cards;g.standard=true;g.serial=108;g.dealer=dealer
 g.drawn=null;g.challenge=null;g.opening=false
 for(const p of g.players)p.hand=[]
 for(let k=0;k<7*n;k++)draw(g,g.players[(dealer+1+k)%n])
 const top=cards.pop()
 if(top.r==='+4'){
  cards.push(top)
  const i=cards.findIndex(x=>x.r!=='+4')
  g.pile=[cards.splice(i,1)[0]]
  shuffle(cards,g.random)
 }else g.pile=[top]
 const first=g.pile[0]
 g.color=first.c;g.turn=(dealer+1)%n
 if(first.r==='Reverse'){g.turn=dealer;g.dir=-1}
 if(first.r==='Wild')g.opening=true
 if(first.r==='+2'){draw(g,g.players[g.turn]);draw(g,g.players[g.turn])}
 if(first.r==='Skip'||first.r==='+2')g.turn=(g.turn+1)%n
 return g
}
function classicDecision(g,i,index,color){
 const next=()=>{g.turn=(i+g.dir+g.players.length)%g.players.length}
 if(g.opening){
  if(index!==-7||!Number.isInteger(color)||color<0||color>3)return false
  g.opening=false;g.color=color;g.msg=g.players[i].name+' chose '+colors[color]
 }else if(g.challenge){
  if(index!==-5&&index!==-6)return false
  const {actor,guilty}=g.challenge
  const success=index===-6&&guilty,recipient=success?actor:i
  let count=0
  for(let j=0;j<(index===-6&&!success?6:4);j++)if(draw(g,g.players[recipient]))count++
  g.msg=(index===-6?(success?'Challenge won':'Challenge lost'):'Draw four')+' · '+g.players[recipient].name+' +'+count
  if(!success)next()
  g.challenge=null
 }else if(index===-4&&g.drawn!=null){
  g.drawn=null;g.msg=g.players[i].name+' passed';next()
 }else return false
 return finishMove(g,i,index,null,index===-7?color:null,null,false)
}
function score(g){
 return g.players.reduce((total,p,i)=>i===g.winner||g.team&&g.winner%2===i%2?total:total+p.hand.reduce((t,x)=>t+(x.c===4?50:/^\d$/.test(x.r)?Number(x.r):20),0),0)
}

function islandDeal(players,random,options={}){
 const g=deal(players,()=>0,false,options),cards=[]
 for(let c=0;c<4;c++){
  cards.push({c,r:'0'})
  for(let n=0;n<2;n++)for(const r of [...ranks,'9'])cards.push({c,r})
  cards.push({c:4,r:'Wild'},{c:4,r:'+4'})
 }
 if(!options.standard)for(const r of ['Swap','Shuffle','Custom','Custom','Custom'])cards.push({c:4,r})
 shuffle(cards,random);cards.forEach((x,k)=>x.k=k)
 if(options.standard){
  g.island=true;g.custom='Skip';g.random=random
  return startClassic(g,cards)
 }
 const top=cards.splice(cards.findIndex(x=>/^\d$/.test(x.r)),1)[0]
 g.players.forEach(p=>p.hand=cards.splice(-g.size))
 return Object.assign(g,{deck:cards,pile:[top],color:top.c,random,island:true,serial:113,custom:['Skip','Reverse','+2'].includes(options.custom)?options.custom:'Skip'})
}
function islandMove(g,i,index,color,target,called=false){
 if(index===-2||index===-3)return callAction(g,i,index)
 if(g.turn!==i||g.winner!==null||!Number.isInteger(index))return false
 if(g.standard&&(g.opening||g.challenge||index< -3))return classicDecision(g,i,index,color)
 if(index< -1)return false
 const p=g.players[i],x=p.hand[index],n=g.players.length
 const seat=k=>(i+g.dir*(k%n)+n)%n
 let advance=1
 if(index===-1){
  // Drawing is always allowed, even with a playable card (official rule). Classic rules
  // only refuse a second draw while the drawn card is waiting to be played or passed.
  if(g.standard&&g.drawn!=null||!canDraw(g)&&p.hand.some(y=>valid(g,y)))return false
  const drawn=draw(g,p)
  if(g.standard&&drawn&&valid(g,p.hand.at(-1))){g.drawn=p.hand.at(-1).k;advance=0}
  g.msg=p.name+(drawn?' drew one':' passed')
  g.stalls=drawn?0:g.stalls+1
  if(g.stalls>=n)g.winner=-1
 }else{
  const bluff=g.standard&&x?.r==='+4'&&!valid(g,x)
  if(!valid(g,x)&&!(bluff&&(g.drawn==null||x.k===g.drawn)))return false
  if(x.c===4&&(!Number.isInteger(color)||color<0||color>3))return false
  if(x.r==='Swap'&&p.hand.length>1&&(!Number.isInteger(target)||!g.players[target]||target===i||g.team&&target%2===i%2))return false
  if(g.standard)g.drawn=null
  g.stalls=0;p.hand.splice(index,1);g.pile.push(x);g.color=x.c===4?color:x.c
  const r=x.r==='Custom'?g.custom:x.r
  g.msg=p.name+(x.c===4?' chose '+colors[g.color]:' played '+colors[x.c]+' '+r)
  if(!p.hand.length)g.winner=i
  if(g.standard&&r==='+4'&&g.winner===null){
   g.challenge={actor:i,guilty:bluff}
  }else if(r==='+2'||r==='+4'){
   const next=g.players[seat(1)]
   let total=0
   for(let j=0;j<Number(r);j++)if(draw(g,next))total++
   advance=2;g.msg=next.name+' drew '+total+' · Turn skipped'
  }else if(g.winner===null){
   if(r==='Skip'){advance=2;g.msg=p.name+' skipped '+g.players[seat(1)].name}
   if(r==='Reverse'){g.dir*=-1;if(n===2)advance=2;g.msg=n===2?p.name+' plays again':'Direction reversed'}
   if(r==='Swap'){
    const other=g.players[target],h=p.hand
    p.hand=other.hand;other.hand=h;g.msg=p.name+' swapped with '+other.name
   }
   if(r==='Shuffle'){
    const all=shuffle(g.players.flatMap(q=>q.hand),g.random)
    for(const q of g.players)q.hand=[]
    all.forEach((card,j)=>g.players[seat(j+1)].hand.push(card))
    g.msg='Hands shuffled and dealt again'
   }
  }
 }
 g.turn=g.winner===null?seat(advance):i
 return finishMove(g,i,index,x,x?.c===4?color:null,x?.r==='Swap'?target??null:null,called)
}
function islandAuto(g,called){
 if(g.challenge)return islandMove(g,g.turn,Math.random()<.28?-6:-5)
 if(g.opening)return islandMove(g,g.turn,-7,g.players[g.turn].hand.find(x=>x.c<4)?.c??0)
 const h=g.players[g.turn].hand
 const count=c=>h.filter(x=>x.c===c).length
 const score=x=>x.c===4?({'+4':6,Swap:h.length>5?8:0,Custom:4,Shuffle:0,Wild:1})[x.r]:count(x.c)+(['Skip','Reverse','+2'].includes(x.r)?5:0)
 const x=h.filter(x=>valid(g,x)).sort((a,b)=>score(b)-score(a))[0]
 const t=g.players.map((_,i)=>i).filter(i=>i!==g.turn&&(!g.team||g.turn%2!==i%2)).sort((a,b)=>g.players[a].hand.length-g.players[b].hand.length)[0]
 const c=[0,1,2,3].sort((a,b)=>count(b)-count(a))[0]
 if(!x&&g.drawn!=null)return islandMove(g,g.turn,-4)
 return islandMove(g,g.turn,h.indexOf(x),c,t,called)
}
return {score,botLineup,botCatcher,portrait:name=>names.indexOf(name)%16,islandDeal,islandMove,config,deal,move,auto,valid,view,colors}
})()
if(typeof module!=='undefined')module.exports=Game
