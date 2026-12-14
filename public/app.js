const $=id=>document.getElementById(id), main=$('main'),modal=$('modal'),mode=document.documentElement.dataset.mode
const palette=['#f6202d','#1076cf','#209d36','#ffda00'],dark=['#cf0819','#004391','#087422','#efb900'],suits=['▲','●','■','◆']
const actions={Wild:'Pick the next color.','+4':'Choose a color. Next player draws four and skips. Only legal without the active color.',Swap:'Trade hands with an opponent and pick a color.',Shuffle:'Mix all hands and deal again, then choose a color.',Custom:'Choose a color and apply the selected house rule.',Skip:'The next player misses a turn.',Reverse:'Change direction. With two players, play again.','+2':'Draw two and miss a turn.'}
const icons={
 motion:'<path d="M2 7h6M1 12h5m-4 5h5M9 17l4-12 9 3-4 12z"/>',
 vibrate:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M3 8v8m18-8v8M11 18h2"/>',
 smile:'<circle cx="12" cy="12" r="10"/><path d="M8 9v1m8-1v1M8 14q4 6 8 0"/>',
 bubble:'<path d="M4 17a9 9 0 1 1 5 3l-6 2zM8 12h.1m4 0h.1m4 0h.1"/>',
 bell:'<path d="M5 10a7 7 0 0 1 14 0v4l2 4H3l2-4zM10 21h4M3 2l18 20"/>',
 sun:'<circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 play:'<path d="M6 4v16l14-8Z" fill="currentColor"/>',
 people:'<circle cx="9" cy="8" r="4"/><path d="M2 20v-2q0-5 7-5t7 5v2M16 5q6 3 0 6m2 3q4 1 4 6"/>',
 bot:'<rect x="3" y="7" width="18" height="14" rx="5"/><path d="M12 7V3m-1 0h2M8 13v2m8-2v2"/>',
 next:'<path d="m9 5 7 7-7 7"/>', sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6M19 5q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5"/>',
 help:'<circle cx="12" cy="12" r="10"/><path d="M9 9c0-5 9-4 6 1l-3 3v1m0 3v.1"/>',
 exit:'<path d="M11 4H4v16h7m-2-8h12m-5-5 5 5-5 5"/>',
 cards:'<rect x="8" y="3" width="13" height="17" rx="2"/><path d="M5 5 2 6l3 15"/>',
 sort:'<path d="M7 4v16m-4-4 4 4 4-4M17 20V4m-4 4 4-4 4 4"/>'
}
const icon=k=>'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" aria-hidden="true">'+icons[k]+'</svg>'
let serialArt=0
function logo(){
 const id='logo'+(++serialArt)
 const letters='<g fill-rule="evenodd"><path d="M58 8C-11 8-10 111 50 111S128 8 58 8M57 36C80 36 71 83 51 83S34 36 57 36"/><path d="M104 107 117 11H147L170 60 177 11H208L195 107H165L142 58 135 107Z"/><path transform="translate(202)" d="M58 8C-11 8-10 111 50 111S128 8 58 8M57 36C80 36 71 83 51 83S34 36 57 36"/></g>'
 return `<svg viewBox="-6 -5 326 140" aria-label="ONO"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#fffbe2"/><stop offset=".47" stop-color="#ffe55a"/><stop offset=".48" stop-color="#ffd230"/><stop offset="1" stop-color="#ff9c12"/></linearGradient></defs><g stroke-linejoin="round"><g stroke="#210f44" stroke-width="16" transform="translate(0 7)">${letters}</g><g stroke="#b33635" fill="#b33635" stroke-width="5" transform="translate(0 8)">${letters}</g><g stroke="#fff8ca" stroke-width="4" fill="url(#${id})">${letters}</g></g></svg>`
}
const deckStyles=[['Original',0,'#ffffff','#e9162b','#242439',''],['Tidal',300,'#86fff0','#0874a3','#073555','≋'],['Orchard',500,'#fff3ad','#459953','#103827','✿'],['Starlight',700,'#ffcf80','#804db9','#251546','✦'],['Rose',900,'#ffdbe7','#e04f73','#651943','♥'],['Eclipse',1200,'#fff2c2','#282638','#080914','☾'],['Circuit',1500,'#7cfff1','#29308b','#0e1936','⚡'],['Crown',2000,'#ffe188','#a12446','#481630','♛']]
const wildTitles={Wild:'Wild','+4':'Wild +4',Swap:'Swap Hands',Shuffle:'Shuffle Hands',Custom:'House Wild'}
// Sprite boundaries in the original generated sheets, normalized to an 850px long side.
const printRanks=['0','1','2','3','4','5','6','7','8','9','Skip','Reverse','+2','Wild','+4']
function printTile(theme,k){
 const [x,y,w,h]=cardRects[theme?16+k:k]
 return `<use href="#sheet-${theme?'themes':'faces'}" transform="scale(${120/w} ${168/h}) translate(${-x} ${-y})"/>`
}
// The mirrored print is clipped by the face's own field, never the other
// way around. The artwork follows the oval and leaves the rank upright.
const faceInlays=deckStyles.map(([, ,rim],i)=>{
 if(!i)return ''
 const offset=[0,-23,-22,-16,-36,-34,-28,-31][i]
 const corner=`<g transform="translate(-8 ${offset}) scale(1.14)">${printTile(true,4+i)}</g>`
 return `<g clip-path="url(#printHalf)">${corner}</g><g transform="rotate(180 60 84)" clip-path="url(#printHalf)">${corner}</g>`
})
function faceTrim(skin,rank){
 if(!skin)return ''
 return `<g class="inlay"><g mask="url(#field${rank})">${faceInlays[skin]}</g><rect x="2.55" y="2.55" width="114.9" height="162.9" rx="9" fill="none" stroke="${deckStyles[skin][2]}" stroke-width="4.6"/></g>`
}
function art(c,r,skin=Lobby.skin()){
 const k=printRanks.indexOf(r),theme=c===-1||k<0
 const i=c===-1?4+skin:['Swap','Shuffle','Custom'].indexOf(r)
 const ink=c>0&&c<4?' filter="url(#ink'+c+')"':''
 return `<svg class="print" viewBox="0 0 120 168" aria-hidden="true"><g${ink}>${printTile(theme,theme?i:k)}</g>${c===-1?'':faceTrim(skin,theme?15+i:k)}${c>=0&&c<4?'<text x="17" y="151" fill="white" font-size="13" text-anchor="middle">'+suits[c]+'</text>':''}</svg>`
}
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><clipPath id="printHalf"><path d="M0 0H120V24L0 144Z"/></clipPath>'+[[.035,.48,.92],[.12,.63,.22],[1.17,.93,.01]].map((rgb,i)=>'<filter filterUnits="userSpaceOnUse" x="0" y="0" width="120" height="168" color-interpolation-filters="sRGB" id="ink'+(i+1)+'"><feColorMatrix values="'+rgb.map(v=>v+' '+(1-v)+' 0 0 0').join(' ')+' 0 0 0 1 0"/></filter>').join('')+'</defs></svg>')
function chooseWild(i,target){
 const card=view.hand[i]
 if(card.r==='Swap'&&view.hand.length>1&&target==null){
  pop(`<h2 data-decision>Swap with whom?</h2><p>Trade your remaining cards with one opponent.</p>${view.players.map((p,j)=>!j||view.team&&j%2===0?'':`<button onclick="chooseWild(${i},${j})">${seatFace(j)} ${esc(p.name)} · ${p.count} cards</button>`).join('')}<button class="plain" onclick="closePop()">Cancel</button>`)
  return
 }
 pop(`<div class="wildHead" data-decision>${art(card.c,card.r)}<div><h2>${wildTitles[card.r]}</h2><p>${card.r==='Custom'?'House rule · '+view.custom:actions[card.r]}</p></div></div><h2>Choose a color</h2><div class="spectrum">${Game.colors.map((name,c)=>`<button style="background:${dark[c]}" onclick="play(${i},${c},${target??'null'})">${suits[c]} ${name}</button>`).join('')}</div><button onclick="closePop()" class="plain">Cancel</button>`)
}
let tableLog=[],tableDraft=''
const emoteArt=[0,25,2,26,27,3,28,29]
function reactionArt(i){
 const idx=emoteArt.indexOf(i)
 if(idx>=0)return `<i class="talkSprite" style="--sx:${[58.56,68.92,79.23,89.52][idx%4]}%;--sy:${idx<4?37.55:58.55}%"></i>`
 return i>=13&&i<22?Lobby.sticker(i-13):''
}
function chatHeader(chat){
 const title=chat?'Table chat':'Reactions'
 return `<div class="talkTop"><button class="talkSwitch" aria-label="${chat?'Reactions':'Table chat'}" onclick="${chat?'reactions()':'tablePreview()'}"><i class="talkSprite ${chat?'speech':'grin'}"></i></button><h2>${title}</h2><button aria-label="Close" class="talkClose" onclick="closePop()">×</button></div>`
}
function tableMessages(){
 if(!tableLog.length)return `<section class="talkEmpty"><i class="talkSprite speech"></i><strong>Try a message or reaction.</strong></section>`
 return tableLog.map(m=>{
  const avatar=m.mine?Lobby.chatFace():m.seat>=0?seatFace(m.seat):'💬'
  const time=new Date(m.time).toLocaleTimeString(document.documentElement.lang,{hour:'2-digit',minute:'2-digit'})
  return `<article class="talkLine ${m.mine?'outgoing':''}" translate="no"><span class="talkFace">${avatar}</span><section><strong>${m.mine?I18n.translate('You'):esc(m.name)}</strong> <time>${time}</time><div dir="auto">${reactionArt(m.reaction)?'<span class="chatArt" role="img" aria-label="'+esc(m.text)+'">'+reactionArt(m.reaction)+'</span>':esc(m.text)}</div></section></article>`
 }).join('')
}
function appendTable(name,text,mine=false,reaction=-1){
 tableLog.push({name,text,mine,reaction,time:Date.now(),seat:view?.players.findIndex(p=>p.name===name)})
 if(tableLog.length>20)tableLog.shift()
 const feed=$('tableFeed')
 if(feed&&modal.open){
  const stick=mine||feed.scrollHeight-feed.scrollTop-feed.clientHeight<24
  feed.innerHTML=tableMessages()
  if(stick)feed.scrollTop=feed.scrollHeight
 }
 if(reaction<0&&(mine||feed&&modal.open))AudioFX.cue('message')
}
function tablePreview(){
 document.querySelector('.reactKey')?.classList.remove('ping')
 const shared=room&&Lobby.connected()
 const words=Lobby.quickWords()
 pop(`<section class="talkPanel">${chatHeader(true)}<div class="talkWell">
 <small class="scopeNote">${shared?'Connected browser tabs in this room':'Local only · Messages clear when you leave'}</small>
 <div id="tableFeed" role="log" aria-live="polite">${tableMessages()}</div>
 <div class="talkReply"><div class="talkShort">${[8,7].map(i=>`<button type="button" data-phrase="${i}" translate="no">${esc(words[i])}</button>`).join('')}</div>
 <form id="tableForm"><button type="button" class="openFaces" aria-label="Reactions" onclick="reactions()"><i class="talkSprite grin"></i></button><input dir="auto" autocomplete="off" aria-label="Table message" maxlength="160" placeholder="Write a message" required><button class="plane" aria-label="${shared?'Send':'Preview'}"><svg viewBox="0 0 24 24"><path fill="white" d="M2 10 22 2l-7 20-4-7 7-9-9 7z"/></svg></button></form></div></div></section>`)
 const feed=$('tableFeed'),form=$('tableForm'),input=form.querySelector('input')
 feed.scrollTop=feed.scrollHeight
 input.value=tableDraft
 input.oninput=()=>{tableDraft=input.value}
 function sendText(text){
  if(!text)return
  if(Lobby.isOpt(5))return note('Chat muted')
  Lobby.tableSend(text);appendTable('You',text,true)
  return true
 }
 form.onsubmit=e=>{
  e.preventDefault()
  if(sendText(input.value.trim())){tableDraft=input.value='';input.focus()}
 }
 modal.querySelectorAll('[data-phrase]').forEach(b=>b.onclick=()=>sendText(words[b.dataset.phrase]))
}
function reactions(tab=0){
 document.querySelector('.reactKey')?.classList.remove('ping')
 const choices=Lobby.quickWords(),pin=13+Lobby.stickerIndex()
 const groups=[[...emoteArt,7,8,9,10,11,12],[pin,...Array.from({length:9},(_,i)=>13+i).filter(i=>i!==pin),1,4,5,6,30,31,32],[22,23,24]]
 function tile(i){
  const label=choices[i],idx=emoteArt.indexOf(i)
  const content=reactionArt(i)||esc(label)
  const lockedSticker=i>=13&&i<22&&!Lobby.stickerOwned(i-13)
  return `<button type="button" aria-label="${esc(label)}${lockedSticker?', locked':''}" id="react${i}" class="${idx>=0?'faceTile':i>=7&&i<13?'phrase':'token'}${lockedSticker?' lockedTile':''}" translate="no">${content}</button>`
 }
 pop(`<section class="talkPanel">${chatHeader(false)}<div class="talkWell reactionWell"><div class="reactTabs">${['Quick','Stickers','Gifts'].map((v,i)=>'<button aria-pressed="'+(tab===i)+'" onclick="reactions('+i+')">'+v+'</button>').join('')}</div><div class="emotes sheet${tab}">${groups[tab].map(tile).join('')}</div><div class="talkFoot"><button onclick="tablePreview()">Table chat</button><small>${room&&Lobby.connected()?'Shared with connected room tabs':'Local only'}</small></div></div></section>`)
 groups[tab].forEach(i=>$('react'+i).onclick=()=>{
  const v=choices[i]
  if(i>=13&&i<22&&!Lobby.stickerOwned(i-13))return note('Unlock this sticker in Personalize › Stickers.')
  if(Lobby.isOpt(4)||Lobby.isOpt(5)){closePop();return note('Reactions muted')}
  appendTable('You',v,true,i);Lobby.tableSend(v,i+1);closePop();showBubble(v,i)
 })
}
let archive=null,replayTimer,watchPaused=false,blitzEnd=0
function openArchive(saved){
 archive=saved;replayRound(0,true)
}
function replayRound(at=0,saved=false,run=false){
 clearTimeout(replayTimer)
 const a=saved?archive.record:record,v=saved?archive.view:view
 const steps=a.steps,step=steps[at],x=step?.x
 if(!step)return
 const actor=step.i===v.me?(v.players[v.me].bot?esc(v.players[v.me].name):'You'):esc(v.players[step.i].name||'Seat '+(step.i+1))
 const more=at+1<steps.length
 const next=`replayRound(${at+1},${saved})`
 pop(`<h2>${saved?'Saved replay':'Round replay'}</h2><p>Move ${at+1} of ${steps.length} · ${actor}</p><div id="showCard" class="replayCard">${x?art(x.c,x.r):art(-1,'')}</div><b>${x?faceName(x):({'-2':'Called ONO','-3':'Missed ONO · +2','-4':'Passed','-5':'Accepted +4','-6':'Challenged +4','-7':'Opening color'})[step.index]||'Drew from deck'}${Number.isInteger(step.color)?' · '+Game.colors[step.color]:''}${Number.isInteger(step.target)?' · Seat '+(step.target+1):''}</b>
 <input aria-label="Move" type="range" min="0" max="${steps.length-1}" value="${at}" oninput="clearTimeout(replayTimer)" onchange="replayRound(+this.value,${saved})">
 <div class="twoBtns"><button ${at?'':'disabled'} onclick="replayRound(${at-1},${saved})">Previous</button><button ${more?'':'disabled'} onclick="${next}">Next</button></div>
 <button class="primary" onclick="${saved?'closePop()':'results()'}">${saved?'Back to history':'Results'}</button>
 <button onclick="replayRound(${more?at:0},${saved},${!run||!more})">${run&&more?'Pause':more?'Auto play':'Replay from start'}</button>`)
 const card=$('showCard')
 if(run&&more)replayTimer=setTimeout(()=>{if(modal.open&&card.isConnected)replayRound(at+1,saved,true)},1050)
}
function showBubble(text,index=-1,sender=''){
 const el=document.createElement('span')
 el.className='bubble'
 const image=reactionArt(index)
 if(image){
  el.classList.add('artBubble')
  el.innerHTML=image
  el.setAttribute('aria-label',text)
 }else el.textContent=text
 if(sender){
  const by=document.createElement('b')
  by.textContent=sender
  el.prepend(by)
 }
 document.querySelector('.board,.wideRoom')?.append(el)
 if(index>=0)AudioFX.cue(index>=22&&index<=24?'gift':index>=13&&index<22?'sticker':'reaction')
 setTimeout(()=>el.remove(),1800)
}
function riskFour(i){
 pop(`<h2>Challenge risk</h2><p>You hold the active color. If challenged, you draw four instead.</p><button data-decision onclick="chooseWild(${i})">Risk +4</button><button class="primary" onclick="closePop()">Back</button>`)
}
function checkPlay(i){
 if(Motion.exchanging())return
 if(!Lobby.isOpt(0)||view.hand[i].c===4)return play(i)
 const card=view.hand[i],seq=view.seq
 pop(`<h2 data-decision>${faceName(card)}</h2><div class="replayCard">${art(card.c,card.r)}</div><button id="confirmPlay" class="primary">Play card</button><button onclick="closePop()">Back</button>`)
 $('confirmPlay').onclick=()=>{closePop();if(view?.seq===seq)play(i)}
}
function tickLocal(){
 if(!local||finished||!view||!Lobby.extra().seconds||view.turn!==0||!$('clock')||statusCheck?.failed)return
 if(document.hidden)return
 // Rules, chat and settings pause the clock like the bot loop does. Card and color
 // pickers keep it running, or holding one open would stall a timed round forever.
 if(Motion.locked()||modal.open&&!modal.querySelector('[data-decision]')){blitzEnd+=250;return}
 const left=Math.max(0,Math.ceil((blitzEnd-Date.now())/1000))
 $('clock').textContent=left+'s'
 $('clock').classList.toggle('urgent',left<=3)
 document.documentElement.style.setProperty('--timeLeft',left/Lobby.extra().seconds*360+'deg')
 if(!left){closePop();Game.auto(local,false);refresh();note('Time up · Auto played')}
}
let pausedAt=0
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){pausedAt=Date.now();return}
 if(pausedAt&&local&&Lobby.extra().seconds&&view?.turn===0)blitzEnd+=Date.now()-pausedAt
 pausedAt=0
 if(room&&!finished&&!busy)sync('state')
 // Sockets rarely survive a phone sleeping; reconnect straight away on return.
 if(room&&!finished&&document.documentElement.dataset.live){if(live)liveDrop(live);liveOpen()}
})
window.addEventListener('online',()=>{if(room&&!finished&&!busy)sync('state')})
setInterval(tickLocal,250)
function pauseWatch(button){
 watchPaused=!watchPaused;button.textContent=watchPaused?'Resume':'Pause'
}
function rematchOnline(){
 const o={team:view.team,variant:view.variant,stake:Lobby.extra().stake}
 home();Lobby.begin(o);connect(o.stake?'quick':'create')
}
function scorePoster(){
 const c=document.createElement('canvas');c.width=1080;c.height=1080
 const ctx=c.getContext('2d'),bg=ctx.createLinearGradient(0,0,1080,1080)
 bg.addColorStop(0,'#163f8a');bg.addColorStop(1,'#29acd5');ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1080)
 const circle=(x,y,r,f)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=f;ctx.fill()}
 circle(540,1480,750,'#62b961');circle(540,1550,770,'#98d658')
 for(let j=0;j<68;j++){ctx.save();ctx.translate(j*223%1080,j*j*43%850);ctx.rotate(j);ctx.fillStyle=['#ffd456','#f57866','#fff','#8cf9fb'][j%4];ctx.fillRect(0,0,12,25);ctx.restore()}
 ctx.fillStyle='#103977';ctx.beginPath();ctx.roundRect(110,130,860,810,68);ctx.fill()
 const text=(s,y,size,color='#fff')=>{ctx.fillStyle=color;ctx.font='900 '+size+'px system-ui';ctx.textAlign='center';ctx.fillText(s,540,y,750)}
 const won=Lobby.won(view),result=view.winner===-1?'Stalemate':won?'Victory!':'Round complete'
 text('ONO',295,126,'#ffde5c');text(Lobby.title(view),397,59);text(result,570,104,'#fff4c0')
 text(record.steps.filter(s=>s.i===view.me).length+' turns   •   '+view.hand.length+' cards left',690,40)
 text('Replay checked  ✓',785,38,'#81f1cd');text(new Date().toLocaleDateString(),873,33)
 const link=c.toDataURL('image/png')
 pop(`<img class="sharePoster" alt="ONO result card" src="${link}"><button id="sendScore" class="primary">Share result</button><a class="savePoster" href="${link}" download="ONO-result.png">Save image</a><button onclick="results()">Results</button>`)
 $('sendScore').onclick=()=>Lobby.shareText('ONO · '+Lobby.title(view)+' · '+result+' · '+record.steps.filter(s=>s.i===view.me).length+' turns'+(mode==='production'||mode==='guest'?' '+location.origin:''))
}
function atmosphere(){
 const container=document.createElement('div')
 container.id='weather';container.setAttribute('aria-hidden','true')
 const pair=Lobby.selectedPair()
 if(pair){
  World.theme(null)
  container.className='tableBackdrop'
  container.innerHTML=Scenery.picture(pair)
  document.body.append(container)
  return
 }
 const sky=Lobby.sky(),still=Lobby.isOpt(2)||matchMedia('(prefers-reduced-motion: reduce)').matches
 World.theme(sky)
 const symbols=['﹀','◌','✦','❀','✻','✦','·','○']
 for(let j=0;j<(sky===0?4:21);j++){
  const p=document.createElement('i');p.textContent=symbols[sky]||'✦'
  p.style.cssText='left:'+(j*37%100)+'%;top:'+(j*73%100)+'%;animation-delay:-'+j*1.41+'s;animation-duration:'+(7+j%7)+'s;font-size:'+(11+j%5*3)+'px'
  container.append(p)
 }
 container.classList.toggle('cycle',Lobby.isOpt(7)&&!still)
 document.body.append(container)
}
function queueQuiz(){
 const colors=Game.colors
 const round=()=>{
  const el=$('warmup');if(!el)return
  const c=Math.floor(Math.random()*4),r=String(1+Math.floor(Math.random()*7))
  const choices=[{c,r:String(+r+1)},{c:(c+1)%4,r:String(+r+1)},{c:(c+2)%4,r:String(+r+2)}].sort(()=>Math.random()-.5)
  el.innerHTML=`<small>Match ${colors[c]} ${r} while you wait</small><div>${choices.map((x,i)=>`<button aria-label="${faceName(x)}" id="warm${i}">${art(x.c,x.r)}</button>`).join('')}</div>`
  choices.forEach((x,i)=>$('warm'+i).onclick=()=>{if(x.c===c){AudioFX.cue('turn');round()}else $('warm'+i).disabled=true})
 }
 round()
}

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let local,room,key,view,timer,version=0,busy=false,signature='',expires,noticeTimer,piReady=false
if(window.Pi)try{Pi.init({version:'2.0',sandbox:mode==='sandbox'});piReady=true}catch{}
function soundToggle(){
 AudioFX.set(!AudioFX.enabled,AudioFX.volume||.68);soundUI()
 if(AudioFX.enabled)AudioFX.cue('turn')
}
function note(s){$('notice').textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').textContent='',3100)}
function pop(html,locked=false){if(!html.includes('class="giftBoard"'))modal.classList.remove('giftBox');modal.innerHTML=html;modal.scrollTop=0;modal.oncancel=e=>{if(locked)e.preventDefault();else delete modal.dataset.seq};if(!modal.open)modal.showModal()}
function closePop(){delete modal.dataset.seq;modal.close()}
function info(title,body){pop('<h2>'+title+'</h2>'+body+'<button class="primary" onclick="closePop()">Got it</button>')}
function privacy(){info('Privacy',`<p>Untimed island games save the deal and moves in this tab for recovery after reloading. Leaving or completing the game clears that checkpoint. Practice runs on this device. Online play sends your Pi access token to the game server for verification with Pi. The app keeps your Pi user ID, username and game state in server memory. Other players see your username, plays and card count.</p><p>Game points, avatar, gift dates and results are stored locally in your browser. A room code and shuffle inputs may stay in this tab for reconnection. At round end the full deck and moves become available to everyone at the table, including in saved replays. Sessions expire after an hour of inactivity. Rooms expire after 15 inactive minutes. Leaving may keep your name on a bot seat until the table closes. Hosting providers may log network requests. Local contacts, mission records, match summaries, preferences and cosmetics stay in this browser. Connecting tabs shares your alias, availability, messages and invites between participating tabs in this browser. Chat messages clear on reload. Saved reports, club details and recent replays stay in browser storage. Completed replays can reveal every hand. Clear site data to erase local progress. Game coins have no real money value.</p>`+(location.protocol.startsWith('http')?'<p><a href="/privacy.html" target="_blank" rel="noopener">Full privacy policy</a> · <a href="/terms.html" target="_blank" rel="noopener">Terms of service</a></p>':''))}
function homeAsk(){if(finished){home();return}if(room||local)pop('<h2>Leave this table?</h2><p>Your current game will end for you.</p><button class="primary" onclick="home()">Leave table</button><button class="secondary" onclick="closePop()">Keep playing</button>');else home()}
let audit,statusCheck,sorted=false,record,finished,receiptView,previous
function seatFace(i){
 const p=view?.players[i],id=p?.bot?Game.portrait(p.name):-1
 return id<0?Lobby.seatFace(i):`<i class="botPrint" style="background-position:${id%4*100/3}% ${Math.floor(id/4)*100/3}%" aria-hidden="true"></i>`
}
function botSeats(total,watch){
 let last=[]
 try{last=JSON.parse(localStorage.getItem('ono-last-bots')||'[]');if(!Array.isArray(last))last=[]}catch{}
 const bots=Game.botLineup([],total-(watch?0:1),last.slice(0,4))
 try{localStorage.setItem('ono-last-bots',JSON.stringify(bots.map(b=>b.name)))}catch{}
 return watch?bots:[{name:'You',bot:false},...bots]
}
const faceName=x=>x.c===4?wildTitles[x.r]:Game.colors[x.c]+' '+(x.r==='+2'?'Draw Two':x.r)
function rules(){info('How to play',`${view?Lobby.rule(view):''}<p>Empty your hand first. Match the top card by color, number or icon. Tap a raised card to play it. </p><p>${view?.standard?'You may draw one instead of playing. If it matches, play only that card or pass.':'You may draw one instead of playing, even if a card matches. Drawing ends your turn. When no cards are left to draw, you must play a match.'}</p><p>With two cards, tap Call ONO before playing down to one. Missed it? Call before someone catches you. A catch adds two cards. The next play or draw closes the window. Teammates cannot catch each other.</p>${(view?.standard?['Skip','Reverse','+2','Wild','+4']:!view||view.island?['Skip','Reverse','+2','Wild','+4','Swap','Shuffle','Custom']:['Skip','Reverse','+2']).map((r,i)=>`<div class="rule"><div class="card">${art([0,2,1][i]??4,r)}</div><p><b>${r==='+2'?'Draw Two':r}</b><br>${(view?.island||!view||view?.variant==='mercy')&&r==='+2'?'Draw two and miss a turn.':actions[r]}</p></div>`).join('')}<p>${!view?'Classic with island bots uses 108 cards. Practice uses 113. Online and proof tables use 88. ':''}${!view||view.standard?'In Classic with bots, challenge a Wild +4 if you think the player had the active color. If correct, they draw four and you play. Otherwise draw six and miss your turn. Numbers score face value, actions 20 and wilds 50. Play again to continue to 500. ':''}${!view||!view.island&&!local?'Online turns last 25 seconds, then the game moves for you.':''}</p><label class="volume">Effects volume <input aria-label="Effects volume" type="range" min="0" max="100" value="${AudioFX.enabled?Math.round(AudioFX.volume*100):0}" oninput="AudioFX.set(this.value>0,this.value/100);soundUI()" onchange="AudioFX.cue('turn')"></label>`)}
function soundUI(){const sound=AudioFX.enabled;$('sound').innerHTML=icon(sound?'sound':'mute');$('sound').setAttribute('aria-pressed',sound)}
function setup(){
 document.querySelector('.tools').insertAdjacentHTML('afterbegin','<button class="reactKey" aria-label="Table reactions" onclick="reactions()">☺</button>')
 $('brand').innerHTML=logo();$('help').innerHTML=icon('help')+'<span>How to play</span>';$('help').setAttribute('aria-label','How to play')
 
 soundUI()


}
function home(){
 clearTimeout(skyTick);clearTimeout(catchTimer)
 if(local)forgetRound()
 clearTimeout(replayTimer)
 clearTimeout(revealTimer)
 document.documentElement.style.removeProperty('--timeLeft')
 if(location.hash&&room)try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 $('weather')?.remove();$('localInvite')?.remove();watchPaused=false
 liftPress();tableLog=[];tableDraft='';Motion.clear();version++;clearTimeout(timer);if(room)try{sessionStorage.removeItem('onoRoom');sessionStorage.removeItem('onoPin')}catch{};if(room)request('leave').catch(()=>{});liveClose();room=local=view=null;busy=false;signature='';renderedSeq=null;failures=0;closePop()
 statusCheck=null;audit=Audit.create();previous=null;finished=false;record=null;sorted=false
 World.quiet(false)
 Lobby.home()
}
// Only untimed island games can resume. Rebuild the deck and random stream
// from the initial deal and validate every recorded move before offering it.
const checkpointKey='ono-island-tab-v1'
function forgetRound(){try{sessionStorage.removeItem(checkpointKey)}catch{}}
function checkpoint(){
 const opts=Lobby.extra()
 if(!local?.island||finished||opts.watch||opts.lesson||opts.seconds||statusCheck?.failed)return forgetRound()
 try{
  sessionStorage.setItem(checkpointKey,JSON.stringify({opts,n:local.players.length,names:local.players.map(p=>p.name),record:local.record,sorted}))
 }catch{forgetRound()}
}
function offerRound(){
 let saved
 try{saved=sessionStorage.getItem(checkpointKey)}catch{return}
 if(!saved)return
 try{
  const {opts,n,names,record:a,sorted:order}=JSON.parse(saved)
  if(opts.watch||opts.lesson||opts.seconds||opts.proof||a.rules!==6||a.id!=='practice'||![2,3,4].includes(n)||a.options.team&&n!==4||typeof a.secret!=='string')throw Error()
  const game=Audit.island.restore(Array.isArray(names)&&names.length===n?names.map((name,i)=>({name:String(name),bot:i!==0})):botSeats(n,false),a)
  if(game.winner!==null)throw Error()
  const hand=game.players[0].hand
  pop(`<h2>Continue your game?</h2><p>${esc(Lobby.title(game))} · ${hand.length} cards · ${game.seq} moves</p>
   <div class="savedFan">${hand.slice(0,5).map(x=>art(x.c,x.r)).join('')}</div>
   <button class="primary" id="resumeLocal">Resume game</button><button class="secondary" id="discardLocal">End game</button>`,true)
  $('discardLocal').onclick=()=>{forgetRound();closePop()}
  $('resumeLocal').onclick=()=>{home();Lobby.begin(opts);local=game;sorted=!!order;refresh()}
 }catch{forgetRound();note('The saved game could not be restored.')}
}

function practice(opts={},seed=null){
 home()
 opts={...opts,manual:true}
 if(opts.points?.some(x=>x>=500)){delete opts.points;delete opts.scored;delete opts.roster}
 Lobby.begin(opts);Lobby.began()
 const people=opts.roster||botSeats(opts.seats||(opts.variant==='duel'?2:4),opts.watch)
 if(opts.standard)opts.roster=people
 local=opts.proof?Audit.start(people,'practice',seed||Lobby.seed(),[],opts):Audit.island.start(people,seed||Lobby.seed(),{...opts,custom:opts.custom||Lobby.custom()})
 refresh()
}
function refresh(){
 clearTimeout(timer);clearTimeout(catchTimer)
 render(Game.view(local,0),local.record)
 if(!local)return
 checkpoint()
 if(Game.botCatcher(local)>=0)catchTimer=setTimeout(localCatch,1550+Motion.exchangeDelay())
 if(local.winner===null&&(local.turn!==0||Lobby.extra().watch)&&!statusCheck.failed){
  const round=local
  const bot=()=>{
   if(local!==round||round.winner!==null||round.turn===0&&!Lobby.extra().watch)return
   if(watchPaused||modal.open||document.hidden||Motion.locked()){timer=setTimeout(bot,220);return}
   Game.auto(round,Math.random()>.22);refresh()
  }
  timer=setTimeout(bot,Motion.exchangeDelay()+(local.pending!=null?2100:Lobby.extra().seconds?760:1280))
 }
}
function fair(){
 if(view.island)return info('Island round',`<p>${statusCheck.checked?'Replay consistent':'Moves checked so far'} · ${statusCheck.plays} plays and ${statusCheck.draws} voluntary draws.</p><p>✓ Deck order · ✓ Legal moves · ✓ Color choices. This device replays the seeded deck and color choices. No zero-knowledge proofs are used for this expanded deck. Choose Proof practice in the card guide for the original proof rules.</p><code>${statusCheck.root}</code><button class="secondary" onclick="copyPin(this)">Copy fingerprint</button>${finished?'<button onclick="replayRound()">Watch replay</button><button class="secondary" onclick="inspectRound()">Save record with all hands</button>':''}`)
 info('Round checks',`<p><b>${statusCheck.failed?'Check failed':statusCheck.checked?'Replay checked':'Round in progress'}</b></p><p>${statusCheck.plays} played cards checked against hidden commitments using Schnorr proofs. ${statusCheck.draws} draws recorded. Drawing is always allowed, so draws need no proof. The extra cards from Draw Two are automatic.</p><p>${statusCheck.checked?'The revealed seed reproduced the deck, draws, turns and result.':'At the end, this browser will use the revealed seed to replay every move.'}</p><p>${local?'Practice runs locally.':'The server sees hands. A server commitment and player random inputs determine the deck.'} This is an off-chain check. It cannot rule out collusion, selective restarts or dishonest timing. Finished records expose all hands.</p><small>Round fingerprint</small><code>${statusCheck.root||'Unavailable'}</code><button class="secondary" onclick="copyPin(this)">Copy fingerprint</button>${finished?'<button onclick="replayRound()">Watch replay</button><button class="secondary" onclick="inspectRound()">Save record with all hands</button>':''}`)
}
async function copyPin(btn){
 try{await navigator.clipboard.writeText(statusCheck.root);btn.textContent='Copied'}
 catch{btn.textContent='Select the code above to copy'}
}
function inspectRound(){
 if(!finished)return
 const a=document.createElement('a')
 const u=URL.createObjectURL(new Blob([JSON.stringify({version:record.rules,view:{...receiptView,players:receiptView.players.map(({count})=>({count})),msg:""},record})],{type:'application/json'}))
 a.href=u;a.download='ONO-'+statusCheck.root.slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)
}
function reviewHands(i){
 if(!finished||!statusCheck?.checked||!statusCheck.finalHands)return
 clearTimeout(revealTimer)
 const names=view.players.map((p,j)=>j===view.me&&!Lobby.extra().watch?'You':esc(p.name))
 const cards=statusCheck.finalHands[i]
 pop('<h2>Final hands</h2><div class="reviewPages">'+names.map((name,j)=>'<button aria-pressed="'+(i===j)+'" onclick="reviewHands('+j+')">'+name+'</button>').join('')+'</div><p>'+names[i]+' · '+cards.length+' cards left</p><div class="reviewGrid">'+cards.map(x=>art(x.c,x.r)).join('')+'</div><button onclick="results()">View results</button><button class="plain" onclick="closePop()">Back to table</button>')
}
let revealTimer
function revealRound(){
 const hands=statusCheck?.finalHands
 if(!finished||!statusCheck?.checked||!hands)return results()
 const board=document.querySelector('.board')
 board.classList.add('showdown')
 hands.forEach((cards,i)=>{
  const localSeat=i===view.me
  const rack=localSeat?$('hand'):board.querySelector('[data-seat="'+i+'"] .rack')
  const seat=localSeat?board.querySelector('.mySeat'):rack.closest('.seat')
  seat.onclick=()=>reviewHands(i);if(localSeat)rack.onclick=seat.onclick
  const points=cards.reduce((sum,x)=>sum+(x.c===4?50:/^\d$/.test(x.r)?+x.r:20),0)
  seat.insertAdjacentHTML('beforeend','<span class="deadwood">'+(i===view.winner?'🏆 Winner':points+' pts')+'</span>')
  rack.innerHTML=cards.map((x,m)=>'<div class="card exposed" role="img" aria-label="'+esc(faceName(x))+'" style="--idx:'+m+';--j:'+(m-(cards.length-1)/2)+'">'+art(x.c,x.r)+'</div>').join('')
  rack.style.setProperty('--peel',Math.min(57,200/Math.max(1,cards.length-1))+'%')
  rack.classList.toggle('many',cards.length>8)
 })
 fit()
 board.insertAdjacentHTML('beforeend','<div class="revealTitle"><b>Final hands</b><small>Points left in each hand</small><button class="primary" onclick="results()">View results ›</button><button class="plain" onclick="reviewHands(view.me)">Inspect cards</button></div>')
 clearTimeout(revealTimer)
 Lobby.showPot(board,view)
 revealTimer=setTimeout(()=>{if(finished&&board.isConnected&&!modal.open)results()},4400)
}
function results(){
 clearTimeout(revealTimer)
 clearTimeout(replayTimer)
 const g=view,watch=Lobby.extra().watch,won=!watch&&Lobby.won(g)
 const winners=g.winner<0?[]:g.players.map((p,i)=>({p,i})).filter(({i})=>i===g.winner||g.team&&i%2===g.winner%2)
 const headline=g.winner===-1?'Stalemate':watch?winners.map(({p})=>esc(p.name)).join(' & ')+' won!':g.team?(won?'Your team won!':'Opponents won!'):won?'You won!':esc(g.players[g.winner].name)+' won!'
 const ordered=g.players.map((p,i)=>({...p,i})).sort((a,b)=>a.count-b.count)
 pop(`<div class="roundSheet"><div class="roundBadge">${watch?'<span class="flagMark">🏁</span>':won?Lobby.portrait():'<span class="flagMark">🏆</span>'}<strong>${headline}</strong></div><div class="scoreRows"><h2>Round results</h2>${ordered.map(p=>'<div class="standing '+(p.i===g.me&&!watch?'self':'')+'"><span>'+(winners.some(w=>w.i===p.i)?'🏆':p.i===g.me&&!watch?Lobby.portrait():seatFace(p.i))+'</span><b>'+(p.i===g.me&&!watch?'You':esc(p.name))+'</b><small>'+p.count+' left</small></div>').join('')}</div></div>${roundPoints(g)}${Lobby.report()}<p class="report">✓ Replay checked · ${g.seq} moves · ${statusCheck.plays} plays</p><button class="primary" onclick="${local?'Lobby.again()':'rematchOnline()'}">${local||Lobby.extra().stake?Lobby.nextLabel():'Play again'}</button>${watch?'':'<button onclick="scorePoster()">Result card</button>'}<button class="secondary" onclick="home()">Lobby</button>`)
}
// Portrait table artwork and controls. All actions still use the active table.
function skyTools(watch,canCall){
 return `<div class="skyTools">
 <svg class="skyPrintDefs" width="0" height="0" aria-hidden="true"><defs>
 <symbol id="skyBackPrint" viewBox="0 0 120 168">
  <g class="originalMark">
  <rect width="120" height="168" rx="9" fill="#fcfbf8"/>
  <rect x="5" y="5" width="110" height="158" rx="6" fill="#080708"/>
  <ellipse cx="60" cy="84" rx="40" ry="82" fill="#e70810" transform="rotate(28 60 84)"/>
  <g transform="rotate(-16 60 84) translate(5 62) skewX(4) scale(.34)"><g id="skyMark" fill-rule="evenodd" stroke-linejoin="round" paint-order="stroke fill" fill="#ffdf13" stroke="#070707" stroke-width="16">
   <path d="M58 8C-11 8-10 111 50 111S128 8 58 8M57 36C80 36 71 83 51 83S34 36 57 36"/>
   <path d="M104 107 117 11H147L170 60 177 11H208L195 107H165L142 58 135 107Z"/>
   <path transform="translate(202)" d="M58 8C-11 8-10 111 50 111S128 8 58 8M57 36C80 36 71 83 51 83S34 36 57 36"/>
  </g></g>
  </g>
  <g class="wideStar">
   <defs>
    <radialGradient id="starSky"><stop stop-color="#ffe273"/><stop offset=".42" stop-color="#ec8309"/><stop offset=".72" stop-color="#542007"/><stop offset="1" stop-color="#100909"/></radialGradient>
    <linearGradient id="starLight" x2="0" y2="1"><stop stop-color="#fff989"/><stop offset=".55" stop-color="#ffdb08"/><stop offset="1" stop-color="#ff9904"/></linearGradient>
   </defs>
   <rect width="120" height="168" rx="9" fill="#fffded"/><rect x="5" y="5" width="110" height="158" rx="7" fill="url(#starSky)"/>
   <path d="M6 30L11 10L34 6M114 128L109 158L83 161" fill="none" stroke="#ffcb47" stroke-width="2"/>
   <path d="M61 85L20 19L52 70L56 9L67 68L104 41L71 84L98 137L57 98L38 142L46 93L9 65Z" fill="#ffb000" opacity=".25"/>
   <path d="M61 10L72 69L105 97L68 91L48 157L47 88L6 70L46 68Z" fill="#ffde3c" opacity=".45"/>
   <path d="M59 38L74 66L105 72L82 95L87 128L58 112L28 126L34 94L13 70L45 66Z" fill="url(#starLight)" stroke="#100704" stroke-width="9" stroke-linejoin="round"/>
   <path d="M59 49L71 70L90 75L69 74L59 60L48 74L33 75L47 70Z" fill="#fffbb4"/>
  </g>
 </symbol>
 </defs></svg>
 <div class="skyWatch" aria-label="Time at table" role="timer"><i class="skyArt" aria-hidden="true"></i><b id="skyElapsed">00:00</b></div>
 <button aria-label="Table settings" class="skyRound skyGear" onclick="skyMenu()"></button>
 <button aria-label="Table chat" class="skyRound skyChat" onclick="document.querySelector('.reactKey')?.classList.remove('ping');tablePreview()"></button>
 <button aria-label="Quick settings" class="skyQuick" onclick="skyMenu()">${Lobby.gear()}</button>
 <button aria-label="Table standings" class="skyRound skyCup" onclick="tableStandings()"></button>
 <button aria-label="Table reactions" class="skyRound skyReact" onclick="reactions()"></button>
 ${watch?'<button class="skyPause" onclick="pauseWatch(this)">'+(watchPaused?'Resume':'Pause')+'</button>':!canCall?'':
 '<button class="skyCall" aria-label="Call ONO" onclick="skyCall()"><span>CALL</span>'+logo()+'</button>'}
 </div>`
}

