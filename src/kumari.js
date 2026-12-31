// Kumari Point, Little Andaman, India. The waterline, the edge of the forest, the height of its trees and the skyline are where they really are (kumaridata.js).
// x runs northeast along the ride, compass 35 degrees. -200 is the corner of the reef where the wave starts, near 1000 the reef ends in a bay with white sand.
// Earthquakes lifted the reef: a gray strip of dead coral 100 to 170 m wide lies dry between the water and the forest. Nobody has built anything here.
import * as T from 'three';import {KD,KH} from './kumaridata.js';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const cub=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
const at=(g,H,x,z)=>{const n=g.nx,u=cl((x-g.x0)/g.st,1,n-2.001),v=cl((z-g.z0)/g.st,1,g.nz-2.001),i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j,r=k=>{const o=(j+k)*n+i;return cub(H[o-1],H[o],H[o+1],H[o+2],f)};return cub(r(-1),r(0),r(1),r(2),q)};
let H=null,W=null,V=null,C=null;
const open=()=>{const b=bytes(KH.h),q=k=>Float32Array.from(bytes(KD[k]),v=>(v-128)*KD.k);H=new Float32Array(KH.nx*KH.nz).fill(-3);for(let i=0,k=0;i<b.length;i++)if(b[i])H[k++]=b[i]*b[i]/65025*KH.m-3;else k+=b[++i];W=q('w');V=q('v');
 // where the water ends: from the fine map near the wave, from the heights past it, where the bay runs back out to sea
 C=[];for(let x=-1500;x<=5900;x+=10){let z;if(x>-580&&x<1620){z=KD.z0+15;while(z<900&&at(KD,W,x,z)<0)z+=2}else{z=-1440;while(z<1400&&at(KH,H,x,z)<.6)z+=10;z-=60}C.push(z)}
 // a pool on the dry reef in the satellite pictures: too small to matter, and the game would fill it with sea
 for(let j=0;j<KD.nz;j++)for(let i=0;i<KD.nx;i++){const x=KD.x0+i*KD.st,z=KD.z0+j*KD.st,e=z-C[Math.round((cl(x,-1500,5900)+1500)/10)],o=j*KD.nx+i;if(e>25&&W[o]<e*.75&&x<950)W[o]=e*.75}
 for(let k=0;k<6;k++)for(let i=1;i<C.length-1;i++){const x=-1500+i*10;if(x<=-560||x>=1600)C[i]=(C[i-1]+C[i]*2+C[i+1])/4}};
const water=(x,z)=>(H||open(),at(KD,W,x,z)),forest=(x,z)=>(H||open(),at(KD,V,x,z));
export const kumariCoast=x=>{H||open();const u=cl((x+1500)/10,0,C.length-1.001),i=Math.floor(u);return mix(C[i],C[i+1],u-i)};
const reefy=x=>1-ss(860,1010,x);
export const kumariHeight=(x,z,nz,fb)=>{H||open();const h=at(KH,H,x,z),far=h>.6?h:-3,in_=ss(-585,-520,x)*ss(1660,1590,x)*ss(1190,1120,z)*ss(KD.z0,KD.z0+30,z);
 const e=z-kumariCoast(x),out=far>-3?mix(Math.max(-3,-.3+e*.05),far,ss(40,110,e)):e>0?Math.min(1.6,-.3+e*.05):Math.max(-3,-.3+e*.1);if(in_<=0)return out;
 const w=water(x,z)+(nz(x*.05,z*.05)-.5)*6,v=forest(x,z),r=reefy(x);
 // the dead reef: a low rough ledge, higher at the back. The sand: a smooth slope
 const rock=w<0?Math.max(-3,-.3+w*.09):-.3+1.5*ss(-1,16,w)+Math.min(w,170)*.009+(nz(x*.11,z*.11)-.5)*.75*ss(2,14,w)+(nz(x*.43,z*.43)-.5)*.42*ss(2,8,w),sand=w<0?Math.max(-3,-.25+w*.06):-.25+2.7*ss(-2,40,w)+w*.012+(nz(x*.3,z*.3)-.5)*.10*ss(0,8,w);
 let y=mix(sand,rock,r);const k=ss(8,34,v);if(k>0)y=mix(y,Math.max(y,far-2+(fb(x*.05,z*.05)-.5)*7),k);
 return mix(out,y,in_)};
