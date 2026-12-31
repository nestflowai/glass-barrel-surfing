// Cloud 9, Siargao, Philippines. The waterline, the plants, the roofs, the boardwalk and the tower's place are where they really are (ninedata.js, see CREDITS).
// x runs along the ride, a right, compass 312. z runs in over the reef to the land, compass 222. The reef's edge is z 0, the peak is at -200, the reef ends at 200.
import * as T from 'three';import {NINED as ND,NINEH as NH,NINER as NR} from './ninedata.js';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const cub=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
const at=(g,H,x,z)=>{const n=g.nx,u=cl((x-g.x0)/g.st,1,n-2.001),v=cl((z-g.z0)/g.st,1,g.nz-2.001),i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j,r=k=>{const o=(j+k)*n+i;return cub(H[o-1],H[o],H[o+1],H[o+2],f)};return cub(r(-1),r(0),r(1),r(2),q)};
let H=null,W=null,V=null,C=null;
const open=()=>{const b=bytes(NH.h),q=k=>Float32Array.from(bytes(ND[k]),v=>(v-128)*ND.k);H=new Float32Array(NH.nx*NH.nz).fill(-3);for(let i=0,k=0;i<b.length;i++)if(b[i])H[k++]=b[i]*b[i]/65025*NH.m-3;else k+=b[++i];W=q('w');V=q('v');
 C=[];for(let x=ND.x0;x<=540;x+=10){let z=90;while(z<740&&(at(ND,W,x,z)<0||Math.abs(x-29)<24&&z<200))z+=2;C.push(z)}};
const water=(x,z)=>(H||open(),at(ND,W,x,z)),plants=(x,z)=>(H||open(),at(ND,V,x,z));// meters in from the waterline, and in from where the plants start
export const nineCoast=x=>{H||open();const u=cl((x-ND.x0)/10,0,C.length-1.001),i=Math.floor(u);return mix(C[i],C[i+1],u-i)};
const roof=(x,z)=>{let d=99;for(let i=0;i<NR.length;i+=5){const a=NR[i]-x,b=NR[i+1]-z;d=Math.min(d,Math.hypot(a,b)-NR[i+2]*.5)}return d};
export const nineHeight=(x,z,nz,fb)=>{H||open();if(Math.hypot(x-29,z-179)<34)return-.5;const h=at(NH,H,x,z),far=h>.6?Math.max(1.2,h-3):-3,in_=ss(ND.x0+4,ND.x0+90,x)*ss(558,470,x)*ss(752,660,z);if(z<20)return-3;if(in_<=0)return far;
 const w=water(x,z)+(nz(x*.06,z*.06)-.5)*4;let y=w<0?Math.max(-3,-.15+w*.12):-.15+2.1*ss(-1,13,w)+Math.min(1.6,w*.012);y+=(nz(x*.35,z*.35)-.5)*.13*ss(0,8,w)+(fb(x*.03,z*.03)-.5)*1.4*ss(20,60,w);
 return mix(far,y,in_)};
