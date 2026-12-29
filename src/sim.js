// The ride. Everything is worked out in the wave's own frame: the wave runs to the beach at W.c, and water is drawn up its face.
// Gravity pulls the board down the slope, the steep face gives it drive, drag takes it away. The barrel is the lip's real fall time.
import * as T from 'three';import {PLACES} from './days.js';import {W,surf,phase,rowAt,level,TRX,TRAIL} from './water.js';import {makeSwell} from './swell.js';import {BOARDS,shape} from './boards.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ex=(k,dt)=>1-Math.exp(-k*dt),D2R=Math.PI/180;
export const START=-300,END=-46;
// the grabs: what surfers call them, and what each adds. Harder to reach, worth more
export const GRABS={indy:['Indy',.5],slob:['Slob',.65],stale:['Stalefish',.85],tail:['Tail grab',.75],nose:['Nose grab',.8]};
export class Ride{static at='pipeline';static size='big';static wind='light';static ride='step';static len='mix';static hold=.30;static ramp=.09;static wait=3.2;static slack=.46;static work=.65;
 // what the shape does: length and flat rocker glide, liters float, a wide tail slides at speed
 gear(){const B=BOARDS[Ride.ride]||BOARDS.step,sh=shape(Ride.ride in BOARDS?Ride.ride:'step'),fl=B.vol/32.2,len=B.L/78,rk=(B.rk[0]+B.rk[1])/7.7;this.gearB={B,fl,len,deck:sh,
  glide:s=>1+(Math.pow(len,.35)*Math.pow(fl,.22)/Math.pow(rk,.30)-1)*(1-.65*ss(.35,1.0,s)),turn:v=>B.turn*(1-B.loose*ss(8.5,14.5,v)),
  paddle:Math.pow(len,.45)*Math.pow(fl,.18),early:.30*(len-1)+.06*(fl-1),late:B.L>100?.70:B.fins==='keel'?.86:.92-.10*(1-len)}}
 constructor(){this.pos=V();this.fw=V(1,0,0);this.up=V(0,1,0);this.sd=V(0,0,1);this.ev=[];this.q=new T.Quaternion();this.p1=V();this.p2=V();this.reset(1)}
 reset(seed=1,paddle=false,zc=0,x=-200){const S=this.swell=makeSwell({at:Ride.at,size:Ride.size,wind:Ride.wind,len:Ride.len,storm:Ride.storm||0,rain:Ride.rain||0,flip:Ride.flip,seed});this.k=S.k;W.c=S.c;W.Vp=S.Vp;W.xm=x-4e3;W.xs=1.2*S.k;this.zb=END-S.c*S.run;zc=zc||this.zb-(paddle?S.c*S.roll:0);x-=Math.max(0,S.run-29)*4*S.k;this.zc0=zc;let s=seed*7919+13;this.rnd=()=>(s=(s*16807)%2147483647)/2147483647;W.zc=zc;W.xp=x;const pl=this.place_=PLACES[Ride.at]||PLACES.pipeline;W.H=S.h[0];W.pv=8*S.k;W.t=this.t||0;this.time=0;this.flow=1;this.grace=1;this.x=x+3.2*S.k*S.k;this.f=.93;this.v=6.2*S.k;this.psi=-1.15;this.psiV=0;this.roll=0;this.state='ride';this.air=null;this.score=0;this.pts=0;this.tube=0;this.tubeBest=0;this.tubeTotal=0;this.top=0;this.airBest=0;this.turns=0;this.power=0;this.pump=0;this.pumpT=0;this.gr=1;this.wipe=null;this.end=0;this.inTube=0;this.brk=0;this.low_=0;this.turnA=0;this.turnDir=0;this.snapT=0;this.shake=0;this.moves=[];this.lastPsi=this.psi;this.danger=0;this.why='';this.deep=0;this.pop=0;this.mid=0;this.green=0;this.set=0;this.latch=0;this.free_=0;this.early=0;this.wants=0;this.sw=0;this.away=0;this.cT=0;this.hard=0;this.arms=1;this.combo=0;this.comboT=0;this.last='';this.tick=0;this.mile=0;this.best=0;this.drop=0;this.load=0;this.load0=0;this.crouch=0;this.spring=0;this.sprT=0;this.grabT=0;this.lift=0;
  // the reef makes sections: fast hollow ones that throw over, and open shoulders to turn on
  this.sec=[];let t=0,k=0;this.sec.push([2.2,6.6]);t=2.2;while(t<S.run+12){const [d0,d1,v0,v1]=pl.sec[k%2],d=(d0+this.rnd()*d1)*(S.far&&t<S.run*.55?1.25:1);this.sec.push([d,(v0+this.rnd()*v1)*S.pace]);t+=d;k++}this.peel=6.6;this.lift=0;this.stroke=0;this.phaseS=0;this.lastS=0;this.lifted=0;this.slow=0;this.takeoff='';this.age=0;
  if(paddle){this.state='paddle';W.zc=zc-7*S.c;this.gr=.82;W.H=S.h[0]*.82;this.f=-3.1;this.v=1.1;this.psi=-1.5;this.strokes=0;W.xp=this.x-16*S.k*S.k;W.xm=this.x}W.lx=W.ls=this.x;this.gear();this.fw.set(paddle?0:.6,0,paddle?1:.6).normalize();this.up.set(0,1,0);this.place(0)}
 say(n,d){this.ev.push([n,d])}
 peelAt(t){for(const[d,v]of this.sec){if(t<d)return v;t-=d}return 8}
 place(dt){const u=rowAt(this.x,this.f),L=rowAt.L*W.H;this.L=L;surf(this.x,u,this.pos);const e=.35;const a=surf(this.x,rowAt(this.x,this.f+e/L),this.p1).clone(),b=surf(this.x,rowAt(this.x,this.f-e/L),this.p2).clone();const ts=a.sub(b).normalize();const xa=surf(this.x+.5,rowAt(this.x+.5,this.f),this.p1).clone(),xb=surf(this.x-.5,rowAt(this.x-.5,this.f),this.p2).clone();const tx=xa.sub(xb).normalize();this.ts=ts;this.tx=tx;this.n=V().crossVectors(tx,ts).normalize();this.steep=cl(ts.y,0,1);this.u=u;this.a=phase(this.x)}
 get prone(){return this.state==='paddle'||this.state==='miss'||this.state==='out'&&!(this.o.ph==='over'&&this.o.t<1.05)}
 // ---- between waves: over the back, down on the board, round toward the horizon, under or over what comes, and round again for the next one
 out(ph,seed){const p=this.state==='wipe'?this.wipe.p:this.pos,w=this.state==='wipe';
  this.o={ph,t:0,T:0,n:0,fail:0,dv:w?.9:0,dvV:0,breath:1,z:p.z,y:p.y,vy:0,carry:ph==='over'?W.c:this.state==='miss'?1:W.c*.35,look:this.state==='miss'?-1.571:cl(this.psi,-.2,.5),m:0,pass:'',moved:0,seed,S:makeSwell({at:Ride.at,size:Ride.size,wind:Ride.wind,len:Ride.len,storm:Ride.storm||0,rain:Ride.rain||0,flip:Ride.flip,seed}),pv:4,near:0,face:1,idle:0,set:1,gone:0,adv:0};{const o=this.o,S=o.S,zn=END-S.c*(S.run+S.roll)-7*S.c+42*S.k;o.zl=Math.min(zn,o.z-70*S.k);o.sh=o.zl-zn;o.H=0;o.dives=0;o.G0=Math.max(40*S.k,o.z-o.zl);o.r=seed*3571%2147483647||7}
  if(w){this.x=p.x;this.psi=.4;this.v=.6;this.fw.set(1,0,0);this.up.set(0,1,0)}
  this.state='out';this.hard=0;this.arms=1;this.air=null;this.tube=0;this.inTube=0;this.danger=0;this.load=this.crouch=0;this.pump=0;this.back=this.fwd=0;this.lifted=0;this.time=0;this.zj=this.zj||0}
 // a wave from the horizon. kind 1 is already breaking when it gets here, 2 is still green, 3 is yours
 send(kind,D=66){const o=this.o,S=o.S,k=S.k,z0=W.zc;D*=k;o.kind=kind;o.pass='';o.D=D;W.c=S.c;W.Vp=S.Vp;W.H=S.h[0]*(kind===1?.80:kind===2?.84:kind===4?.70:.82);W.xm=this.x-(kind===1?4e3:0);W.zc=o.z-D;this.zj+=W.zc-z0;const u=W.Vp*W.g,T=(D-2*W.H)/(S.c+1.4);
  if(kind===1){W.xp=this.x-30*k*k;o.ov=undefined;o.top_=0;o.late=0;o.pv=((o.n++>0&&this.rn()<.3?-.7:W.land+1.5)*u+30*k*k)/T}else if(kind===2){W.xp=this.x-4.6*u;o.pv=2.6*u/T}else{W.xp=this.x-(kind===4?26:16)*k*k;o.pv=0}o.H=W.H;if(this.psi>1.2){W.lx=this.x;W.ls=-200-Math.max(0,S.run-29)*4*k+3.2*k*k}this.say('wave',kind)}
 rn(){const o=this.o;return(o.r=o.r*16807%2147483647)/2147483647}
 // how far there is still to go to the place where the waves can be ridden, in wave sizes: under zero you are past it
 get gap(){return(this.o.z-this.o.zl)/this.o.S.k}
 // inside the break the waves arrive already broken, in sets: one behind the other, then a quiet stretch. Where they break, they are yours. Beyond that they only roll by
 next(){const o=this.o,g=this.gap;if(g<-45)this.send(4,62+this.rn()*20);else if(g<25)this.send(3,66);else{o.set=0;this.send(1,40+this.rn()*8)}}
 // the walk back out is far longer than anyone wants to paddle, so the beach falls away behind you faster than you swim. The water around you stays where it is
 drift(d){const o=this.o;o.z+=d;W.zc+=d;W.mo-=d;this.sz=(this.sz||0)+d}
 sea(dt,I){const o=this.o,S=o.S;o.t+=dt;o.T+=dt;if(I.jump){I.jump=0;if(Math.sin(this.psi)<-.3||o.ph==='line')this.wants=1;else if(o.ph==='go'){o.hd=-1.571;o.go=1}} // the stand button: facing the sea it turns you round, facing the beach it means stand up as soon as the wave has you
  // turned toward the beach with a swell close behind: it gives you the second you need to come round
  const mine=o.kind>2&&!o.pass&&o.ph==='go',near_=(mine||o.kind===1&&!o.pass&&o.ph==='go')&&Math.sin(o.hd??1.571)<-.2&&(o.z-W.zc)/S.k<34;o.wait=(o.wait||0)+((near_&&Math.sin(this.psi)>-.75?1:0)-(o.wait||0))*ex(9,dt);
  W.zc+=W.c*dt*(o.ph==='line'?mix(1.7,1,ss(.5,.95,S.k)):1-.72*o.wait);if(o.brk)this.edge(dt,-1.7);else W.xp+=o.pv*dt*(1-.8*o.wait);if(o.top_&&o.kind===1&&(!o.pass||o.pass==='top')&&o.near<1.1){const d=phase(this.x)-.05;if(d>0)W.xp-=Math.min(d,3*dt)*W.Vp*W.g} // told to go over the top, so the lip waits for you
  W.pv+=(o.pv-W.pv)*ex(2,dt);const rel=o.z-W.zc;
  const wrap=d=>d>Math.PI?d-2*Math.PI:d<-Math.PI?d+2*Math.PI:d,turnTo=(p,r)=>{const d=wrap(p-this.psi),s=cl(d*2.6,-r,r);this.psi=wrap(this.psi+s*dt);this.psiV=o.ph==='over'?s:0},sx=Math.abs(I.x||0)>.15?I.x:0;
  // paddling
  this.stroke*=Math.exp(-dt*1.6);o.idle+=dt;if(o.ph==='go'||o.ph==='line'){if(I.stroke){I.stroke=0;o.idle=0;const gap=o.T-(this.lastS||0);if(gap>.13||gap<0){const p=this.dig(gap);this.v=Math.max(this.v,Math.min(4.2,this.v+.62*p));this.stroke=1;this.lastS=o.T;this.say('stroke',this.hard)}}if(I.pump>.4){o.idle=0;if(this.v<2.2)this.v+=1.5*dt;this.stroke=Math.max(this.stroke,.6)}this.rest(dt)
   this.v+=((o.ph==='line'?.35:1.0)-this.v)*ex(.55,dt);this.stroke=Math.max(this.stroke,o.ph==='line'?.1:.32)}
  const g=this.gap,ins=ss(20,60,g);
  if(o.ph==='go'){
   // the stick steers the board, all the way round if you like. Pulled straight back it turns you round in one go. It never picks a side of the wave
   if(o.pass!=='hit'){if((I.y||0)<-.7&&Math.abs(sx)<.45){if(!o.yd){o.yd=1;o.hd=Math.sin(this.psi)>0?-1.571:1.571}}else{if((I.y||0)>-.3)o.yd=0;
     if(sx){o.hd=wrap(this.psi-sx*.62);o.idle=0;o.st=1}else{if(o.st){o.st=0;o.hd=this.psi}const c=this.psi>0?1.571:-1.571;if(!o.yd&&Math.abs(o.hd-c)<.5)o.hd+=(c-o.hd)*ex(.8,dt)}}}
   o.face=Math.sin(this.psi)>.25?1:Math.sin(this.psi)<-.25?-1:o.face;
   const w=mix(1.05,.70,ins),fast=o.face<0?(g<-40?3.6:g<28?1:o.z<-90?3:0):mix(mix(1.5,3.2,ss(-45,-20,g)),Math.max(3.2,o.G0/17),ins),hold=o.pass==='hit'?0:1-.75*cl(o.dv);let a=(this.v-w)*Math.sin(this.psi)*fast*hold;if(this.v<w)a=0;if(g<-105&&o.idle>1.5)a=-1.6;o.adv+=(a-o.adv)*ex(3,dt);this.drift(-o.adv*dt);if(o.face<0&&g>-32&&g<28){this.v=Math.min(this.v,.45);o.adv*=Math.exp(-dt*6)} // in the spot: sit there and wait
   // back in the right place while one is still on its way: that one will break here
   if(o.kind===4&&!o.pass&&g>-42&&rel>30*S.k){o.kind=3;o.H=S.h[0]*.82;W.xp=this.x-16*S.k*S.k}}
  W.H+=(o.H-W.H)*ex(1.6,dt);
  this.phaseS+=dt*(1.6+this.stroke*4.6);
  // the dive: hold to push the board under. You have about two and a half seconds of it
  const can=o.ph==='go'&&o.pass!=='hit'&&(Math.sin(this.psi)>.5||o.pass==='under'),want=can&&I.dive&&o.breath>0||o.pass==='under'&&rel>-4.2-.5*W.H?1:o.pass==='hit'&&o.pt<.9?.55:0;if(can&&I.dive&&o.dv<.05&&!o.down){o.down=1;this.say('down')}if(I.dive&&!can&&o.ph==='go'&&!o.pass&&!o.down){o.down=1;this.say('noface')}if(!I.dive)o.down=0;
  o.breath=cl(o.breath+(want&&o.dv>.3?-dt/4:dt/1.2));const v0=o.dv;o.dv+=(want-o.dv)*ex(want?6.5:4.2,dt);o.dvV=(o.dv-v0)/dt;
  if(o.ph==='over'){ // still standing: the speed carries over the top and down the back
   o.carry*=Math.exp(-dt*2.0);turnTo(o.t<.7?1.0:.5,1.6);this.v+=(2.0-this.v)*ex(.9,dt);if(o.t>1.6&&(rel<-1.6*W.H||o.t>2.6)){o.ph='turn';o.t=0}}
  else if(o.ph==='turn'){o.carry*=Math.exp(-dt*1.6);this.v+=(1.1-this.v)*ex(1.5,dt);turnTo(1.571,2.1);if(this.psi>1.25&&this.psi<1.9){o.ph='go';o.hd=1.571;o.t=0;this.send(1,58)}}
  else if(o.ph==='go'){o.carry*=Math.exp(-dt*1.6);turnTo(o.hd,mine&&o.face>0&&rel/S.k<40?3.6:2.5);const H=W.H;
   const a_=phase(this.x),hitAt=H*mix(.55,1.5,ss(.4,1.5,a_));o.near=(rel-hitAt)/(W.c+this.v*Math.sin(this.psi)); // seconds until the white water really gets here
   if(o.kind===1&&!o.pass){const u=W.Vp*W.g,at_=a_+(o.pv-Math.cos(this.psi)*this.v)/u*Math.max(0,o.near);o.ov=(o.ov??at_)+(at_-(o.ov??at_))*ex(5,dt);o.top_=o.top_?o.near<1||o.ov<.65:o.ov<.35}
   if(o.kind===1){if(!o.pass){if(o.dv>.38&&rel<hitAt+.2*H){o.pass='under';this.say('under',o.dv)}
     // where it has not curled over yet it is only a hill of water: up the face, over the top and down the back
     else if(a_<.45){o.late=0;if(rel<.12*H){o.pass='top';this.say('top',2)}}
     // the white water is on you. There is still a moment to push the board down
     else if(rel<hitAt&&(o.late=(o.late||0)+dt)>(this.easy?.5:.32)){o.pass='hit';o.pt=0;o.fail++;this.shake=1.1;this.say('washed')}}
    if(o.pass&&rel<1.5*H&&!o.moved){o.moved=1;this.say('shift',S)}
    // two clean dives and the break is behind you: the first takes you more than half way, the second out into open water
    if((o.pass==='under'&&o.dv>.42||o.pass==='top'&&rel<-1.2*H)&&!o.paid){o.paid=1;o.dives++;if(g>-12)this.drift(-(o.dives>1?g+16:g*.56)*S.k);if(o.dives>1&&!o.open){o.open=1;this.say('open')}}
    if(o.pass==='hit'){if(!o.paid){o.paid=1;if(o.fail%2===0||this.easy)o.dives++;this.drift(-Math.max(0,o.dives>1?g+16:g*(o.fail>1||this.easy?.5:.12))*S.k)}o.pt+=dt;if(o.pt<1.0)o.z+=W.c*.62*dt*(1-o.pt*.6);this.v=Math.min(this.v,.6)}
    // the next one of the set is on its way before you have come up
    if(o.pass&&(o.dv>.42||o.pass==='hit'&&o.pt>.4&&o.pt<.85)&&rel<-(3.0+.5*H)||o.pass==='top'&&rel<-(6.5+2.6*H)){this.next();o.paid=0}}
   else if(!o.pass&&rel<.2*H){o.pass='top';this.say('top',o.kind===3?1:0)}
   // one you can ride: point the board at the beach, or just rest, and you go for it. Paddle on and it rolls under you.
   // Farther out the swell has not stood up yet. You can still have it: it is a longer paddle, and a longer ride
   // Any time the board points at the beach and it is behind you, it is yours: from far away, or with it already lifting your tail
   const sw=o.kind===4&&g>-105,lead=rel/S.k;if((o.kind===3||sw)&&!o.pass){o.yours=lead<62;if(lead<58&&lead>2&&(this.psi<-.5&&this.psi>-2.65||lead>14&&lead<48&&(!sw&&o.idle>1.1||sw&&o.idle>1.6||this.easy&&!sx&&(I.y||0)<.5))){o.ph='line';o.t=0;o.far=sw;o.kind=3;o.H=S.h[0]*(sw?.68:.82)}}else{o.yours=false;
    // one that is already breaking can still be caught, on the part the lip has not reached. Turn to the beach in time, and the curl comes down the line beside you
    if(o.kind===1&&!o.pass&&lead>5&&this.psi<-.5&&this.psi>-2.65&&phase(this.x)+1<2.6*rel/W.c){o.ph='line';o.t=0;o.far=false;o.brk=1;o.yours=true;o.H=S.h[0]*.82}}
   if(o.pass&&rel<-(6.5+2.6*H)){this.next();o.paid=0}}
  else if(o.ph==='line'){const lead=rel/S.k;o.yours=true;turnTo(-1.571-sx*.42,lead<34?3.4:2.5);o.m=cl(o.m+(lead<48?dt/1.5:0));
   if(lead<30&&this.psi<-1.0||lead<4){this.lineup();return}}
  // where that puts the board
  o.look=wrap(o.look+wrap(this.psi-o.look)*ex(2.4,dt));
  const cp=Math.cos(this.psi),sp=Math.sin(this.psi);this.x+=cp*this.v*dt;if(o.kind>2&&!o.pass){W.xm+=cp*this.v*dt;W.xp+=cp*this.v*dt}o.z+=(-sp*this.v+o.carry)*dt;const y=o.late>0&&!o.pass?Math.min(level(this.x,o.z),.35*W.H):level(this.x,o.z);
  if(o.y>y+.03&&o.ph==='over'){o.vy-=9.81*dt;o.y=Math.max(y,o.y+o.vy*dt)}else{const y1=o.y+(y-o.y)*ex(22,dt);o.vy=cl((y1-o.y)/dt,-4,5);o.y=y1}o.sy=y;
  const e=.75,d0=level(this.x+cp*e,o.z-sp*e),d1=level(this.x-cp*e,o.z+sp*e);let pitch=Math.atan2(cl(d0-d1,-2,2),2*e)*(o.pass==='hit'||o.dv>.3?.2:1);pitch-=cl(o.dvV*.22,-.45,.45);
  if(o.pass==='hit'&&o.pt<1.2)pitch+=Math.sin(o.pt*9)*.5*(1.2-o.pt);const cr=Math.cos(pitch),k=ex(9,dt),F=V(cp*cr,Math.sin(pitch),-sp*cr),R_=o.pass==='hit'&&o.pt<1.4?Math.sin(o.pt*6)*.8*(1.4-o.pt):Math.sin(o.T*1.7)*.05;
  const sd=V().crossVectors(F,V(0,1,0)).normalize(),U=V().crossVectors(sd,F).normalize();U.multiplyScalar(Math.cos(R_)).addScaledVector(sd,Math.sin(R_));this.fw.lerp(F,k).normalize();this.up.lerp(U,k).normalize();
  this.pos.set(this.x,mix(o.y,Math.min(o.y,.15),ss(.1,.6,o.dv))-o.dv*1.25,o.z);this.a=phase(this.x);this.f=-1;this.roll=0;this.steep=0;this.far=o.ph==='go'&&g<-105}
 // go the other way: everything is turned over like a mirror image. A peak breaks both ways, so the wave does not change
 get free(){const o=this.o;return this.state==='paddle'?this.psi<-1:this.state==='out'&&(o.ph==='go'&&this.psi>1.2&&!(o.kind===1&&!o.pass&&o.near<1.4)||o.ph==='line'&&this.psi<-1.25)}
 mirror(){const x=this.x,d=W.xp-W.xm,w=q=>q>Math.PI/2+.8?q-2*Math.PI:q;if(Math.abs(x-W.xm)<200){W.xm=2*x-W.xm;W.xp=W.xm+d}W.lx=2*x-W.lx;this.psi=this.psi<0?-Math.PI-this.psi:Math.PI-this.psi;this.psiV*=-1;this.fw.x*=-1;this.up.x*=-1;this.roll*=-1;if(this.state==='out'&&this.o.look>.6)this.o.look=Math.PI-this.o.look;this.lb=undefined;this.place_&&(this.state==='paddle'||this.state==='ride')&&this.place(0)}
 // round, and the wave that is coming is yours: hand over to the same paddling every ride starts with
 // the same spot on the sea, whatever the wave under it does
 stay(z){let a=-9,b=0;for(let i=0;i<26;i++){const m=(a+b)/2;surf(this.x,rowAt(this.x,m),this.p1).z>z?a=m:b=m}this.f=(a+b)/2}
 // a wave that is breaking already: the curl is held next to you, this many steps from breaking where you are
 edge(dt,to){const u=W.Vp*W.g,v=cl((to-phase(this.x))*2.2,-3.2,1.6)*u;W.xp+=v*dt;W.pv+=(Math.max(0,v)-W.pv)*ex(2,dt)}
 lineup(){const hard=this.hard,arms=this.arms,wants=this.wants,o=this.o,zc=W.zc,x=this.x,psi=this.psi,fw=this.fw.clone(),up=this.up.clone(),v=this.v,ph=this.phaseS,zj=this.zj,far=o.far,xp=W.xp,H0=W.H;this.reset(o.seed,true,zc+7*o.S.c);this.zb=Math.min(this.zb+(o.sh||0),zc+15*o.S.c);this.x=W.xm=W.lx=x;W.zc=zc;W.xp=x-16*this.k*this.k;this.stay(o.z);this.psi=Math.min(-.9,psi);this.v=Math.max(1.6,v);this.phaseS=ph;this.zj=zj;this.fromOut=1;this.gr=Math.min(1,H0/this.swell.h[0]);W.H=H0;this.low_=far;this.wants=wants;this.hard=hard;this.arms=arms;if(o.brk){this.brk=1;this.zb=zc;W.xp=xp;W.xm=Math.min(x,xp)-40*this.k}this.place(0);this.fw.copy(fw);this.up.copy(up);this.say('yours',o.brk?1:0)}
 // how tall it stands here: small far out, tallest where it breaks, low again near the sand
 tall(z){const hh=this.swell.h,q=(z-this.zb)/(END-this.zb);return mix(hh[0],hh[1],ss(this.zb-24*this.k,this.zb+66*this.k,z))*mix(1,.42,ss(-74,-26,z))*(this.swell.far?1-.17*ss(.40,.56,q)*(1-ss(.62,.78,q)):1)}
 step(dt,I){this.time+=dt;this.t=(this.t||0)+dt;W.t=this.t;if(this.state==='out'){this.sea(dt,I);this.shake*=Math.exp(-dt*5);return}
  const far=W.zc,qk=this.state==='paddle'&&this.f<-3.2?mix(1.7,1,ss(.5,.95,this.k)):1;W.zc+=W.c*dt*(this.state==='done'?.55:qk); // small waves are slow: nobody should have to wait for them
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
  if(this.state==='ride')this.air?this.fly(dt,I):this.smk?this.smack(dt):this.mid?this.middle(dt,I):this.surf(dt,I);
  else if(this.state==='wipe')this.tumble(dt);
  else this.cruise(dt);
  this.shake*=Math.exp(-dt*5)}
 // ---- paddling: match the speed of the wave so it lifts you instead of rolling under, then stand up while the face is steep
 paddle(dt,I){this.place(dt);const left=cl((.55-this.f)/3.65);if(this.brk)this.edge(dt,-.75-.95*left);else if(this.state==='paddle')W.xp=Math.max(W.xp,W.xm-(4.6+Math.max(11.4*left,this.swellOff()))*this.k*this.k);else W.xp+=7*this.k*dt;
  // the nearer it gets, the harder you dig: nobody misses a wave for being one stroke short
  if(this.state==='paddle'&&this.f>-1.6){const push=(this.strokes||I.pump>.4||this.wants?1:.45)*ss(-1.6,-.3,this.f),aim=W.c*.72;if(this.v<aim)this.v+=(aim-this.v)*ex(1.5*push,dt)}
  if(I.stroke&&this.state==='paddle'){I.stroke=0;if(this.age-(this.lastS||0)>.13){const pq=this.gearB.paddle,p=this.dig(this.age-(this.lastS||0));this.v=Math.max(this.v,Math.min((4.2+1.2*this.hard)*pq,this.v+.72*p*pq*(1-this.v/(6.5*pq))));this.strokes++;this.stroke=1;this.lastS=this.age;this.say('stroke',this.hard)}}this.rest(dt);
  if(I.pump>.4&&this.state==='paddle'){this.v+=.8*dt*(1-this.v/(2.9*this.gearB.paddle));this.stroke=Math.max(this.stroke,.6)}
  this.stroke*=Math.exp(-dt*1.6);this.phaseS+=dt*(1.6+this.stroke*4.6);
  const er=this.gearB.early,down=9.81*this.steep*(.50+.5*er)*ss(-.05-er,.3-er,this.f);this.v+=(down-.42*this.v*ss(.5,0,this.steep)-.10*this.v)*dt;this.v=cl(this.v,.4,Math.max(5.2,9.5*this.k));this.v=Math.min(this.v,W.c*mix(.80,mix(.915,1.1,ss(.7,1,this.k)),ss(.05,.6,this.f)));
  this.f+=(W.c*(this.state==='paddle'&&this.f<-3.2?mix(1.7,1,ss(.5,.95,this.k)):1)-this.v)*dt/this.L;this.psi+=(-Math.PI/2-cl(I.x||0,-1,1)*.5+.04*Math.sin(this.age*3)-this.psi)*ex(3.4,dt);{const nx=this.x+Math.cos(this.psi)*this.v*.8*dt;this.x=this.brk?nx:cl(nx,W.xm-3.5*this.k,W.xm+3.5*this.k)}this.psiV=0;this.lift=this.f;this.lean(dt);
  if(this.state==='miss'){this.end+=dt;return}
  if(this.steep>.12&&this.f>0&&!this.lifted){this.lifted=1;this.say('lifted')}
  if(I.jump){I.jump=0;if(!this.wants)this.say('ready');this.wants=1}if(this.wants&&this.f>=.12){this.stand();return}
  if(W.zc>END&&this.state==='paddle'){this.state='miss';this.end=0;this.why='The wave ran out';this.say('miss',this.why);return}
  if(this.f>.985){this.state='miss';this.end=0;this.why=this.v<3.2&&this.strokes<5?'The wave went under you':'You waited too long';this.say('miss',this.why)}}
 // two ways to paddle: held, it is an easy pace you can keep up. Tapped in a rhythm, you dig hard: faster every stroke, until your arms are empty
 dig(gap){this.hard=gap>0&&gap<.62?Math.min(1,this.hard+.28):Math.max(.2,this.hard*.6);const p=(.62+.62*this.hard)*mix(.42,1,ss(0,.35,this.arms));this.arms=Math.max(0,this.arms-.030*(.4+this.hard));this.restT=0;return p}
 rest(dt){this.restT=(this.restT||0)+dt;if(this.restT>.6){this.hard*=Math.exp(-dt*1.6);this.arms=Math.min(1,this.arms+dt*.16)}else this.arms=Math.min(1,this.arms+dt*.03)}
 stand(){const f=this.f;this.lifted=0;this.wants=0;
  this.state='ride';this.time=0;this.mid=1;this.midT=0;this.midH=0;this.midL=this.easy?3.2:2.4;this.rollT=0;{// caught early, it still has to grow. The farther out you are the longer that takes, but never so long that you stand and wait
   const g=(this.zb-W.zc)/W.c,h=this.tall(W.zc);if(g>1.5){this.zb=W.zc+W.c*Math.min(6,1+.42*g);this.gr=Math.min(1,this.gr*h/this.tall(W.zc))}this.green=Math.max(0,(this.zb-W.zc)/W.c);this.green0=this.green;this.gr0=this.gr;if(!this.green)this.low_=0;this.sO=5.6*ss(0,4.6,g)}this.side_=0;this.a0=Math.min(-.5,this.a);this.t0=this.age;this.pop=.55;this.drop=1;let q=[4.9,-1.0,.4,'Early takeoff'];if(f>=.40&&f<.80)q=[6.0,-1.2,.7,'Clean drop'];else if(f>=.80)q=[5.6,-1.35,1.1,'Late drop'];if(this.brk&&f<.8)q[3]='Caught the open face';
  this.v=q[0]*this.k*(1+.16*this.hard);this.takeoff=q[3];if(this.hard>.55){q[2]+=.4;this.dug=1}
  // right at the lip is late, not lost. Only the very last moment throws you over
  if(f>=.968&&!this.easy){this.crash('Too late, over the front');return}
  this.move(q[3],q[2]);this.say('stand',q[3])}
 // how far off breaking it still is: a swell out in deep water is a smooth green hill, and it stands up as it nears the place where it breaks
 swellOff(){return 5.6*ss(0,4.6,(this.zb-W.zc)/W.c)}
 // ---- on your feet on a swell that has not broken yet. It rolls on, and you can swing left and right on it as often as you like
 rolling(dt,I){this.place(dt);const k=this.k,s=Math.abs(I.x||0)>.12?I.x:0,y=I.y||0;this.pop=Math.max(0,this.pop-dt);I.jump=0;this.rollT=(this.rollT||0)+dt;
  this.crouch=(this.crouch||0)+((I.crouch?1:0)-(this.crouch||0))*ex(9,dt);
  this.v+=(mix(6.4,8.0,cl(.5-y*.5+Math.abs(s)*.25))*k-this.v)*ex(1.3,dt);this.kickT=(this.kickT??9)+dt;if(I.tap){I.tap=0;if(this.kickT>.25){this.v+=.7*k;this.kickT=0;this.say('pump',.6)}}this.pump+=(Math.sin(Math.min(1,this.kickT/.42)*3.14)*(this.kickT<.42?1:0)-this.pump)*ex(12,dt);this.top=Math.max(this.top,this.v);
  const p0=this.psi,goal=y>.45?1.02:cl(.40+.12*Math.abs(s)-Math.max(0,-y)*.24,.12,.6);this.psiV+=(cl((-Math.PI/2-s*.98-this.psi)*4.6,-2.5,2.5)*(this.pop>.2?.3:1)-this.psiV)*ex(11,dt);this.psi=cl(this.psi+this.psiV*dt,-2.75,-.39);
  this.f+=(goal-this.f)*ex(this.pop>0?.9:y>.45?1.1:1.5,dt);const dx=Math.cos(this.psi)*this.v*dt;this.x+=dx;W.xm=this.x;this.sO+=(this.swellOff()-this.sO)*ex(1.6,dt);W.xp=W.xm-(4.6+this.sO)*k*k;this.side_+=(s-this.side_)*ex(3,dt);
  if(Math.abs(s)>.5&&this.rollT>1.8)this.zb-=W.c*dt*.6; // your mind is made up: it does not keep you waiting
  this.pts+=dt*.10;this.lean(dt);this.over=y>.6&&this.f>.86&&this.rollT>1.6?(this.over||0)+dt:0;if(this.over>.7){this.finish('out');return}
  this.green=Math.max(0,(this.zb-W.zc)/W.c);if(this.green<=0){this.a0=Math.min(-.5,phase(this.x));this.midT=0;this.midH=0;this.say('breaks')}}
 // ---- straight down the middle of the peak. The wave has no left or right yet: that is yours to choose, for about two seconds, even with the lip already throwing
 // ---- changing your mind: the stick held away from the wave takes you right round and across the peak, onto the other side of it
 other(I){this.endTurn();this.brk=0;this.tube=0;this.mid=1;this.green=0;this.midT=0;this.sw=1e-3;this.away=0;this.side_=0;this.a0=-.5;this.load=0;this.say('other')}
 cross(dt,I){this.place(dt);const k=this.k,s=Math.abs(I.x||0)>.12?I.x:0;this.sw+=dt;I.jump=0;this.crouch=(this.crouch||0)+(.35-(this.crouch||0))*ex(6,dt);this.v+=(7.6*k-this.v)*ex(1.2,dt);
  this.back_=s<-.6?(this.back_||0)+dt:0;const dir=this.back_>.22?-1:1; // let go and you still get there. Push back the other way and you stay on the side you had
  this.psiV+=(cl((-Math.PI/2-dir*1.02-this.psi)*4.2,-3.4,3.4)-this.psiV)*ex(9,dt);this.psi=cl(this.psi+this.psiV*dt,-2.8,1.2);this.f+=(.40-this.f)*ex(1.8,dt);this.x+=Math.cos(this.psi)*this.v*dt;
  const g=W.Vp*W.g,d0=W.xp-W.xm,to=-.6*g,e=ex(3.6,dt);W.xm+=(this.x-W.xm)*ex(4.2,dt);W.xp=W.xm+d0+(to-d0)*e;this.danger=0;this.lean(dt);
  if(dir<0&&this.sw>.3||this.sw>.75&&this.psi<-2.1&&W.xp-W.xm<.0){W.xm=this.x;if(W.xp-W.xm>-.35*g)W.xp=W.xm-.35*g;this.sw=0;this.back_=0;this.commit(dir,I);if(dir>0)this.move('Switch',.55)}
  if(W.zc>END)this.finish('beach')}
 middle(dt,I){if(this.sw){this.cross(dt,I);return}if(this.green>0){this.rolling(dt,I);return}this.place(dt);const k=this.k,s=this.brk?-1:Math.abs(I.x||0)>.12?I.x:0;this.midT+=dt;this.pop=Math.max(0,this.pop-dt);I.jump=0;
  this.crouch=(this.crouch||0)+((I.crouch?1:0)-(this.crouch||0))*ex(9,dt);this.v+=(mix(6.2,8.2,ss(0,1.6,this.midT))*k-this.v)*ex(1.6,dt);this.top=Math.max(this.top,this.v);
  const p0=this.psi,goal=mix(.40,.13,ss(.2,this.midL,this.midT));this.psi+=(-Math.PI/2-s*.62-this.psi)*ex(this.pop>.2?1.5:5.5,dt);this.psiV=(this.psi-p0)/Math.max(dt,1e-4);this.f+=(goal-this.f)*ex(this.pop>0?.7:1.5,dt);this.x+=Math.cos(this.psi)*this.v*.55*dt;
  this.midH=Math.abs(s)>.3&&this.pop<.30?this.midH+dt:0;this.side_+=(s-this.side_)*ex(3,dt);if(this.midH>.09){this.commit(s,I);return}
  this.danger=ss(.4,1,this.a);if(this.a>Math.min(1.05,W.land*.8)){if(this.easy||Math.abs(this.side_)>.12)this.commit(this.side_>0?1:-1,I);else{this.mid=0;this.crash('You went straight')}return}
  this.lean(dt);if(W.zc>END)this.finish('beach')}
 // the choice is made. Going the other way is the same wave in a mirror, so everything is turned over at once
 commit(s,I){if(s>0){if(this.onflip)this.onflip();else{Ride.flip=!Ride.flip;this.swell.air.x*=-1;this.mirror()}I.x=-(I.x||0)}this.mid=0;this.latch=2.6;this.lb=undefined;this.pop=0;this.drop=0;this.set=.75;this.cT=0;this.away=0;this.free_=1.7;this.time=0;this.grace=1;this.flow=1;this.turnA=0;this.turnDir=1;this.danger=0;this.v=Math.max(this.v,7.4*this.k);this.say('side',Ride.flip?1:-1)}
 v0paddle(){return this.strokes<4}
 surf(dt,I){this.place(dt);this.cT+=dt;
  // held away from the wave: in the first seconds you go straight back over the peak. Later it is a full cutback first, and when you meet the curl and still hold, you cross to the other side
  {const early=this.cT<3.5&&!this.brk,on=(I.x||0)>.6&&Math.abs(I.y||0)<.75&&this.pop<=0&&this.inTube<.35;this.away=on?this.away+dt:0;if((early&&this.a>-3.4?this.away>.38:this.away>(this.a>-.95?.9:1.2))&&W.zc<END-34*this.k){this.other(I);return}}
  // the push that chose the side is not yet a turn up the wave: it counts again once you ease off, or after a moment
  if(this.latch){this.latch=Math.max(0,this.latch-dt);if(Math.abs(I.x||0)<.3||Math.sign(I.x)!==-1)this.latch=0;else I.x=0}
  const {a,L,k}=this,st=this.steep,S=this.swell,vn=this.v/k; // vn: speed as it would be on the reference wave, so every size rides the same way
  // ---- steering: up climbs the face, down drops down it. Pushing toward the wave or the beach does the same, so either reading of the screen works
  // crouch: hold to fold down low and load up, let go to spring. Low and tucked is also a little faster
  const hold=I.crouch?1:0;this.load=cl((this.load||0)+(hold?dt/.45:-dt/.18));this.crouch=(this.crouch||0)+(hold-(this.crouch||0))*ex(hold?9:13,dt);
  this.work=(this.work||0)+((Math.abs(I.x||0)>.3&&this.time<34?1:0)-(this.work||0))*ex(Math.abs(I.x||0)>.3?3:.7,dt); // someone who keeps turning gets a wave that waits for them
  const snap=I.snap,sx=-(I.x||0),sy=I.y||0,c=sx*sy>=0?cl(sx+sy,-1,1):mix(sy,sx,ss(.12,.40,Math.abs(sx))),free=Math.abs(c)<.08,pump=I.pump>.2;let tgt;
  // speed made at the bottom and carried up with the stick held: the board is not going to stop at the lip, it is going to leave it
  if(this.f<.36)this.low=this.time;const send=ss(.62,.9,c)*ss(8.6,10.6,vn)*(this.time-(this.low??-9)<1.7?1:0)*(a<.15?1:0);this.hot=send;this.pop=Math.max(0,this.pop-dt);if(this.f<.22)this.drop=0; // the first half second is the push to your feet, then the drop
  if(this.pop>0)tgt=-1.15;else if(snap)tgt=(c>.08?88:-150)*D2R;
  else if(free){const f0=a>.4?.30:.42;tgt=cl((f0-this.f)*(this.f<.1?2.2:1.3),-.34,this.f<.1?.7:.34)} // let go and the board finds its line across the face
  else if(c>0)tgt=c*mix(58,64,ss(.3,.8,sx))*D2R*(1-.86*ss(mix(.72,.56,ss(.3,.8,sx)),.95,this.f)*(1-hold)*(1-send));   // the board levels out by itself near the top
  else{const lo=mix(.17,-.05,ss(-.45,-.8,sx));tgt=mix(0,c*68*D2R,ss(lo,mix(.55,.28,ss(-.45,-.8,sx)),this.f));if(this.f<lo)tgt=cl((lo-this.f)*2.2,0,.45);
   // leaning sideways, away from the wave, and holding it: the board keeps coming round, an easy cutback without the carve button
   this.lean_=sx<-.55&&a<-.35?Math.min(1,(this.lean_||0)+dt/1.0):0;if(this.lean_>.4)tgt=mix(tgt,mix(-80,-132,ss(-.35,-1.0,a))*D2R,ss(.4,1,this.lean_)*ss(.0,.18,this.f))} // straight down at the top, then along the bottom with the speed you made
  // the board turns the way the stick is pushed, on every wave and in either stance, and it never swings back against the thumb.
  // At the bottom it holds its line out in front of the wave until you let go or turn up again
  if(this.pop<=0&&!snap&&sx<-.25&&tgt>this.psi){const lo=-mix(.72,1.05,ss(-.2,-1.6,a))*cl((-sx-.2)/.7);tgt=this.psi>lo?lo:this.psi}
  if(this.set>0){this.set-=dt;tgt=this.f<.2?.30:.08} // the first moment after the choice: swing off the bottom and set the line
  // a hand on the rail: the board tracks straighter and faster down the line, shrugs off the bumps, and turns less
  const rg=this.rg=this.pop<=0&&!snap?this.grabT*ss(-.55,.1,this.f):0;
  this.want=tgt-this.psi;const rate=(this.set>0?5.2:snap?6.1:mix(3.6,4.5,Math.abs(sx)))*mix(.55,1.1,ss(3,10,vn))*(I.stall>.3?1.12:1)*(this.front===false?(c>0?.94:1.05):1)*mix(1,1/k,.35)*(snap||free?1:mix(.55,1.12,Math.abs(c)))*this.gearB.turn(this.v)*(1-.34*rg);
  let d=tgt-this.psi;const want_v=cl(d*5.2,-rate,rate);this.psiV+=(want_v-this.psiV)*ex(snap?15:12.5,dt);
  // pumping: a quick push forward on the stick, or a tap on the pump button, unweights the board and sends it on. Keep a rhythm and it adds up
  this.kickT=(this.kickT??9)+dt;const push=sy>.55&&(this.sy0||0)<=.55||I.tap;this.sy0=sy;I.tap=0;if(push&&this.pop<=0&&this.kickT>.22){const q=this.kickT>.3&&this.kickT<1.05?1.3:.8,gn=q*1.05*Math.max(.45,ss(-.25,.2,this.f)*ss(-7,-2.4,a))*(1-.85*ss(12.5,17,vn));this.v+=gn*k;this.kickT=0;this.kick=1;this.flow=cl((this.flow??1)+.35);this.say('pump',q*(1-.6*ss(12.5,17,vn)))}this.kick=(this.kick||0)*Math.exp(-dt*4.2);
  // the crest turns you back down; inside the barrel the wall is past vertical
  const lim=a>.2?mix(.96,.62,ss(.2,1.2,a)):1.0;
  if(this.f>lim-.16&&this.psi>-.2&&!(hold&&a<.3))this.psiV-=ss(lim-.16,lim+.02,this.f)*(7+vn*.55)*dt*7*(c>.2&&!snap?ss(.10,.75,this.psi):1)*(1-.9*send);this.psiV=Math.max(this.psiV,-7.2);
  this.psi+=this.psiV*dt;this.psi=cl(this.psi,-2.7,2.7);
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
  this.deep=back>.3?1:Math.max(0,(this.deep||0)-dt/(this.inTube>.5?6:2.0));
  // pumping: compress low on the face, release as you climb
  if(pump){this.pumpT+=dt*(1.5+vn*.06);const ph=Math.sin(this.pumpT*6.283);drive+=I.pump*4.3*Math.max(.40,trim)*(.75+.5*ph);this.pump+=((.5+.5*ph)*I.pump-this.pump)*ex(12,dt)}else this.pump+=(Math.sin(Math.min(1,this.kickT/.42)*3.14)*(this.kickT<.42?1:0)-this.pump)*ex(this.kickT<.42?16:6,dt);
  let drag=.034*vn*vn*(1-.10*this.crouch)+Math.abs(turning)*.18*Math.sqrt(vn)*(snap?1.25:.8)+back*(1.6+vn*.42)+(1-ss(-.05,.12,this.f))*.055*vn+S.bump*.35*(1-rg);
  this.v=Math.max(1.6*k,this.v+(drive+grav-drag)*dt);this.top=Math.max(this.top,this.v);
  this.x+=this.v*cp*dt;
  let df=this.v*sp/L;if(df<0)df*=1-.93*ss(-.02,-.32,this.f);if(a>.3&&this.f<.6)df+=.05*ss(.3,1.2,a)/k; // drawn up into the pit
  df+=.42*ss(.12,-.25,this.f)*(this.psi>-.9?1:.3)/k; // out on the flat, the wave catches up with you
  if(this.pop>0)df=df*.35+(.80-this.f)*2.2;else if(this.drop&&df<0)df*=.72;
  this.f+=df*dt;this.f=Math.max(-1.1,this.f);
   // ---- hitting the lip: climb hard, and near the top turn it back down, with the stick or the turn button. The board goes all the way up, smacks the top, and whips round
  if(this.f>.64&&this.psi>.32&&this.v*sp/k>2.3&&!hold&&(c<-.15||snap)&&a>-3.5&&a<.5&&this.pop<=0&&this.cT>1&&!(this.time-(this.snapT||-9)<.9)){this.smackUp(lim);return}
  // ---- the lip
  const climbing=this.v*sp,cn=climbing/k;
  if(I.jump){I.jump=0;const q=this.load0??this.load;
   if(this.f>.52&&cn>(this.f>.80?-.5:1.0)&&a<.55&&this.pop<=0){this.launch(Math.max(climbing,0),true,q);return}
   if(q>.25&&this.pop<=0&&this.time-(this.sprT||0)>.7){this.sprT=this.time;const g_=q*(this.psiV>.1||c>0?1:.55)*ss(1.05,.3,this.f);this.v+=1.35*g_*k;this.spring=1;this.say('spring',g_)}}
  if(hold)this.load0=this.load;else this.load0=0;this.spring=(this.spring||0)*Math.exp(-dt*5);
  if(this.f>lim){if(a>.55&&(snap||hold)&&cn>2.6){this.crash('Hit by the lip');return} // only a hard turn or a jump under a falling lip is punished
   if(cn>3.4&&a<.3&&hold||send>.5&&cn>4.6){this.launch(climbing,hold>0,this.load);return}
   if(a<-3.6&&cn>1.5){this.finish('out');return}
   this.f=lim;if(this.psi>0){this.psi*=Math.exp(-dt*4);if(cn>3){this.lipHit(climbing)}}}
  // over the top: keep holding up at the crest of the open wave and you ride out the back
  const last=W.zc>END-60*k;this.over=c>.45&&!hold&&!snap&&this.f>lim-.13&&a<(last?.1:-.30)&&this.time>1.6?(this.over||0)+dt*(sy>.45?1:.3):0;if(this.over>(last?.3:this.easy?1.2:.85)){this.finish('out');return}
  // ---- turns are judged on speed, how far round, and how high on the wave
  if(Math.sign(turning)!==this.turnDir&&Math.abs(turning)>.35){this.endTurn();this.turnDir=Math.sign(turning);this.turnA=0;this.turnV=0;this.turnF=0}
  this.turnA+=Math.abs(turning)*dt;this.turnV=Math.max(this.turnV||0,vn);this.turnF=Math.max(this.turnF||0,this.f);if(snap)this.turnSnap=1;
  // ---- the barrel
  const inside=S.fat<.5&&W.H>1.55&&a>.55&&a<W.land+1.5&&this.f>-.05&&this.f<.8;this.inTube+=((inside?1:0)-this.inTube)*ex(5,dt);
  if(inside){if(!this.tube){this.say('tubeIn');this.tubeRg=0}this.tubeRg+=rg*dt;this.tube+=dt;this.tubeTotal+=dt;this.comboT=Math.max(this.comboT,2.5);if(this.tube>this.tick+.35){this.tick=this.tube;this.say('tick',this.tube)}this.pts+=dt*(1.9+a*.9)*mix(.35,1,Math.max(this.flow,this.deep||0));this.tubeBest=Math.max(this.tubeBest,this.tube)}
  else if(this.tube&&a<.35){if(this.tube>.55){const h=this.tubeRg>this.tube*.45;this.move((this.tube>3?'Deep barrel':this.tube>1.5?'Barrel':'Cover-up')+(h?', rail in hand':''),this.tube*(h?.65:.55),this.tube.toFixed(1)+' s');this.say('spit',this.tube)}this.tube=0;this.tick=0}
  // ---- the whitewater behind
  this.danger=ss(W.land+.1,W.land+1.35,a);if(a>W.land+.7)this.v+=dt*1.3; // the foam ball gives a last shove
  if(a>W.land+1.55+.12*rg){this.crash(this.tube>.8?'The barrel closed':'The whitewater caught you');return}
  if(vn<2.6&&this.f>.35&&a>-1.2){this.slow=(this.slow||0)+dt;if(this.slow>.8){this.crash('Too slow');return}}else this.slow=0;
  this.grabT+=((I.grab>.3?1:0)-this.grabT)*ex(10,dt);
  this.lean(dt);this.mark(dt,1);
  if(W.zc>END)this.finish('beach')}
 lean(dt){ // board angles: the nose follows the line, the rail goes in with the turn
  const v=this.v/this.k,cen=cl(this.psiV*v/9.81*.74,-.80,.88);this.roll+=(cen-this.roll)*ex(9,dt);
  const f=this.tx.clone().multiplyScalar(Math.cos(this.psi)).addScaledVector(this.ts,Math.sin(this.psi));
  // the water runs up the face, so a board held level still points a little down it
  const dn=.26*this.steep*Math.max(0,Math.cos(this.psi));f.addScaledVector(this.ts,-dn).normalize();
  const n=this.n.clone().lerp(V(0,1,0),mix(.10,.62,this.steep*this.steep)).normalize();
  const s=V().crossVectors(f,n).normalize();n.crossVectors(s,f).normalize();const r=this.roll;n.multiplyScalar(Math.cos(r)).addScaledVector(s,-Math.sin(r));s.crossVectors(f,n).normalize();
  const k=ex(16,dt||.1);this.fw.lerp(f,k).normalize();this.up.lerp(n,k).normalize()}
 smackUp(lim){this.endTurn();this.turnA=0;this.over=0;this.load=0;const vn=this.v/this.k,cn=vn*Math.sin(this.psi),q=cl((cn-2.3)/5.5);this.snapT=this.time;this.free_=Math.max(this.free_||0,1.1);
  this.smk={t:0,T1:cl((lim+.02-this.f)*this.L/Math.max(5*this.k,this.v*.95),.09,.34),f0:this.f,lim,psi0:this.psi,v0:this.v,q,hit:0,n:this.a>-.55?'Re-entry':vn>11.5?'Fins-free snap':'Off the lip'}}
 smack(dt){this.place(dt);this.cT+=dt;const S=this.smk,k=this.k,p0=this.psi;S.t+=dt;const T2=.46;let vx;
  if(S.t<S.T1){const u=S.t/S.T1;this.psi+=(1.30-this.psi)*ex(13,dt);this.f=mix(S.f0,S.lim+.01,u*(1.45-.45*u));vx=.62}
  else{const w=cl((S.t-S.T1)/T2);if(!S.hit){S.hit=1;S.psi1=this.psi;this.say('smack',{q:S.q,n:S.n});this.shake=Math.max(this.shake,.45+.4*S.q)}
   const e=w*w*(3-2*w);this.psi=mix(S.psi1,-1.62,e);this.f=S.lim+.01+.035*Math.sin(Math.min(1,w*1.5)*Math.PI)-.17*ss(.35,1,w);vx=mix(.55,.30,Math.sin(w*Math.PI));S.w=w}
  this.lipT=S.hit?Math.sin(Math.PI*Math.min(1,S.w*1.15)):0;this.pos.y+=.16*this.lipT*Math.min(1,k);
  this.psiV=(this.psi-p0)/Math.max(dt,1e-4);this.x+=S.v0*vx*dt;this.danger=0;this.crouch*=Math.exp(-dt*8);this.pump*=Math.exp(-dt*8);this.grabT*=Math.exp(-dt*9);this.rg=0;this.want=S.hit?-1:.4;this.inTube*=Math.exp(-dt*5);if(this.comboT>0)this.comboT-=dt;
  this.lean(dt);this.mark(dt,1);
  if(S.hit&&S.w>=1){this.smk=null;this.lipT=0;this.v=Math.max(S.v0*.92,7.2*k);this.psi=-1.5;this.psiV=-1.2;this.snapT=this.time;this.turnDir=-1;this.turnA=this.turnV=this.turnF=0;this.flow=1;this.low=undefined;this.latch_=.4;this.turns++;this.move(S.n,.85+1.5*S.q+.55*ss(-1.8,-.1,this.a))}}
 lipHit(c){if(this.snapT>0&&this.time-this.snapT<.7)return;this.snapT=this.time;this.say('lip',c);this.shake=Math.max(this.shake,.35)}
 endTurn(){const A=this.turnA,v=this.turnV||0,f=this.turnF||0;if(A>1.35&&v>6.2){const q=(A-.9)*(v/9)*(.55+.75*cl(f))*(this.turnSnap?1.2:1);let n='';if(this.turnDir<0&&f>.8)n='Top turn';else if(A>2.5&&this.a<-.9)n='Cutback';else if(this.turnDir>0&&f<.75&&A>1.6)n='Bottom turn';else if(A>2)n='Carve';if(n){this.turns++;this.move(n,q*(n==='Bottom turn'?.28:.62));}}this.turnSnap=0}
 // different tricks linked without a pause are worth more and more. The same one again is worth a little less each time
 move(n,p,extra=''){let same=0;for(const m of this.moves)if(m[0]===n)same++;p*=Math.max(.30,Math.pow(this.place_.rep||.76,same));if(p>.2||n==='Bottom turn'){this.combo=this.comboT>0?n===this.last?this.combo:Math.min(8,this.combo+1):1;this.comboT=4.6;this.last=n}const mult=1+.15*Math.max(0,this.combo-1);p*=mult;this.moves.push([n,p]);this.best=Math.max(this.best||0,this.combo);this.pts+=p;if(Math.floor(this.pts/10)>this.mile){this.mile=Math.floor(this.pts/10);this.say('mile',this.mile)}this.say('move',{n,p,extra,combo:this.combo,mult})}
 get points(){return Math.round(this.pts*20)*5}
 // how high: mostly the speed you climbed with, and a crouch let go at the top adds the rest. Aimed so that the wave is there again when you come down
 launch(c,pop,q=.5){this.load=0;this.over=0;const k=this.k,up=cl(c*.64+(pop?1.4+1.7*q:.7)*Math.min(1,k+.25),1.8,8.9*Math.sqrt(Math.min(1.15,k+.1)));this.endTurn();const vx=this.v*Math.max(.55,Math.cos(this.psi)),z0=this.pos.z-W.zc;let zt=z0,yt=this.pos.y*.8,T=1;for(let i=0;i<3;i++){T=(up+Math.sqrt(Math.max(0,up*up+20.6*(this.pos.y-yt))))/10.3;const x=this.x+(vx-W.pv*.8)*T;surf(x,rowAt(x,.74),this.p1);zt=this.p1.z-W.zc;yt=this.p1.y}this.air={T,c0:c,vx,vy:up,vz:(zt+.15-z0)/T,z:z0,y:this.pos.y+.05,spin:0,sv:0,t:0,base:this.pos.y,peak:0,grab:0,psi0:this.psi};this.say('launch',up)}
 fly(dt,I){const A=this.air;A.t+=dt;A.vy-=9.81*1.05*dt;A.y+=A.vy*dt;A.z+=A.vz*dt;if(!(I.grab>.3))A.vz+=I.x*.8*dt;if(Math.abs(I.x)<.3)A.free=1;this.x+=A.vx*dt;A.peak=Math.max(A.peak,A.y-A.base);
  const w=(I.spin||(A.free&&I.grab<.3&&Math.abs(I.x)>.55?Math.sign(I.x):0))*7.6;A.sv+=(w-A.sv)*ex(w?9:5,dt);A.spin+=A.sv*dt;if(!w){const near=Math.round(A.spin/Math.PI/2)*Math.PI*2,e=near-A.spin;if(Math.abs(e)<1.5)A.spin+=e*ex(7,dt)}
  // which grab: where the stick points while the button is held. Straight ahead the nose, back the tail, to the sides the two rails, and nothing is an Indy
  if(I.grab>.3){A.grab+=dt;const gx=I.x||0,gy=I.y||0,g=Math.hypot(gx,gy)<.45?A.g&&A.gt[A.g]>.14?A.g:'indy':Math.abs(gy)>Math.abs(gx)?gy>0?'nose':'tail':gx<0?'stale':'slob';if(g!==A.g){A.g=g;this.say('grab',g)}A.gt=A.gt||{};A.gt[g]=(A.gt[g]||0)+dt}this.grabT+=((I.grab>.3?1:0)-this.grabT)*ex(12,dt);
  this.pos.set(this.x,A.y,W.zc+A.z);this.a=phase(this.x);
  const L0=1-ss(0,.75,A.t);const ps=this.psi*L0-.10;const f=V(Math.cos(ps),Math.sin(ps)*.75*cl(.4+A.vy*.2,-.6,1),-Math.sin(ps)*.4);f.applyAxisAngle(V(0,1,0),-A.spin);f.normalize();
  const n=V(0,1,-.12*(1-L0)).normalize(),s=V().crossVectors(f,n).normalize();n.crossVectors(s,f);const k=ex(14,dt);this.fw.lerp(f,k).normalize();if(this.fw.lengthSq()<.5)this.fw.copy(f);this.up.lerp(n,k).normalize();
  if(A.vy<0){ // find the water below
   let best=null;for(let q=1.02;q>-.9;q-=.03){surf(this.x,rowAt(this.x,q),this.p1);if(this.p1.z-W.zc>=A.z-.12){best=[q,this.p1.y];break}}
   const back=A.z<-1.0&&!best;if(best&&A.y<=best[1]){this.land(best[0])}else if(!best){surf(this.x,.9,this.p1);if(A.y<W.H*.62||A.t>2.6)A.z<-.8?this.finish('out'):this.land(.98)}}}
 land(f){const A=this.air,r=A.spin/(2*Math.PI),off=Math.abs(A.spin-Math.round(r)*2*Math.PI);this.air=null;this.f=f;const tn=Math.round(Math.abs(r)*2)/2;this.shake=.6;this.say('land',A);
  if(off>1.15||this.a>W.land+.9){this.crash(off>1.15?'Landed sideways':'Landed in the foam');return}
  const ft=A.peak*3.281;this.airBest=Math.max(this.airBest,ft);this.psi=-.55;this.psiV=0;this.v=Math.max(6.4,A.vx*.96);
  if(A.t>.5){const deg=Math.round(Math.abs(r))*360;const gk=A.grab>.2?Object.entries(A.gt).sort((a,b)=>b[1]-a[1])[0][0]:'',G=gk?GRABS[gk]:null,n=(G?(gk==='slob'&&this.front===false?'Mute':G[0])+' ':'')+(deg?deg+' air':A.peak>2.4?'huge air':A.peak>1.3?'big air':'air');this.move(n.charAt(0).toUpperCase()+n.slice(1),.55+A.peak*.55+Math.abs(tn)*1.7+(G?G[1]:0),ft.toFixed(0)+' ft')}
  this.place(0)}
 crash(w){this.smk=null;this.lipT=0;this.why=w;this.state='wipe';this.end=0;this.tube=0;this.wipe={v:V(this.v*.55,2.2,2.5),w:V((this.rnd()-.5)*9,4,5),p:this.pos.clone(),b:this.pos.clone(),bv:V(this.v*.4,5.4,1.5),bw:V(5,3,6)};this.shake=1.4;this.say('wipe',w)}
 tumble(dt){this.end+=dt;const w=this.wipe;for(const[p,v]of[[w.p,w.v],[w.b,w.bv]]){v.y-=9.8*dt;v.multiplyScalar(Math.exp(-dt*.9));p.addScaledVector(v,dt);p.z+=W.c*dt*.8;const fl=.1;if(p.y<fl){p.y=fl;v.y=Math.abs(v.y)*.2}}this.pos.copy(w.p);this.danger*=Math.exp(-dt*3);this.inTube*=Math.exp(-dt*4)}
 finish(k){this.smk=null;this.lipT=0;this.endTurn();if(this.tube>.55){this.move('Barrel',this.tube*.55,this.tube.toFixed(1)+' s')}this.tube=0;this.air=null;this.state='done';this.how=k;this.end=0;this.say('done',k);this.f=cl(this.f,-.2,.7)}
 cruise(dt){this.end+=dt;this.rg=(this.rg||0)*Math.exp(-dt*5);W.H*=Math.exp(-dt*.12);this.place(dt);this.psiV=0;this.psi+=(-.10-this.psi)*ex(1.6,dt);this.v+=(7.4*this.k-this.v)*ex(.8,dt);const tx=W.xp+7*this.k*this.k;this.x+=(this.v+cl((tx-this.x)*.35,-2,3.5))*dt;this.f+=(.22-this.f)*ex(1.1,dt);this.inTube*=Math.exp(-dt*4);this.danger*=Math.exp(-dt*3);this.grabT*=Math.exp(-dt*6);this.pump*=Math.exp(-dt*4);this.fwd=this.back=0;this.lean(dt);this.mark(dt,.6)}
 mark(dt,k){const T0=this.trail;if(!T0)return;const xt=this.x-.78*Math.cos(this.psi),b=Math.floor(xt/TRX),M=W.zc+W.mo-surf(xt,this.u,this.p1).s*W.H+.78*Math.sin(this.psi);const lo=this.lb===undefined||Math.abs(b-this.lb)>60?b:this.lb;const d=T0.image.data,st=lo<=b?1:-1;for(let i=lo;;i+=st){const j=((i%TRAIL)+TRAIL)%TRAIL*4,q=lo===b?1:(i-lo)/(b-lo);d[j]=mix(this.lM??M,M,q);d[j+1]=this.t;d[j+2]=cl(Math.abs(this.roll)*1.3+.12+this.back*.4);d[j+3]=k;if(i===b)break}
  for(let i=b+3;i<b+30;i++){d[(((i%TRAIL)+TRAIL)%TRAIL)*4+3]=0}this.lb=b;this.lM=M;T0.needsUpdate=true;this.trail0=b-TRAIL+34}
 judge(){return Math.min(10,10*(1-Math.exp(-this.pts/((this.place_.par||17)*Math.pow(Math.max(.75,this.swell.run/29),.42)))))}
}
// a simple rider for the title screen, and for testing: reads the wave the way a person would
export function auto(r,I,t){const a=r.a??0,f=r.f,slow=r.peel<7.6;I.jump=false;I.snap=false;I.pump=0;I.stall=0;I.grab=0;I.spin=0;I.y=0;I.stroke=0;if(r.state==='paddle'){I.x=0;I.stroke=r.age%.42<.02?1:0;I.jump=r.f>.55;return I}if(r.air){I.x=0;I.grab=r.air.t>.12&&r.air.vy>-3?1:0;return I}
 const go=f0=>{I.x=cl(-(f0-f)*2.6+r.psi*.55,-1,1)};if(r.mid){I.x=r.midT>.6?-1:0;return I}if(r.time<.8){I.x=.55;return I}if(r.time<1.35){I.x=-.75;return I}
 if(a>1.7){go(.38);I.pump=1}
 else if(a>-.55&&slow){go(.40);I.pump=1;r.dir=1}
 else if(!slow){go(.36);if(a<.35)I.stall=.8;else if(a>1.35)I.pump=.8;else if(a<.9&&r.v/r.k>r.peel)I.stall=.3}
 else{ // open face: bottom turn, top turn, and a cutback when too far out
  if(a<-2.6&&r.dir>0&&f>.45)r.dir=-2;if(r.dir===-2){I.x=1;I.snap=r.psi>-2.2;if(r.psi<-2.0||f<.12){r.dir=1}return I}
  if(f>.80&&r.dir>0)r.dir=-1;if(f<.16&&r.dir<0)r.dir=1;I.x=r.dir>0?-.88:1;I.snap=r.dir<0&&f>.62;I.pump=r.dir>0?.8:0}if((r.cT??9)<3.6)I.x=Math.min(I.x,.55);return I}
// the same rider, but looking for airs
export function flyer(r,I,t){auto(r,I,t);if(r.state==='ride'&&!r.air&&r.a<-.2&&r.a>-2.6&&r.dir>0&&r.peel<7.6&&r.time>4){I.x=-.8;I.pump=1;if(r.f>.64&&r.psi>.3)I.jump=1}if(r.air){I.spin=r.air.t<.62&&r.air.vy>-6?1:0}return I}
