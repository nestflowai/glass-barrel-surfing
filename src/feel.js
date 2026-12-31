// What your hands feel. Everything here comes from what the board and the water are doing at that moment, and it stays light:
// a pulse for each arm pulling, a soft swell under you when a wave lifts you and lets you down, and on the wave the rail, the drop, the lip and the foam.
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const LEVELS=[['Off',0],['Light',.55],['Full',1]];
export const levelOf=s=>s===false?0:s===true||s==null?1:+s||0;
const m={y:0,vy:0,arm:0,up:0,st:'',end:0,f:0,v:0};
export function feel(ride,inp,dt,I){if(!(dt>0))return;const st=ride.state,y=ride.pos.y;
 if(st!==m.st||Math.abs(y-m.y)>1.2){m.y=y;m.vy=0;m.up=0;if(st!==m.st)m.end=0;m.st=st}
 m.vy+=((y-m.y)/dt-m.vy)*(1-Math.exp(-dt*14));m.y=y;const vy=m.vy;
 if(st==='out'||st==='paddle'){const o=ride.o||{},under=(o.dv||0)>.3,over=st==='out'&&o.ph==='over';
  if(over){const g=ss(1,5,ride.v);inp.hum(.10*g,.10+.22*g,0,0);if(m.f<=0&&vy<-1.2)m.f=1;if(m.f&&vy>-.6){inp.rumble(.35,.35,130);m.f=0}return}m.f=0;
  if(under){inp.hum(.16,.05,0,0);m.up=0;return}
  // a wave going by underneath: more the faster it lifts you, and one soft bump as the top passes
  const g=ss(.35,2.4,Math.abs(vy));if(g>.02)inp.hum(.10*g,.05+.20*g,0,0);
  if(vy>.35)m.up=Math.max(m.up,vy);else if(m.up&&vy<0){const p=ss(.35,2.4,m.up);inp.rumble(.06+.24*p,.12+.26*p,90+70*p);m.up=0}
  // the arms, one light pulse each time a hand pulls
  const n=Math.floor((ride.phaseS||0)/Math.PI);if(n!==m.arm){m.arm=n;if(ride.stroke>.22&&!(o.sit>.3)&&!(inp.busy>0))inp.rumble(.02+.05*(ride.hard||0),.11+.13*cl(ride.stroke)*(.5+.5*(ride.hard||0)),60)}return}
 if(st==='wipe'){m.end+=dt;const g=Math.exp(-m.end*1.6);if(!(inp.busy>0)&&g>.12)inp.hum(.5*g,.3*g,0,0);return}
 if(st!=='ride'||ride.air)return;
 // on the wave: the harder the board turns and the faster it goes, the more the rail bites. Falling down the face, the shaking near the lip and the foam on your back come on top
 const vn=ride.v/ride.k,cv=cl(Math.abs(ride.psiV)*vn/26-.10),tb=ride.inTube,drop=ss(1.4,5,-vy),lip=ss(.80,.98,ride.f)*ss(3,7,vn);
 inp.hum(tb*.16+ride.danger*.45+cv*.22+(I.snap?cv*.3:0)+drop*.16,cv*.55+tb*.12+Math.max(0,vn-10)*.022+drop*.10+lip*.16,0,I.pump>.2?ride.pump*.35:0)}