// the boardwalk from the sand out to the tower, and the tower's place
const WALK=[[-61,308],[-62,282],[-35,226],[-33.3,220],[-34.5,215.5],[-40.5,207],[-75.5,148],[-79,140],[-82,131]],TW={x:-82,z:120.6,l:19.2,w:8.6};
export function cloud9(K){const{terrain,inst,put,leafy,palm,plm,rockM,rockG,box,add,rnd,rr,ground,nz,mm,cap,sph,marina,bld,br,of,GL,crowd}=K;
 // even steps where you see the shore, wide ones behind it
 const fan=(g,mask,nx=520,ny=190)=>{const pos=[],col=[],uv=[],ix=[];for(let j=0;j<=ny;j++){const f=j/ny,z=70+430*f+Math.pow(f,5)*3100;for(let i=0;i<=nx;i++){const t=i/nx,x=-730+1300*t-Math.pow(cl(.10-t)/.10,2)*2200*f+Math.pow(cl(t-.86)/.14,2.2)*3500*ss(.25,.8,f);pos.push(x,g(x,z),z);uv.push(x,z);col.push(...mask(x,z))}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if(Math.max(pos[a*3+1],pos[b*3+1],pos[a*3+4],pos[b*3+4])<-1.2)continue;ix.push(a,b,a+1,b,b+1,a+1)}return{pos,col,uv,ix}};
 const inbox=(x,z)=>x>ND.x0+40&&x<520&&z<710;
 terrain({sand:[[.70,.60,.43],[.83,.74,.56],[.42,.35,.23]],grass:[[.070,.090,.030],[.130,.135,.052]],hill:[[.016,.038,.010],[.050,.085,.024]],earth:[.26,.19,.11],bush:[.35,1.2,5.2,7.4,1e5],leaf:[[.016,.038,.010],[.055,.090,.024]],fan,
  mask:(x,z)=>{const v=inbox(x,z)?Math.max(ss(-1,6,plants(x,z)+(nz(x*.13,z*.13)-.5)*8),ss(20,34,water(x,z)+(nz(x*.09,z*.09)-.5)*14)):1,c=inbox(x,z)?ss(0,7,roof(x,z)):1;return[v,v*mix(.05,1,c)*(inbox(x,z)?ss(8,40,water(x,z)):1),0]}});
 // ---- plants: coconut palms right to the sand, thick green under them
 const pick=(o,s,a,b,x0,x1,zm=560)=>{let x,z,k=0,v;do{x=rr(x0,x1);z=nineCoast(x)+rr(1,Math.min(zm,b*1.3+30));v=Math.max(plants(x,z),water(x,z)-24)}while((v<a||v>b||z>705||roof(x,z)<2.2||Math.hypot(x+62,z-295)<7)&&++k<50);put(o,x,k<50?z:5000,s);o.rotation.y=rr(0,6);return k<50};
 inst(palm(),plm,560,(i,o)=>{pick(o,.78+.75*Math.pow(rnd(),1.3),i<300?-4:8,i<300?18:170,-690,530)});
 inst(leafy(18,1.3,[.034,.060,.018]),plm,300,(i,o)=>{const s=rr(4.6,8.2);pick(o,s,6,i<190?26:150,-690,530);o.position.y-=s*.3;o.scale.y=s*rr(.8,1.15)});
 for(const[c,n]of[[[.030,.060,.015],420],[[.046,.078,.021],380],[[.068,.094,.029],170]]){
  inst(leafy(12,1.1,c),plm,n,(i,o)=>{const s=rr(2.8,5.2);pick(o,s,5,170,-690,530);o.position.y-=s*.25;o.scale.y=s*rr(.8,1.2)});
  inst(leafy(9,.5,c),plm,n,(i,o)=>{const s=rr(1.2,2.8);pick(o,s,-3,14,-690,530);o.position.y-=s*.16;o.scale.y=s*rr(.8,1.3)})}
 // ---- houses, each where the map has a roof: thatch and low roofs between the palms
 let nh=0;for(let i=0;i<NR.length;i+=5){const[x,z,w,d]=NR.slice(i,i+4),v=water(x,z);if(v>150||v<4||nh>90||w<4)continue;nh++;
  bld(w>13?'bar':w>7?(i%2?'fare':'bung'):'bung',x,z,{ry:br(-.35,.35)+(NR[i+4]>45&&NR[i+4]<135?0:.4),s:Math.min(1.35,Math.max(.7,w/9)),w:of([[.78,.66,.50],[.95,.90,.80],[.62,.50,.38]]),rf:of([[.62,.54,.42],[.78,.66,.50],[.50,.45,.40]])})}
 crowd(9,[-130,-60,10,110],26,3,12);
 // ---- the reef that stands dry at the tower's feet and along the edge, and the little rock with bushes on it
 const rm=rockM('.075,.062,.045','.235,.195,.135',.5);for(let v=0;v<3;v++)inst(rockG(2+v*3,.24),rm,v?300:110,(i,o)=>{let x,z,k=0;do{const e=i%5;x=e<3?rr(-128,-30):rr(-560,170);z=e<3?rr(112,212):rr(60,210)}while((nz(x*.045+3,z*.06)<(i%5<3?.50:.63)||water(x,z)>-4)&&k++<25);const s=v?rr(.35,1.2):rr(1.1,2.8);put(o,x,z,s);o.position.y=rr(-.16,.10);o.rotation.set(rr(-.2,.2),rr(0,6),rr(-.2,.2))});
 inst(rockG(9,.55),rm,14,(i,o)=>{const a=i*.41,r=i?rr(3,8):0,s=i?rr(1.4,3):4.4;put(o,29+Math.cos(a*2.4)*r,179+Math.sin(a*2.4)*r*.8,s);o.position.y=.2;o.rotation.y=rr(0,6)});
 for(const c of[[.036,.066,.018],[.055,.084,.026]])inst(leafy(12,1,c),plm,18,(i,o)=>{const a=rr(0,6.28),r=rr(0,7),s=rr(1.8,3.6);put(o,29+Math.cos(a)*r,179+Math.sin(a)*r*.8,s);o.position.y=1.3-r*.08;o.scale.y=s*rr(.9,1.4)});
 // ---- wood: a beam from one point to another
 const wd=[[.34,.255,.175],[.40,.315,.225],[.28,.205,.14],[.44,.37,.285]],gray=[[.42,.385,.335],[.50,.46,.40],[.36,.32,.275]],pale=[[.56,.51,.41],[.62,.57,.47]];
 const beam=(a,b,w,h,c)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],q=Math.hypot(dx,dz);box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,Math.hypot(q,dy),c,Math.atan2(dx,dz),-Math.atan2(dy,q))};
 const DY=2.35;
 // a railing between two posts: top rail, foot rail, one big X
 const rail=(a,b,y,P,h=1.05)=>{const c=()=>of(P);beam([a[0],y+h,a[1]],[b[0],y+h,b[1]],.13,.07,c());beam([a[0],y+.16,a[1]],[b[0],y+.16,b[1]],.05,.08,c());beam([a[0],y+.18,a[1]],[b[0],y+h-.05,b[1]],.045,.085,c());beam([a[0],y+h-.05,a[1]],[b[0],y+.18,b[1]],.045,.085,c());box(a[0],y+h/2,a[1],.10,h,.10,c())};
 // people. crowd() stands them on the ground, these stand on the wood
 const SK=[[.48,.29,.19],[.62,.42,.30],[.30,.18,.11],[.24,.14,.085]],CL=[[.75,.10,.08],[.80,.76,.70],[.05,.05,.06],[.85,.55,.08],[.06,.42,.40],[.80,.80,.80],[.10,.18,.36],[.62,.42,.30]];
 const man=(x,y,z,a)=>{const s=br(.90,1.04),k=of(SK),c=of(CL),d=of(CL),C=Math.cos(a),S=Math.sin(a),p=(u,h,v,w,t,e,q=0)=>mm(x+(u*C+v*S)*s,y+h*s,z+(v*C-u*S)*s,w*s,t*s,e*s,q);
  for(const e of[-1,1]){add(cap,p(e*.09,.42,0,.07,.25,.075),k);add(cap,p(e*.215,1.12,0,.042,.18,.048,e*.12),k)}add(cap,p(0,.86,0,.15,.13,.115),d);add(cap,p(0,1.19,0,.165,.16,.11),c);add(sph,p(0,1.63,0,.095,.125,.108),k);add(sph,p(0,1.69,.02,.105,.095,.112),[.045,.032,.024])};
 // ---- the boardwalk, with a crook in it
 {let run=0;for(let i=0;i<WALK.length-1;i++){const a=WALK[i],b=WALK[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/L,tz=(b[1]-a[1])/L,n=Math.max(1,Math.round(L/1.75)),P=(k,s)=>[a[0]+tx*L*k/n-tz*s,a[1]+tz*L*k/n+tx*s];
   for(let k=0;k<n;k++){const p=P(k,0),q=P(k+1,0);for(let m=0;m<4;m++){const u=(m+.5)/4;box(mix(p[0],q[0],u),DY-.05,mix(p[1],q[1],u),2.5,.07,L/n/4*.90,of(gray),Math.atan2(tx,tz))}
    for(const s of[-1.2,1.2]){rail(P(k,s),P(k+1,s),DY,gray);beam([P(k,s*.8)[0],DY-.22,P(k,s*.8)[1]],[P(k+1,s*.8)[0],DY-.22,P(k+1,s*.8)[1]],.12,.24,of(wd))}
    if(k%2===0)for(const s of[-1.05,1.05]){const c=P(k,s),y=Math.max(-1.8,ground(c[0],c[1])-.6);box(c[0],(y+DY-.2)/2,c[1],.24,DY-.2-y,.24,of(pale))}}
   run+=L}
  for(let i=0;i<15;i++){const j=i%3?6-(i%2)*4:5,a=WALK[j>6?6:j],b=WALK[(j>6?6:j)+1],u=br(.05,.95),s=br(-.85,.85),L=Math.hypot(b[0]-a[0],b[1]-a[1]);man(mix(a[0],b[0],u)-(b[1]-a[1])/L*s,DY,mix(a[1],b[1],u)+(b[0]-a[0])/L*s,br(0,6.28))}}
 // ---- the tower: three open floors on pale posts, a rail with crosses round every floor, stairs between them, a flat dark roof
 {const an=Math.atan2(-10,18),C=Math.cos(an),S=Math.sin(an),A=(u,v)=>[TW.x+u*C+v*S,TW.z-u*S+v*C],hw=TW.w/2,hl=TW.l/2,NB=8,NW=3,F=[DY+.25,DY+3.05,DY+5.85],top=DY+8.5,B=(u,y,v,w,h,d,c,rx=0)=>{const p=A(u,v);box(p[0],y,p[1],w,h,d,c,an,rx)},bm=(u,y,v,u2,y2,v2,w,h,c)=>{const p=A(u,v),q=A(u2,v2);beam([p[0],y,p[1]],[q[0],y2,q[1]],w,h,c)};
  const us=k=>-hw+TW.w*k/NW,vs=k=>-hl+TW.l*k/NB,dk=[[.215,.130,.080],[.255,.160,.100],[.185,.110,.068]];
  for(let i=0;i<=NB;i++)for(let j=0;j<=NW;j++){const u=us(j),v=vs(i),out=j===0||j===NW||i===0||i===NB;B(u,.55,v,.34,3.7,.34,of(pale));if(out||i%2===0)B(u,(F[0]+top)/2,v,.19,top-F[0],.19,of(dk))}
  F.forEach((y,f)=>{B(0,y-.06,0,TW.w+.5,.10,TW.l+.5,f?[.20,.125,.08]:[.37,.31,.24]);for(let j=0;j<=NW;j++)B(us(j),y-.24,0,.14,.26,TW.l+.3,of(f?dk:pale));for(let i=0;i<=NB;i++)B(0,y-.20,vs(i),TW.w+.3,.20,.14,of(f?dk:pale));
   for(let i=0;i<NB;i++)for(const s of[0,NW]){if(f===0&&s===NW&&i>NB-3)continue;rail(A(us(s),vs(i)),A(us(s),vs(i+1)),y,dk)}for(let j=0;j<NW;j++)for(const e of[0,NB]){if(f===0&&e===NB&&j===1)continue;rail(A(us(j),vs(e)),A(us(j+1),vs(e)),y,dk)}
   // knee braces under the floor above, and a narrow roof over each floor on the side of the surf
   const y2=f<2?F[f+1]-.3:top;for(let i=0;i<=NB;i+=1)for(const s of[0,NW]){const m=i<NB?1:-1;bm(us(s),y2-.75,vs(i),us(s),y2,vs(i)+m*.75,.08,.10,of(dk))}
   if(f<2){const p=2.65;for(let k=0;k<12;k++)B(-1.2+(f?2.6:0),y+p/12*(k+.5),-1.8+k*.32,1.15,.06,.30,of(dk));for(const s of[-.6,.6])bm(-1.2+(f?2.6:0)+s,y+.0,-2.0,-1.2+(f?2.6:0)+s,y+p,2.0,.07,.24,of(dk))}});
  // the roof: low, four sided, dark, wide over the edge
  {const e=1.35,rw=hw+e,rl=hl+e,p=(u,y,v)=>{const q=A(u,v);return[q[0],y,q[1]]},G=(a,b,c,d,col)=>{const g=new T.BufferGeometry(),n=new T.Vector3().crossVectors(new T.Vector3(...b).sub(new T.Vector3(...a)),new T.Vector3(...(c)).sub(new T.Vector3(...a))).normalize();if(n.y<0)n.multiplyScalar(-1);const V=d?[a,b,c,a,c,d]:[a,b,c];g.setAttribute('position',new T.Float32BufferAttribute(V.flat(),3));g.setAttribute('normal',new T.Float32BufferAttribute(V.flatMap(()=>[n.x,n.y,n.z]),3));add(g,new T.Matrix4(),col)};
   const c=[p(-rw,top+.12,-rl),p(rw,top+.12,-rl),p(rw,top+.12,rl),p(-rw,top+.12,rl)],r0=p(0,top+1.5,-rl+rw),r1=p(0,top+1.5,rl-rw),t1=[.085,.072,.062],t2=[.105,.090,.078];G(c[0],r0,c[1],null,t1);G(c[2],r1,c[3],null,t1);G(c[1],r0,r1,c[2],t2);G(c[3],r1,r0,c[0],t2);B(0,top+.06,0,rw*2,.10,rl*2,[.13,.085,.058]);for(const s of[-rw,rw])B(s,top+.10,0,.08,.26,rl*2,[.16,.10,.065]);for(const s of[-rl,rl])B(0,top+.10,s,rw*2,.26,.08,[.16,.10,.065])}
  for(let i=0;i<17;i++){const f=i%3,s=i%4?-1:1,p=A(s*(hw-.5),br(-hl+1,hl-1));man(p[0],F[f],p[1],br(-.6,.6)+(s<0?-1.6:1.6))}
  // the few steps up from the boardwalk
  {const p=WALK[WALK.length-1],q=A(0,hl);beam([p[0],DY,p[1]],[q[0],F[0],q[1]],2.4,.10,gray[0])}}
 // ---- boats in the deep water where the reef ends: the long outriggers of the island, with a roof of cloth
 const{boat,hull}=marina(),BB=[.62,.52,.32];
 /* from 51.0 on the game has modelled boats and no hull(): use those */const bangka=(c,s,r)=>!hull?'jukung':()=>{hull(11.5,1.25,.95,.95,c,[.46,.34,.22]);for(const e of[-.66,.66])box(-.2,.52,e,8.6,.13,.04,s);for(const x of[-2.7,0,2.7]){box(x,1.12,0,.11,.11,7.4,BB)}for(const e of[-3.6,3.6]){box(-.1,.16,e,8.8,.17,.17,BB);box(-.1,.36,e,8.6,.09,.09,BB)}for(const x of[-2.6,.9])for(const e of[-.5,.5])box(x,1.75,e,.05,1.5,.05,BB);box(-.85,2.52,0,4.3,.06,1.7,r);box(-4.3,1.15,0,.7,.6,.5,[.10,.10,.11])};
 boat(332,96,.7,bangka([.84,.85,.83],[.07,.22,.46],[.12,.28,.55]));boat(364,150,1.0,bangka([.80,.82,.80],[.62,.12,.07],[.78,.76,.70]));boat(402,118,.6,bangka([.10,.36,.44],[.84,.62,.10],[.72,.72,.68]));boat(446,205,.9,bangka([.84,.84,.80],[.08,.36,.22],[.10,.40,.36]))}
