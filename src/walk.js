// On your feet: climb out of the water, walk around with the board under your arm, and dive back in.
// The place tells it where the ground is, what stands in the way and where the water begins (SITE below). The Glass House is the first one.
import * as T from 'three';import {POOL,CX,half,ground,depth,ladders} from './pool.js';import {BEDS} from './spa.js';import {PT} from './point.js';import {SO} from './solid.js';import {shape} from './boards.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},ex=(k,dt)=>1-Math.exp(-k*dt),wrap=d=>d>Math.PI?d-2*Math.PI:d<-Math.PI?d+2*Math.PI:d,rr=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2,UP=V(0,1,0);

// ---- the place. Everything here is on the land's own map: x along the beach, z toward it, y from the still water
const slope=()=>Math.hypot(1,POOL.k);
// one stone bed or lounger beside the pool: s side, z along, d back from the edge
const at=(s,z,d,lx=0,lz=0)=>{const a=-s*(Math.PI/2-Math.atan(POOL.k)),c=Math.cos(a),n=Math.sin(a);return{x:CX+s*(half(z)+d*slope())+lx*c+lz*n,z:z-lx*n+lz*c,c,n}};
// how far a point is from a box with round corners, and which way is out
const boxAt=(o,a,b,r,x,z)=>{const dx=x-o.x,dz=z-o.z,u=dx*o.c-dz*o.n,w=dx*o.n+dz*o.c,f=(p,q)=>{const e=Math.abs(p)-a+r,g=Math.abs(q)-b+r;return Math.hypot(Math.max(e,0),Math.max(g,0))+Math.min(Math.max(e,g),0)-r},d=f(u,w);if(d>1.2)return null;const h=.01,gu=f(u+h,w)-f(u-h,w),gw=f(u,w+h)-f(u,w-h),l=Math.hypot(gu,gw)||1;return[d,(gu*o.c+gw*o.n)/l,(-gu*o.n+gw*o.c)/l]};
const things=(x,z,f)=>{const s=x<CX?-1:1,q=(z-BEDS.z0)/BEDS.step;
 for(let i=Math.floor(q)-1;i<=Math.ceil(q)+1;i++){if(i>=0&&i<BEDS.n){f(boxAt(at(s,BEDS.z0+i*BEDS.step,BEDS.d),BEDS.a+.35,BEDS.b+.35,1.1,x,z),1.5);
   if(i%4!==3){const m=BEDS.z0+(i+.5)*BEDS.step;for(const k of[-1.15,1.15])f(boxAt(at(s,m,6.6,k),.38,1.0,.06,x,z),.8);f(boxAt(at(s,m,6.9),.24,.24,.04,x,z),.8)}}
  if(i>=0&&i<=BEDS.n){const p=at(s,BEDS.z0+(i-.5)*BEDS.step,13.9);f(boxAt(p,.2,.2,.19,x,z),2.5)}}};
// the beach's sand runs up to the deck along both sides: in the last strip of its mesh (pool.js, 60 pieces across, from z -28) it climbs from the bottom to the deck
const BANK=POOL.max/30,bank=(x,z)=>{const u=(Math.abs(x-CX)-POOL.max+BANK)/BANK;return z>-28&&u>0&&u<1?u:0},bed=(x,z)=>z<-23.67?mix(-4,ground(CX,-23.67),cl((z+25.83)/2.16)):ground(CX+cl(x-CX,-POOL.max+BANK,POOL.max-BANK),z);
export const HOUSE={
 // meters back from the water's edge, under zero in the pool
 back(x,z){const h=half(z),k=z>POOL.z0-8&&h<POOL.max?.78:1;return z<POOL.back?Math.max(POOL.back-z,(Math.abs(x-CX)-h)*k):(Math.abs(x-CX)-h)*k},
 high(x,z){const u=bank(x,z);if(u&&z<=23&&Math.abs(x-CX)<half(z))return mix(bed(x,z),POOL.deck,u);if(z>-24&&Math.abs(x-CX)<POOL.max)return z>23?POOL.deck:ground(x,z);const d=HOUSE.back(x,z);return d<0?-9:d<.93?POOL.deck+.09:POOL.deck},
 // where you may stand: the deck and the path, the narrow strip behind the wave machine, and the sand
 open(x,z){if(z>35.6)return false;const d=HOUSE.back(x,z);if(z<POOL.back&&POOL.back-z>2.85&&Math.abs(x-CX)<POOL.min+58)return false;if(d>0)return d<16.2;return HOUSE.high(x,z)>-.83},
 things,ladders,
 // the nearest edge of the water seen from inside: how far, and which way out
 edge(x,z){const e=x-CX,s=Math.sign(e)||1,h=half(z),sl=z>POOL.z0-8&&h<POOL.max,k=sl?.78:1,a=(h-Math.abs(e))*k,b=z-POOL.back;return b<a?{d:b,nx:0,nz:-1}:{d:a,nx:s*(sl?1/slope():1),nz:sl?-POOL.k/slope():0}},
 deep:z=>depth(z)};

// ---- the parts of the body on land, in the surfer's own space: x ahead, y up, z to the right hand
const STAND={cy:0,cp:.05,cr:0,pp:.05,pr:0,py:Math.PI/2,look:[Math.PI/2,.02]};
const LIES=1.8;// seconds to lie back down
const MISC=['ff','fb','tf','tb','prone','sit','kf','kb','hl','fo','gf','gb','gt'],FLAT={ff:.21,fb:-.47,tf:.7,tb:.3,prone:0,sit:0,kf:0,kb:0,hl:0,fo:0,gf:0,gb:0,gt:0},LIE={ff:-1.2,fb:-1.2,tf:Math.PI/2,tb:Math.PI/2,prone:1,sit:0,kf:0,kb:0,hl:0,fo:0,gf:1,gb:1,gt:0};
const q0=new T.Quaternion(),q1=new T.Quaternion(),M4=new T.Matrix4(),v0=V(),v1=V(),v2=V();
const face=(h,out)=>out.setFromAxisAngle(UP,h);

// ---- how a person walks and jogs: the thigh, the knee and the sole in degrees, twenty-one times from one touch of the ground to the next.
// Measured from film, a man walking past from the side and people jogging barefoot and with a board. The thigh is forward over zero, the sole is toes up over zero
const GAIT=[{st:.61,T:[26,25.5,24,22,17,8.5,0,-8.5,-14.5,-18,-20,-19.5,-15,-5,5,14,21,24.5,25.5,26,26],K:[4,9,15.5,22,23,17.5,10,4,2,3.5,7,15,28,46,60,64,56,41,22,8,4],F:[20,13,5,1,0,0,0,0,-1,-4,-10,-23,-45,-60,-61,-51,-33,-13,3,15,20]},
 {st:.37,T:[27,26,23.5,18.5,12,4,-5,-13,-17.5,-16,-9,1,11,20,27.5,32.5,34.5,34,32,29.5,27],K:[15,25,33,35.5,33,27.5,21,16,17,26,42,60,76,86,88,82,68,50,32,19,15],F:[6,3,0,0,0,-4,-13,-29,-46,-58,-68,-74,-75,-70,-60,-46,-31,-16,-4,4,6]}];
const RAD=Math.PI/180,frac=u=>u-Math.floor(u),read=(L,u)=>{const f=frac(u)*20,i=Math.floor(f),t=f-i,n=20,a=L[(i+n-1)%n],b=L[i],c=L[i+1],d=L[(i+2)%n];return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))};
// where the hip is over a leg that stands: the knee says how long the leg is. In the air it carries on from one foot to the other
class Gait{
 constructor(rest){const h=rest.upperleg01_R,k=rest.lowerleg01_R,f=rest.foot_R,t=rest.toe_R;this.a=h.distanceTo(k);this.b=k.distanceTo(f);this.fy=f.y;this.tx=t.z-f.z;this.ty=t.y-f.y;this.tall=h.y;this.k=(this.a+this.b)/.84;
  this.hips=GAIT.map((G,g)=>{const N=80,Y=[];for(let i=0;i<N;i++){let y=0,w=0;for(const o of[0,.5]){const u=frac(i/N+o);if(u>=G.st)continue;const q=this.foot(g,u,1),d=Math.sqrt(this.a**2+this.b**2+2*this.a*this.b*Math.cos(read(G.K,u)*RAD)),v=ss(0,.12,u)*(1-ss(G.st-.12,G.st,u))+.001;y+=v*(q[1]+Math.sqrt(Math.max(.01,d*d-q[0]*q[0])));w+=v}Y.push(w?y/w:null)}
   for(let i=0;i<N;i++)if(Y[i]===null){let a=i,b=i;while(Y[(a+N)%N]===null)a--;while(Y[b%N]===null)b++;const A=Y[(a+N)%N],B=Y[b%N],t=(i-a)/(b-a),s=(b-a)/N*.74;Y[i]=mix(A,B,t)+4.9*s*s*t*(1-t)}
   let Z=Y;for(let n=0;n<10;n++)Z=Z.map((v,i)=>(Z[(i+N-1)%N]+2*v+Z[(i+1)%N])/4);return Z})}
 hip(g,u){const Y=this.hips[g],f=frac(u)*Y.length,i=Math.floor(f);return mix(Y[i],Y[(i+1)%Y.length],f-i)}
 // how far the ankle moves when the foot tips over its ball or its heel
 tip(p){const x=p>0?this.tx:-.05,y=p>0?this.ty:-this.fy,c=Math.cos(p),s=Math.sin(p);return[x-(x*c+y*s),y-(y*c-x*s)]}
 // the ankle, forward of the hip and over the ground, and how far the heel is up. e is the length of the step against the filmed one
 foot(g,u,e){const G=GAIT[g],st=G.st,L=STEP[g]*this.k*e,x0=FRONT[g]*this.k*e,p=-read(G.F,u)*RAD*mix(.55,1,e);
  const on=q=>{const p_=-read(G.F,q)*RAD*mix(.55,1,e),t=this.tip(p_);return[x0-L*q+t[0],this.fy+t[1]]};if(u<st)return[...on(u),p];
  const fk=q=>{const a=read(G.T,q)*RAD*e,b=a-read(G.K,q)*RAD*mix(.75,1,e);return[this.a*Math.sin(a)+this.b*Math.sin(b),this.hy(g,q)-this.a*Math.cos(a)-this.b*Math.cos(b)]};
  const m=fk(u),A=on(st),a=fk(st),B=on(0),b=fk(1),s=(1-st),i=1-ss(0,.55*s,u-st),j=ss(1-.50*s,1,u);return[m[0]+(A[0]-a[0])*i+(B[0]-b[0])*j,Math.max(this.fy+.012*Math.sin(Math.PI*(u-st)/s),m[1]+(A[1]-a[1])*i+(B[1]-b[1])*j),p]}
 hy(g,u){return this.hips?this.hip(g,u):this.tall}}
