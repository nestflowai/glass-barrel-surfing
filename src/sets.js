// The rest of the set, drawn: the waves behind yours, already rolling in, and the ones before it, broken and running up to the beach.
// They are only there to look at. Where they are and what they do comes from train.js
import * as T from 'three';import {W} from './water.js';import {NU,R} from './profile.js';import {PT} from './point.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export class Sets{constructor(water){this.wa=water;this.list=[];this.q=1;this.fd=new Map();
  // far away nobody can count the points: a quarter of them along the wave, every second one up it, and none where the sheet runs out to the horizon
  const N=112,rows=[];const r0=Math.round(R[1]*.45*(NU-1)),r1=Math.round((R[5]+(1-R[5])*.62)*(NU-1));for(let j=r0;j<=r1;j+=2)rows.push(j);const M=rows.length,g=new T.BufferGeometry(),pos=new Float32Array((N+1)*M*3),idx=new Uint16Array(N*(M-1)*6);let k=0;
  for(let i=0;i<=N;i++)for(let j=0;j<M;j++){pos[k++]=i/N*2-1;pos[k++]=rows[j]/(NU-1);pos[k++]=0}
  k=0;for(let i=0;i<N;i++)for(let j=0;j<M-1;j++){const a=i*M+j,b=a+M;idx[k++]=a;idx[k++]=b;idx[k++]=a+1;idx[k++]=b;idx[k++]=b+1;idx[k++]=a+1}
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(idx,1));this.grp=new T.Group();
  for(let i=0;i<6;i++){const U={...water.U,zc:{value:0},H:{value:1},xp:{value:0},xm:{value:0},g:{value:.5},trw:{value:new T.Vector4(0,0,0,0)},surfer:{value:new T.Vector4(0,-99,0,0)},brd:{value:new T.Vector4(1,0,0,-1)},ex:{value:new T.Vector4(1,-2,0,200)},exm:{value:new T.Vector2(0,0)},lw:{value:new T.Vector4(0,0,0,0)}};
   const m=new T.Mesh(g,water.mat(U));m.frustumCulled=false;m.visible=false;m.renderOrder=1;this.grp.add(m);this.list.push({m,U,on:0,z:0,H:0,kind:0})}}
 // back: the camera looks toward the beach
 tick(ride,show,back){const t=ride.train,L=this.list;this.grp.visible=!!show&&!!t;if(!t)return;const out=ride.state==='out',c=t.set,j=t.i,k=t.S.k,U0=this.wa.U,l=U0.lw.value;
  // paddling, every wave around you is there whichever way you look and however slow the computer is. A sheet that is not needed any more sinks away, it never blinks out
  const want=c.alone?[]:t.pool?[1,-1,-2]:out||ride.state==='paddle'?(this.q<1?[1,-1,2,-2]:[1,-1,2,-2,3,-3]):[-1,1,2,3].slice(0,this.q<1?2:c.n+1),F=this.fd,dt=W.t-(this.t0??-9),cut=this.nl!==ride.nl||dt<0||dt>.5;this.t0=W.t;this.nl=ride.nl;if(cut)F.clear();for(const i of F.keys())if(Math.abs(i-j)>3)F.delete(i);F.set(j,1);let n=0;
  for(const d of[1,-1,2,-2,3,-3]){const i=j+d,e=t.w.get(i),on=want.includes(d)&&!(!out&&d>0&&ride.inTube>.5&&ride.state==='ride')?1:0;let f=F.get(i);f=f===undefined?(cut||!e||e.gr<.5?on:0):f+Math.min(.8*dt,Math.max(-.4*dt,on-f));F.set(i,f);if(!e||e.z>-14||e.H*f<.03)continue;
   const s=L[n++],U=s.U,H=Math.max(.05,e.H*(e.gr*e.gr*(3-2*e.gr))*f*f*(3-2*f));s.on=1;s.i=j+d;s.z=e.z;s.H=H;s.kind=e.a>1?2:1;s.m.visible=true;U.zc.value=e.z;U.H.value=H;U.g.value=Math.sqrt(H/9.81);U.xm.value=e.x;U.xp.value=e.x+W.xs+(e.a-e.o)*W.Vp*U.g.value;U.ex.value.set(1+ss(.4,2.4,e.a),Math.max(-7,Math.min(13,e.a)),e.x,c.wide*k);U.exm.value.set(e.b*e.b*(3-2*e.b),e.n)}
  for(;n<6;n++){L[n].on=0;L[n].m.visible=false}
  // the white water the last one left behind it
  const p=t.w.get(j-1);if(p&&!c.alone&&p.z<-14)l.set(p.z,Math.max(.1,p.H),ss(.15,.8,p.H)*ss(.8,3,p.a),1);else l.w=l.z=0;if(PT.on&&p)this.wa.U.POk.value.y=p.x+W.xs+p.a*W.Vp*Math.sqrt(p.H/9.81)}}
