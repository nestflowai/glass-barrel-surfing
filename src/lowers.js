// Lower Trestles, San Clemente. The cobble point, the bushes behind the sand, the railway, the creek and the mesas stand where they really do (lowersdata.js).
// x runs along the ride down the point toward San Onofre, z runs in to the land. The takeoff is at -200, off the tip of the point.
import {LG,LF,LW,LC,LE,LRZ,LRY,LRB,LB,LT} from './lowersdata.js';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const cub=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
const lin=(A,x)=>{const u=Math.min(A.length-1.001,Math.max(0,(x+1100)/20)),i=Math.floor(u);return mix(A[i],A[i+1],u-i)};
const at=(g,x,z)=>{const n=g.nx;if(!g.H){const b=bytes(g.h);g.H=Float32Array.from(b,v=>v*v/65025*g.m)}const H=g.H,u=Math.min(n-3.01,Math.max(1,(x-g.x0)/g.st)),v=Math.min(g.nz-3.01,Math.max(1,(z-g.z0)/g.st)),i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j,r=k=>{const o=(j+k)*n+i;return cub(H[o-1],H[o],H[o+1],H[o+2],f)};return cub(r(-1),r(0),r(1),r(2),q)};
let W=null;
// 0 sand and bare earth, 1 dry grass, 2 bushes, 3 asphalt
const cov=(x,z)=>{const g=LG;if(!W){const b=bytes(g.c);W=new Uint8Array(b.length*4);for(let i=0;i<W.length;i++)W[i]=b[i>>2]>>(i%4*2)&3}const i=Math.round((x-g.x0)/g.st),j=Math.round((z-g.z0)/g.st);return j<0?0:i<0||i>=g.nx||j>=g.nz?2:W[j*g.nx+i]};
export const lowersCoast=x=>lin(LC,x);const edge=x=>lin(LE,x),railZ=x=>lin(LRZ,x),railY=x=>lin(LRY,x);
const EDGE=1060,far=(x,z)=>{const h=at(LW,x,z);return h<.5?-3:h-1};
export const lowersHeight=(x,z,nz,fb)=>{const wl=z-lowersCoast(x)+(nz(x*.03,7)-.5)*3;let y=-1.7*ss(0,26,-wl);if(wl>-3)y=mix(y,Math.max(.05,at(LG,x,z)),ss(-2,9,wl));y+=(nz(x*.35,z*.35)-.5)*.14*ss(0,8,wl);
 if(z>262)y=mix(y,at(LF,x,z)-1.5,ss(270,318,z));const ax=Math.abs(x);return ax>EDGE-60?mix(y,far(x,z),ss(EDGE-60,EDGE,ax)):y};
