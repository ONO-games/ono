const fs=require('fs'),path=require('path')
const file='public/lobby.css',mark='/* Rendered island backgrounds */'
let css=fs.readFileSync(file,'utf8')
const url=name=>'url(data:image/webp;base64,'+fs.readFileSync(path.join(process.argv[2],name+'.webp')).toString('base64')+')'
for(let n=1;n<8;n++){
 const key='body.playing.sky'+n+',.skies i.scene'+n+'{background-image:'
 const i=css.indexOf(key)
 if(i<0)throw Error('Missing scene '+n)
 css=css.slice(0,i)+key+url('terrain'+n)+css.slice(css.indexOf('}',i))
}
const start='/* Tall island renders */',end='/* End tall renders */'
const tall=start+'\n@media(orientation:portrait){\n'+Array.from({length:8},(_,n)=>'body.playing.sky'+n+'{background-image:'+url('tall'+n)+'}').join('\n')+'\n}\n'+end
css=css.includes(start)?css.slice(0,css.indexOf(start))+tall+css.slice(css.indexOf(end)+end.length):css+'\n'+tall+'\n'
fs.writeFileSync(file,css)
