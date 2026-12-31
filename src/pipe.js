// Pipeline and Ehukai Beach, Oahu. The bank behind the sand, the bluff of Pupukea, every tree and every house stand where they really do (pipedata.js).
// x runs along the ride toward Ehukai Beach Park, z runs in to the land. The takeoff is at -200, in front of the houses.
import {PG,PF,PW,PE,PC,PB,PTR} from './pipedata.js';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const cub=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
const lin=(A,x)=>{const u=Math.min(A.length-1.001,Math.max(0,(x+980)/20)),i=Math.floor(u);return mix(A[i],A[i+1],u-i)};
const at=(g,x,z)=>{const n=g.nx;if(!g.H){const b=bytes(g.h);g.H=Float32Array.from(b,v=>v*v/65025*g.m)}const H=g.H,u=Math.min(n-3.01,Math.max(1,(x-g.x0)/g.st)),v=Math.min(g.nz-3.01,Math.max(1,(z-g.z0)/g.st)),i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j,r=k=>{const o=(j+k)*n+i;return cub(H[o-1],H[o],H[o+1],H[o+2],f)};return cub(r(-1),r(0),r(1),r(2),q)};
let W=null;
// 0 bare, 1 grass and gardens, 2 bush and trees, 3 street
const cov=(x,z)=>{const g=PG;if(!W){const b=bytes(g.c);W=new Uint8Array(b.length*4);for(let i=0;i<W.length;i++)W[i]=b[i>>2]>>(i%4*2)&3}const i=Math.round((x-g.x0)/g.st),j=Math.round((z-g.z0)/g.st);return j<0?0:i<0||i>=g.nx||j>=g.nz?2:W[j*g.nx+i]};
export const pipeCoast=x=>lin(PC,x);const edge=x=>lin(PE,x);
export const pipeHeight=(x,z,nz,fb)=>{const wl=z-pipeCoast(x)+2.2*Math.sin(x*.052)+(nz(x*.03,7)-.5)*4;let y=-1.7+ss(-26,25,wl)*5.2+(nz(x*.35,z*.35)-.5)*.16*ss(0,8,wl)+(fb(x*.03,z*.06)-.5)*.7*ss(18,34,wl);
 if(z>20){const h=at(PG,x,z);y=mix(y,Math.max(y,h),ss(26,42,wl))}
 if(z>290){const h=x<PF.x0+30||x>PF.x0+(PF.nx-4)*12?at(PW,x,z):mix(at(PF,x,z),at(PW,x,z),ss(1080,1170,z));y=mix(y,h-3,ss(290,372,z))}return y};