function tableStandings(){
 const g=view
 if(!g||finished)return
 const order=g.players.map((p,i)=>({...p,i})).sort((a,b)=>a.count-b.count||a.i-b.i)
 const rows=order.map(p=>{
  const me=p.i===g.me&&!Lobby.extra().watch
  const team=g.team?' · '+(p.i%2?'B':'A'):''
  return `<div class="scoreLine ${p.i===g.turn?'active':''}"><b>${me?'You':esc(p.name)}${team}</b><span>${p.count} ${p.count===1?'card':'cards'}</span></div>`
 }).join('')
 pop(`<h2>Table standings</h2><p>${g.team?'First team to empty a hand wins.':'Fewest cards first.'}</p><div class="scoreList">${rows}</div><button class="primary" onclick="closePop()">Back to game</button>`)
}
function roomMenu(){
 pop(`<h2>Private table</h2>${I18n.selector()}<div class="skyChoices"><button onclick="soundToggle();roomMenu()">${icon(AudioFX.enabled?'sound':'mute')} ${AudioFX.enabled?'Mute':'Sound on'}</button><button onclick="rules()">${icon('help')} Rules</button></div><button class="primary" onclick="closePop()">Back to room</button><button class="plain" onclick="home()">Leave room</button>`)
}
function roomTable(r,slots,status,blocked){
 const pair=Lobby.selectedPair()
 const surface=pair?Scenery.picture(pair):'<div class="skies"><i class="scene'+Lobby.sky()+'"></i></div>'
 return `<section class="wideRoom skyTable" aria-label="Private room">
  <div class="roomScene">${surface}</div>
  <div class="skyTools">
   <div class="skyWatch"><i class="skyArt" aria-hidden="true"></i><b>${esc(r.code)}</b></div>
   <button aria-label="Room settings" class="skyRound skyGear" onclick="roomMenu()"></button>
   <button aria-label="Table chat" class="skyRound skyChat" onclick="tablePreview()"></button>
   <button aria-label="Reactions" class="skyRound skyReact" onclick="reactions()"></button>
  </div>
  <div class="roomSeats">${slots}</div>
  <div class="roomInvites"><b role="status">${status}</b><div><button onclick="copyCode()">Copy code</button><button onclick="shareRoom()">Invite</button></div></div>
  ${r.me===0?`<button class="roomPlay" onclick="sync('start')" ${blocked?'disabled':''}>PLAY</button>`:''}
 </section>`
}

