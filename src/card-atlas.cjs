// The lobby, table and offline page share the same two texture sheets.
const fs=require('fs'),sharp=require('sharp')
const faceRects=[
 [12,12,144,206],[161,12,140,206],[306,12,140,206],[452,12,142,206],
 [12,224,144,202],[161,224,140,202],[306,224,140,202],[452,224,142,202],
 [12,432,144,195],[161,432,140,195],[306,432,140,195],[452,432,142,195],
 [12,636,144,201],[161,636,140,201],[306,636,140,201],[452,636,142,201]]

const themeRects=Array.from({length:12},(_,i)=>[[30,230,429,627][i%4],[10,296,566][i>>2],192,[280,263,271][i>>2]])
async function pack(){
 const fields=await require('./corner-mask.cjs')([...faceRects.slice(0,15),...themeRects.slice(0,3)])

 // Keep inline asset URLs below browser limits in the standalone game.
 await sharp('src/art/atlas.png').webp({quality:95}).toFile('src/art/ui.webp')
 const page='public/index.html'
 const images=await Promise.all(['faces','themes'].map(async name=>{
  const bytes=await sharp('src/art/'+name+'.png').webp({quality:95,smartSubsample:true}).toBuffer()
  return `<image id="sheet-${name}" width="${name==='faces'?607.14:850}" height="850" preserveAspectRatio="none" href="data:image/webp;base64,${bytes.toString('base64')}"/>`
 }))
 const html=fs.readFileSync(page,'utf8').replace(/<!--sprites-->[\s\S]*?<!--end-sprites-->/,'')
 fs.writeFileSync(page,html.replace('<body>','<body><!--sprites--><script>const cardRects='+JSON.stringify([...faceRects,...themeRects])+'</script><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+images.join('')+fields+'</defs></svg><!--end-sprites-->'))
}
pack().catch(err=>{console.error(err);process.exitCode=1})
