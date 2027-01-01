// Riyue Bay, Wanning, Hainan, China. The waterline, the plants, the hills and the roofs are where they really are (riyuedata.js, see CREDITS).
// x runs along the ride, a left, compass 288: from the wooded headland (its tip is at x -570) into the bay. z runs in to the land, compass 18.
// The wave breaks on a shelf of boulders that goes straight on from the headland, x -220 to 60, with a shallow lagoon and the sand behind it.
import * as T from 'three';import {RIYUED as ND,RIYUEH as NH,RIYUER as NR} from './riyuedata.js';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const cub=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
const at=(g,H,x,z)=>{const n=g.nx,u=cl((x-g.x0)/g.st,1,n-2.001),v=cl((z-g.z0)/g.st,1,g.nz-2.001),i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j,r=k=>{const o=(j+k)*n+i;return cub(H[o-1],H[o],H[o+1],H[o+2],f)};return cub(r(-1),r(0),r(1),r(2),q)};
let H=null,W=null,V=null,C=null,B=null;
const X1=ND.x0+(ND.nx-1)*ND.st,Z1=ND.z0+(ND.nz-1)*ND.st;
const open=()=>{const b=bytes(NH.h),q=k=>Float32Array.from(bytes(ND[k]),v=>(v-128)*ND.k);H=new Float32Array(NH.nx*NH.nz).fill(-3);for(let i=0,k=0;i<b.length;i++)if(b[i])H[k++]=b[i]*b[i]/65025*NH.m-3;else k+=b[++i];W=q('w');V=q('v');
 C=[];for(let x=ND.x0;x<=X1;x+=10){let z=ND.z0+8;while(z<Z1&&at(ND,W,x,z)<0)z+=2;C.push(z)}
 B=[];for(let z=0;z<=Z1;z+=10){let x=ND.x0+8;while(x<-400&&at(ND,W,x,z)<0)x+=2;B.push(x)}};
const go=()=>H||open(),water=(x,z)=>(go(),at(ND,W,x,z)),plants=(x,z)=>(go(),at(ND,V,x,z));// meters in from the waterline, and in from where the plants start
const line=(A,u)=>{u=cl(u,0,A.length-1.001);const i=Math.floor(u);return mix(A[i],A[i+1],u-i)};
export const riyueCoast=x=>(go(),line(C,(x-ND.x0)/10));
export const riyueBack=z=>(go(),z<0?B[0]:z>Z1?B[B.length-1]-(z-Z1)*.4:line(B,z/10)); // the beach on the other side of the headland
// where the bottom comes up: the rocks along the headland, then the shelf, then round the lagoon to the sand of the bay
const EDGE=[-575,-6,-450,-12,-360,-6,-280,-8,-200,-16,-90,-10,20,-14,70,4,110,40,150,68];
export const riyueLine=x=>{if(x<EDGE[0])return EDGE[1];if(x>=150)return Math.min(68,riyueCoast(x)-4);let i=2;while(i<EDGE.length-2&&EDGE[i]<x)i+=2;return mix(EDGE[i-1],EDGE[i+1],(x-EDGE[i-2])/(EDGE[i]-EDGE[i-2]))};
const ISLE=[1043,-2317,415];
const roof=(x,z)=>{let d=99;for(let i=0;i<NR.length;i+=5){const a=NR[i]-x,b=NR[i+1]-z;d=Math.min(d,Math.hypot(a,b)-NR[i+2]*.55)}return d};
export const riyueHeight=(x,z,nz,fb)=>{go();const e=Math.hypot(x-ISLE[0],z-ISLE[1]);if(e<ISLE[2]+90)return mix(4,-3,ss(ISLE[2]-20,ISLE[2]+70,e));
 const h=at(NH,H,x,z),far=h>.6?Math.max(1.4,h-4):-3,in_=ss(ND.x0+6,ND.x0+90,x)*ss(X1-8,X1-90,x)*ss(Z1-8,Z1-80,z)*ss(ND.z0+6,ND.z0+70,z);if(in_<=0)return far;
 const w=water(x,z)+(nz(x*.06,z*.06)-.5)*5,k=ss(-2,18,w),sand=w<0?Math.max(-3,-.15+w*.11):-.15+2.3*ss(-1,20,w)+Math.min(1.8,w*.016);
 let y=sand+cl(h-4-sand,0,Math.max(0,plants(x,z)-1)*.95);y+=(nz(x*.31,z*.31)-.5)*.12*k+(fb(x*.03,z*.03)-.5)*2.2*ss(20,70,w);return mix(far,y,in_)};
