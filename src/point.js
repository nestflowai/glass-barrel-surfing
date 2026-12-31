// A point break: the swell comes round the headland and its lines meet the beach at an angle. The place where they break runs along the sand,
// so the open end of every line is far out while its other end is already white water on the beach, and the surfer travels along the shore.
// The wave is always built along its own line (x), so here the land is what stands at an angle to it. PLACES.point holds the numbers of a spot:
// turn: degrees between the line of a wave and the beach where it breaks. x: where along the beach it first breaks. floor: [meters from the sand, meters deep], the sandbar
// out: the angle far outside, before the bottom has bent the swell. stay: [from, to] along the beach, where a long ride stops leaving the place behind
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const BACKS={}; // the other shore, round the back of a point: x for every z
export const COASTS={}; // the waterline of each beach: z for every x (beach.js)
// where a wave of this height starts to break. It breaks where the water is about 1.28 times as deep as it is high, so a bigger one breaks farther out
export const breakAt=(p,H)=>{const F=p.floor,d=H*1.28;let i=1;while(i<F.length-1&&F[i][1]<d)i++;const[a,b]=F[i-1],[c,e]=F[i];return Math.min(F[F.length-1][0],a+(c-a)*(d-b)/(e-b))};
export const startAt=(p,H)=>p.x-cl((H-1.4)*(p.up||0),-20,60); // and a little farther up the point
export const PT={on:0,p:null,co:x=>0,bk:z=>-9999,c:1,s:0,sx:1,X:0,Z:0,D:100,x0:-200,q:1,nl:-1,
 land(x,z){const q=this.sx*(x-this.X),r=z-this.Z;return[q*this.c+r*this.s,r*this.c-q*this.s]},
 sea(x,z){return[this.X+this.sx*(x*this.c-z*this.s),this.Z+x*this.s+z*this.c]},
 // meters of water between a spot and the sand, straight across the beach
 off(x,z){const[u,v]=this.land(x,z);const a=this.co(u)-v,b=this.bk(v)-u;return a>0&&b>0?Math.hypot(a,b):Math.max(a,b)},
 // meters of water to the rocks, and the way out from them (n)
 n:[1,0],
 rock(x,z){const R=this.p&&this.p.rocks;if(!R)return 999;const[u,v]=this.land(x,z);let m=-1e9;for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length],ex=b[0]-a[0],ez=b[1]-a[1],l=Math.hypot(ex,ez),q=((u-a[0])*ez-(v-a[1])*ex)/l;if(q>m){m=q;this.n[0]=ez/l;this.n[1]=-ex/l}}return m},
 // white water gets lower as it runs into the shallows, and there is no wave left on the sand
 low(x,z,H){return ss(-6,16*H+10,this.off(x,z))},
 set(p,co,bk){this.on=p?1:0;this.p=p;this.nl=-1;if(!p)return;this.co=co||(()=>0);this.bk=bk||(()=>-9999);const a=p.turn*Math.PI/180;this.c=Math.cos(a);this.s=Math.sin(a)},
 // going the other way you ride up the point, straight at the rocks and the sand. So that ride is short: the seconds until the wave runs out from under you
 other(S){const H=S.h[1];return cl((breakAt(this.p,H)-14*H-10)/(S.c*this.c+S.Vp*this.s)-4.2,3,14)},
 // a spot of the water that has to lie `d` off the beach at `u` along it
 pin(x,z,u,d){const v=this.co(u)-d;this.X=x-this.sx*(u*this.c-v*this.s);this.Z=z-u*this.s-v*this.c},
 slide(u,v){this.X+=this.sx*(u*this.c-v*this.s);this.Z+=u*this.s+v*this.c},
 // once per picture. The land lies still in the water. Only three things move it, all slowly: a wave that runs faster or slower than the sandbar bends,
 // a ride so long that it would leave the place behind, and the way back up the point while you paddle out with the beach behind you
 step(ride,W,dt,sx,back){const S=ride.swell||{},o=ride.state==='out'?ride.o:null,H=(o?o.S:S).h[1],p=this.p,D=breakAt(p,H),x0=startAt(p,H)+(sx<0?90:0);
  if(sx!==this.sx){this.X=2*ride.x-this.X;this.sx=sx}
  if(ride.nl!==this.nl){this.nl=ride.nl;this.pin(ride.x,o?o.zl:ride.zb,x0,D);this.D=D}
  this.D+=(D-this.D)*(1-Math.exp(-dt*.3));this.x0=x0;
  if(p.rocks){const d=this.rock(ride.pos.x,ride.pos.z),m=ride.state==='ride'?11:16;if(d<m){const k=10*cl((m-d)/8,0,2)*dt;this.slide(-this.n[0]*k,-this.n[1]*k)}}
  if(o){const[u,v]=this.land(ride.x,o.zl),m=(back?.8:7)*dt;this.slide(cl(u-x0,-m,m),cl(v-this.co(x0)+D,-m,m))}
  else if(ride.state==='ride'||ride.state==='paddle'){const on=ride.state==='ride',q=on?cl((W.zc-ride.zb)/(-46-ride.zb)):0,x=on?Math.max(ride.x,W.xp):ride.x,[u,v]=this.land(x,W.zc),ah=sx>0?Math.min(this.co(u),this.co(u+45),this.co(u+90)):this.co(u),e=v-ah;
   if(on){const to=mix(D,Math.max(16*H+16,D*.5),q),f=(e+to)*.5,most=e>-(16*H+14)?2.6:.9;this.slide(0,cl(f,-.6,most)*dt)}
   if(on&&W.zc>ride.zb&&p.stay)this.slide(ss(p.stay[0],p.stay[1],u)*.92*(W.Vp*this.c+W.c*this.s)*dt,0)}
  // a long ride ran out of water after about twenty seconds, and a fall there put you under the sand. The sand gives way before you reach it: gently from 34 meters off, faster the nearer it gets
  {const d=this.off(ride.pos.x,ride.pos.z),m=o||ride.state==='paddle'?18:34;if(d<m)this.slide(0,7*cl((m-d)/18,0,2.5)*dt)}
  /* paddling in, or after a fall close to the sand: the water in front of the sand comes back, softly */if(ride.state!=='ride'){const q=ride.pos,d=this.off(q.x,q.z);if(d<10)this.slide(0,10-d);else if(d<24)this.slide(0,(24-d)*.9*dt);else if(d<60&&ride.state==='out')this.slide(0,4*dt)/* and a rip takes you out to where a wave can be caught again */}else{const d=this.off(ride.pos.x,ride.pos.z);if(d<28)this.slide(0,(28-d)*1.7*dt)/* a fast ride toward the rocks: the closer, the quicker the shore draws back */}},
 // where the beach lies in the water, for the replay (world.js mind)
 keep(){const{X,Z,D,x0,sx,nl}=this;return{X,Z,D,x0,sx,nl}},
 // where the waves that are not yours first break, in the water's own coordinates
 start(){return this.sea(this.x0,this.co(this.x0)-this.D)}};
