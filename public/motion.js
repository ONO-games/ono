const Motion=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let pending=[],until=0
 function later(ms,fn){const handle=setTimeout(()=>{pending=pending.filter(x=>x!==handle);fn()},ms);pending.push(handle)}
 function clear(){
  pending.forEach(clearTimeout);pending=[];until=0
  document.querySelectorAll('.flight,.cast,.burstFX,body > .showFx,.center > .showFx,.skipSign,.drawBadge').forEach(el=>el.remove())
 }
 const box=el=>{
  if(!el)return null
  const face=el.classList.contains('fingerDown')&&el.querySelector('svg.print')
  const b=(face||el).getBoundingClientRect()
  return {x:b.x+b.width/2,y:b.y+b.height/2,w:el.offsetWidth,angle:Number((innerWidth<=innerHeight?el.dataset.phoneAngle:null)??el.dataset.angle??0)}
 }
 const seat=i=>document.querySelector('[data-seat="'+i+'"]')
 function capture(){
  const coords={}
  document.querySelectorAll('.hand [data-slot]:not([hidden])').forEach(e=>coords[e.dataset.slot]=box(e))
  document.querySelectorAll('[data-seat]').forEach(s=>coords['seat'+s.dataset.seat]=box(s.querySelector('.backs .card:last-child')||s.querySelector('.avatar')))
  return coords
 }
 function arrange(old){
  if((reduced.matches||Lobby.isOpt(2)))return
  // Read all post-layout positions before starting any animation.
  const moved=[]
  for(const e of document.querySelectorAll('.hand [data-slot]:not([hidden])')){
   const orig=old[e.dataset.slot]
   if(!orig)continue
   const b=box(e),x=orig.x-b.x,y=orig.y-b.y
   if(Math.abs(x)<innerWidth*.9&&Math.hypot(x,y)>.5)moved.push([e,x,y,getComputedStyle(e).translate])
  }
  for(const [e,x,y,end] of moved)e.animate([{translate:x+'px '+y+'px'},{translate:end}],{duration:215,easing:'cubic-bezier(.22,.9,.3,1)'})
 }
 function trajectory(t,style){
  const wave=Math.sin(Math.PI*t),s=3*t*t-2*t*t*t
  if(style===1)return {u:s,bend:.21*wave,spin:360*s,lift:1.2,bank:50*wave}
  if(style===2)return {u:1-(1-t)**1.6,bend:.17*Math.sin(2*Math.PI*t),spin:-22*Math.sin(2*Math.PI*t),lift:1.55,bank:-23*wave}
  if(style===3)return {u:t<.22?t*.22:(.0484+.9516*(1-(1-(t-.22)/.78)**3)),bend:.065*Math.sin(4*Math.PI*t)*(1-t),spin:13*Math.sin(4*Math.PI*t)*(1-t),lift:.58,bank:22*wave}
  return {u:1-(1-t)**1.36,bend:wave*.085,spin:0,lift:1,bank:16*wave}
 }
 function fly(from,to,face,delay,ms,flip,backOnly=false,style=0){
  if(Lobby.extra().watch&&!face?.r)backOnly=true
  if(!from||!to||(reduced.matches||Lobby.isOpt(2)))return
  const el=document.createElement('div'),shade=document.createElement('div')
  el.className='flight';shade.className='cast'
  const back=from.plane?stockBack():art(-1,'')
  el.innerHTML='<div>'+ (backOnly?back:art(face.c,face.r))+'</div>'+(flip?'<div>'+back+'</div>':'')
  document.body.append(shade,el)
  // Project the parabolic lift from a virtual tabletop. The offset
  // shadow stays on the table and softens as the card gains height.
  const path=[],shadow=[]
  const dx=to.x-from.x,dy=to.y-from.y,h=Math.min(100,Math.hypot(dx,dy)*.32+14)
  for(let i=0;i<=24;i++){
   const t=i/24,{u,bend,spin,lift,bank}=trajectory(t,style),z=4*h*t*(1-t)*lift
   const x=from.x+dx*u+dy*bend,y=from.y+dy*u
   const r=from.angle+(to.angle-from.angle)*u+spin
   const scale=(from.w*(1-u)+to.w*u)/100
   const tilt=Math.sin(t*Math.PI)*-33
   const turn=flip?180*(1-(3*t*t-2*t*t*t)):bank
   // Ease out of the exact projection of the top card as it lifts off the stack.
   const k=Math.max(0,1-u*2)
   const plane=from.plane?`matrix(${from.plane.map((v,j)=>v*k+(j===0||j===3?1-k:0)).join(',')},0,0)`:''
   path.push({transform:`translate3d(${x-50}px,${y-70-z*.39}px,0) perspective(680px) translateZ(${z}px) rotateZ(${r}deg) ${plane} rotateX(${tilt}deg) rotateY(${turn}deg) scale(${scale})`})
   shadow.push({transform:`translate(${x-50+z*.18}px,${y-65+z*.16}px) rotate(${r}deg) scale(${scale*(1+z*.002)})`,opacity:.26-z*.00165})
  }
  for(const [node,frames] of [[el,path],[shade,shadow]]){
   const a=node.animate(frames,{delay,duration:ms,fill:'both'})
   if(delay)node.style.visibility='hidden'
   if(delay)later(delay,()=>node.style.visibility='visible')
   a.onfinish=()=>node.remove()
   later(delay+ms+90,()=>node.remove())
  }
 }
 function waitFor(el,ms){
  if(!el||!ms)return
  el.animate([{visibility:'hidden'},{visibility:'hidden'}],{duration:ms})
 }
 function sparkle(el,color){
  if(!el||(reduced.matches||Lobby.isOpt(2)))return
  const b=box(el)
  for(let i=0;i<11;i++){
   const e=document.createElement('i');e.className='burstFX'
   e.style.background=color;e.style.left=b.x+'px';e.style.top=b.y+'px'
   document.body.append(e)
   const a=i*2.4,d=42+Math.random()*43
   const x=d*Math.sin(a),y=d*Math.cos(a)
   const anim=e.animate(Array.from({length:19},(_,j)=>{
    const t=j/18
    return {transform:`perspective(420px) translate3d(${x*t}px,${(y-d*.5)*t+d*t*t}px,${80*t*(1-t)}px) rotateY(${j*38}deg) rotateZ(${j*19}deg) scale(${1.2-t*.84})`,opacity:Math.min(1,3*(1-t))}
   }),{duration:480})
   anim.onfinish=()=>e.remove()
  }
 }
 function drawOrigin(){
  // Measure the 120 × 168 face itself. The clipped sprite sheet can have a
  // much larger bounding box than the part shown by a custom card back.
  const button=document.querySelector('.felt .deck'),face=button.querySelector('.stockFace>rect')
  if(face?.getBoundingClientRect().width){
   const m=face.getScreenCTM()
   if(m&&Math.hypot(m.a,m.b)>0){
    const {x,y}=box(face),scale=Math.hypot(m.a,m.b)
    return {x,y,w:120*scale,angle:0,plane:[m.a,m.b,m.c,m.d].map(v=>v/scale)}
   }
  }
  const deck=box(button)
  deck.angle=-14;deck.w*=innerWidth/innerHeight<1.2?.64:.80
  return deck
 }
 function hammer(i,g,noFx){
  const node=i===g.me?document.querySelector('.mySeat .sampleFace,.mySeat .avatar'):seat(i)?.querySelector('.avatar')
  if(!node)return
  const r=node.getBoundingClientRect(),size=Math.max(54,Math.min(r.width*1.45,126))
  const badge=document.createElement('div')
  badge.className='catchHit'
  badge.setAttribute('role','status')
  badge.style.cssText=`width:${size}px;left:${Math.min(innerWidth-size-4,Math.max(4,r.left+r.width/2-size/2))}px;top:${Math.max(1,r.top-size*.55)}px`
  badge.innerHTML=`<svg viewBox="0 0 120 120" aria-hidden="true">
  <g stroke="#712313" stroke-width="3" stroke-linejoin="round">
   <path d="M44 47 93 106Q109 113 111 95L55 36Z" fill="#ffa826"/>
   <path d="M58 54 101 99" stroke="#fff098" stroke-width="5"/>
   <g transform="rotate(-40 49 45)">
    <rect x="15" y="17" width="61" height="57" rx="11" fill="#ed3632"/>
    <path d="M25 25H68" stroke="#ff9282" stroke-width="8"/>
    <rect x="6" y="12" width="18" height="66" rx="7" fill="#ffc41a"/>
    <rect x="66" y="12" width="18" height="66" rx="7" fill="#ffc41a"/>
    <path d="M13 20v20m60-20v20" stroke="#fff5a5" stroke-width="6" stroke-linecap="round"/>
   </g></g></svg><b>+2</b>`
  document.body.append(badge)
  AudioFX.cue('bonk',noFx?0:.15)
  if(!noFx){
   badge.firstChild.animate([{transform:'translateY(-25%) rotate(42deg)'},{transform:'translateY(15%) rotate(-24deg)',offset:.48},{transform:'translateY(-12%) rotate(14deg)',opacity:1,offset:.8},{transform:'translateY(-15%)',opacity:0}],{duration:320,fill:'forwards'})
   node.animate([{scale:1},{scale:'.90  .78',offset:.22},{scale:'1.07 1.06',offset:.66},{scale:1}],{delay:148,duration:270})
   badge.lastChild.animate([{scale:.5,opacity:0},{scale:1.2,opacity:1,offset:.3},{scale:1,opacity:1}],{delay:148,duration:280,fill:'backwards'})
  }else badge.firstChild.remove()
  setTimeout(()=>badge.remove(),960)
 }

 // These two actions replace whole hands. Hide the new racks until the
 // exchange finishes, and keep the next turn from interrupting the reveal.
 function exchange(old,g,step,coords,pile,impact,noFx){
  const shuffle=step.x.r==='Shuffle',actor=step.i
  const seats=shuffle?g.players.map((_,i)=>i):[actor,step.target]
  const board=document.querySelector('.board')
  const name=i=>i===g.me&&!Lobby.extra().watch?I18n.translate('You'):g.players[i].name
  const title=shuffle?'Shuffle Hands':'Swap Hands'
  const tag=document.createElement('aside')
  tag.className='exchangeNote'
  tag.setAttribute('role','status')
  tag.innerHTML='<b></b><span></span>'
  tag.firstChild.textContent=I18n.translate(title)
  tag.lastChild.textContent=shuffle?name(actor)+' · '+I18n.translate('Collecting hands'):name(actor)+' ⇄ '+name(step.target)
  board.append(tag)
  const start=impact+380,deal=start+(shuffle?1210:850),land=deal+(shuffle?740:0)
  const duration=land+1020
  board.classList.add('exchanging')
  const center={...pile,w:Math.min(82,innerWidth*.144,innerHeight*.16),angle:0}
  const racks=seats.map(i=>{
   const own=i===g.me
   const rack=own?document.querySelector('.hand'):seat(i).querySelector('.backs')
   const end=box(own?rack: rack.querySelector('.card:last-child'))||box(rack)
   const from=own?box(rack):coords['seat'+i]||end
   const point=b=>({...b,w:center.w*(own?1.15:.82),angle:own?0:b.angle})
   const was=old.players[i].count-(i===actor?1:0)
   const now=g.players[i].count
   const badge=document.createElement('span')
   badge.className='exchangeCount'
   badge.textContent=String(was)
   const avatar=own?board.querySelector('.mySeat'):seat(i).querySelector('.person')
   avatar.append(badge)
   return {rack,from:point(from),to:point(end),badge,was,now}
  })
  if(!noFx){
   racks.forEach(({rack,from,was},j)=>{
    rack.style.opacity='0'
    const target=shuffle?center:racks[1-j].to
    // A short fan represents each packet, even with a very large hand.
    for(let k=0;k<Math.min(was,3);k++){
     const fan=(k-1)*center.w*.19
     const origin={...from,x:from.x+fan,angle:from.angle+fan}
     const dest={...target,x:target.x+fan*.55,angle:target.angle+fan}
     fly(origin,dest,null,0,start+k*55+(shuffle?440:720),false,true,0)
    }
   })
   if(shuffle){
    later(start+435,()=>{
     AudioFX.cue('riffle')
     tag.lastChild.textContent=I18n.translate('Mixing cards')
     for(let k=0;k<5;k++){
      const card=document.createElement('div')
      card.className='mixPacket'
      card.innerHTML=art(-1,'')
      card.style.cssText='left:'+center.x+'px;top:'+center.y+'px;width:'+center.w+'px'
      board.append(card)
      const tilt=(k-2)*9
      card.animate([0,1,-1,0].map(t=>({transform:'translate(-50%,-50%) translateX('+t*tilt*3+'%) rotate('+(tilt+t*22)+'deg)'})),{duration:790,easing:'ease-in-out'})
      later(790,()=>card.remove())
     }
    })
    racks.forEach(({to,now},j)=>{
     for(let k=0;k<Math.min(3,now);k++){
      const at=deal+j*48+k*63
      fly(center,{...to,angle:to.angle+(k-1)*9},null,at,450,false,true)
      later(at,()=>AudioFX.cue('deal',0,to.x/innerWidth-0.5))
     }
    })
   }else later(start,()=>AudioFX.cue('cross'))
  }
  if(shuffle)later(deal,()=>tag.lastChild.textContent=I18n.translate('Dealing new hands'))
  later(land,()=>{
   AudioFX.cue('received')
   const own=racks[seats.indexOf(g.me)]
   if(own&&!Lobby.extra().watch){
    const label=shuffle?I18n.translate('Your hand'):name(actor===g.me?step.target:actor)+' → '+name(g.me)
    tag.lastChild.textContent=label+' · '+own.now+' '+I18n.translate('Cards')
   }else if(shuffle)tag.lastChild.textContent=I18n.translate('Cards')+' · '+racks.map(r=>r.now).join(' / ')
   for(const {rack,badge,now} of racks){
    rack.style.opacity=''
    badge.textContent=String(now)
    if(!noFx)rack.animate([{opacity:.2,scale:'.91'},{opacity:1,scale:'1.025'},{scale:'1'}],{duration:290})
   }
  })
  later(duration,()=>{
   board.classList.remove('exchanging')
   tag.remove()
   racks.forEach(r=>r.badge.remove())
  })
  return duration
 }

 function experience(old,g,record,coords,finish){
  clear()
  const noFx=(reduced.matches||Lobby.isOpt(2))||document.hidden,deck=drawOrigin()
  const dest=document.querySelector('.discard'),pile=box(dest);pile.angle=innerWidth<=innerHeight?16:19
  let duration=0
  const mine=g.turn===g.me
  if(!old&&g.seq===0){
   if(!noFx){
    const own=[...document.querySelectorAll('.hand .card')]
    const hands=g.players.map((_,i)=>i===g.me?own:[...seat(i).querySelectorAll('.backs .card')])
    const targets=hands.map(hand=>hand.map(box))
    hands.forEach((hand,i)=>hand.forEach((e,j)=>{
     const start=(j*hands.length+i)*22,span=190
     const face=Lobby.extra().watch?null:g.hand[Number(e.dataset.index)]
     waitFor(e,start+span-12)
     fly(deck,targets[i][j],face,start,span,i===g.me,i!==g.me)
     if(i===g.me)later(start,()=>AudioFX.cue('deal'))
     duration=Math.max(duration,start+span)
    }))
   }else AudioFX.cue('sort')
  }else if(old&&g.seq===old.seq+1){
   const step=record.steps.at(-1),x=step.x,actor=step.i
   let impact=x&&!noFx?(actor===g.me?175:295):0
   if(step.index===-3){
    hammer(step.who,g,noFx);impact=noFx?0:160
   }else if(step.index===-2){
    AudioFX.cue('ono')
    if(actor===g.me&&!noFx)perform(dest,1,Lobby.effect(1))
   }
   const src=coords[actor===g.me?x?.k:'seat'+actor]
   const pan=src?Math.max(-.8,Math.min(.8,src.x/innerWidth*2-1)):0
   if(x){
    AudioFX.cue('play',0,pan)
    if(!noFx){
     fly(src,pile,x,0,impact,actor!==g.me,false,actions[x.r]&&actor===g.me&&!Lobby.extra().watch?Lobby.effect(0):0)
     waitFor(dest,impact-14)
     dest.animate([{scale:'1.045'},{scale:'.985'},{scale:'1'}],{delay:impact,duration:190})
    }
    later(impact,()=>{
     AudioFX.cue('land')
     const action=x.r==='Custom'?g.custom:x.r
     const next=(actor+old.dir+g.players.length)%g.players.length
     if(!noFx&&g.winner===null){
      if(action==='Skip')skipSign(dest,g.color,avatar(next,g))
      if(action==='Reverse')reverseSweep(dest,g)
     }
     if(actions[x.r]&&!noFx&&!exchanging&&action!=='Reverse'&&action!=='Skip'&&actor===g.me&&!Lobby.extra().watch)perform(dest,x.c===4?2:0,Lobby.effect(x.c===4?2:0),g.color)
     if(actions[x.r]&&g.winner===null){
      AudioFX.cue(x.r,.04);sparkle(dest,palette[g.color])
      if(!noFx&&!exchanging){
       const label=document.createElement('span');label.className='impactText'
       label.textContent=x.c===4?(x.r==='Custom'?g.custom:wildTitles[x.r])+' · '+Game.colors[g.color]:x.r
       dest.parentElement.append(label);setTimeout(()=>label.remove(),990)
      }
      const effect=action==='Reverse'?document.querySelector('.orbit'):avatar(next,g)
      if(!noFx&&effect)effect.animate(action==='Reverse'?[{scale:1},{scale:1.07,offset:.4},{scale:1}]:[{scale:'1'},{scale:'1.17',rotate:'-7deg'},{scale:'1'}],{duration:440,easing:'ease-out'})
     }
    })
    duration=impact+25
    if(g.players[actor].count===1&&(!g.manual||step.called))later(impact+190,()=>{if(!g.manual||actor!==g.me||Lobby.extra().watch)AudioFX.cue('ono');if(!noFx&&!exchanging&&actor===g.me&&!Lobby.extra().watch)perform(dest,1,Lobby.effect(1))})
   }
   const exchanging=(x?.r==='Swap'||x?.r==='Shuffle')&&g.winner===null
   if(exchanging)duration=exchange(old,g,step,coords,pile,impact,noFx)
   else g.players.forEach((p,i)=>{
    const gain=p.count-old.players[i].count
    if(!noFx&&gain>1&&step.index!==-3)drawBadge(g,i,gain,impact)
    for(let j=0;j<gain;j++){
     const idx=p.count-gain+j
     const target=i===g.me?document.querySelector('[data-index="'+idx+'"]'):seat(i).querySelector('.backs .card:nth-last-child('+(gain-j)+')')
     const start=noFx?0:impact+j*90,ms=noFx?0:205
     if(!noFx&&target&&!target.hidden){
      waitFor(target,start+ms-12)
      fly(deck,box(target),Lobby.extra().watch?null:g.hand[idx],start,ms,i===g.me,i!==g.me)
     }
     later(start,()=>AudioFX.cue('draw',0,-.3))
     duration=Math.max(duration,start+ms)
    }
   })
   if(!noFx){
    if(!exchanging)arrange(coords)
    const actionLabel=document.querySelector('.turnCopy')
    if(duration){
     const actual=actionLabel.innerHTML
     actionLabel.parentElement.classList.add('inFlight')
     actionLabel.innerHTML='<b></b><div></div>'
     actionLabel.firstChild.textContent=x?faceName(x):'Drawing'
     actionLabel.lastChild.textContent=actor===g.me?'You':g.players[actor].name
     later(duration,()=>{actionLabel.innerHTML=actual;actionLabel.parentElement?.classList.remove('inFlight')})
    }
    for(let i=0;i<g.players.length;i++){
     if(i===g.me)continue
     const counter=seat(i).querySelector('small')
     const n=old.players[i].count,change=g.players[i].count-n
     if(change&&x?.r!=='Swap'&&x?.r!=='Shuffle'){
      counter.textContent=n
      for(let j=1;j<=Math.abs(change);j++)later(change>0?impact+200+(j-1)*90:impact,()=>{
       counter.textContent=n+j*Math.sign(change)
       counter.animate([{scale:1.46},{scale:1}],{duration:210})
      })
     }
    }
   }
  }
  if(!noFx&&duration){
   const board=document.querySelector('.board')
   board.classList.add('moving')
   if(mine&&!Lobby.extra().watch&&g.winner===null)board.classList.add('interactiveTurn')
   later(duration,()=>board.classList.remove('moving'))
  }
  until=performance.now()+duration
  if(g.winner!==null){
   later(duration,()=>{
    const win=Lobby.won(g)
    AudioFX.cue(win?'won':'end')
    if(win&&!noFx)perform(dest,3,Lobby.effect(3))
    later(noFx?0:win?1690:250,finish)
   })
  }else if(mine&&(!old||old.turn!==g.me))later(duration,()=>AudioFX.cue('turn'))
 }
 const kinds=['Card play','ONO call','Wild color','Victory']
 const variants=[['Classic','Cyclone','Spring bloom','Lightning'],['Classic','Champion','Comic pop','Fireball'],['Color wheel','Color splash','Prism','Orbit'],['Confetti','Stars','Petals','Quiet']]
 function avatar(i,g){
  return i===g.me?document.querySelector('.mySeat .sampleFace,.mySeat .avatar'):seat(i)?.querySelector('.avatar')
 }
 function skipSign(dest,c,recipient){
  const sign=document.createElement('div'),b=box(dest),end=box(recipient)||b
  sign.className='skipSign';sign.style.cssText='left:'+b.x+'px;top:'+b.y+'px;--face:'+palette[c]+';--base:'+dark[c]
  sign.innerHTML='<i></i>'
  document.body.append(sign)
  const scale=Math.min(.8,Math.max(.32,end.w/sign.offsetWidth*.83))
  sign.animate(Array.from({length:33},(_,j)=>{
   const t=j/32,u=Math.min(1,Math.max(0,(t-.22)/.51)),p=u*u*(3-2*u)
   const zoom=Math.min(1,t*6)*(1-.28*p-(.72-scale)*p)
   return {transform:'translate('+(end.x-b.x)*p+'px,'+((end.y-b.y)*p-38*Math.sin(p*Math.PI))+'px) scale('+zoom+') rotate('+(p-1)*35+'deg)',opacity:Math.min(1,t*10,(1-t)*5)}
  }),{duration:1080,fill:'both'}).onfinish=()=>sign.remove()
 }
 function drawBadge(g,i,count,start){
  const to=avatar(i,g)
  if(!to)return
  const pos=box(to),badge=document.createElement('span')
  badge.className='drawBadge'
  badge.style.left=Math.max(32,Math.min(innerWidth-32,pos.x))+'px'
  badge.style.top=Math.max(30,pos.y-pos.w*.18)+'px'
  badge.style.setProperty('--accent',palette[g.color])
  document.body.append(badge)
  for(let n=1;n<=count;n++)later(start+180+(n-1)*90,()=>{
   badge.textContent='+'+n
   badge.animate([{scale:.86},{scale:1.13},{scale:1}],{duration:90})
  })
  badge.animate([{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.75},{opacity:0,transform:'translateY(-15px)'}],{delay:start+175,duration:650+count*90,fill:'both'}).onfinish=()=>badge.remove()
 }
 function reverseSweep(dest,g){
  const fx=document.createElement('span')
  fx.className='showFx'
  fx.style.cssText='width:min(48vw,50vh);z-index:auto'
  dest.before(fx)
  dest.parentElement.querySelector('.orbit')?.animate([{opacity:1},{opacity:.08,offset:.16},{opacity:.08,offset:.78},{opacity:1}],{duration:1020})
  animateField(fx,(ctx,s,t)=>{
   ctx.globalAlpha*=Math.min(1,(1-t)*5)
   ctx.scale(1,.71)
   for(const offset of [0,Math.PI]){
    const head=offset+g.dir*tau*(1-(1-t)**2)
    for(let i=0;i<30;i++){
     const a=head-g.dir*(30-i)*.066
     ctx.lineWidth=.4+i*.2
     ctx.strokeStyle=palette[g.color]
     ctx.beginPath();ctx.arc(0,0,41,a,a+.074*g.dir,g.dir<0);ctx.stroke()
    }
    ctx.save();ctx.rotate(head);ctx.translate(41,0);ctx.scale(1,g.dir)
    ctx.fillStyle=palette[g.color];ctx.strokeStyle='#fff8d5';ctx.lineWidth=1
    ctx.beginPath();ctx.moveTo(-8,-3);ctx.lineTo(0,10);ctx.lineTo(8,-3);ctx.closePath();ctx.fill();ctx.stroke()
    ctx.restore()
   }
  },false,false,990)
  setTimeout(()=>fx.remove(),1020)
 }
 // Draw in table units, independent of device pixel density. Only the active
 // stage ticks. Thumbnails and reduced motion get a single composed frame.
 function animateField(fx,paint,still,preview,ms,z=1){
  const canvas=document.createElement('canvas')
  canvas.className='fxField'
  canvas.width=canvas.height=still?220:Math.min(560,Math.round(284*(devicePixelRatio||1)))
  canvas.style.cssText='position:absolute;inset:-10%;width:120%;height:120%;z-index:'+z
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  fx.append(canvas)
  const scale=canvas.width/120
  ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2)
  const start=performance.now(),duration=preview?3350:ms
  function frame(now){
   const t=still?.47:Math.max(0,Math.min(1,(now-start)/duration))
   ctx.clearRect(-60,-60,120,120)
   ctx.save()
   if(!still){
    const k=1-Math.pow(1-Math.min(1,t*6),3)
    ctx.scale(.52+.48*k,.52+.48*k)
    ctx.globalAlpha=k
   }
   paint(ctx,t*duration/1000,t)
   ctx.restore()
   if(!still&&t<1)requestAnimationFrame(time=>{if(canvas.isConnected&&!document.hidden)frame(time)})
  }
  frame(start)
 }
 const tau=Math.PI*2
 function glow(ctx,x,y,r,bright,edge){
  const grad=ctx.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,bright);grad.addColorStop(1,edge)
  ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function fire(ctx,s){
  glow(ctx,0,-2,49,'#ff6b00f5','#ff410000')
  // Each rising tongue has a separate birth phase, drift and lifetime.
  for(let i=0;i<27;i++){
   const phase=(i*.618+s*(.85+(i%5)*.18))%1
   const a=(i*.382%1)*Math.PI
   const x=31*Math.cos(a),y=11-27*Math.sin(a)
   const h=(16+14*Math.sin(a)+6*Math.cos(i*7))*(.48+.52*Math.sin(phase*Math.PI))
   const w=(5+4*Math.sin(phase*Math.PI))*(1-.32*phase)
   const drift=5*Math.sin(i+9*s)+h*.26
   ctx.save()
   ctx.translate(x,y-6*phase);ctx.rotate(.34*Math.cos(a))
   ctx.globalAlpha*=Math.min(1,phase*6,(1-phase)*6)
   function tongue(f,tint){
    ctx.save();ctx.scale(f,f);ctx.fillStyle=tint;ctx.beginPath()
    ctx.moveTo(-w,4)
    ctx.bezierCurveTo(-w*1.4,-h*.42,drift-w*1.7,-h*.47,drift,-h)
    ctx.bezierCurveTo(drift-w*.43,-h*.55,w*1.46,-h*.58,w,4)
    ctx.quadraticCurveTo(0,10,-w,4);ctx.fill();ctx.restore()
   }
   tongue(1,'#ff4812');tongue(.79,'#ff9b08');tongue(.49,'#fff374')
   ctx.restore()
  }
  glow(ctx,0,3,34,'#fff9a6','#ff970000')
  for(let i=0;i<25;i++){
   const t=(i*.754+s*(.52+i%4*.17))%1
   const x=38*Math.sin(i*23)+t*9+Math.sin(9*s+i)*3,y=19-t*73
   ctx.fillStyle=i%3?'#ffe661':'#ff7821'
   ctx.beginPath();ctx.ellipse(x,y,.84*Math.sin(t*Math.PI),2.1*Math.sin(t*Math.PI),.38,0,tau);ctx.fill()
  }
 }
 function cyclone(ctx,s){
  // Perspective projection of strips wound around a moving conical axis.
  // Render the far arcs first so the front wall occludes the rear wall.
  const axis=h=>5*Math.sin(5*s+4*h)*(1-h)
  function point(h,a){
   const r=5+37*Math.pow(h,1.35),z=r*Math.sin(a),k=175/(175-z)
   return [(axis(h)+r*Math.cos(a))*k,(37-65*h+.32*z)*k]
  }
  ctx.save();ctx.rotate(.16)
  glow(ctx,0,0,48,'#36dcffb0','#0e75d800')
  for(const front of [false,true]){
   for(let j=0;j<6;j++){
    const h=.1+.166*j,turn=s*(8.7-j*.51)+j*2.24
    const path=[]
    for(let k=0;k<=64;k++){
     const a=turn+tau*.94*k/64,level=h+.126*(k/64-.5)
     const width=(.022+.059*Math.sin(Math.PI*k/64))*(.7+h*.42)
     path.push([point(level+width,a),point(level-width,a),Math.sin(a)])
    }
    const gradient=ctx.createLinearGradient(-9-37*h,0,9+37*h,0)
    const colors=front?['#1380cc','#7ffbff','#fff','#19e5ef','#0075bd']:['#0c80c5','#064995','#149ddb','#1f69bf','#72faff']
    colors.forEach((col,i)=>gradient.addColorStop(i/4,col))
    for(let start=0;start<64;){
     const side=path[start][2]>=0
     let end=start+1
     while(end<64&&(path[end][2]>=0)===side)end++
     if(side===front){
      ctx.beginPath();ctx.moveTo(...path[start][0])
      for(let k=start+1;k<=end;k++)ctx.lineTo(...path[k][0])
      for(let k=end;k>=start;k--)ctx.lineTo(...path[k][1])
      ctx.closePath();ctx.fillStyle=gradient;ctx.fill()
      ctx.beginPath();ctx.moveTo(...path[start][0])
      for(let k=start+1;k<=end;k++)ctx.lineTo(...path[k][0])
      ctx.lineWidth=front?.98:.56;ctx.strokeStyle=front?'#e4ffff':'#63edff';ctx.stroke()
     }
     start=end
    }
   }
  }
  for(let i=0;i<17;i++){
   const h=(i*.619+s*.55)%1,a=s*8+i*5
   const [x,y]=point(h,a)
   ctx.fillStyle='#c4ffff';ctx.beginPath();ctx.arc(x+6*Math.cos(a),y,1+.48*Math.sin(a),0,tau);ctx.fill()
  }
  ctx.restore()
 }
 function electricity(ctx,s){
  const tick=Math.floor(s*15)
  for(const side of [-1,1]){
   ctx.beginPath()
   for(let k=0;k<=18;k++){
    const t=k/18,x=side*(20+18*Math.sin(Math.PI*t)+4*Math.sin(21*k+tick*9+side)),y=-34+68*t
    if(!k)ctx.moveTo(x,y)
    else ctx.lineTo(x,y)
   }
   ctx.lineJoin='round';ctx.strokeStyle='#38d9ff99';ctx.lineWidth=3.2;ctx.stroke()
   ctx.strokeStyle='#fffbd7';ctx.lineWidth=.85;ctx.stroke()
  }
 }

 // The 4x4 artwork atlas is shared by the chooser and the table. Coordinates
 // below are relative to the centre of a 100-unit square, positive y down.
 function perform(target,kind,index,color=1,preview=false,thumb=false){
  if(!target?.isConnected)return
  const still=thumb||reduced.matches||Lobby.isOpt(2),id=4*kind+index
  if(!preview&&still)return
  const fx=document.createElement('span'),b=box(target)
  fx.className='showFx sceneFX set'+kind+' fxVariant'+id
  fx.setAttribute('aria-hidden','true')
  const size=preview?Math.min(target.clientWidth*.92,target.clientHeight*.99):Math.min(kind===3?320:242,innerHeight*.42,innerWidth*.53)
  fx.style.width=thumb?'100%':size+'px'
  fx.style.setProperty('--chosen',palette[color])
  const behind=!preview&&(kind===0||kind===2)&&target.classList.contains('discard')
  if(behind)fx.style.zIndex='auto'
  else if(!preview)Object.assign(fx.style,{position:'fixed',left:b.x+'px',top:b.y+'px'})
  const ms=[1050,1360,1220,1760][kind]
  const curve='cubic-bezier(.18,.76,.31,1)'
  function run(e,keys,duration=ms*.58,delay=0,easing=curve){
   if(!still)e.animate(keys,{duration,delay,easing,fill:'backwards'})
   return e
  }
  function layer(cls,w,x=0,y=0,z=1){
   const e=document.createElement('span')
   e.className=cls
   e.style.cssText='width:'+w+'%;left:'+(50+x)+'%;top:'+(50+y)+'%;z-index:'+z
   fx.append(e)
   return e
  }
  function sprite(n,w,x=0,y=0,z=1,r=0){
   const e=layer('fxPiece fxArt',w,x,y,z)
   e.style.backgroundPosition=(n%4*100/3)+'% '+Math.floor(n/4)*100/3+'%'
   // Artwork rows have slightly different baselines. Keep neighbouring
   // sprites outside the visible area when the sheet is downscaled.
   const row=Math.floor(n/4)
   e.style.clipPath='inset('+[1,0,0,0][row]+'% 1% '+[1,7,10,1][row]+'% 1%)'
   if(row===3)e.style.backgroundPositionY='97.6%'
   if(row===2)e.style.backgroundPositionY='65.5%'
   e.style.rotate=r+'deg' 
   return e
  }
  function pop(e,delay=0,from='scale(.15)'){
   return run(e,[{opacity:0,transform:from},{opacity:1,transform:'scale(1.12)',offset:.54},{transform:'scale(.97)',offset:.8},{transform:'none'}],460,delay)
  }
  // Ballistic particles are sampled along separate trajectories. The preview
  // holds the last composed frame, while the live particles travel off it.
  function spray(n,count,radius,base,gravity=0,start=0){
   for(let i=0;i<count;i++){
    const a=i*2.39996+.4,d=radius*(.76+.24*Math.cos(i*17)),x=d*Math.cos(a),y=d*Math.sin(a)
    const w=base*(.74+.4*(i%3)/2)
    const e=n<0?layer('fxPiece '+(n===-1?'fxDust':'fxFoil'),w,x,y,4):sprite(n,w,x,y,4,i*47)
    if(n===-2)e.style.background=['#ff4960','#ffda40','#67e7ff','#9affaf'][i%4]
    if(still)continue
    const frames=Array.from({length:21},(_,j)=>{
     const t=j/20,u=1-(1-t)**2,fall=gravity*(preview?Math.sin(Math.PI*t):1),dx=x*(u-1)+fall*Math.sin(t*6+i)*t*.28,dy=y*(u-1)+fall*t*t
     return {transform:'translate('+dx+'cqw,'+dy+'cqw) rotate('+(preview?(i%2?180:-180)*(t-1):(i%2?245:-180)*t)+'deg) scale('+(preview?u:.1+.97*Math.sin(t*2.1))+')',opacity:Math.min(1,t*6,preview?1:(1-t)*5)}
    })
    run(e,frames,ms*.76,start+i%5*29,'linear')
    e.style.opacity=preview?'1':'0'
   }
  }
  function spin(e,angle){
   return run(e,[{transform:'rotate('+angle+'deg) scale(.28)',opacity:0},{opacity:1,offset:.24},{transform:'none',opacity:1}],ms*.88)
  }
  function orbit(n,w,angle,rx,ry){
   const e=sprite(n,w,0,0,4)
   const path=Array.from({length:49},(_,j)=>{
    const a=angle+j*Math.PI/24
    return {transform:'translate('+rx*Math.cos(a)+'cqw,'+ry*Math.sin(a)+'cqw) scale('+(1+.22*Math.sin(a))+')'}
   })
   e.style.transform=path[0].transform
   run(e,path,ms*.9,0,'linear')
  }
  function wings(){
   // Hinge the two halves at their separate roots. Pitch trails the
   // downstroke, so the tips fold back as the wings recover.
   for(const side of [-1,1]){
    const wing=sprite(4,94,0,kind===1?-3:1)
    wing.style.clipPath=side<0?'inset(1% 50% 7% 1%)':'inset(1% 1% 7% 50%)'
    wing.style.transformOrigin=(50+side*4)+'% 70%'
    if(still)continue
    const cycles=preview?6:2
    const keys=Array.from({length:cycles*24+1},(_,j)=>{
     const t=j/(cycles*24),a=tau*cycles*t
     const open=Math.min(1,t*cycles*2.4),beat=Math.min(1,(1-t)*cycles*1.5)
     const roll=(13*Math.sin(a)-3)*beat+28*(1-open)
     const fold=(18+17*Math.cos(a-.4))*beat+34*(1-open)
     return {transform:'perspective(380px) translateY('+(beat*3*Math.sin(a-.7))+'%) rotateZ('+side*roll+'deg) rotateY('+side*fold+'deg) rotateX('+beat*9*Math.sin(a-.9)+'deg)',opacity:Math.min(1,open*3)}
    })
    run(wing,keys,preview?3300:ms,0,'linear')
   }
  }
  if(kind===0){
   if(index===0){
    wings()
    pop(sprite(0,25,0,-32,3),130,'translateY(-70%) rotate(-55deg)')
    spray(-1,7,45,8)
   }else if(index===1){
    animateField(fx,cyclone,still,preview,ms)
    orbit(0,13,0,42,24);orbit(0,10,Math.PI,42,24)
   }else if(index===2){
    for(const [j,x,y,w] of [[0,-24,19,41],[1,25,-17,37],[2,20,25,23],[3,-28,-16,19]])pop(sprite(2,w,x,y,1,23*j),j*74,'rotate(-90deg) scale(.01)')
    spray(2,8,42,11,19)
   }else{
    for(const side of [-1,1])run(sprite(3,56,side*23,-side*9,1,side===1?0:180),[{transform:'translateY(-60%) scale(.3)',opacity:0},{transform:'scale(1.17)',offset:.38,opacity:1},{transform:'scale(.94)',offset:.6},{transform:'none'}],360,side===1?0:125)
    animateField(fx,electricity,still,preview,ms,2)
    spray(-1,9,45,9,0,100)
   }
  }else if(kind===1){
   if(index===0){wings();pop(sprite(0,22,0,-25,2),140);spray(-1,6,45,8)}
   if(index===1){pop(sprite(15,93,0,2));pop(sprite(5,47,0,-21,2,-7),100,'translateY(-90%) rotate(-25deg)');spray(-1,6,45,8)}
   if(index===2){pop(sprite(6,96),0,'scale(.2) rotate(26deg)');spray(-2,12,46,5)}
   if(index===3){
    animateField(fx,fire,still,preview,ms)
    pop(sprite(7,79,0,6,2),0,'translate(72%,-56%) scale(.4)')
    spray(-1,9,45,6,-18)
   }
   const mark=layer('fxMark',80,0,index===1?10:4,5)
   mark.innerHTML=logo()
   pop(mark,120,index===2?'scale(1.6) rotate(18deg)':'translateY(65%) scale(.36)')
  }else if(kind===2){
   if(index===0)spin(sprite(8,94),-240)
   if(index===1){
    const paint=pop(sprite(9,97),0,'scale(.1,.6)')
    paint.style.filter='hue-rotate('+[-199,0,-74,-146][color]+'deg)'
    spray(-1,9,46,7,16)
   }
   if(index===2){pop(sprite(10,94),0,'rotateY(85deg) scale(.5)');spray(10,6,43,15)}
   if(index===3){spin(sprite(11,99),-48);orbit(0,15,2.8,41,30);orbit(10,13,5.9,41,30)}
   // At the table the active color and face remain visible after the reveal.
   if(preview){
    const gem=layer('fxGem',index===2?26:31,0,index===2?21:1,3)
    gem.textContent=suits[color]
    pop(gem,165)
   }
  }else{
   if(index===0){pop(sprite(12,43,-26,17,3,-12));pop(sprite(12,43,26,17,3,90),105);spray(-2,19,44,6,21,100)}
   if(index===1){for(const side of [-1,1])pop(sprite(0,31,side*30,2,2,side*17),130);spray(0,8,43,14,11)}
   if(index===2){pop(sprite(2,46,-22,12));pop(sprite(2,35,29,14),100);run(sprite(14,34,27,-20,4,18),[{transform:'translate(55%,95%) rotateY(70deg)'},{transform:'rotateY(0deg)'},{transform:'rotateY(63deg)'},{transform:'none'}],980);spray(2,8,44,12,24)}
   if(index===3)sprite(15,89,0,0)
   const cup=sprite(13,index===3?50:60,0,-6,3)
   if(index!==3)pop(cup,80,'translateY(50%) scale(.28)')
   if(!thumb){
    const caption=layer('fxWin',95,0,29,6)
    caption.textContent=I18n.translate('Victory!')
    if(index!==3)pop(caption,240)
   }
  }
  if(behind)target.before(fx)
  else (preview?target:document.body).append(fx)
  if(!preview){
   run(fx,[{opacity:0},{opacity:1,offset:.09},{opacity:1,offset:.7},{opacity:0}],ms,0,'linear')
   setTimeout(()=>fx.remove(),ms+40)
  }
 }
 function showcase(el,kind,n){
  el.querySelectorAll('.showFx').forEach(e=>e.remove())
  const card=el.querySelector('.samplePlay')
  card?.getAnimations().forEach(a=>a.cancel())
  if(kind===0&&card&&!reduced.matches&&!Lobby.isOpt(2))card.animate(Array.from({length:25},(_,i)=>{
   const t=i/24,{u,bend,spin,lift,bank}=trajectory(t,n)
   return {transform:`perspective(560px) translate3d(${-110*(1-u)-110*bend}%,${75*(1-u)-128*lift*t*(1-t)}%,${240*lift*t*(1-t)}px) rotateZ(${-18+28*u+spin}deg) rotateX(${-33*Math.sin(Math.PI*t)}deg) rotateY(${bank}deg)`}
  }),{duration:370})
  if(kind===0&&!reduced.matches&&!Lobby.isOpt(2))later(370,()=>perform(el,kind,n,1,true))
  else perform(el,kind,n,1,true)
 }

 return {exchangeDelay:()=>document.querySelector(".board.exchanging")?Math.max(0,until-performance.now()):0,exchanging:()=>!!document.querySelector(".board.exchanging"),variants,kinds,showcase,thumbnail:(el,k,i)=>perform(el,k,i,1,true,true),clear,capture,experience,arrange,locked:()=>performance.now()<until}
})()
