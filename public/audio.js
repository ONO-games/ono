// Card foley and short, pitched cues. All envelopes are scheduled in audio time.
const AudioFX=(()=>{
 let ac,master,noise,enabled=true,volume=.68
 try{volume=Number(localStorage.getItem('ono-volume')||.68);enabled=localStorage.getItem('ono-sound')!=='off'}catch{}
 const drops=['Classic','Paper snap','Wood tap','Bubble pop','Crystal','Silent','Bass kick','Bamboo','Arcade']
 let drop=0
 try{const n=Number(localStorage.getItem('ono-drop'));if(Number.isInteger(n)&&drops[n])drop=n}catch{}
 function choose(i){
  if(!Number.isInteger(i)||!drops[i])return
  drop=i
  try{localStorage.setItem('ono-drop',i)}catch{}
  unlock()
  cue('land')
 }
 function unlock(){
  if(!enabled)return
  try{
   if(!ac){
    ac=new (window.AudioContext||window.webkitAudioContext)()
    const limit=ac.createDynamicsCompressor()
    limit.threshold.value=-14;limit.ratio.value=4;limit.attack.value=.003;limit.release.value=.13
    master=ac.createGain();master.gain.value=volume;master.connect(limit).connect(ac.destination)
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   }
   if(ac.state==='suspended')ac.resume().catch(()=>{})
  }catch{}
 }
 function set(on,v=volume){
  enabled=on;volume=Math.min(1,Math.max(0,v))
  try{localStorage.setItem('ono-volume',volume);localStorage.setItem('ono-sound',enabled?'on':'off')}catch{}
  unlock()
  if(master)master.gain.setTargetAtTime(enabled?volume:0,ac.currentTime,.009)
 }
 function cue(type,delay=0,pan=0){
  if(!enabled||!master||document.hidden||type==='land'&&drop===5)return
  const t=ac.currentTime+.004+delay
  const bus=ac.createStereoPanner?ac.createStereoPanner():ac.createGain()
  if(bus.pan)bus.pan.value=pan
  bus.connect(master)
  function env(src,start,dur,amp,attack,filter){
   const gain=ac.createGain(),a=gain.gain
   a.setValueAtTime(0,start);a.linearRampToValueAtTime(amp,start+attack)
   a.exponentialRampToValueAtTime(.0001,start+dur)
   if(filter)src.connect(filter).connect(gain);else src.connect(gain)
   gain.connect(bus);if(filter)src.start(start,Math.random()*.38);else src.start(start)
   src.stop(start+dur+.01)
   src.onended=()=>{src.disconnect();gain.disconnect();filter?.disconnect()}
  }
  function pitch(f,end,s,d,v,w='sine'){
   const o=ac.createOscillator();o.type=w;o.frequency.setValueAtTime(f,t+s)
   o.frequency.exponentialRampToValueAtTime(end,t+s+d*.65)
   env(o,t+s,d,v,.004)
  }
  function brush(f,end,s,d,v,q=.75,attack=.006){
   const src=ac.createBufferSource(),bp=ac.createBiquadFilter()
   src.buffer=noise;bp.type='bandpass';bp.Q.value=q
   bp.frequency.setValueAtTime(f,t+s);bp.frequency.exponentialRampToValueAtTime(end,t+s+d*.8)
   env(src,t+s,d,v,attack,bp)
  }
  function bell(f,s,d,v){
   pitch(f*1.002,f,s,d,v)
   pitch(f*2.007,f*2,s,d*.6,v*.25)
   pitch(f*3.98,f*4,s,d*.24,v*.1)
  }
  function melody(notes,gap=.08,v=.135){notes.forEach((f,i)=>bell(f,i*gap,.45,v))}
  if(type==='lock'){brush(1300,230,0,.13,.17);pitch(240,72,.04,.18,.14)}
  if(type==='payout')melody([784,988,1175,1568],.085,.075)
  const det=.93+Math.random()*.14
  if(type==='play'||type==='draw'){
   brush(940*det,5000,0,.21,.22,.75,.043);brush(5200,1200,.07,.14,.135)
   pitch(400*det,115,.008,.085,.065,'triangle')
  }else if(type==='bonk'){
   pitch(560,128,0,.16,.26,'triangle');pitch(285,94,.003,.24,.27)
   brush(2100,580,0,.071,.28);bell(831,.08,.23,.095)
  }else if(type==='lift'){
   brush(2100,5900,0,.061,.18,.72,.002);pitch(430,530,0,.04,.041)
  }else if(type==='message'){
   pitch(578,779,0,.082,.1);bell(990,.044,.13,.075)
  }else if(type==='reaction'){
   pitch(462,723,0,.107,.14);pitch(790,1175,.07,.115,.093)
  }else if(type==='tap'||type==='deal'){
   brush(3700*det,900,0,.082,.23);pitch(360*det,145,0,.063,.135,'triangle')
  }else if(type==='land'){
   if(drop===6){
    pitch(190,49,0,.25,.45);pitch(370,90,0,.105,.19,'triangle');brush(2700,370,0,.067,.33);return
   }
   if(drop===7){
    for(const [f,s] of [[690,0],[443,.061]]){
     brush(2670,570,s,.039,.23);pitch(f,f*.94,s,.153,.22);pitch(f*2.64,f*2.56,s,.069,.064)
    }
    return
   }
   if(drop===8){
    for(const [i,f] of [523,784,1046].entries())pitch(f,f,i*.042,.084,.124,'triangle')
    brush(3000,540,0,.047,.16);return
   }
   if(drop===1){
    brush(6300,1700,0,.078,.46,.65,.001);brush(2400,460,.011,.10,.32,.85,.002)
    pitch(285,107,.003,.069,.13,'triangle');return
   }
   if(drop===2){
    pitch(415*det,314,0,.105,.22);pitch(923,802,.001,.059,.105)
    pitch(183,141,0,.13,.23);brush(1140,340,0,.053,.29,1,.001);return
   }
   if(drop===3){
    pitch(280,910,0,.107,.27);pitch(530,1360,.018,.073,.065)
    brush(3200,1500,0,.054,.14);return
   }
   if(drop===4){
    brush(4600,1300,0,.062,.13);bell(1046.5,0,.35,.127);bell(1568,.035,.28,.083);return
   }
   pitch(176*det,66,0,.16,.33);brush(2600,400,0,.12,.36)
   brush(5500,1900,.019,.065,.13);pitch(380,145,.027,.095,.076,'triangle')
  }else if(type==='sort'){
   for(let i=0;i<6;i++)brush(1400+i*460,920,i*.031,.089,.18)
  }else if(type==='Reverse'){
   brush(600,4500,0,.3,.24,1,.07);brush(4300,720,.135,.33,.22,1,.06)
   pitch(290,840,0,.24,.1);pitch(840,400,.15,.28,.11)
  }else if(type==='Skip'){
   pitch(630,285,0,.13,.16,'triangle');pitch(390,156,.084,.17,.19,'triangle')
  }else if(type==='+2')melody([523.25,784],.13)
  else if(type==='+4')melody([330,440,554,660],.083)
  else if(type==='Wild'||type==='Custom')melody([523,659,784,1046],.065)
  else if(type==='Swap'){bell(659,0,.32,.12);bell(988,.135,.36,.13)}
  else if(type==='Shuffle'){brush(700,5200,0,.39,.34,.85,.09);pitch(175,366,0,.37,.105)}
  else if(type==='cross'){
   brush(730,5600,0,.42,.29,.8,.093);brush(5500,550,.26,.4,.28,.9,.079)
   pitch(390,860,0,.32,.091);pitch(860,390,.26,.34,.095)
  }else if(type==='riffle'){
   for(let i=0;i<15;i++){
    const s=i*.035+i*i*.00058
    brush(2300+i*174,700,s,.067,.23,.8,.001);pitch(240+i*26,132+i*8,s,.053,.085,'triangle')
   }
  }else if(type==='received'){
   pitch(195,67,0,.17,.26);brush(3800,530,0,.095,.27);bell(880,.045,.32,.092);bell(1318,.128,.36,.078)
  }else if(type==='gift'){melody([659,880,1174,1568],.074,.11)}
  else if(type==='sticker'){pitch(277,622,0,.146,.18);pitch(570,415,.117,.12,.16)}
  else if(type==='turn')melody([659.26,987.77],.065,.087)
  else if(type==='ono')melody([783.99,1046.5,1318.51],.072)
  else if(type==='won'){melody([523.25,659.26,783.99,1046.5,1318.51,1567.98],.098);[261.63,392,523.25].forEach(f=>bell(f,.5,1,.105))}
  else if(type==='end')melody([523.25,392,329.63],.13,.11)
  else if(type==='tick')pitch(900,660,0,.095,.09)
 }
 for(const evt of ['pointerdown','keydown'])window.addEventListener(evt,unlock,{capture:true,passive:true})
 document.addEventListener('click',e=>{if(e.target.closest('button:not(.card):not(#sound):not([data-drop])'))cue('tap')},true)
 return {cue,set,choose,drops,get drop(){return drop},get enabled(){return enabled},get volume(){return volume}}
})()