const STEP=[1.43,1.92],FRONT=[.395,.270];

// ---- out of the pool on a ladder, the board floating behind on its leash. The ladder's own map: x past the edge, y from the water, z to the side the board is on
const C=POOL.deck+.09,LAD={out:.17,half:.25,arc:.36,mid:.19,turn:1.48,back:.55},
 // the rail, by how far up it you are: straight up from the water, then over the edge in half a circle
 rail=q=>{if(q<=LAD.turn)return[-LAD.out,q];const a=Math.min(Math.PI,(q-LAD.turn)/LAD.arc);return[LAD.mid-LAD.arc*Math.cos(a),LAD.turn+LAD.arc*Math.sin(a)]},
 // each foot and each hand: when it lets go, when it holds again, and where
 FEET={_R:[[.55,.95,-.64],[1.42,1.78,-.08],[2.27,2.62,.48],[3.12,3.5,C,.16]],_L:[[1.0,1.35,-.36],[1.85,2.2,.20],[2.7,3.04,.76],[3.58,3.95,C,.46]]},
 HANDS={_L:[[.22,.62,.74],[1.38,1.72,1.26],[2.25,2.6,1.66],[3.08,3.42,2.12]],_R:[[.50,.92,.94],[1.82,2.14,1.48],[2.68,3.0,1.90],[3.52,3.82,2.30]]},
 HIPS=[[0,-1.0,-.10],[.62,-.68,-.32],[.95,-.63,-.12],[1.35,-.62,.17],[1.78,-.62,.45],[2.2,-.60,.73],[2.62,-.55,1.01],[3.04,-.42,1.29],[3.5,-.08,1.60],[3.95,.34,C+.885],[4.4,.8,C+.885]],UPT=3.95,HAUL=2.95,SPOT=[.62,.86];
const along=(K,t,j,z=99)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],d=b[0]-a[0],f=cl((t-a[0])/d),m=k=>{if(k>=z)return 0;const p=K[Math.max(0,k-1)],q=K[Math.min(K.length-1,k+1)];return(q[j]-p[j])/(q[0]-p[0])},f2=f*f,f3=f2*f;return(2*f3-3*f2+1)*a[j]+(f3-2*f2+f)*d*m(i)+(3*f2-2*f3)*b[j]+(f3-f2)*d*m(i+1)};
// from the ladder's head to where you pull the board up: straight on, a half turn, and back to the edge
const LOOP={a:.50,r:SPOT[1]/2,b:0};LOOP.c=Math.PI*LOOP.r;LOOP.b=.34+LOOP.a-SPOT[0];LOOP.L=LOOP.a+LOOP.c+LOOP.b;
const loop=q=>{const{a,c,r}=LOOP;if(q<a)return[.34+q,0,0];if(q<a+c){const f=(q-a)/r;return[.34+a+r*Math.sin(f),r-r*Math.cos(f),f]}return[.34+a-(q-a-c),2*r,Math.PI]};
// the ladder nearest to you: how far along the wall and how far off it
export const near=(site,x,z)=>{let b=null;for(const l of site.ladders()){const dx=x-l.x,dz=z-l.z,off=-(dx*l.nx+dz*l.nz),side=dx*l.nz-dz*l.nx,d=Math.hypot(dx,dz);if(!b||d<b.d)b={l,d,off,side}}return b};

