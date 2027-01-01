// The board under you as a thing with weight on it. Only how it looks: the ride itself is worked out in sim.js, and the camera follows that.
// lying or sitting: it floats as high as board and surfer allow, lags behind when a wave lifts it, sinks in a little and comes back up
// on the wave: at speed it skips over the ripples, nose and tail up and down, and the knees take it so the head stays level
// a pump: the front foot pushes the nose down, then the legs stretch and the board comes up lighter
import {floats,BOARDS} from './boards.js';
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const RIDEFEEL={float:1,bounce:1,pump:1};
export function makeFloat(){const F={y:0,p:0,r:0,knee:0,nose:0,up:0},s={y:0,v:0,wy:0,wv:0,pv:0,p:0,r:0,rv:0,d:0,A:0,lie:0,st:''};
 F.step=(ride,dt,board,who)=>{dt=Math.min(dt,.05);if(!(dt>0))return F;const st=ride.state,o=st==='out'?ride.o||{}:{},on=st==='ride'&&!ride.air,low=(st==='out'||st==='paddle')&&o.ph!=='over',vol=(BOARDS[board]||BOARDS.step).vol,light=cl((vol-24)/50);
  // ---- floating
  const y=ride.pos.y,wv=(y-s.wy)/dt;let dv=wv-s.wv;s.wy=y;s.wv=wv;if(st!==s.st||Math.abs(dv)>1.6){dv=0;s.st=st}const under=ss(.05,.4,o.dv||0),k=low?RIDEFEEL.float*(1-under):0;
  {const w=mix(4.6,7.2,light),n=Math.ceil(dt*120),h=dt/n;s.v-=dv*.42*k;for(let i=0;i<n;i++){s.v+=(-w*w*s.y-2*.32*w*s.v)*h;s.y+=s.v*h}if(Math.abs(s.y)>.13){s.y=cl(s.y,-.13,.13);s.v*=.5}
   const L=floats(board,who,'lie'),sit=cl(o.sit||0),pull=ride.stroke||0,A=ride.phaseS||0;s.lie+=((low?(1-sit)*k:0)-s.lie)*(1-Math.exp(-dt*3.5));
   // each arm leans you a touch to its side and drives the nose on, and a small board tips more
   const rt=low?(1-sit)*k*Math.sin(A)*Math.min(1,pull*1.3)*mix(.085,.045,light):0;s.r+=(rt-s.r)*(1-Math.exp(-dt*9));
   const pt=s.lie*(L.pitch-.03+.022*Math.sin(A*2)*Math.min(1,pull))-s.v*.10*k;s.p+=(pt-s.p)*(1-Math.exp(-dt*9));F.y=s.y*k+s.lie*(L.y+.01);F.p=s.p;F.r=s.r}
  // ---- skipping at speed
  const vn=ride.v/Math.sqrt(ride.k||1),roll=Math.abs(ride.roll||0);s.d+=ride.v*dt;const At=on?RIDEFEEL.bounce*(.006+.050*ss(5.5,12.5,vn))*mix(1,.72,light)*(1-.55*(ride.inTube||0))*(1-.45*ss(.3,.9,roll))*(1-.5*(ride.rg||0)):0;s.A+=(At-s.A)*(1-Math.exp(-dt*5));
  const a=s.d*1.22,b=s.d*2.17+1.3,c=s.d*.47,g=.65+.35*Math.sin(c),by=s.A*g*(.62*Math.sin(a)+.40*Math.sin(b)),bp=s.A*g*(.62*1.22*Math.cos(a)+.40*2.17*Math.cos(b))*.85;
  // ---- the pump
  const e=on?ride.kickT??9:9,q=on?RIDEFEEL.pump*(1-.7*(ride.inTube||0))*(1-ss(.4,1,Math.abs(ride.psiV||0)/4)):0,nose=q*ss(0,.10,e)*ss(.34,.17,e),up=q*ss(.20,.36,e)*ss(.80,.46,e);F.nose=nose;F.up=up;
  F.y+=by-.035*nose+.03*up;F.p+=bp-.17*nose+.075*up;F.knee=by*.85;return F};
 // lying still on it from the first moment, for when you come from land
 F.rest=y=>{s.y=s.v=s.wv=0;s.wy=y;s.lie=1;s.st='out'};
 return F}