export function lowers(K){const{terrain,inst,put,palm,leafy,plm,box,crowd,shade,quiver,rnd,rr,ground,nz,wl,BL,br,of,spot,rockG,rockM,mesh}=K;
 const G={sand:[[.345,.275,.190],[.455,.375,.270],[.150,.125,.095]],grass:[[.150,.150,.070],[.275,.235,.125]],hill:[[.050,.054,.028],[.140,.128,.066]],earth:[.33,.25,.155],bush:[.20,1.15,3.6,2.6,1e5],leaf:[[.034,.052,.022],[.100,.118,.050]],rock:[[.40,.31,.20],[.56,.46,.32],[.28,.21,.13]],rs:1.4,st:[.86,.66]};
 const near=(g,mask,nx=470,ny=170)=>{const pos=[],col=[],uv=[],ix=[];for(let j=0;j<=ny;j++){const f=j/ny,q=-46+f*230+Math.pow(f,2.6)*620;for(let i=0;i<=nx;i++){const t=i/nx*2-1,x=t*(620+480*t*t),z=lowersCoast(x)*(1-ss(230,700,q))+q;pos.push(x,g(x,z),z);uv.push(x,z);col.push(...mask(x,z))}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if(Math.max(pos[a*3+1],pos[b*3+1],pos[a*3+4],pos[b*3+4])<-1.5)continue;ix.push(a,b,a+1,b,b+1,a+1)}return{pos,col,uv,ix}};
 terrain({...G,cobble:1,fan:near,mask:(x,z)=>{const e=z-edge(x)+5*(nz(x*.12,z*.12)-.5),c=cov(x+(nz(x*.06,z*.06)-.5)*8,z+(nz(x*.06+9,z*.06)-.5)*6),v=ss(-4,4,e);
  if(z>270)return[1,ss(270,310,z)*(1-ss(.5,.7,nz(x*.02,z*.02))*.5),1];return[c===0?v*.35:c===3?.5:v,c===2?v*.85:0,ss(8,14,e)]}});
 // the coast on both sides and the hills behind, 60 m
 terrain({...G,town:null,fan:(g,mask)=>{const n=LW.nx-4,m=LW.nz-4,pos=[],col=[],uv=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=LW.x0+(i+1)*60,z=LW.z0+(j+1)*60,ins=Math.abs(x)<EDGE&&z<690;pos.push(x,far(x,z)-(ins?6:0),z);uv.push(x,z);const h=pos[pos.length-2];col.push(ss(3,8,h),ss(.35,.65,nz(x*.004,z*.004))*ss(4,12,h),1)}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1,P=k=>pos[k*3+1],q=[a,b,a+1,b+1];if(Math.max(...q.map(P))<0||q.every(k=>Math.abs(pos[k*3])<EDGE-70&&pos[k*3+2]<630))continue;ix.push(a,b,a+1,b,b+1,a+1)}return{pos,col,uv,ix}}});
 // ---- cobbles: gray and tan round stones lying along the waterline, thickest at the tip of the point
 for(let v=0;v<2;v++)inst(rockG(3+v,.62),rockM(v?'.17,.165,.155':'.24,.205,.165',v?'.36,.35,.33':'.44,.39,.32',1.2),800,(i,o)=>{let x,k=0;do x=rnd()<.6?-150+(rnd()+rnd()+rnd()-1.5)*230:rr(-480,760);while(nz(x*.035,v*3+2)<.42&&k++<5);const z=wl(x)+Math.pow(rnd(),1.4)*15-2.5,s=rr(.10,.26)*(rnd()<.06?1.8:1);put(o,x,z,s);o.scale.y=s*.7;o.position.y+=.05;o.rotation.set(rr(-.3,.3),rr(0,6),rr(-.3,.3))});
 // ---- the railway. One line on a low bank, on a bridge of steel and concrete over the creek
 const GR=[.27,.25,.225],RL=[.24,.20,.175],CN=[.46,.45,.42],ST=[.20,.19,.18];
 for(let x=-1090;x<1090;x+=20){const z0=railZ(x),z1=railZ(x+20),y=(railY(x)+railY(x+20))/2,zz=(z0+z1)/2,ry=-Math.atan2(z1-z0,20),L=Math.hypot(20,z1-z0)+.3,b=LRB[Math.round((x+1100)/20)];
  if(b){box(x+10,y-.25,zz,L,.35,4.6,CN,ry);box(x+10,y-1.1,zz,L,1.4,3.1,ST,ry);for(const k of[-2.2,2.2])box(x+10,y+.75,zz+k,L,.06,.06,ST,ry);for(const k of[2,10,18]){const u=x+k,w=railZ(u),g=ground(u,w);box(u,(y-1.8+g-1)/2,w,.9,Math.max(.5,y-1.8-g+1),3,CN,ry)}}
  else{const g=Math.min(ground(x+10,zz-5),ground(x+10,zz+5))-.6;box(x+10,y-.1,zz,L,.5,4.2,GR,ry);if(y-g>.8)box(x+10,(y-.2+g)/2,zz,L,y-.2-g,6.4,[.24,.215,.16],ry)}
  for(const k of[-.75,.75])box(x+10,y+.42,zz+k,L,.15,.09,RL,ry);if(Math.abs(x)<700)for(let k=1;k<20;k+=2.2)box(x+k,y+.22,mix(z0,z1,k/20),.4,.16,2.5,[.19,.17,.15],ry)}
 // a train every couple of minutes, each car on its own piece of the curve
 {const car=e=>mesh(()=>{const GL=[.030,.055,.075];box(0,2.75,0,25.6,2.9,3,e?[.62,.64,.66]:[.58,.60,.62]);box(0,4.35,0,25.2,.35,2.5,[.44,.45,.47]);box(0,.85,0,24,.7,2.6,[.07,.07,.08]);box(0,1.75,0,25.64,.32,3.04,[.10,.20,.36]);for(let i=0;i<9;i++)for(const k of[-1,1])if(!e||i<1)box(-10.6+i*2.65,3.2,k*1.52,1.9,.95,.06,GL);if(e)box(12.7,3.35,0,.3,1.1,2.4,GL)});
  const g0=car(1),g1=car(0),C=[g0];for(let i=1;i<6;i++)C.push(i>1?C[1].clone():g1);C.slice(2).forEach(c=>g0.parent.add(c));
  K.tick(t=>{const u=(t+52)%116;C.forEach((c,i)=>{const x=-760+u*24-i*26.4;c.visible=u<84&&Math.abs(x)<1080;if(!c.visible)return;const a=railZ(x-9),b=railZ(x+9);c.position.set(x,railY(x)+.5,(a+b)/2);c.rotation.y=-Math.atan2(b-a,18)})})}
 // ---- the houses of San Clemente on the left, camp buildings and trailers on the right, by their real outline and height
 const WL=[[1,1,1],[1,.94,.84],[.96,.86,.72],[.90,.88,.84]],RF=[[1,1,1],[.86,.82,.80],[1.1,1.05,1]];
 for(let i=0;i<LB.length;i+=6){const[x,z,w,d,r,h]=LB.slice(i,i+6),ry=-r*Math.PI/180,y=ground(x,z);if(y<1)continue;if(x<-500&&w<34&&d<34){spot.push([x,z-d/2,w/2+1,d]);const s=Math.min(1.5,Math.max(.8,Math.max(w,d)/15));BL.put('span',x,Math.min(y,ground(x-5,z),ground(x+5,z))-.2,z-d/2*.6,{ry:ry+br(-.1,.1),w:of(WL),rf:of(RF),s})}
  else{const c=of([[.60,.57,.52],[.50,.45,.38],[.66,.65,.62]]),H=Math.min(h,11);box(x,y+H/2-.4,z,w,H,d,c,ry);box(x,y+H-.2,z,w+.8,.4,d+.8,[.36,.33,.30],ry)}}
 // the bridge of the road over the freeway
 {const x=204,z=425,y=ground(x-14,z)+5;box(x,y,z,9,1.4,78,CN,.06);for(const k of[-24,0,24])box(x,y-4,z+k,7,7,1.2,CN,.06)}
 // the two domes of the closed power station at San Onofre, three and a half kilometers down the coast
 for(const[x,z]of[[3191,-544],[3318,-579]]){box(x,24,z,37,48,37,[.50,.46,.40]);for(let k=0;k<5;k++){const a=(k+.5)/5*1.35,r=19*Math.cos(a);for(const t of[0,.785])box(x,46+16*Math.sin(a),z,r*1.75,4,r*1.75,[.52,.48,.42],t)}}
 // ---- every plant, by its real spot, height and width
 const b=bytes(LT),L=[[],[],[],[]];for(let i=0;i<b.length;i+=6){const x=(b[i]+b[i+1]*256)/20-1100,z=(b[i+2]+b[i+3]*256)/20-95,h=b[i+4]/8,r=b[i+5]/16;if(Math.abs(x)>1040)continue;const q=nz(x*31.7,z*17.3);L[x<-560&&h>7&&q>.45?0:h<1.7?1:h<4.4?2:3].push([x,z,h,Math.max(r,h*.45)])}
 const go=(A,g,H,R,dy,up=1)=>A.length&&inst(g,plm,A.length,(i,o)=>{const[x,z,h,r]=A[i];o.position.set(x,ground(x,z)-dy,z);o.scale.set(r/R,h*up/H,r/R)});
 go(L[0].map(([x,z,h])=>[x,z,h,h/14*4.8]),palm([.105,.122,.047],.9),19,4.8,.2);
 for(const v of[0,1]){const h=A=>A.filter((_,i)=>i%2===v);go(h(L[1]),leafy(9,.55,v?[.125,.125,.060]:[.085,.105,.045]),1.45,1.0,.15,1.15);
  go(h(L[2]),leafy(9,.55,v?[.066,.098,.036]:[.050,.080,.032]),1.45,1.2,.25,1.1);go(h(L[3]),leafy(16,1.1,v?[.082,.108,.042]:[.056,.086,.032]),2.1,1.15,.6)}
 // reeds and low growth between the bushes and right behind the sand
 inst(leafy(12,1.3,[.150,.132,.055]),plm,300,(i,o)=>{const x=rr(-420,620),z=edge(x)+rr(1,34),s=rr(.7,1.5);put(o,x,z,s);o.scale.y=s*rr(.9,1.5);o.position.y-=.3});
 inst(leafy(9,.55,[.078,.100,.044]),plm,560,(i,o)=>{let x=rr(-440,700),k=0;while(nz(x*.05,5)>.66&&k++<6)x=rr(-440,700);const z=edge(x)+rr(-2,5),s=rr(.7,1.7);put(o,x,z,s);o.scale.y=s*rr(.8,1.1);o.position.y-=.2*s});
 // low bushes filling the ground between the big ones, where the laser saw leaves
 for(const v of[0,1])inst(leafy(9,.55,v?[.100,.112,.050]:[.056,.080,.032]),plm,900,(i,o)=>{let x,z,k=0;do{x=rr(-560,640);z=edge(x)+Math.pow(rnd(),1.5)*130}while(cov(x,z)!==2&&k++<14);const s=rr(.7,1.5);put(o,x,z,s);o.scale.y=s*rr(.7,1.1);o.position.y-=.25*s});
 crowd(56,[-130,-60,20,120,260],50,17,38,1);shade(6,-150,180);quiver(20,-160,180)}
