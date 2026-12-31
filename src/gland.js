// G-Land, Java. The beach, the edge of the jungle, the height of its trees, the camps' roofs and the mountains are where they really are (glanddata.js).
// x runs northeast along the ride, compass 55 degrees, from Kongs over Money Trees and Launching Pads to Speedies. z runs in over the reef to the land.
// z 0 is the outer edge of the reef, where satellite pictures show most waves breaking. Money Trees starts at -200, Speedies ends at about 950.
import * as T from 'three';import {GD,GH,GR} from './glanddata.js';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const cub=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
const at=(g,H,x,z)=>{const n=g.nx,u=cl((x-g.x0)/g.st,1,n-2.001),v=cl((z-g.z0)/g.st,1,g.nz-2.001),i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j,r=k=>{const o=(j+k)*n+i;return cub(H[o-1],H[o],H[o+1],H[o+2],f)};return cub(r(-1),r(0),r(1),r(2),q)};
let H=null,W=null,V=null,C=null;
const open=()=>{const b=bytes(GH.h),q=k=>Float32Array.from(bytes(GD[k]),v=>(v-128)*GD.k);H=new Float32Array(GH.nx*GH.nz).fill(-3);for(let i=0,k=0;i<b.length;i++)if(b[i])H[k++]=b[i]*b[i]/65025*GH.m-3;else k+=b[++i];W=q('w');V=q('v');
 C=[];for(let x=-460;x<=3160;x+=10){let z=GD.z0;while(z<900&&at(GD,W,x,z)<0)z+=2;C.push(z)}};
// meters in from the waterline, and in from where the jungle starts
const water=(x,z)=>(H||open(),at(GD,W,x,z)),jungle=(x,z)=>(H||open(),at(GD,V,x,z));
export const glandCoast=x=>{H||open();const u=cl((x+460)/10,0,C.length-1.001),i=Math.floor(u);return mix(C[i],C[i+1],u-i)};
// the camps stand in clearings: how far to the nearest roof
const camp=(x,z)=>{let d=99;if(x>280&&x<1460&&z<900)for(let i=0;i<GR.length;i+=5){const a=Math.abs(GR[i]-x)-GR[i+2]/2,b=Math.abs(GR[i+1]-z)-GR[i+3]/2;d=Math.min(d,Math.max(a,b))}return d};
export const glandHeight=(x,z,nz,fb)=>{H||open();const far=(()=>{const h=at(GH,H,x,z);return h>.6?h:-3})(),in_=ss(3140,3000,x);if(in_<=0||z<GD.z0)return z<GD.z0?-3:far;if(z>1290)return far;
 const w=water(x,z)+(nz(x*.05,z*.05)-.5)*5,v=jungle(x,z);
 let y=w<0?Math.max(-3,-.25+w*.10):-.25+3.0*ss(-2,34,w)+w*.012;y+=(nz(x*.35,z*.35)-.5)*.14*ss(0,8,w);
 const k=ss(5,30,v);if(k>0){const c=ss(5,16,camp(x,z));y=mix(y,Math.max(y,far-1+(fb(x*.05,z*.05)-.5)*5),k*c)}
 return mix(far,mix(y,far,ss(1200,1290,z)),in_)};