function dropOptions(){
 return `<fieldset class="dropSounds"><legend>Card drop</legend>${AudioFX.drops.map((name,i)=>`<button type="button" data-drop="${i}" aria-pressed="${i===AudioFX.drop}" onclick="selectDrop(this)">${name}</button>`).join('')}</fieldset>`
}
function selectDrop(button){
 AudioFX.choose(Number(button.dataset.drop))
 for(const b of button.parentNode.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button))
 if(!AudioFX.enabled||!AudioFX.volume)note('Sound off')
}
function dropMenu(){
 pop(dropOptions()+'<button class="primary" onclick="skyMenu()">Back</button>')
}
function skyMenu(){
 const watch=Lobby.extra().watch
 const title=local?Lobby.title(view):esc(room)+(view.team?' · 2v2':'')
 pop(`<h2>${title}</h2><p>${esc(view.msg||'Match the color, number or symbol.')}</p>
 ${I18n.selector()}<div class="skyChoices">
 <button onclick="soundToggle();skyMenu()">${icon(AudioFX.enabled?'sound':'mute')} ${AudioFX.enabled?'Mute':'Sound on'}</button>
 ${watch?'':'<button onclick="closePop();sortHand()">'+icon('sort')+(sorted?'Unsort':'Sort hand')+'</button>'}
 <button onclick="rules()">${icon('help')} Rules</button>
 <button onclick="fair()">✓ Checks</button><button onclick="tableStandings()">Standings</button><button onclick="dropMenu()">Card drop</button></div>
 <button class="primary" onclick="closePop()">Resume</button><button class="plain" onclick="homeAsk()">Leave table</button>`)
}

