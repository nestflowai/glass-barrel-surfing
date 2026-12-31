// The timed session: three minutes, as many waves as you can catch, every trick adds up, and the total is a high score that keeps itself on this device.
// Points you make on a wave are only yours once you ride it out. Fall and half of them are gone. The clock starts on your first wave, and whatever wave you are on when the horn goes still counts.
// Nothing here touches the ride. It reads the points of the wave (sim.js), and main.js tells it when a wave starts and ends.
export const LEN=180,KEEP_=.5,TOP=5;
export const num=n=>Math.round(n).toLocaleString('en-US'),clock=t=>{t=Math.max(0,Math.ceil(t-1e-6));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
export const when=(d,now=new Date())=>{d=new Date(d);const day=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime(),n=Math.round((day(now)-day(d))/864e5),h=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});return(n<=0?'Today':n===1?'Yesterday':d.toLocaleDateString('en-US',{month:'short',day:'numeric',...(d.getFullYear()!==now.getFullYear()?{year:'numeric'}:{})}))+', '+h};
const round5=n=>Math.round(n/5)*5;
export class Session{
 constructor(save){this.save=save;this.on=false}
 list(at){const l=this.save.get('run.'+at,[]);return Array.isArray(l)?l.filter(r=>r&&r.p>0):[]}
 high(at){const l=this.list(at);return l.length?l[0].p:0}
 recs(){return this.save.get('recs',{})||{}}
 start(at){this.on=true;this.at=at;this.t=LEN;this.total=0;this.lost=0;this.waves=[];this.best=this.high(at);this.live=0;this.past=false;this.begun=false;this.horn=false;this.done=false;this.last=null;this.streak=0;this.tube=0;this.sec=0;this.wait=0}
 stop(){this.on=false}
 // what the big number shows: everything banked, and what this wave is worth so far
 get sum(){return this.total+this.live}
 // one step of the clock. Says what just happened: 'begin','30','tick','horn','past','over'
 tick(dt,state,points,practice){const ev=[];if(!this.on||this.done)return ev;if(practice||!this.begun&&state!=='paddle'&&state!=='ride')return ev; // the clock waits for your first wave
  if(!this.begun){this.begun=true;ev.push('begin')}
  const riding=state==='ride'||state==='wipe'||state==='done';this.live=riding&&!this.counted?points:0;if(!riding)this.counted=false;
  if(this.best&&!this.past&&this.live&&this.total+this.live>this.best){this.past=true;ev.push('past')}
  const was=this.t;this.t=Math.max(0,this.t-dt);if(was>30&&this.t<=30)ev.push('30');
  if(this.t>0&&this.t<=10&&Math.ceil(this.t)!==this.sec){this.sec=Math.ceil(this.t);ev.push('tick')}
  if(!this.t&&!this.horn){this.horn=true;this.mid=riding||state==='paddle';ev.push(this.mid?'last':'horn')}
  if(this.horn&&(state==='out'||state==='miss')){this.wait+=dt;if(this.wait>(this.mid?2.6:1.5)){this.done=true;ev.push('over')}}
  return ev}
 // a wave is over: put its points in the bank
 bank(r,name){const p=r.points||0,fell=!!r.why,got=fell?round5(p*KEEP_):p;this.total+=got;this.lost+=p-got;this.counted=true;this.live=0;const w={p:got,full:p,fell,best:name||''};this.waves.push(w);this.last=w;this.streak=Math.max(this.streak,r.best||0);this.tube=Math.max(this.tube,r.tubeBest||0);
  const R=this.recs(),up=(k,v)=>{if(v>0&&v>((R[k]||{}).v||0))R[k]={v,at:this.at,d:Date.now()}};up('wave',got);up('tube',+(r.tubeBest||0).toFixed(1));up('air',Math.round(r.airBest||0));up('streak',r.best||0);this.save.set('recs',R);return w}
 // the end: keep it if it is one of the best five here
 finish(){const p=this.total,L=this.list(this.at),me={p,w:this.waves.length,d:Date.now()};this.place=0;if(p>0){L.push(me);L.sort((a,b)=>b.p-a.p||a.d-b.d);this.place=L.indexOf(me)+1;if(this.place>TOP)this.place=0;L.length=Math.min(TOP,L.length);this.save.set('run.'+this.at,L)}this.record=p>0&&p>this.best;this.on=false;return L}
 // one honest line that says how close it was, and what would have done it
 line(name){const p=this.total,b=this.best,gap=b-p;if(!this.waves.length)return'No waves this time. Paddle for the next one as soon as it comes.';if(!p)return'Nothing on the board yet. Stay on your feet and every trick counts.';
  if(!b)return`Your first high score at ${name}. Now beat it.`;if(this.record)return`${num(p-b)} better than your old high score.`;if(!gap)return'The very same as your high score. One more trick next time.';
  if(this.lost>gap)return`${num(gap)} short. You lost ${num(this.lost)} in falls. Riding those out would have beaten it.`;return`${num(gap)} short of your high score.`}
}
