// A point break: the swell comes round the headland and its lines meet the beach at an angle. The place where they break runs along the sand,
// so the open end of every line is far out while its other end is already white water on the beach, and the surfer travels along the shore.
// The wave is always built along its own line (x), so here the land is what stands at an angle to it. PLACES.point holds the numbers of a spot:
// turn: degrees between the line of a wave and the beach where it breaks. x: where along the beach it first breaks. floor: [meters from the sand, meters deep], the sandbar
// reef: the edge is a reef, not a beach. The wave dies on the flat behind it, over this many meters (1 = 40), and the water goes on from there
// edge: the line of that reef, [x,z,x,z,...]. A beach needs none, it uses its own waterline
// dry: [x,m,x,m,...], how many meters of flat rock lie in front of the waterline there. A surfer keeps off it
// top: how far up the point the waves that aren't yours still break, as an x along the beach (72 m above `x` when left out)
// deep: [from, to, share], a stretch of deeper water along the beach, like the middle of a bay: waves only break that share of the distance out there
// two: a peak in the middle of a beach, good both ways. The wave comes in level, and once you have picked a side its line swings to `turn` degrees off the beach, the way a wave wraps round a reef or a sandbar
// close: 1, or less where the sand drops off so steeply that the wave stands up at full height almost to the beach
// piers: [x, m, x, m, ...], walls that stand out from the sand there, and how far. A ride passes in front of their ends
// least: seconds before a ride the wrong way starts to fade, at the very least (3 when left out). With it that ride may also come closer to the sand
// wash: 0 to 1, how white the water stays up the point on a big day, between the place where it breaks and the rocks
// out: the angle far outside, before the bottom has bent the swell. stay: [from, to] along the beach, where a long ride stops leaving the place behind
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const BACKS={}; // the other shore, round the back of a point: x for every z
export const COASTS={}; // the waterline of each beach: z for every x (beach.js)
// a line given as numbers instead, [x,z,x,z,...], smallest x first: the edge of a reef. Past its ends it goes straight on
export const lineOf=L=>x=>{let i=2;while(i<L.length-2&&L[i]<x)i+=2;return L[i-1]+(L[i+1]-L[i-1])*(x-L[i-2])/(L[i]-L[i-2])};
// where a wave of this height starts to break. It breaks where the water is about 1.28 times as deep as it is high, so a bigger one breaks farther out
export const breakAt=(p,H)=>{const F=p.floor,d=H*1.28;let i=1;while(i<F.length-1&&F[i][1]<d)i++;const[a,b]=F[i-1],[c,e]=F[i];return Math.min(F[F.length-1][0],a+(c-a)*(d-b)/(e-b))};
export const startAt=(p,H)=>p.x-cl((H-1.4)*(p.up||0),-20,60); // and a little farther up the point
export const PT={on:0,tw:1,sh:1,fl:0,dw:null,p:null,co:x=>0,bk:z=>-9999,c:1,s:0,sx:1,X:0,Z:0,D:100,x0:-200,q:1,nl:-1,
 land(x,z){const q=this.sx*(x-this.X),r=z-this.Z;return[q*this.c+r*this.s,r*this.c-q*this.s]},
 sea(x,z){return[this.X+this.sx*(x*this.c-z*this.s),this.Z+x*this.s+z*this.c]},
 // meters of water between a spot and the sand, straight across the beach
 off(x,z){const[u,v]=this.land(x,z);const a=this.co(u)-v,b=this.bk(v)-u;return a>0&&b>0?Math.hypot(a,b):Math.max(a,b)},
 // meters of water to the rocks, and the way out from them (n)
 n:[1,0],
 rock(x,z){const R=this.p&&this.p.rocks;if(!R)return 999;const[u,v]=this.land(x,z);let m=-1e9;for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length],ex=b[0]-a[0],ez=b[1]-a[1],l=Math.hypot(ex,ez),q=((u-a[0])*ez-(v-a[1])*ex)/l;if(q>m){m=q;this.n[0]=ez/l;this.n[1]=-ex/l}}return m},
 // white water gets lower as it runs into the shallows, and there is no wave left on the sand
 low(x,z,H){return ss(-6,16*H*this.sh+10,this.off(x,z)+this.fl)},
 set(p,co,bk){this.on=p?1:0;this.sh=p&&p.close||1;this.p=p;this.nl=-1;this.fl=p&&p.reef?p.reef>1?p.reef:40:0;this.dw=p&&p.dry?lineOf(p.dry):null;if(!p)return;this.co=co||(()=>0);this.bk=bk||(()=>-9999);const a=p.turn*Math.PI/180;this.tw=p.two?0:1;this.c=Math.cos(a*this.tw);this.s=Math.sin(a*this.tw)},
 // going the other way you ride up the point, straight at the rocks and the sand. So that ride is short: the seconds until the wave runs out from under you
 other(S){const H=S.h[1];return cl((breakAt(this.p,H)-(this.p.least===undefined?14*H+10:24)+this.fl)/(S.c*this.c+S.Vp*this.s)-4.2,this.p.least??3,14)},
 // a spot of the water that has to lie `d` off the beach at `u` along it
 pin(x,z,u,d){const v=this.co(u)-d;this.X=x-this.sx*(u*this.c-v*this.s);this.Z=z-u*this.s-v*this.c},
 // a peak: the line swings round the surfer, to one side or the other
 swing(tw,q){const[u,v]=this.land(q.x,q.z),a=this.p.turn*tw*Math.PI/180;this.tw=tw;this.c=Math.cos(a);this.s=Math.sin(a);this.pin(q.x,q.z,u,this.co(u)-v)},
 slide(u,v){this.X+=this.sx*(u*this.c-v*this.s);this.Z+=u*this.s+v*this.c},
 // with every step of the ride, so a replay finds it in the very same place. The land lies still in the water. Only three things move it, all slowly: a wave that runs faster or slower than the sandbar bends,
 // a ride so long that it would leave the place behind, and the way back up the point while you paddle out with the beach behind you
 step(ride,W,dt,sx,back){const S=ride.swell||{},o=ride.state==='out'?ride.o:null,own=o&&o.ph==='go'/* you paddle: the land lies still, and you can go right up to it (solid.js) */,H=(o?o.S:S).h[1],p=this.p,D=breakAt(p,H),x0=startAt(p,H)+(sx<0&&!p.two?90:0);
  if(sx!==this.sx){this.X=2*ride.x-this.X;this.sx=sx}
  if(p.two){const go=ride.state==='ride'&&!ride.mid,nu=ride.nl!==this.nl,to=nu?0:go?sx:ride.state==='out'&&(ride.fw.z<-.2)?0:this.tw,d=to-this.tw;if(d&&(nu||dt))this.swing(nu?0:this.tw+cl(d*.9,-.3,.3)*dt,ride.pos)}
  if(ride.nl!==this.nl){this.nl=ride.nl;this.pin(ride.x,o?o.zl:ride.zb,x0,D);this.D=D}
  this.D+=(D-this.D)*(1-Math.exp(-dt*.3));this.x0=x0;
  if(p.rocks&&!own){const d=this.rock(ride.pos.x,ride.pos.z),m=ride.state==='ride'?11:16;if(d<m){const k=10*cl((m-d)/8,0,2)*dt;this.slide(-this.n[0]*k,-this.n[1]*k)}}
  if(o){const[u,v]=this.land(ride.x,o.zl),m=own?back||o.back?0:7*dt*cl((ride.fw.z+.3)/-.5)*ss(25,70,this.off(ride.x,o.z))*ss(25,60,this.rock(ride.x,o.z))/* only far from everything, and only behind your back */:(back?.8:7)*dt;this.slide(cl(u-x0,-m,m),cl(v-this.co(x0)+D,-m,m))}
  else if(ride.state==='ride'||ride.state==='paddle'){const on=ride.state==='ride',q=on?cl((W.zc-ride.zb)/(-46-ride.zb)):0,x=on?Math.max(ride.x,W.xp):ride.x,[u,v]=this.land(x,W.zc),ah=sx>0?Math.min(this.co(u),this.co(u+45),this.co(u+90)):this.co(u),e=v-ah;
   if(on){const to=mix(D,Math.max(16*H*this.sh+16-this.fl,D*.5*this.sh**.5),q),f=(e+to)*.5,most=e>this.fl-(16*H*this.sh+14)?2.6:.9;this.slide(0,cl(f,-.6,most)*dt)}
   if(on&&W.zc>ride.zb&&p.stay){const m=p.two?sx:1;this.slide(ss(p.stay[0],p.stay[1],m<0?2*p.x-u:u)*.92*(m*W.Vp*this.c+W.c*this.s)*dt,0)}}
  if(p.piers&&!own){const[u,v]=this.land(ride.pos.x,ride.pos.z),d=this.co(u)-v;let w=0;for(let i=0;i<p.piers.length;i+=2)w=Math.max(w,(p.piers[i+1]+18)*ss(105,25,Math.abs(u-p.piers[i])));if(d<w)this.slide(0,cl((w-d)*.5,0,7)*dt)}
  // a long ride ran out of water after about twenty seconds, and a fall there put you under the sand. The sand gives way before you reach it: gently from 34 meters off, faster the nearer it gets
  if(this.dw&&!own){const q=ride.pos,d=this.off(q.x,q.z)-this.dw(this.land(q.x,q.z)[0]);if(d<16)this.slide(0,cl((16-d)*.9,0,14)*dt)}/* the rock shelf draws back the same way */
  if(!own){const d=this.off(ride.pos.x,ride.pos.z)+this.fl,m=o||ride.state==='paddle'?18:ride.ebb&&this.p.least!==undefined?20:34;if(d<m)this.slide(0,7*cl((m-d)/18,0,2.5)*dt)}
  /* paddling in, or after a fall close to the sand: the water in front of the sand comes back, softly */if(own);else if(ride.state!=='ride'){const q=ride.pos,d=this.off(q.x,q.z)+this.fl;if(d<10)this.slide(0,10-d);else if(d<24)this.slide(0,(24-d)*.9*dt);else if(d<60&&ride.state==='out')this.slide(0,4*dt)/* and a rip takes you out to where a wave can be caught again */}else{const d=this.off(ride.pos.x,ride.pos.z)+this.fl;const m=ride.ebb&&this.p.least!==undefined?15:28;if(d<m)this.slide(0,(m-d)*1.7*dt)/* a fast ride toward the rocks: the closer, the quicker the shore draws back */}},
 // where the beach lies in the water, for the replay (world.js mind)
 keep(){const{X,Z,D,x0,sx,nl,tw,c,s}=this;return{X,Z,D,x0,sx,nl,tw,c,s}},
 // where the waves that are not yours first break, in the water's own coordinates
 start(){return this.sea(this.x0,this.co(this.x0)-this.D)}};