// the switch: false takes getting out of the water away again, everywhere. Nothing else in the game changes
export const WALKING=true;
// the board under the arm, in body heights: how far out it is, how it leans in at the top, its lower and its upper edge, and the wrist
export const TUCK={z:.235,a:.14,lo:.785,top:1.30,w:.915,d:.070,el:[-.35,.10,-1]};
export class Walk{
 constructor(ride,W,wd,site=HOUSE){this.W=W;this.wd=wd;this.site=site;this.sx=()=>site.same?1:wd.day.sx||1;this.pos=V();this.h=0;this.v=0;this.ph=0;this.t=0;this.run=0;this.walked=0;this.do='walk';this.k=0;this.cam={yaw:0,pit:.13,d:3.9,p:V(),c:V(),on:0};this.w=0;this.ev=[];this.L={};this.boardP=V();this.boardQ=new T.Quaternion();this.rootP=V();this.rootQ=new T.Quaternion();this.look=0;this.still=0;this.end=0;this.air=0;
  this.wk={k:0,curl:{_R:.12,_L:0},p:V(),hand:{_R:V(),_L:V()},elbow:{_R:V(-.8,-.45,.40),_L:V(-.5,-.35,-.75)},palm:{_R:V(0,0,-1),_L:V(0,0,1)},point:{_R:V(0,-1,0),_L:V(0,-1,0)},knee:{_R:V(1,.05,.10),_L:V(1,.05,-.10)},at:{_R:[0,0,.1,0],_L:[0,0,-.1,0]},
   // a foot: where the ankle would be with the sole flat, and how far it is tipped. It rolls over its ball at the back and over its heel in front
   foot:(s,an,W_,rest,yaw)=>{const f=this.wk.at[s],k=this.wk.k,he=rest['foot'+s],to=rest['toe'+s],a=yaw(Math.PI/2-(f[4]||0),0,0),u=yaw(Math.PI/2-(f[4]||0),f[3],0),o=f[3]>0?v1.copy(to).sub(he):v1.set(0,-he.y,-.05),p=v2.set(f[0],f[1]+he.y,f[2]).add(v0.copy(o).applyQuaternion(a)).sub(o.applyQuaternion(u));an.lerp(p,k);const q=W_['foot'+s].clone().slerp(u,k);W_['foot'+s]=q;W_['toe'+s]=f[3]>0?W_['toe'+s].clone().slerp(a,k):q}}}
 // land's own map and back
 lx(x){return this.site.same?x:CX+this.sx()*(x-this.W.lx)}
 wx(x){return this.site.same?x:this.W.lx+this.sx()*(x-CX)}
 high(x,z){return this.site.high(this.lx(x),z)}
 // a spot on the ladder's map, in the world
 lad(x,y,z,to){const u=z*this.S;return to.set(this.org.x+this.n.x*x+this.r.x*u,y,this.org.z+this.n.z*x+this.r.z*u)}
 say(k,d){this.ev.push([k,d])}
 // can you get out here? Lying or sitting at the edge, or in water you can stand in
 static exit(ride,W,sx,site=HOUSE){const o=ride.o;if(!WALKING||ride.state!=='out'||!o||o.ph!=='go'||o.pass==='hit'&&!(site.same&&o.pt>1.3)||(o.dv||0)>.1)return null;if(site.same){if(!site.ready)return null;site.y=-.2;const d=site.high(ride.x,o.z);if(!(d>-.92&&d<.7&&site.open(ride.x,o.z)))return null;
  // beside the board, where there is room to stand
  const S=ride.front===false?-1:1,h=ride.psi;for(const q of[.45,.7])for(const a of[0,.5,-.5,1,-1]){const x=ride.x+Math.sin(h)*q*S+Math.cos(h)*a,z=o.z+Math.cos(h)*q*S-Math.sin(h)*a,g=site.high(x,z);if(!(g>-.96&&g<.75))continue;site.y=g;let free=site.open(x,z);site.things(x,z,f=>{if(f[0]<.3)free=false});site.y=-.2;if(free)return{kind:'sand',x,z}}return null}const x=CX+sx*(ride.x-W.lx),z=o.z;if(site.high(x,z)>-.79&&Math.abs(x-CX)<half(z)-1.5)return{kind:'sand'};const n=near(site,x,z);return n&&n.off<3.1&&n.off>-.4&&Math.abs(n.side)<3.4?{kind:'wall',x:n.l.x,z:n.l.z,nx:n.l.nx*sx,nz:n.l.nz}:null}
 // by the wall but not by a ladder: which way it is and how far
 static hint(ride,W,sx,site=HOUSE){const o=ride.o;if(!WALKING||ride.state!=='out'||!o||o.ph!=='go'||ride.rounds)return'';if(site.same){if(!site.ready||PT.off(ride.x,o.z)>34)return'';const n=site.sand(ride.x,o.z);if(!n)return'';const a=wrap(n[1]-(o.look??ride.psi));return`Walk out at the sand, ${Math.max(5,Math.round(n[0]/5)*5)} m ${Math.abs(a)<.6?'ahead':Math.abs(a)>2.5?'behind you':a>0?'to the left':'to the right'}`}const x=CX+sx*(ride.x-W.lx),e=site.edge(x,o.z);if(e.d>3||o.z>-29)return'';const n=near(site,x,o.z);if(!n||n.d>30||n.d<3)return'';const dx=(n.l.x-x)*sx,dz=n.l.z-o.z,a=wrap(Math.atan2(-dz,dx)-(o.look??ride.psi));return`Ladder ${Math.round(n.d)} m ${Math.abs(a)<.6?'ahead':Math.abs(a)>2.5?'behind you':a>0?'to the left':'to the right'}`}
 begin(ride,sf,q){this.ride=ride;this.S=ride.front===false?-1:1;this.k_=sf.kind;const S=shape(this.k_);this.bw=S.W;this.bl=S.L;this.do=q.kind==='wall'?'climb':'rise';this.t=0;this.v=0;this.w=0;this.from={p:sf.root.position.clone(),q:sf.root.quaternion.clone(),P:JSON.parse(JSON.stringify(sf.cur,(k,v)=>k==='wk'?undefined:v))};this.wet=1;
  this.hold={x:ride.x,z:ride.o.z};ride.v=0;ride.o.sit=ride.o.up=ride.o.rest=0;
  if(q.kind==='wall'){this.lh=this.h=Math.atan2(-q.nz,q.nx);this.org=V(this.wx(q.x),0,q.z);this.n=V(q.nx,0,q.nz);this.r=V(q.nz,0,-q.nx);this.r.set(Math.sin(this.h),0,Math.cos(this.h));this.pos.copy(this.lad(.34,C,0,V()));this.lip={p:this.lad(-.10,C,0,V()),n:this.n.clone()};
   // first you drift in beside the ladder, nose to the wall
   const f=this.from,m=V(1,0,0).applyQuaternion(f.q),a0=Math.atan2(-m.z,m.x);this.a0=wrap(a0-this.h);this.b1=this.lad(-(this.bl/2+.16),0,.66,V());const d=Math.hypot(f.p.x-this.b1.x,f.p.z-this.b1.z);this.Ta=cl(.25+d/2.1+Math.abs(this.a0)/3.2,.5,2.4);this.hips=f.p.clone()}
  else{/* you stand up beside the board, at its free side */this.h=ride.psi;const b=.45*this.S,x=q.x??ride.x+Math.sin(this.h)*b,z=q.z??ride.o.z+Math.cos(this.h)*b;this.pos.set(x,this.high(x,z),z)}
  this.cam.yaw=q.kind==='wall'?this.h+wrap(ride.psi-this.h)*.6:ride.psi;this.cam.on=0;this.say('climb',q.kind)}
 // the walker's own turn: what the hands ask for
 input(inp,m){this.I={x:inp.x*m,y:inp.y,run:Math.max(0,inp.pump||0),lx:(inp.lx||0)*m+(inp.spin||0)*m,ly:inp.ly||0};if(inp.hit.jump){inp.hit.jump=0;this.want=.25}}
 // right at the edge, facing the water
 get gate(){if(this.do!=='walk'||this.hop)return'';const fx=Math.cos(this.h),fz=-Math.sin(this.h);if(this.site.same){const S=this.site,p=this.pos;if(p.y<-.42)return !SO.hit(p.x+fx*1.2,p.z+fz*1.2)&&!SO.hit(p.x,p.z)&&S.high(p.x+fx*1.6,p.z+fz*1.6)<p.y+.06&&S.high(p.x+fx*3,p.z+fz*3)<p.y-.05?'lie':'';return S.brink(p.x,p.z,fx,fz)?'dive':''}const X=this.lx(this.pos.x),d=this.site.back(X,this.pos.z);if(this.pos.z>-28&&d<0)return this.pos.y<-.345?'lie':'';if(d<0||d>2.1)return'';for(const a of[1.2,2.4,3.8]){const x=this.lx(this.pos.x+fx*(d+a)),z=this.pos.z+fz*(d+a);if(this.site.high(x,z)>-.9||a===2.4&&this.site.back(x,z)>-1)return''}return'dive'}
 step(dt){this.site.y=this.do==='dive'&&this.air?Math.max(0,this.fp.y-1):this.pos.y;const I=this.I||{x:0,y:0,run:0,lx:0,ly:0},real=dt;if(this.do==='climb'||this.do==='fetch'){this.hur=(this.hur||1.12)+((I.run>.4?1.6:1.12)-(this.hur||1.12))*ex(4,dt);dt*=this.hur} // hold the jog button to hurry
  this.time=(this.time||0)+dt;this.t+=dt;this.want=Math.max(0,(this.want||0)-dt);
  if(this.do==='climb'){const t=this.t-this.Ta,o=this.tb||-1;this.beats([[.05,'slip'],[.62,'grip'],[.92,'grip'],[1.35,'rung'],[1.78,'rung'],[2.2,'rung'],[2.62,'rung'],[3.04,'rung'],[3.5,'foot'],[3.95,'foot']],o,t);this.tb=t;if(t>.9&&t<3.9&&Math.floor(t*14)!==Math.floor(o*14))this.say('drip',1-t/5);if(t>=UPT){this.do='fetch';this.t=0;this.tb=0;this.q=0;this.ph=.70;this.sp=.95;this.amp=1;this.hb=0}}
  else if(this.do==='fetch'){const L=LOOP.L;if(this.q<L){const v=mix(1.25,.35,ss(L-.45,L,this.q));this.sp+=(v-this.sp)*ex(7,dt);this.q=Math.min(L,this.q+this.sp*dt);const p=loop(this.q);const y0=this.pos.y;this.lad(p[0],0,p[1],this.pos);this.pos.y=y0+(this.high(this.pos.x,this.pos.z)-y0)*ex(12,dt);this.h=wrap(this.lh-this.S*p[2]);this.stride(dt,this.sp)}else{this.stride(dt,this.sp*(1-ex(7,dt)));const o=this.hb;this.hb+=dt;this.beats([[.55,'tug'],[1.05,'tug'],[1.30,'lift'],[1.55,'tug'],[2.0,'grip'],[2.6,'lift']],o,this.hb);if(this.hb>.9&&this.hb<2.6&&Math.floor(this.hb*16)!==Math.floor(o*16))this.say('drip',.8);if(this.hb>=HAUL){this.do='walk';this.t=0;this.walked=0}}}
  else if(this.do==='rise'){if(this.t>2.7){this.do='walk';this.t=0;this.walked=0}this.beats([[.35,'wade'],[.75,'wade'],[1.1,'grip'],[1.75,'lift'],[2.1,'wade'],[2.45,'grip']],this.tb||0,this.t);if(this.t>1.75&&this.t<2.9&&Math.floor(this.t*16)!==Math.floor((this.tb||0)*16))this.say('drip',.9);this.tb=this.t}
  else if(this.do==='walk')this.go(dt,I);
  else if(this.do==='dive')this.fly(dt);
  else if(this.do==='lie'){if(!this.from.l){const q=.45*this.S;this.from={l:1,p:V(this.pos.x-Math.sin(this.h)*q,-.02,this.pos.z-Math.cos(this.h)*q),q:face(this.h,new T.Quaternion()).clone()};this.bd=null}this.amp=(this.amp||0)*(1-ex(9,dt));this.beats([[.12,'grip'],[.55,'wade'],[1.0,'grip'],[1.25,'wade'],[1.6,'wade']],this.t-dt,this.t);if(this.t>LIES)this.end=1}
  const w=this.end?0:1;this.w=this.end?Math.max(0,this.w-real/1.1):Math.min(1,this.w+real/1.3);this.eye(real,I)}
 beats(L,a,b){for(const[t,k]of L)if(a<t&&b>=t)this.say(k)}
 // up or down one big boulder: a hand's width at a time it would stop you, so you climb it. Only when you keep pushing against it
 scramble(all){const S=this.site,y0=this.pos.y,x0=this.pos.x,z0=this.pos.z,room=(x,z,y)=>{S.y=y;let d=.36;S.things(x,z,f=>{d=Math.min(d,f[0])});return d};let b=null;
  for(const a of all?[0,.5,-.5,1,-1,1.5,-1.5,2.1,-2.1,2.6,-2.6,3.14]:[0,.4,-.4,.8,-.8])for(const d of[.45,.7,.95,1.2]){const x=x0+Math.cos(this.h+a)*d,z=z0-Math.sin(this.h+a)*d;if(!S.open(x,z))continue;const h=S.high(x,z,y0+1.4),e=h-y0;if(e>1.35||e<-1.5||h<-.9)continue;const r1=room(x,z,h);if(r1<.2||room((x+x0)/2,(z+z0)/2,Math.max(h,y0)+.1)<.02)continue;const c=Math.abs(a)*.8+Math.abs(e)*.5+d*.3-r1;if(!b||c<b.c)b={c,x,z,y:h}}
  S.y=y0;if(b){const l=Math.hypot(b.x-x0,b.z-z0),e=b.y-y0;this.hop={a:this.pos.clone(),b:V(b.x,b.y,b.z),t:0,T:.45+.45*Math.abs(e)+.25*l,l,to:Math.atan2(-(b.z-z0),b.x-x0)}}return!!b}
 climb(dt){const q=this.hop,u=q.t=Math.min(1,q.t+dt/q.T),up=q.b.y>q.a.y,m=up?ss(.25,1,u):ss(0,.7,u),n=up?ss(0,.8,u):ss(.3,1,u);this.h=wrap(this.h+wrap(q.to-this.h)*ex(7,dt));this.pos.set(mix(q.a.x,q.b.x,m),mix(q.a.y,q.b.y,n),mix(q.a.z,q.b.z,m));this.hp=Math.sin(Math.PI*u)*cl(Math.abs(q.b.y-q.a.y));this.stride(dt,mix(this.sp||0,.95,ex(6,dt)));this.walked+=q.l*dt/q.T;if(u>=1){this.hop=null;this.hp=0;this.push=0;this.an=null;this.v=.4;this.site.y=q.b.y;this.site.foot(q.b.x,q.b.z);this.free=[q.b.x,q.b.z]}}
 go(dt,I){if(this.hop)return this.climb(dt);const m=Math.min(1,Math.hypot(I.x,I.y)),c=this.cam.yaw,run=this.run+=((I.run>.4?1:0)-this.run)*ex(5,dt),top=mix(1.42,2.7,run);
  if(m>.12){const dx=Math.cos(c)*I.y+Math.sin(c)*I.x,dz=-Math.sin(c)*I.y+Math.cos(c)*I.x,to=Math.atan2(-dz,dx),d=wrap(to-this.h);this.turn=cl(d*7,-6.5,6.5);this.h=wrap(this.h+this.turn*dt);this.v+=(top*ss(.05,.95,m)*(1-.6*ss(.7,2.4,Math.abs(d)))-this.v)*ex(6,dt);this.still=0}
  else{this.turn=0;this.v+=(0-this.v)*ex(9,dt);if(this.v<.03)this.v=0;this.still+=dt}
  if(this.pos.y<-.02)this.v=Math.min(this.v,mix(1.5,1.1,ss(0,.5,-this.pos.y))-.35*ss(.5,.95,-this.pos.y));if(this.site.same)this.v=Math.min(this.v,mix(9,mix(1.15,1.85,run),this.rk=(this.rk||0)+((this.site.kind===2?1:0)-(this.rk||0))*ex(4,dt)));
  // one step, then out of whatever it went into. A drop or a high step stops you: only the button takes you over the edge
  const x0=this.pos.x,z0=this.pos.z,y0=this.pos.y,sx=this.sx(),S=this.site;let X=this.lx(x0)+Math.cos(this.h)*this.v*dt*sx,Z=z0-Math.sin(this.h)*this.v*dt;const X0=this.lx(x0),R=.36;
  for(let q=0;q<2;q++)S.things(X,Z,f=>{if(f&&f[0]<R){X+=f[1]*(R-f[0]);Z+=f[2]*(R-f[0])}});
  const deep=S.same?(x,z)=>{let d=R;S.things(x,z,f=>{d=Math.min(d,f[0])});return d}:null,d0=deep?deep(X0,z0):0;if(deep){
   // squeezed in somewhere after all: back to the last spot with room around you
   const sf_=this.free;if(d0>=.24||!sf_)this.free=[X0,z0];else{const a=sf_[0]-X0,b=sf_[1]-z0,l=Math.hypot(a,b);if(l>.01&&l<3){if(m>.5&&(this.push=(this.push||0)+dt)>.6&&this.scramble(1))return;const m_=Math.min(l,1.1*dt);this.pos.x=X0+a/l*m_;this.pos.z=z0+b/l*m_;const y=S.foot(this.pos.x,this.pos.z);this.pos.y+=(y-this.pos.y)*ex(10,dt);this.v=Math.min(this.v,.9);this.sp=(this.sp||0)+(.9-(this.sp||0))*ex(10,dt);this.stride(dt);return}this.free=[X0,z0]}
   const a=X-X0,b=Z-z0,l=Math.hypot(a,b),n=this.v*dt+.03;if(l>n){X=X0+a*n/l;Z=z0+b*n/l}}
  const ok=S.same?(x,z)=>{const h=S.high(x,z);if(!(S.open(x,z)&&h-y0<.62&&h-y0>-.8&&(h>-.98||h>y0)))return false;const a=deep(x,z);S.y=h;const b=deep(x,z);S.y=y0;return Math.min(a,b)>=Math.min(.24,d0-.002)}:(x,z)=>S.open(x,z)&&Math.abs(S.high(x,z)-y0)<.42;
  if(!ok(X,Z)){// slide along it
   const dx=X-X0,dz=Z-z0;let best=null;for(const a of[.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4]){const c_=Math.cos(a),s_=Math.sin(a),x=X0+(dx*c_-dz*s_)*c_,z=z0+(dx*s_+dz*c_)*c_;if(ok(x,z)){best=[x,z,c_];break}}if(best){X=best[0];Z=best[1]}else{X=X0;Z=z0;this.v*=Math.exp(-dt*12)}}
  this.pos.x=this.wx(X);this.pos.z=Z;const real=dt>0?Math.hypot(X-X0,Z-z0)/dt:0;if(S.same){/* getting nowhere: not a hand's width further in half a second */const A=this.an;if(!A||Math.hypot(X-A[0],Z-A[1])>.3||m<.5){this.an=[X,Z];this.push=0}else this.push=(this.push||0)+dt;if(this.push>.5&&this.scramble(this.push>1.2))return}this.v=Math.min(this.v,Math.max(real+.4,.0));const y=S.same?S.foot(X,Z):S.high(X,Z);{const d=y-this.pos.y;this.pos.y+=d*ex(S.same?mix(14,7,ss(.08,.3,Math.abs(d))):14,dt)}
  this.sp=(this.sp||0)+(real-(this.sp||0))*ex(10,dt);this.walked+=this.sp*dt;this.stride(dt);
  if(this.want>0){const g=this.gate;if(g){this.want=0;this.do=g;this.t=0;this.tb=0;if(g==='dive'){const d=S.same?S.brink(X,Z,Math.cos(this.h),-Math.sin(this.h)):S.back(X,Z);this.gap=Math.max(0,d-.18);this.vy=1.0;this.vx=Math.max(3.1,this.sp+.4);this.p0=this.pos.clone();this.air=0;this.T1=.40+this.gap/3}this.say('go',g)}}}
 // the steps: how long, how far along, and a sound for each
 stride(dt,v){if(v!==undefined)this.sp=v;const J=this.jog=ss(1.75,2.5,this.sp),e=this.e=mix(.42,1,Math.pow(cl(this.sp/1.42),.62)),L=this.len=Math.max(.45,mix(STEP[0]*e,STEP[1]*cl(this.sp/2.7,.8,1.15),J)*(this.G?this.G.k:1)),p0=this.ph;this.ph+=this.sp/L*dt;for(const o of[0,.5])if(Math.floor(p0+o)!==Math.floor(this.ph+o)&&this.sp>.25)this.say(this.pos.y<-.03?'wade':'foot',cl(this.sp/4));this.amp=(this.amp||0)+(ss(.08,.7,this.sp)-(this.amp||0))*ex(8,dt);}
 // up to the edge, both hands on the board, and out over the water
 fly(dt){const fx=Math.cos(this.h),fz=-Math.sin(this.h),T1=this.T1;if(this.t<T1){const u=ss(0,T1,this.t);this.pos.x=this.p0.x+fx*this.gap*u;this.pos.z=this.p0.z+fz*this.gap*u;this.sp=this.gap/T1;this.ph+=this.sp/1.3*dt;return}
  if(!this.air){this.air=1;this.fp=V(this.pos.x+fx*.42,this.pos.y+1.02,this.pos.z+fz*.42);this.fv=V(fx*this.vx,this.vy,fz*this.vx);this.say('leap')}
  this.fp.addScaledVector(this.fv,dt);this.fv.y-=9.81*dt;this.air+=dt;if(this.fp.y<.06&&!this.end){this.fp.y=.06;this.end=1}}
 // back on the board: the same paddling as before, where you came down, pointing the way you jumped
 land(ride){const o=ride.o,p=this.do==='dive'?this.fp:this.from.p;ride.x=p.x;o.z=this.site.same?p.z:Math.min(p.z,-6);if(this.do!=='dive')ride.pos.set(p.x,.02,o.z);ride.psi=o.hd=o.look=this.h;ride.psiV=0;o.up=o.rest=o.sit=o.sv=0;o.sy_=0;o.sk=0;o.kp=0;o.sp_=0;o.pass='';o.idle=0;o.pad=9;o.yd=0;if(this.do==='dive'){ride.v=3;o.dv=.36;o.dq=.10;o.dw=2.4;o.T=9;o.y=o.sy=0;ride.fw.set(Math.cos(this.h)*.97,-.24,-Math.sin(this.h)*.97).normalize();ride.up.set(Math.cos(this.h)*.24,.97,-Math.sin(this.h)*.24).normalize()}else{ride.v=.6;ride.fw.set(Math.cos(this.h),0,-Math.sin(this.h));ride.up.set(0,1,0)}}
 // the sea goes on without you. It is worked out around the spot in the water nearest to you
 keep(ride,dt){const o=ride.o,H=this.hold,p=this.do==='dive'&&this.air?this.fp:this.pos;if(this.site.same){/* 9 meters out from the sand beside you */const[u,v]=SO.loc(p.x,p.z),[a,b]=PT.sea(u,Math.min(v,PT.co(u)-9)),m=7*dt;H.x+=cl(a-H.x,-m,m);H.z+=cl(b-H.z,-m,m)}const x=this.lx(p.x),z=cl(p.z,POOL.back+1.4,-7),h=half(z)-1.4,tx=this.wx(CX+cl(x-CX,-h,h)),m=this.site.same?0:7*dt;H.x+=cl(tx-H.x,-m,m);H.z+=cl(z-H.z,-m,m);ride.x=H.x;o.z=H.z;ride.v=0;o.dv=o.dq=o.dw=o.sk=o.carry=0;o.adv=0;o.pad=o.idle=9;o.sit=o.up=0;if(o.pass==='hit')o.pass='top';ride.arms=Math.min(1,ride.arms+dt*.05);ride.pos.copy(p);if(!this.air)ride.pos.y=Math.max(ride.pos.y,-.3);ride.fw.set(Math.cos(this.h),0,-Math.sin(this.h));ride.up.set(0,1,0);ride.shake=0}
 // ---- the camera: behind you and a little above, and it comes round slowly when you turn
 eye(dt,I){const c=this.cam,moving=this.do==='walk'&&this.sp>.3;if(Math.abs(I.lx)>.08){c.yaw=wrap(c.yaw-I.lx*2.6*dt);c.free=1.2}else c.free=Math.max(0,(c.free||0)-dt);if(Math.abs(I.ly)>.08)c.pit=cl(c.pit-I.ly*1.3*dt,-.10,.75);else if(this.do==='dive'||this.do==='out')c.pit+=(.44-c.pit)*ex(2.6,dt);else if(moving&&!c.free)c.pit+=(.13-c.pit)*ex(.8,dt);
  if(this.do==='dive')c.yaw=wrap(c.yaw+wrap(this.h-c.yaw)*ex(1.2,dt));else if((this.do==='climb'||this.do==='fetch')&&!c.free)c.yaw=wrap(c.yaw+wrap(this.lh-this.S*(this.do==='climb'?.45:.95)-c.yaw)*ex(this.do==='climb'?1.4:.9,dt));else if(moving&&!c.free){const d=wrap(this.h-c.yaw);c.yaw=wrap(c.yaw+d*ex(1.5*(1-ss(1.9,2.7,Math.abs(d))),dt))}
  const p=this.do==='dive'&&this.air?this.fp:this.do==='climb'?this.hips:this.pos,a=this.do==='out'?.5:this.do==='dive'&&this.air?.35:this.do==='climb'?.42+Math.max(0,.42-this.hips.y):1.32,D=c.d*(1-.24*(c.near=(c.near||0)+((this.do==='climb'||this.do==='fetch'?1:0)-(c.near||0))*ex(1.6,dt)))+(this.run>.5?.5*cl(this.sp/4):0);v0.set(p.x,p.y+a,p.z);
  const cy=Math.cos(c.pit),dx=-Math.cos(c.yaw)*cy,dy=Math.sin(c.pit)+.06,dz=Math.sin(c.yaw)*cy;let far=D;for(let s=.6;s<=D+.01;s+=.2){const x=v0.x+dx*s,y=v0.y+dy*s,z=v0.z+dz*s,X=this.lx(x);let hit=this.site.same?y<Math.max(this.site.high(x,z,y+.6),0)+.25||this.site.wall(x,y,z):y<Math.max(this.high(x,z),0)+.25||(this.site.back(X,z)>17&&y<5)||z<POOL.back-3&&y<3.2;if(!hit&&!this.site.same)this.site.things(X,z,f=>{if(f&&f[0]<.25&&y<POOL.deck+2.6)hit=true});if(hit){far=Math.max(.9,s-.25);break}}
  c.far=c.on?c.far+(far-c.far)*ex(far<c.far?8:2.2,dt):far;const rx=Math.sin(c.yaw)*.28,rz=Math.cos(c.yaw)*.28,wantC=v1.set(v0.x+rx,v0.y,v0.z+rz);if(!c.on)c.c.copy(wantC);else{c.c.x+=(wantC.x-c.c.x)*ex(14,dt);c.c.z+=(wantC.z-c.c.z)*ex(14,dt);c.c.y+=(wantC.y-c.c.y)*ex(7,dt)}if(this.site.same)for(let n=Math.max(1,Math.round(dt*120));n>0&&c.far>.6&&this.site.wall(c.c.x+dx*c.far,c.c.y+dy*c.far+(c.lift||0)+(c.up||0),c.c.z+dz*c.far,.2);n--)c.far-=.13;c.p.set(c.c.x+dx*c.far,c.c.y+dy*c.far,c.c.z+dz*c.far);{const g=Math.max(0,this.high(c.p.x,c.p.z))+.38;c.lift=(c.lift||0)+(Math.max(0,g-c.p.y)-(c.lift||0))*ex(14,dt);c.p.y+=c.lift;let up=Math.max(0,2-c.far)*.42;if(this.site.same)while(up>.01&&this.site.wall(c.p.x,c.p.y+up,c.p.z,.2))up=Math.max(0,up-.15);c.up=(c.up||0)+(up-(c.up||0))*(c.on?ex(14,dt):1);c.p.y+=c.up}c.on=1}
 // mixes the two cameras while you change from one world to the other
 view(cam,ct){const u=this.w*this.w*this.w*(this.w*(this.w*6-15)+10);if(u<=0)return;const p=v0.copy(cam.position).lerp(this.cam.p,u),c=v1.copy(ct).lerp(this.cam.c,u),up=.5*Math.sin(Math.PI*u);p.y+=up*.4;const f=mix(cam.fov,cam.aspect<1?66:56,u);cam.position.copy(p);cam.up.set(0,1,0);cam.lookAt(c);if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix()}ct.copy(c)}
 // ---- the body
 show(sf,dt){const P=sf.cur,wk=this.wk,S=this.S,H=sf.tall,rest=sf.rest,hip=(rest.upperleg01_L.y);sf.body.scale.z=S;sf.body.visible=true;sf.body.position.set(0,0,0);sf.body.quaternion.identity();P.wk=wk;sf.lit.value=.10+.52*wk.k;const tm=this.time||0,B=sf.board;let misc=FLAT,want=STAND;
  const set=(o,rate)=>{const e=dt>0?ex(rate,dt):0;for(const k of['cy','cp','cr','pp','pr','py'])P[k]+=(o[k]-P[k])*e;for(let i=0;i<2;i++)P.look[i]+=(o.look[i]-P.look[i])*e;for(const k of MISC)P[k]=(P[k]||0)+((o.m||misc)[k]-(P[k]||0))*e};
  const carry=(p,q,sw)=>{const c=Math.min(TUCK.lo*H,TUCK.top*H-this.bw)+this.bw/2;p.set(.06+.02*sw,c+(wk.p.y-hip),-S*(rest.upperarm01_L.x+.046*H));q.setFromEuler(new T.Euler(S*(Math.PI/2+TUCK.a),.035*S*sw,.07+.025*sw*(this.amp||0),'ZYX'))};
  const grip=(p,q,x=-.02)=>{v0.set(x,-TUCK.d,S*(this.bw/2-(TUCK.w*H-Math.min(TUCK.lo*H,TUCK.top*H-this.bw)))).applyQuaternion(q).add(p);return v0.set(v0.x,v0.y,v0.z*S)};
  const bp=v2,bq=q1;
  const G=this.G||(this.G=new Gait(rest));
  if(this.do==='climb'){const t=this.t-this.Ta,root=ss(-.05,.85,t),y0=this.from.p.y;
   // the board: in beside the ladder with you on it, then off on its own, tail to the wall, as far as the leash lets it
   {const u=ss(0,this.Ta,this.t),v=ss(.25,3.7,t),b=this.fb||(this.fb={p:V(),q:new T.Quaternion()}),al=2.45*v,hl=this.bl/2,ax=-.55+Math.cos(al)*hl,az=1.12+Math.sin(al)*hl;this.lad(mix(-(hl+.16),ax,v)-.25*Math.sin(Math.PI*v),0,mix(.66,az,v),b.p);b.p.lerpVectors(this.from.p,b.p,u);b.p.y=mix(y0,.02,u)+(.012*Math.sin(tm*2.1)-.05*Math.exp(-Math.pow((t-.35)/.22,2)))*u;
    b.q.copy(this.from.q).slerp(face(this.h,q1),u);if(v>0)b.q.copy(face(this.lh-this.S*al,q1));b.q.multiply(q1.setFromEuler(new T.Euler(.05*Math.sin(tm*1.7)*u+.16*S*Math.exp(-Math.pow((t-.35)/.25,2)),0,.02*Math.sin(tm*1.3)*u)))}
   face(this.h,q0);
   if(t<0){sf.root.position.copy(this.fb.p);sf.root.quaternion.copy(this.fb.q);B.position.set(0,0,0);B.quaternion.identity();wk.k=0;this.rp=this.fb.p.clone();this.rq=this.fb.q.clone();this.hips.lerp(this.fb.p,.2);sf.apply(P,.2,tm);return}
   this.rootQ.copy(this.rq||q0).slerp(q0,root);this.rootP.copy(this.rp||this.pos).lerp(this.pos,root);sf.root.position.copy(this.rootP);sf.root.quaternion.copy(this.rootQ);const inv=this.rootQ.clone().invert();
   const put=(x,y,z,to)=>{this.lad(x,y,z,to).sub(this.rootP).applyQuaternion(inv);to.z*=S;return to};wk.k=ss(0,.85,t);
   const low=(1-H)*.75,hy=along(HIPS,t,2)-low*ss(.9,1.4,t),hx=along(HIPS,t,1),sw=.028*Math.sin((t-1.35)/.86*TAU+.3)*ss(.9,1.4,t),side=.66*(1-ss(.0,.80,t));put(hx,hy,side+sw,wk.p);this.hips.lerp(this.lad(hx,hy,side,v0),dt>0?ex(9,dt):0);
   for(const[s,z]of[['_R',1],['_L',-1]]){
    // feet: they hang, then take the treads one after the other
    let x=-.72,y=-1.22,p=.9,w=0;const bx=-LAD.out-G.tx+.015;for(const f of FEET[s]){if(t<f[0])break;const u=ss(f[0],f[1],t),X=f[3]===undefined?bx:f[3],q=f[3]===undefined?.16:.02;x=mix(x,X,ss(.25,1,u))-.09*Math.sin(Math.PI*u)*(u<1?1:0);y=mix(y,f[2],ss(0,.8,u))+.05*Math.sin(Math.PI*u);p=mix(p,q,u)+.35*Math.sin(Math.PI*u)}
    const kick=(1-ss(.5,1.0,t))*.10*Math.sin(t*7+z);const v=put(x+kick,y,z*.115+side,v2),A=wk.at[s];A[0]=v.x;A[1]=v.y;A[2]=v.z;A[3]=p;A[4]=.12*z;wk.knee[s].set(1,.10,mix(.10,.13,ss(.7,1.1,t)*(1-ss(3.2,3.9,t)))*z);
    // hands: along the rails, one at a time
    let hxx=-.62,hyy=.02,hz=.34,g=0,on=0;const F=HANDS[s];for(let i=0;i<F.length;i++){const f=F[i];if(t<f[0])break;const u=ss(f[0],f[1],t),R0=i?rail(mix(F[i-1][2],f[2],u)):rail(f[2]),off=.055*Math.sin(Math.PI*u);if(!i){hxx=mix(hxx,R0[0]-.075,u);hyy=mix(hyy,R0[1]-.02,u)+.10*Math.sin(Math.PI*u);hz=mix(hz,LAD.half+.03,u)}else{hxx=R0[0]-.075-off;hyy=R0[1]-.02;hz=LAD.half+.03+off*.4}g=u<1&&i?1-.8*Math.sin(Math.PI*u):u}
    const lo=ss(s==='_L'?3.72:3.88,s==='_L'?4.1:4.3,t);hxx+=lo*.12;hyy-=lo*.5;hz+=lo*.05;put(hxx,hyy,z*hz+side,wk.hand[s]);wk.curl[s]=g*(1-lo);wk.palm[s].set(.55,-.1,-z).normalize();wk.point[s].set(.85,mix(-.15,.35,g),-.35*z).normalize();wk.elbow[s].set(-.55,-.75,.62*z)}
   const top=ss(3.0,3.95,t);set({...STAND,cp:mix(mix(.30,.15,ss(.6,1.3,t)),.03,top),pp:mix(.16,.05,top),cr:0,pr:0,cy:.10*Math.sin((t-1.35)/.86*TAU)*ss(.9,1.4,t)*(1-top),look:[Math.PI/2,mix(.25,-.10,ss(2.4,3.4,t))],m:t<.85?LIE:FLAT},t<.9?mix(2.5,9,ss(0,.5,t)):14);
   B.position.copy(v1.copy(this.fb.p).sub(this.rootP).applyQuaternion(inv));B.quaternion.copy(inv).multiply(this.fb.q);if(sf.cord)sf.cord.lip=t>1?this.lip:null;this.last={_R:wk.hand._R.clone(),_L:wk.hand._L.clone(),p:wk.p.clone(),a:{_R:[...wk.at._R],_L:[...wk.at._L]},k:[wk.knee._R.clone(),wk.knee._L.clone()]};sf.apply(P,.2,tm);return}
  face(this.h,q0);
  if(this.do==='dive'&&this.air||this.end&&this.do==='dive'){const t=this.air-1,vy=this.fv.y,pit=cl(Math.atan2(vy,this.vx)*.75,-.55,.12)*ss(0,.25,t);sf.root.position.copy(this.fp);sf.root.quaternion.copy(q0).multiply(q1.setFromAxisAngle(V(0,0,1),pit));wk.k=1-ss(.02,.34,t);B.position.set(0,0,0);B.quaternion.identity();
   if(!this.sh){this.sh=1;const d=v0.set(.42,1.02,0);wk.p.sub(d);for(const s of['_R','_L']){wk.hand[s].sub(d);wk.at[s][0]-=d.x;wk.at[s][1]-=d.y}}
   for(const s of['_R','_L']){wk.at[s][0]-=dt*2.2;wk.at[s][1]+=dt*1.6;wk.at[s][3]=Math.min(1.35,wk.at[s][3]+dt*4)}wk.p.y-=dt*.6;wk.p.x-=dt*.4;P.p[0]=-.24;P.p[1]=.10;P.p[2]=0;P.hf[0]=.42;P.hf[1]=.06;P.hf[2]=.25;P.hb[0]=.42;P.hb[1]=.06;P.hb[2]=-.25;
   set({cy:0,cp:-.30,cr:0,pp:1.5,pr:0,py:Math.PI/2,look:[Math.PI/2,.12],m:LIE},13);sf.apply(P,.2,tm);return}
  sf.root.position.copy(this.pos);sf.root.quaternion.copy(q0);
  // ---- walking. One foot is always on the ground, and it stays where it was put down
  const A=this.amp||0,R=this.do==='walk'?this.jog||0:0,e=this.e||.42,ph=this.ph,sin=Math.sin,c1=Math.cos(ph*TAU),feet=[];
  for(const[s,o,z]of[['_R',0,1],['_L',.5,-1]]){const u=frac(ph+o),f0=R<1?G.foot(0,u,e):null,f1=R>0?G.foot(1,u,cl(this.sp/2.7,.8,1.15)):null,F=f0&&f1?f0.map((v,i)=>mix(v,f1[i],R)):f0||f1,p=F[2],t=G.tip(p),x=F[0]-t[0],y=F[1]-t[1]-G.fy;
   const X=mix(s==='_R'?.05:-.05,x,A),Zf=z*mix(.115,mix(.075,.045,R),A),gx=this.pos.x+Math.cos(this.h)*X+Math.sin(this.h)*Zf*S,gz=this.pos.z-Math.sin(this.h)*X+Math.cos(this.h)*Zf*S;let gy=this.high(gx,gz);if(Math.abs(gy-this.pos.y)>.4||this.hop)gy=this.pos.y;const f=this.L[s]=this.L[s]===undefined?gy:this.L[s]+(gy-this.L[s])*ex(18,dt);const a=wk.at[s];a[0]=X;a[1]=y*A+f-this.pos.y;a[2]=Zf;a[3]=p*A;a[4]=.10*z*(1-A*.4);feet.push(a)}
  const sway=sin(ph*TAU),tallest=G.tall,rise=mix(tallest-(tallest-G.hip(0,ph))*mix(.35,1,e),G.hip(1,ph),R)-tallest,br=sin(tm*1.7),shift=sin(tm*.45)*(1-A);
  wk.p.set(.05*(this.hp||0),hip-.15*(this.hp||0)-.012+(rise+.012)*A+.003*br+Math.min(0,(feet[0][1]+feet[1][1])*.0),(.020*sway*A*(1-R*.6)+.022*shift));
  // the free arm swings against the leg on its side, the other one holds the board
  const sw=c1,sh=[.0+.05*R*A,1.415*H+wk.p.y-hip,.185*H],th=mix(.05+.02*br,-.40*sw+.06,A),l=.52*H,ja=-.46*sw-.40,jb=ja+1.62+.16*-sw,q_=R*A;wk.hand._R.set(sh[0]+mix(Math.sin(th)*l+.03,(Math.sin(ja)*.275+Math.sin(jb)*.25)*H,q_),sh[1]-mix(Math.cos(th)*l,(Math.cos(ja)*.275+Math.cos(jb)*.25)*H,q_),sh[2]+mix(.075,.05,A)+(.02-.05*Math.max(0,-sw))*q_);wk.elbow._R.set(-.9,-.35,.30);wk.palm._R.set(.25,0,-1).normalize();wk.point._R.set(mix(.12,Math.sin(jb),q_),mix(-1,-Math.cos(jb),q_),-.08).normalize();wk.elbow._L.set(...TUCK.el);wk.palm._L.set(0,.05,1).normalize();wk.point._L.set(.16,-1,.02).normalize();
  const lk=cl(wrap(this.cam.yaw-this.h),-1.0,1.0)*S;this.look+=((Math.abs(wrap(this.cam.yaw-this.h))>2.2?0:lk*.75)-this.look)*ex(4,dt);
  want={cy:-.09*sway*A*mix(.7,1.3,R)-.02,cp:.42*(this.hp||0)+.02+.11*R*A+.012*br,cr:.02*sway*A-.03,pp:.04+.06*R*A,pr:.02*sway*A,py:Math.PI/2+.09*sway*A,look:[Math.PI/2-this.look+0*lk,.0-.02*R]};
  carry(bp,bq,sin(ph*TAU+.6)*A);
  wk.knee._R.set(1,.05,.10);wk.knee._L.set(1,.05,-.10);if(sf.cord){sf.cord.hold=null;sf.cord.lip=null}
  if(this.do==='fetch'){const inv=q0.clone().invert(),k0=ss(0,.45,this.t),sw_=(s,c)=>{const z=s==='_R'?1:-1,a=mix(.05,.34*c+.05,A),d=wk.hand[s];d.set(Math.sin(a)*.52*H+.03,1.415*H+wk.p.y-hip-Math.cos(a)*.52*H,z*(.185*H+.06));wk.elbow[s].set(-.9,-.35,.30*z);wk.palm[s].set(.25,0,-z).normalize();wk.point[s].set(.12,-1,-.05*z).normalize();wk.curl[s]=.15};
   sw_('_R',-c1);sw_('_L',c1);wk.k=1;if(sf.cord)sf.cord.lip=this.lip;
   if(k0<1&&this.last){const o=this.last,q=1-ss(0,.35,this.t);wk.p.lerp(o.p,q);for(const s of['_R','_L']){wk.hand[s].lerp(o[s],1-k0);wk.at[s].forEach((v,i)=>{wk.at[s][i]=mix(v,o.a[s][i],q)})}wk.knee._R.lerp(o.k[0],q);wk.knee._L.lerp(o.k[1],q)}
   // the board waits on the water till you take the leash
   const f=this.fb,t=this.hb||0,hl=this.bl/2,cp=bp.clone(),cq=bq.clone();f.p.y=.02+.012*sin(tm*2.1);const fp=v1.copy(f.p).sub(this.pos).applyQuaternion(inv).clone(),fq=inv.clone().multiply(f.q);bp.copy(fp);bq.copy(fq);
   if(t>0){const yw=-this.pos.y+.02,tail0=V(-hl,0,0).applyQuaternion(fq).add(fp),lz=-S*.30,tl=V(-hl,0,0).applyQuaternion(cq).add(cp),KT=[[0,tail0.x,tail0.y,tail0.z],[.30,tail0.x,tail0.y,tail0.z],[.80,.86,yw+.06,lz],[1.30,.76,-.42,lz],[1.80,.56,.22,lz],[2.20,.34,.62,lz],[2.95,tl.x,tl.y,tl.z],[3.3,tl.x,tl.y,tl.z]],tt=V(along(KT,t,1,6),along(KT,t,2,6),along(KT,t,3,6));if(t<.8)tt.y=Math.max(tt.y,yw);
    // it swings round behind its own tail, climbs with the nose still in the water, then turns on its edge and slides in under the arm
    const p=-Math.asin(cl((tt.y-yw)/this.bl,0,.93)),u=ss(.30,1.25,t),ro=ss(1.72,2.30,t),fl=face(0,q1).clone().multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),p));bq.copy(fq).slerp(fl,u).slerp(cq,ro);bp.set(hl,0,0).applyQuaternion(bq).add(tt);
    const bend=ss(0,.35,t)*(1-ss(1.75,2.5,t)),pull=q=>{const a=ss(0,.34,q),b=ss(.34,1,q);return[mix(mix(.34,.66,a),.20,b),mix(mix(1.05,.70,a),1.12,b)]};
    // hand over hand on the leash
    const HL=t<.05?null:t<.62?pull(t/.60):t<1.10?[mix(.20,.34,ss(.62,1.1,t)),mix(1.12,1.05,ss(.62,1.1,t))]:pull((t-1.10)/.52),HR=t<.50?[.34,1.05]:t<1.12?pull((t-.50)/.60):t<1.55?[mix(.20,.34,ss(1.12,1.55,t)),mix(1.12,1.05,ss(1.12,1.55,t))]:pull((t-1.55)/.5),on=ss(.02,.25,t),sh=wk.p.y-hip;
    for(const[s,h,z]of[['_L',HL,-1],['_R',HR,1]])if(h){wk.hand[s].lerp(v0.set(h[0],h[1]*H+sh*.5,z*.05-.10),on);wk.palm[s].lerp(V(0,-.5,-z),on).normalize();wk.point[s].lerp(V(.8,.05,-.45*z),on).normalize();wk.elbow[s].lerp(V(-.7,-.6,.8*z),on);wk.curl[s]=1}
    if(sf.cord&&t>.22&&t<1.95){const s=t<.62?'_L':t<1.12?'_R':t<1.62?'_L':'_R',h=sf.B['wrist'+s].getWorldPosition(v0).sub(this.pos).applyQuaternion(inv);h.x+=.075;const g=this.gp||(this.gp=V());if(!this.gon){g.copy(v0);this.gon=1}g.lerp(v0,dt>0?ex(22,dt):0);sf.cord.hold=g}
    // then the board itself: one hand under the lower edge, the other steadies the upper one and lets go
    const gl=ss(1.72,2.12,t),x_=mix(-hl+.34,-.02,ss(2.05,2.95,t)),L_=grip(bp,bq,x_).clone();wk.hand._L.lerp(L_,gl);wk.palm._L.lerp(V(0,.05,1),gl).normalize();wk.point._L.lerp(V(.16,-1,.02),gl).normalize();wk.elbow._L.lerp(V(...TUCK.el),gl);
    const gr=ss(1.98,2.25,t)*(1-ss(2.55,2.95,t));v0.set(x_+.10,.05,-S*(this.bw/2+.02)).applyQuaternion(bq).add(bp);v0.z*=S;wk.hand._R.lerp(v0,gr);wk.palm._R.lerp(V(0,-1,-.3),gr).normalize();wk.elbow._R.lerp(V(-.5,-.4,1),gr);const re=ss(2.55,2.95,t);if(re>0)wk.curl._R=mix(1,.12,re),wk.hand._R.lerp(v0.set(.055,.895*H+sh,.185*H+.075),re);
    const rock=.07*sin((t-.2)/.55*Math.PI);wk.p.y-=(.09+.02*rock)*bend;wk.p.x-=.05*bend;want={...want,cp:.02+(.34+rock)*bend,pp:.05+.24*bend,cy:want.cy+.16*sin((t-.35)/1.05*TAU)*bend,look:[Math.PI/2+.25*bend,-.42*bend]}}}
  else if(this.do==='rise'||this.do==='lie'&&this.from.l){// off the board in the shallows, after film of a man doing it: down beside it, one hand on the near edge, the other reaches across to the far one,
   // the board tips up on its edge and comes up under the arm
   // lying back down is the same thing the other way round, only quicker
   const back=this.do==='lie',t=back?2.62*(1-Math.min(1,this.t/LIES)):this.t,yb=.02-this.pos.y,deep=ss(.3,.85,yb),bw=this.bw,T=ss(1.55,2.15,t),L=ss(1.85,2.60,t),bend=ss(.55,1.05,t)*(1-ss(1.75,2.45,t)),low=1-ss(.25,1.05,t),cp=bp.clone(),cq=bq.clone();
   wk.k=ss(.08,.62,t);sf.root.position.copy(this.from.p).lerp(this.pos,ss(.05,.85,t));sf.root.quaternion.copy(this.from.q).slerp(q0,ss(0,.5,t));const inv=sf.root.quaternion.clone().invert();
   // the board floats where you left it, then turns about its near edge
   const fl=this.bd||(this.bd={p:this.from.p.clone()});fl.p.y=mix(this.from.p.y,.02,ss(0,.5,t))+.012*sin(tm*2.1)-.03*Math.exp(-Math.pow((t-.45)/.25,2));const th=T*Math.PI/2;bp.copy(fl.p).sub(sf.root.position).applyQuaternion(inv);const near=bp.z+S*bw/2;bp.y+=Math.sin(th)*bw/2;bp.z=near-S*Math.cos(th)*bw/2;if(this.site.same&&this.pos.y>-.1)fl.p.y=Math.max(fl.p.y,this.pos.y+.07);bq.copy(this.from.q).slerp(q0,ss(0,.6,t)).premultiply(inv).multiply(q1.clone().setFromAxisAngle(V(1,0,0),S*th));bp.lerp(cp,L);bq.slerp(cq,L);
   const on=(x,y,z)=>{const o=v0.set(x,y,S*z*bw/2).applyQuaternion(bq).add(bp);o.z*=S;return o};
   wk.p.y-=.42*low+mix(.20,.03,deep)*bend;wk.p.x+=-.10*low-.07*bend;wk.p.z-=.22*low*ss(.2,.5,t);
   want={...want,cp:mix(.02,mix(.62,.40,deep),bend)+.35*low,pp:.04+mix(.34,.20,deep)*bend+.85*low*low,cy:want.cy+.26*bend,cr:want.cr-.20*bend,look:[Math.PI/2+.34*bend,-.34*bend]};
   const lo=1-ss(.1,.85,t);wk.at._L[0]+=.17*bend-.80*lo;wk.at._R[0]-=.13*bend+.90*lo;for(const[s,z]of[['_L',-1],['_R',1]]){const a=wk.at[s];a[1]+=Math.max(0,yb-.05)*lo;a[3]=Math.max(a[3],1.3*lo);wk.knee[s].lerp(V(.15,-1,.25*z),ss(.2,.7,lo)).normalize()}
   {const h=wk.hand._R,g=ss(.35,.70,t)*(1-ss(2.05,2.55,t));h.lerp(on(mix(.16,.04,ss(.5,1.1,t)),.02+.09*T,1.0),g);wk.palm._R.lerp(V(0,-.6,-1),g).normalize();wk.point._R.lerp(V(.85,-.45,-.1),g).normalize();wk.elbow._R.lerp(V(-.6,-.2,.8),g);wk.curl._R=mix(.12,.8,g)}
   {const G=grip(bp,bq).clone(),rest_=V(.10,wk.hand._R.y,-.3),a=ss(.45,.85,t),b=ss(1.12,1.5,t),c=ss(1.95,2.45,t),d=on(mix(.20,.34,b),mix(.045,.02,b),mix(-.1,mix(-.45,-1.0,ss(.1,.75,T)),b)).clone();const h=rest_.lerp(d,a);
    // from the upper edge round the outside to the lower one
    h.lerp(G,c);h.z-=.10*Math.sin(Math.PI*c);wk.hand._L.copy(h);wk.palm._L.set(0,mix(-1,.05,c),mix(.25,1,c)).normalize();wk.point._L.set(mix(.75,.16,c),mix(-.1,-1,c),mix(-.6,.02,c)).normalize();wk.elbow._L.lerpVectors(V(-.5,.1,-1),V(...TUCK.el),c);this.cu=mix(.1,1,Math.max(b*(1-Math.sin(Math.PI*c)),c))}
   if(back){const d=1-ss(.15,.95,t);if(t<.75)misc=LIE;want={...want,cp:mix(want.cp,-.3,d),pp:mix(want.pp,1.5,d),cy:want.cy*(1-d),cr:want.cr*(1-d),m:misc};for(const[k,v]of[['hf',.3],['hb',-.3]]){P[k][0]=.45;P[k][1]=.05;P[k][2]=v}P.p[0]=-.24;P.p[1]=.1}}
  else if(this.do==='dive'){// the board comes round to the front, both hands on it, and the knees load
   const t=this.t,T1=this.T1,u=ss(0,T1*.8,t),low=ss(T1*.35,T1*.75,t)*(1-ss(T1*.80,T1,t)),off=ss(T1*.78,T1,t);bp.lerp(V(.42,1.02+.04*sin(Math.PI*u),0),u);bq.slerp(new T.Quaternion(),u);wk.p.y-=.20*low+.02;wk.p.x+=.10*u+.16*off;const h=this.bw/2-.02;wk.hand._R.lerp(v0.set(.42,1.03,h*1.02),u);wk.palm._R.lerp(V(0,-.3,-1),u).normalize();wk.point._R.lerp(V(.8,-.5,-.1),u).normalize();wk.palm._L.lerp(V(0,-.3,1),u).normalize();wk.point._L.lerp(V(.8,-.5,.1),u).normalize();wk.elbow._L.lerp(V(-.7,-.3,-.8),u);this.dv=u;for(const s of['_R','_L']){wk.at[s][3]+=.55*off;wk.at[s][0]-=.06*off}want={...want,cy:0,cr:0,cp:.10+.42*low+.30*off,pp:.05+.20*low+.35*off,look:[Math.PI/2,-.25]}}
  else wk.k=1;
  if(this.do!=='lie'&&this.do!=='fetch'&&this.do!=='rise')wk.hand._L.copy(this.do==='dive'?grip(bp,bq).lerp(V(.42,1.03,-(this.bw/2)*1.0),this.dv||0):grip(bp,bq));
  if(this.do==='rise'||this.do==='lie')wk.curl._L=this.cu;else if(this.do!=='fetch'){wk.curl._L=this.do==='walk'?1:0;wk.curl._R=.12+.5*R*A}B.position.copy(bp);B.quaternion.copy(bq);set(want,this.do==='walk'?16:12);sf.apply(P,this.do==='walk'?.35*(1-A)+.1:.1,tm)}
 done(sf){sf.lit.value=.10;sf.board.position.set(0,0,0);sf.board.quaternion.identity();sf.cur.wk=null;if(sf.cord)sf.cord.hold=sf.cord.lip=null}}

