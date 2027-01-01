// The swell as the sea sends it: one line of waves behind the other, all at one speed, each one breaking at the same place off the beach.
// Far out they are low and green, near the break they stand up, inside it they are white water that shrinks on the way to the sand.
// The wave you are dealing with is one of them. The others are drawn from here, so nothing changes when the next one becomes yours.
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},ex=(k,dt)=>1-Math.exp(-k*dt);
// how far apart (in wave sizes, 88 is about ten seconds), how many stand behind yours while you ride, how tall and how wide those look. Long points hold the most
export const SETS={silverdragon:{n:0,gap:88,tall:1,wide:1,alone:1},riyue:{n:4,gap:80,tall:.84,wide:160},sebastian:{n:3,gap:80,tall:.85,wide:200},lobos:{n:4,gap:92,tall:.88,wide:280},chicama:{n:4,gap:86,tall:.88,wide:330},uluwatu:{n:3,gap:92,tall:.86,wide:260},kumari:{n:3,gap:92,tall:.86,wide:260},cloud9:{n:3,gap:84,tall:.84,wide:150},cloudbreak:{n:3,gap:96,tall:.83,wide:190},tsurigasaki:{n:3,gap:88,tall:.84,wide:260},nazare:{n:3,gap:120,tall:.84,wide:300},noronha:{n:3,gap:88,tall:.83,wide:190},skeletonbay:{n:3,gap:92,tall:.86,wide:340},gland:{n:3,gap:92,tall:.86,wide:260},pipeline:{n:2,gap:90,tall:.80,wide:150},trestles:{n:3,gap:82,tall:.86,wide:230},jbay:{n:3,gap:86,tall:.88,wide:320},macaronis:{n:3,gap:82,tall:.84,wide:230},teahupoo:{n:1,gap:98,tall:.78,wide:130},bells:{n:3,gap:88,tall:.85,wide:260},trespalmas:{n:3,gap:92,tall:.82,wide:220},devereux:{n:3,gap:84,tall:.84,wide:170},snapper:{n:3,gap:80,tall:.86,wide:300},unstad:{n:2,gap:88,tall:.84,wide:200}};
export const MACHINE={n:1,gap:115,tall:1,wide:400}; // the wave pool: one every thirteen seconds, each the same as the last, breaking at the same spot in the middle
export const ALONE={n:0,gap:88,tall:1,wide:1,alone:1}; // a place that is not in the list, or one with same set in PLACES, has no neighbors at all
export const BACK=32,FRONT=2; // you can catch them from this far outside the break to this far inside it
import {PT} from './point.js';import {EX} from './size.js';
export class Train{
 // no: a wave to leave out. When you start, one would just have gone by, right where the camera is
 constructor(S,x,pos,zl){this.w=new Map();this.i=0;this.seed=S.seed||1;const c=S.set.same?S.wall?MACHINE:ALONE:S.lines||SETS[S.at]||ALONE;this.set=c;this.pool=c===MACHINE;this.x0=x;this.first=0;this.G=c.gap*S.k;this.x=x;this.zl=zl;this.ride=1;this.take(S,pos)}
 // which wave of the set the one in front of you is
 take(S,pos){this.S=S;this.s0=pos-this.i;this.u=S.Vp*Math.sqrt(S.h[0]*.85/9.81);this.xs=1.2*S.k}
 rn(i,j=0){const s=Math.sin((i+this.seed*17)*12.9898+j*78.233)*43758.5453;return s-Math.floor(s)}
 gap(i){return this.S.set.same?this.G:this.G*mix(.88,1.12,this.rn(i))} // from wave i to the one behind it. Never quite the same twice
 z(i,zc){let z=zc;for(let j=this.i;j<i;j++)z-=this.gap(j);for(let j=this.i;j>i;j--)z+=this.gap(j-1);return z}
 pos(i){const n=this.S.set.n+1;return(((this.s0+i)%n)+n)%n}
 lull(i){return!this.S.set.same&&this.pos(i)===this.S.set.n}
 size(i){return this.S.set.same?1:this.lull(i)?this.low||.34:[.95,1.03,1.07,1][this.pos(i)%4]}
 brk(i){const e_=this.pool&&this.w.get(i);return(e_&&e_.bz!==undefined?e_.bz:this.zl)+(this.lull(i)?34:0)*this.S.k-(this.S.set.same?0:(this.rn(i,1)-.5)*7*this.S.k)} // a small one breaks closer in, and no two on exactly the same spot
 // how far along a wave is at its peak, by where it stands: under zero it is still green
 // It stands up little by little over many seconds, not all in the last two: q/8.87 is the seconds left
 age(i,z){const S=this.S,q=(z-this.brk(i))/S.k,s=q/8.87;return q<0?-.7*(1-Math.exp(s/.7))-3.9*(1-Math.exp(s/6.5)):Math.min(this.pool?60:13,q*S.k*6.6*S.k/(this.u*S.c))}
 tall(i,z){const S=this.S,q=(z-this.brk(i))/S.k;return S.h[0]*this.size(i)*(q<0?mix(.58,.86,ss(-95,-6,q)):.86*mix(1,.60,ss(8,80,q)))*(this.pool?this.sh(z):mix(.25,1,ss(-14,-80,z)))}
 // how it goes down on the last meters. At the end of the pool there is nothing left of it
 sh(z){return this.pool?mix(.03,1,ss(-15,-66,z))*mix(.22,1,ss(-238-EX,-220-EX,z)):mix(.3,1,ss(-14,-80,z))}
 // the same at a spot beside the peak
 side(a,d,u){return a-(Math.sqrt(d*d+this.xs*this.xs)-this.xs)/(u||this.u)}
 get(i,z){let e=this.w.get(i);if(!e){e={i,a:0,H:0,x:this.x,z,b:this.ride?0:1,o:0,oh:0,n:this.rn(i,2)*40,gr:0,new:1};this.w.set(i,e)}return e}
 // your own wave, handed over the way it is now: it rolls on to the beach
 own(W){const e=this.get(this.i,W.zc);Object.assign(e,{own:1,H:W.H,x:W.xm,a:(W.xp-W.xm-this.xs)/(W.Vp*W.g),z:W.zc,o:0,b:1,gr:1,new:0});e.px=W.xp-W.xm-this.xs;e.h=W.H/this.sh(W.zc)}
 clear(){this.w.clear()}
 // the pool: what has broken stays broken. As the wave gets lower on its way in, the white water does not pull back to the middle
 lay(e,px){e.a=px>0?px/(this.S.Vp*Math.sqrt(Math.max(.03,e.H)/9.81)):e.a}
 // out: you are between waves, everything follows the break. Otherwise you ride, and the others only stand behind you or run ahead
 step(dt,zc,H,x,out,g=0){this.x=x;this.ride=out?0:1;const S=this.S,c=this.set,k=S.k,lo=this.i-3,hi=this.i+3;for(const i of this.w.keys())if(i<lo||i>hi)this.w.delete(i);
  for(let i=lo;i<=hi;i++){if(!out&&i===this.i||i===this.no||this.pool&&i<this.first)continue;const z=this.z(i,zc),d=i-this.i;if(z>-13){this.w.delete(i);continue}if(this.pool){if(z<-300-EX)continue}else if(!out&&d<-1&&!this.w.has(i))continue; // in the pool a wave starts behind the factory wall
   const e=this.get(i,z);e.z=z;let a,h,ra=1.6,rh=1.6;if(this.pool&&!e.own&&e.ap!==undefined)e.a=e.ap;
   if(e.own){e.a=Math.min(13,e.a+dt*4/this.u);e.H=e.h*this.sh(z);e.h*=Math.exp(-dt*.035);if(this.pool){e.px+=4*dt;this.lay(e,e.px)}continue}
   if(this.pool){/* turned to the beach somewhere inside, the waves that are still smooth break there, and not at the one spot by the wall */if(out&&(e.new||e.a<-.3)&&d>=0){const t=this.zf??this.zl;e.bz=e.bz===undefined||t>=e.bz?t:Math.max(t,Math.min(e.bz,z+6*k));e.in_=t>this.zl+8*k}a=this.age(i,z);h=this.tall(i,z);if(e.a<-1.5&&d>=0||e.new)e.xt=e.in_?x:this.x0+cl(x-this.x0,-9,9);e.b=1}
   else if(out){a=this.age(i,z);h=this.tall(i,z);if(e.a<-1.5&&d>=0||e.new)e.xt=x-mix(0,(4+11*this.rn(i,3))*k,ss(6,24,g));e.b=Math.min(1,e.b+dt*.7)}
   else if(d<0){a=4.5;h=H*.66*ss(-14,-62,z);e.xt=x;e.b=Math.max(0,e.b-dt*.5);ra=.7}
   else{a=-1.35-.55*d;h=H*c.tall*mix(1,.78,cl((d-1)/2))*(.86+.28*this.rn(i,4))*(this.lull(i)?(this.low||.34)+.02:1);if(z>this.zl)a=Math.max(a,-1.9);e.xt=x;e.b=Math.max(0,e.b-dt*.5);ra=.8;rh=.7}
   // at a point break every wave does what yours does: it opens up at the same rocks and peels along the same sandbar, each one as far along as it has come in
   if(PT.on&&!out&&!this.pool){const[sx_,sz_]=PT.start(),q=(z-sz_)/S.c;a=Math.max(-6.4,Math.min(60,q/Math.sqrt(Math.max(.2,h)/9.81)));e.xt=q>0||d<0?sx_:x+(sx_-x)*ss(-14,-2,q);e.b=Math.min(1,e.b+dt);ra=q>0?6:.8}
   if(e.new){e.new=0;e.a=a;e.H=h;e.x=e.xt;if(d<=0||this.w.size<3||this.pool)e.gr=1}
   if(e.oh>0)e.oh-=dt;else e.o-=Math.min(e.o*1.3,.7/Math.sqrt(Math.max(.1,e.H)/9.81))*dt; /* let go gently: it leans over, it does not snap */e.gr=Math.min(1,e.gr+dt*.35);e.a+=(a-e.a)*ex(a<e.a?Math.min(ra,.5):ra,dt);e.H+=(h-e.H)*ex(rh,dt);e.x+=(e.xt-e.x)*ex(1.1,dt);if(this.pool){e.ap=e.a;this.lay(e,e.a*this.u)}}}
}
