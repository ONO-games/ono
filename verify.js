const fs=require('node:fs')
const Audit=require('./public/audit')
try{
 const {record,view,version}=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
 const result=Audit.create().inspect(view,record)
 if(!(version===6&&record?.rules===6||version===5&&record?.rules===5||version===4&&record?.rules===4||version===3&&record?.rules===undefined)||!result.checked||result.failed||process.argv[3]&&result.root!==process.argv[3])throw Error('invalid')
 console.log('Replay consistent. Round fingerprint',result.root)
 console.log(result.plays,'plays,',result.draws,'voluntary draws. Winning seat',view.winner<0?'none':view.winner+1)
 if(!process.argv[3])console.log('No external fingerprint supplied. This checks internal consistency only.')
}catch{console.error('Unable to verify this record. Usage: node verify.js round.json [fingerprint]');process.exitCode=1}
