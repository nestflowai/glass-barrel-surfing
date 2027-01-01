// The ground under your feet at a real beach: sand, rocks, trees, walls, cars and people, for walk.js.
// It is read from the very meshes the beach is drawn with, in a square around you, a little with every picture, and read again when you have walked on.
// So a foot stands on the stone you see and your shoulder stops at the wall you see. Kept in the land's own coordinates, asked in the game's.
import {Matrix4,Vector3} from 'three';import {SO} from './solid.js';import {PT} from './point.js';
const SIDE=34,N=SIDE*2,FAR=13,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// the beaches where you can get out: how far along them you may go, and how far up from the water (meters)
// sand: how wide it is, from the water to the first grass
export const SHORES={snapper:{u:[-318,860],up:250,sand:66}};
const P=new Float32Array(15),Q=new Float32Array(15);
class Near{
 constructor(u,v){this.u=Math.round(u);this.v=Math.round(v);this.a=this.u-SIDE;this.b=this.v-SIDE;this.T=[];this.K=[];this.C=[];this.B=new Array(N*N);this.done=0}
 // kind 0: the ground, 2: rock, 3: a road, you can stand on those. 1: you can't, it is only in the way
 add(t,k){const x0=Math.min(t[0],t[3],t[6]),x1=Math.max(t[0],t[3],t[6]),z0=Math.min(t[2],t[5],t[8]),z1=Math.max(t[2],t[5],t[8]),n=this.K.length;this.K.push(k);for(let i=0;i<9;i++)this.T.push(t[i]);
  for(let i=Math.max(0,Math.floor(x0-this.a));i<=Math.min(N-1,Math.floor(x1-this.a));i++)for(let j=Math.max(0,Math.floor(z0-this.b));j<=Math.min(N-1,Math.floor(z1-this.b));j++)(this.B[i*N+j]||(this.B[i*N+j]=[])).push(n)}
 *read(grp){grp.updateWorldMatrix(true,true);const inv=new Matrix4().copy(grp.matrixWorld).invert(),L=[],im=new Matrix4(),m=new Matrix4(),base=new Matrix4(),c=new Vector3(),t=new Float32Array(9),a0=this.a,a1=a0+N,b0=this.b,b1=b0+N;let n_=0;
  grp.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position&&!o.userData.soft)L.push(o)});
  for(const o of L){const G=o.geometry,A=G.attributes,pos=A.position.array,I=G.index?G.index.array:null,n=I?I.length:A.position.count,stand=o.userData.ground?0:o.userData.stone?1+o.userData.stone:1;base.multiplyMatrices(inv,o.matrixWorld);
   if(o.isInstancedMesh&&A.q&&A.position.count<5){// a person or a plant: one picture that turns to you. In the way is the body, the trunk, or the middle of the bush
    const q=A.q.array;for(let i=0;i<o.count;i++){o.getMatrixAt(i,im);const e=im.elements,x=e[12],y=e[13],z=e[14];if(x<a0||x>a1||z<b0||z>b1)continue;if(!A.r){this.C.push([x,z,q[i*4+3]?.42:.26,y-.3,y+(q[i*4+3]?1.0:1.9)*q[i*4+1]]);continue}
     const w=Math.abs(q[i*4])*Math.hypot(e[0],e[1],e[2]),h=q[i*4+1]*Math.hypot(e[4],e[5],e[6]),f=q[i*4+3],tree=f<.21||Math.abs(f-.4)<.01;this.C.push([x,z,tree?cl(h*.018,.14,.36):w*.27,y-1,tree?y+h:y+h*.75])}yield;continue}
   if(!G.boundingSphere)G.computeBoundingSphere();const S=G.boundingSphere;
   for(let k=0,cnt=o.isInstancedMesh?o.count:1;k<cnt;k++){m.copy(base);if(o.isInstancedMesh){o.getMatrixAt(k,im);m.multiply(im);if(cnt>1){c.copy(S.center).applyMatrix4(m);const r=S.radius*m.getMaxScaleOnAxis();if(c.x+r<a0||c.x-r>a1||c.z+r<b0||c.z-r>b1||!(r>.02)){if(++n_%256===0)yield;continue}}}
    const e=m.elements;for(let i=0;i<n;i+=3){if(++n_%6000===0)yield;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let j=0;j<3;j++){const q=(I?I[i+j]:i+j)*3,x=pos[q],y=pos[q+1],z=pos[q+2],X=e[0]*x+e[4]*y+e[8]*z+e[12],Z=e[2]*x+e[6]*y+e[10]*z+e[14];t[j*3]=X;t[j*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];t[j*3+2]=Z;if(X<x0)x0=X;if(X>x1)x1=X;if(Z<z0)z0=Z;if(Z>z1)z1=Z}
     if(x1<a0||x0>a1||z1<b0||z0>b1)continue;this.add(t,stand)}}}
  this.done=1}
 // the ground at a spot: the highest thing to stand on that is not over `lim`
 high(u,v,lim){const i=Math.floor(u-this.a),j=Math.floor(v-this.b);if(i<0||j<0||i>=N||j>=N)return null;const L=this.B[i*N+j];if(!L)return null;const T=this.T;let y=-99;this.k=0;for(const n of L){if(this.K[n]===1)continue;const o=n*9,ax=T[o],az=T[o+2],bx=T[o+3]-ax,bz=T[o+5]-az,cx=T[o+6]-ax,cz=T[o+8]-az,d=bx*cz-bz*cx;if(Math.abs(d)<1e-7)continue;const px=u-ax,pz=v-az,s=(px*cz-pz*cx)/d,t=(bx*pz-bz*px)/d;if(s<-1e-4||t<-1e-4||s+t>1.0001)continue;const h=T[o+1]+s*(T[o+4]-T[o+1])+t*(T[o+7]-T[o+1]);if(h>y&&h<=lim){y=h;this.k=this.K[n]}}return y>-99?y:null}
 // everything closer than r between two heights. f gets how far, and the way out on the land
 body(u,v,r,y0,y1,f,all){for(const c of this.C){if(c[4]<y0||c[3]>y1)continue;const x=u-c[0],z=v-c[1],d=Math.hypot(x,z);if(d<c[2]+r)f(d-c[2],d>1e-4?x/d:1,d>1e-4?z/d:0)}
  const T=this.T,seen=this.s_||(this.s_=new Map()),id=this.n_=(this.n_||0)+1;for(let i=Math.max(0,Math.floor(u-r-this.a));i<=Math.min(N-1,Math.floor(u+r-this.a));i++)for(let j=Math.max(0,Math.floor(v-r-this.b));j<=Math.min(N-1,Math.floor(v+r-this.b));j++){const L=this.B[i*N+j];if(L)for(const n of L){const o=n*9,a=T[o+1],b=T[o+4],c=T[o+7];if(a<y0&&b<y0&&c<y0||a>y1&&b>y1&&c>y1)continue;if(this.K[n]!==1&&all===1)continue;
   if(u+r<Math.min(T[o],T[o+3],T[o+6])||u-r>Math.max(T[o],T[o+3],T[o+6])||v+r<Math.min(T[o+2],T[o+5],T[o+8])||v-r>Math.max(T[o+2],T[o+5],T[o+8]))continue;if(seen.get(n)===id)continue;seen.set(n,id);
   // the piece of it between the two heights
   let A=P,B=Q,m=3;for(let k=0;k<9;k++)A[k]=T[o+k];for(const[h,sg]of[[y0,1],[y1,-1]]){let w=0;for(let k=0;k<m;k++){const p=k*3,q=(k+1)%m*3,dp=(A[p+1]-h)*sg,dq=(A[q+1]-h)*sg;if(dp>=0){B[w++]=A[p];B[w++]=A[p+1];B[w++]=A[p+2]}if(dp>=0!==dq>=0){const t=dp/(dp-dq);B[w++]=A[p]+(A[q]-A[p])*t;B[w++]=h;B[w++]=A[p+2]+(A[q+2]-A[p+2])*t}}const t=A;A=B;B=t;m=w/3;if(!m)break}if(!m)continue;
   let best=9,bx=0,bz=0,pos=0,neg=0;for(let k=0;k<m;k++){const p=k*3,q=(k+1)%m*3,ex=A[q]-A[p],ez=A[q+2]-A[p+2],l=ex*ex+ez*ez,wx=u-A[p],wz=v-A[p+2],t=l>1e-9?cl((wx*ex+wz*ez)/l):0,x=wx-ex*t,z=wz-ez*t,d=Math.hypot(x,z),cr=ex*wz-ez*wx;if(l>1e-9)cr>0?pos++:neg++;if(d<best){best=d;bx=x;bz=z}}
   if(best>r)continue;if(pos&&neg||m<3||best<1e-4)f(best,best>1e-4?bx/best:0,best>1e-4?bz/best:0);else f(-best,-bx/best,-bz/best)}}}}