// a tall rain forest tree seen from the sea: a straight pale trunk with a few bare limbs. The leaves are put on top of it
const trunk=(H,sd)=>{let q=sd;const r=()=>(q=(q*16807)%2147483647)/2147483647,P=[],N=[],C=[],I=[],tube=(p,R0,R1,n,c)=>{const b=P.length/3;for(let j=0;j<p.length;j++)for(let i=0;i<=n;i++){const a=i/n*6.2832,R=mix(R0,R1,j/(p.length-1));P.push(p[j][0]+Math.cos(a)*R,p[j][1],p[j][2]+Math.sin(a)*R);N.push(Math.cos(a),.1,Math.sin(a));const s=.72+.5*r();C.push(c[0]*s,c[1]*s,c[2]*s,0)}for(let j=0;j<p.length-1;j++)for(let i=0;i<n;i++){const a=b+j*(n+1)+i;I.push(a,a+n+1,a+1,a+n+1,a+n+2,a+1)}};
 const c=[.36,.335,.285],lx=(r()-.5)*1.6,lz=(r()-.5)*1.2,p=[];for(let j=0;j<=6;j++){const f=j/6;p.push([lx*f*f,-2+(H+2)*f,lz*f*f])}tube(p,.44,.20,7,c);
 for(let k=0;k<6;k++){const f=.62+.36*k/5,a=k*2.4+r(),L=2.4+r()*2.6,x=lx*f*f,z=lz*f*f,y=-2+(H+2)*f;tube([[x,y,z],[x+Math.cos(a)*L*.55,y+L*.35,z+Math.sin(a)*L*.55],[x+Math.cos(a)*L,y+L*.95,z+Math.sin(a)*L]],.13,.05,5,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,4));g.setIndex(I);return g};