function skyCall(){
 if(Motion.exchanging())return
 if(!view||finished||busy||Lobby.extra().watch)return
 if(view.pending===view.me)return tableAction(-2)
 if(view.hand.length!==2||view.turn!==view.me||skyCalled)return
 skyCalled=true;document.querySelector('.skyCall')?.remove()
 showBubble('ONO!');AudioFX.cue('ono')
}
function tableAction(index,color){
 if(Motion.exchanging())return
 if(!view||finished||busy||statusCheck.failed||Lobby.extra().watch)return
 if(!local)return sync('move',{index,seq:view.seq})
 const g=local
 const reveal=index===-6&&g.challenge?g.players[g.challenge.actor].hand.slice():null
 if(!(g.island?Game.islandMove(g,0,index,color):Game.move(g,0,index)))return
 closePop();refresh()
 if(reveal)pop(`<h2>${esc(g.msg)}</h2><div class="reviewGrid">${reveal.map(x=>art(x.c,x.r)).join('')}</div><button class="primary" onclick="closePop()">Got it</button>`)
}
function decisions(g,mine,watch){
 if(watch||g.winner!==null)return ''
 let html=g.pending!=null&&g.pending!==g.me&&!(g.team&&g.pending%2===g.me%2)?`<button class="catchMiss" onclick="tableAction(-3)" aria-label="Catch missed ONO">🔨 <span>Catch</span> ${esc(g.players[g.pending].name)}</button>`:''
 if(!mine||!g.standard)return html
 if(g.drawn!=null)html+='<button class="turnChoice" onclick="tableAction(-4)">Pass</button>'
 if(g.challenge)html+='<div class="turnChoice"><button onclick="tableAction(-5)">Take +4</button><button onclick="tableAction(-6)">Challenge</button></div>'
 if(g.opening)html+=`<div class="turnChoice chooseFirst"><b>Choose a color</b>${Game.colors.map((name,i)=>`<button style="background:${dark[i]}" aria-label="${name}" onclick="tableAction(-7,${i})">${suits[i]}</button>`).join('')}</div>`
 return html
}
let catchTimer
function localCatch(){
 if(!local||Game.botCatcher(local)<0||finished)return
 if(document.hidden||watchPaused||modal.open||Motion.exchanging()){catchTimer=setTimeout(localCatch,250);return}
 const i=Game.botCatcher(local)
 if(local.island?Game.islandMove(local,i,-3):Game.move(local,i,-3))refresh()
}
function roundPoints(g){
 if(!g.standard||g.winner<0)return ''
 const opts=Lobby.extra(),points=Game.score(local),seat=g.team?g.winner%2:g.winner
 if(!opts.points)opts.points=Array(g.team?2:g.players.length).fill(0)
 if(opts.scored!==statusCheck.root){opts.scored=statusCheck.root;opts.points[seat]+=points}
 const total=opts.points[seat],won=total>=500
 const text=opts.points.map((s,i)=>(g.team?['Team A','Team B'][i]:esc(g.players[i].name))+' '+s).join(' · ')
 return `<p class="report">${won?'🏆 Match won':'First to 500'} · +${points}<br>${text}</p>`
}
// Read the existing deadlines. There is no timeout to enforce in untimed practice.
let skyStart=0,skyTick,skyCalled=false
function skyTurn(g){
 clearTimeout(skyTick)
 if(!previous)skyStart=Date.now()
 if(finished)return
 const bot=g.players[g.turn].bot
 const avatar=document.querySelector(g.turn===g.me?'.mySeat .sampleFace,.mySeat .avatar':'.seat.active .avatar')
 const limit=local?(bot?(Lobby.extra().seconds?760:1280):1000*(Lobby.extra().seconds||0)):(bot?1050:25000)
 const botEnd=Date.now()+limit
 if(avatar)avatar.insertAdjacentHTML('beforeend',`<svg class="skyRing" viewBox="0 0 110 110" preserveAspectRatio="none" aria-hidden="true">
 <rect x="5" y="5" width="100" height="100" rx="21" fill="none" stroke="#c15a11" stroke-width="9"/>
 <rect class="skySweep" x="5" y="5" width="100" height="100" rx="21" fill="none" stroke="currentColor" stroke-width="7" pathLength="100" stroke-dasharray="100" stroke-linecap="round"/></svg>
 ${limit&&!bot?'<span class="skySeconds" role="timer"></span>':''}`)
 const ring=avatar?.querySelector('.skySweep'),badge=avatar?.querySelector('.skySeconds'),elapsed=$('skyElapsed')
 const pad=n=>String(n).padStart(2,'0')
 function paint(){
  if(!elapsed?.isConnected||finished||view!==g||statusCheck?.failed)return
  const now=Date.now(),time=Math.max(0,Math.floor((now-skyStart)/1000))
  const stamp=pad(Math.floor(time/60))+':'+pad(time%60)
  if(elapsed.textContent!==stamp)elapsed.textContent=stamp
  if(limit&&ring){
   const left=Math.max(0,Math.min(limit,(local?(bot?botEnd:blitzEnd):expires)-now))
   ring.style.strokeDashoffset=100*(1-left/limit)
   if(badge){
    badge.textContent=Math.ceil(left/1000)+'s'
    ring.classList.toggle('skyUrgent',left<=3000)
   }
  }
  skyTick=setTimeout(paint,limit?(bot?50:125):500)
 }
 paint()
}


