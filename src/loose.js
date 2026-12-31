// The body while it stands on a wave: it stands up out of its crouch between turns, folds under the weight of a turn, stretches when the
// weight comes off, and the arms swing along a little late. Only how it looks: it is laid on top of the finished pose, for one frame at a time, and the ride never reads it.
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const LOOSE={on:1};
const read=P=>[...P.p,...P.hf,...P.hb,P.pp,P.cp,P.cy,P.cr,P.look[0]],write=(P,a)=>{for(let i=0;i<3;i++){P.p[i]=a[i];P.hf[i]=a[3+i];P.hb[i]=a[6+i]}P.pp=a[9];P.cp=a[10];P.cy=a[11];P.cr=a[12];P.look[0]=a[13]};
export function makeLoose(){
 const s={},v={},go=(k,to,f,z,h)=>{const n=Math.ceil(h*90);h/=n;s[k]??=to;v[k]??=0;for(let i=0;i<n;i++){v[k]+=((to-s[k])*f*f-2*z*f*v[k])*h;s[k]+=v[k]*h}return s[k]};
 let up=0,px=null,vy=0,g=1,t=0;
 return(ride,dt,P,stood)=>{dt=Math.min(dt,.05);if(!LOOSE.on||!(dt>0))return;t+=dt;
  const live=ride.state==='ride'&&!ride.air&&stood>.75?1:0;
  // how heavy the body feels, 1 is standing still: the board's own up against how its path bends
  const q=ride.pos,w=px?[(q.x-px[0])/dt,(q.y-px[1])/dt,(q.z-px[2])/dt]:null;let a=1;if(w&&px[3]){const o=px[3];a=cl(((w[0]-o[0])*ride.up.x+(w[1]-o[1])*ride.up.y+(w[2]-o[2])*ride.up.z)/dt/9.8+ride.up.y,-.5,3.2)}px=[q.x,q.y,q.z,w];g+=(a-g)*(1-Math.exp(-dt*9));
  // how free it is to move: not in the barrel, holding a rail, slashing, cutting back or already folded for a jump
  const free=live*((ride.swell?.fat??0)<.5?1-ss(-.8,-.1,ride.a??-9):1)*(1-ss(.05,.5,ride.inTube||0))*(1-ss(.05,.4,ride.rg||0))*(1-cl((ride.crouch||0)*2))*(1-cl((ride.spring||0)*2))*(ride.smk&&ride.smk.hit?0:1)*(ride.cut?1-ride.cut.u:1)*(1-ss(.35,.8,ride.danger||0)*.6);
  up+=(free-up)*(1-Math.exp(-dt*(free>up?5.5:9)));const back=ride.front===false,S=back?-1:1,psi=ride.psi,pv=ride.psiV||0,turn=ss(.5,2.4,Math.abs(pv))*.6+ss(.15,.7,Math.abs(ride.roll||0))*.6+ss(.2,.8,Math.abs(ride.want||0))*.3;
  // calm: standing tall and easy, never quite still
  const calm=(1-cl(turn))*(1-.45*ss(-.35,-1.1,psi)),wave=.5+.5*Math.sin(t*1.7+.8*Math.sin(t*.61));
  // climbing with the turn done: the legs push long and both arms come up
  const climb=go('climb',ss(.25,.75,psi)*ss(1.75,1.35,Math.abs(psi))*ss(.24,.42,ride.f)*ss(1.10,.98,ride.f)*ss(3.2,1.2,Math.abs(pv)),12,1,dt);
  const long=go('long',up*Math.max(calm*mix(.80,1,wave),climb),8,.68,dt),load=go('load',up*cl(g-1.05,-.7,1.5),8,.55,dt);
  const tall=long,fold=Math.max(0,load),lite=Math.max(0,-load);
  const B=read(P);
  // the hips: tall, or folded by the weight; the back straightens first
  const py0=P.p[1],y=py0+(.77-py0)*tall*.9+.07*lite-.10*fold;P.p[1]=Math.max(Math.min(y,.84),Math.min(py0,.37));
  const ln=P.pp+P.cp,to=mix(ln,.36,cl(tall)*.92)-.10*lite+.12*fold*ss(1.1,.8,ln),d=ln-to;P.pp-=d*.45;P.cp-=d*.55;
  // laid over into a hard turn: the hips and the chest go inside, toward the water
  {const r=go('in',up*cl(ride.roll||0,-1,1)*ss(.3,.75,Math.abs(ride.roll||0))*(1-climb)*S,9,.8,dt);P.p[2]-=.11*r;P.cr-=.16*r}
  {const k=up*calm;P.p[0]+=(.060*Math.sin(t*1.1)+.02*Math.sin(t*2.3+1))*k;P.p[2]+=.040*Math.sin(t*1.45+.6)*k;P.cy+=.11*Math.sin(t*.75+2)*k} // weight going from foot to foot
  // the arms are weights on two loose ropes: they stay behind when the board swings round or drops away, then swing past
  const h0=P.hf[1],h1=P.hb[1],yaw=go('yaw',cl(pv/5,-1,1)*S,14,1,dt);
  const sw=go('sw',up*yaw,6.2,.34,dt),li=go('li',up*cl(1-g,-.55,.8),6.8,.34,dt),lz=sw-up*yaw;
  P.hf[2]+=.60*lz;P.hb[2]-=.50*lz;P.hf[0]-=.10*Math.abs(lz);
  P.hf[1]+=.20*li;P.hb[1]+=.24*li;
  // standing easy: elbows bent, the front hand out ahead at the ribs, the back one lower by the side, both drifting a little
  {const k=cl(tall)*(1-climb)*.85,f=P.hf,b=P.hb;f[0]+=(.40+.03*Math.sin(t*1.3)-f[0])*k;f[1]+=(1.00+.05*Math.sin(t*1.7+1)-f[1])*k;f[2]+=(-.40+.04*Math.sin(t*.9)-f[2])*k;b[0]+=(-.40+.04*Math.sin(t*1.1+2)-b[0])*k;b[1]+=(.86+.06*Math.sin(t*1.5)-b[1])*k;b[2]+=(-.34+.05*Math.sin(t*.8+1)-b[2])*k}
  const cu=go('cu',up*climb,6.5,.55,dt);P.hf[0]+=(.66-P.hf[0])*cu*.7;P.hf[1]+=(1.42-P.hf[1])*cu*.85;P.hf[2]+=(-.42-P.hf[2])*cu*.4;P.hb[1]+=(1.52-P.hb[1])*cu*.85;P.hb[0]+=(-.56-P.hb[0])*cu*.5;
  P.hf[1]=Math.max(P.hf[1],h0-.10*up);P.hb[1]=Math.max(P.hb[1],h1-.16*up);
  // shoulders trail the hips and catch up; the head has already gone
  P.cy+=.22*lz;P.look[0]-=.10*yaw*up;P.cr+=.10*sw*up;
  // nothing may ever jump: what was added comes in softly
  {const N=read(P);for(let i=0;i<N.length;i++)N[i]=B[i]+go('d'+i,N[i]-B[i],20,1,dt);write(P,N)}}
}
