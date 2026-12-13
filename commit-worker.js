// Runs Audit.start off the main thread. Committing a fresh deck is ~25 ms of curve
// math per table; the main thread then rebuilds the game with these commitments.
const {parentPort}=require('node:worker_threads'),Audit=require('./public/audit')
parentPort.on('message',({id,args})=>{
 try{parentPort.postMessage({id,cards:Audit.start(...args).record.cards})}
 catch(e){parentPort.postMessage({id,error:String(e&&e.stack||e)})}
})