// the gebang palm, 23 m tall: trunk, then stiff pleated fans pointing every way. The shape is made here, one for the living and one for the dead
const gebang=dead=>{let q=dead?77:41;const r=()=>(q=(q*16807)%2147483647)/2147483647,pos=[],nor=[],col=[],ix=[],v=(p,n,c,a)=>{pos.push(...p);nor.push(...n);col.push(...c,a);return pos.length/3-1},H=19,tk=[.10,.085,.065];
 for(let j=0;j<4;j++)for(let i=0;i<7;i++){const a=i/7*6.2832,R=.42-.05*j,c=Math.cos(a),s=Math.sin(a);v([c*R,-3+(H+3)*j/3,s*R],[c,0,s],tk.map(k=>k*(.8+.4*r())),0)}
 for(let j=0;j<3;j++)for(let i=0;i<7;i++){const a=j*7+i,b=j*7+(i+1)%7;ix.push(a,a+7,b,b,a+7,b+7)}
 const N=dead?30:52;for(let k=0;k<N;k++){const f=(k+.5)/N,y=(dead?.75-1.5*f:1-1.72*f)+(r()-.5)*.22,w=Math.sqrt(Math.max(.04,1-y*y)),a=k*2.39996+r()*.5,D=new T.Vector3(Math.cos(a)*w,y,Math.sin(a)*w).normalize(),U=new T.Vector3(0,1,0).addScaledVector(D,-y).normalize(),S=new T.Vector3().crossVectors(D,U),L=(dead?.7:.9)+r()*1.0,F=(dead?1.25:1.75)*(.7+r()*.55),t=.45+r()*.85,g=(dead?[.105,.066,.036]:y>.1?[.040,.064,.021]:[.030,.050,.018]).map(c=>c*t),P=(l,h,u)=>[D.x*l+S.x*h+U.x*u,H+D.y*l+S.y*h+U.y*u,D.z*l+S.z*h+U.z*u],n=[D.x*.75,D.y*.75+.35,D.z*.75];
  const c0=v(P(L,0,0),n,g,.12);let pr=-1;for(let i=0;i<=12;i++){const b=(i/12-.5)*4.3,o=F*(i%2?1:.66)*(1-.12*Math.abs(b)),e=v(P(L+Math.cos(b)*o,Math.sin(b)*o,(i%2?.16:-.10)-(dead?.42:.16)*o*o*.45*(.5+Math.abs(b)*.5)),n,g.map(c=>c*(i%2?1.15:.8)),.3);if(pr>=0)ix.push(c0,pr,e);pr=e}
  const p0=v([D.x*.2,H-.3,D.z*.2],n,g,.0),p1=v(P(L,.06,0),n,g,.1),p2=v(P(L,-.06,0),n,g,.1);ix.push(p0,p1,p2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.setIndex(ix);return g};
export function gland(K){const{terrain,inst,put,leafy,palm,plm,rockM,rockG,box,add,crowd,rnd,rr,ground,nz,fb,wl,mm,cap,marina,bld,br,of,GL}=K;
 const fan=(g,mask,nx=640,ny=150)=>{const pos=[],col=[],uv=[],ix=[];for(let j=0;j<=ny;j++){const f=j/ny,q=-20+150*f*(1-.55*(1-f))+Math.pow(f,3.4)*5400;for(let i=0;i<=nx;i++){const t=i/nx,x=-345+2350*Math.pow(t,1.12)+Math.pow(cl(t-.80)/.20,2.4)*4000,z=glandCoast(x)*(1-ss(300,3000,q)*.4)+q;pos.push(x,g(x,z),z);uv.push(x,z);col.push(...mask(x,z))}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if(Math.max(pos[a*3+1],pos[b*3+1],pos[a*3+4],pos[b*3+4])<-1.4)continue;ix.push(a,b,a+1,b,b+1,a+1)}return{pos,col,uv,ix}};
 terrain({sand:[[.70,.62,.47],[.82,.75,.60],[.40,.34,.24]],grass:[[.050,.062,.022],[.095,.100,.040]],hill:[[.006,.018,.005],[.022,.042,.012]],earth:[.20,.14,.075],bush:[.5,1.3,5.8,9.4,1e5],leaf:[[.010,.028,.008],[.036,.066,.017]],fan,
  mask:(x,z)=>{const v=x>3140||z>1290?1:ss(-1,5,jungle(x,z)+(nz(x*.13,z*.13)-.5)*7),c=v?ss(4,15,camp(x,z)):1;return[v,v*mix(.05,1,c),0]}});
 // ---- the jungle. One dark, closed wall of trees 15 to 20 m high right behind the sand. No trunks to be seen, uneven on top, dry brown patches
 const pick=(o,s,a,b,x0,x1,tries=60)=>{let x,z,k=0,v;do{x=rr(x0,x1);z=glandCoast(x)+rr(0,b+60);v=jungle(x,z)}while((v<a||v>b||camp(x,z)<4)&&++k<tries);put(o,x,k<tries?z:5000,s);o.rotation.y=rr(0,6);return k<tries};
 const j1=[.006,.017,.0055],j2=[.011,.026,.008],j3=[.021,.032,.012],dry=[.044,.036,.020];
 for(const[c,n]of[[j1,360],[j2,330],[j3,150],[dry,70]]){
  inst(leafy(18,1.3,c),plm,n,(i,o)=>{const s=rr(6.4,9.6);pick(o,s,4,18,-330,2300);o.position.y=Math.min(o.position.y,4.6)-s*.42;o.scale.y=s*rr(.92,1.22)});
  inst(leafy(18,1.3,c),plm,Math.round(n*1.3),(i,o)=>{const s=rr(4.2,7.0);pick(o,s,18,170,-330,2100);o.position.y-=s*rr(.9,1.45);o.scale.y=s*rr(.8,1.15)});
  inst(leafy(9,.5,c),plm,Math.round(n*1.5),(i,o)=>{const s=rr(2.6,5.4);pick(o,s,0,7,-330,2000);o.position.y-=s*.24;o.scale.y=s*rr(1.0,1.7)})}
 // gebang palms: a bare trunk with a round head of fan leaves, standing well clear of the trees. They flower once, then die brown
 inst(gebang(false),plm,46,(i,o)=>{pick(o,rr(.86,1.18),6,90,-250,2300);o.position.y=Math.max(2.5,Math.min(o.position.y,8))});
 inst(gebang(true),plm,17,(i,o)=>{pick(o,rr(.86,1.2),6,70,-150,1900);o.position.y=Math.max(2.5,Math.min(o.position.y,8))});
 // coconut palms, only a few, by the camps
 inst(palm(),plm,18,(i,o)=>{pick(o,rr(1.0,1.3),0,12,420,1320);o.position.y=Math.min(o.position.y,4)});
 // ---- the camps, each house where the map has a roof. Most of them hide behind the trees
 for(let i=0;i<GR.length;i+=5){const[x,z,w,d]=GR.slice(i,i+4),v=jungle(x,z);if(x>1460)continue;if(v<75)bld(w>11?'bar':i%3?'bung':'fare',x,z-d/2,{ry:br(-.3,.3),s:Math.min(1.25,Math.max(.6,w/8)),w:of([[.82,.70,.55],[.95,.88,.74],[.70,.60,.48]]),rf:of([[.62,.52,.42],[.80,.60,.50],[.55,.50,.45]])});
  else{const y=ground(x,z),c=[[.30,.12,.07],[.24,.17,.11],[.36,.33,.29]][i/5%3];box(x,y+1.6,z,w,3.4,d,[.42,.33,.23]);box(x,y+3.9,z,w+1.4,.9,d+1.4,c);box(x,y+4.7,z,w*.55,.8,d*.5,c)}}
 // ---- dark lumps of old reef along the waterline
 const rm=rockM('.13,.11,.08','.34,.30,.23',.8);for(let v=0;v<2;v++)inst(rockG(2+v*3,.34),rm,170,(i,o)=>{let x,k=0;do x=rr(-320,1900);while(nz(x*.013,5)<.5&&k++<9);const z=wl(x)+rr(-16,1),s=rr(.5,2.0);put(o,x,z,s);o.position.y=rr(-.35,.05);o.rotation.set(rr(-.15,.15),rr(0,6),rr(-.15,.15))});
 // ---- the boats that wait where the reef falls away after Speedies
 const{boat,tender,cruiser,hull}=marina(),WH=[.84,.85,.83],BL=[.07,.22,.42],BB=[.50,.40,.22];
 const speed=()=>{hull(12.5,3.1,1.35,.5,WH,[.62,.63,.62]);box(-.4,.75,1.42,9.6,.22,.06,BL);box(-.4,.75,-1.42,9.6,.22,.06,BL);box(-.6,2.0,0,5.6,1.25,2.5,WH);box(-.5,2.15,0,5.66,.62,2.56,GL);box(-.8,2.72,0,6.6,.12,2.8,WH);for(const k of[-1,-.35,.35,1])box(-6.3,1.25,k,.55,1.25,.42,[.05,.05,.06])};
 const jukung=c=>()=>{hull(8.2,.95,.85,.75,c,[.45,.36,.24]);for(const a of[-1.9,1.7])box(a,1.05,0,.10,.10,5.6,BB);for(const k of[-2.7,2.7])box(-.1,.12,k,6.6,.17,.17,[.74,.70,.58]);box(-3.9,1.0,0,.5,.75,.36,[.08,.08,.09]);box(-1,1.35,0,.32,.75,.42,[.55,.12,.08]);box(-1,1.84,0,.20,.24,.20,[.24,.14,.09])};
 boat(1120,-34,-2.5,speed);boat(1156,2,-2.1,tender);boat(1204,-14,-2.7,jukung([.80,.80,.76]));boat(1236,26,-2.2,jukung([.10,.34,.46]));boat(1330,20,-2.4,cruiser);
 crowd(6,[640,860,1010],30,8,24)}
