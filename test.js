const G=require('./public/game'),assert=require('node:assert/strict')
function deal(n=4){return G.deal(Array.from({length:n},(_,i)=>({name:'Seat '+i})))}
for(let t=0;t<1000;t++){
 const g=deal(2+t%3)
 assert.match(g.pile[0].r,/^[1-8]$/)
 assert.equal(G.move(g,1,0),false)
 assert.equal(G.view(g,0).players[1].hand,undefined)
 while(g.winner===null&&g.seq<5000){
 assert(G.auto(g));assert.equal(g.deck.length+g.pile.length+g.players.reduce((a,p)=>a+p.hand.length,0),88)
 }
 assert.notEqual(g.winner,null)
 if(g.winner>=0)assert.equal(g.players[g.winner].hand.length,0)
 assert(!G.auto(g))
}
for(const r of ['Skip','Reverse','+2']){
 for(const n of [2,3,4])for(const d of [-1,1]){
 const g=deal(n);g.color=3;g.dir=d
 g.players[0].hand[0]={c:3,r}
 assert(G.move(g,0,0))
 assert.equal(g.dir,r==='Reverse'?-d:d)
 assert.equal(g.turn,(n*2+d*(r==='Skip'||r==='Reverse'&&n===2?2:r==='Reverse'?-1:1))%n)
 assert.equal(g.players[(n+d)%n].hand.length,r==='+2'?9:7)
 assert(G.valid(g,{c:1,r}))
 assert(!G.valid(g,{c:2,r:'1'}))
 assert.equal(G.view(g,0).dir,g.dir)
 }
 const g=deal();g.players[0].hand=[{c:g.color,r}];assert(G.move(g,0,0));assert.equal(g.winner,0)
}
console.log('1000 rounds and all action tests passed')
const Audit=require('./public/audit')
let audit=Audit.create(),g=Audit.start([{name:'A'},{name:'B'},{name:'C'}],'room','test entropy')
while(g.winner===null){
 assert(!g.record.seed)
 const live=audit.inspect(G.view(g,0),g.record);assert(!live.failed);assert.equal(live.finalHands,undefined)
 G.auto(g)
}
const v=G.view(g,0)
const end=audit.inspect(v,g.record);assert(end.checked);assert.deepEqual(end.finalHands,g.players.map(p=>p.hand))
for(const edit of [r=>r.seed='changed',r=>r.steps.find(s=>s.x).proof[1]='2',r=>r.steps[0].i=42,r=>r.cards.reverse()]){
 const copy=structuredClone(g.record);edit(copy);assert(Audit.create().inspect(v,copy).failed)
}
console.log('Verified round and rejected altered proofs, moves, commitments and seed')
const P=require('./public/crypto')
const x={k:20,c:1,r:'Skip'},target={k:12,c:2,r:'2'},c=P.commitment('x',x.k,x)
const proof=P.noMatch('x',c,x,target,'context')
assert(P.checkDraw(c,x.k,target,'context',proof))
assert(!P.checkDraw(c,x.k,target,'other context',proof))
assert.throws(()=>P.noMatch('x',c,x,{...target,c:x.c},'context'))
assert.throws(()=>P.noMatch('x',c,x,{...target,r:x.r},'context'))
assert(Audit.create('wrong precommit').inspect(v,g.record).failed)
assert(Audit.create(null,'wrong nonce').inspect(v,g.record).failed)
const draw=g.record.steps.find(s=>s.index===-1)
if(draw){draw.proof=[['forged']];assert(Audit.create().inspect(v,g.record).failed)}
console.log('Draw proof, no-match and lobby input checks passed')
const longRound=Audit.start(Array.from({length:4},(_,i)=>({name:'P'+i})),'test','20')
while(longRound.winner===null)G.auto(longRound)
assert(longRound.serial>88)
assert(Audit.create().inspect(G.view(longRound,1),longRound.record).checked)
console.log('Recycled deck validated in a',longRound.seq,'move replay')
for(let n=2;n<=4;n++){
 const g=deal(n)
 g.players[0].hand=[{c:g.color,r:'Reverse'}]
 assert(G.move(g,0,0));assert.equal(g.turn,g.winner)
 const before=JSON.stringify(g)
 for(const index of [-1,0,100,'1',null])assert(!G.move(g,1,index))
 assert.equal(before,JSON.stringify(g))
}
console.log('Opening numbers and terminal state passed')
for(const variant of ['classic','wild','mercy','duel','draft','contest']){
 const n=variant==='duel'?2:4
 const seats=Array.from({length:n},(_,i)=>({name:'Player '+i}))
 const options={variant,team:['classic','wild'].includes(variant)}
 const game=Audit.start(seats,'modes','trial-'+variant,[],options)
 assert.equal(game.players[0].hand.length,variant==='mercy'?10:variant==='duel'?5:7)
 const audit=Audit.create()
 while(game.winner===null&&game.seq<500){
  assert(!audit.inspect(G.view(game,0),game.record).failed)
  G.auto(game)
 }
 assert(audit.inspect(G.view(game,0),game.record).checked)
 const tamper=structuredClone(game.record);tamper.options.team=!options.team
 assert(Audit.create().inspect(G.view(game,0),tamper).failed)
 console.log('Verified',variant,options.team?'2v2':'single',game.seq,'moves')
}
const wild=G.deal([{name:'A'},{name:'B'}],()=>0,false,{variant:'wild'})
wild.players[0].hand=[{r:'8',c:(wild.color+1)%4}]
assert(G.move(wild,0,0))
const mercy=G.deal([{name:'A'},{name:'B'}],()=>0,false,{variant:'mercy'})
mercy.players[0].hand[0]={r:'+2',c:mercy.color}
assert(G.move(mercy,0,0));assert.equal(mercy.turn,0);assert.equal(mercy.players[1].hand.length,12)

