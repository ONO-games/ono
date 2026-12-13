const Audit=(()=>{
 const [P,G]=typeof module!=='undefined'?[require('./crypto'),require('./game')]:[Proof,Game]
 const assert=b=>{if(!b)throw Error('Inconsistent game record')}
 const digest=g=>P.hash(g.turn,g.dir,g.winner,g.pile.slice(-3),g.players.map(p=>p.hand.length),...(g.manual?[g.pending]:[]))
 const rootOf=(a,n)=>P.hash(a.id,n,a.commit,a.cards.slice(0,88),a.prior,a.inputs,a.top,...(a.rules===5?[5,a.options]:a.rules===4?[4]:[]))
 const drawBind=(root,seq,seat)=>P.hash('draw',root,seq,seat)
 // precommitted: slot commitments computed earlier by an identical start() call
 // (the server does this on a worker thread). The open card is re-derived as a check.
 function start(players,id,secret,inputs=[],options,precommitted){
  const prior=P.hash('before',id,secret),seed=P.hash('seed',id,secret,inputs)
  const opts=G.config(options)
  const g=G.deal(players,P.random(seed),false,opts)
  const cards=[]
  g.recycled=xs=>{for(const x of xs)cards[x.k]=P.commitment(seed,x.k,x)}
  const top=g.pile[0],all=[...g.deck,...g.pile,...g.players.flatMap(p=>p.hand)]
  if(Array.isArray(precommitted)&&precommitted.length===all.length&&JSON.stringify(precommitted[top.k])===JSON.stringify(P.commitment(seed,top.k,top)))cards.push(...precommitted)
  else g.recycled(all)
  g.record={rules:5,options:opts,id,prior,inputs,commit:P.hash('round',id,seed),cards,top:g.pile[0],steps:[]}
  const root=rootOf(g.record,players.length)
  g.record.open=P.prove(seed,g.pile[0].k,g.pile[0],root)
  let drawProof
  g.beforeDraw=(hand,target)=>{
   const bind=drawBind(root,g.seq,g.turn)
   drawProof=hand.map(x=>{
    const normal=P.noMatch(seed,cards[x.k],x,target,bind)
    if(g.variant!=='wild')return normal
    return [normal,P.noMatch(seed,cards[x.k],x,{...target,r:'8'},P.hash(bind,'wild'))]
   })
  }
  g.onMove=(i,index,x,color,target,called,who)=>{
   const step={i,index,x:x||null,digest:digest(g),...(g.manual?{called,who}:{})}
   step.proof=x?P.prove(seed,x.k,x,P.hash(root,g.seq,i,index,step.digest),cards[x.k]):index===-1?drawProof:null
   g.record.steps.push(step)
   if(g.winner!==null){g.record.seed=seed;g.record.secret=secret}
  }
  return g
 }
 // Public shadow game. Unknown cards have impossible tags. Only the
 // chosen slot is opened. A draw requires a proof for each hidden slot.
 function shadow(a,n,root){
  assert(n>=2&&n<=4&&Number.isInteger(a.top.k)&&a.top.k>=0&&a.top.k<88&&(a.rules>=4?/^[1-8]$/.test(a.top.r):a.rules===undefined&&Number(a.top.r)>0))
  assert(P.check(a.cards[a.top.k],a.top.k,a.top,root,a.open))
  if(a.rules===5){
   assert(JSON.stringify(G.config(a.options))===JSON.stringify(a.options))
   assert(!a.options.team||n===4)
  }else assert(!a.options)
  const g=G.deal(Array.from({length:n},()=>({name:''})),()=>0,!a.rules,a.options)
  g.deck=Array.from({length:88},(_,k)=>({k,c:-1,r:'?'})).filter(x=>x.k!==a.top.k)
  for(const p of g.players)p.hand=g.deck.splice(-g.size)
  g.pile=[a.top];g.color=a.top.c
  g.recycled=xs=>{for(let x of xs){x.c=-1;x.r='?'}}
  return g
 }
 function create(prior,own){
  let root,g,steps=[],snapshots=[],plays=0,draws=0,checked=false,failed=false,oldCards=[]
  return {inspect(v,a){
   let finalHands
   if(a?.rules===6)return Audit.island.inspect(v,a)
   try{
    assert(!prior||prior===a.prior)
    assert(!own||a.inputs[v.me]===own)
    assert(v.color===v.pile.at(-1).c)
    assert(!failed&&a&&a.cards.length>=88&&v.seq===a.steps.length)
    const current=rootOf(a,v.players.length)
    if(!root){root=current;g=shadow(a,v.players.length,root)}
    if(a.rules===5)assert(g.team===v.team&&g.variant===v.variant)
    assert(!!g.manual===!!v.manual&&current===root&&steps.length<=v.seq)
    for(let j=0;j<oldCards.length;j++)assert(oldCards[j]===JSON.stringify(a.cards[j]))
    for(let j=oldCards.length;j<a.cards.length;j++)oldCards.push(JSON.stringify(a.cards[j]))
    for(let j=0;j<v.seq;j++){
     const s=a.steps[j],h=P.hash(s)
     if(j<steps.length){assert(steps[j]===h);continue}
     assert(Number.isInteger(s.index)&&Number.isInteger(s.i)&&g.players[s.i])
     if(s.index< -1){
      assert(g.manual&&s.who===g.pending&&s.x===null&&s.proof===null&&s.called===false)
      assert(G.move(g,s.i,s.index)&&digest(g)===s.digest)
      steps.push(h);continue
     }
     assert(s.i===g.turn)
     if(g.manual)assert(s.who===null&&typeof s.called==='boolean'&&(!s.called||s.index>=0&&g.players[s.i].hand.length===2))
     const hand=g.players[s.i].hand
     if(s.index>=0){
      assert(hand[s.index].k===s.x.k)
      assert(P.check(a.cards[s.x.k],s.x.k,s.x,P.hash(root,j+1,s.i,s.index,s.digest),s.proof))
      hand[s.index]=s.x
      plays++
     }else{
      const bind=drawBind(root,j,s.i)
      assert(s.x===null&&hand.length===s.proof.length)
      hand.forEach(({k},m)=>{
       const top=g.pile.at(-1),proof=s.proof[m]
       assert(P.checkDraw(a.cards[k],k,top,bind,g.variant==='wild'?proof[0]:proof))
       if(g.variant==='wild')assert(P.checkDraw(a.cards[k],k,{...top,r:'8'},P.hash(bind,'wild'),proof[1]))
      })
      draws++
     }
     assert(G.move(g,s.i,s.index,s.called)&&digest(g)===s.digest)
     steps.push(h)
    }
    const visible=P.hash(v.turn,v.dir,v.winner,v.pile,v.players.map(p=>p.count),...(g.manual?[v.pending]:[]))
    assert(a.cards.length===g.serial&&visible===digest(g))
    assert(v.hand.length===g.players[v.me].hand.length&&v.hand.every((x,i)=>x.k===g.players[v.me].hand[i].k))
    const seen=P.hash(visible,v.hand)
    if(snapshots[v.seq])assert(snapshots[v.seq]===seen)
    snapshots[v.seq]=seen
    if(v.winner!==null){
     assert(a.secret&&a.prior===P.hash('before',a.id,a.secret)&&a.seed===P.hash('seed',a.id,a.secret,a.inputs))
     assert(a.seed&&P.hash('round',a.id,a.seed)===a.commit)
     const replay=G.deal(v.players.map(p=>({name:p.name})),P.random(a.seed),!a.rules,a.options)
     replay.recycled=xs=>{for(const x of xs)assert(JSON.stringify(P.commitment(a.seed,x.k,x))===JSON.stringify(a.cards[x.k]))}
     replay.recycled([...replay.deck,...replay.pile,...replay.players.flatMap(p=>p.hand)])
     const compare=()=>{if(snapshots[replay.seq])assert(snapshots[replay.seq]===P.hash(digest(replay),replay.players[v.me].hand))}
     compare()
     for(const s of a.steps){
      assert(P.hash(replay.players[s.i].hand[s.index]||null)===P.hash(s.x))
      assert(G.move(replay,s.i,s.index,s.called)&&digest(replay)===s.digest)
      compare()
     }
     assert(replay.winner===v.winner);checked=true;finalHands=replay.players.map(p=>p.hand)
    }
   }catch{failed=true}
   return {root,plays,draws,failed,checked,...(finalHands&&!failed?{finalHands}:{})}
  }}
 }
 return {create,start}
})()
if(typeof module!=='undefined')module.exports=Audit