// what it does to the air and the water around it: drops, splashes, the sound of a step
export function fuss(w,ev,wd,snd,inp){const p=w.do==='dive'&&w.air?w.fp:w.pos,d=wd.drops,m=wd.mist,fx=Math.cos(w.h),fz=-Math.sin(w.h);for(const[k,v]of ev){
  if(k==='climb'&&v!=='wall'){snd.hit('lowpass',900,220,.35,.30);for(let i=0;i<60;i++)d.add(p.x-fx*rr(.3,1.2)+rr(-.4,.4),.05,p.z-fz*rr(.3,1.2)+rr(-.4,.4),rr(-.6,.6),rr(.6,2.2),rr(-.6,.6),rr(.02,.10),rr(.3,.7),rr(.4,.8),1.6)}
  if(k==='slip'){snd.hit('lowpass',900,220,.35,.30);const q=w.hips;for(let i=0;i<50;i++)d.add(q.x+rr(-.5,.5),.05,q.z+rr(-.5,.5),rr(-.6,.6),rr(.5,1.9),rr(-.6,.6),rr(.02,.09),rr(.3,.6),rr(.4,.8),1.6)}
  if(k==='rung'){snd.hit('bandpass',2100,1500,.05,.05);snd.hit('lowpass',300,110,.08,.14,'brown')}
  if(k==='tug'){snd.hit('bandpass',1100,500,.16,.09);inp.rumble(.12,.18,90)}
  if(k==='drip'){const c=w.do==='climb',q=c?w.hips:w.org?w.lad(-.1,.9,1.1,v0):v0.set(w.pos.x-Math.sin(w.h)*.35*w.S+fx*rr(-.8,.9),.75+w.pos.y,w.pos.z-Math.cos(w.h)*.35*w.S+fz*rr(-.8,.9));for(let i=0;i<4*v;i++)d.add(q.x+rr(-.2,.2),q.y+rr(c?-.7:-.3,.2),q.z+rr(-.2,.2),rr(-.1,.1),rr(-.4,.1),rr(-.1,.1),rr(.008,.02),rr(.3,.6),rr(.5,.9),1.2)}
  if(k==='grip'){snd.hit('lowpass',500,160,.09,.22,'brown');inp.rumble(.15,.15,70)}
  if(k==='foot'&&w.site.same&&w.site.kind!==2&&w.site.kind!==3){snd.hit('bandpass',mix(1500,2300,Math.random()),700,.11,.035+.05*(v??.3));snd.hit('lowpass',170,70,.09,.10+.10*(v??.3),'brown')}else if(k==='foot'){snd.hit('bandpass',mix(900,1300,Math.random()),420,.055,.05+.07*(v??.3));snd.hit('lowpass',240,90,.07,.10+.14*(v??.3),'brown')}
  if(k==='wade'){snd.hit('bandpass',1200,500,.22,.10);for(let i=0;i<10;i++)d.add(p.x+rr(-.2,.2),.03,p.z+rr(-.2,.2),fx*.8+rr(-.6,.6),rr(.4,1.4),fz*.8+rr(-.6,.6),rr(.02,.07),rr(.2,.5),rr(.4,.7),1.5)}
  if(k==='lift')snd.hit('bandpass',700,300,.10,.06);if(k==='leap'){snd.hit('lowpass',300,90,.10,.25,'brown');inp.rumble(.2,.3,90)}
  if(k==='splash'){snd.hit('lowpass',2600,160,1.0,.75);snd.hit('lowpass',190,60,.6,.8,'brown');inp.rumble(.7,.6,260);for(let i=0;i<330;i++){const a=rr(0,TAU),q=rr(.4,3.0);d.add(p.x+fx*rr(-.8,1)+rr(-.25,.25),rr(.02,.15),p.z+fz*rr(-.8,1)+rr(-.25,.25),fx*rr(.2,2.2)+Math.cos(a)*q*.7,rr(.9,5.2)*(Math.random()<.35?1.2:.7),fz*rr(.2,2.2)+Math.sin(a)*q*.7,Math.random()<.2?rr(.14,.34):rr(.03,.12),rr(.4,1.0),rr(.45,.9),1.7)}for(let i=0;i<14;i++)m.add(p.x+rr(-.8,.8),.2,p.z+rr(-.8,.8),fx*.8+rr(-.4,.4),rr(.3,1),fz*.8+rr(-.4,.4),rr(.5,1.1),rr(.5,1),.25,1.8)}}}