export function kumari(K){const{terrain,inst,put,leafy,palm,plm,rockM,rockG,box,rr,rnd,nz,wl,marina,GL}=K;
 const fan=(g,mask,nx=640,ny=150)=>{const pos=[],col=[],uv=[],ix=[];for(let j=0;j<=ny;j++){const f=j/ny,q=-22+170*f*(1-.5*(1-f))+Math.pow(f,3.4)*4700;for(let i=0;i<=nx;i++){const t=i/nx,x=-420+2350*Math.pow(t,1.1)+Math.pow(cl(t-.78)/.22,2.2)*3300,z=kumariCoast(x)+q;pos.push(x,g(x,z),z);uv.push(x,z);col.push(...mask(x,z))}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if(Math.max(pos[a*3+1],pos[b*3+1],pos[a*3+4],pos[b*3+4])<-1.4)continue;ix.push(a,b,a+1,b,b+1,a+1)}return{pos,col,uv,ix}};
 const inside=(x,z)=>x>-560&&x<1610&&z<1140&&z>KD.z0+20;
 terrain({sand:[[.80,.77,.68],[.93,.91,.84],[.55,.51,.43]],grass:[[.060,.058,.054],[.185,.180,.166]],hill:[[.010,.026,.008],[.030,.052,.016]],earth:[.16,.12,.07],bush:[.06,1.3,5.4,9.0,1e5],leaf:[[.014,.036,.010],[.044,.078,.020]],fan,
  mask:(x,z)=>{const v=inside(x,z)?ss(-2,7,forest(x,z)+(nz(x*.12,z*.12)-.5)*10):ss(45,75,z-kumariCoast(x)),r=inside(x,z)?reefy(x)*ss(.5,5,water(x,z)):x<0?1:0;return[Math.max(v,r),v,0]}});
 const pick=(o,s,a,b,x0,x1,tries=60)=>{let x,z,k=0,v;do{x=rr(x0,x1);z=kumariCoast(x)+rr(0,b+190);v=forest(x,z)}while((v<a||v>b||!inside(x,z))&&++k<tries);put(o,x,k<tries?z:5000,s);o.rotation.y=rr(0,6);return k<tries};
 const g1=[.012,.028,.009],g2=[.020,.041,.012],g3=[.032,.050,.016],g4=[.045,.050,.022];
 // ---- the tall trees at the edge of the forest: pale trunks 14 to 24 m, each with its crown, the highest standing clear of the rest
 const TR=[],o={position:new T.Vector3(),rotation:new T.Euler(),scale:new T.Vector3()};
 for(let i=0;i<290;i++){const h=i<16?rr(23,28):rr(14,21);if(!pick(o,1,2,i<16?60:20,-520,1590))continue;TR.push([o.position.x,Math.min(o.position.y,5),o.position.z,h])}
 for(let v=0;v<3;v++){const L=TR.filter((_,i)=>i%3===v);inst(trunk(18,31+v*17),plm,L.length,(i,q)=>{const[x,y,z,h]=L[i];q.position.set(x,y,z);q.rotation.y=i*2.4;q.scale.set(h/21,h/18,h/21)})}
 // clumps of leaves for each crown: round, uneven, some hanging far down the trunk
 [g1,g2,g3,g2,g1,g2].forEach((c,v)=>inst(leafy(18,1.3,c),plm,TR.length,(i,q)=>{const[x,y,z,h]=TR[i],s=h*rr(.17,.27),a=i*1.7+v*1.9,d=v?h*rr(.10,.24):0,f=v<1?.93:v<4?rr(.66,.90):rr(.40,.68);q.position.set(x+Math.cos(a)*d,y+h*f-s*.5,z+Math.abs(Math.sin(a))*d);q.rotation.set(0,rr(0,6),0);q.scale.set(s,s*rr(.95,1.35),s)}));
 // ---- the wall of forest behind them, and the bushes that close it at the bottom
 for(const[c,n]of[[g1,330],[g2,330],[g3,170],[g4,60]]){
  inst(leafy(18,1.3,c),plm,n,(i,q)=>{const s=rr(6.4,9.8);pick(q,s,9,38,-540,1600);q.position.y=Math.min(q.position.y,8)+s*rr(-.25,.45);q.scale.y=s*rr(1.0,1.45)});
  inst(leafy(18,1.3,c),plm,n,(i,q)=>{const s=rr(4.6,7.6);pick(q,s,40,190,-540,1600);q.position.y-=s*rr(.8,1.3);q.scale.y=s*rr(.8,1.15)});
  inst(leafy(9,.5,c),plm,n,(i,q)=>{const s=rr(1.6,4.4);pick(q,s,-3,9,-540,1600);q.position.y-=s*.2;q.scale.y=s*rr(.8,1.4)})}
 // low scrub that has started to grow on the back of the dead reef
 inst(leafy(9,.5,[.040,.060,.022]),plm,230,(i,q)=>{const s=rr(.5,1.7);pick(q,s,-62,-4,-540,860);q.position.y-=s*.15;q.scale.y=s*rr(.6,1)});
 inst(palm(),plm,14,(i,q)=>{pick(q,rr(.9,1.25),-4,7,930,1590);q.position.y=Math.min(q.position.y,3.5)});
 // ---- broken coral and boulders all over the lifted reef
 const m1=rockM('.055,.052,.048','.21,.20,.185',.8),m2=rockM('.13,.127,.118','.40,.39,.36',.7);
 for(let v=0;v<4;v++)inst(rockG(3+v*4,.36),v%2?m2:m1,820,(i,q)=>{const x=rr(-540,930),far=i%3,z=wl(x)+(far?4+Math.pow(rr(0,1),1.7)*100:rr(-6,10)),big=i%23===0,s=big?rr(1.2,2.2):rr(.25,1.05);put(q,x,z,s);q.position.y+=s*.05;q.rotation.set(rr(-.3,.3),rr(0,6),rr(-.3,.3));q.scale.y=s*rr(.45,.9)});
 // ---- the boats in the bay past the end of the reef: wooden dungis, and the motor yacht and sailing boat people come on
 const{boat,tender,cruiser,hull,sail}=marina(),WD=[.34,.20,.11];
 const dungi=c=>()=>{hull(9.6,2.1,1.05,.85,c,[.42,.30,.19]);box(-.6,1.05,0,.22,.08,2.1,WD);box(1.2,1.12,0,.22,.08,1.9,WD);box(-2.6,1.05,0,.22,.08,1.9,WD);box(-2.2,.95,0,1.3,.6,.9,[.22,.22,.21]);box(-4.4,1.5,0,.09,.9,.09,WD)};
 boat(1090,-150,-2.6,cruiser);boat(1165,-120,-2.2,dungi([.12,.34,.44]));boat(1190,-96,-2.5,dungi([.55,.17,.10]));boat(1050,-85,-2.3,tender);
}