// Local replays check deterministic consistency. No cryptographic proof claim.
Audit.island=(()=>{
 const [P,G]=typeof module!=='undefined'?[require('./crypto'),require('./game')]:[Proof,Game]
 const snap=g=>P.hash(g.turn,g.dir,g.winner,g.color,g.pile,g.hand,g.players.map(p=>p.count),g.variant,g.team,g.custom,g.me,...(g.standard?[g.opening,g.drawn,g.challenge,g.dealer]:[]),...(g.manual?[g.pending]:[]))
 function start(players,secret,opts={}){
  const options={...G.config(opts),custom:opts.custom||'Skip',...(opts.standard===true?{standard:true}:{})}
  const {manual,...layout}=options
  const seed=P.hash('island',secret,layout,players.length)
  const g=G.islandDeal(players,P.random(seed),options)
  g.record={rules:6,id:'practice',options,secret,steps:[]}
  g.onMove=(i,index,x,color,target,called,who)=>g.record.steps.push({i,index,x:x||null,color,target,...(g.manual?{called,who}:{}),digest:snap(G.view(g,0))})
  return g
 }
 function restore(players,a){
   const g=start(players,a.secret,a.options)
   if(P.hash(g.record.options)!==P.hash(a.options))throw Error()
   for(const s of a.steps){
    if(!G.islandMove(g,s.i,s.index,s.color,s.target,s.called)||P.hash(g.record.steps.at(-1))!==P.hash(s))throw Error()
   }
   return g
 }
 function inspect(v,a){
  try{
   const n=v.players.length
   if(!v.island||v.me!==0||a.rules!==6||a.id!=='practice'||n<2||n>4||a.options.team&&n!==4||a.steps.length!==v.seq||typeof a.secret!=='string')throw Error()
   const g=restore(v.players.map(()=>({name:''})),a)
   if(snap(G.view(g,0))!==snap(v))throw Error()
   const plays=a.steps.filter(s=>s.x).length
   return {root:P.hash('local6',a.secret,a.options,n),plays,draws:a.steps.filter(s=>s.index===-1).length,checked:g.winner!==null,failed:false,...(g.winner!==null?{finalHands:g.players.map(p=>p.hand)}:{})}
  }catch{return {failed:true}}
 }
 return {start,restore,inspect}
})()
