const assert=require('node:assert/strict'),G=require('./public/game'),A=require('./public/audit')
const players=Array.from({length:4},(_,i)=>({name:String(i)}))
function table(rank,opts={}){
 const g=A.island.start(players,'case',opts)
 g.color=1
 g.players[0].hand=[{r:rank,c:4,k:301},{c:0,r:'3',k:302}]
 return g
}
let g=table('+4')
g.players[0].hand.push({c:1,r:'5'})
assert.equal(G.islandMove(g,0,0,3),false)
g.players[0].hand.pop()
assert.equal(G.islandMove(g,0,0,4),false)
assert(G.islandMove(g,0,0,2));assert.equal(g.turn,2);assert.equal(g.color,2);assert.equal(g.players[1].hand.length,11)
g=table('Swap',{team:true})
assert(!G.islandMove(g,0,0,0,2));assert(G.islandMove(g,0,0,0,1));assert.equal(g.players[1].hand.length,1)
g=table('Custom',{custom:'Reverse'})
assert(G.islandMove(g,0,0,1));assert.equal(g.turn,3)
g=table('Shuffle')
assert(G.islandMove(g,0,0,1));assert.deepEqual(g.players.map(x=>x.hand.length),[5,6,6,5])
const observed=new Set()
for(let i=0;i<500;i++){
 const options={variant:['classic','wild','mercy','draft','contest','duel'][i%6],team:i%6!==5&&i%4===0,custom:['Skip','+2','Reverse'][i%3]}
 const game=A.island.start(players.slice(0,options.variant==='duel'?2:4),'case'+i,options)
 assert.equal(A.create().inspect(G.view(game,0),game.record).finalHands,undefined)
 const slots=()=>[...game.deck,...game.pile,...game.players.flatMap(q=>q.hand)].map(x=>x.k)
 while(game.winner===null){
  assert(game.seq<500);assert(G.auto(game));assert.equal(slots().length,113);assert.equal(new Set(slots()).size,113)
 }
 const v=G.view(game,0)
 const end=A.create().inspect(v,game.record);assert(end.checked);assert.deepEqual(end.finalHands,game.players.map(p=>p.hand))
 const wild=game.record.steps.find(s=>s.x?.c===4)
 game.record.steps.forEach(s=>observed.add(s.x?.r))
 if(wild){wild.color=(wild.color+1)%4;assert(A.create().inspect(v,game.record).failed)}
}
for(const r of ['+4','Wild','Shuffle','Swap','Custom','Skip','Reverse','+2'])assert(observed.has(r))
console.log('500 island rounds passed, all special cards and changed color rejection verified')

// A bot must choose its swap color using information it can see before the swap.
for(const hidden of [1,2,3]){
 const swap=table('Swap')
 for(let i=0;i<4;i++)swap.players[0].hand.push({r:'6',c:0,k:310+i})
 swap.players[1].hand=[{r:'8',c:hidden,k:340}]
 G.auto(swap)
 assert.equal(swap.players[0].hand[0].k,340)
 assert.equal(swap.color,0)
}
// Resume with the same shuffle stream, including after a recycle or hand shuffle.
for(let j=0;j<25;j++){
 const original=A.island.start(players,'continue-'+j,{variant:'mercy'})
 while(original.winner===null&&original.seq<15)G.auto(original)
 const record=JSON.parse(JSON.stringify(original.record))
 const rebuilt=A.island.restore(players,record)
 while(original.winner===null&&original.seq<500){
  G.auto(original);G.auto(rebuilt)
  assert.deepEqual(G.view(rebuilt,0),G.view(original,0))
 }
 record.steps[0].digest='bad'
 assert.throws(()=>A.island.restore(players,record))
}
console.log('Swap visibility and 25 restored game continuations passed')