// the shadow under your feet. The deck is painted by its own recipe, so the shadow lies on it as a thin sheet
export function makeShade(scene){const g=new T.PlaneGeometry(3.6,3.6,20,20);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,new T.ShadowMaterial({opacity:.42,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;m.renderOrder=3;m.visible=false;m.frustumCulled=false;
 m.material.onBeforeCompile=s=>{s.vertexShader='varying vec2 vRim;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRim=position.xz/1.8;');s.fragmentShader='varying vec2 vRim;\n'+s.fragmentShader.replace(/}\s*$/,'gl_FragColor.a*=1.-smoothstep(.72,.98,length(vRim));}')};
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(0,0,0,1)');r.addColorStop(.45,'rgba(0,0,0,.45)');r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c),bm=new T.MeshBasicMaterial({map:t,color:0,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),pg=new T.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);const L=[0,1,2].map(i=>{const q=new T.Mesh(pg,bm.clone());q.renderOrder=3;q.visible=false;q.frustumCulled=false;scene.add(q);return q});scene.add(m);
 // where the ground is not flat, the sheet and the dark spots under the feet lie on it. In sand every step leaves its print for a while
 const GP=g.attributes.position,X0=Float32Array.from(GP.array),nq=new T.Quaternion(),nv=V(),lay=(w,o,x,z,y,yaw,e=.14)=>{const h=(a,b)=>{const q=w.high(x+a,z+b);return Math.abs(q-y)>.5?y:q},gx=(h(e,0)-h(-e,0))/(2*e),gz=(h(0,e)-h(0,-e))/(2*e);nq.setFromUnitVectors(UP,nv.set(-gx,1,-gz).normalize());o.quaternion.copy(nq).multiply(new T.Quaternion().setFromAxisAngle(UP,yaw))};
 const PN=90,pr=new T.InstancedMesh(new T.PlaneGeometry(.34,.34).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:{N:{value:0}},transparent:true,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide,vertexShader:'attribute float a;varying float k;varying vec2 v;void main(){k=a;v=position.xz*vec2(1.,1.)/.17;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float N;varying float k;varying vec2 v;void main(){vec2 p=v*vec2(1.,2.35);p.y+=.16*p.x*p.x;float w=mix(.62,.86,smoothstep(-.5,.45,p.x))-.20*exp(-pow((p.x+.05)/.28,2.));float d=length(vec2(p.x*(p.x>0.?1.12:1.10),p.y/w));float s=1.-smoothstep(.62,.98,d),rim=smoothstep(.80,1.02,d)*(1.-smoothstep(1.02,1.3,d));float dk=s*(.55+.45*smoothstep(.1,.8,abs(p.x)));if(k<.01)discard;gl_FragColor=vec4(mix(vec3(1.),rim>dk?mix(vec3(1.22,1.2,1.16),vec3(1.06),N):mix(vec3(.50,.47,.44),vec3(.38,.42,.46),N),(rim>dk?rim:dk)*k),1.);}'}),PN),pa=new Float32Array(PN),pt_=new Float32Array(PN).fill(1e9),pw=new Float32Array(PN),O=new T.Object3D();pr.geometry.setAttribute('a',new T.InstancedBufferAttribute(pa,1));pr.frustumCulled=false;pr.visible=false;pr.renderOrder=2;scene.add(pr);let pi=0,last=null,lw=null,at_=[0,0,0];
 const prints=(w,sf)=>{const now=w.time||0;if(w!==lw){lw=w;last=null;pt_.fill(1e9)}const S=w.site;if(w.do==='walk'&&S.sandy){const f=[0,.5].map(o=>Math.floor(w.ph-.07+o));if(last)for(let i=0;i<2;i++)if(f[i]!==last[i]&&w.sp>.25&&w.pos.y>-.03&&S.kind===0){const p=sf.B[i?'foot_L':'foot_R'].getWorldPosition(v0),x=p.x+Math.cos(w.h)*.075,z=p.z-Math.sin(w.h)*.075,y=w.high(x,z);if(Math.abs(y-w.pos.y)<.3&&S.sandy(x,z)){O.position.set(x,y+.012,z);lay(w,O,x,z,y,w.h+(i?.09:-.09)*w.S);O.scale.set(1,1,(i?1:-1)*w.S);O.updateMatrix();pr.setMatrixAt(pi,O.matrix);pr.instanceMatrix.needsUpdate=true;pt_[pi]=now;pw[pi]=y<.55?9:45;pi=(pi+1)%PN}}last=f}
  let any=0;for(let i=0;i<PN;i++){const a=now-pt_[i];pa[i]=a<0?0:ss(0,.08,a)*(1-ss(pw[i]*.6,pw[i],a));if(pa[i]>0)any=1}pr.visible=!!any;if(any)pr.geometry.attributes.a.needsUpdate=true};
 return(w,sf,night,sl)=>{const on=!!w&&w.do!=='lie'&&!(w.do==='dive'&&w.air)&&!(w.do==='climb'&&w.t-w.Ta<3.1);m.visible=on;for(const q of L)q.visible=on;if(!on){if(!w)pr.visible=false;return}const same=w.site.same;if(same){prints(w,sf);pr.material.uniforms.N.value=night?1:0}const k=w.do==='climb'?ss(3.1,3.8,w.t-w.Ta):1,y=w.pos.y;let s=1;m.position.set(w.pos.x,y+.012,w.pos.z);if(same&&sl){/* a low sun throws it far */const d=nv.copy(sl.position).sub(sl.target.position),f=Math.hypot(d.x,d.z)||1;s=cl(.62*f/Math.max(.1,d.y),1,3.2);m.position.x-=d.x/f*(s-1)*1.35;m.position.z-=d.z/f*(s-1)*1.35}m.scale.set(s,1,s);m.material.opacity=(night?.18:same?.55:.42)*k*(y<-.05?0:1);const mv=Math.abs(m.position.x-at_[0])+Math.abs(m.position.z-at_[1])+Math.abs(y-at_[2]);if(same&&y>-.05&&mv<.015){}else if(same&&y>-.05){at_=[m.position.x,m.position.z,y];for(let i=0;i<GP.count;i++){const h=w.high(m.position.x+X0[i*3]*s,m.position.z+X0[i*3+2]*s)-y;GP.array[i*3+1]=h<-.9?-.9:h}GP.needsUpdate=true}else if(GP.array[1]||GP.array[4]){for(let i=0;i<GP.count;i++)GP.array[i*3+1]=0;GP.needsUpdate=true}
  ['_R','_L'].forEach((s,i)=>{const p=sf.B['foot'+s].getWorldPosition(v0),h=Math.max(0,p.y-w.high(p.x,p.z)-.08),q=L[i];q.position.set(p.x+Math.cos(w.h)*.07,Math.max(w.high(p.x,p.z),y-.12)+.016,p.z-Math.sin(w.h)*.07);if(same)lay(w,q,q.position.x,q.position.z,q.position.y-.016,w.h);else q.rotation.set(0,w.h,0);q.scale.set(.42+h*.5,1,.24+h*.5);q.material.opacity=.62*Math.exp(-h*9)*k*(y<-.05?0:1)});L[2].position.set(w.pos.x,y+.014,w.pos.z);if(same)lay(w,L[2],w.pos.x,w.pos.z,y,0,.4);else L[2].rotation.set(0,0,0);L[2].scale.set(1.5,1,1.1);L[2].material.opacity=.30*k*(y<-.05?0:1)}}
