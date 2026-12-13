import {DurableObject} from 'cloudflare:workers'
import {newCode} from './session.js'
// One pool per continent, variant and team mode. It only hands out the currently filling
// room; the room itself enforces seats and start time. Memory-only: if this object is
// evicted, the next player simply opens a new room.
export class Matchmaker extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.open=null}
 claim(){
  const now=Date.now(),o=this.open
  // Stop handing out a room 1.5s before it starts so late joiners have time to send entropy.
  if(o&&o.count<4&&o.start>now+1500){o.count++;return {code:o.code,start:o.start}}
  this.open={code:newCode(),start:now+10000,count:1}
  return {code:this.open.code,start:this.open.start}
 }
 full(code){if(this.open?.code===code)this.open=null}
}
