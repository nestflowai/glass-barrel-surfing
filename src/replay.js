// The last wave again. Nothing is filmed while you surf: only what your hands did is written down, and the wave as it was when you started to paddle for it.
// Playing the same hands on the same wave gives the very same ride, so it can be looked at from any side, at any speed, and be saved as a video.
const REF=new Set(['place_','swell','S','set','gearB','trail','onflip','rnd']);
const HAND=['x','y','pump','stall','grab','spin','crouch','turn','jump','dive','tap','stroke','snap','aim','keys'],N=HAND.length+1,MAX=120*240;
// a full copy, with everything that points at the same thing still pointing at the same thing
export const copy=(v,m,k)=>{if(v===null||typeof v!=='object'||k!==undefined&&REF.has(k))return v;if(m.has(v))return m.get(v);
 if(ArrayBuffer.isView(v)){const c=v.slice();m.set(v,c);return c}
 if(v instanceof Map){const c=new Map();m.set(v,c);for(const[a,b]of v)c.set(a,copy(b,m));return c}
 if(Array.isArray(v)){const c=[];m.set(v,c);for(const x of v)c.push(copy(x,m));return c}
 const c=Object.create(Object.getPrototypeOf(v));m.set(v,c);for(const a of Object.keys(v))c[a]=copy(v[a],m,a);return c};
const put=(o,c)=>{for(const k of Object.keys(o))if(!(k in c))delete o[k];for(const k of Object.keys(c))o[k]=c[k]};
import {PT} from './point.js';
export class Replay{constructor(Ride,W,wd){this.R=Ride;this.W=W;this.wd=wd;this.buf=[new Float64Array(N*MAX),new Float64Array(N*MAX)];this.b=0;this.n=0;this.on=false;this.last=null}
 // everything the ride and the picture of it need
 snap(r){const m=new Map([[r.trail,r.trail]]),sw=[...new Set([r.swell,r.o&&r.o.S,this.wd.shaped])].filter(Boolean);
  const W={};for(const k of Object.keys(this.W))W[k]=this.W[k];return{r:copy(r,m),W,flip:this.R.flip,sm:this.wd.mind(),shaped:this.wd.shaped,sw:sw.map(s=>[s,s.air.x,s.set])}}
 back(r,s,turn){if(this.R.flip!==s.flip)turn();for(const[o,x,set]of s.sw){o.air.x=x;o.set=set}put(r,copy(s.r,new Map([[r.trail,r.trail]])));for(const k of Object.keys(s.W))if(k!=='wall'&&k!=='wall_'&&k!=='fat'&&k!=='thick'&&k!=='cast'&&k!=='land'&&k!=='g')this.W[k]=s.W[k];
  this.wd.swell(s.shaped);for(const k of Object.keys(s.W))if(k!=='g')this.W[k]=s.W[k];this.wd.mind(s.sm)}
 // live: once a picture, after the ride has moved
 begin(r){this.s=this.snap(r);this.n=0;this.on=true;this.full=false;this.marks=[]}
 write(h,I){if(this.n>=MAX){this.full=true;return}const b=this.buf[this.b],i=this.n++*N;b[i]=h;for(let j=1;j<N;j++)b[i+j]=+I[HAND[j-1]]||0}
 // over the back of the wave: the ride goes on for a moment on the other side
 mark(ph,seed){this.marks.push([this.n,ph,seed])}
 // it is over: this one is now the last wave, and the next one is written on the other sheet
 end(){if(!this.on)return;this.on=false;if(this.full||this.n<90)return;this.last={s:this.s,b:this.b,n:this.n,marks:this.marks};this.b=1-this.b}
 drop(){this.on=false;this.last=null}
 read(i,I){const b=this.buf[this.last.b],o=i*N;for(let j=1;j<N;j++)I[HAND[j-1]]=b[o+j];return b[o]}
 h(i){return this.buf[this.last.b][i*N]}
 // a look a little further on than the last step, and back again
 peek(r){const W={};for(const k in this.W)if(k!=='g')W[k]=this.W[k];return{r:copy(r,new Map([[r.trail,r.trail]])),W,pt:PT.keep()}}
 unpeek(r,k){put(r,k.r);Object.assign(PT,k.pt);for(const a in k.W)this.W[a]=k.W[a]}
 // one step of the last wave, just as it was
 step(r,i,I){for(const[n,ph,seed]of this.last.marks)if(n===i)r.out(ph,seed);r.step(this.read(i,I),I)}
 // looks through the whole last wave without showing it: when you stood up, flew, were in the barrel, hit the lip and how it ended. Seconds from the first stroke
 plan(r,I){const n=this.last.n,p={air:[],tube:[],hit:[],stand:0,side:0,end:0};let t=0,a=-1,u=-1,st=r.state;for(let i=0;i<n;i++){this.step(r,i,I);t+=this.h(i);
  if(!p.stand&&r.state!=='paddle')p.stand=t;if(p.stand&&!p.side&&r.state==='ride'&&!r.mid)p.side=t;if(st==='ride'&&r.state!=='ride')p.end=t;st=r.state;
  if(r.air&&a<0)a=t;else if(!r.air&&a>=0){p.air.push([a,t]);a=-1}
  if(r.inTube>.6&&u<0)u=t;else if(r.inTube<.3&&u>=0){p.tube.push([u,t]);u=-1}
  for(const[k,d]of r.ev)if(k==='smack'&&d.q>.3||k==='wipe')p.hit.push(t);r.ev=[]}
  if(a>=0)p.air.push([a,t]);if(u>=0)p.tube.push([u,t]);p.all=t;p.end=p.end||t;p.stand=p.stand||t;p.side=p.side||p.stand;return p}
}
