// One stable ID identifies the scene. The browser selects its source without
// rebuilding the table, changing the selection or reacting to game breakpoints.
const Scenery=(()=>{
 const urls=new Map()
 function url(path){
  if(typeof sceneBytes==='undefined')return 'backgrounds/'+path
  if(!urls.has(path)){
   const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(sceneBytes[path]):Uint8Array.from(atob(sceneBytes[path]),c=>c.charCodeAt(0))
   urls.set(path,URL.createObjectURL(new Blob([bytes],{type:'image/webp'})))
  }
  return urls.get(path)
 }
 function picture(pair){
  const [pw,ph]=pair.portrait_dimensions,[lw,lh]=pair.landscape_dimensions
  return `<picture class="scenePicture" data-scene="${pair.id}" aria-hidden="true">
   <source media="(orientation: portrait)" srcset="${url(pair.portrait)}" width="${pw}" height="${ph}">
   <img alt="" draggable="false" src="${url(pair.landscape)}" width="${lw}" height="${lh}">
  </picture>`
 }
 return {picture}
})()
const World=(()=>{
 let theme=0,worker,canvas,deadline,resize,src,last=0,quiet=false
 const minimal=matchMedia('(prefers-reduced-motion: reduce)')
 function end(){
  worker?.terminate();worker=null;canvas?.remove()
  clearTimeout(deadline);clearTimeout(resize)
  if(src)URL.revokeObjectURL(src)
  src=null
 }
 const coarse=matchMedia('(pointer: coarse)')
 function viewport(){return {w:Math.max(innerWidth,1),h:Math.max(innerHeight,1),dpr:devicePixelRatio,coarse:coarse.matches}}
 function start(){
  if(theme===null||document.documentElement.classList.contains('still')||minimal.matches||worker||!window.Worker||!HTMLCanvasElement.prototype.transferControlToOffscreen)return
  try{
   canvas=document.createElement('canvas');canvas.id='island';canvas.setAttribute('aria-hidden','true')
   const out=canvas.transferControlToOffscreen()
   const code=document.getElementById('terrain')
   if(code)src=URL.createObjectURL(new Blob([code.textContent],{type:'text/javascript'}))
   worker=new Worker(src||'scene.js')
   deadline=setTimeout(end,6500)
   worker.onerror=end
   worker.onmessage=e=>{
    if(e.data!=='ready'){end();return}
    clearTimeout(deadline);document.body.prepend(canvas)
    worker.postMessage({paused:document.hidden});worker.postMessage({quiet})
    canvas.animate([{opacity:0},{opacity:1}],{duration:380})
   }
   worker.postMessage({...viewport(),theme,canvas:out},[out])
  }catch{end()}
 }
 addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(()=>worker?.postMessage(viewport()),130)})
 addEventListener('pointermove',e=>{
  if(!worker||performance.now()-last<45)return
  last=performance.now()
  worker.postMessage({x:2*e.clientX/innerWidth-1,y:2*e.clientY/innerHeight-1})
 },{passive:true})
 document.addEventListener('visibilitychange',()=>worker?.postMessage({paused:document.hidden}))
 minimal.addEventListener?.('change',()=>minimal.matches?end():start())
 setTimeout(start,200)
 return {theme:n=>{if(n!==theme){theme=n;end();start()}},effects:()=>document.documentElement.classList.contains('still')?end():start(),seat:f=>worker?.postMessage({focus:f}),quiet:q=>{
  if(!q&&theme===null){theme=0;start()}
  if(q!==quiet){quiet=q;worker?.postMessage({quiet:q})}
 }}
})()