// Project the same card art onto four corners in each seat's local plane.
// Coordinates are in hundredths of a card width around the centre of the rack.
function portraitCorners(side,t){
 const left=side==='west',north=side==='north'
 const start=north?[[-145,-75],[-39,-70],[-44,65],[-136,59]]:
  left?[[-116,45],[-17,-40],[53,85],[-44,151]]:[[-66,-132],[-7,-43],[-31,80],[-80,-24]]
 const end=north?[[42,-68],[150,-82],[118,65],[15,81]]:
  left?[[51,-71],[95,-163],[115,-23],[74,50]]:[[-6,-28],[114,46],[51,162],[-40,73]]
 const curve=t*(1-t)
 return start.map(([x,y],i)=>[(x+(end[i][0]-x)*t+(north?0:left?26:-12)*curve)/100,
  (y+(end[i][1]-y)*t+(north?39:52)*curve)/100])
}
function cardPlane(points){
 const [[x,y],[r,s],[u,v],[l,b]]=points
 const dx=x-r+u-l,dy=y-s+v-b,det=(r-u)*(b-v)-(l-u)*(s-v)
 const g=(dx*(b-v)-dy*(l-u))/det,h=((r-u)*dy-(s-v)*dx)/det
 const matrix=[(r-x)*(1+g),(s-y)*(1+g),-g,0,(l-x)*(1+h)/1.4,(b-y)*(1+h)/1.4,-h/1.4,0,0,0,1,0,0,0,0,1]
 const angle=Math.atan2(s-y,r-x)*180/Math.PI
 return {angle,pose:`translate(${50+x*100}%,${50+y*100/1.4}%) perspective(var(--size)) matrix3d(${matrix.join(',')})`}
}

// Draw from the same printed top face in both the idle and ready states.
function stockBack(){
 const motif=Lobby.skin()===0?'<use href="#skyBackPrint" width="120" height="168"/>':printTile(true,4+Lobby.skin())
 return '<svg width="120" height="168" viewBox="0 0 120 168" aria-hidden="true">'+motif+'</svg>'
}
function skyStock(ready){
 return `<svg class="stockPile" viewBox="0 0 170 145" aria-hidden="true">
  <defs>
   <linearGradient id="paperEdge">
    <stop stop-color="#bebccd"/><stop offset=".39" stop-color="#f1edf1"/><stop offset=".438" stop-color="#fffdf4"/>
    <stop offset=".49" stop-color="#d4d1d9"/><stop offset=".91" stop-color="#eeedef"/><stop offset="1" stop-color="#bbbcc7"/>
   </linearGradient>
   <linearGradient id="stockShine" x2="1" y2=".4">
    <stop stop-color="#ffdfab" stop-opacity=".42"/><stop offset=".38" stop-color="#ffba63" stop-opacity="0"/><stop offset="1" stop-color="#fff3d9" stop-opacity=".13"/>
   </linearGradient>
   <path id="paperLine" d="M3 25L72 94Q76 98 85 96L164 80"/>
   <linearGradient id="goldPoint" x2="0" y2="1"><stop stop-color="#fff94d"/><stop offset="1" stop-color="#ff8e00"/></linearGradient>
  </defs>
  <path d="M2 23L4 60Q4 64 8 68L70 138Q75 144 85 142L159 125Q165 124 165 118L167 77L89 12Z" fill="url(#paperEdge)" stroke="#958d9d" stroke-width="1.5"/>
  <g fill="none" stroke="#8b829a" stroke-opacity=".52" stroke-width="1.3">
   ${Array.from({length:10},(_,j)=>`<use href="#paperLine" y="${j*4.35}"/>`).join('')}
  </g>
  <g class="stockFace" transform="matrix(.76 -.15 .444 .456 1.5 20)">
   <rect width="120" height="168" rx="9" fill="white"/>
   ${stockBack()}
   <rect width="120" height="168" rx="9" fill="url(#stockShine)" stroke="#fff" stroke-width="2"/>
  </g>
  ${ready?`<g class="drawPointer">
   <path d="M46 -30L56 -41L75 -49L95 -41L104 -30L75 28Z" fill="url(#goldPoint)" stroke="#fff885" stroke-width="2"/>
   <path d="M46 -30L75 -21L104 -30L95 -41L56 -41Z" fill="#fff884"/>
   <path d="M46 -30L65 -32L75 28Z" fill="#ffbf08"/><path d="M104 -30L85 -32L75 28Z" fill="#ff9800"/>
   <path d="M46 -30L75 -21L104 -30L75 -39Z" fill="#fffbd5"/><path d="M75 -21L104 -30L75 -39Z" fill="#ffdc22"/>
  </g>`:''}
 </svg>`
}


// Each pair of quadrilaterals describes the outer cards of a full rack.
// Interpolate in the local seat plane so a long hand stays within the same outline.
const wideDiscard=cardPlane([[-.05,-.656],[.785,-.464],[.372,.51],[-.547,.263]])
const tallDiscard=cardPlane([[-.05,-.665],[.816,-.43],[.423,.696],[-.49,.442]])
const wideRack={
 north:{width:120,first:[[-173,-84],[-60,-78],[-48,72],[-151,62]],last:[[70,-69],[184,-82],[152,64],[53,86]]},
 west:{width:112,first:[[-127,-5],[-25,-82],[29,77],[-79,188]],last:[[46,-121],[113,-199],[124,-18],[66,56]]},
 east:{width:120,first:[[-120,-182],[-44,-124],[-64,41],[-134,-30]],last:[[16,-60],[136,9],[82,187],[-22,113]]}
}
function standingCard(side,m,n){
 const t=.5+(m-(n-1)/2)/Math.max(3,n-1)
 const {first,last,width}=wideRack[side]
 const arch=t*(1-t)
 const points=first.map(([x,y],j)=>[
  (x+(last[j][0]-x)*t+(side==='north'?0:side==='west'?38:-54)*arch)/width,
  (y+(last[j][1]-y)*t+(side==='north'?52:68)*arch)/width])
 const desk=cardPlane(points),phone=cardPlane(portraitCorners(side,t))
 return `<div class="card standing" data-angle="${desk.angle}" data-phone-angle="${phone.angle}" style="--phonePose:${phone.pose};--pose:${desk.pose}">${art(-1,'')}${Lobby.skin()===0?'<svg class="skyBack" viewBox="0 0 120 168" aria-hidden="true"><use href="#skyBackPrint"/></svg>':''}</div>`
}