export function riyue(K){const{terrain,inst,put,leafy,palm,plm,rockM,rockG,box,add,rnd,rr,ground,nz,mm,cap,sph,cone,cols,block,bld,br,of,crowd,shade,quiver,marina}=K;
 // even steps where you see the shore, wide ones round it. Points no triangle uses are left out
 const axis=(a,b,st,lo,hi,g)=>{const A=[];for(let x=a,s=st;x>lo;){s*=g;x-=s;A.unshift(x)}for(let x=a;x<b;x+=st)A.push(x);for(let x=b,s=st;x<hi;){A.push(x);s*=g;x+=s}return A};
 const fan=(g,mask)=>{const xs=axis(-690,640,7,-2900,3100,1.11),zs=axis(-420,330,6.5,-3500,2900,1.11),n=xs.length,Y=[],pos=[],col=[],uv=[],ix=[],id=new Int32Array(n*zs.length).fill(-1);for(const z of zs)for(const x of xs)Y.push(g(x,z));
  const p=k=>{if(id[k]<0){id[k]=pos.length/3;const x=xs[k%n],z=zs[Math.floor(k/n)];pos.push(x,Y[k],z);uv.push(x,z);col.push(...mask(x,z))}return id[k]};
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+n;if(Math.max(Y[a],Y[b],Y[a+1],Y[b+1])<-1.2)continue;ix.push(p(a),p(b),p(a+1),p(b),p(b+1),p(a+1))}return{pos,col,uv,ix}};
 const inbox=(x,z)=>x>ND.x0+40&&x<X1-40&&z<Z1-40&&z>ND.z0+30,head=(x,z)=>ss(40,-60,x-Math.max(0,z)*.25);
 terrain({sand:[[.66,.54,.37],[.79,.68,.50],[.38,.30,.20]],grass:[[.050,.076,.022],[.100,.120,.042]],hill:[[.016,.040,.011],[.046,.082,.022]],earth:[.24,.17,.10],bush:[.6,1.2,5.6,7.8,1e5],leaf:[[.015,.038,.010],[.050,.088,.022]],rock:[[.19,.16,.12],[.33,.28,.21],[.11,.095,.075]],st:[.74,.52],fan,
  mask:(x,z)=>{const s=Math.hypot(x-ISLE[0],z-ISLE[1]);if(s<ISLE[2]+90)return[ss(ISLE[2]-20,ISLE[2]-70,s)*.8,0,0];if(!inbox(x,z))return[1,1,0];const v=Math.max(ss(-3,7,plants(x,z)+(nz(x*.13,z*.13)-.5)*8),ss(70,110,water(x,z)+(nz(x*.05,z*.05)-.5)*30));return[v,v*mix(.15,1,ss(0,7,roof(x,z))),1-ss(2,16,plants(x,z))]}});
 // ---- the woods on the headland: broad crowns right down to the rocks, thinner and lower behind the bay
 const pick=(o,s,a,b,x0,x1,zm)=>{let x,z,k=0,v;do{x=rr(x0,x1);z=riyueCoast(x)+rr(2,zm);v=plants(x,z)}while((v<a||v>b||z>Z1-20||roof(x,z)<3)&&++k<60);put(o,x,k<60?z:5000,s);o.rotation.y=rr(0,6);return k<60};
 for(const[c,n]of[[[.026,.055,.014],420],[[.040,.072,.020],420],[[.060,.090,.028],220]]){
  inst(leafy(18,1.3,c),plm,n,(i,o)=>{const e=i%5<4,s=e?rr(4,7.5):rr(4.5,8);pick(o,s,e?2:30,e?46:150,e?-640:-600,e?20:560,e?95:260);o.position.y-=s*.28;o.scale.y=s*rr(.8,1.15)});
  inst(leafy(9,.5,c),plm,n,(i,o)=>{const s=rr(1.4,3.2),e=i%4<3;pick(o,s,-3,8,e?-640:60,e?40:600,e?46:110);o.position.y-=s*.18;o.scale.y=s*rr(.8,1.3)})}
 for(const[c,n]of[[[.034,.062,.017],170],[[.052,.080,.024],150]])inst(leafy(18,1.3,c),plm,n,(i,o)=>{const s=rr(3.4,6.4);pick(o,s,1,60,60,680,230);o.position.y-=s*.28;o.scale.y=s*rr(.8,1.2)});
 inst(palm(),plm,340,(i,o)=>{pick(o,.85+.6*Math.pow(rnd(),1.2),i%4?-4:4,i%4?14:70,i%5?120:20,640,i%4?120:200)});
 inst(palm(),plm,110,(i,o)=>{let x,z,k=0;do{x=rr(470,900);z=riyueCoast(x)+rr(34,110)}while(roof(x,z)<2&&++k<30);put(o,x,k<30?z:5000,rr(.75,1.35));o.rotation.y=rr(0,6)});
 // ---- granite: big round boulders at the foot of the headland, and the shelf the wave breaks on, some of it dry between two waves
 const rm=rockM('.13,.115,.095','.36,.31,.245',1.1);
 for(let v=0;v<3;v++){inst(rockG(3+v*4,.78,v?3:6),rm,v?620:170,(i,o)=>{let x,z,k=0;do{x=rr(-640,-60);z=riyueCoast(x)+(i%3?rr(-7,7):rr(-12,20))}while((x>-215&&rnd()<ss(-215,-60,x))&&++k<12);const s=v?rr(.6,1.8):rr(1.7,3.9);put(o,x,z,s);o.position.y=Math.max(-.6,ground(x,z))+s*rr(-.25,.25);o.rotation.set(rr(-.4,.4),rr(0,6),rr(-.4,.4))});
  inst(rockG(2+v*3,.5,v?3:6),rm,v?200:60,(i,o)=>{const x=rr(-235,85),z=riyueLine(x)+rr(8,34),s=v?rr(.6,1.5):rr(1.4,2.7);put(o,x,z,s);o.position.y=-s*.42+rr(-.35,.28);o.rotation.set(rr(-.3,.3),rr(0,6),rr(-.3,.3))})}
 // ---- the town, a roof where the map has one. How many floors each has isn't on the map: the wide ones get more
 const CR=[[.60,.57,.51],[.56,.50,.41],[.63,.60,.56],[.49,.45,.39]];
 for(let i=0;i<NR.length;i+=5){const[x,z,w,d,a]=NR.slice(i,i+5),A=w*d,q=a*Math.PI/180;if(w<7)continue;if(A<340&&x<520){bld(i%2?'fare':'bung',x,z,{ry:br(-.3,.3),s:cl(w/11,.8,1.35),w:of([[.95,.93,.88],[.80,.72,.60]]),rf:of([[.72,.32,.20],[.55,.50,.45]])});continue}
  block(x,z,w,Math.max(8,Math.min(d,26)),A>4000?5:A>900?6:A>330?4:3,of(CR),q)}
 // ---- the round island off the town and its white towers, two and a half kilometers down the bay. Their height is a guess from pictures
 {const T_=(x,z,w,d,h,c,ry)=>{const y=4;box(x,y+h/2,z,w,h,d,c,ry);for(let f=5;f<h-3;f+=6.2){box(x,y+f,z,w+.5,2.1,d*.82,[.17,.22,.27],ry);box(x,y+f,z,w*.86,2.1,d+.5,[.17,.22,.27],ry)}for(const s of[-.27,.27])box(x+Math.cos(ry)*w*s,y+h/2,z-Math.sin(ry)*w*s,w*.09,h+1,d+1.4,c,ry);box(x,y+h+2,z,w*.4,4,d*.5,c.map(v=>v*.9),ry)};
  const N=[[-1.95,330,92],[-1.7,250,86],[-1.45,335,95],[-1.2,260,78],[-.95,340,90],[-.7,265,84],[-.45,345,70],[-.15,300,80],[.2,320,62],[-1.3,120,48],[-.6,110,52]];
  for(const[a,r,h]of N){const x=ISLE[0]-Math.sin(a+.9)*r,z=ISLE[1]+Math.cos(a+.9)*r;T_(x,z,46,19,h,of([[.80,.81,.82],[.74,.75,.77],[.84,.84,.83]]),-(a+.9))}
  for(let i=0;i<14;i++){const a=i/14*6.28,r=180+60*(i%2);box(ISLE[0]+Math.cos(a)*r,11,ISLE[1]+Math.sin(a)*r,60,14,22,[.76,.75,.72],a)}
  for(let i=0;i<11;i++){const x=mix(1250,1470,i/10),z=mix(-1955,-1640,i/10);box(x,7,z,14,1.6,42,[.66,.65,.62],Math.atan2(220,315))}}
 // ---- the beach in the bay: a few people, umbrellas, boards standing in the sand
 crowd(20,[180,260,340,430,500],36,5,26);shade(9,170,520);quiver(12,250,420);
 const{boat,hull}=marina();/* from 51.0 on the game has modelled boats and no hull() */const small=(c,s)=>!hull?'skiff':()=>{hull(6.5,1.7,.8,.9,c,[.42,.40,.36]);box(-1.8,1.0,0,.7,.7,.5,[.08,.08,.09]);box(.1,1.15,0,1.1,.7,.9,s)};
 boat(700,-520,.6,small([.82,.83,.82],[.75,.76,.76]));boat(860,-760,1.2,small([.10,.26,.44],[.80,.80,.78]))}
