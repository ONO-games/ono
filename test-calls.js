const G=require('./public/game'),A=require('./public/audit'),assert=require('node:assert/strict')
for(let i=0;i<75;i++){
 const people=G.botLineup([],4)
 const opts={standard:i%3===0,manual:true}
 const g=i%3===1?A.start(people,'test','s'+i,[],opts):A.island.start(people,'s'+i,opts)
 let count=0
 while(g.winner===null){
  assert(g.seq<450)
  if(g.pending!=null){const safe=i%2===1;assert((g.island?G.islandMove:G.move)(g,safe?g.pending:(g.pending+1)%4,safe?-2:-3));count++}
  assert(G.auto(g,count>=2))
 }
 const v=G.view(g,0),s=A.create().inspect(v,g.record)
 assert(!s.failed&&s.checked, 'Failed game '+i)
}
console.log('75 mixed tables OK')

const people=G.botLineup([],4)
const classic=seed=>A.island.start(people,seed,{standard:true,manual:true})
const seen=new Set()
for(let n=0;n<400;n++){
 const g=classic('opening-'+n),rank=g.pile[0].r,first=(g.dealer+1)%4
 seen.add(rank)
 assert.equal(g.deck.length+1+g.players.flatMap(p=>p.hand).length,108)
 assert.notEqual(rank,'+4')
 assert.equal(g.turn,rank==='Reverse'?g.dealer:['Skip','+2'].includes(rank)?(first+1)%4:first)
 assert.equal(g.players[first].hand.length,rank==='+2'?9:7)
 if(rank==='Wild'){
  assert(!G.islandMove(g,first,-1))
  assert(G.islandMove(g,first,-7,2))
  assert.equal(g.color,2)
 }
}
for(const r of ['Reverse','Skip','+2','Wild'])assert(seen.has(r))

function table(){
 const g=classic('decisions')
 delete g.onMove
 Object.assign(g,{turn:0,dir:1,opening:false,color:0,pile:[{c:0,r:'2'}]})
 g.players[0].hand=[{c:0,r:'3',k:200},{c:1,r:'4',k:201}]
 return g
}
for(const choice of [-2,-3,0]){
 const g=table()
 assert(G.islandMove(g,0,0))
 assert.equal(g.pending,0)
 assert(!G.islandMove(g,0,-3))
 assert(!G.islandMove(g,1,-2))
 if(choice)assert(G.islandMove(g,choice===-2?0:1,choice))
 else assert(G.islandMove(g,1,-1))
 assert(!G.islandMove(g,1,-3))
 assert.equal(g.players[0].hand.length,choice===-3?3:1)
 if(choice)assert.equal(g.turn,1)
}
for(const guilty of [true,false]){
 const g=table()
 g.players[0].hand[1]={c:4,r:'+4',k:202}
 if(!guilty)g.players[0].hand[0].c=2
 assert(G.islandMove(g,0,1,3,null,true))
 assert.equal(g.pending,null)
 assert(G.islandMove(g,1,-6))
 assert.equal(g.players[0].hand.length,guilty?5:1)
 assert.equal(g.players[1].hand.length,guilty?7:13)
 assert.equal(g.turn,guilty?1:2)
 assert(!G.islandMove(g,1,-6))
}
const g=table()
g.deck.push({c:0,r:'7',k:203})
assert(G.islandMove(g,0,-1))
assert(!G.islandMove(g,0,0))
assert(!G.islandMove(g,0,-1))
assert(G.islandMove(g,0,-4))
assert.equal(g.turn,1)
assert.equal(G.score({winner:0,players:[{hand:[]},{hand:[{c:1,r:'7'},{c:2,r:'+2'},{c:4,r:'Wild'}]}]}),77)
console.log('Classic openings, catches, challenges, voluntary draw and scoring passed')
