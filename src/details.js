// The small things: a hand in the wave, water that runs off after a soaking, a blink, both arms up after a good barrel.
// Nothing here touches how the board rides. It only reads the ride, moves the arms a little and adds drops
import * as T from 'three';import {W,surf,rowAt} from './water.js';import {WET,LID} from './surfer.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,rr=(a,b)=>a+Math.random()*(b-a);
export function makeDetails(sf,drops,mist){const on=Object.assign({hand:1,run:0,blink:0,claim:1},window.DETAILS||{});
 const p=V(),q=V(),z=V(),M=new T.Matrix4(),best=V(),sL=V(),sW=V(),hw=V(),last=V();let hy=[1,1],hold=0,lean=0,reach=0,touch=0,wet=.5,acc={},bt=2,bp=9,cT=9,cQ=0,ux=0,tubeWas=0;const tgt=[-.4,.8,-.6];
 const every=(k,rate,dt,fn)=>{acc[k]=(acc[k]||0)+rate*dt;let n=0;while(acc[k]>=1&&n++<40){acc[k]--;fn()}if(acc[k]>2)acc[k]=0};
 return{on,get touch(){return touch},get wet(){return wet},
  soak(v){wet=Math.max(wet,v)},
  cheer(sec){if(on.claim&&sec>1.2){cT=0;cQ=cl((sec-1)/2.5,.55,1)}},
  // the arms, just before the body is posed
  arms(ride,dt,P,time){const back=ride.front===false,S=back?-1:1,key=back?'hf':'hb';touch=0;
   const want=on.hand&&ride.state==='ride'&&!ride.air&&!ride.smk&&(ride.rg||0)<.2?ss(.25,.6,ride.inTube)*(1-ss(.5,.9,ride.danger)*.5):0;
   hold+=(want-hold)*(1-Math.exp(-dt*5));
   if(hold>.02){z.crossVectors(ride.fw,ride.up).normalize();M.makeBasis(ride.fw,ride.up,z);const lx=back?.34:-.38;
    // where the wall of water is, level with the chest and a little behind (or ahead, riding with your back to it)
    let bd=9;const B=sf.B,sh=B&&(back?B.upperarm01_R:B.upperarm01_L);if(sh){sh.getWorldPosition(sW);sW.sub(ride.pos);sL.set(sW.dot(ride.fw),sW.dot(ride.up),sW.dot(z))}
    const wx=ride.x+ride.fw.x*lx,u0=rowAt(wx,-.12),u1=Math.min(1,rowAt(wx,1)+.06);
    for(let i=0;i<=40;i++){surf(wx,u0+(u1-u0)*i/40,p);q.copy(p).sub(ride.pos);const X=q.dot(ride.fw),Y=q.dot(ride.up),Z=q.dot(z);if(Z>-.42)continue;const d=Math.hypot(X-sL.x,Y-sL.y,Z-sL.z);if(d<bd){bd=d;best.set(X,Y,Z);hw.copy(p)}}
    if(bd<9){const k=1-Math.exp(-dt*9);q.copy(sL).sub(best).setLength(.10).add(best);tgt[0]+=(q.x-tgt[0])*k;tgt[1]+=(q.y-tgt[1])*k;tgt[2]+=(q.z-tgt[2])*k;reach=bd}else reach=9;
    const near=ss(1.35,.95,reach)*hold,h=P[key];lean+=(near-lean)*(1-Math.exp(-dt*6));h[0]=mix(h[0],tgt[0],near);h[1]=mix(h[1],tgt[1]+.010*Math.sin(time*23)+.008*Math.sin(time*31),near);h[2]=mix(h[2],tgt[2]*S,near); // the water pulls at the hand
    P.p[1]-=.045*lean;P.p[2]-=.05*S*lean;P.cp+=.16*lean;P.cy-=(back?-.10:.16)*lean;touch=near*ss(.86,.72,reach)}
   // out of a good barrel: up out of the crouch, chest open to where the board is going, both arms up. A second and a half and it is over
   if(cT<1.9){cT+=dt;const k=ss(0,.30,cT)*ss(1.9,1.25,cT)*cQ,f=P.hf,g=P.hb,w=.04*Math.sin(cT*9),C=[.36,1.98,.70,-.05,1.98,-.62,.60];if(ride.state==='ride'&&!ride.air){f[0]=mix(f[0],C[0],k);f[1]=mix(f[1],C[1]+w,k);f[2]=mix(f[2],C[2],k);g[0]=mix(g[0],C[3],k);g[1]=mix(g[1],C[4]-w,k);g[2]=mix(g[2],C[5],k);P.p[1]+=(.78-P.p[1])*k*.8;P.pp*=1-.75*k;P.cp*=1-.85*k;P.cy=mix(P.cy,C[6],k)}}
  },
  // water, once the body is where it is
  water(ride,dt,time,uw){
   // the hand in the wall belongs to the ride. End the ride with the hand still in the water and nobody told it to stop: it went on spraying while you paddled and sat
   if(ride.state!=='ride')touch=0;if(ride.prone){touch=hold=lean=0;cT=9}
   if(uw){wet=1;return}
   const rain=0;wet=Math.max(.34+rain,wet-dt*(wet>.6?.085:.03));WET.value=on.run?wet:.5;
   if(ride.prone)wet=Math.max(wet,.62);
   if(on.run&&ride.state==='ride'){if(ride.inTube>.5)wet=Math.max(wet,.75);if(ride.smk&&ride.smk.hit)wet=1}
   // the hand opens a seam in the wall: fine spray off the fingers and a pale line that is left behind
   if(touch>.15){const B=sf.B,w=B&&(ride.front===false?B.wrist_R:B.wrist_L);if(w){sf.root.updateMatrixWorld(true);w.getWorldPosition(p);const v=ride.v;q.copy(hw).sub(p);if(q.length()<.5)p.addScaledVector(q,.75);
     // thrown up and out by the fingers
     every('hs',900*touch,dt,()=>{const k=Math.random();drops.add(p.x-ride.fw.x*rr(-.05,v*dt),p.y+rr(-.03,.06),p.z+rr(-.02,.06),ride.fw.x*v*mix(.45,.98,k),rr(.6,1.3+2.2*k),W.c*rr(.78,1.0)+rr(.1,1.5),Math.random()<.16?rr(.06,.12):rr(.018,.055),rr(.22,.60),rr(.8,1)*touch,1.7)});
     // the seam: it stays on the wall while the surfer moves on
     every('hm',480*touch,dt,()=>drops.add(p.x-ride.fw.x*rr(0,v*dt),p.y+rr(-.02,.03),p.z+.02,ride.fw.x*v*rr(.0,.10),rr(.9,1.5),W.c*.99,rr(.045,.10),rr(.6,1.3),rr(.6,.95)*touch,1.7))}}
   // running off: elbows, hands, the hem of the shorts, the hair and the edge of the board, in proportion to how wet they are
   const run=on.run&&sf.B&&sf.body.visible&&ride.state!=='wipe'?ss(ride.prone?.64:.45,1,wet):0;if(run>.02&&!(ride.prone&&wet>.9)){sf.root.updateMatrixWorld(true);const B=sf.B,from=['wrist_L','wrist_R','lowerarm01_L','lowerarm01_R','lowerleg01_L','lowerleg01_R','head','upperleg02_L','upperleg02_R'];
    const vx=ride.fw.x*ride.v,vy=ride.fw.y*ride.v*.5,vz=ride.prone?0:ride.fw.z*ride.v;
    every('dr',420*run*run,dt,()=>{const n=from[Math.floor(Math.random()*from.length)];B[n].getWorldPosition(p);if(n==='head')p.y+=.08;drops.add(p.x+rr(-.06,.06),p.y-rr(.0,.07),p.z+rr(-.06,.06),vx*rr(.80,.99),vy+rr(-.5,.25),vz*rr(.8,1)+rr(-.2,.3),Math.random()<.25?rr(.028,.046):rr(.013,.028),rr(.30,.60),1,1.0)});
    if(!ride.prone)every('db',200*run,dt,()=>{const a=rr(-.85,.5),k=Math.random()<.5?1:-1;p.set(a,.05,k*.25).applyMatrix4(sf.board.matrixWorld);drops.add(p.x,p.y,p.z,vx*rr(.7,.95),vy+rr(-.3,.4),vz+rr(-.4,.4),rr(.016,.04),rr(.2,.45),.9,1.2)})}
   // paddling: one small splash where each hand goes into the water, and nothing while the hands are still
   if(ride.prone&&sf.B){const o=ride.state==='out'&&ride.o,go=ride.stroke>.25&&!(o&&(o.sit>.3||o.dv>.2));if(go){sf.root.updateMatrixWorld(true);['wrist_L','wrist_R'].forEach((n,i)=>{sf.B[n].getWorldPosition(p);q.copy(p).sub(ride.pos);const y=q.dot(ride.up),was=hy[i];hy[i]=y;if(was>.10&&y<=.10){p.addScaledVector(ride.up,.03-y).addScaledVector(ride.fw,.16);for(let j=0,m=18+Math.round(14*(ride.hard||0));j<m;j++)drops.add(p.x+rr(-.07,.07),p.y,p.z+rr(-.07,.07),ride.fw.x*ride.v*rr(.2,.7)+rr(-.45,.45),rr(.5,2.1),ride.fw.z*ride.v*rr(.2,.7)+rr(-.6,.6),Math.random()<.25?rr(.05,.09):rr(.018,.05),rr(.24,.48),rr(.6,.95),1.5)}})}else hy[0]=hy[1]=-1}
   // just up from under a wave: for a second it pours off the back, the arms and the deck in sheets
   if(on.run&&ride.prone&&wet>.90){const B=sf.B,from=['spine01','spine03','upperarm01_L','upperarm01_R','lowerarm01_L','lowerarm01_R','upperleg01_L','upperleg01_R','head'],f=ss(.90,.99,wet);sf.root.updateMatrixWorld(true);every('sh',1700*f,dt,()=>{const n=from[Math.floor(Math.random()*from.length)];B[n].getWorldPosition(p);const k=Math.random()<.5?1:-1;drops.add(p.x+rr(-.12,.12),p.y+rr(.02,.14),p.z+k*rr(.05,.20),ride.fw.x*rr(.2,1.2),rr(-.3,.7),k*rr(.2,1.3),Math.random()<.2?rr(.05,.10):rr(.018,.05),rr(.25,.6),rr(.7,1),1.5)})}
   // blinking: every few seconds, now and then twice, and always when water hits the face
   bt-=dt;bp+=dt;if(bt<0){bp=0;bt=Math.random()<.18?.28:rr(2.2,5.2)}LID.value=on.blink?ss(0,.055,bp)*ss(.19,.09,bp):0}
 }}
