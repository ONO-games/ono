// Copies public/ into dist/ for Workers static assets and fills in the server mode.
// The Node server does the same substitution at startup (see server.js).
import {cpSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const here=fileURLToPath(new URL('.',import.meta.url))
const mode=process.env.PI_MODE||JSON.parse(readFileSync(here+'wrangler.jsonc','utf8').replace(/^\s*\/\/.*$/gm,'')).vars.PI_MODE
if(!['guest','sandbox','production'].includes(mode))throw Error('PI_MODE must be guest, sandbox or production, got '+mode)
rmSync(here+'dist',{recursive:true,force:true})
cpSync(here+'../public',here+'dist',{recursive:true})
const sdk=mode==='guest'?'':'<script src="https://sdk.minepi.com/pi-sdk.js"></script>'
for(const page of ['index.html','privacy.html']){
 const file=here+'dist/'+page,html=readFileSync(file,'utf8')
 // data-live tells the app this server pushes table updates over a WebSocket.
 const out=html.replace('data-mode="offline"','data-mode="'+mode+'" data-live="1"').replace('<!--SDK-->',sdk)
 if(page==='index.html'&&out===html)throw Error('index.html no longer contains data-mode="offline"')
 writeFileSync(file,out)
}
// Pi Sandbox embeds the app from a minepi.com page and PiNet serves it from a pinet.com
// subdomain, so framing is limited to those origins.
writeFileSync(here+'dist/_headers',`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Content-Security-Policy: frame-ancestors 'self' https://minepi.com https://*.minepi.com https://*.pinet.com; object-src 'none'; base-uri 'none'; form-action 'self'
`)
console.log('dist ready, mode',mode)