export function pipe(K){const{terrain,inst,put,palm,leafy,pine,box,crowd,shade,quiver,rnd,rr,ground,nz,wl,BL,br,of,spot,plm}=K;
 const fan=(g,mask,nx=560,ny=190)=>{const pos=[],col=[],uv=[],ix=[];for(let j=0;j<=ny;j++){const f=j/ny,q=-46+f*160+Math.pow(f,3.2)*3000;for(let i=0;i<=nx;i++){const t=i/nx*2-1,x=150+t*560+Math.sign(t)*Math.pow(Math.max(0,Math.abs(t)-.45)/.55,2.6)*2300,z=pipeCoast(x)*(1-ss(300,700,q))+q;pos.push(x,g(x,z),z);uv.push(x,z);col.push(...mask(x,z))}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if(Math.max(pos[a*3+1],pos[b*3+1],pos[a*3+4],pos[b*3+4])<-1.5)continue;ix.push(a,b,a+1,b,b+1,a+1)}return{pos,col,uv,ix}};
 terrain({fan,sand:[[.66,.52,.34],[.78,.66,.47],[.27,.20,.125]],grass:[[.065,.105,.030],[.125,.160,.055]],hill:[[.018,.050,.012],[.075,.135,.030]],earth:[.23,.12,.06],bush:[.25,1.3,4.6,5.2,1e5],leaf:[[.018,.050,.012],[.070,.125,.030]],
  mask:(x,z)=>{const e=z-edge(x)+5*(nz(x*.12,z*.12)-.5),v=ss(-3,5,e),c=cov(x+(nz(x*.06,z*.06)-.5)*8,z);return[z>330?1:v*(c===3?.55:1),z>330?1:c===2?v:0,0]}});
 // ---- every house, by its real outline and height
 const DIM={pipe1:[13.4,8.9,2,3.2,4.5],pipe2:[12,8.1,1,3.3,4],pipe3:[17.3,12.7,2,3,3.4],jb1:[14.6,12.8,2,3,4.8],jb2:[14.6,12.5,2,3,3.5],wu1:[10.8,21,3,2.9,8.5],wu2:[14.4,19,4,2.9,7.5]};
 const WL=[[1,1,1],[.80,.90,.95],[.92,.88,.74],[.78,.86,.78],[1.02,.98,.92],[.90,.80,.70],[.72,.74,.76],[1.05,1.05,1.05]],RF=[[1,1,1],[.72,.70,.70],[.85,.80,.74],[1.1,.92,.80],[.60,.64,.70]];
 let last='';for(let i=0;i<PB.length;i+=6){const[x,z,w,d,r,h]=PB.slice(i,i+6);if(z>210||w*d<36)continue;const ry=-r*Math.PI/180,two=h>5.2,pick=A=>{const B=A.filter(q=>q!==last);return last=of(B)},n=two?pick(w>15?['pipe3','jb1','pipe1']:w<9.5&&d>13&&h>8?['wu1','jb1']:['pipe1','jb1','pipe3']):'pipe2',M=DIM[n],sx=w/M[0],sz=d/M[1],m=M[4]*sz,hh={pipe1:9.09,pipe2:5.7,pipe3:8.33}[n]||8,y=Math.min(ground(x,z),ground(x-w*.4,z),ground(x+w*.4,z))+.2,sy=Math.min(1.25,Math.max(.7,h/hh));
  spot.push([x,z-d/2,w/2+1,d]);BL.put(n,x-m*Math.sin(ry),y,z-m*Math.cos(ry),{ry,s:[sx,sy,sz],w:of(WL),rf:of(RF)})}
 // ---- every tree, by its real spot, height and width
 const b=bytes(PTR),L=[[],[],[]];for(let i=0;i<b.length;i+=6){const x=(b[i]+b[i+1]*256)/20-1000,z=(b[i+2]+b[i+3]*256)/20-136,h=b[i+4]/8,r=b[i+5]/16;L[h>6.5&&r<h*.31?0:h<3.6?1:2].push([x,z,h,Math.max(r,h*.3)])}
 const go=(A,g,H,R,dy=0)=>A.length&&inst(g,plm,A.length,(i,o)=>{const[x,z,h,r]=A[i];o.position.set(x,ground(x,z)-dy,z);o.scale.set(r/R,h/H,r/R)});
 go(L[0].map(([x,z,h,r])=>[x,z,h,h/14*4.8]),palm([.105,.122,.047],.9),19,4.8,.2);
 for(const v of[0,1]){go(L[1].filter((_,i)=>i%2===v),leafy(9,.55,v?[.090,.140,.040]:[.060,.115,.030]),1.45,1.2,.15);
  go(L[2].filter((_,i)=>i%2===v),leafy(16,1.1,v?[.075,.110,.035]:[.050,.095,.028]),2.1,1.15,.5);}
 // the naupaka hedge that hangs over the bank
 // The licensed photos show a thick wall of it, two to three meters high, with paths of sand cut through to the houses
 {const gap=x=>nz(x*.055,3)>.66;for(const[c,n,d,lo,hi]of[[[.082,.128,.038],620,[1,6],1.8,2.7],[[.098,.146,.046],620,[-1,3.5],1.2,2.0],[[.105,.150,.050],260,[-2.5,.5],.5,1.0]])inst(leafy(9,.55,c),plm,n,(i,o)=>{let x=rr(-430,820),k=0;while(gap(x)&&k++<6)x=rr(-430,820);const z=edge(x)+rr(...d),s=rr(lo,hi);put(o,x,z,s);o.scale.y=s*rr(.8,1.05);o.position.y-=.25*s})}
 // lifeguard tower
 {const x=-30,z=edge(x)-9,y=ground(x,z);for(const a of[-1.1,1.1])for(const b of[-1.1,1.1])box(x+a,y+1.2,z+b,.16,2.8,.16,[.62,.60,.55]);box(x,y+2.6,z,3.3,.16,3.6,[.55,.50,.42]);box(x,y+3.7,z+.4,2.4,2.1,2.2,[.86,.62,.10]);box(x,y+4.0,z-.72,1.9,.9,.06,[.05,.08,.10]);box(x,y+4.95,z,3.4,.16,3.6,[.80,.78,.74]);box(x+1.4,y+6,z-1.4,.05,2.2,.05,[.7,.7,.7]);box(x+1.75,y+6.8,z-1.4,.7,.45,.03,[.80,.05,.04])}
 crowd(115,[-30,-140,-190,60,170],38,14,40);shade(15,-190,200);quiver(14,-190,140)}