// the place, as walk.js asks for it. `same`: the land lies still while you walk, so it speaks the game's own map
const loc=(x,z)=>SO.loc(x,z);
export const SHORE={same:1,key:'',now:null,nxt:null,it:null,grp:null,y:0,
 // called with every picture: gets the ground around a spot ready, and the next piece of it before you get there
 work(key,grp,x,z,ms=1.5){if(!SHORES[key]||!grp)return;if(this.key!==key||this.grp!==grp){this.key=key;this.grp=grp;this.now=this.nxt=this.it=null}const[u,v]=loc(x,z),n=this.now,far=m=>Math.max(Math.abs(u-m.u),Math.abs(v-m.v));
  if(this.nxt&&far(this.nxt)>FAR+6)this.nxt=this.it=null;if(!this.nxt&&(!n||far(n)>FAR)){this.nxt=new Near(u,v);this.it=this.nxt.read(grp)}
  if(this.it){const t=performance.now();let k=0;do{this.it.next();k++}while(!this.nxt.done&&performance.now()-t<ms&&k<400);if(this.nxt.done){this.now=this.nxt;this.nxt=this.it=null}}},
 get ready(){return!!this.now},
 sandy(x,z){const[u,v]=loc(x,z);return v-PT.co(u)<SHORES[this.key].sand},
 // may you be there at all? Past the ends of the beach nothing is built to be walked on
 inside(u,v){const S=SHORES[this.key];return u>S.u[0]&&u<S.u[1]&&v-PT.co(u)<S.up},
 high(x,z,lim=this.y+.62){const[u,v]=loc(x,z),h=this.now&&this.now.high(u,v,lim);return h===null||h===undefined?SO.high_?SO.high_(u,v):-9:h},
 // what you stand on: 0 the ground, 2 rock, 3 road
 get kind(){return this.k||0},
 foot(x,z){const h=this.high(x,z);this.k=this.now?this.now.k:0;return h},
 top(x,z){return this.high(x,z,99)},
 // meters to the water: under zero where the sea covers the ground
 back(x,z){return this.high(x,z)>0?1:-1},
 open(x,z){const[u,v]=loc(x,z);return this.inside(u,v)},
 things(x,z,f){if(!this.now)return;const[u,v]=loc(x,z),y=this.y;this.now.body(u,v,.36,y+.64,y+1.75,(d,a,b)=>{if(a||b){const q=SO.dir(a,b);f([d,q[0],q[1]])}});this.now.body(u,v,.36,y+.18,y+.64,(d,a,b)=>{if(a||b){const q=SO.dir(a,b);f([d,q[0],q[1]])}},1)},
 // is a ball of this size at this height inside something (the camera)
 wall(x,y,z,r=.22){if(!this.now)return false;const[u,v]=loc(x,z);let hit=false;this.now.body(u,v,r,y-r,y+r,()=>{hit=true});return hit},
 ladders:()=>[],edge:()=>({d:99,nx:0,nz:1}),deep:()=>1.7,
 // how far ahead the rock ends over water deep enough to jump into. 0 when it doesn't
 brink(x,z,fx,fz){const y=this.y;if(y<.15||y>3.2)return 0;let d=0;for(let s=.1;s<1.7;s+=.1)if(this.high(x+fx*s,z+fz*s)<y-.55){d=s;break}if(!d||!this.water(x+fx*(d+2.2),z+fz*(d+2.2)))return 0;for(const a of[1.0,1.7,2.5,3.3,4.2])for(const b of[-.35,.35])if(this.top(x+fx*(d+a)-fz*b,z+fz*(d+a)+fx*b)>(a<1.2?-.45:-.85))return 0;return d},
 // room here for the board, and a way out to the open sea
 water(x,z){const[u,v]=loc(x,z);return!!SO.sea(u,v,.7)},
 // the way to the nearest sand you can walk out on, from the water: [meters, direction in the game's map]
 sand(x,z){let b=null;const[u,v]=loc(x,z);for(let i=-14;i<=14;i++){const a=u+i*5,c=PT.co(a);if(!this.inside(a,c))continue;const d=Math.hypot(a-u,c-v);if(b&&d>b[0])continue;const[p,q]=PT.sea(a,c-4);let clear=true;for(let k=0;k<=12&&clear;k++){const X=x+(p-x)*k/12,Z=z+(q-z)*k/12;for(const o of[-1.5,0,1.5])if(SO.hit(X+o,Z)||SO.hit(X,Z+o))clear=false}if(clear)b=[d,Math.atan2(-(q-z),p-x)]}return b}};
