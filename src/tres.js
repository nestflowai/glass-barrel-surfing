// Tres Palmas, Rincón, Puerto Rico. The land, the waterline, the fields, the woods and the houses are where they really are (tresdata.js).
// x runs southeast along the ride, z runs in to the land. The takeoff is at -200, -330, as far from the sand as the real one.
import * as T from 'three';import {TG,TC,TH} from './tresdata.js';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const cub=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
let H=null,W=null;
const height=(x,z)=>{const g=TG,n=g.nx;if(!H){const b=bytes(g.h);H=new Float32Array(n*g.nz).fill(-3);for(let i=0,k=0;i<b.length;i++)if(b[i])H[k++]=b[i]*b[i]/65025*g.m-3;else k+=b[++i]/* open sea, stored as how many in a row */}
 const u=(x-g.x0)/g.st,v=(z-g.z0)/g.st,i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j;if(i<1||j<1||i>n-3||j>g.nz-3)return -3;const r=k=>{const o=(j+k)*n+i;return cub(H[o-1],H[o],H[o+1],H[o+2],f)};return cub(r(-1),r(0),r(1),r(2),q)};
// 0 bare or built, 1 field, 2 field with trees, 3 woods
const cover=(x,z)=>{const g=TG,n=g.nx;if(!W){const b=bytes(g.c);W=new Uint8Array(b.length*4);for(let i=0;i<W.length;i++)W[i]=b[i>>2]>>(i%4*2)&3}const u=(x-g.x0)/g.st,v=(z-g.z0)/g.st,i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j;if(i<0||j<0||i>n-2||j>g.nz-2)return 3;const o=j*n+i;return mix(mix(W[o],W[o+1],f),mix(W[o+n],W[o+n+1],f),q)};
export const tresCoast=x=>{const u=Math.min(TC.length-1.001,Math.max(0,(x+1560)/20)),i=Math.floor(u);return mix(TC[i],TC[i+1],u-i)};
export const tresHeight=(x,z,nz,fb)=>{const h=height(x,z),k=ss(-1540,-1470,x)*(1-ss(2200,2340,x)),far=h>.6?h:-3;if(k<=0)return far;const wl=z-tresCoast(x)+3*Math.sin(x*.05)+(nz(x*.03,7)-.5)*6;
 let y=-1.7+ss(-24,17,wl)*3.7+(nz(x*.35,z*.35)-.5)*.14*ss(0,8,wl)+ss(14,34,wl)*.8;y+=Math.max(0,h-2.8)*ss(26,100,wl)+(fb(x*.04,z*.04)-.5)*1.2*ss(24,60,wl);return mix(far,y,k)};