// Drawing is allowed even when a card matches: one card is added and the turn passes.
for(const engine of ['move','islandMove']){
 const g=deal(3);g.color=3;g.players[0].hand[0]={c:3,r:'5'}
 if(engine==='islandMove')g.island=true
 const before=g.players[0].hand.length
 assert(G[engine](g,0,-1),engine+' voluntary draw refused')
 assert.equal(g.players[0].hand.length,before+1)
 assert.equal(g.turn,1)
}
console.log('Voluntary draw with a playable card passed')

// Online/proof tables (record v7): voluntary draws while holding a playable card must not
// throw and the whole round must still verify for every seat.
for(const variant of ['classic','wild'])for(let trial=0;trial<6;trial++){
 const r=Audit.start([{name:'A'},{name:'B'},{name:'C'}],'vol'+variant+trial,'entropy'+trial,[],{variant})
 assert.equal(r.record.rules,7)
 const checkers=[0,1,2].map(()=>Audit.create())
 let voluntary=0,guard=0
 while(r.winner===null&&guard++<2000){
  const hand=r.players[r.turn].hand
  if(hand.some(x=>G.valid(r,x))&&(guard%3===0)&&G.move(r,r.turn,-1))voluntary++
  else G.auto(r)
  for(const [seat,c] of checkers.entries())assert(!c.inspect(G.view(r,seat),r.record).failed,'live check failed')
 }
 assert(r.winner!==null&&voluntary>0)
 for(const [seat,c] of checkers.entries())assert(c.inspect(G.view(r,seat),r.record).checked)
}
console.log('Voluntary draws verified on v7 online records')
// Teammates (same seat parity) cannot catch each other; opponents can.
{
 const t=G.deal([{name:'You'},{name:'B1',bot:true},{name:'Partner',bot:true},{name:'B3',bot:true}],undefined,false,{team:true,manual:true})
 t.players[3].hand=t.players[3].hand.slice(0,1);t.pending=3
 assert.equal(G.botCatcher(t),2)
 assert(!G.move(t,1,-3),'teammate catch accepted')
 assert(G.move(t,0,-3))
 assert.equal(t.players[3].hand.length,3)
}
console.log('Team catch rules passed')
// With nothing left to draw, a player holding a playable card must play instead of passing.
for(const engine of ['move','islandMove']){
 const e=deal(2);e.color=3;e.pile=[{c:3,r:'7',k:902}];e.deck=[]
 if(engine==='islandMove')e.island=true
 e.players[0].hand=[{c:3,r:'5',k:900},{c:0,r:'1',k:901}]
 assert(!G[engine](e,0,-1),engine+' allowed a pass with a playable card and an empty deck')
 e.players[0].hand=[{c:0,r:'1',k:901}]
 assert(G[engine](e,0,-1),engine+' refused a pass with no playable card')
}
console.log('Empty-deck pass rules passed')
