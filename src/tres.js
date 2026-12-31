// Tres Palmas and Steps, Rincón, Puerto Rico. The shore, the pasture, the woods on the hills, every tree by the water and every house stand where they really are (rincondata.js, measured by laser).
// x runs southeast along the ride, z runs in to the land. The takeoff is at -200, -330, as far from the sand as the real one.
import * as T from 'three';import {RG,RS,RC,RE,RB,RT} from './rincondata.js';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const cub=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
const lin=(A,x)=>{const u=Math.min(A.length-1.001,Math.max(0,(x+1680)/20)),i=Math.floor(u);return mix(A[i],A[i+1],u-i)};
const at=(g,x,z)=>{const n=g.nx;if(!g.H){const b=bytes(g.h);g.H=Float32Array.from(b,v=>v*v/65025*g.m)}const H=g.H,u=Math.min(n-3.01,Math.max(1,(x-g.x0)/g.st)),v=Math.min(g.nz-3.01,Math.max(1,(z-g.z0)/g.st)),i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j,r=k=>{const o=(j+k)*n+i;return cub(H[o-1],H[o],H[o+1],H[o+2],f)};return cub(r(-1),r(0),r(1),r(2),q)};
const two=(g,x,z)=>{if(!g.W){const b=bytes(g.c);g.W=new Uint8Array(b.length*4);for(let i=0;i<g.W.length;i++)g.W[i]=b[i>>2]>>(i%4*2)&3}const n=g.nx,u=Math.min(n-1.01,Math.max(0,(x-g.x0)/g.st)),v=Math.min(g.nz-1.01,Math.max(0,(z-g.z0)/g.st)),i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j,W=g.W,o=j*n+i;return[mix(mix(W[o],W[o+1],f),mix(W[o+n],W[o+n+1],f),q),W[Math.round(v)*n+Math.round(u)]]};
export const tresCoast=x=>lin(RC,x);const edge=x=>lin(RE,x);
// how much of the hills behind is drawn, instead of the ground right by the water
const hills=(x,z)=>Math.max(ss(300,372,z),ss(860,960,-x),ss(1060,1160,x));
export const tresHeight=(x,z,nz,fb)=>{const wl=z-tresCoast(x)+(nz(x*.03,7)-.5)*3,k=hills(x,z);let y=-1.7*ss(0,24,-wl);if(wl>-3){let h=0;if(k<1)h=at(RG,x,z);if(k>0){const f=at(RS,x,z);h=mix(h,f<.4?-3:f-1.5,k)}y=mix(y,Math.max(h,k<1?.05+1.5*ss(0,12,wl):h),ss(-2,8,wl))}return y+(nz(x*.35,z*.35)-.5)*.14*ss(0,8,wl)};
// a fan of triangles seen from the wave: fine near, coarse far, about the same size on screen everywhere
const fan=(ground,mask,nx=460,ny=150)=>{const X0=-160,Z0=-330,pos=[],col=[],uv=[],ix=[];for(let j=0;j<=ny;j++){const d=225*Math.pow(2720/225,Math.pow(j/ny,.90));for(let i=0;i<=nx;i++){const a=(-4+162*i/nx)*Math.PI/180,x=X0+Math.cos(a)*d,z=Z0+Math.sin(a)*d;pos.push(x,ground(x,z),z);uv.push(x,z);col.push(...mask(x,z))}}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if(Math.max(pos[a*3+1],pos[b*3+1],pos[a*3+4],pos[b*3+4])<-1.2)continue;ix.push(a,a+1,b,b,a+1,b+1)}return{pos,col,uv,ix}};
export function tres(K){const{terrain,inst,put,palm,leafy,plm,rockM,box,block,add,crowd,shade,GL,rnd,rr,ground,nz,wl,mm,sph,br,of,BL,spot}=K;
 terrain({sand:[[.60,.47,.35],[.72,.59,.46],[.30,.23,.165]],grass:[[.070,.108,.024],[.150,.172,.046]],hill:[[.018,.050,.012],[.062,.115,.028]],earth:[.20,.15,.08],bush:[0,1.3,5.2,8.8,1e5],leaf:[[.018,.050,.011],[.066,.118,.027]],fan,
  mask:(x,z)=>{const k=hills(x,z),e=mix(z-edge(x),Math.max(z-edge(x),z-tresCoast(x)-15),k)+4*(nz(x*.12,z*.12)-.5),v=ss(-3,4,e),[a,c]=two(RG,x,z),w=k>.5?ss(.7,1.9,two(RS,x,z)[0]):ss(1.2,1.8,a+(nz(x*.06,z*.06)-.5)*.5);return[v*(c===0&&k<.5?.62:1),v*w,0]}});
 // ---- the brown rock shelf along the waterline
 const slab=k=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=.70+.6*nz(x*1.7+k*7+9,z*1.7+k)+.22*nz(x*5+k,z*5+9);p.setXYZ(i,x*n,y*.13*(.7+.6*nz(x*3+k,z*3)),z*n);C.push(.5,.5,.5,0)}g.computeVertexNormals();{const N=g.attributes.normal,S={};/* corners that meet share one direction, so the rock is worn smooth */const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();for(let i=0;i<p.count;i++){const q=S[key(i)]||(S[key(i)]=[0,0,0]);q[0]+=N.getX(i);q[1]+=N.getY(i);q[2]+=N.getZ(i)}for(let i=0;i<p.count;i++){const q=S[key(i)],l=Math.hypot(...q)||1;N.setXYZ(i,q[0]/l,q[1]/l,q[2]/l)}}g.setAttribute('color',new T.Float32BufferAttribute(C,4));return g};const shelf=rockM('.105,.078,.052','.27,.20,.130',1.3);for(let v=0;v<2;v++)inst(slab(4+v*2),shelf,260,(i,o)=>{let x,k=0;do x=i<190?rr(-640,360):rr(-1300,1000);while(nz(x*.013,21)<.42&&k++<9);const z=wl(x)+rr(-9,-1),s=rr(1.6,3.4);put(o,x,z,s);o.position.y=rr(-.36,-.10);o.scale.set(s*rr(2.6,4.4),s*rr(.5,.8),s*.8);o.rotation.set(rr(-.03,.03),Math.atan2(wl(x-9)-wl(x+9),18)+rr(-.25,.25),rr(-.02,.02))});
 // ---- every tree, by its real spot, height and width
 const b=bytes(RT),L=[[],[],[],[]];for(let i=0;i<b.length;i+=6){const x=(b[i]+b[i+1]*256)/20-1000,z=(b[i+2]+b[i+3]*256)/20-120,h=b[i+4]/8,r=b[i+5]/16;if(hills(x,z)>.6)continue;L[h>7&&r<h*.34?0:h<2.4?1:h<6?2:3].push([x,z,h,Math.max(r,h*.36)])}
 // where the scan sees woods between those crowns: more crowns, so the hedge along the sand and the woods close up
 {const near=new Set();for(const A of L)for(const[x,z]of A)near.add(Math.round(x/7)+','+Math.round(z/7));const g=RG,W=(two(g,0,0),g.W);for(let j=0;j<g.nz;j++)for(let i=0;i<g.nx;i++){if(W[j*g.nx+i]!==2)continue;const x=g.x0+(i+rr(-.45,.45))*g.st,z=g.z0+(j+rr(-.45,.45))*g.st,e=z-edge(x);if(e<-2||e>150||hills(x,z)>.6||near.has(Math.round(x/7)+','+Math.round(z/7))||e>9&&L[0].some(p=>Math.hypot(p[0]-x,p[1]-z)<12))continue;/* the grove stands on open grass */const h=e<14?rr(5.5,9):rr(6,10);L[h<6?2:3].push([x,z,h,rr(3.6,5.6)])}
  for(let x=-990;x<1140;x+=5.5){const X=x+rr(-2,2),z=edge(X)+rr(3,9);if(nz(X*.021,9)>.70)continue;L[2].push([X,z,rr(3.4,7),rr(3,4.8)])}}
 const go=(A,g,H,R,dy,m=1)=>A.length&&inst(g,plm,A.length,(i,o)=>{const[x,z,h,r]=A[i];o.position.set(x,ground(x,z)-dy,z);o.scale.set(r*m/R,h/H,r*m/R)});
 go(L[0].map(([x,z,h])=>[x,z,h,h/14*4.8]),palm([.105,.122,.047],.9),19,4.8,.2);
 const g1=[.022,.058,.014],g2=[.038,.078,.020];
 for(const v of[0,1]){const H=A=>A.filter((_,i)=>i%2===v),c=v?g2:g1;go(H(L[1]),leafy(9,.55,c),1.45,1.1,.15);go(H(L[2]),leafy(12,1.1,c),1.75,1.1,1.3,1.2);go(H(L[3]),leafy(16,1.1,c),1.85,1.1,1.9,1.15)}
 // sea grape hanging over the sand, and the low growth under the trees
 for(const c of[g1,g2])inst(leafy(9,.5,c),plm,260,(i,o)=>{let x=rr(-880,900),k=0;while(nz(x*.03,4)>.66&&k++<6)x=rr(-880,900);const z=edge(x)+rr(-2,7),s=rr(1.1,2.5);put(o,x,z,s);o.scale.y=s*rr(.8,1.15);o.position.y-=.3*s});
 // the crowns of the woods on the hills
 for(const[c,f]of[[g1,1.1],[g2,1.2],[[.040,.080,.026],1.4]])inst(leafy(8,f,c),plm,340,(i,o)=>{let x,z,k=0;do{x=rr(-1500,1700);z=rr(300,1150)}while((hills(x,z)<.6||z<wl(x)+30||two(RS,x,z)[0]<1.8)&&k++<40);const s=rr(3.4,6);put(o,x,z,s);o.scale.y=s*rr(.7,1.05);o.position.y-=s*.75});
 // ---- every house, by its real outline and height: painted concrete with flat roofs, and the taller ones as blocks
 const WL=[[1,1,1],[.80,.90,.95],[1.02,.92,.70],[.78,.90,.80],[1.02,.98,.92],[1,.76,.62],[.72,.80,.84],[1.05,1.05,1.05]],RF=[[1,1,1],[.90,.88,.86],[1.15,1.1,1.05],[1.1,.80,.66]],PT=[[.80,.78,.72],[.82,.79,.68],[.74,.68,.52],[.78,.60,.46],[.62,.72,.74],[.80,.80,.78],[.72,.48,.38]];
 const DIM={jb1:[14.6,12.8,3,4.8],jb2:[14.6,12.5,3,3.5],pipe2:[12,8.1,3.3,4]};let last='',N=0;
 for(let i=0;i<RB.length;i+=6){const[x,z,w,d,r,h]=RB.slice(i,i+6),ry=-r*Math.PI/180,dz=z-wl(x),y=Math.min(ground(x,z),ground(x-w*.4,z),ground(x+w*.4,z),ground(x,z-d*.4));if(ground(x,z)<.8)continue;
  if(dz<190&&w<26&&d<26&&h<9&&N<110&&Math.abs(x)<950){N++;const n=h<4.6?'pipe2':last==='jb1'?'jb2':'jb1';last=n;const M=DIM[n],sz=d/M[1],m=M[3]*sz,hh=n==='pipe2'?5.7:8;spot.push([x,z-d/2,w/2+1,d]);BL.put(n,x-m*Math.sin(ry),y+.15,z-m*Math.cos(ry),{ry,s:[w/M[0],Math.min(1.2,Math.max(.6,h/hh)),sz],w:of(WL),rf:of(RF)});continue}
  const n=Math.max(1,Math.round(h/3.1)),c=PT[Math.floor(rnd()*7)];if(w*d>380&&n>2)block(x,z,w,d,Math.min(n,6),c,ry,y);
  else{const H=n*3.1+.3,cs=Math.cos(ry),sn=Math.sin(ry),f=-d/2-.04;box(x,y+H/2-1,z,w,H+2,d,c,ry);box(x,y+H+.12,z,w+1,.28,d+1.2,c.map(v=>v*.9),ry);for(let k=0;k<n;k++)for(const q of[-.27,.27])box(x+q*w*cs+f*sn,y+1.6+k*3.1,z-q*w*sn+f*cs,w*.30,1.3,.1,GL,ry)}}
 // the lighthouse on the point, white with a black top, and the pale dome beside it
 {const x=-1416,z=392,y=ground(x,z),R=[.84,.84,.81],c=new T.CylinderGeometry(1.9,2.6,17,12);add(c,mm(x,y+8.5,z,1,1,1),R);add(new T.CylinderGeometry(2.7,2.7,.5,12),mm(x,y+17.2,z,1,1,1),R);add(new T.CylinderGeometry(1.5,1.5,2.4,10),mm(x,y+18.6,z,1,1,1),[.05,.05,.05]);add(new T.ConeGeometry(1.9,1.5,10),mm(x,y+20.5,z,1,1,1),[.05,.05,.05]);
  const X=-1530,Z=742;add(sph,mm(X,ground(X,Z)+6,Z,24,20,24),[.56,.70,.68])}
 crowd(44,[-60,60,-250,-330],34,3,10);shade(7,-300,80)}
