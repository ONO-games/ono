// Each landmark is shared by the WebGL and still renderers.
module.exports=function landmark(n,T,mesh,ball,tree){
 const box=(x,y,z,w,h,d,c)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z)
 const cone=(x,y,z,r,h,c,s=8)=>mesh(new T.ConeGeometry(r,h,s),c,x,y,z)
 const gold=0xffc44d,red=0xe84332,ivory=0xfff5d9
 if(n===1){
  for(let i=0;i<6;i++)box(-2.6,.13,-5.25-i*.36,1.5,.13,.31,0xc57e3b)
  cone(-2.6,1.34,-5.75,1.1,.83,0xff7951)
  box(-2.6,.64,-5.75,.1,1.35,.1,ivory)
  tree(2.9,-4.9,1.32)
 }else if(n===2||n===5){
  const x=-2.5
  ball(x,1.15,-5.3,1.03,n===2?0xffde87:0xf28350,1,1,2)
  if(n===5)mesh(new T.TorusGeometry(1.51,.13,6,36),gold,x,1.15,-5.3).rotation.x=1.3
  for(let i=0;i<16;i++)ball(Math.sin(i*4.3)*4,1+Math.sin(i),-6+Math.cos(i),.065,ivory)
 }else if(n===3){
  for(const x of [-3.5,-1.5])box(x,1,-5,.23,2,.23,red)
  box(-2.5,1.55,-5,2.9,.2,.2,red)
  box(-2.5,2,-5,3.2,.26,.48,0x392839)
  box(-2.5,1.77,-5,.43,.48,.25,gold)
  tree(2.5,-5,1.2)
 }else if(n===4){
  for(const x of [-2.7,2.8]){
   box(x,.65,-5,1.7,1.25,1.25,0x9e5044)
   cone(x,1.58,-5,1.65,1.26,ivory,4).rotation.y=.785
   box(x,.62,-4.36,.54,.69,.1,gold)
  }
 }else if(n===6){
  for(let i=0;i<3;i++)mesh(new T.CylinderGeometry(1.05-i*.21,1.21-i*.21,.74,7),[0x98412b,0xda6235,0xff9c49][i],-2.6,.37+i*.74,-5)
  tree(2.7,-4.9,1.34)
 }else if(n===7){
  tree(-2.8,-5,1.27)
  for(let i=0;i<7;i++)ball(2.7+Math.sin(i*2)*.57,.25+i*.32,-5,.15+i*.019,0xa6faff)
  for(let i=0;i<5;i++)cone(2.7+Math.cos(i*1.257)*.4,.22,-4.7+Math.sin(i*1.257)*.4,.36,1.15,0xff7252).rotation.z=i*1.257
 }
}