// a fan of triangles seen from the wave: fine near, coarse far, about the same size on screen everywhere
const fan=(ground,mask,nx=600,ny=176)=>{const X0=-160,Z0=-330,pos=[],col=[],uv=[],ix=[];for(let j=0;j<=ny;j++){const d=225*Math.pow(2720/225,Math.pow(j/ny,.86));for(let i=0;i<=nx;i++){const a=(-4+162*i/nx)*Math.PI/180,x=X0+Math.cos(a)*d,z=Z0+Math.sin(a)*d;pos.push(x,ground(x,z),z);uv.push(x,z);col.push(...mask(x,z))}}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if(Math.max(pos[a*3+1],pos[b*3+1],pos[a*3+4],pos[b*3+4])<-1.2)continue;ix.push(a,a+1,b,b,a+1,b+1)}return{pos,col,uv,ix}};
export function tres(K){const{terrain,inst,put,palm,leafy,plm,rockM,box,house,block,add,crowd,shade,GL,rnd,rr,ground,nz,wl,mm,sph,walls}=K;
 terrain({sand:[[.62,.48,.37],[.74,.605,.48],[.32,.245,.18]],grass:[[.085,.135,.030],[.165,.205,.058]],hill:[[.018,.050,.012],[.062,.115,.028]],earth:[.20,.15,.08],bush:[0,1.3,5.2,8.8,1e5],leaf:[[.018,.050,.011],[.066,.118,.027]],fan,
  mask:(x,z)=>{const c=cover(x,z)+(nz(x*.05,z*.05)-.5)*1.1,v=ss(20,30,z-wl(x)+7*(nz(x*.12,z*.12)-.5)),e=1-ss(34,52,z-wl(x));return[v*(.80+.20*Math.max(e,ss(.1,.9,c))),v*Math.max(e*.5,ss(1.5,2.3,c)),0]}});
 // ---- the brown rock shelf along the waterline
 const slab=k=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=.70+.6*nz(x*1.7+k*7+9,z*1.7+k)+.22*nz(x*5+k,z*5+9);p.setXYZ(i,x*n,y*.13*(.7+.6*nz(x*3+k,z*3)),z*n);C.push(.5,.5,.5,0)}g.computeVertexNormals();{const N=g.attributes.normal,S={};/* corners that meet share one direction, so the rock is worn smooth */const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();for(let i=0;i<p.count;i++){const q=S[key(i)]||(S[key(i)]=[0,0,0]);q[0]+=N.getX(i);q[1]+=N.getY(i);q[2]+=N.getZ(i)}for(let i=0;i<p.count;i++){const q=S[key(i)],l=Math.hypot(...q)||1;N.setXYZ(i,q[0]/l,q[1]/l,q[2]/l)}}g.setAttribute('color',new T.Float32BufferAttribute(C,4));return g};const shelf=rockM('.105,.078,.052','.27,.20,.130',1.3);for(let v=0;v<2;v++)inst(slab(4+v*2),shelf,260,(i,o)=>{let x,k=0;do x=i<190?rr(-640,360):rr(-1300,1000);while(nz(x*.017,21)<.4&&k++<9);const z=wl(x)+rr(-17,1),s=rr(2.4,5.6);put(o,x,z,s);o.position.y=rr(-.36,-.06);o.scale.set(s*rr(2.2,3.6),s*rr(.5,.75),s);o.rotation.set(rr(-.03,.03),Math.atan2(wl(x-9)-wl(x+9),18)+rr(-.25,.25),rr(-.02,.02))});
 // ---- broad sea grape and almond trees right behind the sand, with palms leaning out through them
 const g1=[.030,.078,.018],g2=[.052,.104,.026];
 for(const c of[g1,g2]){inst(leafy(12,1.1,c),plm,230,(i,o)=>{let x,k=0;do x=rr(-1150,1150);while(nz(x*.021,3)<.22&&k++<9);const z=wl(x)+(i%3?rr(24,42):rr(38,66)),s=rr(4.4,8.2);put(o,x,z,s);o.scale.y=s*rr(.8,1.15);o.rotation.y=rr(0,6)});
  inst(leafy(6,.5,c),plm,200,(i,o)=>{const x=rr(-900,900),z=wl(x)+rr(19,30),s=rr(1.1,2.6);put(o,x,z,s);o.position.y-=.25;o.rotation.y=rr(0,6)})}
 for(let v=0;v<5;v++)inst(palm(),plm,64,(i,o)=>{let x,k=0;do x=rr(-1050,1100);while(nz(x*.013,9)<.42&&k++<9);if(i>49)x=rr(-430,-90);const z=wl(x)+(i<22?rr(20,30):i>49?rr(40,105):rr(28,72));put(o,x,z,rr(1.2,1.85));o.rotation.y=rr(-.8,.8)});
 // ---- the woods on the hills that face the water, and a few trees out in the fields
 const wood=(o,s,near)=>{let x,z,k=0;do{x=near?rr(-1100,1300):rr(-1250,1500);z=near?rr(90,330):rr(230,1000)}while((cover(x,z)<(near?1.75:2.1)||z<wl(x)+50)&&k++<40);put(o,x,z,s)};
 for(const[c,f]of[[g1,1.1],[g2,1.2],[[.040,.080,.026],1.4]]){inst(leafy(5,f,c),plm,430,(i,o)=>{const s=rr(3.2,5.6);wood(o,s,0);o.scale.y=s*rr(.7,1.05);o.position.y-=s*.34;o.rotation.y=rr(0,6)});inst(leafy(8,f,c),plm,100,(i,o)=>{const s=rr(3.4,6);wood(o,s,1);o.rotation.y=rr(0,6)})}
 inst(palm(),plm,60,(i,o)=>{wood(o,rr(.9,1.3),i%2);o.rotation.y=rr(0,6)});
 // ---- the houses, each where the satellite shows a roof: painted concrete, flat roofs, a shaded porch. The ones by the water are built in full
 const paint=[[.80,.78,.72],[.82,.79,.68],[.74,.68,.52],[.78,.60,.46],[.62,.72,.74],[.80,.80,.78],[.72,.48,.38]],kw=walls.splice(0,6,...paint.slice(0,6));let full=0;const yard=[];const P=bytes(TH);
 for(let i=0;i<P.length;i+=2){const x=P[i]*14-1300+rr(-5,5),z=P[i+1]*8-300+rr(-4,4),y=ground(x,z);if(y<2.2||z<wl(x)+34)continue;if(z<wl(x)+130&&x>-950&&x<700&&full<16){full++;house(x,z);continue}
  const w=rr(9,16),d=rr(8,12),h=(rnd()<.45?2:1)*3+.4,c=paint[Math.floor(rnd()*7)],q=z-d/2;box(x,y+h/2-2,z,w,h+4,d,c);box(x,y+h+.1,z-.6,w+1.2,.32,d+2,c.map(v=>v*.9));box(x,y+1.5,q-.03,w*.8,1.5,.1,GL);if(h>4)box(x,y+4.6,q-.03,w*.8,1.4,.1,GL);if(z<900)yard.push([x,z])}
 // every yard has its trees
 for(const c of[g1,g2])inst(leafy(5,1.1,c),plm,Math.min(200,yard.length*2),(i,o)=>{const[x,z]=yard[i%yard.length],a=rr(0,6.28),s=rr(2.6,4.8);put(o,x+Math.cos(a)*rr(10,17),z+Math.sin(a)*rr(9,15)+3,s);o.position.y-=s*.12;o.rotation.y=rr(0,6)});
 walls.splice(0,6,...kw);
 // the hotels and apartments by the marina, down the line
 for(const[x,z,w,d,n]of[[820,110,46,16,4],[880,175,52,18,4],[1085,190,40,18,5],[1130,235,44,18,4],[1420,165,70,16,3],[1560,170,60,16,3]])block(x,z,w,d,n,[.80,.77,.70],rr(-.1,.1));
 // the lighthouse on the point, white with a black top, and the pale dome beside it
 {const x=-1416,z=392,y=ground(x,z),R=[.84,.84,.81],c=new T.CylinderGeometry(1.9,2.6,17,12);add(c,mm(x,y+8.5,z,1,1,1),R);add(new T.CylinderGeometry(2.7,2.7,.5,12),mm(x,y+17.2,z,1,1,1),R);add(new T.CylinderGeometry(1.5,1.5,2.4,10),mm(x,y+18.6,z,1,1,1),[.05,.05,.05]);add(new T.ConeGeometry(1.9,1.5,10),mm(x,y+20.5,z,1,1,1),[.05,.05,.05]);
  const X=-1530,Z=742;add(sph,mm(X,ground(X,Z)+6,Z,24,20,24),[.56,.70,.68])}
 crowd(26,[-180,-60,-320],30,11,20);shade(5,-260,0)}
