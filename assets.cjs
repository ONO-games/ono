const es=require('esbuild'),fs=require('fs'),path=require('path')
const plugins=[{name:'local',setup(b){
 b.onResolve({filter:/.*/},a=>({namespace:'files',path:a.kind==='entry-point'?a.path:a.path.startsWith('.')?path.resolve(path.dirname(a.importer),a.path):require.resolve(a.path)}))
 b.onLoad({filter:/.*/,namespace:'files'},a=>({contents:fs.readFileSync(a.path,'utf8')}))
}}]
async function build(){
 const result=await es.build({entryPoints:[path.resolve('src/crypto.js')],write:false,plugins,bundle:true,minify:true,globalName:'Proof',format:'iife',tsconfigRaw:'{}'})
 fs.writeFileSync('public/crypto.js',result.outputFiles[0].text+'\nif(typeof module!=="undefined")module.exports=Proof\n')
 const scene=await es.build({entryPoints:[path.resolve('src/scene.js')],write:false,plugins,bundle:true,minify:true,format:'iife',tsconfigRaw:'{}'})
 fs.writeFileSync('public/scene.js',scene.outputFiles[0].text)
 require('./src/render.cjs')
}
build()