function render(g,a){
 const watch=!!Lobby.extra().watch,mine=!watch&&g.turn===g.me,can=g.hand.some(x=>Game.valid(g,x)),top=g.pile.at(-1),ended=g.winner!==null
 record=a;statusCheck=(a.rules===5||a.rules===7||local&&a.rules===6)&&a.id===(local?'practice':room)?audit.inspect(g,a):{failed:true}
 if(statusCheck.failed){clearTimeout(timer);pop('<h2>Round check failed</h2><p>The game record could not be verified. Play has stopped on this device.</p><button class="primary" onclick="home()">Leave table</button>',true);return}
 if(!previous&&!Lobby.charge(statusCheck.root,a.options)){home();note("Not enough coins to enter");return}
 const coords=Motion.capture()
 if(!local&&g.me===g.turn&&previous?.turn!==g.me&&modal.open&&!ended)note('Your turn')
 if(!local&&g.me===g.turn&&previous?.turn!==g.me&&Lobby.isOpt(3))navigator.vibrate?.(45)
 if(!previous&&!$('weather'))atmosphere()
 if(local&&Lobby.extra().seconds&&(!previous||a.steps.at(-1)?.index>=-1))blitzEnd=Date.now()+1000*Lobby.extra().seconds
 view=g;finished=ended;document.body.className=Lobby.selectedPair()?'playing pairedScene':'playing sky'+Lobby.sky();World.quiet(true)
 const name=i=>i===g.me&&!watch?'You':esc(g.players[i].name)
 const others=g.players.map((_,i)=>(g.me+i+1)%g.players.length).slice(0,-1)
 const side=others.length===1?['north']:others.length===2?['west','east']:['west','north','east']
 const seats=others.map((i,j)=>{
 const p=g.players[i],n=p.count
 const fan=Array.from({length:n},(_,m)=>standingCard(side[j],m,n)).join('')
 return `<div data-seat="${i}" class="seat ${side[j]} ${i===g.turn&&!ended?'active':''}"><div class="person" aria-label="${name(i)}, ${p.count} cards"><div class="avatar a${i}${p.bot?' skyBot':''}">${seatFace(i)}<small>${p.count}</small>${side[j]==='north'||ended?'':'<i class="statusDot" aria-hidden="true"></i>'}</div><strong>${name(i)}</strong>${g.team?'<em>'+(i%2===g.me%2?'PARTNER':'RIVAL')+(p.bot?' · BOT':'')+'</em>':p.bot?'<em>BOT</em>':''}</div><div class="backs" aria-hidden="true"><div class="rack">${fan}</div></div>${p.count===1&&g.pending!==i?'<b class="ono">ONO!</b>':''}</div>`
 }).join('')
 const drawAllowed=mine&&!ended&&!g.challenge&&!g.opening&&g.drawn==null&&(g.canDraw!==false||!can)
 const mustDraw=drawAllowed&&!can
 const label=ended?'Round complete':mine?can?'Your turn':'Draw one':name(g.turn)+"’s turn"
 const turnFace=ended?'':mine?Lobby.portrait():seatFace(g.turn)
 const [arcBase,arcTip]=[['#ed3444','#ff9688'],['#138fe0','#4ffaff'],['#05996e','#67ffb4'],['#ffc019','#fff234']][g.color]
 if(!previous||!mine||g.hand.length!==2||a.steps.at(-1)?.index>=-1)skyCalled=false
 const order=g.dir===1?'Clockwise':'Counterclockwise'
 main.innerHTML=`<section class="board skyTable${g.team?' teamTable':''}${Lobby.lesson()?' learning':''}">${ended?'':skyTools(watch,g.manual&&(g.pending===g.me||mine&&can&&g.hand.length===2&&!skyCalled&&!g.challenge&&!g.opening))}${decisions(g,mine,watch)}<div class="tableMark" aria-hidden="true">${logo()}</div><div class="bar"><button aria-label="Leave" onclick="homeAsk()">${icon('exit')}</button><span>${local?Lobby.lesson()?'Lesson':Lobby.title(g):esc(room)+(g.team?' · 2v2':'')}</span>${local&&(!mine||!Lobby.extra().seconds)?'':'<b id="clock"></b>'}<button class="proof" onclick="fair()">✓ ${ended?'Replay':'Checks'}</button></div>
 <div class="players count${others.length}">${seats}</div><div class="mySeat ${mine&&!ended?'myTurn':''}">${watch?'<span class="avatar">'+seatFace(g.me)+'</span>':Lobby.portrait()}<strong>${watch?name(g.me):'You'}</strong>
 ${!watch&&!ended?`<button type="button" class="skyPlayer" aria-label="${esc(Lobby.playerLabel())}, sort hand" onclick="sortHand()">${esc(Lobby.playerLabel())}</button>`:''}
 ${!ended?'<i class="skyCrown skyArt" aria-hidden="true"></i><i class="statusDot" aria-hidden="true"></i>':''}</div>
 <div class="felt"><button aria-label="Draw one" class="card deck ${mustDraw?'ready':''}" ${drawAllowed?'':'disabled'} onclick="play(-1)">${art(-1,'')}${ended?'':skyStock(mustDraw)}<span>Draw</span></button>
 <div class="center"><svg class="orbit" preserveAspectRatio="none" viewBox="0 0 300 180" style="transform:scaleX(${g.dir})" aria-label="${order}"><defs>
 <linearGradient id="turnTint" x1="0" y1="1" x2=".25" y2="0">
  <stop stop-color="${arcBase}" stop-opacity=".62"/><stop offset=".5" stop-color="${arcBase}" stop-opacity=".78"/><stop offset="1" stop-color="${arcTip}"/>
 </linearGradient>
 <g id="skyArc">
  <path d="M45 138C-12 96 13 29 98 12L95 5Q94 1 99 2L132 8Q138 10 133 14L110 34Q107 37 105 33L102 26C31 39 5 94 45 138Z" fill="url(#turnTint)"/>
  <path d="M100 6L130 11 112 24L105 17Q47 25 23 66Q44 24 103 15Z" fill="#ffffc8" opacity=".21"/>
 </g>
 <linearGradient id="wideTint" x1="0" x2="1" y1="0" y2=".25"><stop stop-color="${arcBase}"/><stop offset=".48" stop-color="${arcTip}"/><stop offset="1" stop-color="${arcTip}"/></linearGradient>
 <g id="turnArc">
  <path d="M54 30C-24 79 -2 146 90 163L86 174Q85 176 90 175L125 164Q131 162 125 159L93 137Q90 135 90 140L91 146C14 130 -3 84 54 30Z" fill="url(#wideTint)"/>
  <path d="M54 30C-24 79 -2 146 90 163L86 174L92 161C2 145 -18 79 54 30Z" fill="#fff" opacity=".21"/>
 </g></defs>
 <g class="deskArcs"><g class="edgeDepth" transform="translate(0 6)"><use href="#turnArc"/><use href="#turnArc" transform="rotate(180 150 90)"/></g><use href="#turnArc"/><use href="#turnArc" transform="rotate(180 150 90)"/></g>
 <g class="phoneArcs"><g class="edgeDepth" transform="translate(0 5)"><use href="#skyArc"/><use href="#skyArc" transform="rotate(180 150 90)"/></g><use href="#skyArc"/><use href="#skyArc" transform="rotate(180 150 90)"/></g></svg>
 ${g.pile.slice(0,-1).map((x,j)=>`<div class="card under u${j}">${art(x.c,x.r)}</div>`).join('')}
 <div class="card discard" style="--landPrint:${wideDiscard.pose};--tallPrint:${tallDiscard.pose}" role="img" aria-label="${faceName(top)}">${art(top.c,top.r)}</div>${top.c===4?`<span class="wildColor" style="background:${dark[g.color]}">${suits[g.color]} ${Game.colors[g.color]}</span>`:''}</div></div>
 <div class="status ${mine?'mine':''}" role="status"><span class="turnFace" aria-hidden="true">${turnFace}</span><div class="turnCopy"><b>${label}</b><div>${g.seq===0&&Lobby.lesson()?'Try '+(wildTitles[Lobby.lesson()]||Lobby.lesson()):mustDraw?'No match · Tap the deck':g.seq?esc(g.msg):'Match '+Game.colors[top.c].toLowerCase()+' or '+top.r+(g.variant==='wild'?' · 8 is wild':'')}</div></div><i class="toy sand" aria-hidden="true"></i></div>
 <div class="your"><span class="handTotal"><i class="toy cardFan" aria-hidden="true"></i>${g.hand.length===1?'ONO!':g.hand.length+' cards'}</span><span class="match"><span class="miniDiscard" aria-hidden="true">${art(top.c,top.r)}</span><strong style="--match:${palette[g.color]}">${top.c===4?Game.colors[g.color]+' · '+suits[g.color]:faceName(top)}</strong></span>
 ${ended?'<button onclick="results()">Result</button>':watch?'<button onclick="pauseWatch(this)">Pause</button>':mustDraw?'<button class="drawNow" onclick="play(-1)">Draw +1</button>':'<button id="sort" onclick="sortHand()"></button>'}</div>
 <div class="hand" id="hand"></div></section>`
 drawHand();clock();skyTurn(g);World.seat(document.querySelector('.west.active')?-1:document.querySelector('.east.active')?1:0)
 if(ended){receiptView=g;Lobby.reward(g,statusCheck.root,a)}
 Motion.experience(previous,g,a,coords,revealRound)
 previous=g
}
function sortHand(){
 if(Motion.locked())return
 const old=Motion.capture();sorted=!sorted;if(local)checkpoint();drawHand();Motion.arrange(old);AudioFX.cue('sort')
}
function drawHand(){
 if(Lobby.extra().watch){
  $('hand').innerHTML=view.hand.map((_,i)=>'<div class="card hiddenCard" data-index="'+i+'" style="--j:0">'+art(-1,'')+'</div>').join('')
  fit();return
 }
 const g=view,items=g.hand.map((x,i)=>({x,i}))
 if(sorted)items.sort((a,b)=>a.x.c-b.x.c||a.x.r.localeCompare(b.x.r))
 if($('sort'))$('sort').innerHTML='<i class="toy sortToy" aria-hidden="true"></i>'+(sorted?'Unsort':'Sort')
 $('hand').innerHTML=items.map(({x,i},j)=>{
 const effect=(g.island||g.variant==='mercy')&&x.r==='+2'?'Draw two and miss a turn.':g.variant==='wild'&&x.r==='8'?'Play on any card.':actions[x.r]
 const legal=g.me===g.turn&&Game.valid(g,x)&&!finished,blocked=!legal&&x.r==='+4'&&g.me===g.turn&&!finished&&!g.challenge&&!g.opening&&(g.drawn==null||g.drawn===x.k),label=faceName(x)+(effect?' · '+effect:'')
 return `<button data-index="${i}" data-slot="${x.k}" data-angle="${items.length>9?0:(j-(items.length-1)/2)*3.1}" class="card ${g.seq===0&&x.r===Lobby.lesson()&&legal?'lesson':''} ${legal?'ready':''}" ${blocked?'data-blocked="true"':legal?'':'disabled'} aria-label="${label}" title="${label}" onclick="${blocked&&g.standard?`riskFour(${i})`:blocked?`note('Use up your ${Game.colors[g.color]} cards before +4.')`:`checkPlay(${i})`}" style="--j:${j-(items.length-1)/2}">${art(x.c,x.r)}</button>`
 }).join('')
 fit()
}
// Keep complete cards inside the usable hand area. A page has at most two
// rows of seven. DOM order and data-index stay mapped to the original hand.
const cardsPerPage=14
function pageHand(delta){
 const hand=$('hand')
 if(!hand||finished||Motion.locked())return
 const last=Math.max(0,Math.ceil(hand.children.length/cardsPerPage)-1)
 hand.dataset.page=Math.max(0,Math.min(last,Number(hand.dataset.page||0)+delta))
 fit()
}
function fitTableHand(h){
 const wide=matchMedia("(orientation:landscape)").matches
 const cards=Array.from(h.children),count=cards.length
 const board=h.closest('.board'),pages=Math.ceil(count/cardsPerPage)
 const firstLegal=cards.findIndex(c=>c.matches('.lesson,.ready'))
 let page=Number(h.dataset.page)
 if(!Number.isInteger(page)||page>=pages)page=Math.floor(Math.max(0,firstLegal)/cardsPerPage)
 h.dataset.page=page
 const start=page*cardsPerPage,end=Math.min(start+cardsPerPage,count)
 const size=end-start,two=size>(wide?10:7),firstRow=Math.ceil(size/2)
 h.classList.toggle('twoRows',two)
 h.classList.remove('flat')
 h.scrollLeft=0
 let pager=board.querySelector('.skyPages')
 if(pages>1){
  if(!pager){
   pager=document.createElement('nav')
   pager.className='skyPages';pager.setAttribute('aria-label','Hand pages')
   pager.innerHTML=`<button aria-label="Previous cards" onclick="pageHand(-1)">${icon('next')}</button><span aria-live="polite"></span><button aria-label="Next cards" onclick="pageHand(1)">${icon('next')}</button>`
   board.append(pager)
  }
  pager.firstElementChild.disabled=page===0
  pager.lastElementChild.disabled=page===pages-1
  pager.querySelector('span').textContent=(start+1)+'–'+end+' / '+count
  pager.firstElementChild.classList.toggle('hasMatch',cards.slice(0,start).some(c=>c.matches('.ready')))
  pager.lastElementChild.classList.toggle('hasMatch',cards.slice(end).some(c=>c.matches('.ready')))
 }else pager?.remove()
 cards.forEach((el,j)=>{el.hidden=j<start||j>=end})
 const width=parseFloat(getComputedStyle(cards[start]).width)
 const available=h.clientWidth-2*parseFloat(getComputedStyle(h).paddingLeft)
 for(let j=start;j<end;j++){
  const el=cards[j],i=j-start,lower=two&&i>=firstRow
  const rowCount=two?(lower?size-firstRow:firstRow):size
  const k=lower?i-firstRow:i
  const fraction=(2*k-rowCount+1)/Math.max(wide?7:6,rowCount-1)
  const step=Math.min(width*(wide&&!two?.58:.84),(available-width)/Math.max(1,rowCount-1))
  const tilt=fraction*(two?3.5:wide?14:10.5)
  el.style.setProperty('--offsetX',(k-(rowCount-1)/2)*step+'px')
  el.style.setProperty('--rowY',two?(lower?'75%':'25%'):'50%')
  el.style.setProperty('--tilt',tilt+'deg')
  el.style.setProperty('--dip',(fraction*fraction*(two?.04:wide?.24:.18)+fraction*(two||wide?0:.09))*width+'px')
  el.dataset.angle=el.dataset.phoneAngle=String(tilt)
 }
}
function fit(){
 const h=$('hand')
 if(!h)return
 if(!h.firstChild){h.closest('.board')?.querySelector('.skyPages')?.remove();return}
 if(!h.closest('.showdown'))return fitTableHand(h)
 h.closest('.board')?.querySelector('.skyPages')?.remove()
 h.classList.remove('twoRows')
 for(const card of h.children)card.hidden=false
 const w=h.firstChild.offsetWidth
 h.style.setProperty('--step',Math.max(34,w*.405,Math.min(w*(innerWidth/innerHeight>1.19?.62:.82),(h.clientWidth-Math.max(52,w*.5)-w)/Math.max(1,h.children.length-1)))+'px')
 h.classList.toggle('flat',h.children.length>9)
}
window.addEventListener('resize',fit)
// Instant feedback: the tapped card (or the deck) lifts at once while the move is sent,
// and the played card later flies from that lifted spot.
// Keep the button hit box stationary. A press previews the tap, while the
// native click still owns activation (including cancellation and keyboard use).
let pressedCard
function liftPress(){
 pressedCard?.classList.remove('fingerDown')
 pressedCard=null
}
main.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||busy||finished)return
 const button=e.target.closest('.skyTable button.card.ready:enabled')
 if(!button)return
 liftPress()
 pressedCard=button
 button.classList.add('fingerDown')
 AudioFX.cue('lift')
},{passive:true})
// Hold the lifted pose through the native click, so capture() sees the
// visual starting point. Cancelled gestures never commit a move.
window.addEventListener('pointerup',e=>{
 if(!e.isPrimary||!pressedCard)return
 const button=pressedCard
 requestAnimationFrame(()=>{if(pressedCard===button)liftPress()})
},{passive:true,capture:true})
for(const name of ['pointercancel','lostpointercapture']){
 window.addEventListener(name,e=>{if(e.isPrimary&&(name==='pointercancel'||e.buttons))liftPress()},{passive:true,capture:true})
}
window.addEventListener('blur',liftPress)
function pressCard(i){
 const el=i===-1?document.querySelector('.felt .deck'):$('hand')?.querySelector('[data-index="'+i+'"]')
 if(!el)return
 if(i>=0){
  const to=document.querySelector('.discard').getBoundingClientRect(),from=el.getBoundingClientRect()
  el.style.setProperty('--send-x',((to.x+to.width/2-from.x-from.width/2)*.38)+'px')
  el.style.setProperty('--send-y',((to.y+to.height/2-from.y-from.height/2)*.38)+'px')
 }
 el.classList.add('sending');$('hand')?.classList.add('sending')
}
function releaseCards(){document.querySelectorAll('.sending').forEach(el=>el.classList.remove('sending'))}
function play(i,color,target){
 if(Motion.exchanging())return
 if(Lobby.extra().watch||busy||!view||view.me!==view.turn||finished||statusCheck.failed)return
 if(i===-1?(view.standard&&(view.drawn!=null||view.challenge||view.opening)||view.canDraw===false&&view.hand.some(x=>Game.valid(view,x))):!Game.valid(view,view.hand[i])&&!(view.standard&&view.hand[i]?.r==='+4'))return
 // A committed move supersedes the previous visual transition. The renderer
 // captures the current positions and Motion clears the old flights on commit.
 if(local?.island){
  if(view.hand[i]?.c===4&&color===undefined)return chooseWild(i)
  if(Game.islandMove(local,0,i,color,target,skyCalled)){closePop();refresh()}
 }else if(local){if(Game.move(local,0,i,skyCalled))refresh()}else{pressCard(i);sync('move',{index:i,seq:view.seq,called:skyCalled})}
}
function timeoutSignal(ms){
 if(AbortSignal.timeout)return AbortSignal.timeout(ms)
 const c=new AbortController();setTimeout(()=>c.abort(new DOMException('Request timed out','TimeoutError')),ms);return c.signal
}
let latency=0,failures=0
// Live table connection (Cloudflare deployment, data-live="1"). The room pushes every
// change the moment it happens and carries table actions; HTTP polling is the fallback
// whenever the connection is down.
const liveActions=new Set(['state','entropy','start','move','leave'])
let live=null,liveId=0,liveRetry=0,liveTimer=0,livePing=0,lastPong=0
const liveWaits=new Map()
function liveOpen(){
 liveClose()
 if(!document.documentElement.dataset.live||!room||!key||!window.WebSocket)return
 const code=room,v=version,have=transcriptHave().have
 const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws?code='+encodeURIComponent(code)+(have?'&s='+have[0]+'&c='+have[1]:''),['ono',key])
 live=ws
 ws.onopen=()=>{
  liveRetry=0;lastPong=Date.now();clearTimeout(timer)
  // A silent socket (phone slept, network switched) is treated as dropped after 15s.
  livePing=setInterval(()=>{if(Date.now()-lastPong>15000)liveDrop(ws);else ws.send('ping')},5000)
 }
 ws.onmessage=e=>{
  lastPong=Date.now()
  if(e.data==='pong')return
  let m
  try{m=JSON.parse(e.data)}catch(err){console.warn('Unreadable live message',err);return}
  if(m.id){const done=liveWaits.get(m.id);if(done){liveWaits.delete(m.id);done(m)}return}
  if(!m.push||v!==version||code!==room||busy)return
  failures=0;$('retryBar')?.remove();update(m.body)
  // The pushed transcript did not line up with ours; fetch the whole record.
  if(!record&&view)sync('state')
 }
 ws.onclose=e=>liveDrop(ws,e.code)
}
function liveDrop(ws,code){
 if(live!==ws)return
 live=null;clearInterval(livePing)
 try{ws.close()}catch(e){console.warn('Closing live connection failed',e)}
 for(const done of liveWaits.values())done({status:0});liveWaits.clear()
 if(!room)return
 poll()
 // 4001: this account opened the table on another device or tab. Reconnecting here would
 // take the connection back and forth, so this copy keeps polling instead.
 if(code!==4001)liveTimer=setTimeout(liveOpen,Math.min(15000,1000*2**liveRetry++))
}
function liveClose(){
 clearTimeout(liveTimer);clearInterval(livePing)
 const ws=live;live=null
 if(ws)try{ws.close(1000)}catch(e){console.warn('Closing live connection failed',e)}
 for(const done of liveWaits.values())done({status:0});liveWaits.clear()
}
function liveRequest(action,data){
 const id=++liveId
 return new Promise(resolve=>{
  liveWaits.set(id,resolve)
  live.send(JSON.stringify({...data,id,action}))
  setTimeout(()=>{if(liveWaits.delete(id))resolve({status:0,timeout:true})},11000)
 })
}
async function request(action,data={}){
 const sent=Date.now()
 if(live?.readyState===1&&liveActions.has(action)&&(data.code===undefined||data.code===room)){
  const m=await liveRequest(action,data)
  if(m.timeout)throw new DOMException('Request timed out','TimeoutError')
  if(!m.status)throw Error('Connection lost')
  latency=Date.now()-sent
  if(m.status!==200)throw Error(m.body?.error||'Connection failed')
  return m.body
 }
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,key,code:room,...data}),signal:timeoutSignal(11000)})
 const result=await r.json();latency=Date.now()-sent;if(!r.ok)throw Error(result.error||'Connection failed');return result
}
// The server sends only steps and slot commitments after the prefix we already hold.
function transcriptHave(){return (record?.rules===5||record?.rules===7)&&record.id===room?{have:[record.steps.length,record.cards.length]}:{}}
function mergeTranscript(r){
 if(!r.from)return r.audit
 const [s,c]=r.from
 if(record?.id!==r.audit.id||record.steps.length<s||record.cards.length<c)return null
 return {...r.audit,steps:record.steps.slice(0,s).concat(r.audit.steps),cards:record.cards.slice(0,c).concat(r.audit.cards)}
}
// The Pi sandbox (sandbox.minepi.com) runs the app inside a desktop browser frame, so it
// counts as a Pi host even without the Pi Browser user agent.
const piMode=mode==='production'||mode==='sandbox',piHost=mode==='sandbox'||/PiBrowser/i.test(navigator.userAgent)
let signing=null
// One sign-in at a time: the start screen and a table request can both ask for it.
function signIn(){
 if(key)return Promise.resolve()
 return signing||=(async()=>{
  let token
  if(piMode){
   if(!piReady)throw Error('Open this app in Pi Browser to play online.')
   // Outside Pi Browser the SDK loads but authenticate never settles, so ordinary browsers
   // get a clear message instead of an endless spinner. Inside Pi Browser the first sign-in
   // waits on the user's consent screen, so it has no time limit.
   const auth=Pi.authenticate(['username','payments'],payment=>{if(payment?.identifier)unfinished.add(payment.identifier)})
   const outside=new Promise((_,reject)=>setTimeout(()=>reject(Error('Open this app in Pi Browser to play online.')),10000))
   token=(await(piHost?auth:Promise.race([auth,outside]))).accessToken
  }
  const r=await request('login',{token})
  key=r.key
  if(piMode&&r.name)Lobby.signedIn(r.name)
  if(piMode)storeSync()
 })().finally(()=>{signing=null})
}
// Pi apps sign in on open (Pi Browser asks for consent the first time, then signs in
// silently). Practice against bots stays available without an account.
function piGate(){
 if(!piMode||key)return
 const outside=!piReady||!piHost
 pop(`<div class="piGate">${logo()}<h2>${outside?'Open in Pi Browser':'Sign in with Pi'}</h2>
 <p>${outside?'ONO online tables use your Pi account. Open this page in Pi Browser to sign in.':'Use your Pi account to play online, keep your name and join friends.'}</p>
 <p class="piGateStatus" id="piGateStatus" role="status"></p>
 ${outside?'':'<button class="primary" id="piSignIn">Sign in with Pi</button>'}
 <button class="secondary" onclick="closePop()">Practice offline</button></div>`,true)
 const button=$('piSignIn'),status=$('piGateStatus')
 if(!button)return
 const attempt=async()=>{
  button.disabled=true;status.textContent='Signing in…'
  try{await signIn();if(modal.querySelector('.piGate'))closePop();note('Signed in as '+Lobby.playerLabel())}
  catch(e){status.textContent=(e&&e.message)||'Sign-in failed. Try again.';button.disabled=false;button.textContent='Try again'}
 }
 button.onclick=attempt
 attempt()
}
// ---- Store: Pi user-to-app payments (https://github.com/pi-apps/pi-platform-docs/blob/master/payments.md).
// The server approves and completes each payment with the app's API key and credits it
// once; the browser only starts the payment and applies the rewards it is sent.
const unfinished=new Set()
let buying=null,cloudTimer=0
async function cloudPush(){await request('cloudSave',{profile:Lobby.snapshot()})}
// Apply a store summary from the server: add newly bought coins and diamonds, refresh
// owned offers and the monthly card, then back the profile up to the cloud copy.
async function deliver(r,quiet=false){
 Lobby.setStore({owned:r.owned,monthly:r.monthly})
 const added=r.totals&&Lobby.syncBought(r.totals)
 if(!added)return
 if(!quiet)note('Added '+[added.gold?added.gold.toLocaleString('en-US')+' coins':'',added.gems?added.gems+' diamonds':''].filter(Boolean).join(' and '))
 AudioFX.cue('won')
 clearTimeout(cloudTimer)
 // The balance is already safe: the server totals re-add it on any device that lacks it.
 await cloudPush().catch(e=>console.warn('Cloud save failed:',e.message))
}
async function storeSync(){
 try{
  const cloud=await request('cloudLoad')
  if(cloud.profile&&Lobby.fresh())Lobby.restore(cloud.profile.text)
  for(const paymentId of [...unfinished]){
   unfinished.delete(paymentId)
   await deliver(await request('buyResume',{paymentId}))
  }
  await deliver(await request('store'))
  Lobby.setStore({ready:true,reason:'',signIn:false})
  Lobby.onSave(()=>{clearTimeout(cloudTimer);cloudTimer=setTimeout(()=>cloudPush().catch(e=>console.warn('Cloud save failed:',e.message)),4000)})
  if(!cloud.profile)await cloudPush()
 }catch(e){
  console.warn('Store sync failed:',e)
  Lobby.setStore({ready:false,reason:'Store unavailable: '+e.message,signIn:false})
 }
}
function buyProduct(id){
 const product=Catalog.find(id)
 if(!product||buying)return
 if(!piMode)return info('Store','<p>Purchases use Pi. Open ONO in Pi Browser and sign in with Pi to buy.</p>')
 if(!key||!piReady)return piGate()
 buying=id;Lobby.setStore({busy:id})
 const done=message=>{buying=null;Lobby.setStore({busy:''});if(message)note(message)}
 Pi.createPayment({amount:product.pi,memo:'ONO · '+product.name,metadata:{product:id}},{
  onReadyForServerApproval:paymentId=>{request('buyApprove',{paymentId}).catch(e=>done(e.message))},
  onReadyForServerCompletion:(paymentId,txid)=>{request('buyComplete',{paymentId,txid}).then(r=>deliver(r,true)).then(()=>{done();Lobby.receipt({product,paymentId,txid});AudioFX.cue('won')},e=>done(e.message))},
  onCancel:()=>done(),
  onError:(error,payment)=>{
   if(payment?.identifier)unfinished.add(payment.identifier)
   done(error?.message||'Payment failed. Please retry.')
  }
 })
}
async function claimMonthly(){
 try{await deliver(await request('monthlyClaim'))}
 catch(e){note(e.message)}
}
async function connect(action,code,invite,acceptStake){
 const v=++version;pop('<h2>Connecting…</h2><button onclick="home()">Cancel</button>',true)
 try{
 if(!key)await signIn()
 if(v!==version)return
 const options=Lobby.options()
 if(action==='quick'&&!Lobby.canEnter(options)){home();note('Not enough coins');return}
 let r=await request(action,{code,options,acceptStake})
 if(r.entryQuote){
  if(v!==version)return
  const q=r.entryQuote
  pop('<h2>Join table?</h2><p>'+Lobby.quote(q.stake,q.team)+'</p><button class="primary" id="acceptFee">Join for '+10*q.stake+' coins</button><button onclick="home()">Cancel</button>',true)
  $('acceptFee').onclick=()=>Lobby.canEnter(q)?connect('join',code,invite,q.stake):note('Not enough coins')
  return
 }
 if(!r.game&&v===version){
  let savedPin
  try{savedPin=JSON.parse(sessionStorage.getItem('onoPin'))}catch{}
  const nonce=savedPin?.[0]===r.code&&savedPin[1]===r.prior?savedPin[2]:Proof.hash('local',Array.from(crypto.getRandomValues(new Uint8Array(32))))
  audit=Audit.create(r.prior,nonce)
  r=await request('entropy',{code:r.code,nonce})
  try{sessionStorage.setItem('onoPin',JSON.stringify([r.code,r.prior,nonce]))}catch{}
 }else if(r.game){
  try{const pin=JSON.parse(sessionStorage.getItem('onoPin'));if(pin?.[0]===r.code)audit=Audit.create(pin[1],pin[2])}catch{}
 }
 if(v!==version){request('leave',{code:r.code}).catch(()=>{});return}
 closePop();document.body.className='queueing';Lobby.accept(r.options);room=r.code;if(invite)Lobby.invitePeer(invite,r);try{sessionStorage.setItem('onoRoom',room)}catch{};update(r);poll();liveOpen()
 }catch(e){
  if(v!==version)return
  if(/expired/i.test(e.message))key=null
  const retryCode=action==='join'&&$('joinCode')
  const message=!navigator.onLine?'You are offline. Reconnect and try again.':e.name==='TimeoutError'?'The game server took too long to respond.':e.message||'Try again in Pi Browser.'
  if(retryCode){
   pop('<h2>Unable to join</h2><p>'+esc(message)+'</p><button class="primary" id="editCode">Edit room code</button><button class="secondary" onclick="home()">Lobby</button>')
   $('editCode').onclick=()=>{closePop();retryCode.focus();retryCode.select()}
  }else{home();info('Unable to join','<p>'+esc(message)+'</p>')}
 }
}
let lastTick=''
function clock(){
 if(local)return
 const label=$('clock')
 if(!label)return
 const left=Math.max(0,Math.ceil((expires-Date.now())/1000))
 const myTurn=view&&view.turn===view.me&&!finished
 document.documentElement.style.setProperty('--timeLeft',Math.min(1,left/25)*360+'deg')
 label.textContent=finished?'Done':left+'s'
 label.classList.toggle('urgent',!!myTurn&&left<=5)
 if(myTurn&&left<=5&&left>0&&lastTick!==view.seq+'-'+left){
  lastTick=view.seq+'-'+left;AudioFX.cue('tick')
 }
}
setInterval(clock,300)
let renderedSeq=null
function update(r){
 expires=Date.now()+r.ms-latency/2;if(r.same){clock();return}
 const next=JSON.stringify([r.me,r.names,r.ready,r.game?.seq,r.game?.players.map(p=>p.bot)])
 if(signature===next){clock();return}
 if(r.game){
  const a=mergeTranscript(r)
  // Our prefix no longer lines up. Drop it so the next poll fetches the whole record.
  if(!a){record=null;return}
  const starting=!view;render(r.game,a)
  // Mark as shown only after render succeeds, so a failed render is retried on the next poll.
  signature=next;renderedSeq=r.game.seq
  if(starting&&!statusCheck.failed)Lobby.began();return
 }
 signature=next
 if(r.quick){
  if(!$('weather'))atmosphere()
  document.body.classList.toggle('pairedScene',!!Lobby.selectedPair())
  Lobby.wait(r);clock();return
 }
 Lobby.privateRoom(r)
}
function shareRoom(){
 const url=location.origin+location.pathname+'#'+room
 Lobby.shareText('Join my ONO table · '+room+(mode==='local'?' · Local test on the same device only. ':' ')+url)
}
async function copyCode(){const code=room;try{await navigator.clipboard.writeText(code);note('Room code copied')}catch{note('Room code '+code)}}
function poll(){clearTimeout(timer);if(live?.readyState===1)return;if(room&&view?.winner==null&&!statusCheck?.failed)timer=setTimeout(()=>sync('state',view?{seen:renderedSeq,bots:view.players.map(p=>p.bot)}:{}),failures?Math.min(10000,470*2**failures):view?470:900)}
let serial=0
async function sync(action,data){
 if(!room||busy||statusCheck?.failed)return
 clearTimeout(timer);let v=version,t=++serial;busy=action!=='state'
 try{const r=await request(action,{...data,...transcriptHave()});if(v===version&&t===serial){failures=0;$('retryBar')?.remove();update(r);if(action==='move'&&r.rejected)note('Move not applied. The table has been updated.')}}
 catch(e){if(v!==version||t!==serial)return
 failures++
 if(/expired|closed|left the table/.test(e.message)){key=null;home();note(e.message);return}
 if(!$('retryBar'))main.insertAdjacentHTML('beforeend','<div id="retryBar">Reconnecting… <button onclick="sync(&quot;state&quot;)">Retry</button><button onclick="home()">Leave</button></div>')}
 finally{if(v===version&&t===serial){busy=false;if(action==='move')releaseCards();poll()}}
}
setup();home()
const inviteLink=mode!=='offline'&&/^#[a-fA-F0-9]{6}$/.test(location.hash)
if(inviteLink)document.querySelector('.modes [data-go="friends"]')?.click()

Lobby.setStore(piMode?{ready:false,reason:'Sign in with Pi to buy coins and diamonds.',signIn:true}:{ready:false,reason:mode==='guest'?'This test version uses guest accounts. Open the Pi version of ONO in Pi Browser to buy.':'Purchases need ONO in Pi Browser.'})
if(mode==='production'||mode==='sandbox'){
 let resuming=false
 try{resuming=!!sessionStorage.getItem('onoRoom')}catch(e){console.warn('Session storage unavailable:',e)}
 if(!inviteLink&&!resuming)piGate()
 try{
 const saved=sessionStorage.getItem('onoRoom')
 if(!inviteLink&&saved&&/^[A-F0-9]{6}$/.test(saved)){
 sessionStorage.removeItem('onoRoom')
 pop('<h2>Return to '+saved+'?</h2><p>Sign in again to resume your table.</p><button class="primary" id="resume">Resume</button><button class="secondary" onclick="closePop()">Dismiss</button>')
 $('resume').onclick=()=>connect('join',saved)
 }
 }catch{}
}

if(!inviteLink&&!modal.open)offerRound()
