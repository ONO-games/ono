import terrain from './biome.cjs'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
let renderer,camera,world,water,clouds,lamp,sun
let viewX=0,viewY=0,aimX=0,aimY=0,focus=0,target=0,paused=false,quiet=false,task
function make(n=0){
 const scene=world=new T.Scene()
 sun=new T.DirectionalLight(0xfff2db,2.05)
 sun.position.set(-6,14,6);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.5,far:42})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.015;sun.shadow.bias=-.00015
 scene.add(sun,new T.HemisphereLight(0xf8ffff,0x91c0ff,1.68))
 const cache={}
 function mesh(shape,col,x,y,z,cast=true){
 const mat=cache[col]??=new T.MeshStandardMaterial({color:col,roughness:1,flatShading:true})
 const m=new T.Mesh(shape,mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m
 }
 function ball(x,y,z,r,c,h=1,d=1,detail=1){let m=mesh(new T.IcosahedronGeometry(r,detail),c,x,y,z);m.scale.set(1,h,d);return m}
 function disk(y,r,h,c,base=r){let m=mesh(new T.CylinderGeometry(r,base,h,96),c,0,y,0);m.scale.z=.88;return m}
 let tree
 if(n)tree=terrain(n,T,mesh,ball,disk)
 else{
 disk(-1.23,48,.1,0x22b6de)
 disk(-1.16,9.3,.07,0x24d6ee)
 disk(-1.1,8.75,.06,0x83f6ef)
 disk(-1.05,8.55,.06,0x44e5de)
 disk(-.97,8,.14,0xffe696,8.33)
 disk(-.79,7.45,.28,0xeab56a,7.95)
 disk(-.48,7.17,.58,0x629644,7.32)
 disk(-.16,6.89,.35,0x63bd3a,7.28)
 disk(.02,6.4,.065,0x92ce31,6.96)
 disk(.056,5.52,.025,0xb9df35,5.65)
 tree=function(x,z,s){
 mesh(new T.CylinderGeometry(.09*s,.16*s,.8*s,7),0x995337,x,.4*s,z)
 for(let i=0;i<3;i++)mesh(new T.ConeGeometry((.61-i*.095)*s,1.04*s,8),[0x098856,0x15ae57,0x66cf43][i],x,(.94+i*.39)*s,z)
 }
 }
 let seed=24;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<45;i++){
 const a=i/45*Math.PI*2,x=6.45*Math.cos(a),z=5.65*Math.sin(a)
 if(i===30||i===31||i===32||i===33)continue
 if(i%4===0||i%7===0)tree(x,z,.61+rand()*.67)
 else if(i%3===0){ball(x,.22,z,.56,0x1fa258,.8);ball(x+.35,.18,z+.18,.37,0x4bc74b,.77)}
 else ball(x,.02,z,.24+rand()*.3,0xe8dfb5,.6,.91,0)
 }
 for(let i=0;i<60;i++){
 let a=rand()*Math.PI*2, r=5+rand()*1.17
 let x=r*Math.cos(a),z=r*.88*Math.sin(a)
 for(let j=0;j<3;j++)mesh(new T.ConeGeometry(.047,.19,4),0x78ae2f,x+.08*j,.115,z).rotation.z=.35*(1-j)
 if(i%3===0)ball(x,.23,z,.087,i%2?0xfffef6:0xffaf31)
 }
 if(n)require('./landmarks.cjs')(n,T,mesh,ball,tree)
 else{
 for(let j=0;j<4;j++)mesh(new T.CylinderGeometry(.36-.047*j,.415-.047*j,.47,12),j%2?0xffffe8:0xe83642,-2.54,.24+.47*j,-5.08)
 mesh(new T.CylinderGeometry(.38,.38,.12,12),0x193659,-2.54,1.92,-5.08)
 lamp=mesh(new T.CylinderGeometry(.26,.26,.44,10),0xffd550,-2.54,2.16,-5.08)
 mesh(new T.ConeGeometry(.45,.41,12),0xd62f45,-2.54,2.57,-5.08)
 }
 for(let i=0;i<147;i++){
 const a=rand()*Math.PI*2,r=8.4+rand()*8
 const x=r*Math.cos(a),z=r*.92*Math.sin(a)
 ball(x,-1.17,z,.11+rand()*.38,0x91f5fc,.07,.21,0)
 if(i%15===0)ball(x,-1.16,z,.43+rand()*.6,0x5d97a3,.76,1,0)
 }
 for(let [x,z] of [[-9,2],[8,-4],[10,4],[-5,-7],[4,-8],[-11,-5]]){
 for(let i=0;i<4;i++)ball(x+i*.7,.62,z,.62+Math.sin(i)*.32,0xffffff,.82,1,2)
 }

 // Bake the static transforms once. The renderer submits one batch per material.
 const groups=new Map()
 for(const m of [...scene.children]){
  if(!m.isMesh||m===lamp)continue
  m.updateMatrix()
  const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry
  geo.applyMatrix4(m.matrix)
  if(!groups.has(m.material))groups.set(m.material,[])
  groups.get(m.material).push(geo)
  scene.remove(m)
 }
 for(const [material,list] of groups){
  const mesh=new T.Mesh(mergeGeometries(list),material)
  mesh.receiveShadow=true;mesh.castShadow=true;scene.add(mesh)
  if(material===cache[0x91f5fc]){water=mesh;water.castShadow=false}
  if(material===cache[0xffffff])clouds=mesh
 }
 if(lamp)lamp.material.emissive.set(0xff9500)
}
function size({w,h,dpr,coarse}){
 const ratio=w/h
 world.scale.x=ratio<1?Math.min(1,ratio*1.06):1
 const half=Math.min(6.8,12.08/Math.max(1,ratio))
 const width=half*ratio
 Object.assign(camera,{left:-width,right:width,top:half,bottom:-half})
 camera.updateProjectionMatrix()
 // Phones (coarse pointer) render the backdrop at a lower density: it sits behind the
 // table and the saved fill rate goes to the card animations.
 const scale=Math.min(dpr,coarse?1.25:1.7,Math.sqrt(1600000/(w*h)))
 renderer.setSize(Math.ceil(w*scale),Math.ceil(h*scale),false)
}
function paint(){
 clearTimeout(task)
 if(paused)return
 const t=performance.now()*.001
 viewX+=(aimX-viewX)*.14;viewY+=(aimY-viewY)*.14;focus+=(target-focus)*.16
 camera.position.set(viewX*.51+focus*.30,14+viewY*.3,9)
 camera.lookAt(0,.04,0)
 camera.zoom=1.01+Math.abs(focus)*.008;camera.updateProjectionMatrix()
 water.position.x=.19*Math.sin(t*1.3)
 water.scale.z=1+.008*Math.sin(t*.89)
 clouds.position.x=.52*Math.sin(t*.29);clouds.position.y=.105*Math.cos(t*.72)
 if(lamp)lamp.material.emissiveIntensity=.5+.48*Math.cos(t*2)
 renderer.render(world,camera)
 const moving=Math.abs(aimX-viewX)+Math.abs(target-focus)>.06
 // During a match the island is a backdrop: draw while the camera eases to the active
 // seat, then hold the last frame instead of animating water and clouds at 12 fps.
 if(quiet&&!moving){task=0;return}
 task=setTimeout(paint,moving?35:82)
}
self.onmessage=({data})=>{
 if(data.canvas){
  const gl=data.canvas.getContext('webgl2',{antialias:true,alpha:false})
  if(!gl){self.postMessage('fallback');return}
  data.canvas.addEventListener('webglcontextlost',()=>self.postMessage('fallback'))
  renderer=new T.WebGLRenderer({canvas:data.canvas,context:gl,antialias:true})
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  make(data.theme)
  camera=new T.OrthographicCamera(-10,10,6,-6,.1,100)
  size(data);paint();self.postMessage('ready')
 }else if(data.w){size(data);paint()}
 else if('paused' in data){paused=data.paused;paint()}
 else if('quiet' in data){quiet=data.quiet;paint()}
 else if('focus' in data){target=data.focus;if(quiet&&!task)paint()}
 else{aimX=data.x;aimY=data.y;if(quiet&&!task)paint()}
}
