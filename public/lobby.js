// Mode navigation and device-local, non-transferable game progress.
const Lobby=(()=>{
 const keyName='ono-club-v1',faces=['🦊','🐨','🐯','🐼','🐸','🐵','🐧','🐲']
 const crew=['Kai','Poppy','Jax','Mira','Finn','Violet','Dash','Coco','Ace','Ruby','Theo','Skye','Arjun','Luna','Zion','Jade','Blaze','Zara','Echo','Remi']
 const freeCrew=crew.slice(0,6).map((_,i)=>8+i)
 const avatarIds=[...crew.map((_,i)=>i+8),-1,0,1,2,3,4,5,6,7]
 const avatarNames=['Captain','Fox','Koala','Tiger','Panda','Frog','Monkey','Penguin','Dragon',...crew]
 const price=i=>{const p=Catalog.itemPrice('avatar',i);return p?p.gold??p.gems:0}
 const usesGems=i=>!!Catalog.itemPrice('avatar',i)?.gems
 const costText=i=>price(i)+(usesGems(i)?' diamonds':' coins')
 faces.push(...crew.map((name,i)=>`<i class="crewFace" role="img" aria-label="${name}" style="background-position:${i%5*25}% ${Math.floor(i/5)*100/3}%"></i>`))
 const defaults={entries:[],pref:[],frame:0,playFx:0,callFx:0,wildFx:0,finale:0,sticker:0,pins:[],perfect:0,rating:1000,recent:[],scores:[],reports:[],metrics:{starts:0,ends:0,rematch:0,modes:{}},custom:"Skip",skin:0,skins:[0],sky:0,sceneId:scenePairs[0].id,days:0,wilds:0,contacts:[],matches:[],alerts:[true,true,false],gold:500,gems:12,played:0,wins:0,cups:0,day:'',streak:0,pass:0,stage:0,owned:[0,1,2,3],avatar:8,history:[],paid:[],bought:{gold:0,gems:0}}
 let data=JSON.parse(JSON.stringify(defaults)),page='home',team=false,tier=0,active={},result='',offers=[],saved=true
 // Merge older profiles without sharing mutable defaults. If a read or write fails,
 // keep this session's progress in memory instead of reloading stale data until
 // the next save() succeeds.
 function read(){
  if(saved)try{
   const raw=localStorage.getItem(keyName)
   const next=JSON.parse(raw||'{}')
   if(!next||typeof next!=='object'||Array.isArray(next))throw Error('profile is not an object')
   data={...JSON.parse(JSON.stringify(defaults)),...next}
   // Preserve existing island selections from profiles saved before paired scenery.
   if(!('sceneId' in next)&&Number.isInteger(next.sky))data.sceneId=null
  }catch(e){saved=false;console.warn('ONO: could not load profile, keeping in-memory progress',e)}
  const isRecord=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
  for(const [key,value] of Object.entries(defaults)){
   if(Array.isArray(value)&&!Array.isArray(data[key]))data[key]=value.slice()
   if(typeof value==='number'&&!Number.isSafeInteger(data[key]))data[key]=value
  }
  for(const key of ['gold','gems','played','wins','cups','days','wilds','perfect','rating','pass','stage','streak'])if(data[key]<0)data[key]=defaults[key]
  const unique=(values,max)=>[...new Set(values.filter(i=>Number.isInteger(i)&&i>=0&&i<=max))]
  data.owned=unique([...defaults.owned,...freeCrew,...data.owned],faces.length-1)
  data.skins=unique([0,...data.skins],7)
  // Literal bounds (8 badges, 6 club flags, 8 skies, 9 frames) because those lists
  // are declared below and are not initialized when read() first runs.
  data.pins=unique(data.pins,7).slice(0,3)
  if(data.avatar!==-1&&!data.owned.includes(data.avatar))data.avatar=8
  if(!data.skins.includes(data.skin))data.skin=0
  for(const key of ['sky','frame','sticker','playFx','callFx','wildFx','finale']){
   if(data[key]<0||data[key]>(key==='sky'?7:key==='frame'||key==='sticker'?8:3))data[key]=0
  }
  // Frames, effects, scenes and stickers became paid items; profiles from before that
  // keep whatever they had equipped.
  const equippedScene=()=>{const i=scenePairs.findIndex(p=>p.id===data.sceneId);return i<0?scenePairs.length+data.sky:i}
  const before=!isRecord(data.unlocked)
  if(before)data.unlocked={}
  for(const kind of ['frame','playFx','callFx','wildFx','finale','scene','sticker']){
   data.unlocked[kind]=unique(Array.isArray(data.unlocked[kind])?data.unlocked[kind]:[],40)
   if(before)data.unlocked[kind].push(kind==='scene'?equippedScene():data[kind])
  }
  if(!['Skip','Reverse','+2'].includes(data.custom))data.custom=defaults.custom
  if(typeof data.playerName!=='string')delete data.playerName
  for(const key of ['contacts','recent','reports'])data[key]=data[key].filter(v=>typeof v==='string')
  data.matches=data.matches.filter(isRecord)
  data.scores=data.scores.filter(isRecord)
  data.history=data.history.filter(h=>Array.isArray(h)&&Number.isFinite(h[1])&&Number.isFinite(h[2]))
  const club=data.group
  if(!isRecord(club)||typeof club.name!=='string'||!Array.isArray(club.members))data.group=null
  else {
   club.members=club.members.filter(v=>typeof v==='string')
   if(!Number.isFinite(club.points))club.points=0
   if(!Number.isSafeInteger(club.wins)||club.wins<0)club.wins=0
   if(!Number.isInteger(club.emblem)||club.emblem<0||club.emblem>5)club.emblem=0
   if(typeof club.when!=='string')delete club.when
  }
  const metrics=isRecord(data.metrics)?data.metrics:{}
  data.metrics={...defaults.metrics,...metrics,modes:{...(isRecord(metrics.modes)?metrics.modes:{})}}
  for(const key of ['starts','ends','rematch'])if(!Number.isSafeInteger(data.metrics[key])||data.metrics[key]<0)data.metrics[key]=0
  for(const [name,count] of Object.entries(data.metrics.modes))if(!Number.isSafeInteger(count))delete data.metrics.modes[name]
  const today=date()
  if(data.tasks?.day!==today)data.tasks={day:today}
  if(!Array.isArray(data.tasks.claimed))data.tasks.claimed=[]
  for(const k of ['rounds','wild','daily','reverse','friend','human'])if(!Number.isInteger(data.tasks[k]))data.tasks[k]=0
 }
 let afterSave=null
 function save(){
  try{localStorage.setItem(keyName,JSON.stringify(data));saved=true;afterSave?.()}
  catch(e){
   if(saved)note('Storage unavailable. Progress is temporary.')
   saved=false;console.warn('ONO: profile save failed, will retry on next save',e)
  }
 }
 read()
 I18n.use(data.locale)
 function setLocale(code){
  if(!Object.hasOwn(I18n.names,code))return
  read()
  data.locale=code
  data.language=I18n.names[code]
  save()
  I18n.use(code)
  if($('lang')){$('lang').value=data.language;messageSample()}
 }
 const seed=()=>Array.from(crypto.getRandomValues(new Uint8Array(32))).join('-')
 function date(offset=0){const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
 // Local calendar day as an integer; UTC math on local Y/M/D keeps DST shifts out of day differences.
 function dayNumber(key){
  // Matches date() keys such as 2026-12-3 (month and day are not zero-padded).
  const m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(key)
  return m?Math.round(Date.UTC(+m[1],m[2]-1,+m[3])/864e5):NaN
 }
 const giftReady=()=>!(dayNumber(data.day)>=dayNumber(date()))
 const img=i=>`<i class="picture pic${i}" aria-hidden="true" style="--cx:${i%4*100/3}%;--cy:${Math.floor(i/4)*100/3}%"></i>`
 const btn=(key,body,cls='',label='')=>`<button type="button" data-go="${key}" class="${cls}" ${label?'aria-label="'+label+'"':''}>${body}</button>`
 const opponentFace=i=>{const id=[8,11,10,13][i];return faces[id===data.avatar?9:id]}
 const avatar=()=>data.avatar<0?img(13):faces[data.avatar]
 const level=()=>Math.floor(data.cups/100)+1
 const readyPass=()=>Math.floor(data.played/5)>data.pass
 const artCard=(type,asset,caption,sub='',note='')=>`<span class="poster ${type}"><span class="splash"></span><span class="illustration">${asset}</span><span class="coverWords">${caption}${sub?'<small>'+sub+'</small>':''}</span>${note?'<span class="ribbon">'+note+'</span>':''}</span>`
 const desc={classic:'Match the color, number or symbol. Empty your hand to win.',wild:'Every 8 is wild. Play it on any card to switch to its printed color.',mercy:'Start with ten cards instead of seven.',duel:'One opponent, five cards each. Win the duel for 100 coins.',draft:'Choose one of three opening hands, then play a Classic round.',contest:'Win three rounds against bots to lift the cup. A loss restarts the run.'}
 const labels={classic:'Classic',wild:'Go Wild',mercy:'No Mercy',draft:'Open Draft',contest:'Contest',duel:'Duel',fun:'Fun Pack',friends:'Play with friends',store:'Avatar store',shop:'Store',collection:'Collection',league:'League',pass:'Free pass',bank:'Bank',profile:'Profile'}
 const tiers=()=>page==='wild'?[[2,200],[4,500],[8,1000],[20,2000],[40,4000]]:[[1,0],[4,400],[8,800],[20,1500],[40,3000]]
 const title=o=>(o?.island&&active.event?active.event:o?.island&&active.daily?'Daily deal':labels[o?.variant]||'Classic')+(o?.team?' 2v2':'')
 const rule=o=>`<p><b>${title(o)}</b> · ${desc[o.variant]||desc.classic} ${o.team?'The player opposite you is your partner. Either teammate can go out to win.':''}</p>`
 const pageLabels={inventory:'Bag',arcade:'Arcade',customize:'Custom table',standings:'Best games',groups:'My club',style:'Personalize',controls:'Play settings',metrics:'Journal',guide:'Card guide',daily:'Daily deal',club:'Clubhouse',missions:'Missions',badges:'Badges',matches:'History',decks:'Deck shop',social:'Friends',chat:'Club chat',events:'Events',ranks:'Rankings',alerts:'Inbox',stats:'Profile',themes:'Islands'}
 Object.assign(labels,pageLabels)
 const badgeList=()=>[[1,'First win',data.wins,1],[8,'Regular',data.played,10],[6,'Champion',data.wins,10],[15,'Collector',data.skins.length,3],[0,'Wild at heart',data.wilds,10],[7,'Explorer',data.days,5],[11,'Perfect hand',data.perfect,1],[5,'Social',data.recent.length,5]]
 const missionList=()=>[['Finish two rounds',data.tasks.rounds,2,50],['Play three wild cards',data.tasks.wild,3,40],['Complete the daily deal',data.tasks.daily,1,75],['Play three Reverse cards',data.tasks.reverse,3,30],['Win at an all-human table',data.tasks.human,1,100],['Finish with a saved contact',data.tasks.friend,1,50]]
  // Island activities and local progress
 const arenaKinds=['Blitz','Knockout','Weekly chaos','Ranked practice','Custom table','Spectator']
 const weekly=['classic','wild','mercy','duel']
 const cycle=()=>Math.floor((dayNumber(date())-dayNumber('2026-1-5'))/7)
 const prefs=['Confirm before playing','Large suit symbols','Reduce motion','Vibrate on turn','Mute reactions','Mute chat','Do not disturb','Cycle daylight']
 const worlds=[...scenePairs.map(pair=>pair.name),'Sunrise','Lagoon','Moonlight','Cherry garden','Snow village','Orbit','Desert sunset','Coral reef']
 const selectedPair=()=>scenePairs.find(pair=>pair.id===data.sceneId)
 function sceneIndex(){
  const i=scenePairs.findIndex(pair=>pair.id===data.sceneId)
  return i<0?scenePairs.length+data.sky:i
 }
 function chooseScene(i){
  if(!Number.isInteger(i)||i<0||i>=worlds.length)return
  data.sceneId=scenePairs[i]?.id??null
  if(!data.sceneId)data.sky=i-scenePairs.length
 }
 function sceneArt(i){
  return scenePairs[i]?'<i class="sceneCover">'+Scenery.picture(scenePairs[i])+'</i>':'<i class="scene'+(i-scenePairs.length)+'"></i>'
 }
 const flags=['⭐','🌊','🍀','🦋','👑','☀️']
 const reactionsByLanguage={
  ...I18n.quick,
  English:['Good luck!','Nice move!','That was close!','Sorry!','One more game?','Well played!'],
  हिन्दी:['शुभकामनाएँ!','बढ़िया चाल!','बस बच गए!','माफ़ करें!','एक और खेल?','बहुत खूब!'],
  Español:['¡Suerte!','¡Buena jugada!','¡Por poco!','¡Perdón!','¿Otra partida?','¡Bien jugado!'],
  Português:['Boa sorte!','Boa jogada!','Foi por pouco!','Desculpe!','Mais uma?','Jogou bem!'],
  Français:['Bonne chance !','Joli coup !','De justesse !','Pardon !','Encore une ?','Bien joué !']
 }
 const quickWords=()=>['😂','😭','😎','👏','💔','🔥','🤝',...(Object.hasOwn(reactionsByLanguage,data.language)?reactionsByLanguage[data.language]:reactionsByLanguage.English),...stickerNames,'🌹','🏆','🎁','😍','😮','👍','🥳','😠','😅','🙌','🤩']
 const isOpt=i=>data.pref.includes(i)
 const frameNames=['Glacier','Lionheart','Sakura','Deep sea','Chimney surprise','Night flight','Sweet shop','Phoenix','Jade grove']
 const frameSets=[['#e5fcff','#60dbff','#3367d6'],['#fff2a0','#ffb11e','#bd551d'],['#fff3f7','#ff8ab3','#be407c'],['#96fff8','#23d7bd','#146aaa'],['#ffbe75','#e35c40','#962738'],['#ebddff','#9a74ff','#492298'],['#ffefe2','#ff7daf','#ae3073'],['#fff280','#ff9722','#e73738'],['#ddff81','#74ce37','#117963']]
 const stickerNames=['Showtime','Cool move','Laughing','Oh no','Fuming','Love it','Surprised','Bravo','Sleepy']
 function border(n){
  const id='rim'+(++serialArt),[a,b,c]=frameSets[n]
  const gold='#ffca34',ink='#51264b'
  const path=(d,f,s=ink,w=1.5)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`
  const gem=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${ink}" stroke-width="1"/><circle cx="${x-r*.29}" cy="${y-r*.3}" r="${r*.34}" fill="white" opacity=".84"/>`
  const grad='url(#'+id+')',mirror=s=>s+'<g transform="translate(120 0) scale(-1 1)">'+s+'</g>'
  const diamond=(x,y,s,f)=>`<g transform="translate(${x} ${y}) scale(${s})">${path('M0 -14 10 0 0 14 -10 0Z',f)}${path('M0 -12 0 0 -8 0Z','#fff','none')}${path('M0 0 8 0 0 12Z',c,'none')}</g>`
  const flower=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r})">${Array.from({length:5},(_,i)=>`<ellipse cy="-7" rx="5.4" ry="7.7" transform="rotate(${i*72})" fill="${grad}" stroke="#ac365b"/>`).join('')}${gem(0,0,4,gold)}</g>`
  const wing=mirror([0,1,2].map(i=>`<g transform="translate(${i*3} ${i*10})">${path('M22 48 Q4 44 2 16 Q11 29 27 29 L31 40Z',grad)}${path('M7 26 Q14 34 25 34 L19 38Z',a,'none')}</g>`).join(''))
  let motif=''
  if(n===0)motif=mirror(diamond(16,22,1.22,grad)+diamond(30,14,.62,grad)+diamond(18,98,.75,grad)+path('M8 29 12 70 18 48 21 32Z',grad))+diamond(60,103,.86,grad)
  if(n===1)motif=wing+path('M34 6 49 17 60 1 72 17 86 6 80 27 Q60 22 40 27Z',grad)+diamond(60,16,.58,'#ff4555')+mirror(gem(34,6,3,gold)+gem(20,94,5,gold))+diamond(60,104,1,'#ed304c')
  if(n===2)motif=mirror(path('M9 57Q1 34 23 14Q22 38 9 57', '#5cc295')+flower(18,23,1.17)+flower(34,14,.74)+flower(97,101,1)+flower(84,107,.52))+gem(60,15,4,gold)
  if(n===3)motif=mirror(path('M22 104Q-6 88 11 57Q30 36 29 60Q17 48 17 66Q15 81 35 91L48 107Z',grad)+path('M13 68Q10 85 39 98Q15 91 13 68','#efffff','none')+gem(13,30,6,'#92ffff')+gem(6,42,3,a))+path('M60 83 65 95 79 94 69 103 73 116 60 109 47 116 51 103 41 94 55 95Z',gold)+gem(60,101,4,'#f38451')
  if(n===4){
   const brick=(x,y,w)=>`<rect x="${x}" y="${y}" width="${w}" height="8" rx="1.6" fill="${grad}" stroke="#73323a"/>`
   motif=mirror(Array.from({length:10},(_,i)=>brick(9,23+8*i,13)).join('')+brick(4,103,24)+brick(28,103,32)+path('M9 37 4 21 19 21 15 11 30 14 43 4 58 16 42 25 20 31Z','#19804b')+gem(18,24,4,'#ff4432')+gem(35,16,4,gold)+path('M60 12 Q26 -6 41 22L60 17Z','#f52735'))
   motif+=gem(60,16,8,gold)+[0,1].map(i=>`<g transform="translate(${79+i*16} ${93-i*7})"><rect width="20" height="19" rx="2" fill="${i?'#1bb571':'#fa3442'}" stroke="#51264b"/><path d="M10 0V19M0 7H20" stroke="#ffdc41" stroke-width="4"/>${gem(10,-1,4,gold)}</g>`).join('')
  }
  if(n===5)motif=wing+mirror(diamond(18,102,.9,gold)+gem(34,13,3,'#fff'))+path('M71 3 A17 17 0 1 0 78 24 A14 14 0 0 1 71 3Z',gold)+diamond(71,15,.52,a)+diamond(60,103,1,grad)
  if(n===6)motif=mirror([0,1,2,3,4].map(i=>path('M9 '+(23+i*15)+'l13 6v6l-13-6Z',i%2?'#fff6af':'white','none')).join('')+gem(18,18,10,'#52dbff')+gem(101,100,10,'#ffcf48')+gem(33,104,5,a))+path('M60 29C23 8 54 -5 60 9C70 -4 93 10 60 29Z','#ff356a')
  if(n===7)motif=mirror(path('M32 107 Q-7 97 10 45 Q11 65 19 68 Q7 49 23 9 Q22 34 30 41 Q41 55 23 77 L39 101Z',grad)+path('M25 99Q6 79 16 66Q14 84 33 89Z','#fff478','none'))+diamond(60,104,1.02,'#f62b48')
  if(n===8)motif=mirror(Array.from({length:5},(_,j)=>`<g transform="translate(14 ${26+j*16}) rotate(${j%2?25:-32})">${path('M0 8Q-17-7 0-21Q15-5 0 8Z',grad)}${path('M0 7V-13','none',c)}</g>`).join('')+gem(30,101,6,gold))+diamond(60,14,.85,grad)+diamond(60,104,.86,grad)
  return `<svg class="rimArt" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="${id}" x2=".25" y2="1"><stop stop-color="${a}"/><stop offset=".42" stop-color="${b}"/><stop offset=".78" stop-color="${c}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${[ [15,ink],[12,grad],[2,a] ].map(([w,f])=>`<rect x="16" y="16" width="88" height="88" rx="15" fill="none" stroke="${f}" stroke-width="${w}"/>`).join('')}${motif}</svg>`
 }
 const frame=(n,face=avatar())=>`<span class="portrait sampleFace"><span class="faceInner">${face}</span>${border(n)}</span>`
 function sticker(n){
  const eyes=[0,1].map(i=>`<g transform="translate(${i?62:38} 53)">${n===5?'<path d="M0 9C-25-9-2-13 0-5C6-14 21-5 0 9" fill="#ff2367" stroke="white" stroke-width="2"/>':n===2||n===8?'<path d="M-7 2Q0-7 7 2" fill="none" stroke="#39243e" stroke-width="4"/>':'<ellipse rx="10" ry="12" fill="white"/><circle r="7" fill="#39243e"/><circle cx="-2" cy="-3" r="2.5" fill="white"/>'}${n===3?'<path d="M-6 9H6V27H-6Z" fill="#83deff"/>':''}</g>`).join('')
  return `<svg class="bunny" viewBox="0 0 100 100" aria-hidden="true"><g fill="${n===4?'#f34d42':'#ff8041'}" stroke="#782845" stroke-width="3"><ellipse cx="36" cy="25" rx="9" ry="22" transform="rotate(-16 36 25)"/><ellipse cx="64" cy="25" rx="9" ry="22" transform="rotate(16 64 25)"/><rect x="20" y="30" width="60" height="62" rx="24"/><ellipse cx="${n===7?33:18}" cy="74" rx="10" ry="8"/><ellipse cx="${n===7?67:82}" cy="74" rx="10" ry="8"/></g>${eyes}${n===1?'<path d="M21 44H79Q79 78 50 51Q21 78 21 44Z" fill="#191c39"/>':n===0?'<path fill="#382045" stroke="#ffc343" stroke-width="3" d="M20 32H80L66 27V5H34V27Z"/>':n===4?'<path d="M30 37 46 45M70 37 54 45" stroke="#522346" stroke-width="5"/>':''}${n===6?'<circle cx="50" cy="74" r="7" fill="#412348"/>':n===3||n===4||n===8?'<path d="M40 75Q50 66 60 75" stroke="#612936" fill="none" stroke-width="4"/>':'<path d="M37 68H63Q50 99 37 68" fill="#81283e" stroke="#622041" stroke-width="2"/><path d="M44 68H56V74H44Z" fill="white"/>'}</svg>`
 }
 let section=0,group=0,pick=0,ownedOnly=false,soundPage=false
 const effectKeys=['playFx','callFx','wildFx','finale']
 const chosen=()=>section===0?(group?data.avatar+1:data.frame):section===1?data.skin:section===2?data[effectKeys[group]]:section===3?sceneIndex():group===0?data.sticker:0
 const portraitAt=i=>i?faces[i-1]:img(13)
 const giftNames=['Rose','Trophy','Surprise']
 function displayArt(i,large=false){
  if(section===0)return group?frame(data.frame,portraitAt(i)):frame(i)
  if(section===1)return large?shopCards(i):'<span class="deckPair">'+art(2,'Reverse',i)+art(-1,'',i)+'</span>'
  if(section===3)return '<span class="skies vista">'+sceneArt(i)+'</span>'
  if(section===4)return group===0?sticker(i):group===1?'<b>'+quickWords()[i+7]+'</b>':'<span class="giftToken">'+quickWords()[22+i]+'</span>'
  if(large)return `<div id="demoStage" class="skies">${sceneArt(sceneIndex())}${group===0?'<span class="samplePlay">'+art(1,'7')+'</span>':group===1?'<div class="onoRest">'+logo()+'</div>':group===2?'':'<strong>Victory!</strong>'}${btn('replayFx','↻','repeatFx','Replay animation')}</div>`
  return `<span class="miniFX" data-kind="${group}" data-index="${i}">${group===0?art(1,'7'):''}</span>`
 }
 function items(){
  if(section===0)return group?avatarNames:frameNames
  if(section===1)return deckStyles.map(x=>x[0])
  if(section===2)return Motion.variants[group]
  if(section===3)return worlds
  return [stickerNames,quickWords().slice(7,13),giftNames][group]
 }
 // Which priced list the current studio tab draws from (decks and avatars keep their own flows).
 const studioKind=()=>section===0&&!group?'frame':section===2?effectKeys[group]:section===3?'scene':section===4&&group===0?'sticker':''
 const itemPrice=(kind,i)=>Catalog.itemPrice(kind,i,scenePairs.length)
 const ownsItem=(kind,i)=>!itemPrice(kind,i)||data.unlocked[kind].includes(i)
 const priceText=p=>p.gold?p.gold.toLocaleString('en-US')+' coins':p.gems+' diamonds'
 const locked=i=>section===1?!data.skins.includes(i):section===0&&group?i>0&&!data.owned.includes(i-1):studioKind()?!ownsItem(studioKind(),i):false
 function wearItem(kind,i){
  if(kind==='frame')data.frame=i
  else if(kind==='scene')chooseScene(i)
  else data[kind]=i
 }
 const kindNames={frame:'Frame',playFx:'Card effect',callFx:'Call effect',wildFx:'Wild effect',finale:'Win effect',scene:'Table scene',sticker:'Sticker'}
 function unlockItem(kind,i,name){
  const p=itemPrice(kind,i),gems=p.gems??Catalog.gemsFor(p.gold)
  const short=p.gold?p.gold-data.gold:gems-data.gems
  pop('<h2>'+esc(name)+'</h2><p>'+kindNames[kind]+' · '+priceText(p)+(p.gold?' or '+gems+' diamonds':'')+'</p>'+
   (p.gold?btn('own-'+kind+'-'+i+'-g','Unlock · '+priceText(p),data.gold>=p.gold?'primary':'primary dim'):'')+
   btn('own-'+kind+'-'+i+'-d','Unlock with '+gems+' diamonds',p.gold?'secondary'+(data.gems>=gems?'':' dim'):'primary'+(data.gems>=gems?'':' dim'))+
   (short>0?btn(p.gold?'shopCoins':'shopGems',p.gold?'Get coins':'Get diamonds','plain'):'')+btn('dismiss','Cancel','secondary'))
 }
 function buyItem(kind,i,withGems){
  read()
  const p=itemPrice(kind,i)
  if(!p||data.unlocked[kind].includes(i))return
  const gems=p.gems??Catalog.gemsFor(p.gold),diamonds=withGems||!p.gold
  if(diamonds?data.gems<gems:data.gold<p.gold){closePop();shopTab=diamonds?2:1;show('shop');return note('You need '+(diamonds?(gems-data.gems)+' more diamonds':(p.gold-data.gold)+' more coins')+'.')}
  data.unlocked[kind].push(i);wearItem(kind,i)
  earn(diamonds?0:-p.gold,diamonds?-gems:0,kindNames[kind])
  closePop();AudioFX.cue('won')
  if(page==='style')refreshStudio();else show(page)
  note(kindNames[kind]+' unlocked')
 }
 let studioOrigin='home',fromProfile=false
 const backPage=()=>page==='style'?studioOrigin:fromProfile?'stats':'home'
 function studio(){
  const chatter=section===4, passive=chatter&&group!==0
  const tabs=chatter?['Emoji','Quick phrases','Gifts']:['Avatars','Frames','Cards','Effects','Scenes']
  const active=chatter?group:section===0?1-group:section+1
  const sub=section===2?Motion.kinds:[]
  const list=items(),name=list[pick],equipped=passive?-1:chosen()
  const ids=section===0&&group?avatarIds.map(id=>id+1):list.map((_,i)=>i)
  const visible=ids.filter(i=>!ownedOnly||!locked(i))
  const priceTag=i=>{
   const [amount,gems]=section===1?[deckStyles[i][1],false]:section===0&&group?[price(i-1),usesGems(i-1)]:(p=>[p.gold??p.gems,!p.gold])(itemPrice(studioKind(),i))
   return img(gems?11:10)+amount.toLocaleString('en-US')
  }
  const priceLabel=i=>section===1?deckStyles[i][1]+' coins':section===0&&group?costText(i-1):priceText(itemPrice(studioKind(),i))
  const grid=visible.map(i=>{
   const status=locked(i)?priceLabel(i):equipped===i?'Equipped':passive?'':'Owned'
   const badge=equipped===i?'<span class="worn" aria-hidden="true">✓</span>':''
   const title=section===0||section===1||section===3?'<b class="itemName">'+list[i]+'</b>':section===2?'<b>'+list[i]+'</b>':''
   return btn('sample'+i,displayArt(i)+badge+title+(locked(i)?'<span class="costLabel" aria-hidden="true">'+priceTag(i)+'</span>':''),i===pick?'picked':'',[list[i],status].filter(Boolean).join(', '))
  }).join('')
  const verb=chatter?'Pin reaction':['Use avatar','Use frame','Use deck','Use effect','Use scene'][active]
  const action=passive?btn(group===1?'controls':'practice',group===1?'Change language':'Play a round','greenBtn'):pick===equipped?'<button class="using" disabled>✓ Equipped</button>':btn('equipChoice',locked(pick)?'Unlock · '+priceLabel(pick):verb,'greenBtn')
  const detail=section===1?btn('openDeck'+pick+'00','View full deck','galleryLink'):passive?'At the table':section===2&&reducedEffects()?'Still preview':locked(pick)?'Locked preview':section===0?(group?frameNames[data.frame]+' frame':'On '+avatarNames[data.avatar+1]):section===3?'Table scene':section===2?Motion.kinds[group]:'Reaction'
  return `<div class="wardrobe appearance"><div class="topTabs" role="group" aria-label="Categories">${tabs.map((v,i)=>btn(chatter?'talk'+i:i?'closet'+(i-1):'avatars',v,i===active?'chosenTab':'')).join('')}</div>
  ${sub.length?'<div class="subTabs">'+sub.map((v,i)=>btn('groupPick'+i,v,group===i?'chosenTab':'')).join('')+'</div>':''}
  <div class="inside"><div class="bigSample"><div class="objectView kind${section}">${displayArt(pick,true)}</div>
  <div class="itemDetails"><h2 aria-live="polite">${name}</h2><div>${detail}</div>${action}</div></div>
  <div class="pickerPanel"><div class="filterRow"><strong>${tabs[active]} · ${visible.length}</strong>${ids.some(locked)?btn('onlyOwned',(ownedOnly?'✓ ':'')+'Owned only','onlyOwned'):'<span>All owned</span>'}</div>
  <div class="itemGrid items${section} g${group}">${grid}</div></div></div></div>`
 }
 function refreshStudio(reset=false){
  Motion.clear()
  const pos=document.querySelector('.itemGrid')?.scrollTop,focus=document.activeElement?.dataset.go
  $('studioBody').innerHTML=studio()
  bindStudio(reset?undefined:pos)
  if(focus)Array.from($('studioBody').querySelectorAll('button')).find(el=>el.dataset.go===focus)?.focus({preventScroll:true})
 }
 function bindStudio(pos){
  const grid=document.querySelector('.itemGrid'),selected=grid.querySelector('.picked')
  if(pos!=null)grid.scrollTop=pos
  else if(selected&&selected.offsetTop+selected.offsetHeight>grid.clientHeight)grid.scrollTop=selected.offsetTop-(grid.clientHeight-selected.offsetHeight)/2
  document.querySelectorAll('.appearance .itemGrid button,.appearance .topTabs button,.appearance .subTabs button,.appearance .onlyOwned').forEach(el=>el.setAttribute('aria-pressed',el.classList.contains('onlyOwned')?ownedOnly:el.matches('.picked,.chosenTab')))
  document.querySelectorAll('.miniFX').forEach(el=>Motion.thumbnail(el,+el.dataset.kind,+el.dataset.index))
  if($('demoStage'))Motion.showcase($('demoStage'),group,pick)
 }
 function studioAct(k){
  if(k==='controls')soundPage=false
  if(k==='exitStyle')show(studioOrigin)
  else if(['style','avatars','chatter','store','collection'].includes(k)||/^closet[0-4]$|^talk[0-2]$|^groupPick[0-3]$/.test(k)){
   if(k.startsWith('talk')||k.startsWith('groupPick'))group=+k.at(-1)
   else {
    section=k==='chatter'?4:k.startsWith('closet')?+k.at(-1):0
    group=section===0&&k!=='closet0'?1:0
    ownedOnly=k==='collection'||page==='inventory'
   }
   if(page!=='style'){studioOrigin=page;show('style')}else {pick=chosen();refreshStudio(true)}
  }else if(/^sample[0-9]{1,2}$/.test(k)&&+k.slice(6)<items().length){pick=+k.slice(6);refreshStudio()}
  else if(k==='onlyOwned'){ownedOnly=!ownedOnly;if(ownedOnly&&locked(pick))pick=chosen();refreshStudio(true)}
  else if(k==='replayFx'){Motion.clear();Motion.showcase($('demoStage'),group,pick)}
  else if(k==='equipChoice'){
   read()
   if(locked(pick)){if(section===1)inspectDeck(pick);else if(section===0&&group)act('face'+(pick-1));else unlockItem(studioKind(),pick,items()[pick]);return true}
   if(section===0){if(group)data.avatar=pick-1;else data.frame=pick}
   if(section===1)data.skin=pick
   if(section===2)data[effectKeys[group]]=pick
   if(section===3)chooseScene(pick)
   if(section===4)data.sticker=pick
   save();applyPrefs();refreshStudio();if(!saved)note('Temporary changes')
  }else if(k==='soundTab'||k==='generalTab'){soundPage=k==='soundTab';show('controls')}
  else if(k==='listen'){AudioFX.cue('play');AudioFX.cue('land',.3);AudioFX.cue('ono',.6)}
  else return false
  return true
 }
 function controlPanel(){
  return '<div class="controlBoard"><nav>'+btn('generalTab','General',soundPage?'':'chosenTab')+btn('soundTab','Sound',soundPage?'chosenTab':'')+'</nav><div class="controlMain"><div class="scrollSettings">'+(soundPage?btn('sound',icon('sound')+' Sound effects <b>'+(AudioFX.enabled?'On':'Off')+'</b>','toggleRow').replace('<button','<button aria-pressed="'+AudioFX.enabled+'"')+'<label class="volume">Volume<input type="range" id="levelSound" aria-label="Volume" value="'+Math.round(AudioFX.volume*100)+'"><output id="levelLabel">'+Math.round(AudioFX.volume*100)+'%</output></label>'+btn('listen','Play sample','greenBtn')+dropOptions():I18n.selector()+'<label class="languagePick"><span>Quick messages</span><select dir="auto" id="lang">'+Object.keys(reactionsByLanguage).map(l=>'<option '+(data.language===l?'selected':'')+'>'+l+'</option>').join('')+'</select></label><div id="messageSample"></div>'+prefs.map((_,i)=>btn('pref'+i,settingSample(i),'toggleRow').replace('<button','<button aria-pressed="'+isOpt(i)+'"')).join(''))+'</div><div class="settingsLinks">'+btn('privacy','Privacy','greenBtn')+btn('help','Help','greenBtn')+btn('style','Personalize','greenBtn')+'</div></div></div>'
 }

 const reducedEffects=()=>isOpt(2)||matchMedia('(prefers-reduced-motion: reduce)').matches
 const effectCard=i=>art([0,2,1][i],['Skip','Reverse','+2'][i])
 function ruleChoice(i){
  const r=['Skip','Reverse','+2'][i]
  return effectCard(i)+'<span>'+r+'</span>'
 }
 function tableSample(){
  const n=$('playersCount').value,r=$('tableRules').value,s=$('turnLength').value,h=$('houseChoice').selectedIndex
  $('tableSample').innerHTML=`<div class="seatSample">${Array.from({length:n==='team'?4:+n},(_,i)=>`<span>${frame(n==='team'?i%2:0,i?opponentFace(i):avatar())}${i===0?'You':n==='team'&&i===2?'Partner':'Bot '+i}</span>`).join('')}<b>${s==='0'?'No timer':s+'s / turn'}</b></div>
  <div class="previewRules"><div>${r==='wild'?art(3,'8'):r==='mercy'?art(0,'+2'):art(1,'7')}<span>${r==='wild'?'Play any 8 on any color.':r==='mercy'?'Start with ten cards each.':'Match a color, number or symbol.'}</span></div><div>${art(4,'Custom')}${effectCard(h)}<span>${['The next player misses a turn.','Change direction. With two players, play again.','Draw two and miss a turn.'][h]}</span></div></div>`
 }
 function shopCards(i){
  return '<div class="shopFan">'+[[-1,''],[0,'7'],[2,'Reverse'],[4,'+4']].map(([c,r])=>art(c,r,i)).join('')+'</div>'
 }
 function fullDeck(skin,suit,shop){
  const labels=[...Game.colors,'Wild']
  const ranks=suit===4?['Wild','+4','Swap','Shuffle','Custom']:printRanks.slice(0,13)
  const tabs=labels.map((name,i)=>`<button data-go="gallery${skin}${i}${shop}" aria-pressed="${suit===i}"><i style="--ink:${palette[i]||'#11172a'}">${suits[i]||'✦'}</i>${name}</button>`).join('')
  const faces=ranks.map(r=>`<div role="img" aria-label="${faceName({c:suit,r})}">${art(suit,r,skin)}</div>`).join('')
  pop(`<section class="fullDeck"><div class="deckTitle">${art(-1,'',skin)}<div><h2>${deckStyles[skin][0]}</h2><small>Full deck preview</small></div>${btn('dismiss','×','plain','Close preview')}</div><div class="inkTabs">${tabs}</div><div class="allFaces">${faces}</div>${btn(shop?'skin'+skin:'dismiss',shop?'Back to deck shop':'Back to themes','secondary')}</section>`)
  modal.scrollTop=0
  modal.querySelector('[aria-pressed=true]').focus({preventScroll:true})
 }
 function inspectDeck(i){
  const [name,cost]=deckStyles[i],owned=data.skins.includes(i),short=cost-data.gold
  pop('<h2>'+name+'</h2>'+shopCards(i)+btn('openDeck'+i+'01','View full deck','galleryLink')+'<p>'+(data.skin===i?'Currently equipped':owned?'In your collection':short>0?'Earn '+short+' more coins to unlock.':cost+' coins · '+(data.gold-cost)+' left after purchase')+'</p>'+
   (data.skin===i||(!owned&&short>0)?'':btn('unlock'+i,owned?'Equip deck':'Unlock & equip','primary'))+
   (owned||!cost?'':btn('gemDeck'+i,'Unlock with '+Catalog.gemsFor(cost)+' diamonds',data.gems>=Catalog.gemsFor(cost)?'secondary':'secondary dim'))+
   (!owned&&short>0?btn('shopCoins','Get coins','plain'):'')+btn('dismiss','Back','secondary'))
 }
 function settingSample(i){
  const tips=['Review your card before playing it.','Use shapes to help identify colors.','Turn off card flights and particles.','A short buzz on supported devices.','Hide reactions at the table.','Hide incoming chat messages.','Pause friend requests and invites.','Change the lighting during play.']
  const artIcon=i===1?'<span class="shapes">'+suits.map((v,j)=>'<i style="background:'+dark[j]+'">'+v+'</i>').join('')+'</span>':i===0?art(1,'7'):icon(['','','motion','vibrate','smile','bubble','bell','sun'][i])
  return '<span class="settingArt">'+artIcon+'</span><span>'+prefs[i]+'<small>'+tips[i]+'</small></span><b>'+ (isOpt(i)?'On':'Off')+'</b>'
 }
 function messageSample(){
  $('messageSample').innerHTML=quickWords().slice(7,13).map(w=>'<span>'+w+'</span>').join('')
 }
 function applyPrefs(){
  const el=document.documentElement
  el.classList.toggle('still',isOpt(2))
  el.classList.toggle('suitMode',isOpt(1))
  el.dataset.frame=data.frame;el.dataset.finale=data.finale
  World.effects?.()
 }
 const localMode=()=>active.event||''
 const season=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
 function startArena(i){
  if(i===4)return show('customize')
  const event=arenaKinds[i],opt={event,variant:'classic'}
  if(i===0)Object.assign(opt,{variant:'duel',seconds:8})
  if(i===1)Object.assign(opt,{seats:4,stage:1})
  if(i===2)Object.assign(opt,{variant:weekly[cycle()%4],custom:['Skip','Reverse','+2'][cycle()%3]})
  if(i===5)opt.watch=true
  practice(opt)
 }
 function arcadePage({wrap,head,tabs,tiles}){
  if(page==='arcade')return wrap(head(8,'Play your way','Island deck · Local games against bots')+'<div class="arcadeGrid">'+arenaKinds.map((name,i)=>btn('arena'+i,`<i>${img([0,6,8,1,3,13][i])}</i><span>${name}<small>${['5 cards · 8 seconds per turn','Survive three rounds','This week · '+labels[weekly[cycle()%4]],'Personal rating · '+data.rating,'Seats, rules & timer','Watch four bots play'][i]}</small></span>`,'arcadeTile')).join('')+'</div>')
  if(page==='customize')return wrap(head(3,'Build a table','Play locally with your choice of bots.')+`<form id="buildTable" class="buildTable">
  <label>Seats<select id="playersCount"><option value="4">4 players</option><option value="2">2 players</option><option value="3">3 players</option><option value="team">2 vs 2</option></select></label>
  <label>Rules<select id="tableRules"><option value="classic">Classic</option><option value="wild">Wild eights</option><option value="mercy">No Mercy</option></select></label>
  <label>House Wild<select id="houseChoice">${['Skip','Reverse','+2'].map(x=>'<option value="'+x+'">'+x+'</option>').join('')}</select></label>
  <label>Turn timer<select id="turnLength"><option value="0">Off</option><option value="8">8 seconds</option><option value="15">15 seconds</option><option value="25">25 seconds</option></select></label>
  <div id="tableSample" aria-live="polite"></div><button class="goldBtn">Deal cards</button></form>`+btn('arcade','More modes','quiet'))
  if(page==='controls')return wrap(controlPanel())
  if(page==='style')return wrap('<div id="studioBody">'+studio()+'</div>')
  if(page==='metrics'){
   const m=data.metrics
   return wrap(head(6,'Play journal','Local counts since this update. No data leaves this browser.')+`<div class="statRow"><span>${Number(m.starts)}<small>Started</small></span><span>${Number(m.ends)}<small>Completed</small></span><span>${m.starts?Math.round(m.ends*100/m.starts)+'%':'—'}<small>Finish rate</small></span><span>${Number(m.rematch)}<small>Play again</small></span></div>`+Object.entries(m.modes).map(([k,v])=>'<div class="matchLine"><b>'+esc(k)+'</b>'+Number(v)+' rounds</div>').join('')+btn('matches','Match history','goldBtn'))
  }
  if(page==='standings'){
   const rows=data.scores.filter(s=>s.win).filter(s=>boardFilter===0?s.week===cycle():boardFilter===1?s.day===date():boardFilter===2?s.human:s.season===season()).sort((a,b)=>a.turns-b.turns)
   return wrap(head(6,'Personal bests','Fastest wins in your last 100 games. Bot and human tables are labeled.')+`<div class="tabs">${['Week','Today','Human only','Season'].map((l,i)=>btn('board'+i,l,i===boardFilter?'selected':'')).join('')}</div>${rows.slice(0,10).map((s,i)=>'<div class="matchLine"><b>#'+(i+1)+' · '+esc(s.title)+'</b><span>'+esc(s.day)+' · '+(s.human?'Human':'Bots')+'</span>'+Number(s.turns)+' turns</div>').join('')||'<p>No wins in this group yet.</p>'}<p>Ranked practice · ${data.rating} points · Season ${season()}</p>`+btn('ranks','League','quiet'))
  }
  if(page==='groups'){
   const c=data.group
   return wrap(head(5,c?flags[c.emblem]+' '+esc(c.name):'Create a club','Local roster and schedule · Share a plan with friends.')+(c?`<p>${c.members.length+1} members including you · ${c.points} club points</p>
   <div class="quest"><div>Weekly goal · ${c.week===cycle()?c.wins:0} / 5 wins<progress max="5" value="${c.week===cycle()?c.wins:0}"></progress></div>${img(6)}</div>
   <h3>Roster</h3>${[...new Set([...data.contacts,...c.members])].map((n,i)=>btn('member'+i,esc(n)+'<b>'+(c.members.includes(n)?'Remove':'Add')+'</b>','toggleRow')).join('')||'<p>Save a contact to add them to your club.</p>'}
   <form id="scheduleForm" class="clubForm"><input type="datetime-local" aria-label="Game time" required><button class="goldBtn">Schedule</button></form>
   ${c.when?'<p>'+esc(new Date(c.when).toLocaleString())+' · Local time</p>'+btn('sendPlan','Share game night','goldBtn'):''}
   <div class="pageActions">${btn('social','Contacts','quiet')}${btn('events','Events','quiet')}${btn('retire','Disband','quiet')}</div>`:`<form id="groupForm" class="buildTable"><label>Club name<input maxlength="24" required placeholder="Island friends"></label><label>Emblem<select>${flags.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')}</select></label><button class="goldBtn">Create club</button></form>`))
  }
 }
 let boardFilter=0
 function bindArcade(){
  if($('studioBody'))bindStudio()
  if($('levelSound')){
   $('levelSound').oninput=e=>{const v=+e.target.value;AudioFX.set(v>0,v/100);soundUI();$('levelLabel').textContent=v+'%';const t=document.querySelector('[data-go="sound"]');t.setAttribute('aria-pressed',v>0);t.querySelector('b').textContent=v?'On':'Off'}
   $('levelSound').onchange=()=>AudioFX.cue('turn')
  }
  if($('lang')){messageSample();$('lang').onchange=e=>{if(!Object.hasOwn(reactionsByLanguage,e.target.value))return;read();data.language=e.target.value;save();messageSample()}}
  if($('tableSample')){tableSample();$('buildTable').onchange=tableSample}
  if($('groupForm'))$('groupForm').onsubmit=e=>{
   e.preventDefault();const name=e.target.querySelector('input').value.trim();if(!name)return
   read();data.group={name,emblem:+e.target.querySelector('select').value,members:[],week:cycle(),points:0,wins:0};save();show(page)
  }
  if($('scheduleForm'))$('scheduleForm').onsubmit=e=>{
   e.preventDefault();const dt=new Date(e.target.querySelector('input').value)
   if(!(dt>Date.now()))return note('Choose a future time.')
   read();if(!data.group)return show(page)
   data.group.when=dt.toISOString();save();show(page)
  }
  if($('buildTable'))$('buildTable').onsubmit=e=>{
   e.preventDefault();const n=$('playersCount').value
   practice({event:'Custom table',seats:n==='team'?4:+n,team:n==='team',variant:$('tableRules').value,custom:$('houseChoice').value,seconds:+$('turnLength').value})
  }
 }
 function arcadeAction(k){
  if(/^arena[0-5]$/.test(k))startArena(+k.slice(5))
  else if(/^pref\d$/.test(k)){
   const i=+k.slice(4);data.pref=isOpt(i)?data.pref.filter(x=>x!==i):[...data.pref,i];save();applyPrefs();const control=document.querySelector('[data-go="'+k+'"]');control.innerHTML=settingSample(i);control.setAttribute('aria-pressed',isOpt(i))
  }else if(/^board\d$/.test(k)){boardFilter=+k.slice(5);show(page)}
  else if(k==='retire')pop('<h2>Disband this club?</h2><p>The local roster and event plan will be removed.</p>'+btn('retireYes','Disband','primary')+btn('dismiss','Cancel','plain'))
  else if(k==='retireYes'){data.group=null;save();closePop();show(page)}
  else if((k==='sendPlan'||/^member\d+$/.test(k))&&!data.group)show(page)
  else if(k==='sendPlan')shareText(data.group.name+' · ONO game night · '+new Date(data.group.when).toUTCString()+'. Ask the host for the room code.')
  else if(/^member\d+$/.test(k)){
   const c=data.group,n=[...new Set([...data.contacts,...c.members])][+k.slice(6)]
   if(n===undefined)return show(page)||true
   if(c.members.includes(n))c.members=c.members.filter(v=>v!==n);else c.members.push(n)
   save();show(page)
  }else if(/^pin\d+$/.test(k)){
   const i=+k.slice(3)
   if(data.pins.includes(i))data.pins=data.pins.filter(x=>x!==i)
   else {if(data.pins.length>=3)return note('Unpin a badge first.')||true;data.pins.push(i)}
   save();closePop();show(page)
  }else return false
  return true
 }
 function began(){
  if(active.lesson||active.watch)return
  read();const m=data.metrics;m.starts++
  const k=active.event|| (active.daily?'Daily deal':title(active))
  m.modes[k]=(m.modes[k]||0)+1;save()
 }
 function again(){
  read();if(!active.watch&&!active.lesson){data.metrics.rematch++;save()}
  if(active.event==='Knockout'){
   if(active.advance&&active.seats>2)return practice({...active,seats:active.seats-1,stage:active.stage+1,advance:false})
   return startArena(1)
  }
  if(active.event==='Weekly chaos')return startArena(2)
  if(active.lesson)return act('try'+['Skip','Reverse','+2','Wild','+4','Swap','Shuffle','Custom'].indexOf(active.lesson))
  if(active.daily)return act('dealToday')
  if(active.variant==='draft')return draft()
  practice(active)
 }
 function remember(g,id,a){
  const summary={version:a.rules,record:a,view:{...g,players:g.players.map(({count})=>({count})),msg:''}}
  const replayKey=k=>'ono-replay-'+k
  try{
   const blob=JSON.stringify(summary)
   if(blob.length>350000)return
   let ids=[]
   try{ids=JSON.parse(localStorage.getItem('ono-archive')||'[]')}catch(e){console.warn('ONO: replay index corrupt, resetting',e)}
   ids=Array.isArray(ids)?ids.filter(x=>typeof x==='string'&&x!==id):[]
   // Write the replay before the index so the index never points at a missing replay.
   try{localStorage.setItem(replayKey(id),blob)}
   catch(e){
    console.warn('ONO: replay storage full, dropping oldest replays and retrying',e)
    for(const old of ids.splice(Math.floor(ids.length/2)))localStorage.removeItem(replayKey(old))
    localStorage.setItem(replayKey(id),blob)
   }
   ids.unshift(id)
   const evicted=ids.splice(8)
   try{localStorage.setItem('ono-archive',JSON.stringify(ids))}
   catch(e){localStorage.removeItem(replayKey(id));throw e}
   for(const old of evicted)localStorage.removeItem(replayKey(old))
  }catch(e){console.warn('ONO: replay not archived',e)}
 }
 function advanceScore(g,a,entry,win){
  entry.human=g.players.every(p=>!p.bot)&&!local
  entry.week=cycle();entry.season=season()
  data.scores=[{...entry,win},...data.scores].slice(0,100)
  data.tasks.reverse+=a.steps.filter(s=>s.i===g.me&&s.x?.r==='Reverse').length
  if(win&&entry.human)data.tasks.human++
  if(g.players.some((p,i)=>i!==g.me&&!p.bot&&data.contacts.includes(p.name)))data.tasks.friend++
  data.tasks.reverse||=0
  for(const [i,p] of g.players.entries())if(i!==g.me&&!p.bot)data.recent=[p.name,...data.recent.filter(x=>x!==p.name)].slice(0,12)
  if(win&&!a.steps.some(s=>s.i===g.me&&!s.x))data.perfect++
  if(data.group){
   if(data.group.week!==cycle()){data.group.week=cycle();data.group.wins=0}
   if(win)data.group.wins++
   data.group.points+=win?20:5
  }
  if(active.event==='Ranked practice')data.rating=Math.max(0,data.rating+(win?24:-8))
  if(active.event==='Knockout')active.advance=win
 }

 // Opt-in tab transport. No credentials, account identifiers or hidden hands are published.
 const peerId=seed().slice(0,14),peers=new Map(),ignored=new Set(),silenced=new Set(),blocked=new Set()
 let bus=null,alias='',searching=null,incoming=[],buddies=new Set(),requested=new Set(),chatFilter='',lastPost=0,resumeBus=false
 // Bounds for untrusted BroadcastChannel input so a noisy tab cannot grow memory or the DOM without limit.
 const maxPeers=50,maxIncoming=20,maxInviteMs=60000
 const channels=['Global','Looking for players','Friends','Tournaments','हिन्दी','Español','Club']
 const peerName=id=>peers.get(id)?.name||'Player'
 const live=()=>bus?'Connected as '+esc(alias)+' · '+peers.size+' other tabs':'Offline · Chat stays in this tab'
 function send(type,payload={},to=''){
  if(bus)bus.postMessage({id:peerId,name:alias,type,to,...payload})
 }
 function status(){
  return isOpt(6)?'Busy':document.hidden?'Away':room||local?'Playing':'Available'
 }
 function presence(hello=false){
  if(!bus)return
  send(hello?'hello':'status',{state:status(),points:data.cups,played:data.played,won:data.wins})
  for(const [id,p] of peers)if(Date.now()-p.at>12500)peers.delete(id)
  if(searching&&room===searching.code&&!view&&Date.now()-searching.since>2200&&searching.count<4){
   send('queue',{code:room,label:searching.label,until:expires})
  }
  refreshPeople()
 }
 function peerButtons(){
  return [...peers].filter(([id,p])=>!blocked.has(id)&&p.name.toLowerCase().includes(chatFilter.toLowerCase())).map(([id,p])=>`<div class="matchLine"><b>${esc(p.name)}</b>${p.state} ${buddies.has(id)?'✓ Friend '+(p.state==='Available'?btn('challenge:'+id,'Invite','greenBtn'):''):btn('ask:'+id,'Add','quiet')}${btn('mute:'+id,silenced.has(id)?'Unmute':'Mute','plain')}${btn('block:'+id,'Block','plain')}${btn('report:'+id,'Report','plain')}</div>`).join('')||'<p>No matching tabs. Connect another tab in this browser.</p>'
 }
 function refreshPeople(){
  if($('peerList'))$('peerList').innerHTML=peerButtons()
  if($('peerStatus'))$('peerStatus').innerHTML=live()
  if($('localInvite')&&(!incoming.some(i=>i.type==='queue'&&i.until>Date.now())||!document.body.classList.contains('clubHome')||modal.open||isOpt(6)))$('localInvite').remove()
 }
 function pushMessage(i){
  if(i.type==='table'){
   if(!room||i.code!==room||isOpt(5))return
   if(i.reaction){
    if(isOpt(4))return
    const text=quickWords()[i.reaction-1]
    if(!text)return
    i.text=text
    showBubble(text,i.reaction-1,i.name)
   }
   appendTable(i.name,i.text,false,i.reaction?i.reaction-1:-1)
   if(!modal.open||!$('tableFeed'))document.querySelector('.reactKey')?.classList.add('ping')
  }else if(!isOpt(5)&&Number.isInteger(i.ch)&&messages[i.ch]){
   if(i.ch===2&&!buddies.has(i.id)||i.ch===6&&(!data.group||i.group!==data.group.name))return
   messages[i.ch].push({name:i.name,text:i.text});messages[i.ch]=messages[i.ch].slice(-30)
   if(i.ch===channel&&$('chatFeed'))paintChat()
   else document.querySelector('[data-go="chat"]')?.classList.add('ping')
  }
 }
 function receive({data:i}){
  if(!i||typeof i.id!=='string'||i.id===peerId||blocked.has(i.id)||i.to&&i.to!==peerId||!/^[-0-9]{1,16}$/.test(i.id)||typeof i.name!=='string'||i.name.length>24)return
  if(i.type==='bye'){peers.delete(i.id);refreshPeople();return}
  if(i.type==='hello'||i.type==='status'){
   if(!['Busy','Playing','Away','Available'].includes(i.state))return
   if(!peers.has(i.id)&&peers.size>=maxPeers)return
   const points=Number.isFinite(i.points)?Math.max(0,Math.min(1e9,Math.floor(i.points))):0
   peers.set(i.id,{id:i.id,name:i.name,state:i.state,points,at:Date.now()});if(i.type==='hello')presence()
   refreshPeople();return
  }
  if(i.type==='accepted'){
   if(!requested.delete(i.id))return
   buddies.add(i.id);note(i.name+' accepted your request');refreshPeople();return
  }
  if(silenced.has(i.id)||isOpt(6)&&['friend','queue'].includes(i.type))return
  if(i.type==='chat'||i.type==='table'){
   if(typeof i.text==='string'&&i.text.length<=200&&(!i.group||typeof i.group==='string'&&i.group.length<=24))pushMessage(i)
   return
  }
  if(i.type==='friend'&&data.alerts[1]&&!buddies.has(i.id)){
   const request={type:'friend',id:i.id,name:i.name}
   incoming=[request,...incoming.filter(a=>a.id!==i.id||a.type!=='friend')].slice(0,maxIncoming);note(i.name+' sent a friend request · Inbox')
  }else if(i.type==='queue'&&data.alerts[0]&&status()==='Available'&&Number.isFinite(+i.until)&&+i.until>Date.now()&&/^[A-F0-9]{6}$/.test(i.code)&&typeof i.label==='string'&&i.label.length<=40&&!ignored.has(i.code)){
   i={type:'queue',id:i.id,name:i.name,code:i.code,label:i.label,until:Math.min(+i.until,Date.now()+maxInviteMs)}
   incoming=[i,...incoming.filter(a=>a.code!==i.code)].slice(0,maxIncoming)
   if(document.body.classList.contains('clubHome')&&!modal.open&&!$('localInvite')){
    document.body.insertAdjacentHTML('beforeend',`<aside id="localInvite"><b>${esc(i.name)} · ${esc(i.label)}</b>${btn('joinTab:'+i.code,'Join')}${btn('passTab:'+i.code,'Pass')}</aside>`)
   }
  }else return
  if(page==='alerts'&&document.body.classList.contains('club'))show('alerts')
 }
 function disconnect(){
  send('bye');bus?.close();bus=null;peers.clear();incoming=[];buddies.clear();requested.clear();$('localInvite')?.remove()
 }
 function openBus(){
  try{bus=new BroadcastChannel('ono-local-social-v1')}catch(e){console.warn('ONO: BroadcastChannel unavailable',e);return false}
  bus.onmessage=receive;presence(true);return true
 }
 function nearbySetup(){
  pop(`<h2>Browser playtest</h2><p>Connect other tabs of this site in the same browser. Your nickname, points, activity, chat and public queue code are visible to participating tabs. Use a test nickname. No remote messages or Pi notifications.</p><form id="peerForm" class="clubForm"><input required maxlength="20" placeholder="Nickname" aria-label="Nickname"><button class="primary">Connect</button></form>${btn('dismiss','Cancel','plain')}`)
  $('peerForm').onsubmit=e=>{
   e.preventDefault();const n=e.target.querySelector('input').value.trim();if(!n)return
   const prior=alias;alias=n
   if(!openBus()){alias=prior;return info('Unavailable','This browser cannot connect tabs.')}
   closePop();show(page)
  }
 }
 function nearPanel(){
  return `<div class="nearBar"><small id="peerStatus">${live()}</small>${mode==='offline'?'':btn(bus?'disconnect':'nearby',bus?'Disconnect':'Connect tabs','quiet')}</div>`
 }
 function paintChat(){
  const el=$('chatFeed');if(!el)return
  el.innerHTML=messages[channel].map(m=>'<div><b>'+esc(m.name)+'</b> '+esc(m.text)+'</div>').join('')||'<p>No messages yet</p>'
  el.scrollTop=el.scrollHeight
 }
 function pendingPanel(){
  incoming=incoming.filter(i=>i.type==='friend'||i.until>Date.now())
  return incoming.map(i=>`<div class="matchLine"><b>${esc(i.name)}</b>${i.type==='friend'?'Friend request':esc(i.label)}${btn(i.type==='friend'?'accept:'+i.id:'joinTab:'+i.code,i.type==='friend'?'Accept':'Join','goldBtn')}${btn(i.type==='friend'?'decline:'+i.id:'passTab:'+i.code,'Pass','plain')}</div>`).join('')+(data.alerts[2]&&data.group?.when&&Date.parse(data.group.when)>Date.now()?'<p>Next club event · '+esc(new Date(data.group.when).toLocaleString())+'</p>':'')
 }
 function interact(k){
  if(k==='nearby'){nearbySetup();return true}
  if(k==='disconnect'){disconnect();show(page);return true}
  if(!k.includes(':'))return false
  const [cmd,id]=k.split(':')
  if(['joinTab','passTab'].includes(cmd)){
   const valid=incoming.some(i=>i.code===id&&i.until>Date.now())
   ignored.add(id);incoming=incoming.filter(i=>i.code!==id);$('localInvite')?.remove()
   if(cmd==='joinTab'&&valid&&!room&&!local){active={};connect('join',id)}
   else {show(page);if(!valid)note('That invitation has expired.')}
   return true
  }
  if(cmd==='challenge'&&buddies.has(id)){active={};connect('create',undefined,id);return true}
  if(cmd==='ask'){requested.add(id);send('friend',{},id);note('Request sent to '+peerName(id))}
  if(cmd==='accept'||cmd==='decline'){
   incoming=incoming.filter(i=>i.id!==id||i.type!=='friend')
   if(cmd==='accept'){buddies.add(id);send('accepted',{},id)}
   show(page)
  }
  if(cmd==='mute'){if(silenced.has(id))silenced.delete(id);else silenced.add(id)}
  if(cmd==='block'){blocked.add(id);buddies.delete(id);requested.delete(id);peers.delete(id);incoming=incoming.filter(i=>i.id!==id)}
  if(cmd==='report'){
   const n=peerName(id)
   pop(`<h2>Report ${esc(n)}</h2><p>Save a report on this device to share with a moderator. No report is sent automatically.</p><form class="clubForm" id="reportForm"><input required maxlength="180" placeholder="Reason" aria-label="Reason"><button>Save</button></form>${btn('dismiss','Cancel','plain')}`)
   $('reportForm').onsubmit=e=>{
    e.preventDefault();read();data.reports.unshift(n+' · '+date()+' · '+e.target.querySelector('input').value);data.reports=data.reports.slice(0,10);save();silenced.add(id);closePop();show(page)
   }
  }
  if(cmd==='copyReport')shareText(data.reports[+id])
  if(cmd==='eraseReport'){data.reports.splice(+id,1);save();show(page)}
  if(cmd==='saveRecent'){const n=data.recent[+id];if(n!==undefined&&!data.contacts.includes(n))data.contacts.unshift(n);save();show(page)}
  refreshPeople();return true
 }
 function tableSend(text,reaction=0){if(room&&bus)send('table',{text,code:room,reaction})}
 function queueStart(r){
  if(r.quick)searching={since:searching?.code===r.code?searching.since:Date.now(),code:r.code,label:title(r.options),count:r.names.length}
 }
 setInterval(()=>{if(bus)presence()},1250)
 addEventListener('pagehide',()=>{resumeBus=!!bus;disconnect()})
 addEventListener('pageshow',e=>{if(e.persisted&&resumeBus&&!bus)openBus()})

 function shortcuts(){
  return `<div class="islandLinks">${btn('daily',img(6)+'Daily deal') }${btn('guide','<i class="toy cardFan" aria-hidden="true"></i>Card guide')}${btn('club',img(5)+'Clubhouse')}</div>`
 }
 function tiles(items){return '<div class="hubTiles">'+items.map(([key,asset,t,sub])=>btn(key,img(asset)+'<span>'+t+'<small>'+sub+'</small></span>'+icon('next'),'hubTile')).join('')+'</div>'}
 function tabScores(){
  const rows=[{name:alias||'You',points:data.cups,id:peerId},...peers.values()].sort((a,b)=>b.points-a.points)
  return ['All connected tabs','Friends'].map((l,i)=>'<details><summary>'+l+'</summary>'+rows.filter(p=>!i||p.id===peerId||buddies.has(p.id)).map((p,j)=>'<div class="matchLine"><b>'+(j+1)+' · '+esc(p.name)+'</b>'+esc(p.points)+' trophies</div>').join('')+'</details>').join('')
 }
 function hasReplay(id){try{return !!localStorage.getItem('ono-replay-'+id)}catch{return false}}
 function islandPage(){
  const wrap=content=>'<div class="islandPage page-'+page+'">'+content+(page==='club'||page==='style'?'':btn('club','Clubhouse','hubBack'))+'</div>'
  const head=(asset,t,sub)=>`<div class="islandHead">${img(asset)}<div><h2>${t}</h2><p>${sub}</p></div></div>`
  const tabs=arr=>'<div class="tabs">'+arr.map(key=>btn(key,labels[key],page===key?'selected':'')).join('')+'</div>'
  const stats=`<div class="statRow">${[[data.played,'Rounds'],[data.wins,'Wins'],[data.played?Math.round(100*data.wins/data.played)+'%':'—','Win rate'],[data.cups,'Trophies']].map(([n,v])=>'<span>'+n+'<small>'+v+'</small></span>').join('')}</div>`
  const activity=arcadePage({wrap,head,tabs,tiles})
  if(activity)return activity
  if(page==='inventory')return wrap(head(15,'Your collection','Owned items on this device.')+tiles([['collection',13,'Avatars',(data.owned.length+1)+' owned'],['closet0',8,'Frames',frameNames.length+' owned'],['closet1',9,'Card themes',data.skins.length+' of '+deckStyles.length+' owned'],['closet2',8,'Effects','Four game events'],['closet3',3,'Scenes',worlds[sceneIndex()]+' equipped'],['chatter',5,'Chatter',stickerNames[data.sticker]+' pinned'],['bank',10,'Wallet',data.gold+' coins · '+data.gems+' gems']]))
  if(page==='club')return wrap('<div class="clubShelf">'+btn('arcade',img(8)+'Arcade')+btn('groups',img(2)+'My club')+btn('style',img(15)+'Personalize')+btn('chatter',img(5)+'Chatter')+btn('controls',img(4)+'Settings')+'</div>'+tiles([
   ['daily',6,'Daily deal','One fixed opening hand'],['missions',7,'Missions','Earn game coins'],['badges',1,'Achievements','Your badges'],['stats',13,'Profile','Stats & recent rounds'],['social',5,'Friends','Contacts & invites'],['chat',2,'Club chat','Channels & messages'],['alerts',15,'Inbox','Invitation preferences'],['ranks',8,'Rankings','Your league'],['events',0,'Events','Island Cup & more'],['decks',9,'Deck shop','Card collections'],['themes',3,'Islands','Table scenery'],['guide',11,'Card guide','Specials & house rules']
  ]))
  if(page==='guide'){
   const cards=['Skip','Reverse','+2','Wild','+4','Swap','Shuffle','Custom']
   return wrap(`<div class="guideGrid">${cards.map((r,i)=>btn('learn'+i,art([0,2,1][i]??4,r)+'<b>'+(wildTitles[r]||r)+'</b>','guideTile')).join('')}</div>
   <div class="houseRule"><span>House Wild</span>${['Skip','Reverse','+2'].map((v,i)=>btn('house'+i,ruleChoice(i),v===data.custom?'selected':'')).join('')}</div>
   <p>Tap a card to learn it. Practice uses 113 cards. Proof practice and online tables use the original 88 cards.</p>
   <div class="pageActions">${btn('practice','Play island deck','goldBtn')}${btn('proof','Proof practice','quiet')}${btn('help','Rules','quiet')}</div>`)
  }
  if(page==='daily'){
   const day=date(),g=Audit.island.start([{}, {}, {}, {}],'daily-'+day,{custom:'Skip'})
   return wrap(head(6,'Daily deal',day+' · Today’s fixed starting cards and bots.')+`<div class="dailyHand">${g.players[0].hand.map(x=>art(x.c,x.r)).join('')}</div>
   <p>Win in as few turns as you can. House Wild skips a turn. Your first finish counts on this device.</p>
   ${data.daily?.day===day?'<h2>'+esc(data.daily.result)+' · '+esc(data.daily.turns)+' turns</h2>':''}
   <div class="pageActions">${btn('dealToday',data.daily?.day===day?'Practice again':'Start challenge','goldBtn')}${data.daily?.day===day?btn('shareDay','Share score','quiet'):btn('missions','Missions','quiet')}</div>`)
  }
  if(page==='missions')return wrap(head(7,'Daily missions','Refreshes at local midnight · Rewards stay on this device.')+missionList().map(([t,v,goal,amount],i)=>`<div class="quest"><div>${t}<progress max="${goal}" value="${v}"></progress></div><span>${Math.min(v,goal)}/${goal}</span>${data.tasks.claimed.includes(i)?'<b>Claimed</b>':v>=goal?btn('task'+i,'Claim '+amount,'goldBtn'):img(10)+' +'+amount}</div>`).join('')+btn('practice','Play now','goldBtn'))
  if(page==='badges')return wrap(head(1,'Your badges','Tap a badge for its goal.')+'<div class="badges">'+badgeList().map(([asset,t,v,goal],i)=>btn('badge'+i,img(asset)+t+'<small>'+(v>=goal?'Unlocked':v+' / '+goal)+'</small>',v>=goal?'earned':'')).join('')+'</div>')
  if(page==='stats'||page==='matches'||page==='ranks'){
   const ranks=['Bronze','Silver','Gold','Platinum','Diamond','Master','Legend'],tier=Math.min(6,Math.floor(data.cups/100))
   const history=data.matches.map((m,i)=>`<div class="matchLine"><b>${esc(m.title)}</b><span>${esc(m.day)} · ${Number(m.turns)} turns</span><strong>${esc(m.result)}</strong>${m.id&&hasReplay(m.id)?btn('watch'+i,'Replay','quiet'):''}</div>`).join('')||'<p>Complete your first round to start your history.</p>'
   if(page==='stats'){
    const medals=badgeList().filter(([, ,v,goal])=>v>=goal).length
    const name=esc(data.playerName||'Player')
    const rows=[['badges',1,'Medals',medals+' of '+badgeList().length],['inventory',15,'Collection',(data.owned.length+1)+' avatars'],['matches',8,'History',data.matches.length+' recent'],['chatter',5,'Chatter','Reactions']]
    return wrap(`<div class="playerSheet">
     <section class="profileHero">${editPortrait()}<div><div class="profileName"><h2 ${data.playerName?'translate="no"':''}>${name}</h2>${btn('renamePlayer','Edit','rename')}</div>
     <span>${data.group?esc(data.group.name):'No club'} · Level ${level()}</span>
     <progress aria-label="Level progress" max="100" value="${data.cups%100}"></progress>
     <small>${100-data.cups%100} trophies to level ${level()+1}</small></div>
     ${btn('avatars','Personalize','goldBtn')}</section>
     <section class="scorePanel">${btn('ranks',img(6)+'<span>Current league<strong>'+ranks[tier]+'</strong></span><b>'+data.cups+' trophies ›</b>','leagueRow')}
     ${stats}${data.pins.length?'<div class="myPins">'+data.pins.map(i=>img(badgeList()[i][0])+badgeList()[i][1]).join(' ')+'</div>':''}${btn('metrics','View journal ›','journalLink')}${btn('standings','Best games ›','journalLink')}</section>
     <section class="profileLinks">${rows.map(([k,i,t,d])=>btn(k,img(i)+'<span>'+t+'<small>'+d+'</small></span>')).join('')}</section>
     </div>`)
   }
   return wrap(tabs(['stats','matches','ranks','standings','metrics'])+(page==='matches'?history:head(6,ranks[tier]+' league',tier===6?'Top league reached':(100-data.cups%100)+' trophies to '+ranks[tier+1])+`<div class="ladder">${ranks.map((t,i)=>'<span class="'+(i===tier?'here':'')+'">'+t+'<small>'+100*i+'</small></span>').join('')}</div><p>Personal progress · Ranked practice ${data.rating} · Browser playtest standings below.</p>${nearPanel()}${tabScores()}${btn('contest','Island Cup','goldBtn')}`))
  }
  if(page==='decks')return wrap(head(9,'Card collections','Preview both sides. Unlock a full deck with game coins.')+btn('avatars','Browse avatars','goldBtn')+'<div class="deckGrid">'+deckStyles.map(([name,cost],i)=>btn('skin'+i,`<div>${art(1,'7',i)}${art(-1,'',i)}</div>${name}<small>${data.skin===i?'Equipped':data.skins.includes(i)?'Equip':cost+' coins'}</small>`,'skinTile '+(i===data.skin?'equipped':''))).join('')+'</div>'+btn('style','Personalize','quiet'))
  if(page==='themes')return wrap(head(3,'Table scenes','Choose the view for your next round.')+'<div class="skies">'+worlds.map((t,i)=>btn('sky'+i,sceneArt(i)+t+(sceneIndex()===i?' ✓':ownsItem('scene',i)?'':' · '+priceText(itemPrice('scene',i))))).join('')+'</div>'+btn('practice','Take a seat','goldBtn')+' '+btn('style','Personalize','quiet'))
  if(page==='events')return wrap(tiles([['arcade',8,'Arcade','Blitz, knockout & more'],['groups',5,'My club','Plan a game night'],['contest',1,'Island Cup','Win 3 consecutive rounds'],['daily',6,'Daily deal','One hand each day'],['fun',8,'Fun Pack','Four bot challenges'],['missions',7,'Daily missions','Collect rewards']]))
  if(page==='social')return wrap(tabs(['social','chat','alerts'])+head(5,'Your contacts','Local contacts · Live presence and requests work between connected tabs.')+nearPanel()+
  (bus?'<div class="clubForm"><input id="peerSearch" placeholder="Find a player" aria-label="Find a player"></div><div id="peerList">'+peerButtons()+'</div>':'')+
  (data.recent.length?'<details><summary>Recent opponents</summary>'+data.recent.map((n,i)=>'<div class="matchLine"><b>'+esc(n)+'</b>'+btn('saveRecent:'+i,'Save','quiet')+'</div>').join('')+'</details>':'')+
  `<form id="contactForm" class="clubForm"><input aria-label="Player name" placeholder="Player name" required maxlength="24"><button class="goldBtn">Save</button></form>${data.contacts.map((n,i)=>'<div class="matchLine"><b>'+esc(n)+'</b>'+btn('invite'+i,'Invite','quiet')+btn('remove'+i,'Remove','plain')+'</div>').join('')||'<p>Save a player name to prepare an invitation.</p>'}${mode==='offline'?'':btn('friends','Join or create room','greenBtn')}`)
  if(page==='chat')return wrap(tabs(['social','chat','alerts'])+head(5,'Club chat','Same-browser channels · Messages clear on reload.')+nearPanel()+`<div class="tabs">${channels.map((t,i)=>btn('channel'+i,t,i===channel?'selected':'')).join('')}</div><div class="feed" id="chatFeed" role="log"></div><form id="sayForm" class="clubForm"><input aria-label="Message" placeholder="Try a message" maxlength="180" required><button class="goldBtn">${bus?'Send':'Preview'}</button></form>`)
  if(page==='alerts')return wrap(tabs(['social','chat','alerts'])+head(15,'Invitation inbox','Browser requests and local reminders. No Pi notifications.')+pendingPanel()+data.reports.map((r,i)=>'<div class="matchLine"><b>'+esc(r)+'</b>'+btn('copyReport:'+i,'Share','quiet')+btn('eraseReport:'+i,'Remove','plain')+'</div>').join('')+['Match invitations','Friend requests','Tournament reminders'].map((v,i)=>btn('notify'+i,v+'<b>'+(data.alerts[i]?'On':'Off')+'</b>','toggleRow')).join('')+btn('previewInvite','Preview invitation','quiet'))
 }
 let messages=channels.map(()=>[]),channel=0
 function bindPages(){
  bindArcade();applyPrefs();paintChat();refreshPeople()
  if($('peerSearch'))$('peerSearch').oninput=e=>{chatFilter=e.target.value;refreshPeople()}
 
  for(const id of ['contactForm','sayForm'])if($(id))$(id).onsubmit=e=>{
   e.preventDefault();const text=e.target.querySelector('input').value.trim()
   if(!text)return
   if(id==='contactForm'){read();if(!data.contacts.includes(text))data.contacts.unshift(text);data.contacts=data.contacts.slice(0,30);save()}
   else {
    if(isOpt(5))return note('Chat is muted in Play settings.')
    if(channel===6&&!data.group)return note('Create a club first.')
    if(Date.now()-lastPost<800)return note('Wait a moment before posting again.')
    lastPost=Date.now();messages[channel].push({name:'You',text});messages[channel]=messages[channel].slice(-30)
    send('chat',{ch:channel,text,group:channel===6?data.group.name:''})
    e.target.reset();paintChat();return
   }
   show(page);const feed=document.querySelector('.feed');if(feed)feed.scrollTop=feed.scrollHeight
  }
 }
 async function shareText(text){
  try{if(navigator.share)await navigator.share({text});else {await navigator.clipboard.writeText(text);note('Copied')}}
  catch(e){if(e.name!=='AbortError')info('Share',esc(text))}
 }
 function privateRoom(r){
  const n=r.names.length,needed=(r.options.team?4:2)-n,host=r.me===0
  const status=needed>0?`Invite ${needed} more player${needed===1?'':'s'} to start`:!r.ready?'Connecting players…':host?'Ready to start':'Waiting for the host'
  const roomSeats=Array.from({length:4},(_,i)=>{
   const mine=r.me===i,joined=i<n
   const label=mine?'You':joined?esc(r.names[i]):'Open'
   const icon=joined?frame(mine?data.frame:i,mine?avatar():opponentFace(i)):'<span class="emptySeat" aria-hidden="true">+</span>'
   return `<div class="queueSeat ${joined?'joined':''}"><div class="seatPic">${icon}</div><strong>${label}</strong><small>${r.options.team?'Team '+(i%2?'B':'A'):i===0?'Host':'Seat '+(i+1)}</small></div>`
  })
  const seats=roomSeats.join('')
  const ordered=[0,1,2,3].map(j=>(r.me+j)%4)
  const slots=ordered.map(i=>roomSeats[i]).join('')
  main.innerHTML=`${roomTable(r,slots,status,needed>0||!r.ready)}<section class="waiting islandWait privateWait"><div class="searchBox voyage">
   <div class="voyageTitle"><i class="toy compass" aria-hidden="true"></i><div><h2>Private room</h2><small>${title(r.options)} · 88 cards</small></div></div>
   <div class="queueBody"><div class="seatMeter" role="status">${status}</div><div class="crewRow">${seats}</div></div>
   <div class="queueActions"><button class="inviteCopy" onclick="copyCode()">Copy code <b class="code">${esc(r.code)}</b></button><button class="shareInvite" onclick="shareRoom()">Share invite</button></div>
   <div class="queueActions">${host?`<button class="primary" onclick="sync('start')" ${needed>0||!r.ready?'disabled':''}>Start game</button>`:''}<button class="plain" onclick="home()">Leave room</button></div>
  </div></section>`
 }

 // The queue only previews a hold. A verified round root identifies the actual debit.
 let heldRoom=null,payout=null
 const quote=(m,team)=>m>1?'Entry '+10*m+' coins · Win '+m*(team?20:40)+(team?' each':' coins'):'Win 25 coins · No entry fee'
 function canEnter(o){read();return data.gold>=10*(o.stake||0)}
 function charge(id,o){
  const fee=10*(o?.stake||0)
  if(!fee)return true
  read()
  if(data.entries.includes(id)||data.paid.includes(id))return true
  if(!id||active.stake!==o.stake||data.gold<fee)return false
  data.entries=[...data.entries.slice(-79),id]
  earn(-fee,0,'Table entry ×'+o.stake)
  return true
 }
 const vault='<span class="coinSafe"><i></i></span>'
 const wallet=n=>'<span class="potWallet">'+img(10)+'<b>'+n+'</b></span>'
 const still=()=>isOpt(2)||matchMedia('(prefers-reduced-motion: reduce)').matches
 function stream(from,to,delay=0){
  if(!from||!to||still())return
  const center=e=>{const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]}
  const [x,y]=center(from),[u,v]=center(to)
  for(let i=0;i<8;i++){
   const el=document.createElement('span')
   el.className='vaultFlight';el.innerHTML=img(10)
   document.body.append(el)
   const frames=Array.from({length:17},(_,j)=>{
    const t=j/16,h=Math.sin(t*Math.PI)
    return {opacity:Math.min(1,6*t,6*(1-t)),transform:'translate('+(x+(u-x)*t+h*(i-3.5)*9)+'px,'+(y+(v-y)*t-h*Math.min(85,y*.65))+'px) translate(-50%,-50%) rotateY('+t*540+'deg) scale('+(0.7+h*.5)+')'}
   })
   const a=el.animate(frames,{duration:560,delay:delay+i*54,fill:'both'})
   a.onfinish=()=>el.remove()
   const check=()=>{if(!from.isConnected||!to.isConnected){a.cancel();el.remove()}else if(el.isConnected)requestAnimationFrame(check)}
   check()
  }
 }
 function countMoney(el,start,amount,delay){
  const at=performance.now()+delay
  function step(t){
   if(!el.isConnected)return
   const k=still()?1:Math.max(0,Math.min(1,(t-at)/710))
   el.textContent=start+Math.round(k*amount)
   if(k<1)requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
 }
 function hold(r){
  const fee=r.options.stake*10,key=r.prior||r.code,first=key!==heldRoom
  heldRoom=key
  const box=$('warmup')
  box.innerHTML=wallet(data.gold-fee)+'<span class="holdRow">'+vault+'<span><b>'+fee+' held · '+fee*4+' pot</b><br><small>Cancel before start for free</small></span></span>'
  const safe=box.querySelector('.coinSafe'),cash=box.querySelector('.potWallet')
  if(first){
   stream(cash,safe,100);countMoney(cash.querySelector('b'),data.gold,-fee,150)
   if(!still())safe.querySelector('i').animate([{transform:'rotateY(-106deg)'},{transform:'rotateY(0deg)'}],{duration:300,delay:875,fill:'backwards'})
   setTimeout(()=>{if(safe.isConnected)AudioFX.cue('lock')},1110)
  }
 }
 function showPot(board,g){
  if(!payout)return
  const {before,coins}=payout
  payout=null
  const layer=document.createElement('div')
  layer.className='potReveal'
  layer.innerHTML=vault+(coins?wallet(before):'')
  board.append(layer)
  const safe=layer.querySelector('.coinSafe'),cash=layer.querySelector('.potWallet')
  if(!still())safe.querySelector('i').animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-112deg)'}],{duration:380,fill:'forwards'})
  AudioFX.cue('payout')
  if(cash){stream(safe,cash,310);countMoney(cash.querySelector('b'),before,coins,740)}
  g.players.forEach((p,i)=>{
   if(i!==g.me&&g.winner>=0&&(i===g.winner||g.team&&i%2===g.winner%2))stream(safe,board.querySelector('[data-seat="'+i+'"] .avatar'),310)
  })
  if(!still())layer.animate([{opacity:1},{opacity:0}],{duration:260,delay:1730,fill:'forwards'})
  setTimeout(()=>layer.remove(),2000)
 }
 function wait(r){
  queueStart(r)
  const taken=r.names.filter(Boolean).length
  const seats=Array.from({length:4},(_,i)=>{
   const mine=i===r.me,joined=!!r.names[i]
   const reel=Array.from({length:6},(_,j)=>faces[8+(i*5+j%5)%20]).join('')
   const picture=joined?frame(mine?data.frame:i,mine?avatar():opponentFace(i)):`<span class="reelWindow" aria-hidden="true"><span class="reelStrip">${reel}</span></span>`
   return `<div class="queueSeat ${joined?'joined':'looking'}" style="--slot:${i}"><div class="seatPic">${picture}</div><strong>${mine?'You':joined?esc(r.names[i]):'Searching'}</strong></div>`
  }).join('')
  main.innerHTML=`<section class="waiting islandWait"><div class="searchBox voyage">
   <div class="voyageTitle"><i class="toy compass" aria-hidden="true"></i><div><h2>Finding players</h2><small>${title(r.options)} · Original deck</small></div></div>
   <div class="queueBody"><div class="seatMeter" role="status">${taken} of 4 seats filled</div>
   <div class="crewRow">${seats}</div>
   <div class="fillTime"><i class="toy sand" aria-hidden="true"></i>Bots join in <b id="clock"></b></div></div>
   <div class="queueActions"><button class="inviteCopy" onclick="copyCode()">Copy invite code <b>${esc(r.code)}</b></button><button class="plain" onclick="home()">Cancel</button></div>
   <div id="warmup"><button onclick="queueQuiz()">Warm up</button></div>
  </div></section>`
  if(r.options.stake)hold(r);else queueQuiz()
 }

 function editPortrait(){
  return btn('avatars',frame(data.frame)+'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16 16 4l4 4L8 20l-5 1zM18 2l1-1q1-1 2 0l2 2q1 1 0 2l-1 1z"/></svg>','editPortrait','Edit avatar')
 }
 function header(){
 const profile=`<div class="profile">${btn('stats',frame(data.frame),'editPortrait','Player profile')}${btn('stats',`<span class="identity"><span ${data.playerName?'translate="no"':''}>${esc(data.playerName||'Player')}</span> <small>Lv. ${level()}</small><b>${img(6)}${data.cups}</b><progress max="100" value="${data.cups%100}"></progress></span>`,'playerStats','Player stats')}</div>`
 const back=btn(page==='style'?'exitStyle':backPage(),'<span>‹</span>'+labels[page],'back','Back to '+(labels[backPage()]||'lobby'))
 return `<div class="clubTop">${page==='home'?profile:back}<div class="wallet">
 ${btn('shopCoins',img(10)+data.gold.toLocaleString('en-US')+'<b>+</b>','balance','Coin balance, buy coins')}
 ${btn('shopGems',img(11)+data.gems+'<b>+</b>','balance','Diamond balance, buy diamonds')}
 ${btn('bank',img(12)+'Bank','bank')}
 </div>${btn('pass',`<span>Free Pass · ${Math.min(5,data.played-data.pass*5)}/5<progress value="${Math.min(5,data.played-data.pass*5)}" max="5"></progress></span>${img(8)}${readyPass()?'<small>!</small>':''}`,'pass','Free pass')}</div>`
 }
 function modeScene(id){
  const modes={wild:[0,'Go Wild','Wild eights'],fun:[8,'Fun Pack','4 games'],contest:[1,'Contest','Cup run'],friends:[2,'Play with friends','']}
  if(id==='classic')return '<span class="modeScene">'+logo()+'<strong>Classic</strong><em>Play</em><span class="lobbyHand">'+art(2,'Reverse')+art(1,'7')+art(0,'+2')+'</span></span>'
  const [asset,title,sub]=modes[id]
  return '<span class="modeScene">'+img(asset)+'<strong>'+title+'</strong>'+(sub?'<small>'+sub+'</small>':'')+'</span>'
 }
 function landing(){
 const tiles=[
 ['classic','ink',logo(),'Classic','Mode'],['wild','violet',img(0),'Go Wild','Wild eights'],['fun','mix',logo(),'Fun Pack','4 games'],['contest','amber',img(1),'Contest','Cup run'],['friends','leaf',img(2),'Play with','Friends']]
 const links=[['settings',4,'Settings'],['practice',8,'Practice'],['ranks',6,'League'],['gift',7,'Daily gift'],['style',15,'Personalize'],['social',5,'Contacts'],['shop',9,'Store'],['help',5,'Rules']]
 const progress=btn('pass',img(8)+'<span>Free pass · '+(readyPass()?'Reward ready':(data.played%5)+' of 5 rounds')+'<progress max="5" value="'+Math.min(5,data.played-data.pass*5)+'"></progress></span><b>›</b>','phonePass')
 return `${progress}${shortcuts()}<div class="rail modes">${tiles.filter(x=>mode!=='offline'||x[0]!=='friends').map(([id,c,im,t,s])=>btn(id,artCard(c,im,t,s)+modeScene(id),'cover',labels[id])).join('')}</div><nav class="clubNav">${links.filter(x=>mode!=='offline'||x[0]!=='friends').map(([id,i,l])=>btn(id,(id==='help'?icon('help'):img(i))+'<span>'+l+'</span>'+(id==='gift'&&giftReady()?'<i class="newGift"></i>':''),'navKey')).join('')}</nav>`
 }
 function switcher(){
  return '<div class="switcher" role="group" aria-label="Team format">'+['single','team'].map((key,i)=>`<button data-go="${key}" aria-pressed="${team===!!i}" class="${team===!!i?'chosen':''}">${icon(i?'people':'play')}${i?'2v2':'Single'}</button>`).join('')+'</div>'
 }
 function picker(){
  const options=tiers(),[mult,threshold]=options[tier],wild=page==='wild'
  const unlocked=data.gold>=threshold
  const rules=team?(wild?'Every 8 is wild. ':'')+'You win when either teammate goes out.':desc[page]
  const entries=options.map(([m,need],i)=>{
   const locked=data.gold<need,selected=tier===i
   const asset=i?img([0,8,0,15,1][i]):'<span class="trio">'+art(0,'+2')+art(2,wild?'8':'7')+art(1,'Reverse')+'</span>'
   const label=m===1?'Classic':'×'+m,requirement=need?need.toLocaleString('en-US')+' coins':'Free'
   const name=label+' table · '+(locked?'Locked · ':'')+requirement
   const symbol=locked?'<i class="padlock" aria-hidden="true"></i>':selected?'✓':''
   return `<button data-go="tier${i}" class="cover ${selected?'picked':''}" aria-label="${name}" aria-pressed="${selected}">${artCard(wild?'violet':'ink',asset,label,need?img(10)+' ≥ '+need.toLocaleString('en-US'):'Free')}<span class="tierArt">${asset}</span><span class="tierName">${i?label:wild?'Go Wild ×2':'Classic'}<small>${need?img(10)+' ≥ '+need.toLocaleString('en-US'):'Free entry'}</small></span><span class="check">${symbol}</span></button>`
  }).join('')
  const launch=unlocked?(mode==='offline'?'':btn('bot','Island bots','quiet'))+btn(mode==='offline'?'bot':'quick',(mode==='offline'?'Island bots':'Online')+' · '+(team?'2v2':'Single'),'goldBtn'):btn('bank','View bank','goldBtn')
  return `<div class="selection ${wild?'wildTables':''}">${switcher()}<div class="rail tables">${entries}</div>
   <div class="startRow"><div class="tierInfo"><b>${rules}</b><small>${unlocked?quote(mult,team):'Collect '+(threshold-data.gold)+' more coins to unlock this table.'}</small></div>
   <div class="launch">${launch}</div></div>
   ${unlocked&&mode!=='offline'?'<small class="deckHint">Island bots · '+(wild?113:108)+' cards &nbsp; / &nbsp; Online · 88 cards</small>':''}</div>`
 }

 function fun(){
 const games=[['side','sky',5,'Side by Side','2v2 teams'],['draft','leaf',8,'Open Draft','Pick a hand'],['mercy','ruby',13,'No Mercy','Skip + draw'],['duel','amber',0,'Winner','Takes all']]
 return `<div class="rail funRail">${games.map(([id,c,i,t,s])=>btn('info-'+id,artCard(c,img(i),t,s),'cover')).join('')}</div><div class="hint">Four ways to play against bots</div>`
 }
 function friendPage(){
 return `<div class="friendPage"><form id="roomForm"><div class="house">${img(2)}</div><label for="joinCode">Room ID · Original deck</label><input autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" id="joinCode" aria-label="Room ID" minlength="6" maxlength="6" required pattern="[a-fA-F0-9]{6}" placeholder="••••••"><button class="greenBtn">Join room</button></form>
 <div class="host"><div class="house">${img(3)}</div><div class="configure">${switcher()}<select id="roomVariant" aria-label="Room mode"><option value="classic">Classic</option><option value="wild">Go Wild</option></select></div>${btn('create','Create room','goldBtn')}</div></div>`
 }
 function panel(asset,title,content,cta=''){
 return `<div class="clubPanel"><div class="bigArt">${img(asset)}</div><div><h2>${title}</h2>${content}${cta}</div></div>`
 }
 function earn(gold,gems,text){
 data.gold+=gold;data.gems+=gems
 data.history.unshift([text,gold,gems]);data.history.length=Math.min(8,data.history.length)
 save()
 }
 function extra(){
 if(page==='contest')return panel(1,'ONO Island Cup','<p>'+desc.contest+'</p><div class="cupSteps">'+[1,2,3].map(i=>'<b class="'+(i<=data.stage?'done':'')+'">'+(i<=data.stage?'✓':i)+'</b>').join('')+'</div><p>Champion bonus · 300 coins and 5 gems</p>',btn('cup','Play round '+(data.stage+1),'goldBtn'))
 if(page==='bank')return panel(12,'Your bank',`<p>${data.gold} coins · ${data.gems} gems</p><p>Earn points by playing rounds and collecting daily gifts. Signed in with Pi, your balance is backed up to your Pi account; otherwise it stays on this device. Coins and diamonds have no cash value.</p>${data.history.slice(0,3).map(([t,g,m])=>'<div class="line"><span>'+esc(t)+'</span><b>'+[g?(g>0?'+':'')+g+' coins':'',m?(m>0?'+':'')+m+' gems':''].filter(Boolean).join(' · ')+'</b></div>').join('')}`,btn('gift','Daily gift','goldBtn'))
 if(page==='league')return panel(6,'Level '+level(),`<p>${data.cups} trophies · ${data.wins} wins · ${data.played} games</p><progress max="100" value="${data.cups%100}"></progress><p>${100-data.cups%100} trophies to the next level. Wins earn 20 trophies and other completed games earn 5.</p>`,btn('contest','Enter contest','goldBtn'))
 if(page==='pass')return panel(8,'Free pass',`<p>Finish five rounds to earn 5 gems and 100 coins.</p><progress max="5" value="${Math.min(5,data.played-data.pass*5)}"></progress><p>${Math.min(5,data.played-data.pass*5)} / 5 rounds</p>`,readyPass()?btn('redeem','Claim reward','goldBtn'):btn('classic','Play Classic','goldBtn'))
 if(page==='profile')return panel(13,'Player · Level '+level(),`<p>${data.played} rounds · ${data.wins} wins</p><p>Your lobby avatar and progress are saved in this browser.</p>`,btn('collection','Change avatar','goldBtn'))
 const shop=page==='store'
 return `<div class="locker"><h2>${shop?'Avatar store':'Your avatars'}</h2><div class="avatars">${avatarIds.filter(i=>shop?i>=4&&!freeCrew.includes(i):i<0||data.owned.includes(i)).map(i=>{
 const owned=i<0||data.owned.includes(i)
 return btn('face'+i,`<span>${i===-1?img(13):faces[i]}</span><b>${i===data.avatar?'Selected':owned?'Use':costText(i)}</b>`,'avatarBuy')
 }).join('')}</div>${btn(shop?'collection':'store',shop?'Collection':'Avatar store','quiet')} ${btn('style','Personalize','quiet')}</div>`
 }
 function show(to='home'){
 $('notice').textContent=''
 const keep=$('roomVariant')?.value,code=$('joinCode')?.value
 if(page==='style'&&document.getElementById('studioBody'))Motion.clear()
 if(to!==page){
  if(to!=='style'&&!(page==='style'&&to===studioOrigin))fromProfile=(page==='stats'||fromProfile)&&['inventory','badges','matches','metrics','standings','ranks'].includes(to)
  team=false;tier=0
 }
 page=to;read()
 clearTimeout(giftTimer)
 if(page==='home')giftTimer=setTimeout(morningGift,900)
 if(page==='style'){pick=chosen();labels.style=section===4?'Chatter':'Personalize'}
 document.body.className='lobby club '+(page==='home'?'clubHome':'clubSub')
 main.innerHTML=`<section class="clubScreen">${header()}${page==='home'?landing():page==='classic'||page==='wild'?picker():page==='fun'?fun():page==='friends'?friendPage():page==='shop'?shopPage():pageLabels[page]?islandPage():extra()}</section>`
 bindPages()
 if(page==='friends'&&$('joinCode')&&!code){const invite=location.hash.slice(1).toUpperCase();if(/^[0-9A-F]{6}$/.test(invite))$('joinCode').value=invite}
 if(!saved)note('Progress is temporary in this browser.')
 if($('roomForm')){
  $('roomVariant').value=keep||'classic';$('joinCode').value=code||$('joinCode').value
  $('joinCode').onpaste=e=>{
   const text=e.clipboardData?.getData('text')?.trim()||''
   const match=text.match(/(?:^|#)([0-9a-f]{6})$/i)
   if(match){e.preventDefault();$('joinCode').value=match[1].toUpperCase()}
  }
  $('roomForm').onsubmit=e=>{e.preventDefault();active={};connect('join',$('joinCode').value.toUpperCase())}
 }
 }
 let giftTimer,shownDay=''
 function morningGift(){
  clearTimeout(giftTimer)
  const today=date(),now=new Date()
  if(document.hidden||!document.body.classList.contains('clubHome'))return
  if(now.getHours()>=8&&shownDay!==today&&!modal.open&&!location.hash){
   read()
   let shown=false
   try{shown=localStorage.getItem('ono-gift-prompt')===today}catch{}
   if(!shown&&giftReady()&&!isOpt(6))gift()
   if(shown||!giftReady())shownDay=today
  }
  // Recheck the device's local clock even after a time-zone change or sleep.
  giftTimer=setTimeout(morningGift,60000-now.getSeconds()*1000)
 }
 document.addEventListener('visibilitychange',morningGift)
 window.addEventListener('pageshow',()=>{clearTimeout(giftTimer);giftTimer=setTimeout(morningGift,900)})
 function gift(){
 shownDay=date()
 try{localStorage.setItem('ono-gift-prompt',shownDay)}catch{}
 read()
 const taken=!giftReady(),streak=taken?data.streak:dayNumber(date())-dayNumber(data.day)===1?data.streak+1:1
 const bonus=Math.min(7,streak)*10
 modal.classList.add('giftBox')
 pop(`<div class="giftBoard">${btn('dismiss','×','exitGift','Close gifts')}<h2>Daily gifts</h2><div class="offer"><p>${taken?'Gift collected. See you tomorrow!':'Day '+(streak>7?'7+':streak)+' · A little extra for today'}</p>
 <div class="giftRow"><div><b>Free</b>${img(10)}<strong>50</strong></div><div><b>Bonus</b>${img(0)}<strong>+${bonus}</strong></div></div>
 ${btn(taken?'dismiss':'claim',taken?'Done':'Claim '+(50+bonus)+' coins','goldBtn')}</div><div class="hostess">${img(14)}</div></div>`)
 }
 function explain(id){
 const opt={variant:id==='side'?'classic':id,team:id==='side'}
 pop('<h2>'+({side:'Side by Side',draft:'Open Draft',mercy:'No Mercy',duel:'Winner Takes All'})[id]+'</h2>'+rule(opt)+btn('start-'+id,id==='draft'?'Choose a hand':'Play vs bots','primary')+btn('dismiss','Back','plain'))
 }
 function draft(){
 offers=Array.from({length:3},()=>seed())
 pop('<h2>Pick your hand</h2><p>Choose the seven cards you want to start with.</p>'+offers.map((s,i)=>{
 const deck=Audit.island.start([{}, {}, {}, {}],s,{variant:'draft',custom:data.custom})
 return btn('pick'+i,deck.players[0].hand.map(x=>'<span class="card">'+art(x.c,x.r)+'</span>').join(''),'draftRow','Hand '+(i+1))
 }).join('')+btn('dismiss','Back','plain'))
 }
 function settings(){
 pop('<h2>Settings</h2>'+btn('sound',AudioFX.enabled?'Mute sounds':'Enable sounds','secondary')+'<label class="volume">Volume<input aria-label="Volume" type="range" value="'+(AudioFX.enabled?Math.round(AudioFX.volume*100):0)+'" oninput="AudioFX.set(this.value>0,this.value/100);soundUI()" onchange="Lobby.settings();AudioFX.cue(\'turn\')"></label>'+btn('help','How to play','secondary')+btn('openControls','Play settings','secondary')+btn('privacy','Privacy','secondary')+btn('dismiss','Done','primary'))
 }
 // ---- Store. app.js runs the Pi payment flow and the server checks and credits each
 // purchase; this part draws the shelves and applies delivered rewards to the profile.
 let shopTab=0,store={ready:false,reason:'',owned:[],monthly:null,busy:''}
 const shopTabs=['Offers','Coins','Diamonds','Items']
 function setStore(next){store={...store,...next};if(page==='shop'&&document.body.classList.contains('club'))show('shop')}
 function packArt(p){
  if(p.kind==='offer')return '<span class="packArt packGift">'+img(p.id==='starter'?7:12)+'</span>'
  const tier=Number(p.id.at(-1))
  return '<span class="packArt" data-tier="'+tier+'">'+Array.from({length:tier},()=>img(p.kind==='gems'?11:10)).join('')+'</span>'
 }
 function packCard(p){
  const base=p.bonus?Math.round((p.gold||p.gems)/(1+p.bonus/100)):0
  const amounts=[p.gold?'<b>'+img(10)+p.gold.toLocaleString('en-US')+'</b>':'',p.gems?'<b>'+img(11)+p.gems.toLocaleString('en-US')+'</b>':''].join('')+(base?'<s>'+base.toLocaleString('en-US')+'</s>':'')
  const ribbon=p.bonus?'<span class="packRibbon">+'+p.bonus+'% bonus</span>':p.id==='starter'?'<span class="packRibbon">Best value</span>':''
  const card=p.id==='monthly'&&store.monthly,left=card?Math.max(1,Math.ceil((store.monthly.until-Date.now())/86400000)):0
  let action
  if(store.owned.includes(p.id))action='<button class="using" disabled>Owned</button>'
  else if(card)action=store.monthly.claimable?btn('claimMonthly','Collect today','goldBtn'):'<button class="using" disabled>Collected · '+left+' days left</button>'
  else action=btn('buy'+p.id,store.busy===p.id?'Waiting for Pi…':'π '+p.pi,'greenBtn packPrice',p.name+', '+p.pi+' Pi')
  return `<article class="packCard pack-${p.kind}">${ribbon}${packArt(p)}<h3>${p.name}</h3><div class="packAmounts">${amounts}</div>${p.note?'<small>'+p.note+'</small>':''}${action}</article>`
 }
 function shopPage(){
  const tabs='<div class="topTabs shopTabs" role="tablist">'+shopTabs.map((t,i)=>btn('shopTab'+i,t,i===shopTab?'chosenTab':'')).join('')+'</div>'
  const kind=['offer','coins','gems'][shopTab]
  const status=store.ready?'':'<p class="shopNote" role="status">'+esc(store.reason||'Sign in with Pi in Pi Browser to buy.')+(store.signIn?btn('piSignIn','Sign in with Pi','goldBtn'):'')+'</p>'
  const itemCard=([key,asset,t,sub])=>`<article class="packCard pack-item"><span class="packArt packGift">${img(asset)}</span><h3>${t}</h3><small>${sub}</small>${btn(key,'Browse','goldBtn')}</article>`
  const body=shopTab===3?'<div class="packGrid">'+[['decks',9,'Card decks','300 to 2,000 coins'],['store',13,'Avatars','400 coins to 40 diamonds'],['closet0',8,'Frames','300 coins to 40 diamonds'],['closet2',6,'Effects','400 coins to 30 diamonds'],['closet3',15,'Scenes','300 coins to 50 diamonds'],['chatter',5,'Stickers','200 coins to 15 diamonds']].map(itemCard).join('')+'</div>'
   :'<div class="packGrid'+(kind==='offer'?' offers':'')+'">'+Catalog.products.filter(p=>p.kind===kind).map(packCard).join('')+'</div>'
  return `<div class="shopWrap">${tabs}${status}${body}<p class="shopFine">Paid in Pi through Pi Browser. Coins and diamonds are for ONO only, have no cash value and cannot be withdrawn or traded. Purchases are saved to your Pi account.</p></div>`
 }
 let receiptTx=''
 function receipt({product,paymentId,txid}){
  read();receiptTx=txid
  const short=v=>v.length>16?v.slice(0,8)+'…'+v.slice(-6):v
  const row=(label,value)=>'<div class="receiptRow"><span>'+label+'</span><b>'+value+'</b></div>'
  const got=[product.gold?img(10)+product.gold.toLocaleString('en-US')+' coins':'',product.gems?img(11)+product.gems.toLocaleString('en-US')+' diamonds':''].filter(Boolean).join('<br>')
  pop('<div class="receipt"><div class="receiptHead"><span class="receiptTick" aria-hidden="true">✓</span><div><h2>Purchase complete</h2><h3>'+product.name+'</h3></div>'+packArt(product)+'</div>'+
   row('You got',got)+(product.daily?row('Daily for '+product.days+' days',product.daily.gold+' coins + '+product.daily.gems+' diamonds'):'')+
   row('Paid','π '+product.pi)+row('Date',esc(new Date().toLocaleString()))+row('Payment ID','<span translate="no">'+esc(short(paymentId))+'</span>')+
   row('Transaction','<span translate="no">'+esc(short(txid))+'</span> '+btn('copyTx','Copy','quiet copyTx'))+
   row('New balance',img(10)+data.gold.toLocaleString('en-US')+' · '+img(11)+data.gems.toLocaleString('en-US'))+
   '<p class="receiptFine">Look up the transaction ID on blockexplorer.minepi.com. Coins and diamonds have no cash value.</p>'+btn('dismiss','Done','primary')+'</div>')
 }
 function shopAct(k){
  const own=/^own-(frame|playFx|callFx|wildFx|finale|scene|sticker)-([0-9]{1,2})-(g|d)$/.exec(k)
  if(own){buyItem(own[1],+own[2],own[3]==='d');return true}
  if(k==='copyTx'){navigator.clipboard?.writeText(receiptTx).then(()=>note('Transaction ID copied'),e=>note('Copy failed: '+e.message));return true}
  if(/^shopTab[0-3]$/.test(k)){shopTab=+k.at(-1);show('shop');return true}
  if(k==='shop'||k==='shopCoins'||k==='shopGems'){shopTab=k==='shopCoins'?1:k==='shopGems'?2:0;if(modal.open)closePop();show('shop');return true}
  if(k.startsWith('buy')&&Catalog.find(k.slice(3))){window.buyProduct?.(k.slice(3));return true}
  if(k==='claimMonthly'){window.claimMonthly?.();return true}
  if(k==='piSignIn'){window.piGate?.();return true}
  const gemDeck=/^gemDeck([0-7])$/.exec(k),gemFace=/^gemFace([0-9]|1[0-9]|2[0-7])$/.exec(k)
  if(gemDeck||gemFace){
   read()
   const i=+(gemDeck||gemFace)[1],[name,cost]=gemDeck?deckStyles[i]:[avatarNames[i+1],price(i)],gems=Catalog.gemsFor(cost)
   if(gemDeck?data.skins.includes(i):data.owned.includes(i))return true
   if(data.gems<gems){closePop();shopTab=2;show('shop');note('You need '+(gems-data.gems)+' more diamonds.');return true}
   if(gemDeck){data.skins.push(i);data.skin=i}else{data.owned.push(i);data.avatar=i}
   earn(0,-gems,name);closePop();show(page);note(name+' unlocked')
   return true
  }
  return false
 }
 // The server sends running totals of coins and diamonds bought (purchases plus monthly
 // card claims). The profile remembers the totals already added, so only new purchases are
 // added and repeating a sync never adds them twice.
 function syncBought(totals){
  read()
  const gold=Math.max(0,totals.gold-data.bought.gold),gems=Math.max(0,totals.gems-data.bought.gems)
  if(!gold&&!gems)return null
  data.gold+=gold;data.gems+=gems;data.bought={gold:totals.gold,gems:totals.gems}
  data.history.unshift(['Pi store',gold,gems]);data.history.length=Math.min(8,data.history.length)
  save()
  if(document.body.classList.contains('club'))show(page)
  return {gold,gems}
 }
 const snapshot=()=>{read();return JSON.stringify(data)}
 // A device with untouched progress adopts the account's cloud copy on sign-in.
 const fresh=()=>{read();return data.played===0&&!data.bought.gold&&!data.bought.gems&&data.gold===defaults.gold&&data.gems===defaults.gems}
 function restore(text){
  const next=JSON.parse(text)
  if(!next||typeof next!=='object'||Array.isArray(next))throw Error('Cloud profile is not an object')
  data={...JSON.parse(JSON.stringify(defaults)),...next};save();read();I18n.use(data.locale)
  if(document.body.classList.contains('club'))show(page)
 }
 function act(k){
 // Another tab may have changed the profile since this page rendered; mutate the fresh copy.
 read()
 if(k==='renamePlayer'){
  pop('<h2>Display name</h2><p>Shown on your profile and lobby on this device.</p><form id="nameEdit"><input maxlength="16" aria-label="Display name" required><button class="primary">Save</button></form>'+btn('dismiss','Cancel','secondary'))
  const form=$('nameEdit'),input=form.querySelector('input')
  input.value=data.playerName||'Player';input.select()
  form.onsubmit=e=>{e.preventDefault();read();data.playerName=input.value.trim()||'Player';save();closePop();show('stats')}
  return
 }
 if(/^(gallery|openDeck)[0-7][0-4][01]$/.test(k))return fullDeck(+k.at(-3),+k.at(-2),+k.at(-1))
 if(shopAct(k))return
 if(studioAct(k)||interact(k)||arcadeAction(k))return
 if(k==='openControls'){closePop();return show('controls')}
 if(/^watch\d+$/.test(k)){
  try{
   const m=data.matches[+k.slice(5)],a=JSON.parse(localStorage.getItem('ono-replay-'+m.id))
   const check=Audit.create().inspect(a.view,a.record)
   if(check.failed||!check.checked||check.root!==m.id)throw Error()
   openArchive(a);return
  }catch{return note('Replay unavailable or inconsistent.')}
 }
 if(k==='proof')return practice({proof:true})
 if(k.startsWith('learn')){
  const i=+k.slice(5),r=['Skip','Reverse','+2','Wild','+4','Swap','Shuffle','Custom'][i]
  return pop(`<h2>${wildTitles[r]||r}</h2>`+`<div class="replayCard">${art([0,2,1][i]??4,r)}</div><p>${r==='+2'?'The next player draws two and skips their turn.':r==='Custom'?'All three house cards use your chosen effect. Current effect · '+esc(data.custom):actions[r]}</p>${i>=3?'<p>Choose a color to continue. Your last card wins before hands can be traded or shuffled.</p>':''}`+btn('try'+i,'Try this card','primary')+btn('dismiss','Back','plain'))
 }
 if(/^try[0-7]$/.test(k)){
  const r=['Skip','Reverse','+2','Wild','+4','Swap','Shuffle','Custom'][+k.slice(3)]
  const opts={custom:data.custom,lesson:r}
  for(let n=0;n<2500;n++){
   const seed='lesson-'+r+'-'+n,g=Audit.island.start([{}, {}, {}, {}],seed,opts)
   if(g.players[0].hand.some(x=>x.r===r&&Game.valid(g,x)))return practice(opts,seed)
  }
  return info('Practice','Try a different card.')
 }
 if(k.startsWith('house')){data.custom=['Skip','Reverse','+2'][+k.slice(5)];save();return show(page)}
 if(k.startsWith('sky')){const i=+k.slice(3);if(!ownsItem('scene',i))return unlockItem('scene',i,worlds[i]);chooseScene(i);save();return show(page)}
 if(k==='dealToday')return practice({daily:date(),custom:'Skip'},'daily-'+date())
 if(k==='shareDay')return shareText('ONO Daily Deal · '+data.daily.day+' · '+data.daily.result+' in '+data.daily.turns+' turns. Can you beat my hand?')
 if(k.startsWith('task')){
  read();const i=+k.slice(4),[,v,max,gold]=missionList()[i]
  if(v>=max&&!data.tasks.claimed.includes(i)){data.tasks.claimed.push(i);earn(gold,0,'Mission');AudioFX.cue('won')}
  return show(page)
 }
 if(k.startsWith('badge')&&k!=='badges'){
  const i=+k.slice(5),[,t,v,goal]=badgeList()[i]
  return pop('<h2>'+t+'</h2><p>'+['Win a round','Complete 10 rounds','Win 10 rounds','Own 3 decks','Play 10 wild cards','Complete 5 different daily deals','Win without a voluntary draw','Play with 5 different opponents'][i]+' · '+Math.min(v,goal)+' / '+goal+'</p>')
 }
 if(/^(skin|unlock)[0-7]$/.test(k)){
  read();const i=Number(k.at(-1)),[name,cost]=deckStyles[i]
  if(k.startsWith('skin'))return inspectDeck(i)
  if(!data.skins.includes(i)){
   if(data.gold<cost)return inspectDeck(i)
   data.skins.push(i);earn(-cost,0,name)
  }
  closePop();data.skin=i;save();show(page);return page==='style'?undefined:note(name+' equipped')
 }
 if(k.startsWith('channel')){channel=+k.slice(7);return show(page)}
 if(k.startsWith('remove')){data.contacts.splice(+k.slice(6),1);save();return show(page)}
 if(k.startsWith('notify')){const i=+k.slice(6);data.alerts[i]=!data.alerts[i];save();return show(page)}
 if(k==='previewInvite')return pop('<h2>Invitation preview</h2><p>A friend wants to play Classic · 2 open seats</p>'+btn('demoJoin','Try with bots','primary')+btn('dismiss','Later','secondary'))
 if(k==='demoJoin')return practice()
 if(k.startsWith('invite'))return pop('<h2>Invite '+esc(data.contacts[+k.slice(6)])+'</h2><p>Create a room and share the six-character code with this player. No invitation has been sent.</p>'+(mode==='offline'?'<p>Open the hosted game to create rooms.</p>':btn('toRooms','Go to rooms','primary'))+btn('dismiss','Close','secondary'))
 if(k==='toRooms'){closePop();return show('friends')}


 if(k==='dismiss'){closePop();return}
 if(k==='gift'){gift();return}
 if(k==='claim'){
  // Only a strictly later local day can claim, so rolling the clock back never re-opens a gift.
  read();if(giftReady()){
   data.streak=dayNumber(date())-dayNumber(data.day)===1?data.streak+1:1;data.day=date()
   const amount=50+Math.min(7,data.streak)*10
   earn(amount,0,'Daily gift');AudioFX.cue('won')
  }
  closePop();show(page);note('Daily gift collected');return
 }
 if(k==='redeem'){read();if(readyPass()){data.pass++;earn(100,5,'Free pass');AudioFX.cue('won')}show(page);return}
 if(k==='settings'){soundPage=false;show('controls');return}
 if(k==='sound'){soundToggle();if(page==='controls')show(page);else settings();return}
 if(k==='privacy'){privacy();return}
 if(k==='help'){rules();return}
 if(k==='team'||k==='single'){team=k==='team';show(page);return}
 if(k.startsWith('tier')){tier=Number(k.slice(4));show(page);document.querySelector('.picked').scrollIntoView({inline:'center',block:'nearest'});return}
 if(k==='quick'||k==='bot'){
  const [mult,min]=tiers()[tier];read();if(data.gold<min)return show(page)
  active={variant:page,team,mult,stake:mult>1?mult:undefined,standard:k==='bot'&&page==='classic'}
  if(k==='bot')practice(active);else connect('quick')
  return
 }
 if(k==='practice'){practice();return}
 if(k==='create'){active={team,variant:$('roomVariant').value};connect('create');return}
 if(k==='cup'){practice({variant:'contest'});return}
 if(k.startsWith('info-'))return explain(k.slice(5))
 if(k.startsWith('start-')){
  const id=k.slice(6)
  if(id==='draft')return draft()
  practice({variant:id==='side'?'classic':id,team:id==='side',mult:id==='duel'?4:1});return
 }
 if(k.startsWith('pick')){practice({variant:'draft'},offers[Number(k.slice(4))]);return}
 if(/^(face|chooseFace)(?:-1|[0-9]|1[0-9]|2[0-7])$/.test(k)){
  read();const i=Number(k.replace(/^(face|chooseFace)/,''))
  if(k.startsWith('face')){
   const owned=i<0||data.owned.includes(i),amount=price(i),unit=usesGems(i)?' gems':' coins',balance=usesGems(i)?data.gems:data.gold
   return pop('<h2>'+avatarNames[i+1]+'</h2><div class="bigFace">'+frame(data.frame,i<0?img(13):faces[i])+'</div><p>'+(owned?'Your '+frameNames[data.frame].toLowerCase()+' frame':balance<amount?'Earn '+(amount-balance)+unit+' to unlock.':amount+unit+' · '+(balance-amount)+unit+' left after purchase')+'</p>'+(owned||balance>=amount?btn('chooseFace'+i,owned?'Use avatar':'Unlock & use','primary'):'')+(owned||usesGems(i)?'':btn('gemFace'+i,'Unlock with '+Catalog.gemsFor(amount)+' diamonds','secondary'))+(!owned&&balance<amount?btn(usesGems(i)?'shopGems':'shopCoins',usesGems(i)?'Get diamonds':'Get coins','plain'):'')+btn('dismiss','Cancel','secondary'))
  }
  closePop()
  if(i>=0&&!data.owned.includes(i)){
   if((usesGems(i)?data.gems:data.gold)<price(i))return note('Collect more rewards to unlock this avatar.')
   data.owned.push(i);earn(usesGems(i)?0:-price(i),usesGems(i)?-price(i):0,'Avatar')
  }
  data.avatar=i;save();show(page);return
 }
 show(k)
 }
 document.addEventListener('click',e=>{const el=e.target.closest('[data-go]');if(el)act(el.dataset.go)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&page!=='home'&&document.body.classList.contains('club'))show(backPage())})
 document.addEventListener('DOMContentLoaded',()=>modal.addEventListener('close',()=>{if(!modal.open)modal.classList.remove('giftBox')}))
 const won=g=>!active.watch&&g.winner>=0&&(g.winner===g.me||g.team&&g.winner%2===g.me%2)
 function reward(g,id,a){
  payout=null
  if(active.watch){result='Spectator · No rewards';return}
  if(active.lesson){result='Card lesson · Practice only';return}
  read();data.metrics.ends++;save();if(data.paid.includes(id)||active.daily&&data.daily?.day===active.daily){result='Practice repeat · No extra rewards';return}
  data.paid.push(id);data.paid=data.paid.slice(-80)
  const win=won(g)
  const turns=a.steps.filter(s=>s.i===g.me&&s.index>=-1).length,wild=a.steps.filter(s=>s.i===g.me&&s.x?.c===4).length
  const entry={day:date(),title:active.daily?'Daily deal':title(g),result:g.winner===-1?'Draw':win?'Win':'Loss',turns}
  remember(g,id,a);entry.id=id;advanceScore(g,a,entry,win);data.matches=[entry,...data.matches].slice(0,12)
  data.tasks.rounds++;data.tasks.wild+=wild;data.wilds+=wild
  if(active.daily){data.daily={...entry,day:active.daily};data.days++;if(active.daily===date())data.tasks.daily=1}
  data.played++;if(win)data.wins++
  const trophies=win?20:5;data.cups+=trophies
  let coins=win?25*(active.mult||1):5,gems=0,detail=''
  if(g.variant==='contest'){
   data.stage=win?data.stage+1:0
   if(data.stage>=3){coins+=300;gems=5;data.stage=0;detail='Cup won! +5 gems · '}
   else detail=win?'Round '+data.stage+' cleared · ':'Run ended · '
  }
  if(active.event==='Ranked practice')detail='Rating '+data.rating+' · '
  if(active.event==='Knockout')detail=win?(active.seats===2?'Champion! ':'Advanced · '):'Eliminated · '
  const fee=(a.options?.stake||0)*10
  if(fee){
   coins=g.winner<0?fee:win?fee*(g.team?2:4):0
   detail=(g.winner<0?'Entry returned':win?'Prize':'Entry')+' · −'+fee+' coins · '
  }
  if(fee||win)payout={before:data.gold,coins,fee}
  earn(coins,gems,title(g));result=detail+'+'+coins+' coins · +'+trophies+' trophies'
 }
 // A Pi sign-in replaces the editable display name with the verified Pi username.
 function signedIn(name){read();data.playerName=name;save();if(page==='home'&&document.body.classList.contains('clubHome'))show()}
 return {canEnter,charge,showPot,quote,stickerOwned:i=>ownsItem('sticker',i),setStore,syncBought,receipt,snapshot,fresh,restore,onSave:fn=>{afterSave=fn},signedIn,setLocale,chatFace:avatar,gear:()=>img(4),playerLabel:()=>data.playerName||"You",seatFace:opponentFace,portrait:()=>frame(data.frame),sticker,stickerIndex:()=>data.sticker,effect:i=>data[effectKeys[i]],invitePeer:(id,r)=>send('queue',{code:r.code,label:'Private table',until:Date.now()+60000},id),isOpt,quickWords,tableSend,connected:()=>!!bus,localMode,extra:()=>active,began,wait,privateRoom,shareText,shareDaily:()=>act('shareDay'),daily:()=>active.daily,lesson:()=>active.lesson,skin:()=>data.skin,custom:()=>data.custom,sky:()=>data.sky,selectedPair,home:()=>show(),settings,seed,rule,title,won,begin:o=>{active=o;result=''},options:()=>Game.config(active),accept:o=>{active={mult:o.stake||1,...o};result=''},reward,report:()=>'<p class="report">'+result+'</p><p>Free pass · '+(readyPass()?'Reward ready in the lobby':(data.played%5)+' / 5 rounds')+'</p>',nextLabel:()=>active.stake?'Play again · '+10*active.stake+' coins':active.event==='Knockout'&&active.advance&&active.seats>2?'Next round':active.lesson?'Retry card':active.variant==='contest'&&data.stage?'Next round':'Play again',again}
})()
