module.exports=function terrain(n,T,mesh,ball,disk){
 const [sea,foam,beach,rim,turf,field]=[
 [],
 [0x0789ac,0x52eee4,0xffdb91,0x119879,0x35c69d,0x60deaf],
 [0x162451,0x4663ac,0x7699db,0x1b4777,0x33518f,0x455f9d],
 [0x48abcd,0x9de8ef,0xffc7a6,0x449372,0x87be85,0xb0d792],
 [0x529dd3,0xbcfaff,0xe3f6ff,0x77addb,0xb1ddf8,0xd6f3ff],
 [0x100e39,0x443998,0x9655be,0x512880,0x6743b5,0x8061cb],
 [0xb34b59,0xff9662,0xffcf78,0xc96b36,0xe89145,0xf5b35b],
 [0x0d579b,0x30cee1,0x8ddfee,0x1b8099,0x2da6af,0x45c0ce]
 ][n]
 ;[[-1.23,48,.1,sea],[-1.16,9.3,.07,foam],[-1.1,8.75,.06,sea],[-1.05,8.55,.06,foam],[-.97,8,.14,beach,8.33],[-.79,7.45,.28,rim,7.95],[-.48,7.17,.58,rim,7.32],[-.16,6.89,.35,turf,7.28],[.02,6.4,.065,turf,6.96],[.056,5.52,.025,field,5.65]].forEach(args=>disk(...args))
 return (x,z,s)=>{
  function orb(a,b,c,r,color,h=1,d=1){return ball(x+a*s,b*s,z+c*s,r*s,color,h,d)}
  function stem(color){mesh(new T.CylinderGeometry(.11*s,.16*s,1.4*s,7),color,x,.7*s,z)}
  if(n===1){
   stem(0xb16c39)
   for(let j=0;j<7;j++){const a=j*Math.PI*2/7;orb(.46*Math.cos(a),1.38,.46*Math.sin(a),.68,j%2?0x4ab944:0x96dc3d,.22,.38).rotation.y=-a}
   orb(0,1.58,0,.24,0xffb637)
  }else if(n===3){
   stem(0x834050)
   orb(0,1.49,0,.7,0xff99bb);orb(-.5,1.19,0,.48,0xf66799);orb(.45,1.33,.2,.53,0xffccda)
  }else if(n===6||n===7){
   const color=n===6?0x239865:x>0?0xff6464:0xff9659
   orb(0,.82,0,.24,color,3.8)
   for(let a of [-1,1]){orb(.23*a,.71+.14*a,0,.32,color,.56,.52);orb(.42*a,.94+.14*a,0,.16,color,2)}
   orb(0,1.73,0,.13,n===6?0xe93067:0xffda74)
  }else if(n===5){
   for(let j=-1;j<=1;j++)orb(.4*j,.68,0,.38,j===0?0x62dafa:0xec8ffa,j===0?2.8:1.75,1).rotation.z=-j*.38
  }else{
   stem(0x453769)
   for(let i=0;i<3;i++)mesh(new T.ConeGeometry((.65-i*.09)*s,1.07*s,8),[0x1e486b,0x487cac,n===4?0xf9ffff:0x84a8ea][i],x,(.94+i*.39)*s,z)
   if(n===2)orb(.28,1,.29,.12,0xffdf6c)
  }
 }
}
