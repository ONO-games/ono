const terrain=require('./biome.cjs')
const T=require('three'),sharp=require('sharp')
let world
function make(n=0){
 const scene=world=new T.Scene()
 const sun=new T.DirectionalLight(0xfff3d0,2.35)
 sun.position.set(-6,14,6);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.5,far:42})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.015;sun.shadow.bias=-.00015
 scene.add(sun,new T.HemisphereLight(0xf8ffff,0x89b5fb,1.65))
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
 disk(.056,5.52,.025,0xa7d735,5.65)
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
 mesh(new T.CylinderGeometry(.26,.26,.44,10),0xffd550,-2.54,2.16,-5.08)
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
}
const theme=Number(process.argv[2]||0)
make(theme)
const portrait=process.argv[4]==='portrait'
if(portrait)world.scale.x=.53
world.updateMatrixWorld()
const W=portrait?960:theme?1920:3200,H=portrait?1920:theme?1080:1800,scale=H/13.6
const vec=(...args)=>new T.Vector3(...args)
const tris=[]
world.traverse(m=>{
 if(!m.isMesh)return
 const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry
 const pos=g.attributes.position
 const point=i=>vec().fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld)
 for(let i=0;i<pos.count;i+=3){
  const a=point(i),b=point(i+1),c=point(i+2)
  const n=vec().subVectors(b,a).cross(vec().subVectors(c,a)).normalize()
  tris.push({p:[a,b,c],n,c:m.material.color})
 }
})
function buffer(view,main){
 const z=view.normalize(),x=vec(0,1,0).cross(z).normalize(),y=x.clone().cross(z)
 const proj=v=>[v.dot(x)*scale+W/2,v.dot(y)*scale+H/2,v.dot(z)]
 const depth=new Float32Array(W*H).fill(-1000),idx=main?new Int32Array(W*H):null
 tris.forEach((t,i)=>{
 if(t.n.dot(z)<=0)return
 const [[a,b,h],[c,d,j],[e,f,k]]=t.p.map(proj)
 const det=(c-a)*(f-b)-(d-b)*(e-a)
 if(Math.abs(det)<1e-8)return
 const r=Math.min(W-1,Math.max(a,c,e)),s=Math.min(H-1,Math.max(b,d,f))
 for(let v=Math.max(0,Math.ceil(Math.min(b,d,f)));v<=s;v++)
 for(let u=Math.max(0,Math.ceil(Math.min(a,c,e)));u<=r;u++){
  const l=((u-a)*(f-b)-(v-b)*(e-a))/det,m=((v-b)*(c-a)-(u-a)*(d-b))/det
  if(l< -1e-6||m< -1e-6||l+m>1.000001)continue
  const pos=v*W+u,w=h+(j-h)*l+(k-h)*m
  if(w>depth[pos]){depth[pos]=w;if(main)idx[pos]=i}
 }
 })
 return {depth,idx,x,y,z,proj}
}
const l=buffer(vec(-7,12,6),false),v=buffer(vec(0,14,9),true)
const out=Buffer.alloc(W*H*3)
const offsets=[]
for(let k=0;k<18;k++){const a=k*2.39996;offsets.push(Math.round(Math.sin(a)*Math.sqrt(k)*1.25)*W+Math.round(Math.cos(a)*Math.sqrt(k)*1.25))}
const clamp=x=>Math.max(0,Math.min(1,x))
const curve=x=>Math.round(255*Math.pow(clamp(x),.46))
for(let i=0;i<W*H;i++){
 const t=tris[v.idx[i]],u=i%W,h=Math.floor(i/W)
 const p=vec().addScaledVector(v.x,(u-W/2)/scale).addScaledVector(v.y,(h-H/2)/scale).addScaledVector(v.z,v.depth[i])
 const [x,y,z]=l.proj(p)
 const pos=Math.round(x)+Math.round(y)*W
 let shadow=0,occlusion=0
 for(let k=0;k<offsets.length;k++){
  const dz=l.depth[pos+offsets[k]]-z
  if(dz>.065)shadow++
  const ao=v.depth[i+offsets[k]*3]-v.depth[i]
  if(ao>.12&&ao<1.2)occlusion+=Math.min(1,ao*3)
 }
 const radial=Math.hypot(p.x,p.z/.88)
 const fill=.34+.14*t.n.y-.2*occlusion/18
 const sun=Math.max(0,t.n.dot(l.z))*(1-shadow/18)*.83
 const center=clamp(1-radial/6)
 const brightness=1-.09*clamp(radial-5)
 out[i*3]=curve((t.c.r*(fill*.87+sun)+center*.23)*brightness)
 out[i*3+1]=curve((t.c.g*(fill+sun*.97)+center*.056)*brightness)
 out[i*3+2]=curve((t.c.b*(fill*1.34+sun*.86)+.05*shadow/18)*brightness)
}
sharp(out,{raw:{width:W,height:H,channels:3}}).resize(portrait?800:theme?1280:2400).webp({quality:theme?79:92}).toFile(portrait||theme?process.argv[3]:'public/island.webp')
