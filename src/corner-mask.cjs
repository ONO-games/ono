// Find only the connected field outside the diagonal oval. The two indices
// and the printed outline are barriers, including on asymmetrical Wild cards.
const sharp=require('sharp')
const W=240,H=336
async function masks(tiles){
 const sheets=await Promise.all(['faces','themes'].map(name=>sharp('src/art/'+name+'.png').removeAlpha().raw().toBuffer({resolveWithObject:true})))
 const result=[]
 for(const [index,[x,y,w,h]] of tiles.entries()){
  const {data,info}=sheets[index<15?0:1]
  const mask=Buffer.alloc(W*H),field=new Uint8Array(W*H)
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const a=(x+(i+.5)*w/W)*info.height/850,b=(y+(j+.5)*h/H)*info.height/850
   const p=(Math.floor(b)*info.width+Math.floor(a))*3
   const r=data[p],g=data[p+1],blue=data[p+2]
   const ink=index<13?(r-Math.max(g,blue))/215:1-Math.max(r,g,blue)/220
   field[j*W+i]=Math.min(255,Math.max(0,ink*255))
  }
  for(const reverse of [false,true]){
   const start=18*W+18
   const pending=[reverse?W*H-1-start:start]
   while(pending.length){
    const pos=pending.pop()
    if(mask[pos]||field[pos]<120)continue
    const k=reverse?W*H-1-pos:pos
    const u=k%W/2,v=Math.floor(k/W)/2
    if(u<4||v<4||u+v>127||v>115||u>109)continue
    // Feather to solid suit ink near the index and the ends of the oval.
    const distance=Math.hypot(u-21,v-22)
    const weight=Math.max(.025,Math.min(.84,(distance-15)/26,(127-u-v)/20))
    mask[pos]=Math.round(field[pos]*weight)
    pending.push(pos-1,pos+1,pos-W,pos+W)
   }
  }
  const bytes=await sharp(mask,{raw:{width:W,height:H,channels:1}}).blur(.85).toColourspace('b-w').png().toBuffer()
  result.push(`<mask id="field${index}" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="168" style="mask-type:luminance"><image width="120" height="168" href="data:image/png;base64,${bytes.toString('base64')}"/></mask>`)
 }
 return result.join('')
}
module.exports=masks
