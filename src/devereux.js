// Devereux Beach, Marblehead, Massachusetts. The land is measured (devdata.js); what stands on it is placed from pictures taken from the air.
// x runs east along the beach, z runs in to the land. The reef takeoff is at -200, -185, and the causeway is straight in from it.
import * as T from 'three';import {DN,DF,DCOAST} from './devdata.js';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const cub=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
const read=(g,x,z)=>{if(!g.H){const b=bytes(g.h);g.H=new Float32Array(g.nx*g.nz).fill(-3);for(let i=0,k=0;i<b.length;i++)if(b[i])g.H[k++]=b[i]*b[i]/65025*40-3;else k+=b[++i]/* open sea, stored as how many in a row */}const H=g.H,u=(x-g.x0)/g.st,v=(z-g.z0)/g.st,i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j,n=g.nx;if(i<1||j<1||i>n-3||j>g.nz-3)return -3;const r=k=>{const o=(j+k)*n+i;return cub(H[o-1],H[o],H[o+1],H[o+2],f)};return cub(r(-1),r(0),r(1),r(2),q)};
export const devCoast=x=>{const u=Math.min(DCOAST.length-1.001,Math.max(0,(x+1400)/20)),i=Math.floor(u);return DCOAST[i]*(1-(u-i))+DCOAST[i+1]*(u-i)};
export const devHeight=(x,z)=>{const e=Math.min(ss(-1150,-1090,x),1-ss(490,550,x),ss(-410,-370,z),1-ss(430,490,z));return e<=0?read(DF,x,z):e>=1?read(DN,x,z):mix(read(DF,x,z),read(DN,x,z),e)};
const fan=(ground,mask,nx=820,ny=190)=>{const X0=-190,Z0=-230,pos=[],col=[],uv=[],ix=[];for(let j=0;j<=ny;j++){const d=70*Math.pow(2700/70,Math.pow(j/ny,.80));for(let i=0;i<=nx;i++){const a=(-40+285*i/nx)*Math.PI/180,x=X0+Math.cos(a)*d,z=Z0+Math.sin(a)*d;pos.push(x,ground(x,z),z);uv.push(x,z);col.push(...mask(x,z))}}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if(Math.max(pos[a*3+1],pos[b*3+1],pos[a*3+4],pos[b*3+4])<-1)continue;ix.push(a,a+1,b,b,a+1,b+1)}return{pos,col,uv,ix}};
// sand, the parking lot and the causeway: no trees and no houses
const open_=(x,z)=>x>-850&&x<22&&z<(x>-560?(x>-20?26:70):mix(-60,70,ss(-850,-640,x)))||x>-600&&x<-560&&z<90;
// the lighthouse, from its published coordinates
const LX=1134,LZ=1530;
export function devereux(K){const{terrain,inst,put,leafy,pine,plm,rockM,box,tris,GL,rnd,rr,ground,nz,fb,wl,mat,grp,HP,HN,HC,bld,br,of}=K;
 // a boulder. d: how finely it is cut (0 to 4), rough: how broken up it is
 const rockG=(k,sq=.8,d=1,rough=.75,cut=0)=>{let g=new T.IcosahedronGeometry(1,d);if(cut&&g.index)g=g.toNonIndexed();const p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1-rough*.5+rough*fb(x*1.3+k*7+5,y*1.3+z*1.1+9)+rough*.28*nz(x*4+k,z*4+y*3)+(d>2?rough*.12*nz(x*11+k,z*11+y*9):0);p.setXYZ(i,x*n,y*n*sq,z*n);C.push(.5,.5,.5,0)}g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(C,4));return g};
 // a roof with two slopes and closed ends. L along the ridge, w across it, h high, o: how far it hangs over
 const roof_=(x,y,z,L,w,h,o,ry,c,wc)=>{const cs=Math.cos(ry),sn=Math.sin(ry),P=(a,b,e)=>[x+a*cs+b*sn,y+e,z-a*sn+b*cs],l=L/2,b=w/2,k=h/b,th=.16,O=P(0,0,h*.35);for(const q of[-1,1]){tris([P(q*l,-b,0),P(q*l,b,0),P(q*l,0,h)],wc,O);for(const v of[-1,1]){const g=q*(l+o),u=P(g,v*(b+o),-o*k-.12),t=P(g,v*(b+o),-o*k+th),m=P(g,0,h+th),n=P(g,0,h-.12);tris([u,t,m,u,m,n],[.42,.415,.39],O)}}
  for(const v of[-1,1]){const a=P(-(l+o),v*(b+o),-o*k+th),d=P(l+o,v*(b+o),-o*k+th),e=P(l+o,0,h+th),f=P(-(l+o),0,h+th),a2=P(-(l+o),v*(b+o),-o*k-.05),d2=P(l+o,v*(b+o),-o*k-.05);tris([a,d,e,a,e,f],c,O);{const z_=v=>[v[0],v[1]-.14,v[2]],U=[a,d,e,a,e,f].map(z_),c2=c.map(v=>v*.8);tris(U,c2,[O[0],O[1]+99,O[2]])}tris([a2,d2,d,a2,d,a],[.42,.415,.39],O)}};
 // a square timber or post from one point to another
 const beam=(p,q,w,c)=>{const d=q.map((v,k)=>v-p[k]);if(Math.hypot(d[0],d[2])<1e-5)d[0]=1e-4;const l=Math.hypot(...d),h=Math.hypot(d[0],d[2])||1,a=[-d[2]/h*w/2,0,d[0]/h*w/2],b=[-d[1]*d[0]/l/h*w/2,h/l*w/2,-d[1]*d[2]/l/h*w/2],V=(e,i,j)=>e.map((v,k)=>v+a[k]*i+b[k]*j),O=p.map((v,k)=>(v+q[k])/2);for(const[i,j,m,n]of[[1,1,1,-1],[-1,1,-1,-1],[1,1,-1,1],[1,-1,-1,-1]])tris([V(p,i,j),V(p,m,n),V(q,m,n),V(p,i,j),V(q,m,n),V(q,i,j)],c,O)};
 terrain({sand:[[.150,.130,.107],[.215,.187,.153],[.062,.053,.044]],grass:[[.075,.070,.034],[.145,.125,.066]],hill:[[.040,.038,.022],[.082,.066,.038]],earth:[.085,.072,.052],rock:[[.30,.235,.155],[.46,.37,.255],[.10,.085,.07]],rs:3,st:[.93,.80],bush:[1.1,1.4,4.4,8.0,300],leaf:[[.036,.036,.018],[.095,.066,.034]],fan,
  mask:(x,z)=>{const h=ground(x,z),o=open_(x,z)?1:0,q=Math.hypot(x-LX,z-LZ);if(q<150&&nz(x*.03,z*.03)*40+q<150)return[.55*ss(.35,.65,nz(x*.045+9,z*.045))*ss(2.5,5,h),0,ss(.2,1.2,h)];const g=ss(x>8?1.7:3.2,x>8?3:4.4,h+(nz(x*.05,z*.05)-.5)*1.5)*(1-o);return[g,g*ss(5,9,h),x>-10?ss(.2,1.2,h)*(1-ss(20,60,z-wl(x))):0]}});
 // ---- the sea wall: one long pale line along the whole causeway, a sidewalk and a road on top, lamp posts, boulders at its foot
 const W=[];for(let x=-616;x<=14;x+=6){let z=wl(x)-4;while(ground(x,z)<3.3&&z<90)z+=.5;W.push([x,z])}for(let k=0;k<6;k++)for(let i=1;i<W.length-1;i++)W[i][1]=(W[i-1][1]+W[i][1]*2+W[i+1][1])/4;
 const at=x=>{const u=Math.min(W.length-1.001,Math.max(0,(x+616)/6)),i=Math.floor(u);return mix(W[i][1],W[i+1][1],u-i)},ang=x=>-Math.atan2(at(x+3)-at(x-3),6);
 const CON=[.262,.248,.222],RD=[.075,.075,.078],SW=[.30,.29,.265];
 const strip=(x0,x1,off,w,y,h,c)=>{for(let x=x0;x<x1;x+=6){const a=ang(x+3),s=6.12/Math.cos(a);box(x+3,y,at(x+3)+off/Math.cos(a),s,h,w,c,a)}};
 strip(-610,8,0,.55,3.55,3.3,CON);strip(-610,8,-.03,.55,4.35,.55,[.205,.195,.176]);strip(-610,8,-.12,.75,5.22,.16,[.33,.318,.29]);strip(-610,8,1.7,2.8,4.42,.2,SW);strip(-610,8,7.2,8,4.34,.2,RD);strip(-610,8,7.2,.18,4.46,.03,[.36,.28,.05]);strip(-610,8,12.6,2.4,4.36,.2,SW);
 for(let x=-606;x<8;x+=6)box(x,3.9,at(x)-.29,.05,2.5,.04,CON.map(v=>v*.62),ang(x)); // joints between the pours
 const lamp=(x,z,a=0)=>{const y=4.3,D=[.075,.08,.075];box(x,y+4.4,z,.17,8.8,.17,D);box(x,y+.5,z,.36,1,.36,D);for(let i=0;i<5;i++){const u=i/4;box(x,y+8.8+Math.sin(u*2.2)*.75,z-.2-u*1.7,.12,.12,.5,D,0,-(Math.cos(u*2.2)*.75))}box(x,y+9.2,z-2.15,.34,.22,.8,[.30,.31,.30])};
 for(let x=-600;x<8;x+=43)lamp(x,at(x)+12.4);
 // boulders: gray, tan and rust
 const bm=[['.105,.100,.094','.235,.222,.205'],['.145,.115,.080','.290,.240,.175'],['.105,.066,.044','.20,.135,.09']],m3=bm.map(m=>rockM(m[0],m[1],.9)),pile=(n,m,k,f)=>inst(rockG(k,.82,1,.8,1),m3[m],n,f);
 for(let v=0;v<6;v++)pile([420,420,330,330,150,80][v],[0,0,1,0,1,2][v],2+v*3,(i,o)=>{const x=rr(-545,14),u=Math.pow(rnd(),1.5),z=at(x)-.8-u*5.2*ss(-600,-450,x),s=rr(.55,1.0)*(rnd()<.08?1.35:1);put(o,x,z,s);o.position.y=ground(x,z)+Math.max(0,1-u*1.5)*rr(0,.95)-s*.18;o.scale.set(s*rr(.9,1.5),s*rr(.7,1.05),s*rr(.8,1.2));o.rotation.set(rr(-.5,.5),rr(0,6),rr(-.4,.4))});
 // ---- the big rock where the causeway meets the Neck: two long pale slabs side by side, running down into the water, dark at the foot
 const slab=rockM('.085,.068,.050','.285,.236,.168',1.0),dark=rockM('.045,.038,.032','.125,.104,.080',1.3);
 const line=(n,x0,z0,x1,z1,h0,h1,w,m,k)=>{for(let v=0;v<3;v++)inst(rockG(k+v*5,.85,3,1.1,1),m,Math.ceil(n/3),(i,o)=>{const u=(i*3+v+rr(-.3,.3))/(n-1),x=mix(x0,x1,u)+rr(-1.2,1.2),z=mix(z0,z1,u)+rr(-1.4,1.4),h=mix(h0,h1,Math.pow(cl(u),1.2))*rr(.82,1.12);o.position.set(x,-.8,z);o.scale.set(rr(4.2,6.6),Math.max(.9,h+.8)/.98,w*rr(.7,1.1));o.rotation.set(rr(-.12,.12),Math.atan2(-(z1-z0),x1-x0)+rr(-.25,.25),rr(-.10,.10))})},cl=u=>Math.min(1,Math.max(0,u));
 line(24,86,-30,17,-89,5.9,1.4,6.6,slab,4);line(21,104,-49,46,-104,5.3,1.1,6.0,slab,9);line(15,66,-34,8,-80,3.0,.7,4.6,dark,6);line(18,116,-66,52,-114,2.4,.6,4.6,dark,2);
 for(let v=0;v<3;v++){inst(rockG(7+v,.7,2),dark,70,(i,o)=>{const x=rr(0,400),z=wl(x)+(i<20?rr(-20,-4):rr(-6,8)),s=i%7===0?rr(2,3.8):rr(.7,2);put(o,x,z,s);o.position.y=Math.max(-.5,ground(x,z))*.7;o.rotation.set(rr(-.3,.3),rr(0,6),rr(-.3,.3))});
 inst(rockG(8+v*3,.72,2),slab,80,(i,o)=>{const x=rr(108,470),z=wl(x)+rr(1,18),s=i%6===0?rr(2.6,4.8):rr(1,2.6);put(o,x,z,s);o.scale.x*=1.5;o.rotation.set(rr(-.2,.2),rr(0,6),rr(-.2,.2))})}
 // ---- the long wooden shelter on the sand: open on all sides, dark posts with braces, a gray shingle roof
 {const cx=-668,cz=-55,ry=-.27,cs=Math.cos(ry),sn=Math.sin(ry),P=(a,b)=>[cx+a*cs+b*sn,cz-a*sn+b*cs],y=Math.max(ground(cx,cz),3.2),BR=[.062,.042,.030],RF=[.105,.105,.106],L=50,w=7.4,e=2.95;
  box(cx,y+.05,cz,L+1,.45,w+.4,[.29,.28,.26],ry);roof_(cx,y+e+.3,cz,L,w,1.75,.95,ry,RF,[.13,.085,.056]);for(const k of[-1,1]){const[p2,q2]=P(0,k*w/2*.94);box(p2,y+e+.12,q2,L,.34,.24,BR,ry)}
  for(let i=0;i<=14;i++)for(const k of[-1,1]){const a=-L/2+i*L/14,[p,q]=P(a,k*w/2*.94);box(p,y+1.6,q,.27,3,.27,BR,ry);for(const d of[-1,1]){if(i===0&&d<0||i===14&&d>0)continue;const[p0,q0]=P(a+d*.05,k*w/2*.94),[p1,q1]=P(a+d*.95,k*w/2*.94);beam([p0,y+2.05,q0],[p1,y+3.0,q1],.15,BR)}}
  for(let i=0;i<=14;i+=2){const[p,q]=P(-L/2+i*L/14,0);box(p,y+e+.12,q,.2,.26,w,BR,ry)}
  for(let i=0;i<9;i++){const[p,q]=P(-L/2+4+i*5.2,rr(-1,1));box(p,y+1.0,q,1.9,.1,.8,BR,ry);box(p,y+.62,q,.3,.75,.6,BR,ry);for(const k of[-1,1]){const[p2,q2]=P(-L/2+4+i*5.2,k*.95);box(p2,y+.7,q2,1.9,.08,.3,BR,ry)}}}
 // ---- the brick bathroom in the sandy lot: steep dark roof, small white dormers, a blue door
 {const x=-681,z=-37,y=ground(x,z),BK=[.150,.056,.037],RF=[.050,.056,.056],WH=[.44,.435,.415];box(x,y+1.55,z,8.2,3.3,6.6,BK,.12);box(x,y+3.25,z,9,.2,7.4,WH,.12);{const c=Math.cos(.12),n=Math.sin(.12),P=(a,b,e)=>[x+a*c+b*n,y+e,z-a*n+b*c],A=P(-4.7,-3.9,3.3),B=P(4.7,-3.9,3.3),C=P(4.7,3.9,3.3),D=P(-4.7,3.9,3.3),E=P(-1.1,0,6.5),F=P(1.1,0,6.5);tris([B,A,E,B,E,F,D,C,F,D,F,E,C,B,F,A,D,E],RF,P(0,0,4.2))}for(const k of[-1.7,1.7]){box(x+k,y+4.75,z-1.9,1.3,1.3,1.6,WH,.12);box(x+k,y+4.75,z-2.72,.8,.8,.06,GL,.12);roof_(x+k,y+5.4,z-1.8,2.2,1.4,.55,.12,.12+Math.PI/2,RF,WH)}box(x-1.6,y+1.2,z-3.36,1.15,2.3,.12,[.0605,.095,.175],.12);box(x+2,y+2.1,z-3.36,1.1,.6,.1,GL,.12)}
 // ---- the snack bar: low, pale tan boards, a wide gray roof with the gable to the sea, a weathered deck
 {const x=-731,z=-43,y=ground(x,z),TN=[.335,.290,.220],WH=[.44,.435,.415],RF=[.135,.135,.137],DK=[.155,.148,.136];box(x,y+2.6,z,13,3.4,9,TN);roof_(x,y+4.3,z-.4,9.6,13.4,3.0,1.1,Math.PI/2,RF,TN);
  for(const k of[-4,0,4]){box(x+k,y+2.7,z-4.58,2.5,1.6,.1,WH);box(x+k,y+2.7,z-4.66,2.1,1.25,.08,GL)}
  box(x,y+.75,z-6.6,16,1.5,4.2,DK);for(let i=0;i<=16;i++)box(x-8+i,y+1.95,z-8.65,.1,1,.1,DK);box(x,y+2.5,z-8.65,16.2,.12,.2,DK);for(const k of[-8,8])box(x+k,y+2.0,z-6.6,.12,1,4.2,DK)}
 // cars in the lot
 for(let i=0;i<20;i++){const x=rr(-712,-600),z=rr(-26,34),y=ground(x,z),a=rr(-.12,.12)+(i%2?1.57:0),c=[[.34,.345,.35],[.035,.035,.04],[.17,.175,.185],[.20,.028,.024],[.07,.09,.13],[.42,.42,.41]][i%6];if(Math.hypot(x+681,z+37)<11)continue;box(x,y+.72,z,4.5,.75,1.8,c,a);box(x-.1*Math.cos(a),y+1.32,z+.1*Math.sin(a),2.5,.6,1.62,GL,a);box(x-.1*Math.cos(a),y+1.62,z+.1*Math.sin(a),2.1,.08,1.5,c,a)}
 // the bank of rounded gray stones at the far west end
 inst(rockG(1,.6),rockM('.115,.112,.107','.270,.258,.240',.6),420,(i,o)=>{const x=rr(-1080,-770),z=wl(x)+rr(3,26);put(o,x,z,rr(.25,.8));o.rotation.set(rr(0,6),rr(0,6),0)});
 // the low rock out in the bay, dark and wet, awash in a big swell
 inst(rockG(21,.6,2,1,1),dark,9,(i,o)=>{const x=-200-1197+rr(-9,9),z=-185-508+rr(-5,5);o.position.set(x,-.3,z);o.scale.set(rr(4,8),rr(1.6,3),rr(3,6));o.rotation.y=rr(0,6)});
 // ---- New England houses: clapboard and shingle, steep dark roofs, chimneys, small windows in rows
 const WH=[.44,.435,.415];
 const SH=[[1,1,1],[.86,.80,.70],[1.12,1.1,1.05],[.72,.84,.92]],CL=[[1,1,1],[1,1,1],[.56,.62,.70],[.86,.80,.60],[.62,.70,.58],[.55,.22,.17],[.80,.86,.92]],RF=[[1,1,1],[.8,.78,.76],[1.15,1.05,.95]];
 const home=(x,z,ry,s,full)=>{const a=BLR();bld(a<.5?'ne1':'ne2',x+Math.sin(ry)*-4,z-Math.cos(ry)*4,{ry,s:s*.94,w:of(a<.5?SH:CL),rf:of(RF)})},BLR=()=>br(0,1);
 // a normal to the waterline points out to sea, so the houses along the rocks look at the water
 const spotsUsed=[],free=(x,z,r)=>{for(const p of spotsUsed)if(Math.hypot(p[0]-x,p[1]-z)<r)return false;spotsUsed.push([x,z]);return true};
 const seaward=x=>Math.atan2(-(wl(x+14)-wl(x-14)),28);
 for(let i=0;i<70;i++){const x=rr(74,470),z=wl(x)+rr(26,60);if(ground(x,z)<3||!free(x,z,19))continue;home(x,z,Math.max(-1.1,Math.min(1.1,seaward(x)))+rr(-.15,.15),rr(1,1.3),x<330)}
 {const x=118,z=-18;if(free(x,z,17))home(x,z,.5,1.35,1)} // the big house just above the rock
 let n=0;for(let i=0;i<1500&&n<125;i++){const e=rnd()<.42,x=e?rr(40,520):rr(-1150,-600),z=e?rr(-250,420):rr(40,480),h=ground(x,z);if(h<4||open_(x,z)||!free(x,z,e?23:19))continue;n++;home(x,z,rr(-.5,.5),rr(.9,1.15),z<150)}
 // ---- trees in late fall: bare gray-brown crowns, some oaks still holding rust colored leaves, dark evergreens
 const TREE=[[[.060,.050,.039],6,1.5],[[.084,.052,.028],6,1.4],[[.046,.044,.024],7,1.45],[[.070,.060,.034],5,1.4],[[.052,.046,.038],5,1.6]];
 // three out of ten stand on the slopes that face the water, the rest fill the land behind
 const plant=(o,s,pick,front)=>{let x,z,h,k=0;do{const e=pick<(front?.42:.5);x=e?rr(24,540):front?rr(-1000,-600):rr(-1150,-600);z=front?(e?wl(Math.min(x,520))+rr(18,90):rr(60,330)):(e?wl(Math.min(x,520))+rr(40,520):rr(120,520));h=ground(x,z);k++}while(k<40&&(h<3.2||open_(x,z)||spotsUsed.some(p=>Math.abs(p[0]-x)<9&&z<p[1]+6&&z>p[1]-(front?11:9))));put(o,x,h<2.4?-900:z,s);return h};
 for(const[c,b,f]of TREE)for(const front of[1,0])inst(leafy(front?b+4:b-2,f,c),plm,front?[110,80,120,70,70][TREE.findIndex(q=>q[0]===c)]:200,(i,o)=>{const s=front?rr(2.6,4.6):rr(3.4,5.4);plant(o,s,rnd(),front);o.scale.y=s*rr(1.15,1.6);o.position.y+=s*.08;o.rotation.y=rr(0,6)});
 inst(pine([.020,.030,.016]),plm,150,(i,o)=>{const s=rr(.38,.62);plant(o,s,rnd(),i%2);o.scale.x=o.scale.z=s*1.15;o.rotation.y=rr(0,6)});
 // low brush on the edges
 inst(leafy(4,.55,[.070,.058,.030]),plm,1300,(i,o)=>{const e=i<560,x=e?rr(16,470):i<740?rr(-1100,-760):rr(-1000,-600),z=i>=1000?wl(Math.min(o.X=rr(24,540),520))+rr(40,420):i>=740?rr(60,400):wl(x)+(e?(x<70?rr(60,130):rr(13,36)):rr(34,70)),s=i>=1000?rr(2,3.6):rr(.9,2.3);const X=i>=1000?o.X:x;put(o,X,z,s);if(ground(X,z)<.7)o.scale.setScalar(.001);/* no bushes standing in the harbor */o.rotation.y=rr(0,6)});
 // ---- the far shores: the rest of the Neck out to the lighthouse, and the town along the other side of the harbor. Plain homes, trees and docks, small from everywhere you can be
 const neck=(x,z)=>x>-60+z*.42&&z<1510,far=(x,z)=>z>400||x>505;
 const cot=(x,z,ry,s)=>home(x,z,ry,s);
 {let a=0,b=0;for(let i=0;i<6000&&(a<230||b<300);i++){const e=i%2,x=e?rr(60,1190):rr(-1350,240),z=e?rr(-40,1470):rr(420,1950);if(e?a>=230:b>=300)continue;if(!far(x,z)||e&&!neck(x,z)||!e&&x>-60+z*.42||ground(x,z)<2.6||Math.hypot(x-LX,z-LZ)<150||!free(x,z,e?23:20))continue;e?a++:b++;cot(x,z,rr(-.7,.7)+(rnd()<.3?1.57:0),rr(.95,1.3))}}
 {const spot=(o,s)=>{let x,z,h,k=0;do{const e=rnd()<.5;x=e?rr(60,1160):rr(-1350,240);z=e?rr(-40,1460):rr(420,1950);h=ground(x,z);k++}while(k<60&&(!far(x,z)||h<3||Math.hypot(x-LX,z-LZ)<215));put(o,x,h<2.4||!far(x,z)?-900:z,s);if(h<2.4||!far(x,z))o.position.y=-60};
  for(const[c,b]of[[[.058,.049,.037],2],[[.080,.052,.029],2],[[.030,.038,.020],2]])inst(leafy(b,1.5,c),plm,470,(i,o)=>{const s=rr(4.2,7);spot(o,s);o.scale.y=s*rr(1,1.35);o.rotation.y=rr(0,6)});
  inst(pine([.020,.030,.016]),plm,70,(i,o)=>{const s=rr(.5,.8);spot(o,s);o.scale.x=o.scale.z=s*1.3;o.rotation.y=rr(0,6)})}
 // ---- the lighthouse on the far tip: a brown iron frame of eight legs around a stair tube, a black watch room and a green light. 105 ft tall, 130 ft over the water
 {const y0=ground(LX,LZ)+.2,BR=[.140,.082,.047],TN=[.225,.140,.079],BK=[.030,.029,.030],WN=[.045,.05,.055],n0=HP.length,P=(k,r,y,n=8)=>[LX+Math.cos((k+.5)*2*Math.PI/n)*r,y0+y,LZ+Math.sin((k+.5)*2*Math.PI/n)*r];
  const ring=(r0,h0,r1,h1,c,n=16)=>{const O=[LX,y0+(h0+h1)/2,LZ];for(let k=0;k<n;k++){const a=P(k,r0,h0,n),b=P(k+1,r0,h0,n),d=P(k,r1,h1,n),e=P(k+1,r1,h1,n);tris([a,b,e,a,e,d],c,O)}},disc=(r,h,c,up,n=16)=>{for(let k=0;k<n;k++)tris([P(k,r,h,n),P(k+1,r,h,n),[LX,y0+h,LZ]],c,[LX,y0+h+(up?-9:9),LZ])};
  // eight iron legs leaning in, a level ring every few meters, thin crossed rods between them
  const R=h=>6.4-4.1*h/24.4,LV=[0,6.6,13,19,24.4];
  for(let k=0;k<8;k++){beam(P(k,R(-1.5),-1.5),P(k,R(24.4),24.4),.34,BR);for(let j=1;j<5;j++)beam(P(k,R(LV[j]),LV[j]),P(k+1,R(LV[j]),LV[j]),.22,BR);for(let j=0;j<4;j++){beam(P(k,R(LV[j]),LV[j]),P(k+1,R(LV[j+1]),LV[j+1]),.09,BR);beam(P(k+1,R(LV[j]),LV[j]),P(k,R(LV[j+1]),LV[j+1]),.09,BR);if(j<3&&k%2)beam(P(k,R(LV[j+1]),LV[j+1]),P(k,1.3,LV[j+1]),.12,BR)}box(...(p=>[p[0],y0-.4,p[2]])(P(k,R(0),0)),1.3,1.5,1.3,[.30,.27,.235])}
  // the round stair tube: tan, black at the foot, a band where each length is bolted to the next, small windows going round it
  ring(1.36,-1,1.36,3.1,BK);ring(1.32,3.1,1.32,24.4,TN);for(let h=4.6;h<24;h+=2.45)ring(1.38,h,1.38,h+.13,TN.map(v=>v*.72));for(let k=0;k<7;k++){const a=k*1.35+.4,y=5.4+k*2.6;box(LX+Math.cos(a)*1.33,y0+y,LZ+Math.sin(a)*1.33,.5,.85,.5,WN,-a)}
  // the black watch room, the lantern room of glass, two walkways with rails, a domed roof and its ball
  for(let k=0;k<8;k++)beam(P(k,1.35,22.9),P(k,3.2,24.2),.13,BK);ring(3.35,24.2,3.35,24.5,BK);disc(3.35,24.5,BK,1);disc(3.35,24.2,BK,0);ring(2.0,24.5,2.0,27.7,BK);ring(2.14,27.2,2.14,27.45,BK);ring(2.75,27.6,2.75,27.85,BK);disc(2.75,27.85,BK,1);disc(2.75,27.6,BK,0);
  for(const[r,h]of[[3.27,24.5],[2.68,27.85]])for(let k=0;k<16;k++){beam(P(k,r,h,16),P(k,r,h+1.1,16),.06,BK);for(const u of[.55,1.1])beam(P(k,r,h+u,16),P(k+1,r,h+u,16),.055,BK)}
  ring(1.5,27.85,1.5,28.7,BK);for(let k=0;k<8;k++){beam(P(k,1.48,28.7),P(k,1.48,30.9),.11,BK);beam(P(k,1.48,29.8),P(k+1,1.48,29.8),.05,BK)}ring(.40,28.5,.55,29.3,[.03,.30,.16],8);ring(.55,29.3,.36,30.2,[.03,.30,.16],8);ring(1.95,30.85,1.95,31.02,BK);disc(1.95,30.85,BK,0);ring(1.95,31.02,1.2,31.72,BK);ring(1.2,31.72,.3,32.1,BK);ring(.16,32.1,.16,32.4,BK);ring(.14,32.4,.36,32.65,BK,8);ring(.36,32.65,.14,32.95,BK,8);box(LX,y0+33.6,LZ,.06,1.5,.06,BK);
  // it stands alone against the sky, so it gets less haze than the land: on a clear day you can pick it out from the beach break
  {const g=new T.BufferGeometry();for(const[k,a]of[['position',HP],['normal',HN],['color',HC]])g.setAttribute(k,new T.Float32BufferAttribute(a.splice(n0),3));grp.add(new T.Mesh(g,mat('attribute vec3 color;void main(){vc=color;nn=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}','void main(){vec3 c=lit(vc,normalize(nn),1.);c=mix(c,fogC,1.-exp(-length(cameraPosition-wp)*fogK*.4));gl_FragColor=vec4(c,1.);}',{side:T.DoubleSide})))}
  // the point: pale pinkish ledges broken in big blocks, dark and weedy where the sea reaches them
  {const pink=rockM('.150,.118,.098','.400,.315,.262',1.7),low_=rockM('.050,.042,.026','.150,.118,.085',2.2);for(let v=0;v<4;v++)inst(rockG(31+v*4,.55,3,.95,1),v<3?pink:low_,v<3?95:80,(i,o)=>{let x,z,h,k=0;do{const a=rr(0,6.3),d=rr(9,130);x=LX+Math.cos(a)*d;z=LZ+Math.sin(a)*d;h=ground(x,z);k++}while(k<40&&(v<3?h<.6||h>(i<70?6:9.5):h<-1.4||h>1.6));const s=rr(2.4,6.4);put(o,x,z,s);o.position.y=k<40?Math.max(-.6,h)-s*.16:-60;o.scale.x*=1.7;o.rotation.set(rr(-.14,.14),-.5+rr(-.35,.35),rr(-.16,.16))})}
  // near it: a small brick house with a gray roof and a white door, an open wooden shelter, low trees shaped by the wind
  {const hx=LX-17,hz=LZ-9,hy=ground(hx,hz),q=.35,BC=[.27,.095,.062];box(hx,hy+1.6,hz,5.2,3.6,3.8,BC,q);roof_(hx,hy+3.4,hz,5.2,3.8,1.7,.3,q,[.17,.18,.17],BC);{const c=Math.cos(q),n=Math.sin(q),at_=(a,b)=>[hx+a*c+b*n,hz-a*n+b*c];const[a,b]=at_(-2.62,.2);box(a,hy+1.35,b,.1,2.2,1,[.72,.71,.66],q)}
   const sx=LX-29,sz=LZ+7,sy=ground(sx,sz),WD_=[.20,.115,.055];for(const a of[-2.2,2.2])for(const b of[-1.6,1.6])box(sx+a,sy+1.4,sz+b,.2,2.9,.2,WD_);roof_(sx,sy+2.8,sz,4.8,3.6,1.5,.6,0,[.15,.085,.045],WD_);box(sx,sy+.55,sz,3.2,.12,.5,WD_);
   inst(leafy(8,1.2,[.040,.044,.020]),plm,9,(i,o)=>{const a=rr(2.2,4.6),d=rr(14,44),x=LX+Math.cos(a)*d,z=LZ+Math.sin(a)*d,s=rr(1.6,2.6);put(o,x,z,s);o.scale.x=o.scale.z=s*1.3;o.rotation.y=rr(0,6)})}
  // the green light. It keeps a size you can see from far off, and it carries at night
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const m=new T.Mesh(g,mat('uniform float night;void main(){vec4 c=modelMatrix*vec4(0.,0.,0.,1.);float d=distance(c.xyz,cameraPosition);vu=position.xy;wp=c.xyz;vec4 v=viewMatrix*c;v.xy+=position.xy*max(1.1,d*mix(.0022,.0085,night))*(1.+1.2*night);v.z+=3.;gl_Position=projectionMatrix*v;}','void main(){float r=length(vu),k=exp(-r*r*(7.+9.*night))*.9+night*.5*exp(-r*r*2.6);k*=smoothstep(1.,.7,r);gl_FragColor=vec4(mix(vec3(.10,.95,.48)*.4,mix(vec3(.02,.62,.27),vec3(.35,1.,.62),k*k)*1.5,night),1.)*k*(.35+.65*night);}',{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));m.position.set(LX,y0+29.2,LZ);m.renderOrder=3;grp.add(m)}
 // ---- the harbor: water all the way out past the lighthouse, docks along both shores, and boats on their moorings, all lying to the same wind
 {const st=32,x0=-1500,z0=14,nx=132,nz=100,Q=[],I=[],G=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*st,z=z0+j*st;Q.push(x,.1,z);G.push(ground(x,z))}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1,x=x0+i*st,z=z0+j*st;if(Math.min(G[a],G[a+1],G[b],G[b+1])>1.2||x<-840&&z<420||x>480&&z<120)continue;I.push(a,b,a+1,b,b+1,a+1)}
  const E=9000,o=Q.length/3,X1=x0+nx*st,Z1=z0+nz*st;Q.push(-E,.1,Z1, X1,.1,Z1, X1,.1,E, -E,.1,E, X1,.1,z0+130, E,.1,z0+130, E,.1,E);I.push(o,o+3,o+1,o+3,o+2,o+1,o+4,o+2,o+5,o+2,o+6,o+5);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Q,3));g.setIndex(I);
  grp.add(new T.Mesh(g,mat('void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',`void main(){vec3 V=cameraPosition-wp;float d=length(V);V/=d;vec2 p=wp.xz;float k=1./(1.+d*.0035),pat=texture2D(cl,p*.0011+t*.0006).g;
   vec2 r=(texture2D(cl,p*.055+vec2(t*.021,t*.013)).rg-.5)*1.1+(texture2D(cl,p.yx*.21-vec2(t*.03,t*.041)).rg-.5)*.8;r*=k*(.6+.8*pat);vec3 n=normalize(vec3(r.x*.32,1.,r.y*.32));
   float f=.02+.98*pow(1.-max(dot(n,V),0.),5.);f=min(f,.27+.3*k);vec3 up=mix(fogC,fogC*vec3(.40,.68,.86),.8);vec3 c=mix(vec3(.008,.060,.060)*(sc*.30*max(sun.y,0.)+amb*1.5),mix(up,fogC,pow(1.-V.y,4.)*.6),f*(.82+.36*pat));
   vec3 h=normalize(V+sun);c+=sc*.55*pow(max(dot(n,h),0.),mix(90.,420.,k))*(.25+k)*step(.01,sun.y);hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide})));
  // docks: from the shore out, with floats at the end
  const PL=[.200,.180,.150],dock=(x,z,dx,dz,L)=>{const a=-Math.atan2(dz,dx);box(x+dx*L/2,1.15,z+dz*L/2,L,.22,2.2,PL,a);for(let i=0;i<=L;i+=9)box(x+dx*i,.5,z+dz*i,.3,2,2.3,[.09,.075,.06],a);box(x+dx*L,.42,z+dz*L,3,.5,26,[.26,.245,.215],a);for(const q of[-10,-3,5,11])if(rnd()<.75)boat(x+dx*(L+3.6)-dz*q,z+dz*(L+3.6)+dx*q,a+1.57,rr(6,9),1)};
  // a boat: a pointed hull, a cabin, and a mast on most of them
  const y=.12,boat=(x,z,a,L,k)=>{const c=rnd()<.8?[.46,.46,.45]:[[.030,.055,.11],[.17,.035,.028],[.045,.052,.06]][Math.floor(rnd()*3)],cs=Math.cos(a),sn=Math.sin(a),W=L*(k?.17:.145),P=(u,v,h)=>[x+u*L*cs+v*W*sn,y+h,z-u*L*sn+v*W*cs],S=[[-.5,.72],[-.12,1],[.22,.72],[.5,0]],fb_=L*.105,O=P(0,0,0);
   for(let i=0;i<3;i++)for(const q of[-1,1]){const[u,b]=S[i],[u2,b2]=S[i+1],A=P(u,b*q*.86,-.2),B=P(u2,b2*q*.86,-.2),C=P(u2,b2*q,fb_*(1+Math.max(0,u2)*.5)),D=P(u,b*q,fb_*(1+Math.max(0,u)*.5));tris([A,B,C,A,C,D],c,O);tris([D,C,P(u2,0,fb_*(1.05+Math.max(0,u2)*.5)),D,P(u2,0,fb_*(1.05+Math.max(0,u2)*.5)),P(u,0,fb_*1.05)],[.36,.35,.32],O)}
   tris([P(-.5,-.62,-.2),P(-.5,.62,-.2),P(-.5,.72,fb_),P(-.5,-.62,-.2),P(-.5,.72,fb_),P(-.5,-.72,fb_)],c,O);
   if(k){box(x+.02*L*cs,y+fb_+.75,z-.02*L*sn,L*.30,1.5,W*1.25,[.44,.435,.42],a);box(x+.03*L*cs,y+fb_+1.0,z-.03*L*sn,L*.31,.5,W*1.28,GL,a)}
   else{box(x+.03*L*cs,y+fb_+.25,z-.03*L*sn,L*.34,.55,W*1.05,[.42,.415,.40],a);const m=L*rr(1.15,1.38);box(x+.1*L*cs,y+fb_+m/2,z-.1*L*sn,.17,m,.17,[.36,.36,.355],a);box(x-.10*L*cs,y+fb_+1.35,z+.10*L*sn,L*.42,.30,.30,rnd()<.55?[.030,.065,.15]:[.35,.345,.33],a)}};
  const wet=(x,z,r)=>ground(x,z)<-.5&&ground(x+r,z)<-.4&&ground(x-r,z)<-.4&&ground(x,z+r)<-.4&&ground(x,z-r)<-.4,B=[];
  for(let i=0;i<5200&&B.length<430;i++){const z=58+Math.pow(rnd(),.9)*1440,x=rr(-840,1000);if(!wet(x,z,16)||x>250+z*.52||z>1050&&rnd()<(z-1050)/520||fb(x*.004+3,z*.004)<.36&&rnd()<.75)continue;let ok=1;for(const b of B)if(Math.hypot(b[0]-x,b[1]-z)<25){ok=0;break}if(!ok)continue;B.push([x,z]);boat(x,z,1.25+rr(-.22,.22),rr(6.5,13),rnd()<.32)}
  for(const[z,side,L]of[[190,1,34],[330,1,44],[480,1,30],[640,1,52],[790,1,36],[960,1,58],[1130,1,40],[1290,1,46],[520,-1,30],[700,-1,44],[900,-1,38],[1080,-1,56],[1230,-1,34],[1390,-1,42]]){let x=side>0?-60+z*.5-140:-60+z*.5-140,k=0;while(ground(x,z)<.6&&k++<260)x+=side*4;if(k<4||k>255)continue;dock(x+side*3,z,-side,0,L)}}
}
