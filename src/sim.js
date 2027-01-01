// The ride. Everything is worked out in the wave's own frame: the wave runs to the beach at W.c, and water is drawn up its face.
// Gravity pulls the board down the slope, the steep face gives it drive, drag takes it away. The barrel is the lip's real fall time.
import * as T from 'three';import {placeOf} from './days.js';import {W,surf,phase,rowAt,level,bend,tallAt,above} from './water.js';import {lean,LIPVY,TLAND} from './profile.js';import {makeSwell,setOf} from './swell.js';import {half,POOL} from './pool.js';import {turnsOf,BOARDS,shape,reach,effort,floats} from './boards.js';import {Train,BACK,FRONT} from './train.js';import {SO} from './solid.js';import {PT,breakAt} from './point.js';
const NEED=.74; // how much of the speed of the wave a short board needs before it can stand up in a small one
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ex=(k,dt)=>1-Math.exp(-k*dt),D2R=Math.PI/180;
export const START=-300,END=-46;
// the grabs: what surfers call them, and what each adds. Harder to reach, worth more
export const GRABS={indy:['Indy',.5],slob:['Slob',.65],stale:['Stalefish',.85],tail:['Tail grab',.75],nose:['Nose grab',.8]};
// how coarse the ripples on the water are: finer on small days, the same for the whole day
const wrapPi=q=>q>Math.PI?q-2*Math.PI:q<=-Math.PI?q+2*Math.PI:q;
const grain=S=>{const q=cl(((S.h[0]+S.h[1])/2-1)/2,0,1);return .55+.45*q*q*(3-2*q)};
// How riding feels, one switch each. 0 puts it back to how it was in 49.2.
// edge: the board goes further over on its rail than the body does. calm: turns at the bottom of the wave are drawn out. pump: a pump pays when it is timed with the wave. rush: speed is felt on small waves too
export const FEEL={edge:1,calm:1,pump:1,rush:1};
const SLASH=1;
// the slash, moment by moment: seconds after the board stands straight up at the lip. The times and angles are measured from real ones: hang, whip, push. psi: where the nose points (1.57 straight up the wave, 0 down the line, -1.57 straight down). up: how far the middle of the board is above the lip, in meters on a head high wave. drop: how far down the face (0 the lip, 1 the bottom). tilt: the board on its rail. lev: how much the body stays upright while the board whips round under it
const D_=Math.PI/180,SLT={t:[0,.06,.10,.14,.18,.23,.30,.40,.55,.75,1.05,1.40],psi:[86,84,66,28,-22,-64,-88,-96,-86,-58,-26,-12].map(d=>d*D_),up:[.12,.34,.44,.50,.48,.40,.27,.12,.02,0,0,0],drop:[0,0,0,0,0,.01,.05,.14,.30,.42,.45,.42],tilt:[0,-.10,-.35,-.60,-.75,-.70,-.50,-.35,-.20,-.10,0,0],lev:[.12,.20,.35,.50,.55,.50,.42,.34,.22,.14,.12,.12]};
const slt=(k,t)=>{const T=SLT.t,V=SLT[k];if(t<=0)return V[0];const n=T.length-1;if(t>=T[n])return V[n];let i=0;while(t>T[i+1])i++;const h=T[i+1]-T[i],u=(t-T[i])/h,m=j=>j<=0||j>=n?0:(V[j]-V[j-1])*(V[j+1]-V[j])<=0?0:(V[j+1]-V[j-1])/(T[j+1]-T[j-1]),a=u*u;return V[i]*(1+2*a*u-3*a)+V[i+1]*(3*a-2*a*u)+m(i)*h*(u-2*a+a*u)+m(i+1)*h*(a*u-a)}; // smooth between the moments, never past them
export class Ride{static at='pipeline';static size='big';static kind='';static wind='light';static ride='step';static len='mix';static hold=.30;static ramp=.09;static wait=3.2;static slack=.46;static work=.65;
 // what the shape does: length and flat rocker glide, liters float, a wide tail slides at speed
 gear(){const B=BOARDS[Ride.ride]||BOARDS.step,sh=shape(Ride.ride in BOARDS?Ride.ride:'step'),fl=B.vol/32.2,len=B.L/78,rk=(B.rk[0]+B.rk[1])/7.7;this.gearB={B,fl,len,deck:sh,T:turnsOf(Ride.ride),
  glide:s=>1+(Math.pow(len,.35)*Math.pow(fl,.22)/Math.pow(rk,.30)-1)*(1-.65*ss(.35,1.0,s)),turn:v=>B.turn*(1-B.loose*ss(8.5,14.5,v)),
  paddle:Math.pow(len,.45)*Math.pow(fl,.18),early:.30*(len-1)+.06*(fl-1),late:B.L>100?.70:B.fins==='keel'?.86:.92-.10*(1-len)}}
 constructor(){this.pos=V();this.fw=V(1,0,0);this.up=V(0,1,0);this.sd=V(0,0,1);this.ev=[];this.q=new T.Quaternion();this.p1=V();this.p2=V();this.reset(1)}
 reset(seed=1,paddle=false,zc=0,x=-200){this.hand=null;this.rz=this.rzv=0;this.mv=0;this.cut=null;this.tt=null;this.up2=0;this.sd_=0;this.nw=this.nt=this.tq=0;this.mvH=1;const S=this.swell=makeSwell({at:Ride.at,size:Ride.size,wind:Ride.wind,len:Ride.len,storm:Ride.storm||0,rain:Ride.rain||0,flip:Ride.flip,kind:Ride.kind,seed});this.k=S.k;W.wall=S.wall;W.c=S.c;W.Vp=S.Vp;W.sg=grain(S);W.xm=x-4e3;W.xs=1.2*S.k;this.zb=END-S.c*S.run;zc=zc||this.zb-(paddle?S.c*S.roll:0);const pl=this.place_=placeOf(Ride.at,Ride.size);this.ebb=0;if(!pl.pool)x-=Math.max(0,S.run-29)*4*S.k;if(PT.on&&!PT.p.two)W.xm=x-34;this.zc0=zc;this.rs_=S.seed*7919+13;this.rnd=()=>(this.rs_=(this.rs_*16807)%2147483647)/2147483647;W.zc=zc;W.xp=x;W.H=S.h[0];W.pv=8*S.k;W.t=this.t||0;this.time=0;this.flow=1;this.grace=1;this.x=x+3.2*S.k*S.k;this.f=.93;this.v=6.2*S.k;this.psi=-1.15;this.psiV=0;this.roll=0;this.state='ride';this.air=null;this.score=0;this.pts=0;this.tube=0;this.tubeBest=0;this.tubeTotal=0;this.top=0;this.airBest=0;this.turns=0;this.power=0;this.pump=0;this.pumpT=0;this.gr=1;this.wipe=null;this.end=0;this.inTube=0;this.brk=0;this.top2=0;this.low_=0;this.turnA=0;this.turnDir=0;this.snapT=0;this.shake=0;this.moves=[];this.lastPsi=this.psi;this.danger=0;this.why='';this.deep=0;this.pop=0;this.mid=0;this.green=0;this.set=0;this.latch=0;this.free_=0;this.early=0;this.wants=0;this.sw=0;this.away=0;this.cT=0;this.hard=0;this.arms=1;this.combo=0;this.comboT=0;this.last='';this.tick=0;this.mile=0;this.best=0;this.drop=0;this.load=0;this.load0=0;this.crouch=0;this.spring=0;this.sprT=0;this.grabT=0;this.lift=0;
  // the reef makes sections: fast hollow ones that throw over, and open shoulders to turn on
  this.sec=[];let t=0,k=0;this.sec.push([2.2,6.6]);t=2.2;while(t<S.run+12){const [d0,d1,v0,v1]=pl.sec[k%2],d=(d0+this.rnd()*d1)*(S.far&&t<S.run*.55?1.25:1);this.sec.push([d,(v0+this.rnd()*v1)*S.pace]);t+=d;k++}this.peel=6.6;this.lift=0;this.stroke=0;this.phaseS=0;this.lastS=0;this.lifted=0;this.slow=0;this.takeoff='';this.age=0;
  this.hd_=undefined;this.weak=paddle?effort(Ride.ride,S):0;if(paddle){this.state='paddle';W.zc=zc-7*S.c;this.gr=.82;W.H=S.h[0]*.82;this.f=-3.1;this.v=1.1;this.psi=-1.5;this.strokes=0;W.xp=this.x-16*S.k*S.k;W.xm=this.x}if(!this.keep){W.lx=W.ls=this.x;if(pl.pool)W.ls=-200;this.nl=(this.nl||0)+1;this.br=0;this.train=new Train(S,this.x,S.set.pos,this.zb)}this.gear();this.fw.set(paddle?0:.6,0,paddle?1:.6).normalize();this.up.set(0,1,0);this.place(0)}
 say(n,d){this.ev.push([n,d])}
 peelAt(t){for(const[d,v]of this.sec){if(t<d)return v;t-=d}return 8}
 place(dt){const u=rowAt(this.x,this.f),L=rowAt.L*W.H;this.L=L;surf(this.x,u,this.pos);if(this.lo){const ov_=this.state==='done'&&this.how==='out';if(!ov_)this.lo.multiplyScalar(Math.exp(-dt*9));if(this.lo.lengthSq()<1e-4||this.state!=='ride'&&!ov_)this.lo=null;else this.pos.add(this.lo)}if(this.sk_&&this.state==='ride')this.pos.y-=.17*this.sk_.k*Math.exp(-5*this.sk_.t)*Math.sin(Math.min(8.5*this.sk_.t,6.283));const e=.35;const a=surf(this.x,rowAt(this.x,this.f+e/L),this.p1).clone(),b=surf(this.x,rowAt(this.x,this.f-e/L),this.p2).clone();const ts=a.sub(b).normalize();const xa=surf(this.x+.5,rowAt(this.x+.5,this.f),this.p1).clone(),xb=surf(this.x-.5,rowAt(this.x-.5,this.f),this.p2).clone();const tx=xa.sub(xb).normalize();this.ts=ts;this.tx=tx;this.n=V().crossVectors(tx,ts).normalize();this.steep=cl(ts.y,0,1);this.u=u;this.a=phase(this.x)}
 get prone(){return this.state==='paddle'||this.state==='miss'||this.state==='out'&&this.o.ph!=='over'}
 // ---- between waves: over the back, down on the board, round toward the horizon, under or over what comes, and out to where the waves can be caught.
 // The place where they break stays where it is. Too far in, they break on you. Too far out, they only roll under you. In between you can have one, if you turn and paddle for it
 out(ph,seed){const cov=this.state==='done'&&ph!=='over'&&this.pos.z-W.zc-bend(this.x)>-.2*W.H?1:0,ws=cov&&phase(this.x)>-.25?1:0,p=this.state==='wipe'?this.wipe.p:this.pos,w=this.state==='wipe',miss=this.state==='miss',S=makeSwell({at:Ride.at,size:Ride.size,wind:Ride.wind,len:Ride.len,storm:Ride.storm||0,rain:Ride.rain||0,flip:Ride.flip,kind:Ride.kind,seed}),T_=this.train;
  const A_=this.offV||0,o=this.o={rode:w||miss?0:1,ph:ph==='over'?ph:'go',t:0,T:0,fail:0,cov,dv:w||ws?.9:0,dvV:0,breath:1,z:p.z,y:p.y,vy:ph==='over'?A_:0,sk:0,carry:ph==='over'?Math.max(0,W.c+Math.min(0,Math.sin(this.psi))*this.v):miss?Math.max(0,this.v-1):W.c*.35,look:miss?-1.571:cl(this.psi,-.2,.5),pass:ws?'under':'top',moved:0,seed,S,near:9,face:1,idle:9,pad:9,adv:0,kind:0,yours:false,tri:0,H:W.H,sz0:this.sz||0,pool:this.place_.pool?1:0,pv:W.pv};
  // after a wave you missed the break is where it was. After a ride it is where the next swell breaks, and never less than a short paddle away
  o.zl=o.pool?END-S.c*S.run:miss&&this.br?this.br+(this.sz||0)-(this.brs||0):Math.min(END-S.c*S.run,o.z-45*S.k);this.br=o.zl;this.brs=this.sz||0;{const q=reach(Ride.ride,S);o.R=q;o.weak=effort(Ride.ride,S);/* on a longboard the small ones between the sets are worth having too */o.any=Ride.ride==='long'&&!S.set.same;T_.low=o.any?.62:.34;o.soft=o.pool?1:cl((S.fat||0)*1.1+({roll:.5,small:.35,big:-.1,huge:-.3}[S.size]||0)+(o.any?.45:0))}
  if(PT.on&&!o.pool&&!miss){o.zl=END-S.c*S.run;this.br=o.zl}T_.zl=o.zl;T_.own(W);T_.take(S,S.set.same?0:S.set.pos===0?-2:S.set.pos-1);W.c=S.c;W.Vp=S.Vp;W.sg=grain(S);W.xs=T_.xs;
  if(w){this.x=p.x;this.psi=.4;this.v=.6;this.fw.set(1,0,0);this.up.set(0,1,0)}
  if(miss)this.v=1;this.state='out';o.hd=this.psi;this.wants=0;this.hard=0;this.arms=1;this.air=null;this.tube=0;this.inTube=0;this.danger=0;this.load=this.crouch=0;this.pump=0;this.back=this.fwd=0;this.lifted=0;this.time=0;this.zj=this.zj||0;
  // at a point break the beach lies still, and where the next one breaks is a real distance from the sand. So the numbers move instead, all together, and nothing is seen to move. The paddle out is never longer than 80 wave sizes: the beach glides back behind you for the rest (point.js)
  if(PT.on&&!o.pool&&!miss){const d=o.zl-o.z+cl((breakAt(PT.p,S.h[1])-PT.off(p.x,p.z))/PT.c,45*S.k,80*S.k);this.drift(d);p.z+=d;if(p!==this.pos)this.pos.copy(p);PT.Z+=d;PT.moved=(PT.moved||0)+d}
  // the same on a river, where a full ride goes most of a kilometre: the next wave breaks a short paddle away, and the banks come along (rz). They glide back while you ride and paddle, so you never run out of river
  if(this.place_.river&&!miss){const d=Math.max(Math.min(0,48*S.k-o.z+o.zl),-1100-(this.rz||0));if(d<0){this.drift(d);p.z+=d;if(p!==this.pos)this.pos.copy(p);this.rz=(this.rz||0)+d}}}
 // how far there is still to go to the place where the waves break, in wave sizes: under zero you are outside it
 get gap(){return(this.o.z-this.o.zl)/this.o.S.k}
 // one button, two jobs. It means stand up only while you paddle for a wave you can catch and it has nearly reached you, so a press that comes a little early still counts. At any other time it is the duck dive, whichever way you face
 get rounds(){const o=this.o;return this.state==='out'&&o.ph==='go'&&!!(o.yours||o.open_)&&this.psi<-.8&&this.psi>-2.35&&o.pad<1.2&&o.dv<.3&&o.z-W.zc<BACK*o.S.k+2*W.c}
 get more(){const o=this.o;return o.pool?0:mix(7,17,o.soft)*(1-o.weak)}
 // how hard you are paddling right now: 0 not at all, about half at the easy pace, 1 digging in a rhythm
 get work_(){const o=this.o;return o.pad<.55?mix(mix(.35,.75,o.soft),1,cl((this.hard-.25)/.5)):0}
 get zone(){const g=this.gap;return g>FRONT?'in':g<-this.o.R-.5*this.more?'out':'spot'}
 // the current that runs out beside every break carries you along while you paddle. The water around you goes with you
 drift(d){const o=this.o;o.z+=d;W.zc+=d;W.mo-=d;this.sz=(this.sz||0)+d;const T_=this.train;for(const e of T_.w.values()){e.z+=d;if(e.own&&!T_.pool)e.h=e.H/T_.sh(e.z)}}
 // set up for a wave: as far out as this one can still be caught on this board, so the bigger the swell the farther out. The first one is on its way and nobody has put you in it.
 // in: you look at the beach and only have to paddle. Otherwise you look out at the sea, a few strokes from the edge
 sit(inn){this.out('turn',this.swell.seed);this.train.take(this.o.S,this.o.S.set.same?0:this.o.S.set.pos-1);this.o.inn=0;this.o.open=1;this.train.no=this.train.i;{const o=this.o,g=-Math.max(4,Math.min(o.R,o.S.size==='roll'||o.S.size==='small'?44:38)-(inn?4:9));this.put(g,inn?84:78);if(inn){o.hd=this.psi=o.look=-1.571;o.face=-1;this.fw.set(0,0,1)}}this.o.n=1}
 put(at,off){const o=this.o,S=o.S,k=S.k,T_=this.train;this.drift(o.zl+at*k-o.z);T_.clear();T_.i++;const z=W.zc;W.zc=o.z-off*k;this.zj+=W.zc-z;T_.ride=0;this.x=Math.round(this.x);o.ph='go';o.t=0;o.cut=0;o.dv=0;o.carry=0;o.vy=0;o.adv=0;o.hd=this.psi=o.look=1.571;this.psiV=0;this.v=1;this.fw.set(0,0,-1);this.up.set(0,1,0);W.lx=this.x;W.ls=-200-Math.max(0,S.run-29)*4*k+3.2*k*k;this.up2++;
  if(!o.moved){o.moved=1;this.say('shift',S)}this.lines(0);this.next(1);o.y=0;this.pos.set(this.x,0,o.z)}
 // where every wave is now. The one in front of you is drawn finely, so it takes its numbers from the same place as all the others
 lines(dt){const o=this.o,T_=this.train,x0=W.xp;T_.step(dt,W.zc,W.H,this.x,1,this.gap);const e=T_.w.get(T_.i);if(!e)return;W.H=o.H=Math.max(.03,e.H);W.xm=e.x;W.xp=e.x+W.xs+(e.a-e.o)*W.Vp*W.g;if(dt)W.pv+=(cl((W.xp-x0)/dt,0,14)-W.pv)*ex(2,dt)}
 // the one behind it is now the one that matters
 next(first){const o=this.o,T_=this.train;if(!first){const z=W.zc;W.zc=T_.z(T_.i+1,z);T_.i++;this.zj+=W.zc-z}o.pass='';o.late=0;o.kind=0;o.tri=0;o.paid=0;o.top_=0;this.wants=0;const n=T_.pos(T_.i),S=o.S;this.lines(0);this.judge_();this.say('wave',o.kind);if(!S.set.same){if(T_.lull(T_.i))this.say('lull',o.n?1:0);else if(n===0)this.say('set',S.set.n)}o.n=(o.n||0)+1}
 // what the wave in front of you will be when it gets here: 1 breaking, 2 only a small one, 3 one you can catch, 4 a swell that has not stood up yet
 judge_(){const o=this.o,T_=this.train,i=T_.i,e=T_.w.get(i);if(!e)return;const a=e.own?o.pool?e.px/T_.u:e.a:T_.age(i,o.z);o.ov=T_.side(a,this.x-W.xm);o.kind=o.ov>.45?1:T_.lull(i)&&!o.any?2:this.gap<-o.R-(Math.sin(this.psi)<-.7?this.more*this.work_:0)||o.pool&&this.gap>14?4:3} // in the pool the sides are still smooth far inside, but a wave starts at the factory end
 sea(dt,I){const o=this.o,S=o.S,T_=this.train;o.t+=dt;o.T+=dt;if(I.jump){I.jump=0;if(Math.sin(this.psi)<-.3)this.wants=1} // the stand button, a little early: up as soon as the wave has you
  // one speed for every wave, all the way in
  W.zc+=W.c*dt;if(o.ph==='go'&&(o.kind>1||o.top_)&&(!o.pass||o.pass==='top')&&o.near<1.1){const d=phase(this.x)-.05;const e=T_.w.get(T_.i);if(d>0&&e&&o.z-W.zc>-.7*W.H){e.o+=Math.min(d,3*dt);e.oh=.3}} // it goes under you, so the lip waits until it has
  this.lines(dt);if(o.pool)this.walls_(dt);const rel=o.z-W.zc-(PT.on?bend(this.x):0); // the pool has walls. At a point the white end of the line hangs tens of metres behind: count from where the wave really is, or it picks you up while it is still far out and throws you onto the sand
  const wrap=d=>d>Math.PI?d-2*Math.PI:d<-Math.PI?d+2*Math.PI:d,turnTo=(p,r)=>{const d=wrap(p-this.psi),s=cl(d*2.6,-r,r);this.psi=wrap(this.psi+s*dt);this.psiV=o.ph==='over'?s:0},sx=Math.abs(I.x||0)>.15?I.x:0;
  // paddling. Stop, and the board glides a little and then lies still
  this.stroke*=Math.exp(-dt*1.6);o.idle+=dt;o.pad+=dt;if(o.ph==='go'){const fwd=(I.y||0)>.35&&o.pass!=='hit';if(I.stroke){I.stroke=0;o.idle=o.pad=0;const gap=o.T-(this.lastS||0);if(gap>.13||gap<0){const p=this.dig(gap);this.pull(p);this.stroke=1;this.lastS=o.T;this.say('stroke',this.hard)}}if(I.pump>.4||fwd){o.idle=o.pad=0;const top=(I.pump>.4?1.15:1.05)*this.sea_*this.swift;if(this.v<top)this.v+=.75*this.swift*dt;this.stroke=Math.max(this.stroke,.6)}this.rest(dt,I.pump>.4||fwd);this.glide(dt);
   this.v*=Math.exp(-dt*(o.pad<.9?.36:.75));if(this.v<.02)this.v=0;if(o.pad<.9)this.stroke=Math.max(this.stroke,.3)}
  /* the pool: where you wait for a wave is where it breaks, all the way down to the last seconds of its run */if(o.pool){const b=o.zl0??(o.zl0=o.zl),in_=o.ph==='go'&&(o.face<0||o.sit>.5),t=in_?cl(o.z+2*S.k,b,Math.max(b,END-6*S.c)):b;o.zl=t;T_.zf=t}
  const g=this.gap;
  if(o.ph==='go'){
   // the stick steers the board, all the way round if you like. Pulled straight back it turns you round in one go. It never picks a side of the wave, and the board stays pointed where you left it
   if(o.pass!=='hit'){o.yt=Math.max(0,(o.yt||0)-dt);if(I.turn||(I.y||0)<-.7&&Math.abs(sx)<.45){const tn_=I.turn;I.turn=0;if(!o.yd){/* the first pull only sits you up, the next one swings you right round */const tn=o.up||tn_;o.yd=1;o.yt=.4;o.hd=tn?Math.sin(this.psi)>0?-1.571:1.571:this.psi;o.up=o.rest=1;o.ut=0}}else{if((I.y||0)>-.3&&!o.yt)o.yd=0;
     if(sx){o.hd=wrap(this.psi-sx*.62);o.idle=0;o.st=1}else if(o.st){o.st=0;o.hd=this.psi}}}
   const sp=Math.sin(this.psi);o.face=sp>.25?1:sp<-.25?-1:o.face;
   // inside the break the current helps you out, and outside it the swell helps you in. In the spot itself you go exactly as far as you paddle
   const way=sp>0?mix(1,1.3,ss(0,14,g))*mix(1,0,ss(-95,-125,g)):o.z>-11&&o.pool?0:mix(1,1.6,Math.max(ss(-o.R,-o.R-14,g),ss(20,40,g))),a=o.pass==='hit'||o.dv>.3?0:this.v*sp*(way-1);o.adv+=(a-o.adv)*ex(3,dt);if(o.pool)o.z-=o.adv*dt;else if(Math.abs(o.adv)>1e-4)this.drift(-o.adv*dt); /* the pool stands still: only you are carried */
   if(g<-2&&!o.open&&o.inn){o.open=1;this.say('open')}if(g>12)o.inn=1;if(g>50&&!o.long&&o.T>.6){o.long=1;this.say('long')}if(g<-o.R-3&&!o.farr){o.farr=1;this.say('far')}if(g>-o.R+8)o.farr=0}
  this.phaseS+=dt*(.5+this.stroke*5.4*mix(.62,1,ss(0,.35,this.arms)));
  // the dive: hold to push the board under. You have about two and a half seconds of it
  const can=o.ph==='go'&&o.pass!=='hit',flat=o.dp<.95/* no room under the board to dive */;/* a short press is a whole dive too: all the way down, and with a wave about to reach you down until it has passed. A paddle stroke brings you up */if(I.dive&&!o.cp_&&can&&!flat&&!o.gasp&&Math.sin(this.psi)>-.3/* facing the beach a tap is for standing up early, so there only a held button dives */)o.cm=.8;o.cp_=I.dive?1:0;o.cm=I.stroke||I.pump>.4&&!I.dive||!can?0:!o.pass&&o.cm>0&&o.near>0&&o.near<1.6?.2:Math.max(0,(o.cm||0)-dt);const dn=I.dive||o.cm>0,want=can&&dn&&!flat&&o.breath>0&&!o.gasp||o.pass==='under'&&rel>-4.2-.5*W.H?1:o.pass==='hit'&&o.pt<.9?.55:0;if(can&&dn&&!flat&&o.dv<.05&&!o.down){o.down=1;this.say('down')}if(!dn)o.down=o.gasp=0;
  o.breath=cl(o.breath+(want&&o.dv>.3?-dt/4:dt/1.2));if(o.breath<=0)o.gasp=1;const v0=o.dv;o.dv+=(want-o.dv)*ex(want?6.5:4.2,dt);o.dvV=(o.dv-v0)/dt;
  const nz=o.z-T_.z(T_.i+1,W.zc),kk=S.k; // how far off the next one still is
  if(o.ph==='over'){ // still standing: the speed carries over the top and down the back
   // you glide down the back on your feet, steering, and the board slows. A board only carries a standing surfer while it moves: as the speed goes it sinks, slowly, and then you are down on your belly and paddling.
   // Want to go sooner? Paddle, and you drop down right away
   /* the wave carries you along until you are over its top, and only then rolls away from under you: leave at once and it was gone in half a second */o.carry*=Math.exp(-dt*(o.pool?2:2*ss(.45,1.5,o.t)));if(Math.sin(this.psi)>-.3)turnTo(cl(this.psi-sx*.9,.65,2.49),1.6);else turnTo(this.psi,1);const wet=o.wet=o.y<=o.sy+.05;this.v+=(.45-this.v)*ex(wet?o.pool?mix(.7,1.9,ss(.15,.7,o.t)):mix(.35,1.9,ss(.6,1.7,o.t)):.4,dt);
   const F=floats(Ride.ride,Ride.who,'stand'),go=wet?ss(4.2,1.6,this.v/Math.sqrt(kk)):0;o.sk+=(-F.y*go-o.sk)*ex(3,dt);this.crouch=0;o.sp_=mix(o.sp_||0,wet?.36*ss(0,.3,o.t)*ss(.3,2.5,this.v):.16,ex(7,dt));
   // down in the water: the stick forward, or a stroke, and you are flat and paddling. Leave it alone and you sit on the board and wait
   const want_=I.stroke||I.pump>.4||I.dive;if(wet&&(o.t>.6&&want_||o.sk>.24||o.t>1.0&&this.v<1.2*Math.sqrt(kk)||o.t>4)){o.ph='go';o.wet=0;o.hd=this.psi;o.t=0;this.crouch=0;
    if(want_||(I.y||0)>.35){o.kp=o.sp_||0;this.say('lie')}else{const f=floats(Ride.ride,Ride.who||'man','sit');o.sit=1;o.sy_=f.y;o.kp=(o.sp_||0)-f.pitch;o.sv=0;o.up=o.rest=1;o.ut=0;o.sk+=f.y;this.say('lie')}}else I.stroke=0}
  else if(o.ph==='go'){o.carry*=Math.exp(-dt*1.6);
   // turning round: sit up, swing the board round with the legs, lie down flat again. Only ever on your press. Keep it held and you stay sitting. A stroke, a dive or a wave on top of you puts you flat at once
   {const s0=o.sit||0;if(o.up){o.ut+=dt;const d=Math.abs(wrap(o.hd-this.psi)),held=(I.y||0)<-.5;if(o.rest&&!(I.dive||o.pass==='hit'||o.pad<.05&&o.ut>.3&&(I.y||0)>-.5||(I.y||0)>.45&&I.y>Math.abs(I.x||0))){/* seated until you push forward, whatever else the stick does */}else if(o.rest)o.rest=o.up=0;else if(d<.42&&!held&&o.ut>.5||I.dive||o.pass==='hit'||o.pad<.05&&o.ut>.25&&d<.9||o.ut>4&&!held)o.up=0}
    o.sv=(o.sv||0)+(((o.up?1:0)-s0)*52-(o.sv||0)*13.5)*dt;o.sit=cl(s0+o.sv*dt);const f=floats(Ride.ride,Ride.who||'man','sit');o.sy_=o.sit*f.y+.32*o.sit*(1-o.sit);o.kp=(o.kp||0)*Math.exp(-dt*3.5);o.sp_=o.sit*f.pitch+o.kp;if(o.sit>.3)this.v*=Math.exp(-dt*1.4);
    turnTo(o.hd,o.up?2.5*ss(.35,.8,o.sit):o.sit>.05?2.2:3);o.sw=(o.sw||0)+((o.up?cl(wrap(o.hd-this.psi)*1.4,-1,1)*ss(.4,.9,o.sit):0)-(o.sw||0))*ex(7,dt)}const H=W.H;
   const a_=phase(this.x),rk_=this.tight_(dt)/* too close to the rocks or the sand to start a ride */,hitAt=H*mix(.55,1.5,ss(.4,1.5,a_));o.near=(rel-hitAt)/(W.c+this.v*Math.sin(this.psi)); // seconds until it really gets here
   const lead=rel/kk,beach=this.psi<-.8&&this.psi>-2.35,paddling=o.pad<.55;
   if(o.cov&&o.pass==='top'){if(rel<-.3*W.H)o.cov=0;else if(phase(this.x)>-.2){o.cov=0;o.pass='under'}}/* the ride is over and the curl catches up: under it, never up through it */
   if(!o.pass){if(!(o.kind===3&&beach&&paddling&&lead<60)&&o.near>.9)this.judge_();
    if(o.kind===1){o.top_=o.top_?o.near<1||o.ov<.65:o.ov<.35;
     if(o.dv>.38&&rel<hitAt+.2*H){o.pass='under';this.say('under',o.dv)}
     // where it has not curled over yet it is only a hill of water: up the face, over the top and down the back
     else if(a_<.45){o.late=0;if(rel<.12*H){o.pass='top';this.say('top',2)}}
     // the white water is on you. There is still a moment to push the board down
     else if(rel<hitAt&&(o.late=(o.late||0)+dt)>(this.easy?.5:.32)+.06*Math.max(0,H-2)&&!(want===1&&o.dv>.02&&rel>-.3*H)){o.pass='hit';o.pt=0;o.fail++;this.shake=1.1;this.say('washed')}}
    else if(o.dv>.38&&rel<hitAt+.2*H){o.pass='under';this.say('under',o.dv)}
    else if(rel<.2*H){o.pass='top';this.say('top',o.tri?1:0)}}
   // a clean dive comes up behind it with some speed left. Caught by it, it takes you along toward the beach
   if(o.pass==='under'&&!o.paid&&rel<-H){o.paid=1;this.v=Math.max(this.v,1.5*this.sea_)}
   if(o.pass==='hit'){o.pt+=dt;if(o.pt<1.5)o.z+=W.c*(this.easy?.55:1.0)*dt*(1-o.pt/1.5)*ss(-26,-50,o.z);this.v=Math.min(this.v,.6)}
   if(o.pass&&rel<-1.5*H&&!o.moved){o.moved=1;this.say('shift',S)}
   // you decide. A wave is yours only when the board points at the beach and you paddle for it. Lie still, or stay turned to the sea, and it rolls under you
   o.yours=o.kind===3&&!rk_&&!o.pass&&lead<62&&lead>2&&W.zc<END-30*kk;/* one that is about to run out on the beach is not yours any more: it took you, ran out in the same moment and put you back 10 m further out */
   const dry=!I.dive&&o.dv<.25;if(o.yours&&beach&&paddling&&dry&&W.H>(o.any?.18:.3)&&lead*kk<50*W.H){o.tri=1;if(lead<BACK){this.lineup();return}}
   // one that is already breaking can still be caught, on the part the lip has not reached
   else if(o.open_=o.kind===1&&!rk_&&!(o.pool&&o.ov>2.4*rel/W.c)&&!o.pass&&W.zc<END-(o.pool?0:30*kk)&&lead>mix(4.5,2,cl(.6*o.soft+.6*this.work_))&&lead<30&&beach&&a_+1<(3.5+.5*o.soft)*rel/W.c+.5*this.work_&&(this.x>W.xm+2*kk||this.work_>.72-.9*o.soft),o.open_&&paddling&&dry){o.brk=Math.abs(this.x-W.xm)<2.5*kk&&a_<.2?2:1;this.lineup();return}
   // looking out, the next wave takes over while the last one runs in behind you. Looking back, the last one stays the fine one for as long as it can
   if(o.pass&&!(o.pass==='hit'&&o.pt<1)&&rel<-3-.5*H&&(!(o.sy>.3)||rel<-3-3*H)/* not while you are still high on its back: the water would drop away under you */&&nz<(o.back?27:46)*kk)this.next()}
  // where that puts the board
  o.look=wrap(o.look+wrap(this.psi-o.look)*ex(2.4,dt));
  const cp=Math.cos(this.psi),sp=Math.sin(this.psi);this.x+=this.wall_(cp*(this.v+(o.pool?Math.max(0,o.adv):0))*dt,dt,o.z);o.z+=(-sp*this.v+o.carry)*dt;this.shore_(dt);const y=o.late>0&&!o.pass?Math.min(level(this.x,o.z),.35*W.H):level(this.x,o.z);
  if(o.y>y+.03&&o.ph==='over'){o.vy-=9.81*dt;o.y=Math.max(y,o.y+o.vy*dt)}else{const fd=o.sy!==undefined&&dt>0&&o.T>1&&o.dv<.1?cl((y-o.sy)/dt,-9,9):0;o.fd=(o.fd||0)+(fd-(o.fd||0))*ex(30,dt);/* a steep wave lifts you as fast as it comes: lie on it, not in it */let y1=o.y+(y+o.fd/22-o.y)*ex(o.pool?mix(5,22,ss(0,.8,o.T)):mix(22,7,ss(.15,.6,o.dv)),dt);if(o.rode&&o.T<2&&!o.pool&&y-o.y>1)o.lift=1;else if(y-o.y<.1)o.lift=0;if(o.lift||o.kind===1&&o.ph==='go'){const r=Math.max(0,o.ry||0)+45*dt;y1=Math.min(y1,o.y+Math.min(r,o.lift?Math.max(8,3*(y-o.y)):8)*dt)} /* when the lip passes over you the top of the water is suddenly far above your head: it lifts you up through the white water, it does not put you on top in one picture */if(o.T>.1){const m=(Math.abs(o.ry||0)+1+90*dt)*dt;y1=cl(y1,o.y-m,o.y+m)}o.ry=(y1-o.y)/dt;o.vy=cl(o.ry,-4,5);o.y=y1}o.sy=y;if(o.ph!=='over')o.sk*=Math.exp(-dt*2.2);
  const e=.75,d0=level(this.x+cp*e,o.z-sp*e),d1=level(this.x-cp*e,o.z+sp*e);let pitch=Math.atan2(cl(d0-d1,-2,2),2*e)*(o.pass==='hit'||o.dv>.3?.2:1);pitch-=cl(o.dvV*.22,-.45,.45);pitch+=o.sp_||0;
  if(o.pass==='hit'&&o.pt<1.2)pitch+=Math.sin(o.pt*9)*.5*(1.2-o.pt);const cr=Math.cos(pitch),k=ex(9,dt),F=V(cp*cr,Math.sin(pitch),-sp*cr),R_=o.pass==='hit'&&o.pt<1.4?Math.sin(o.pt*6)*.8*(1.4-o.pt):Math.sin(o.T*1.7)*.05;
  const sd=V().crossVectors(F,V(0,1,0)).normalize(),U=V().crossVectors(sd,F).normalize();U.multiplyScalar(Math.cos(R_)).addScaledVector(sd,Math.sin(R_));this.fw.lerp(F,k).normalize();this.up.lerp(U,k).normalize();
  if(o.dv<.04||o.dy===undefined)o.dy=o.y;else o.dy=mix(o.dy,Math.min(o.dy,.15),ex(.9,dt));{const n=Math.max(1,Math.ceil(dt*120)),q=dt/n;if(o.pool)for(let i=0;i<n;i++){o.dw=(o.dw||0)+((o.dv-(o.dq||0))*256-(o.dw||0)*32)*q;o.dq=(o.dq||0)+o.dw*q}} /* the pool: sinking starts softly, also after a fall */const dq=o.pool?o.dq:(o.dvs=(o.dvs??0)+(o.dv-(o.dvs??0))*ex(20,dt)); /* the sea: a softer start and stop */this.pos.set(this.x,mix(o.y,Math.min(o.y,o.dy),ss(.05,.6,dq))-dq*Math.min(1.25,Math.max(.1,(o.dp??9)-.16/* in the shallows right down to the bottom, or the head stays out */))+(o.sy_||0)-o.sk,o.z);if(o.dp<3)this.pos.y=Math.max(this.pos.y,.06-o.dp);/* a big set sucks the reef dry: then you lie on it, not in it */this.a=phase(this.x);this.f=-1;this.roll=0;this.steep=0;this.far=o.ph==='go'&&g<-o.R-.5*this.more}
 // go the other way: everything is turned over like a mirror image. A peak breaks both ways, so the wave does not change
 get free(){const o=this.o;return this.state==='paddle'?this.psi<-1:this.state==='out'&&o.ph==='go'&&(this.psi>1.2&&!(o.kind===1&&!o.pass&&o.near<1.4)||this.psi<-1.25)}
 mirror(){const x=this.x,d=W.xp-W.xm,w=q=>q>Math.PI/2+.8?q-2*Math.PI:q;if(Math.abs(x-W.xm)<200){W.xm=2*x-W.xm;W.xp=W.xm+d}W.lx=2*x-W.lx;for(const e of this.train.w.values())e.x=2*x-e.x;this.train.x0=W.lx;this.psi=this.psi<0?-Math.PI-this.psi:Math.PI-this.psi;this.psiV*=-1;this.fw.x*=-1;this.up.x*=-1;this.roll*=-1;if(this.state==='out'&&this.o.look>.6)this.o.look=Math.PI-this.o.look;this.lb=undefined;this.place_&&(this.state==='paddle'||this.state==='ride')&&this.place(0)}
 // round, and the wave that is coming is yours: hand over to the same paddling every ride starts with
 // the same spot on the sea, whatever the wave under it does
 stay(z){let a=-260,b=0;for(let i=0;i<30;i++){const m=(a+b)/2;surf(this.x,rowAt(this.x,m),this.p1).z>z?a=m:b=m}this.f=(a+b)/2}
 // a wave that is breaking already: the curl is held next to you, this many steps from breaking where you are
 edge(dt,to){const u=W.Vp*W.g,v=cl((to-phase(this.x))*2.2,-3.6,1.6)*u;W.xp+=v*dt;W.pv+=(Math.max(0,v)-W.pv)*ex(2,dt)}
 lineup(){this.br=this.o.zl0??this.o.zl;this.brs=this.sz||0;/* a wave you let go leaves the takeoff spot where it is now, not where it was before the beach glided back */const p1=this.pos.clone(),sat=this.o.sit>.01||this.o.dv>.01,hard=this.hard,arms=this.arms,wants=this.wants,o=this.o,T_=this.train,zc=W.zc,x=this.x,psi=this.psi,fw=this.fw.clone(),up=this.up.clone(),v=this.v,ph=this.phaseS,zj=this.zj,xp=W.xp,xm=W.xm,H0=W.H,pv=W.pv,pos=T_.pos(T_.i);if(!o.moved)this.say('shift',o.S);this.keep=1;const rz=this.rz,rzv=this.rzv;this.reset(o.seed,true,zc);this.rz=rz;this.rzv=rzv;this.keep=0;if(o.any&&T_.lull(T_.i))this.swell.h=this.swell.h.map(h=>h*.68);this.zb=Math.max(o.zl,o.z+o.S.c*(1+.6*Math.min(4,o.S.roll)));this.x=x;W.zc=zc;W.H=H0;W.xm=xm;W.xp=xp;W.pv=pv;this.stay(o.z);this.hd_=this.psi=cl(psi,-2.35,-.8);this.v=Math.max(1.2,v);this.phaseS=ph;this.zj=zj;this.fromOut=1;this.un_=0;this.ug=Math.min(4.6*this.k*this.k,Math.abs(x-xm)-xp+xm);this.late_=0;this.wants=wants;this.hard=hard;this.arms=arms;if(!this.swell.set.same)this.swell.set={...this.swell.set,pos};this.top2=o.brk===2;if(o.brk===1){this.brk=1;this.zb=zc}this.gr=Math.min(1,H0/this.tall(zc));this.stay(o.z);this.place(0);this.fw.copy(fw);this.up.copy(up);p1.sub(this.pos);if(sat||p1.length()>.12)this.hand={p:p1,v:V()};this.say('yours',o.brk===1?1:0)}
 // how tall it stands here: small far out, tallest where it breaks, low again near the sand
 tall(z){const hh=this.swell.h,q=(z-this.zb)/(END-this.zb);return mix(hh[0],hh[1],ss(this.zb-24*this.k,this.zb+66*this.k,z))*mix(1,.42,ss(-74,-26,z))*(this.swell.far?1-.17*ss(.40,.56,q)*(1-ss(.62,.78,q)):1)*(this.ebb?mix(1,.42,ss(this.ebb,this.ebb+4,this.time)):1)}
 step(dt,I){const h=this.hand;if(h)this.pos.sub(h.p);this.step_(dt,I);if(PT.on)PT.step(this,W,dt,Ride.flip===!!this.place_.right?1:-1,Math.sin(this.psi||0)<0);else if(this.rz){const m=this.state==='ride'?.2*this.v:mix(3,7,ss(500,1000,-this.rz));this.rzv+=(m*ss(0,60,-this.rz)-this.rzv)*ex(.8,dt);this.rz=Math.min(0,this.rz+this.rzv*dt)}
  // the wave took over while they still sat on the board: slide onto its face and finish lying down, softly
  if(this.hand){const h=this.hand,o=this.o;h.v.addScaledVector(h.p,-81*dt).addScaledVector(h.v,-18*dt);h.p.addScaledVector(h.v,dt);if(o){o.up=0;o.sv=(o.sv||0)+(-(o.sit||0)*52-(o.sv||0)*13.5)*dt;o.sit=cl((o.sit||0)+o.sv*dt);o.sw=(o.sw||0)*Math.exp(-dt*7)}if(this.state!=='paddle'&&this.state!=='ride'||h.p.length()+h.v.length()<.004&&!(o&&o.sit>.002)){this.hand=null;if(o&&this.state!=='out')o.sit=0}else this.pos.add(h.p)}}
 step_(dt,I){this.time+=dt;this.t=(this.t||0)+dt;W.t=this.t;if(this.state==='out'){this.sea(dt,I);this.shake*=Math.exp(-dt*5);return}
  if(this.brk&&(this.state==='paddle'||this.state==='ride')){const to=Math.min(this.x,W.xp)-40*this.k;if(W.xm>to&&this.x-W.xm<120)W.xm=Math.max(to,W.xm-12*this.k*dt)}const far=W.zc,z_=this.pos.z,b_=bend(this.x);this.z_=z_;this.b_=b_;W.zc+=W.c*dt*(this.state==='done'?this.place_.pool?mix(1,.55,ss(0,.9,this.end)):.55:1);this.train.step(dt,W.zc,W.H,this.x,0);
  W.H=this.tall(far);
  if(this.gr<1){const gr=this.gr,H=W.H;if(this.state==='paddle'&&this.f<-.35){W.H=H*gr;const z=surf(this.x,rowAt(this.x,this.f),this.p1).z;this.gr=Math.min(1,gr+dt*(this.low_?.012:.09));W.H=H*this.gr;this.stay(z)}else{this.gr=this.green>0?Math.max(gr,mix(this.gr0,1,Math.pow(1-this.green/this.green0,1.4))):Math.min(1,gr+dt*(this.low_?.012:.4));W.H=H*this.gr}} // it rises out of the deep as it comes, it never jumps
  this.peel+=(this.peelAt(this.time)-this.peel)*ex(1.4,dt);let pv=this.peel*this.k;
  if(this.state==='wipe'||this.state==='done')pv=8.4*this.k;
  if(this.state==='paddle'||this.state==='miss'){this.age+=dt;this.time=0;this.paddle(dt,I);this.shake*=Math.exp(-dt*5);return}
  // the wave waits a little for a rider who is far out on the shoulder, and never leaves one behind at once
  if(this.green>0||this.sw)pv=0;else if(this.mid)pv=Math.max(.6,(.42-this.a0)*W.Vp*W.g/this.midL)*(this.midT>this.midL?1.5:1);
  else if(this.state==='ride'){const d=this.a??0;pv+=ss(-1.6,-4.5,d)*3.2*this.k;pv*=1-(1-(this.deep||0))*(this.easy?.60:mix((Ride.hold-.05*(this.tough||0))*ss(0,.5,this.grace),Ride.work-.06*(this.tough||0),this.work||0))*ss(-1.7,.25,d);
   // it waits once, not forever: each time you get back out in front, it is ready to wait again
   this.grace=cl((this.grace??1)+dt*(d>-.1?-1/(Ride.wait-.4*(this.tough||0)):d<-.7?.28:0));
   if(this.free_>0){this.free_-=dt;pv*=mix(1,.30,ss(0,.7,this.free_))}
   if(!this.easy)pv*=1+(Ride.ramp+.02*(this.tough||0))*ss(7,26,this.time)}
  // caught while it was breaking: at first the curl runs right beside you
  if(this.brk&&this.state==='ride'&&!this.mid&&this.cT<3.2)pv=Math.max(pv,Math.cos(this.psi)*this.v+(-1.0-this.a)*W.Vp*W.g*1.1);
  W.xp+=pv*dt;W.pv+=(pv-W.pv)*ex(1.2,dt);
  const x_=this.x,f_=this.f,r_=this.state==='ride',m_=this.place_.pool&&r_&&this.mid?W.xm-this.x:null;
  if(this.state==='ride'&&I.jump&&!this.air&&(this.smk||this.cut||this.tt)&&!this.gearB.T.tail&&this.inTube<.35){/* A in the middle of a slash or a cutback still counts: up at the lip it takes you off, lower down it waits for the top */I.jump=0;const c_=this.a<(W.fat>.4?1.1:.15);if(this.smk&&this.f>.70&&c_){this.smk=null;this.launch(2.5*this.k,true,Math.max(this.load||0,.45))}else{this.jq=2.2;this.jl=.45;this.jp=0}}
  if(this.state==='ride')this.air?this.fly(dt,I):this.smk?this.smk.sl?this.slash(dt):this.smack(dt):this.cut?this.cutback(dt):this.mid?(this.middle(dt,I),this.mid&&this.state==='ride'&&this.mark(dt,1.7)):this.surf(dt,I);
  else if(this.state==='wipe')this.tumble(dt);
  else this.cruise(dt);
  if(m_!==null&&this.mid){const m=W.xm-this.x,q=cl(m,m_-9*dt,m_+9*dt)-m;W.xm+=q;W.xp+=q} /* and never in one step when you stand up */
  if(r_&&dt>0)this.vel_=[cl((this.x-x_)/dt,-12,12),cl((this.f-f_)/dt,-2,2)];
  if(PT.on&&this.state==='ride'&&!this.air&&!this.mid&&!this.sw&&PT.rock(this.pos.x,this.pos.z)<14)this.finish('out');/* the rocks are ahead: off the wave before them */
  if(this.place_.pool){const h=half(this.pos.z);if(this.state==='ride'&&!this.air&&!this.mid&&!this.sw&&h-Math.abs(this.x-W.lx)<4.2)this.finish('out');if(this.state!=='ride')this.x=cl(this.x,W.lx-h+1.4,W.lx+h-1.4)} // the wall comes before the end of the wave
  this.shake*=Math.exp(-dt*5)}
 // ---- paddling: match the speed of the wave so it lifts you instead of rolling under, then stand up while the face is steep
 paddle(dt,I){this.place(dt);const slog=this.weak*(1-.8*ss(.45,.95,this.hard));/* what the wave does not do for you on this board. Digging in a rhythm makes up for most of it */const left=cl((.55-this.f)/3.65);if(this.brk)this.edge(dt,-.75-.95*left);else if(this.state==='paddle'){const to=W.xm-(4.6+Math.max(11.4*left,this.swellOff()))*this.k*this.k;if(to>W.xp)W.xp+=(to-W.xp)*(this.fromOut?ex(2.4,dt):1);else if(this.top2&&W.xp>W.xm-2.8*this.k)W.xp+=Math.max(-4*this.k*dt,(W.xm-3*this.k-W.xp)*ex(2,dt))}else W.xp+=7*this.k*dt;
  // the nearer it gets, the harder you dig: nobody misses a wave for being one stroke short
  if(this.state==='paddle'&&this.f>-.6){const push=.7*(this.wants||I.pump>.4||this.strokes&&(this.restT||0)<1.3?1:.25)*(1-.8*slog)*ss(-.45,.35,this.f),aim=W.c*(this.easy?.84:.76);if(this.v<aim)this.v+=(aim-this.v)*ex(3.4*push,dt)} // the speed comes from the wave lifting the tail, not from your arms
  if(I.stroke&&this.state==='paddle'){I.stroke=0;if(this.age-(this.lastS||0)>.13){const pq=this.gearB.paddle,p=this.dig(this.age-(this.lastS||0));this.pull(p*pq);this.strokes++;this.stroke=1;this.lastS=this.age;this.say('stroke',this.hard)}}this.rest(dt,I.pump>.4);this.glide(dt);
  if(I.pump>.4&&this.state==='paddle'){this.v+=.6*dt*(1-this.v/(1.5*this.gearB.paddle*this.sea_));this.stroke=Math.max(this.stroke,.6)}
  this.stroke*=Math.exp(-dt*1.6);this.phaseS+=dt*(1.6+this.stroke*4.6*mix(.68,1,ss(0,.35,this.arms)));
  const er=this.gearB.early,down=(1-.75*slog)*9.81*this.steep*(.50+.5*er)*ss(-.05-er,.3-er,this.f);this.v+=(down-.42*this.v*ss(.5,0,this.steep)-.10*this.v)*dt;this.v=cl(this.v,.4,Math.max(5.2,9.5*this.k));this.v=Math.min(this.v,W.c*mix(.80,mix(.915,1.1,ss(.7,1,this.k)),ss(.05,.6,this.f)));
  // lie there too long and it goes on without you: nobody is carried along on their stomach all the way in
  if(this.f>.1&&!this.wants)this.late_=(this.late_||0)+dt;const w_=this.easy?4:2.8;if(this.late_>w_)this.v=Math.min(this.v,W.c*(1-.22*ss(w_,w_+1,this.late_)));
  // out in front of it you are where you are on the sea: the wave may stand up, bend or lean over, only paddling moves you
  if(this.state==='paddle'&&this.f<-.35)this.stay(this.z_+this.v*dt);else this.f+=((W.c-this.v)*dt+bend(this.x)-this.b_)/this.L;{const s_=cl(I.x||0,-1,1);if(this.hd_===undefined)this.hd_=this.psi;if(Math.abs(s_)>.15)this.hd_=cl(this.hd_-s_*1.1*dt,-2.35,-.8)}/* you point the board, and it stays there */this.psi+=(this.hd_+.04*Math.sin(this.age*3)-this.psi)*ex(3.4,dt);{const nx=this.x+Math.cos(this.psi)*this.v*.8*dt;if(this.brk)this.x=nx;else{this.x=nx;const d=nx-W.xm,l=cl(d,-3.5*this.k,3.5*this.k),m0=(d-l)*(this.fromOut?ex(3,dt):1),m=this.place_.pool&&this.fromOut?cl(m0,-8*dt,8*dt):m0;/* in the pool the peak comes over to you gently */if(this.fromOut){const b0=PT.on?bend(this.x):0;W.xm+=m;W.xp+=m;/* a wave that has not broken where you lie stays whole there: the white water it already had off to the side does not come over to you with the peak */if(!this.top2){const c_=W.xm+Math.abs(this.x-W.xm)-this.ug;if(W.xp>c_+.01){W.xp=c_;this.un_=1}if(this.un_&&this.state==='paddle'&&this.f<-.35){const t_=W.xm-(4.6+Math.max(11.4*left,this.swellOff()))*this.k*this.k;if(W.xp>t_)W.xp+=(t_-W.xp)*ex(2.4,dt)}}if(PT.on){W.zc+=b0-bend(this.x);}if((PT.on||this.un_)&&this.state==='paddle'&&this.f<-.35)this.stay(this.z_+this.v*dt)/* the peak comes over to you and the line swings straight. It turns about you: without this it dragged you up to 40 m along in a tenth of a second */}else this.x-=m}}this.psiV=0;this.lift=this.f;this.place(0);this.lean(dt);
  if(this.state==='miss'){this.end+=dt;return}
  if(this.steep>.12&&this.f>0&&!this.lifted){this.lifted=1;this.say('lifted')}
  if(I.jump){I.jump=0;if(!this.wants)this.say('ready');this.wants=1}if(this.wants&&this.f>=.12&&this.v>W.c*NEED*Math.sqrt(this.weak)){this.stand();return}
  if(W.zc>END&&this.state==='paddle'){this.state='miss';this.end=0;this.why='The wave ran out';this.say('miss',this.why);return}
  if(this.f>.985){this.state='miss';this.end=0;this.why=this.weak&&(this.strokes||this.wants)?'Too slow for it. Tap to paddle harder':!this.wants&&(this.restT||0)<1.4?'You never stood up':!this.strokes&&!this.wants?'You let it go':!((this.late_||0)>(this.easy?4:2.8))&&(this.restT||0)>1.4&&!this.wants?'You stopped paddling':this.v<3.2&&this.strokes<5?'The wave went under you':'You waited too long';this.say('miss',this.why)}}
 // two ways to paddle: held, it is an easy pace you can keep up. Tapped in a rhythm, you dig hard: faster every stroke, until your arms are empty
 // how much the sea lets you have: a calm day is easy going, in a storm every stroke fights the chop
 // what a stroke takes out of your arms: 1 on a calm day in small surf, up to 2.2 in a storm with big waves. In the pool there is no wind and no current, so next to nothing
 get toll_(){const S=this.state==='out'?this.o.S:this.swell;return this.place_&&this.place_.pool?.1:1+.75*ss(.35,1.7,S.rough)+.45*ss(1.4,5.5,S.h[1])+(Ride.rain?.12:0)}
 get sea_(){return mix(1,.66,ss(.55,1.8,(this.state==='out'?this.o.S:this.swell).rough))}
 // a long board has more glide in it, so every stroke goes further, on the way out too
 get swift(){return this.state==='out'?Math.pow(this.gearB.paddle,.8):1}
 pull(p){const top=(1.8+1.0*this.hard)*this.sea_*this.swift;p*=this.swift;this.pl=Math.min(.9,(this.pl||0)+Math.max(0,.82*p*this.sea_*(1-this.v/(top*1.12))))}
 glide(dt){const d=(this.pl||0)*ex(4.5,dt);this.pl=(this.pl||0)-d;this.v+=d}
 dig(gap){this.hard=gap>0&&gap<.62?Math.min(1,this.hard+.28):Math.max(.2,this.hard*.6);const p=(.62+.62*this.hard)*mix(.42,1,ss(0,.35,this.arms));this.arms=Math.max(0,this.arms-.0046*(.4+this.hard)*this.toll_);this.restT=0;return p}
 // resting brings them back: quickest lying still, slower at the easy pace, and slower again in rough water
 rest(dt,easy){this.restT=(this.restT||0)+dt;const q=dt/Math.sqrt(this.toll_);if(this.restT>.6){this.hard*=Math.exp(-dt*1.6);this.arms=Math.min(1,this.arms+q*(easy?.06:.12))}else this.arms=Math.min(1,this.arms+q*.006)}
 stand(){const f=this.f;this.lifted=0;this.wants=0;
  this.state='ride';this.time=0;this.mid=1;this.midT=0;this.midH=0;this.midL=this.easy?3.2:2.4;this.rollT=0;{// caught early, it still has to grow. The farther out you are the longer that takes, but never so long that you stand and wait
   const g=(this.zb-W.zc)/W.c,h=this.tall(W.zc);if(g>1.5){this.zb=W.zc+W.c*Math.min(6,1+.42*g);this.gr=Math.min(1,this.gr*h/this.tall(W.zc))}this.green=Math.max(0,(this.zb-W.zc)/W.c);this.green0=this.green;this.gr0=this.gr;if(!this.green)this.low_=0;this.sO=W.wall?5.6*ss(0,4.6,g):Math.max(0,Math.min(5.6,(W.xm-W.xp)/(this.k*this.k)-4.6))}this.side_=0;this.a0=Math.min(-.5,this.a);this.t0=this.age;this.pop=.55;this.drop=1;let q=[4.9,-1.0,.4,'Early takeoff'];if(f>=.40&&f<.80)q=[6.0,-1.2,.7,'Clean drop'];else if(f>=.80)q=[5.6,-1.35,1.1,'Late drop'];if(this.brk&&f<.8)q[3]='Caught the open face';
  this.v=q[0]*this.k*(1+.16*this.hard);this.takeoff=q[3];if(this.hard>.55){q[2]+=.4;this.dug=1}
  // right at the lip is late, not lost. Only the very last moment throws you over
  if(f>=.968&&!this.easy){this.crash('Too late, over the front');return}
  this.move(q[3],q[2]);this.say('stand',q[3])}
 // how far off breaking it still is: a swell out in deep water is a smooth green hill, and it stands up as it nears the place where it breaks
 swellOff(){const u=(this.zb-W.zc)/W.c;return W.wall?5.6*ss(0,4.6,u):5.6*(1-Math.pow(1-cl(u/4.6),1.6))}
 // ---- on your feet on a swell that has not broken yet. It rolls on, and you can swing left and right on it as often as you like
 rolling(dt,I){this.place(dt);const k=this.k,s=Math.abs(I.x||0)>.12?I.x:0,y=I.y||0;this.pop=Math.max(0,this.pop-dt);I.jump=0;this.rollT=(this.rollT||0)+dt;
  this.crouch=(this.crouch||0)+((I.crouch?1:0)-(this.crouch||0))*ex(9,dt);
  this.v+=(mix(6.4,8.0,cl(.5-y*.5+Math.abs(s)*.25))*k-this.v)*ex(1.3,dt);this.kickT=(this.kickT??9)+dt;if(I.tap){I.tap=0;if(this.kickT>.25){this.v+=.7*k;this.kickT=0;this.say('pump',.6)}}this.pump+=(Math.sin(Math.min(1,this.kickT/.42)*3.14)*(this.kickT<.42?1:0)-this.pump)*ex(12,dt);this.top=Math.max(this.top,this.v);
  const goal=y>.45?1.02:cl(.40+.12*Math.abs(s)-Math.max(0,-y)*.24,.12,.6),off=wrapPi(this.psi+Math.PI/2),aim=I.aim,hs=Math.sign(s);I.aim=0;
  // here too a full push to the side brings the board all the way round
  const hc=!aim&&this.pop<=.2?ss(.60,.90,Math.abs(s))*(1-ss(.50,.80,Math.abs(y))):0;this.hcT=hc>.4&&hs===this.hcS?(this.hcT||0)+dt:0;this.hcS=hs;const far=aim?0:ss(1.05,1.45,Math.abs(off)),hw=Math.max(hc*(this.green>1?1:0)*ss(.45,.75,this.hcT),far);this.hc=hc; /* held just before it breaks, it only picks your side */
  this.psiV+=(mix(cl((-s*.98-off)*4.6,-2.5,2.5)*(this.pop>.2?.3:1),-s*mix(3.4,mix(1.9,3.5,ss(.15,.90,this.hcT)),ss(.8,1.15,Math.abs(off))),hw)-this.psiV)*ex(11,dt);
  if(far>0&&this.f>.84&&Math.sin(this.psi)>-.1)this.psiV+=(Math.abs(this.psiV)>.3?Math.sign(this.psiV):Math.cos(this.psi)<0?1:-1)*ss(.84,1.0,this.f)*60*dt;this.psiV=cl(this.psiV,-7,7);this.psi=wrapPi(this.psi+this.psiV*dt);
  this.f+=mix((goal-this.f)*ex(this.pop>0?.9:y>.45?1.1:1.5,dt),this.v*Math.sin(this.psi)/this.L*dt+.25*ss(.2,-.2,this.f)*dt/k,far);if(far>0)this.f=cl(this.f,-.5,1);
  this.turnA=hc>.4?(this.turnA||0)+Math.abs(this.psiV)*dt:0;if(this.turnA>6.1){this.turns++;this.move('Carving 360',4.6);this.turnA=0}const dx=Math.cos(this.psi)*this.v*dt;this.x+=dx;W.xm=this.x;{const d=this.swellOff()-this.sO;this.sO+=(W.wall?d:Math.min(0,d))*ex(1.6,dt)}W.xp=W.xm-(4.6+this.sO)*k*k;this.side_+=(s-this.side_)*ex(3,dt);
  if(Math.abs(s)>.5)this.zb-=W.c*dt*(.75+.55*cl(this.green-1,0,2.5))*ss(.35,.9,this.rollT); // your mind is made up: it does not keep you waiting
  this.pts+=dt*.10;this.lean(dt);this.over=y>.6&&this.f>.86&&this.rollT>1.6?(this.over||0)+dt:0;if(this.over>.45){this.offV=0;this.finish('out');return}
  this.green=Math.max(0,(this.zb-W.zc)/W.c);if(this.green<=0&&Math.abs(off)>1.3&&(this.lateB=(this.lateB||0)+dt)<2.2){this.green=1e-3;this.zb=W.zc+1e-3*W.c} /* half way round: it lets you finish the turn */if(this.green<=0){this.lateB=0;this.turnA=0;this.a0=Math.min(-.5,phase(this.x));this.midT=0;this.midH=0;this.say('breaks')}}
 // ---- straight down the middle of the peak. The wave has no left or right yet: that is yours to choose, for about two seconds, even with the lip already throwing
 // ---- changing your mind: the stick held away from the wave takes you right round and across the peak, onto the other side of it
 other(I){const A_=this.turnA;if(this.x-W.xm>12*this.k){const a0=phase(this.x);W.xm=this.x-12*this.k;W.xp+=(a0-phase(this.x))*W.Vp*W.g} // the peak moves up close behind you first, with the water under the board left as it is
  this.brk=0;this.tube=0;this.mid=1;this.green=0;this.midT=0;this.sw=1e-3;this.turnA=A_;this.away=0;this.side_=0;this.a0=-.5;this.load=0;this.say('other')}
 cross(dt,I){this.place(dt);const k=this.k,s=Math.abs(I.x||0)>.12?I.x:0;this.sw+=dt;I.jump=0;I.aim=0;this.crouch=(this.crouch||0)+(.35-(this.crouch||0))*ex(6,dt);this.v+=(7.6*k-this.v)*ex(1.2,dt);
  // over the peak the board goes on turning only while you hold the stick, and it goes on pointing where you leave it
  const hs=Math.sign(s);this.hcT=Math.abs(s)>.6&&hs===this.hcS?(this.hcT||0)+dt:0;this.hcS=hs;this.psiV+=(-s*mix(1.9,3.6,ss(0,.6,this.hcT))-this.psiV)*ex(11,dt);this.psi=wrapPi(this.psi+this.psiV*dt);this.turnA=(this.turnA||0)+Math.abs(this.psiV)*dt;this.f+=(.40-this.f)*ex(1.8,dt);this.x+=Math.cos(this.psi)*this.v*dt;
  const g=W.Vp*W.g,d0=W.xp-W.xm,to=-.6*g,e=ex(3.6,dt);W.xm+=(this.x-W.xm)*ex(4.2,dt);W.xp=W.xm+d0+(to-d0)*e;this.danger=0;this.lean(dt);
  if(this.sw>.75&&W.xp-W.xm<.0){W.xm=this.x;if(W.xp-W.xm>-.35*g)W.xp=W.xm-.35*g;const dir=Math.cos(this.psi)<0?1:-1,A=this.turnA,v=this.psiV,T=this.hcT;this.sw=0;this.commit(dir,I);this.latch=this.set=0;this.psiV=dir>0?-v:v;this.hcT=T;this.hcS=dir>0?hs:-hs;this.turnA=A;this.turnDir=Math.sign(this.psiV)||1;if(dir>0)this.move('Switch',.55)}
  if(W.zc>END)this.finish('beach')}
 middle(dt,I){if(this.sw){this.cross(dt,I);return}if(this.green>0){this.rolling(dt,I);return}this.place(dt);const k=this.k,s=this.brk?this.place_.pool&&this.x<W.xm?1:-1/* away from where it broke */:Math.abs(I.x||0)>.12?I.x:0;this.midT+=dt;this.pop=Math.max(0,this.pop-dt);I.jump=0;
  this.crouch=(this.crouch||0)+((I.crouch?1:0)-(this.crouch||0))*ex(9,dt);this.v+=(mix(6.2,8.2,ss(0,1.6,this.midT))*k-this.v)*ex(1.6,dt);this.top=Math.max(this.top,this.v);
  const p0=this.psi,goal=mix(.40,.13,ss(.2,this.midL,this.midT));this.psi=wrapPi(this.psi+wrapPi(-Math.PI/2-s*.62-this.psi)*ex(this.pop>.2?1.5:5.5,dt));this.psiV=wrapPi(this.psi-p0)/Math.max(dt,1e-4);this.f+=(goal-this.f)*ex(this.pop>0?.7:1.5,dt);this.x+=Math.cos(this.psi)*this.v*.55*dt;
  this.midH=Math.abs(s)>.3&&this.pop<.30?this.midH+dt:0;this.side_+=(s-this.side_)*ex(3,dt);if(this.midH>.09){this.commit(s,I);return}
  this.danger=ss(.4,1,this.a);if(this.a>Math.min(1.05,W.land*.8)){if(this.brk)this.commit(s,I);else if(Math.abs(this.side_)>.12)this.commit(this.side_>0?1:-1,I);else{this.mid=0;this.crash('You went straight')}return}
  this.lean(dt);if(W.zc>END)this.finish('beach')}
 // the choice is made. Going the other way is the same wave in a mirror, so everything is turned over at once
 commit(s,I){if(s>0){if(this.onflip)this.onflip();else{Ride.flip=!Ride.flip;this.swell.air.x*=-1;this.mirror()}I.x=-(I.x||0)}const O=this.place_.other;if(O&&Ride.flip!==!!this.place_.right){this.ebb=PT.on?PT.other(this.swell):O.part*this.swell.run;this.sec=[[1.4,6.4]];for(let k=0;k<24;k++){const[a,b,c,d]=O.sec[k%2];this.sec.push([a+this.rnd()*b,(c+this.rnd()*d)*this.swell.pace])}}/* the shorter way along the reef: sections of its own, and it runs out into deep water */this.mid=0;this.latch=2.6;this.carve=0;this.pop=0;this.drop=0;this.set=.75;this.cT=0;this.away=0;this.free_=1.7;this.time=0;this.snapT=this.sprT=0;this.low=undefined;this.grace=1;this.flow=1;this.turnA=0;this.turnDir=1;this.danger=0;this.v=Math.max(this.v,7.4*this.k);this.say('side',Ride.flip?1:-1)}
 v0paddle(){return this.strokes<4}
 surf(dt,I){this.place(dt);this.cT+=dt;
  // a hand on the rail inside the barrel: the board holds its line and keeps pace with the curl, and nothing else you touch can throw you out of it. The stick only sets how high you sit.
  // After five seconds or so you slide out in front, clean. Let go any time. Until you do, the board will not leave the wave either
  const g_=I.grab>.3,a_=this.a,tl=this.tl=g_&&this.pop<=0&&(this.tl?a_>.12&&a_<W.land+1.5:!I.aim&&!(this.set>0)&&!(this.swell.fat>=.5)&&W.H>.7&&a_>.22&&a_<W.land+1.3&&Math.cos(this.psi)>.1&&this.f<.92)?1:0;
  if(tl&&!this.tlT)this.tlA=cl(a_,.6,1.1);this.tlT=tl?(this.tlT||0)+dt:0;this.tlU=g_&&(this.tlU||tl)?1:0;if(tl){this.tlF=.32+.15*cl(I.y||0,-1,1);const s_=I.stall;I.jump=I.tap=I.aim=0;I={x:0,y:0,pump:0,stall:0,grab:1,spin:0,crouch:0,snap:0,keys:I.keys};this.tlS=s_>.3?1:0}
  // changing your mind: push away from the wave right after choosing, before the first turn up it, and you go straight back over the peak. Once you are carving, an ordinary turn never does that:
  // it is a full cutback first, and only holding on for about two seconds takes you to the other side
  // after that you cross over only by riding there: turn right round, back to the peak, while it has not broken yet
  {if(!this.latch&&((I.x||0)<-.25||Math.abs(I.y||0)>.4))this.carve=1;const early=this.cT<3.5&&!this.brk&&!this.carve,on=(I.x||0)>.6&&Math.abs(I.y||0)<.75&&this.pop<=0&&this.inTube<.35,bk=Math.cos(this.psi)<-.3;this.away=on?this.away+dt:0;if((early&&this.a>-3.4&&this.away>.8||this.x-W.xm<1.6*this.k&&this.a<.9)&&bk&&W.zc<END-34*this.k){this.other(I);return}}
  // the push that chose the side is not yet a turn up the wave: it counts again once you ease off, or after a moment
  if(this.latch){this.latch=Math.max(0,this.latch-dt);if(Math.abs(I.x||0)<.3||Math.sign(I.x)!==-1)this.latch=0;else I.x=0}
  const {a,L,k}=this,TB=this.gearB.T,st=this.steep,S=this.swell,vn=this.v/k; // vn: speed as it would be on the reference wave, so every size rides the same way
  // ---- steering: up climbs the face, down drops down it. Pushing toward the wave or the beach does the same, so either reading of the screen works
  // crouch: hold to fold down low and load up, let go to spring. Low and tucked is also a little faster
  const TT=this.gearB.T.tail,hold=I.crouch&&!(TT&&this.inTube<.35)?1:0,AIR=W.fat>.4?1.1:.15/* under a lip that is already throwing nobody jumps: you would come up through the water. The jump waits until you are out in front of it */,can=this.inTube<.35&&!TT,hj=can&&(hold||this.jq>0)?1:0; /* hj: a jump is asked for, the button is down or was just let go. The top is open as far as AIR, where the lip is already pitching */
  // on a longboard the same button walks you up to the nose. You stay there while you hold it, and walk back when you let go, or steer down the wave. A turn round the tail waits until you are back there
  if(TT){I.jump=0;const w=I.crouch&&!hold&&!this.tt&&!this.tq&&this.pop<=0&&this.cT>.8&&Math.abs(this.psi)<1&&this.f>.10&&!I.aim;this.nw=cl((this.nw||0)+(w?1:this.tq?-1.7:-1)*dt);
   if(this.nw>.8&&this.a>-3.5){this.nt=(this.nt||0)+dt;this.pts+=dt*.9}else if(this.nw<.6&&this.nt){if(this.nt>.5)this.move('Nose ride',.4+.55*Math.min(6,this.nt),this.nt.toFixed(1)+' s');this.nt=0}}
  this.load=cl((this.load||0)+(hold?dt/.45:-dt/.18));this.crouch=(this.crouch||0)+(hold-(this.crouch||0))*ex(hold?9:13,dt);
  this.work=(this.work||0)+((Math.abs(I.x||0)>.3&&this.time<34?1:0)-(this.work||0))*ex(Math.abs(I.x||0)>.3?3:.7,dt); // someone who keeps turning gets a wave that waits for them
  // the move button, one press for one move. Out on the open shoulder it is a cutback. Anywhere else on the face the board goes up and slashes the top. Inside the barrel it does nothing
  if(!I.aim){const go=I.snap&&!this.mvH&&this.pop<=0&&this.cT>.5&&!(this.set>0)&&(TT||!I.crouch)&&!tl;if(!SLASH){if(!I.snap)this.mvH=0;else if(this.mvH===2)I.snap=0;else if(go&&a_<-2.1&&!(this.f>.6&&this.psi>.3&&a_>-3.4)&&this.f>-.3){this.mvH=2;this.cutStart();return}else this.mvH=1}else{this.mvH=I.snap?1:0;I.snap=0;
   if(TT){if(go&&!this.tt)this.tq=1;if(this.tq&&this.nw<.12){this.tq=0;if(a_<-2.1&&!(this.f>.6&&this.psi>.3&&a_>-3.4)&&this.f>-.3){this.cutStart();return}if(a_<.35&&this.f>-.3)this.tail(I)}}else
   if(go&&!this.mv){const high=this.f>.6&&this.psi>.3&&a_>-3.4;if(a_<-2.1&&!high&&this.f>-.3){this.cutStart();return}if(a_<.35&&this.f>-.3)this.mv=.001}
   if(this.mv){this.mv+=dt;if(this.mv>1.7||a_>.5||this.f<-.5)this.mv=0;else{this.v=Math.max(this.v,6.2*this.k);if(this.f>.70&&this.psi>-.35||this.f>.62&&this.psi>.32){this.mv=0;this.smackUp(a_>.2?mix(.96,.62,ss(.2,1.2,a_)):1.0,1);return}this.sy0=1;I={x:0,y:.6,pump:0,stall:0,grab:0,spin:0,crouch:0,snap:1,keys:I.keys}}}}}
  if(this.tt)I={x:0,y:0,pump:0,stall:0,grab:0,spin:0,crouch:0,snap:0,keys:I.keys};
  const aim=I.aim;I.aim=0;const snap=I.snap,sy=I.y||0,sx=-(I.x||0)*(sy>0?ss(.62,.96,Math.abs(I.x||0)/Math.max(sy,.01)):1), /* a thumb never pushes perfectly straight up: up to about 35 degrees to either side it still means up, whichever way you ride */
   c=sx*sy>=0?cl(sx+sy,-1,1):mix(sy,sx,ss(.12,.40,Math.abs(sx))),free=Math.abs(c)<.08,pump=I.pump>.2;let tgt;
  // the stick pushed right over to the side is a hard carve. There is no angle where it stops: the board keeps coming round for as long as you hold it,
  // all the way about if you like, and tighter the longer you hold. Let go while it points back at the curl and it goes on pointing there
  {const q=Math.abs(sx)>.6?Math.sign(sx):0;this.hcK=q&&q===this.hcQ?(this.hcK||0)+dt:0;this.hcQ=q} /* a key is always pushed all the way: a tap steers, a key held down carves hard */
  const hc=this.hc=!aim&&this.pop<=0&&!(this.set>0)&&!this.latch&&!((hold||this.jq>0)&&sx>0&&this.psi>-.5&&this.psi<1.9)/* folded down on the way up you are going to jump: the board runs at the lip, it does not carve round in a circle */?ss(.60,.90,Math.abs(sx))*(1-ss(.50,.80,Math.abs(sy)))*(I.keys?ss(.45,.65,this.hcK):1)*(sx>0&&!TB.spin?0:1)*(sx>0&&(END-W.zc)/W.c<7&&!((this.hcT||0)>.25)?0:1):0,u=this.stop_(mix(c,sx,hc)),hs=Math.sign(sx);this.hcT=hc>.4&&hs===this.hcS?(this.hcT||0)+dt:0;this.hcS=hs;
  const bk_=aim?0:ss(-.05,-.45,Math.cos(this.psi))*(this.pop<=0&&!(this.set>0)?1:0),hw=Math.max(hc,bk_);
  // speed made at the bottom and carried up with the stick held: the board is not going to stop at the lip, it is going to leave it
  if(this.f<.36)this.low=this.time;if(sy<.3)this.upA=0;const up_=(sy>.5&&sx>-.4&&hc<.45||sx>.45&&sy>-.3&&hc<.2)&&!hold&&!hj&&!snap&&!this.tlU; /* the stick held up, or up and toward the wave, or toward the wave: over the top is where you want to go. It only counts near the top: climbing the face is not a decision to leave */
  this.upT=up_&&this.time>.8&&this.f>(this.lim_||1)-.16?(this.upT||0)+dt*(sy>.5||(END-W.zc)/W.c<7?1:.55):0; // in the last seconds of the wave the stick pushed over to the wave is the way out too, not another 360
  const send=(hc>.4&&this.psi>1.15||bk_>.2?0:1)*ss(.62,.9,c)*ss(8.6,10.6,vn)*(this.time-(this.low??-9)<1.7?1:0)*(a<.15&&!this.tlU?1:0);this.hot=send;this.sendT=send>.5&&this.f>.6?.5:Math.max(0,(this.sendT||0)-dt);this.pop=Math.max(0,this.pop-dt);if(this.f<.22)this.drop=0; // the first half second is the push to your feet, then the drop
  if(this.pop>0)tgt=-1.15;else if(snap)tgt=(c>.08?88:-150)*D2R;
  else if(this.jq>0&&can&&(free&&this.psi>.3&&this.f>.2||this.f>.45&&this.psi>-1.7))tgt=1.05; /* let go of everything on the way up: the jump you asked for still goes to the top */
  else if(free){const f0=tl?this.tlF:a>.4?.30:.42;tgt=cl((f0-this.f)*(this.f<.1?2.2:1.3),-.34,this.f<.1?.7:.34)} // let go and the board finds its line across the face
  else if(c>0)tgt=c*mix(58,64,ss(.3,.8,sx))*D2R*(1-.86*ss(mix(.72,.56,ss(.3,.8,sx)),.95,this.f)*(1-Math.max(hold,hj))*(1-send)*(1-ss(.12,.34,this.upT)));   // the board levels out by itself near the top
  else{const lo=mix(.17,-.05,ss(-.45,-.8,sx));tgt=mix(0,c*68*D2R,ss(lo,mix(.55,.28,ss(-.45,-.8,sx)),this.f));if(this.f<lo)tgt=cl((lo-this.f)*2.2,0,.45);
   // leaning sideways, away from the wave, and holding it: the board keeps coming round, an easy cutback without the carve button
   this.lean_=!hc&&sx<-.55&&a<-.35?Math.min(1,(this.lean_||0)+dt/1.0):0;if(this.lean_>.4)tgt=mix(tgt,mix(-80,-132,ss(-.35,-1.0,a))*D2R,ss(.4,1,this.lean_)*ss(.0,.18,this.f))} // straight down at the top, then along the bottom with the speed you made
  // the board turns the way the stick is pushed, on every wave and in either stance, and it never swings back against the thumb.
  // At the bottom it holds its line out in front of the wave until you let go or turn up again
  if(this.pop<=0&&!snap&&sx<-.25&&tgt>this.psi){const lo=-mix(.72,1.05,ss(-.2,-1.6,a))*cl((-sx-.2)/.7);tgt=this.psi>lo?lo:this.psi}
  if(this.set>0){this.set-=dt;tgt=this.f<.2?.30:.08} // the first moment after the choice: swing off the bottom and set the line
  // a hand on the rail: the board tracks straighter and faster down the line, shrugs off the bumps, and turns less
  const rg=this.rg=this.pop<=0&&!snap?this.grabT*ss(-.55,.1,this.f):0;
  this.want=mix(tgt-this.psi,u*1.3,hw);const rate=(this.set>0?5.2:snap?6.1:mix(3.6,4.5,Math.abs(sx)))*mix(.55,1.1,ss(3,10,vn))*(I.stall>.3?1.12:1)*(this.front===false?(c>0?.94:1.05):1)*mix(1,TB.carve,hw)*(1-.5*(this.nw||0))*mix(1,1/k,.35)*(snap||free?1:mix(.55,1.12,Math.abs(c)))*this.gearB.turn(this.v)*(1-.34*rg);
  // a pump moves the board: the front foot pushes the nose down, then you stand tall and it climbs back. Only with the stick near the middle, your own steering always wins
  // A held down up there: folded under the lip you run along the top, ready to go, instead of sliding away down the face
  if(!hold||c<-.3)this.hT_=0;else if(!this.hW_&&can&&this.f>.62&&this.psi>-1.25)this.hT_=1;this.hW_=hold;if(this.hT_&&this.pop<=0&&this.f<.9)tgt=Math.max(tgt,.25+.9*(.9-this.f));
  {const e=this.kickT??9;if(FEEL.pump&&e<.80&&this.pk_&&!snap&&this.pop<=0&&!(this.set>0)&&Math.abs(sx)<.4&&hc<.1)tgt+=this.pk_*(e<.32?-.15*ss(0,.12,e):.16*ss(.80,.45,e))*(1-ss(.5,.9,Math.abs(sy)))}
  const low_=FEEL.calm*ss(.50,.24,this.f)*ss(5,8,vn)*(1-ss(.10,.45,hw))*(snap||this.set>0||this.pop>0?0:1)*ss(-.1,.35,tgt-this.psi),calm=1-.30*low_;
  let d=tgt-this.psi;const past=ss(.75,1.15,Math.abs(this.psi)),rr=snap?rate:mix(rate,mix(1.9*TB.carve,rate*.80,ss(.15,.90,this.hcT)),past),want_v=this.tt?this.tailV(dt):mix(cl(d*5.2,-rate,rate)*calm,u*rr,hw);this.psiV+=(want_v-this.psiV)*ex(snap?15:12.5,dt);
  // pumping: a quick push forward on the stick, or a tap on the pump button, unweights the board and sends it on. Keep a rhythm and it adds up
  this.kickT=(this.kickT??9)+dt;const push=sy>.55&&(this.sy0||0)<=.55||I.tap;this.sy0=sy;I.tap=0;if(push&&this.pop<=0&&this.kickT>.22){const place=Math.max(.45,ss(-.25,.2,this.f)*ss(-7,-2.4,a)),
    // your weight goes onto the front foot. High on the wave, with the board level or tipping down, that sends it down the face. At the bottom, coming round, it is the push that sends it back up. In between, or too soon after the last one, there is little to push against
    hi=ss(.24,.48,this.f)*ss(.45,.10,this.psi)*ss(-1.35,-.7,this.psi),lo_=ss(.50,.30,this.f)*ss(-.45,.05,this.psi)*ss(.05,.7,this.psiV),good=Math.max(hi,.85*lo_),rest=ss(.26,.72,this.kickT),
    q=FEEL.pump?mix(.25,3.2,good)*mix(.10,1,rest):this.kickT>.3&&this.kickT<1.05?1.3:.8,gn=q*1.05*place*(1-.85*ss(12.5,17,vn));this.good=good*rest;this.pk_=rest*ss(-.05,.2,this.f);this.v+=gn*k;this.kickT=0;this.kick=1;this.flow=cl((this.flow??1)+.35);this.say('pump',q*(1-.6*ss(12.5,17,vn)))}this.kick=(this.kick||0)*Math.exp(-dt*4.2);
  // the crest turns you back down; inside the barrel the wall is past vertical
  const lim=a>.2?mix(.96,.62,ss(.2,1.2,a)):1.0;
  const top_=this.psi>(hc>.4&&sx>0?.75:1.45); // already coming round the other way: over the top it goes, and down again
  if(this.f>lim-.16&&this.psi>-.2&&!(hj&&a<AIR)&&!(this.tt&&this.tt.s<0))this.psiV+=(top_?1:-1)*ss(lim-.16,lim+.02,this.f)*(7+vn*.55)*dt*7*(c>.2&&!snap?ss(.10,.75,this.psi):1)*(1-.9*send);this.psiV=cl(this.psiV,-7.2,top_?5.6:7.2);
  if(this.sk_){const S=this.sk_;S.t+=dt;/* loose until it grips: it turns less and loses a little speed */const g=mix(.30,1,ss(.10,.75,S.t));this.psiV*=g;this.v*=Math.exp(-dt*1.1*Math.abs(this.slide||0));if(S.t>1.5)this.sk_=null}this.psi+=this.psiV*dt;this.psi=wrapPi(this.psi);
  const turning=this.psiV;const sp=Math.sin(this.psi),cp=Math.cos(this.psi);
  // ---- forces along the board. Going down the steep part is the engine: that is where a surfer's speed comes from
  const g=9.81,grav=-g*st*sp*(sp<0?(this.drop?1.75:1.25):.50),trim=(.45+.55*ss(.05,.6,st))*ss(-.6,.20,this.f)*(.5+.5*Math.max(0,cp))*ss(-7,-2.2,a);
  // a board only keeps its speed while someone works it: turns and pumps keep it alive, standing still lets it go slack
  if(this.comboT>0)this.comboT-=dt;else this.combo=0;this.pts+=dt*.09*ss(6,12,vn); // every second at speed counts for something
  this.flow=this.easy?1:cl((this.flow??1)+dt*(Math.abs(this.psiV)>.45?.9:pump?.22:0)-dt*(.17+.02*(this.tough||0))*(1-mix(.8,.35,this.inTube)*rg));
  let drive=4.15*trim*this.gearB.glide(k)*mix(Ride.slack,1,ss(0,.6,this.flow));
  drive+=rg*mix(2.0,.35,this.inTube)*trim*Math.max(0,cp)*(1-I.stall);
  const back=I.stall,fwd=cl(-c,0,1)*ss(.2,.6,this.f);this.back=back;this.fwd=fwd;
  // leaning on the rail out of the bottom of the wave turns that speed into drive back up the face
  if(this.psiV>.2&&this.f<.45)drive+=3.2*Math.min(1,this.psiV/1.6)*ss(4,8,vn);
  // the barrel is a choice: slow down to let it come over you. Otherwise the wave gives you room
  this.deep=back>.3||tl?1:Math.max(0,(this.deep||0)-dt/(this.inTube>.5?6:2.0));
  // pumping: compress low on the face, release as you climb
  if(pump){this.pumpT+=dt*(1.5+vn*.06);const ph=Math.sin(this.pumpT*6.283);drive+=I.pump*4.3*Math.max(.40,trim)*(.75+.5*ph);this.pump+=((.5+.5*ph)*I.pump-this.pump)*ex(12,dt)}else this.pump+=(Math.sin(Math.min(1,this.kickT/.42)*3.14)*(this.kickT<.42?1:0)-this.pump)*ex(this.kickT<.42?16:6,dt);
  let drag=.034*vn*vn*(1-.10*this.crouch)+Math.abs(turning)*.18*Math.sqrt(vn)*(snap?1.25:.8)+back*(1.6+vn*.42)+(1-ss(-.05,.12,this.f))*.055*vn+S.bump*.35*(1-rg);
  if(tl){const at=mix(this.tlS?1.25:this.tlA,-.1,ss(5,8.5,this.tlT)),to=(W.pv+(a-at)*W.Vp*W.g*1.1)/Math.max(.6,cp);this.v+=cl((to-this.v)*5,-9*k,9*k)*dt}else
  this.v=Math.max(1.6*k,this.v+(drive+grav-drag)*dt);this.top=Math.max(this.top,this.v);
  this.x+=this.v*cp*dt;if(this.sv){this.x+=this.sv*dt;this.sv=this.sv<.2?0:this.sv*Math.exp(-dt*10)} /* out of a snap: the drift along the wave runs out, it does not stop dead */
  let df=this.v*sp/L;if(df<0)df*=1-.93*ss(-.02,-.32,this.f);if(a>.3&&this.f<.6)df+=.05*ss(.3,1.2,a)/k; // drawn up into the pit
  df+=.42*ss(.12,-.25,this.f)*(sp>-.78?1:.3)/k; // out on the flat, the wave catches up with you
  if(this.pop>0)df=df*.35+(.80-this.f)*2.2;else if(this.drop&&df<0)df*=.72;
  const f0_=this.f;this.f+=df*dt;this.f=Math.max(-1.1,this.f);
   // ---- hitting the lip: climb hard, and near the top turn it back down, with the stick or the turn button. The board goes all the way up, smacks the top, and whips round
  if(this.f>.64&&this.psi>.32&&this.v*sp/k>2.3&&!hold&&!(this.jq>0)&&(c<-.15||snap&&!(hc>.4&&sx>0))&&this.psi<1.9&&a>-3.5&&a<.5&&this.pop<=0&&this.cT>1&&!(this.time-(this.snapT||-9)<.9)){if(TB.slash){this.smackUp(lim);return}if(!this.tt)this.tail({x:0,y:-1})}
  // ---- the lip
  const climbing=this.v*sp,cn=climbing/k;
  this.jq=Math.max(0,(this.jq||0)-dt);if(hold||!can||this.pop>0||c<-.3&&this.f<.5)this.jq=0;
  if(this.jq>0){this.jp=Math.max(this.jp,cn);if(a<AIR&&this.psi>-.35&&(this.f>lim-.14||this.f>.52&&this.jp>1.5&&(cn<1.15||this.psi<.6))){this.jq=0;this.launch(Math.max(climbing,0),true,this.jl);return}}
  // the button still down at the top: it does not wait for the perfect moment
  this.topT=hold&&can&&this.f>lim-.10&&this.psi>-.1?(this.topT||0)+dt:0;if(this.topT>.28&&a<AIR&&this.pop<=0){this.launch(Math.max(climbing,0),true,this.load);return}
  if(I.jump){I.jump=0;const q=this.load0??this.load;if(can&&this.pop<=0&&a<AIR){
    if(this.f>lim-.14&&this.psi>-.35||this.f>lim-.30&&this.psi>-.95&&this.psi<1.9){this.launch(Math.max(climbing,0),true,Math.max(q,.35));return}
    this.jq=2.2;this.jl=Math.max(q,.35);this.jp=cn /* let go, or only tapped, before the top: the jump comes at the top */}
   {
   if(q>.25&&this.pop<=0&&this.time-(this.sprT||0)>.7){this.sprT=this.time;const g_=q*(this.psiV>.1||c>0?1:.55)*ss(1.05,.3,this.f);this.v+=1.35*g_*k;this.spring=1;this.say('spring',g_)}}}
  if(hold)this.load0=this.load;else this.load0=0;this.spring=(this.spring||0)*Math.exp(-dt*5);
  if(this.f>lim){if(a>.55&&(snap||hc>.4&&!hj)&&cn>2.6){this.crash('Hit by the lip');return} // only a hard turn under a falling lip is punished. The crouch never is: inside the barrel it just keeps you low
   if(this.upA&&up_&&send>.5&&cn>4.6){this.over=1;this.offV=cl(climbing*.12,0,1);this.turnA=0;this.finish('out');return} // flew off the top, came down with the stick still up: the second time you go over, you do not fly again
   if(cn>3.4&&a<AIR&&hold&&can){this.launch(climbing,true,this.load);return} // only a crouch gets you into the air. Without one you ride over the top, however fast you come up
   this.f=Math.max(lim,f0_-.5*dt);if(this.psi>0&&!(up_&&a<.40)){if(top_)this.psi=Math.PI-(Math.PI-this.psi)*Math.exp(-dt*4);else this.psi*=Math.exp(-dt*4);if(cn>3){this.lipHit(climbing)}}}
  // over the top: keep holding up at the crest of the open wave and you ride out the back
  const last=W.zc>END-60*k;this.lim_=lim;this.over=this.upT>1.1&&!top_&&this.f>lim-.06&&a<(W.fat>.4?.40:-.10)&&this.psi>-.2?1:0/* the top holds you: you run along under the lip until you have clearly pushed on for more than a second. Where the lip is already throwing there is no way out through it */;if(this.over){this.offV=cl(climbing*.12,0,1);this.turnA=0;this.finish('out');return}
  // ---- turns are judged on speed, how far round, and how high on the wave
  if(Math.sign(turning)!==this.turnDir&&Math.abs(turning)>.35){this.endTurn();this.turnDir=Math.sign(turning);this.turnA=0;this.turnV=0;this.turnF=0}
  this.turnA+=Math.abs(turning)*dt;this.turnV=Math.max(this.turnV||0,vn);this.turnF=Math.max(this.turnF||0,this.f);if(snap)this.turnSnap=1;if(this.turnA>6.1){this.turns++;this.move('Carving 360',(3.2+.35*vn)*mix(.8,1.15,ss(1,3,W.H)));this.turnA=0}
  // ---- the barrel
  /* on a wave too small to stand up in, the lip comes down at head height: fold down under it in good time, or the head sticks out through the curtain */
  {let w=0;if(a>.05&&W.H<1.9&&W.H>.8&&S.fat<.5){const t=W.cast*Math.min((W.wall?a:lean(a))+.25,TLAND),z=(this.pos.z-W.zc-bend(this.x)+.35)/W.H;if(t>.05&&z>0&&z<t+.15){const q=Math.min(z,t)/W.cast;w=ss(1.62,1.25,(1+LIPVY*q-.5*q*q)*W.H-this.pos.y)}}this.tuck=(this.tuck||0)+(w-(this.tuck||0))*ex(w>(this.tuck||0)?9:3.5,dt)}
  const inside=S.fat<.5&&W.H>1.55&&a>.55&&a<W.land+1.5&&this.f>-.05&&this.f<.8;this.inTube+=((inside?1:0)-this.inTube)*ex(5,dt);
  if(inside){if(!this.tube){this.say('tubeIn');this.tubeRg=0}this.tubeRg+=rg*dt;this.tube+=dt;this.tubeTotal+=dt;this.comboT=Math.max(this.comboT,2.5);if(this.tube>this.tick+.35){this.tick=this.tube;this.say('tick',this.tube)}this.pts+=dt*(1.9+a*.9)*mix(.35,1,Math.max(this.flow,this.deep||0));this.tubeBest=Math.max(this.tubeBest,this.tube)}
  else if(this.tube&&a<.35){if(this.tube>.55){const h=this.tubeRg>this.tube*.45;this.move((this.tube>3?'Deep barrel':this.tube>1.5?'Barrel':'Cover-up')+(h?', rail in hand':''),this.tube*(h?.65:.55),this.tube.toFixed(1)+' s');this.say('spit',this.tube)}this.tube=0;this.tick=0}
  // ---- the whitewater behind
  this.danger=ss(W.land+.1,W.land+1.35,a);if(a>W.land+.7)this.v+=dt*1.3; // the foam ball gives a last shove
  // you may turn back into it. Small whitewater lets you bounce off and come out again, big whitewater does not
  this.bkT=sp>-2&&cp<-.2?1.6:Math.max(0,(this.bkT||0)-dt);if(a>W.land+1.1)this.foam_=(this.foam_||0)+dt*(vn<4.5?1.8:1);else this.foam_=Math.max(0,(this.foam_||0)-dt*2);
  const thru=this.bkT>0&&a<W.land+4&&this.foam_<mix(1.7,.55,ss(1,3,W.H))*(this.easy?1.35:1)*(1+.3*rg);if(this.foam_>0&&this.bkT>0)this.shake=Math.max(this.shake,.18);
  if(a>W.land+1.55+.12*rg&&!thru){this.crash(this.tube>.8?'The barrel closed':'The whitewater caught you');return}
  if(vn<2.6&&this.f>.35&&a>-1.2){this.slow=(this.slow||0)+dt;if(this.slow>.8){this.crash('Too slow');return}}else this.slow=0;
  this.grabT+=((I.grab>.3?1:0)-this.grabT)*ex(10,dt);
  this.lean(dt);this.mark(dt,1);
  if(W.zc>END)this.finish('beach');else if(this.ebb&&this.time>this.ebb+4.2)this.finish('out')}
 // a fish holds on with two long fins and no middle one: in a hard turn the tail drifts out
 skid_(dt){const T_=this.gearB.T,on=this.state==='ride'&&!this.air&&!this.smk;const w=on&&T_.skid&&(this.hc||0)>.4?Math.sign(this.psiV)*.34*ss(1.2,2.6,Math.abs(this.psiV)):0;this.sd_=(this.sd_||0)+(w-(this.sd_||0))*ex(5,dt);
  this.up2=!on||!T_.tail?0:this.tt?.35*ss(0,.35,this.tt.t/this.tt.T)*ss(1,.70,this.tt.t/this.tt.T):this.cut?.26*this.cut.u:.20*(this.hc||0)*ss(.8,1.5,Math.abs(this.psiV));return this.sd_}
 lean(dt){ // board angles: the nose follows the line, the rail goes in with the turn
  const v=this.v/this.k,up_=this.state==='ride'&&this.gearB.T.tail?ss(0,.7,(this.up2||0)/.35):0,raw=this.psiV*v/9.81*.74*(1-.65*up_)/* round its tail a longboard swings flat, and you stay standing over it */,cen=this.cut?cl(raw,-.58,.62):cl(raw,-.80,.88);this.roll+=(cen-this.roll)*ex(9,dt);
  // a hard turn puts the board further over than the surfer: up to about 75 degrees, with the body staying over it
  const eg=FEEL.edge&&this.state==='ride'&&!this.air?Math.sign(raw)*(this.cut?.26:.44)*ss(.95,1.9,Math.abs(raw))*mix(ss(.22,.55,this.f),1,ss(.2,.6,this.hc||0)):0;this.railE=(this.railE||0)+(eg-(this.railE||0))*ex(8,dt);
  const S_=this.state==='ride'?this.sk_:this.sk_=null,yw=this.psi+(this.slide=S_?S_.rv?S_.a*Math.exp(-6*S_.t*S_.t-1.2*S_.t):S_.a*Math.exp(-3.1*S_.t)*Math.cos(3.4*S_.t):0)+this.skid_(dt);const f=this.tx.clone().multiplyScalar(Math.cos(yw)).addScaledVector(this.ts,Math.sin(yw));
  // the water runs up the face, so a board held level still points a little down it
  const dn=.26*this.steep*Math.max(0,Math.cos(this.psi));f.addScaledVector(this.ts,-dn).normalize();
  // lying down at the very top the face is straight down. The board hangs out over it, it never stands on its nose
  if(this.state==='paddle'||this.state==='miss'){const m=mix(.92,.6,ss(.72,.93,this.f)),h=Math.hypot(f.x,f.z);if(f.y<-m&&h>1e-4){const q=Math.sqrt(1-m*m)/h;f.set(f.x*q,-m,f.z*q)}}
  const n=this.n.clone().lerp(V(0,1,0),mix(.10,.62,this.steep*this.steep)+.24*up_).normalize();
  const s=V().crossVectors(f,n).normalize();n.crossVectors(s,f).normalize();let ge=1;if(this.railE){const y_=q=>n.y*Math.cos(this.roll+q)-s.y*Math.sin(this.roll+q);for(let i=0;i<10&&y_(this.railE*ge)<.30;i++)ge-=.1}ge=this.railG=(this.railG??1)+(ge-(this.railG??1))*ex(12,dt);const r=this.roll+(this.railE||0)*ge; /* never so far that the surfer hangs upside down on a steep face */n.multiplyScalar(Math.cos(r)).addScaledVector(s,-Math.sin(r));s.crossVectors(f,n).normalize();
  const k=ex(16,dt||.1);this.fw.lerp(f,k).normalize();this.up.lerp(n,k).normalize()}
 // a board that does not come all the way round: it stops pointing back at the foam, and from there it only turns back the way it came
 stop_(u){return this.gearB.T.spin?u:u<0?u*ss(this.gearB.T.back,this.gearB.T.back+.55,this.psi):u*(this.psi>1.2?ss(1.75,1.35,this.psi):1)}
 // a longboard turns round its tail: weight on the back foot, the nose comes up, and it swings about a quarter of the way round in a second. Climbing or high up it turns down, at the bottom or going down it turns up. In between the stick says which
 tail(I){const y=I.y||0,x=-(I.x||0),w=this.psi>.35||this.f>.65?-1:this.psi<-.5||this.f<.25?1:Math.abs(y)>.35?Math.sign(y):Math.abs(x)>.35?Math.sign(x):this.f>.45?-1:1,to=w>0?cl(this.psi+1.57,.35,1.05):cl(this.psi-1.57,-1.30,-.30),A=to-this.psi;if(A*w<.25)return;this.tt={t:0,T:Math.max(.55,1.1*Math.abs(A)/1.57),A,s:w};this.endTurn();this.turnA=0;this.say('spring',.15)}
 tailV(dt){const t=this.tt;t.t+=dt;const u=t.t/t.T;if(u>=1||t.s>0&&this.f>.90){this.tt=null;if(u>=.8){this.turns++;this.move('Tail turn',.5+.55*Math.abs(t.A)/1.57)}return this.psiV}/* slow in, slow out */return t.A/t.T*1.5*(ss(0,.28,u)*ss(1,.72,u))/1.08}
 cutStart(){this.turnA=this.turnV=this.turnF=0;this.over=0;this.load=0;this.free_=Math.max(this.free_||0,1.5);this.cut={t:0,q:this.psi,w:0,f0:this.f,v0:Math.max(this.v,7*this.k),back:0,hold:0,u:0};this.say('cut',0)}
 // a cutback: down and all the way round until the nose points up at the foam, off it, and round the other way to go on down the line
 cutback(dt){this.place(dt);this.cT+=dt;const C=this.cut,k=this.k,r=mix(1,1/k,.35),p0=this.psi;C.t+=dt;const far=-3.42,E_=ss(1,2.8,this.gearB.T.cut),near=this.a>-1.0-1.2*E_,sl=1/this.gearB.T.cut,sr=mix(1,sl,.92);
  if(!C.back){const w=C.q>far+.02&&!(near&&C.q<-2.3+.7*E_)?-4.0*sl*r*mix(.75,1,ss(0,.25,C.t)):0;C.w+=(w-C.w)*ex(9,dt);C.hold+=C.q<far+.35?dt:0;if(C.q<-2.3+.7*E_&&(near||C.hold>.55)){C.back=1;C.t1=C.t;this.shake=Math.max(this.shake,.22);this.say('cut',1)}}
  else C.w+=((C.q<-.15?4.3*sr*r*mix(1,.45,ss(-.9,-.15,C.q)):0)-C.w)*ex(8,dt);
  C.q+=C.w*dt;C.u=cl(C.back?1-ss(-2.7,-.6,C.q):ss(.1,-1.5,C.q));this.psi=wrapPi(C.q);this.psiV=C.w;this.want=C.w/4;
  // it sinks through the turn, climbs a little toward the foam, and drops back down off it with the speed it lost
  const go=C.back?ss(-1.0,-.2,C.q):0,to=C.back?mix(.50,.34,go):mix(Math.min(C.f0,.62),.30,ss(-.3,-1.9,C.q))+.24*ss(-2.5,far,C.q);this.f+=cl((to-this.f)*3.4,-.75,.75)*dt;
  this.v+=((C.back?mix(.80,.98,go):mix(1,.78,C.u))*C.v0-this.v)*ex(4,dt);this.x+=Math.cos(C.q)*this.v*(Math.cos(C.q)<0?.72:.95)*dt;
  this.crouch*=Math.exp(-dt*8);this.pump*=Math.exp(-dt*8);this.grabT*=Math.exp(-dt*9);this.rg=0;this.danger=0;this.flow=1;this.inTube*=Math.exp(-dt*5);if(this.comboT>0)this.comboT-=dt;
  this.lean(dt);this.mark(dt,1);
  if(this.a>this.swell.fat*0+W.land+1.3){this.cut=null;this.crash('The whitewater caught you');return}
  if(W.zc>END){this.cut=null;this.finish('beach');return}
  if(C.back&&C.q>-.32||C.t>4.5*(1+.5*(this.gearB.T.cut-1))){this.cut=null;this.turnDir=1;this.turnA=this.turnV=this.turnF=0;this.low=undefined;this.turns++;this.move('Cutback',1.5+.9*ss(.7,1.5,this.k)+.5*ss(-1.9,-.9,C.a1??this.a))}else if(C.back&&C.a1===undefined)C.a1=this.a}
 smackUp(lim,sl){if(sl)this.turnA=0;this.endTurn();this.turnA=0;this.over=0;this.load=0;const vn=this.v/this.k,cn=vn*Math.sin(this.psi),q=cl((cn-2.3)/5.5);this.snapT=this.time;this.free_=Math.max(this.free_||0,1.1);
  this.smk={t:0,sl:sl?1:0,T1:cl((lim+.02-this.f)*this.L/Math.max(5*this.k,this.v*.95),.09,.34),f0:this.f,lim,psi0:this.psi,v0:this.v,q:sl?.55+.45*q:q,hit:0,n:sl?'Slash':this.a>-.55?'Re-entry':vn>11.5?'Fins-free snap':'Off the lip'}}
 slash(dt){const S=this.smk,k=Math.min(1.15,.55+.45*this.k)*(.85+.35*S.q),p0=this.psi;S.t+=dt;this.cT+=dt;let vx;
  if(S.t<S.T1){const u=S.t/S.T1;this.psi=S.psi0+(1.50-S.psi0)*u*u*(3-2*u);this.f=mix(S.f0,S.lim,u*(1.35-.35*u));vx=.42;S.lev=.12;S.tilt=0;S.up=slt('up',0)*k*u}
  else{const TB=this.gearB.T,tq=S.t-S.T1,t=S.tw=tq<.30*TB.whip?tq/TB.whip:tq-.30*(TB.whip-1),TE=SLT.t[SLT.t.length-1],e0=1-ss(0,.09,t);if(!S.hit){S.hit=1;S.p1=this.psi;S.f1=this.f}if(!S.thr&&t>.03){S.thr=1;this.say('smack',{q:S.q,n:S.n,sl:1});this.shake=Math.max(this.shake,.45+.4*S.q)} // the spray leaves when the tail comes through the lip, not when the nose comes over
   {const q=slt('psi',t);this.psi=q<0?q*TB.far:q}S.sd=-.5*TB.skid*ss(.14,.32,t)*ss(1.05,.5,t);this.psi+=(S.p1-SLT.psi[0])*e0;this.f=mix(S.lim,.10,slt('drop',t))+(S.f1-S.lim)*e0;S.up=slt('up',t)*k;S.lev=slt('lev',t);S.tilt=slt('tilt',t);S.w=cl(t/TE);vx=mix(.40,.85,ss(.30,.85,t))}
  this.place(dt);
  // at the top the board goes on the way the face threw it, up into the air, not along the flat top of the wave
  const hi=S.hit?1-ss(.34,.60,S.t-S.T1):ss(.55,1,this.f);if(hi>.001){const h=Math.hypot(this.ts.x,this.ts.z)||1,e=1.18,D=S.hd||(S.hd=[this.ts.x/h,this.ts.z/h]),sg=D[0]*this.ts.x+D[1]*this.ts.z<0?0:1,qd=ex(18,dt)*sg;/* right on the crest the slope turns over from one picture to the next: the board keeps the way it was thrown */D[0]+=(this.ts.x/h-D[0])*qd;D[1]+=(this.ts.z/h-D[1])*qd;const dl=Math.hypot(D[0],D[1])||1,s=V(D[0]/dl*Math.cos(e),Math.sin(e),D[1]/dl*Math.cos(e));this.ts.lerp(s,hi).normalize();this.tx.set(1,0,0).addScaledVector(this.ts,-this.ts.x).normalize();this.n.crossVectors(this.tx,this.ts).normalize()}
  this.pos.addScaledVector(this.ts,S.up);this.lipT=S.hit?cl(S.up/(.6*k)):0;
  this.psiV=(this.psi-p0)/Math.max(dt,1e-4);this.x+=S.v0*vx*dt;this.danger=0;this.crouch*=Math.exp(-dt*8);this.pump*=Math.exp(-dt*8);this.grabT*=Math.exp(-dt*9);this.rg=0;this.want=S.hit?-1:.4;this.inTube*=Math.exp(-dt*5);if(this.comboT>0)this.comboT-=dt;
  // its own tilt: the turn is in the table, not worked out from the speed
  {const f=this.tx.clone().multiplyScalar(Math.cos(this.psi+(S.sd||0))).addScaledVector(this.ts,Math.sin(this.psi+(S.sd||0))).normalize(),n=this.n.clone().lerp(V(0,1,0),S.lev).normalize(),s=V().crossVectors(f,n).normalize();n.crossVectors(s,f).normalize();this.roll+=((S.tilt||0)-this.roll)*ex(40,dt);this.railE=0;n.multiplyScalar(Math.cos(this.roll)).addScaledVector(s,-Math.sin(this.roll));const q=ex(40,dt);this.fw.lerp(f,q).normalize();this.up.lerp(n,q).normalize()}
  this.mark(dt,S.up>.12?0:1);
  if(S.hit&&S.w>=1){this.smk=null;this.lipT=0;this.v=Math.max(S.v0*.92,7.2*this.k);this.sv=S.v0*.5;this.psiV=0;this.snapT=this.time;this.turnDir=-1;this.turnA=this.turnV=this.turnF=0;this.flow=1;this.low=undefined;this.latch_=.4;this.turns++;this.move(S.n,1.35+1.5*S.q+.55*ss(-1.8,-.1,this.a))}}
 smack(dt){this.place(dt);this.cT+=dt;const S=this.smk,k=this.k,p0=this.psi;S.t+=dt;const T2=S.sl?.60:.46;let vx;
  if(S.t<S.T1){const u=S.t/S.T1;this.psi+=(1.30-this.psi)*ex(13,dt);this.f=mix(S.f0,S.lim+.01,u*(1.45-.45*u));vx=.62}
  else{const w=cl((S.t-S.T1)/T2);if(!S.hit){S.hit=1;S.dn=cl(Math.max(S.v0*.92,7.2*k)/this.L*T2*.65,.3,.58); /* it comes down at the speed the ride goes on with, and as far as it always did */S.psi1=this.psi;this.say('smack',{q:S.q,n:S.n,sl:S.sl});this.shake=Math.max(this.shake,.45+.4*S.q)}
   const e=w*w*(3-2*w),u=Math.max(0,(w-.35)/.65);this.psi=mix(S.psi1,-1.62,e);this.f=S.lim+.01+.035*Math.sin(Math.min(1,w*1.5)*Math.PI)*ss(1,.5,w)-u*u*(.17*(3-2*u)-S.dn*(1-u));vx=mix(.55,.30,Math.sin(w*Math.PI));S.w=w}
  this.lipT=S.hit?Math.sin(Math.PI*Math.min(1,S.w*1.15)):0;this.pos.y+=.16*this.lipT*Math.min(1,k);
  this.psiV=(this.psi-p0)/Math.max(dt,1e-4);this.x+=S.v0*vx*dt;this.danger=0;this.crouch*=Math.exp(-dt*8);this.pump*=Math.exp(-dt*8);this.grabT*=Math.exp(-dt*9);this.rg=0;this.want=S.hit?-1:.4;this.inTube*=Math.exp(-dt*5);if(this.comboT>0)this.comboT-=dt;
  this.lean(dt);this.mark(dt,1);
  if(S.hit&&S.w>=1){this.smk=null;this.lipT=0;this.v=Math.max(S.v0*.92,7.2*k);this.sv=S.v0*.5;this.psi=-1.5;this.psiV=-1.2;this.snapT=this.time;this.turnDir=-1;this.turnA=this.turnV=this.turnF=0;this.flow=1;this.low=undefined;this.latch_=.4;this.turns++;this.move(S.n,.85+.5*S.sl+1.5*S.q+.55*ss(-1.8,-.1,this.a))}}
 lipHit(c){if(this.snapT>0&&this.time-this.snapT<.7)return;this.snapT=this.time;this.say('lip',c);this.shake=Math.max(this.shake,.35)}
 endTurn(){const A=this.turnA,v=this.turnV||0,f=this.turnF||0;if(A>1.35&&v>6.2){const q=(A-.9)*(v/9)*(.55+.75*cl(f))*(this.turnSnap?1.2:1);let n='';if(this.turnDir<0&&f>.8)n='Top turn';else if(A>2.5&&this.a<-.9)n='Cutback';else if(this.turnDir>0&&f<.75&&A>1.6)n='Bottom turn';else if(A>2)n='Carve';if(n){this.turns++;this.move(n,q*(n==='Bottom turn'?.28:.62));}}this.turnSnap=0}
 // different tricks linked without a pause are worth more and more. The same one again is worth a little less each time
 move(n,p,extra=''){let same=0;for(const m of this.moves)if(m[0]===n)same++;p*=Math.max(.30,Math.pow(this.place_.rep||.76,same));if(p>.2||n==='Bottom turn'){this.combo=this.comboT>0?n===this.last?this.combo:Math.min(8,this.combo+1):1;this.comboT=4.6;this.last=n}const mult=1+.15*Math.max(0,this.combo-1);p*=mult;this.moves.push([n,p]);this.best=Math.max(this.best||0,this.combo);this.pts+=p;if(Math.floor(this.pts/10)>this.mile){this.mile=Math.floor(this.pts/10);this.say('mile',this.mile)}this.say('move',{n,p,extra,combo:this.combo,mult})}
 get points(){return Math.round(this.pts*20)*5}
 // how high: mostly the speed you climbed with, and a crouch let go at the top adds the rest. Aimed so that the wave is there again when you come down
 crest(x){let t=-9;const p2_=this.p2_||(this.p2_=V());for(let u=0;u<=1;u+=.03){surf(x,u,p2_);t=Math.max(t,p2_.y)}return t}
 launch(c,pop,q=.5){const hp=mix(...this.gearB.T.hop,ss(.75,1.15,this.k));if(!hp){if(this.f>.80&&c/this.k>1.2&&this.a<.45&&this.psi>-.2){this.load=0;this.over=1;this.offV=cl(c*.12,0,1);this.turnA=0;this.finish('out')}return} /* too long and heavy to jump: it rides up and over the back */
  this.trail?.lift();this.load=0;this.over=0;this.jq=this.topT=0;const k=this.k;let up=(.3+.7*hp)*cl(c*.64+.7*Math.min(1,k+.25),1.8,8.9*Math.sqrt(Math.min(1.15,k+.1)));if(pop){/* the jump is measured from the top of the wave, wherever you leave it: about your own height over the lip, a little more with a deep crouch and with speed */const top=this.crest(this.x),over=(.45+.55*hp)*(mix(.95,1.50,q)+.045*cl(c/k,0,7))*cl(.50+.25*W.H,.5,1.25);up=Math.sqrt(20.6*(Math.max(0,top-this.pos.y)+over))}this.endTurn();this.turnA=this.turnV=this.turnF=0;const vx0=this.v*Math.max(.55,Math.cos(this.psi)),z0=this.pos.z-W.zc;/* you come down in front of the lip, on the open face: the curl runs along under you while you fly, so you travel with it, never behind it */const to=Math.min(this.a-.1,W.fat>.4?-.3:-.9);let dx=0;while(dx<14&&phase(this.x+dx)>to)dx+=.1;let vx=vx0;let zt=z0,yt=this.pos.y*.8,T=1;for(let i=0;i<3;i++){T=(up+Math.sqrt(Math.max(0,up*up+20.6*(this.pos.y-yt))))/10.3;vx=Math.max(vx0,W.pv+dx/T);const x=this.x+(vx-W.pv)*T;surf(x,rowAt(x,.74),this.p1);zt=this.p1.z-W.zc;yt=this.p1.y}this.air={T,c0:c,vx,v0:vx0,vy:up,vz:(zt+.15-z0)/T,up:0,z:z0,y:this.pos.y+.05,spin:0,sv:0,t:0,base:this.pos.y,peak:0,grab:0,psi0:this.psi,hu:pop?-1:0,pop};this.say('launch',up)}
 fly(dt,I){const A=this.air;A.t+=dt;A.vy-=9.81*1.05*dt;A.y+=A.vy*dt;A.z+=A.vz*dt;if(!(I.grab>.3))A.vz+=I.x*.8*dt;if(Math.abs(I.x)<.3)A.free=1;this.x+=mix(A.v0??A.vx,A.vx*1.0,ss(0,.35,A.t))*dt;A.peak=Math.max(A.peak,A.y-A.base);A.up=!A.pop&&(I.y||0)>.6&&Math.abs(I.x||0)<.5&&!(I.grab>.3)&&!I.aim?A.up:-1;if(A.up>=0&&(A.up+=dt)>.62)A.vz-=9*dt; /* still pushing straight up after the take off: you go over the back. Let go, and you come down on the wave */
  A.hu=(I.y||0)>.5&&(Math.abs(I.x||0)<.5||(I.x||0)<0&&!A.free)&&!(I.grab>.3)&&!I.aim&&!(A.hu<0)?(A.hu||0)+dt:-1; // held up, or up and toward the wave, ever since the take off
  const w=(I.spin||(A.free&&I.grab<.3&&Math.abs(I.x)>.55?Math.sign(I.x):0))*7.6;A.sv+=(w-A.sv)*ex(w?9:5,dt);A.spin+=A.sv*dt;if(!w){const near=Math.round(A.spin/Math.PI/2)*Math.PI*2,e=near-A.spin;if(Math.abs(e)<1.5)A.spin+=e*ex(7,dt);else A.spin+=((Math.floor(A.spin/Math.PI/2)+.5)*Math.PI*2-A.spin)*ex(6,dt)/* let go halfway round: you come down backwards, and slide the rest */}
  // which grab: where the stick points while the button is held. Straight ahead the nose, back the tail, to the sides the two rails, and nothing is an Indy
  if(I.grab>.3){A.grab+=dt;const gx=I.x||0,gy=I.y||0,g=Math.hypot(gx,gy)<.45?A.g&&A.gt[A.g]>.14?A.g:'indy':Math.abs(gy)>Math.abs(gx)?gy>0?'nose':'tail':gx<0?'stale':'slob';if(g!==A.g){A.g=g;this.say('grab',g)}A.gt=A.gt||{};A.gt[g]=(A.gt[g]||0)+dt}this.grabT+=((I.grab>.3?1:0)-this.grabT)*ex(12,dt);
  this.pos.set(this.x,A.y,W.zc+A.z);this.a=phase(this.x);
  const L0=1-ss(0,.75,A.t);const ps=this.psi*L0-.10;const f=V(Math.cos(ps),Math.sin(ps)*.75*cl(.4+A.vy*.2,-.6,1),-Math.sin(ps)*.4);f.applyAxisAngle(V(0,1,0),-A.spin);f.normalize();
  const n=V(0,1,-.12*(1-L0)).normalize(),s=V().crossVectors(f,n).normalize();n.crossVectors(s,f);const k=ex(14,dt);this.fw.lerp(f,k).normalize();if(this.fw.lengthSq()<.5)this.fw.copy(f);this.up.lerp(n,k).normalize();
  if(A.vy<0){ // find the water below
   let best=null;for(let q=1.02;q>-.9;q-=.03){surf(this.x,rowAt(this.x,q),this.p1);if(this.p1.z-W.zc>=A.z-.12){best=[q,this.p1.y];break}}
   const back=A.z<-1.0&&!best;if(best&&A.y<=best[1]){this.land(best[0])}else if(!best){surf(this.x,.9,this.p1);if(A.y<W.H*.62||A.t>2.6)A.z<-.8?(this.offV=A.vy,this.f=.98,surf(this.x,rowAt(this.x,.98),this.p1),this.lo=V(0,this.pos.y-this.p1.y,this.pos.z-this.p1.z),this.finish('out')):this.land(.98)}}}
 land(f){if(this.air.hu>.5&&this.a<.40){this.offV=0;this.f=f;surf(this.x,rowAt(this.x,f),this.p1);this.lo=V(0,this.pos.y-this.p1.y,this.pos.z-this.p1.z);this.finish('out');return} // never let go of the stick: you leave the wave instead of landing back on it
  this.upA=this.air.pop?0:1;const A=this.air,r=A.spin/(2*Math.PI),off=Math.abs(A.spin-Math.round(r)*2*Math.PI);this.air=null;this.f=f;surf(this.x,rowAt(this.x,f),this.p1);this.lo=V(0,this.pos.y-this.p1.y,this.pos.z-this.p1.z);if(this.lo.length()>2.2)this.lo.setLength(2.2);const tn=Math.round(Math.abs(r)*2)/2;this.shake=.6;this.say('land',A);
  if(off>1.25&&off<2.1||this.a>W.land+.9){this.crash(off>1.25&&off<2.1?'Landed sideways':'Landed in the foam');return}
  const ft=A.peak*3.281;this.airBest=Math.max(this.airBest,ft);{const dr=Math.sign(A.spin)||-1,rv=off>2.1,rs=A.spin-(rv?dr*Math.ceil(Math.abs(r)):Math.round(r))*2*Math.PI,im=cl(-A.vy/7,.15,1);/* landed backwards: the tail keeps coming round on the water */this.sk_={t:0,k:im,rv,a:-(rv?rs:cl(rs*.9+dr*(.14+.20*im+(tn>=.5?.34:0)),-1.15,1.15))};this.landK=im;A.rv=rv}{/* a short hop lands the way it left, and comes round from there. It does not snap down the line in one picture */const q=ss(.30,.85,A.t);this.psiV=-2.2*(1-q);this.psi=mix(this.psi*(1-ss(0,.75,A.t))-.10,-.55,q);this.v=Math.max(6.4,mix(this.v*.94,A.vx*.96,ss(0,.6,A.t)))}
  if(A.t>.5){const deg=Math.round(Math.abs(r))*360;const gk=A.grab>.2?Object.entries(A.gt).sort((a,b)=>b[1]-a[1])[0][0]:'',G=gk?GRABS[gk]:null,n=(G?(gk==='slob'&&this.front===false?'Mute':G[0])+' ':'')+(A.rv?'air reverse':deg?deg+' air':A.peak>2.4?'huge air':A.peak>1.3?'big air':'air');this.move(n.charAt(0).toUpperCase()+n.slice(1),.55+A.peak*.55+Math.abs(tn)*1.7+(G?G[1]:0),ft.toFixed(0)+' ft')}
  this.place(0)}
 crash(w){this.smk=null;this.cut=null;this.mv=0;this.lipT=0;this.why=w;this.state='wipe';this.end=0;this.tube=0;const go_=cl(Math.cos(this.psi)*1.6,-1,1);this.wipe={v:V(this.v*.55*go_,2.2,2.5),w:V((this.rnd()-.5)*9,4,5),p:this.pos.clone(),b:this.pos.clone(),bv:V(this.v*.4*go_,5.4,1.5),bw:V(5,3,6)};if(phase(this.x)>.15){this.wipe.v.y=.5;this.wipe.bv.y=1.4}if(above(this.pos.x,this.pos.y+.2,this.pos.z)<-.05)this.wipe.v.in=this.wipe.bv.in=1;/* no room over your head under the lip */this.shake=1.4;this.say('wipe',w)}
 // you and the board fall INTO the wave, never through it: the roof of a barrel stops what flies up, and what goes into the face stays under until the wave has gone over it
 tumble(dt){this.end+=dt;const w=this.wipe;for(const[p,v]of[[w.p,w.v],[w.b,w.bv]]){v.y-=9.8*dt;v.multiplyScalar(Math.exp(-dt*.9));p.addScaledVector(v,dt);p.z+=W.c*dt*(v.in?.55:.8);const rel=p.z-W.zc-bend(p.x);
   if(v.in){if(rel>-1.1*W.H){p.y+=(Math.min(p.y,-.55)-p.y)*ex(6,dt);v.y=0;continue}}else if(rel>-W.H){const d=above(p.x,p.y,p.z),r=.35;if(d<r){const ny=above(p.x,p.y+.12,p.z)-d,nz=above(p.x,p.y,p.z+.12)-d,l=Math.hypot(ny,nz)||1;if(ny/l<-.15){const m=Math.min(r-d,6*dt);p.y+=ny/l*m;p.z+=nz/l*m;const q=(v.y*ny+v.z*nz)/l;if(q<0){v.y-=ny/l*q;v.z-=nz/l*q}}else if(d<-.02&&p.y>.2||d<-.25)v.in=1}}
   const fl=.1;if(p.y<fl){p.y+=(fl-p.y)*ex(8,dt);v.y=Math.abs(v.y)*.2}}this.pos.copy(w.p);this.danger*=Math.exp(-dt*3);this.inTube*=Math.exp(-dt*4)}
 finish(k){this.smk=null;this.cut=null;this.mv=0;this.lipT=0;this.endTurn();if(this.tube>.55){this.move('Barrel',this.tube*.55,this.tube.toFixed(1)+' s')}this.tube=0;this.air=null;this.state='done';this.how=k;this.end=0;this.say('done',k);this.fin=k!=='out'&&!this.place_.pool;this.wash=k==='beach'&&phase(this.x)>-.10?1:0;if(this.wash)this.say('closed')/* the ride ended with the lip over you: the wave comes down on you and you go under, you do not slide out through it */}
 // the sea: rocks, piers, boats and the beach are solid while you lie on the board (solid.js). You bump into the thing itself, and slide along it when you come at a slant
 shore_(dt){const o=this.o;if(o.pool||!SO.G||o.ph!=='go'||!(dt>0)){o.lu=undefined;o.dp=9;return}const c=Math.cos(this.psi),s=Math.sin(this.psi),[u0,v0]=SO.loc(this.x,o.z);let left=2.5*dt+(o.lu===undefined?0:Math.min(1.5,Math.hypot(u0-o.lu,v0-o.lv))),on=0,nx=0,nz=0;
  for(let n=0;n<4&&left>1e-4;n++){let b=0,x=0,z=0,w=0;for(const[a,e]of[[1,0],[.45,.12],[.45,-.12],[-.2,.12],[-.2,-.12],[-.85,0]]){const[u,v]=SO.loc(this.x+a*c+e*s,o.z-a*s+e*c),p=SO.pen(u,v);if(p[0]>b){b=p[0];x=p[1];z=p[2];w=p[3]}}if(!(b>.004))break;const m=Math.min(b,left);left-=m;[nx,nz]=SO.dir(x,z);this.x+=nx*m;o.z+=nz*m;on=w}
  /* turning in a tight corner never squeezes you through the rock: then you stay where you were */if(o.lu!==undefined){const[u,v]=SO.loc(this.x,o.z),e=u-o.lu,f=v-o.lv,m=Math.ceil(Math.hypot(e,f)/.15);if(m&&m<60)for(let n=1;n<=m;n++)if(SO.solid(o.lu+e*n/m,o.lv+f*n/m)){if(SO.solid(o.lu,o.lv))break;const[x,z]=SO.dir(-e,-f);this.x+=x;o.z+=z;break}}
  if(SO.G.sea){const[u,v]=SO.loc(this.x,o.z);o.cg=SO.sea(u,v,1.3)?0:(o.cg||0)+dt;if(o.cg>.5){const b=SO.sea(u,v,14);if(b){const e=b[0]-u,f=b[1]-v,l=Math.hypot(e,f),m=Math.min(l,6*dt),[x,z]=SO.dir(e/l,f/l);this.x+=x*m;o.z+=z*m}}}
  [o.lu,o.lv]=SO.loc(this.x,o.z);o.dp=-SO.high_(o.lu,o.lv);if(on){const into=cl(-(c*nx-s*nz));if(on===1&&!o.tw&&this.v*into>.25)this.say('bump',cl(this.v*into/1.2));this.v*=Math.exp(-dt*9*into);o.tw=.5;o.ld=on===2?'sand':'rock'}else o.tw=Math.max(0,(o.tw||0)-dt)}
 // is there room to ride: looked up five times a second
 tight_(dt){const o=this.o;if(o.pool)return false;o.tk=(o.tk||0)-dt;if(o.tk<=0){o.tk=.2;let t=PT.on&&PT.rock(this.x,o.z)<13;if(!t&&PT.on){const d=PT.off(this.x,o.z);t=d+PT.fl<18||!!PT.dw&&d-PT.dw(PT.land(this.x,o.z)[0])<12}if(!t&&SO.G&&!PT.on){const p=this.place_;t=o.z+24-(p.lag||0)+(p.follow?14:0)>SO.ld;if(!p.lag)for(let i=-3;i<4&&!t;i++)for(let k=-14;k<24&&!t;k+=6)t=SO.high(this.x+i*9,o.z+k)>-.4}if(!t&&SO.G)for(let a=0;a<8&&!t;a++)for(const r of[5,10])if(SO.high(this.x+r*Math.cos(a*.7854),o.z+r*Math.sin(a*.7854))>-.35||SO.hit(this.x+r*Math.cos(a*.7854),o.z+r*Math.sin(a*.7854))){t=true;break}o.tn=t}return o.tn}
 // the pool ends at a wall: you run out of speed in front of it, you do not hit it
 // lying on the board you can go right up to the tiles, on every side. How close depends on which way the board points: it is the nose that knocks
 walls_(dt){const o=this.o,c=Math.cos(this.psi),s=Math.sin(this.psi),rx=.32*Math.abs(s)+1.02*Math.abs(c),rz=.32*Math.abs(c)+1.02*Math.abs(s),e=this.x-W.lx,d=Math.sign(e)||1,sand=7.5*ss(-42,-29,o.z),qx=Math.abs(e)-half(o.z)+rx+sand,qz=POOL.back+rz-o.z,qb=o.z+7,st=2.5*dt;
  const into=Math.max(qx>-.05?c*d:0,qz>-.05?s:0,qb>-.05?-s:0);
  if(into>.25){if(!o.tw&&this.v*into>.2){this.say('bump',cl(this.v*into/1.2));o.sk=(o.sk||0)}this.v*=Math.exp(-dt*9*into);o.tw=.5}else o.tw=Math.max(0,(o.tw||0)-dt);
  if(qx>0)this.x-=d*Math.min(qx,st);if(qz>0)o.z+=Math.min(qz,st);if(qb>0)o.z-=Math.min(qb,st);const h=half(o.z)-.35;this.x=cl(this.x,W.lx-h,W.lx+h);o.z=cl(o.z,POOL.back+.4,-5.5)} // sand: no tiles by the beach, the sides slope
 wall_(dx,dt,z){if(!this.place_.pool||!(dt>0))return dx;const s=Math.sign(this.x-W.lx),room=half(z)-(this.state==='out'?7.5*ss(-42,-29,z)+.32*Math.abs(Math.sin(this.psi))+1.02*Math.abs(Math.cos(this.psi)):1.4)-Math.abs(this.x-W.lx);return dx*s>0?s*Math.min(dx*s,Math.sqrt(24*Math.max(0,room))*dt):dx}
 cruise(dt){this.end+=dt;if(this.how==='beach'&&!this.wash&&phase(this.x)>-.10){this.wash=1;this.end=0;this.say('closed')}if(this.fin)this.f+=(cl(this.f,-.2,.7)-this.f)*ex(7,dt); /* down from the lip in a moment, not in one picture */this.rg=(this.rg||0)*Math.exp(-dt*5);W.H*=Math.exp(-dt*.12);this.place(dt);this.psiV=0;this.psi+=(cl(this.psi,-.6,.5)-this.psi)*ex(1.6,dt);this.v+=(7.4*this.k-this.v)*ex(.8,dt);const tx=W.xp+7*this.k*this.k;let ux=this.v+cl((tx-this.x)*.35,-2,3.5),df=(.22-this.f)*1.1;if(this.vel_){const u=ss(0,.9,this.end);ux=mix(this.vel_[0],ux,u);if(this.place_.pool)df=mix(this.vel_[1],df,u)} /* the pool: the glide out starts with the speed and direction you had */this.x+=this.wall_(ux*dt,dt,this.pos.z);this.f+=this.place_.pool?df*dt:(.22-this.f)*ex(1.1,dt);this.inTube*=Math.exp(-dt*4);this.danger*=Math.exp(-dt*3);this.grabT*=Math.exp(-dt*6);this.pump*=Math.exp(-dt*4);this.fwd=this.back=0;this.lean(dt);this.mark(dt,.6)}
 // the board's track in the water: faint on a slow glide, strongest dropping down the face at speed or with a rail buried in a turn
 mark(dt,k){const T0=this.trail;if(!T0)return;const xt=this.x-.78*Math.cos(this.psi),M=W.zc+W.mo+bend(xt)-surf(xt,this.u,this.p1).s*tallAt(xt)+.78*Math.sin(this.psi),sp=ss(4,11.5,this.v/this.k),cut=cl(Math.abs(this.roll||0)*1.4+(this.back||0)*.4),drop=cl(-1.3*Math.sin(this.psi));
  const p=k*cl(.08+.44*sp+.55*cut*(.3+.7*sp)+.40*drop*sp);this.tp=(this.tp||0)+(p-(this.tp||0))*ex(9,dt);this.spl=(this.spl||0)*Math.exp(-dt*3.2);T0.put(xt,M,this.t,Math.min(1,this.tp+this.spl))}
 judge(){return Math.min(10,10*(1-Math.exp(-this.pts/((this.place_.par||17)*Math.pow(Math.max(.75,this.swell.run/29),.42)))))}
}
// a simple rider for the title screen, and for testing: reads the wave the way a person would
export function auto(r,I,t){I.aim=1;const a=r.a??0,f=r.f,slow=r.peel<7.6;I.jump=false;I.snap=false;I.pump=0;I.stall=0;I.grab=0;I.spin=0;I.y=0;I.stroke=0;if(r.state==='paddle'){I.x=0;I.stroke=r.age%.42<.02?1:0;I.jump=r.f>.55;return I}if(r.air){I.x=0;I.grab=r.air.t>.12&&r.air.vy>-3?1:0;return I}
 const go=f0=>{I.x=cl(-(f0-f)*2.6+r.psi*.55,-1,1)};if(r.mid){I.x=r.midT>.6?-1:0;return I}if(r.time<.8){I.x=.55;return I}if(r.time<1.35){I.x=-.75;return I}
 if(a>1.7){go(.38);I.pump=1}
 else if(a>-.55&&slow){go(.40);I.pump=1;r.dir=1}
 else if(!slow){go(.36);if(a<.35)I.stall=.8;else if(a>1.35)I.pump=.8;else if(a<.9&&r.v/r.k>r.peel)I.stall=.3}
 else{ // open face: bottom turn, top turn, and a cutback when too far out
  if(a<-2.6&&r.dir>0&&f>.45)r.dir=-2;if(r.dir===-2){I.x=1;I.snap=r.psi>-2.2;if(r.psi<-2.0||f<.12){r.dir=1}return I}
  if(f>.80&&r.dir>0)r.dir=-1;if(f<.16&&r.dir<0)r.dir=1;I.x=r.dir>0?-.88:1;I.snap=r.dir<0&&f>.62;I.pump=r.dir>0?.8:0}if((r.cT??9)<3.6)I.x=Math.min(I.x,.55);return I}
// the same rider, but looking for airs
export function flyer(r,I,t){auto(r,I,t);if(r.state==='ride'&&!r.air&&r.a<-.2&&r.a>-2.6&&r.dir>0&&r.peel<7.6&&r.time>4){I.x=-.8;I.pump=1;if(r.f>.64&&r.psi>.3)I.jump=1}if(r.air){I.spin=r.air.t<.62&&r.air.vy>-6?1:0}return I}
