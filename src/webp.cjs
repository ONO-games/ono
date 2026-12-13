// Encodes the PNG artwork in src/art into the WebP files the client loads. The PNGs stay
// the editable sources; WebP keeps a phone's first load small (about 2 MB per PNG versus
// 0.2-0.5 MB per WebP at these settings).
const fs=require('fs'),path=require('path'),sharp=require('sharp')
const root=path.resolve(__dirname,'..')
// Higher quality for the sprite sheets: their buttons and icons have hard edges and alpha.
const jobs=[['src/art/atlas.png','public/atlas.webp',90],['src/art/table-art.png','public/table-art.webp',90]]
const {pairs}=JSON.parse(fs.readFileSync(path.join(root,'public/backgrounds/manifest.json'),'utf8'))
for(const pair of pairs)for(const variant of ['portrait','landscape']){
 const out=pair[variant]
 if(!out.endsWith('.webp'))throw Error('Manifest paths must name .webp files: '+out)
 jobs.push(['src/art/backgrounds/'+out.replace(/\.webp$/,'.png'),'public/backgrounds/'+out,85])
}
async function encode(){
 for(const [src,dest,quality] of jobs){
  const from=path.join(root,src),to=path.join(root,dest)
  fs.mkdirSync(path.dirname(to),{recursive:true})
  await sharp(from).webp({quality,effort:6,smartSubsample:true}).toFile(to)
  console.log(dest,(fs.statSync(from).size/1024|0)+' KB ->',(fs.statSync(to).size/1024|0)+' KB')
 }
}
encode().catch(err=>{console.error(err);process.exitCode=1})
