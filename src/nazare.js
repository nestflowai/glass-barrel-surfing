// Praia do Norte, Nazaré, Portugal. A long tan beach, scrub and pine woods behind it, and at its end a narrow yellow headland with an old fort and a small red lighthouse.
// x runs along the beach toward the headland, compass 167. z runs in to the land, compass 77. Heights, waterline and ground cover are measured (nazaredata.js).
import * as T from 'three';import {NX0,NCOAST,NHIGH,NCOVER} from './nazaredata.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const nazCoast=x=>{const u=cl((x-NX0)/10,0,NCOAST.length-1.001),i=Math.floor(u);return mix(NCOAST[i],NCOAST[i+1],u-i)};
const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));let G=null,C=null;
const high=(x,z)=>{const g=NHIGH;G||(G=bin(g.h));const u=cl((x-g.x)/g.st,0,g.nx-1.001),v=cl((z-g.z)/g.st,0,g.nz-1.001),i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j,k=j*g.nx+i;return mix(mix(G[k],G[k+1],f),mix(G[k+g.nx],G[k+g.nx+1],f),q)};
const cell=(i,j)=>{const g=NCOVER;C||(C=bin(g.c));const k=cl(j,0,g.nz-1)*g.nx+cl(i,0,g.nx-1);return C[k>>2]>>(k%4*2)&3};
// how much of one kind of ground lies here, soft between the squares. 0 scrub, 1 sand and paths, 2 trees, 3 roofs
const cover=(x,z,k)=>{const g=NCOVER,u=(x-g.x)/g.st,v=(z-g.z)/g.st,i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j,c=(a,b)=>cell(a,b)===k?1:0;return mix(mix(c(i,j),c(i+1,j),f),mix(c(i,j+1),c(i+1,j+1),f),q)};
// ---- the headland's outline, from the end of the sand round the tip and back along the south side: [x, z, how far in the cliff's top lies, how high it is there]
const OUT=[[770,-24,8,4],[800,-52,12,9],[833,-100,17,15],[862,-138,19,20],[892,-172,18,23],[918,-200,15,21],[937,-213,13,17],[952,-203,14,22],[962,-175,15,30],[966,-138,14,35],[966,-95,13,36],[968,-55,14,41],[982,-12,16,48],[1006,35,20,54],[1033,83,26,60],[1066,165,34,68],[1100,250,42,78],[1134,325,50,88],[1167,400,58,97],[1205,455,64,98],[1250,492,70,92],[1310,512,70,60],[1370,524,60,20]];
const near=(x,z,n=OUT.length-1)=>{let b=1e9,r=[0,0];for(let i=0;i<n;i++){const[p,q,w0,h0]=OUT[i],[u,v,w1,h1]=OUT[i+1],a=u-p,c=v-q,t=cl(((x-p)*a+(z-q)*c)/(a*a+c*c)),d=Math.hypot(x-p-a*t,z-q-c*t);if(d<b){b=d;r=[mix(w0,w1,t),mix(h0,h1,t),i+t]}}return[b,...r]};
// the ridge of the headland, meters above the sea for every z. The maps blur it, so near the tip it comes from photos
const ridge=z=>z<-165?mix(22,31,ss(-212,-165,z)):z<-60?mix(31,39,ss(-150,-60,z)):mix(39,50,ss(-60,30,z));
export const nazHeight=(x,z,nz,fb)=>{const co=nazCoast(x),d=z-co;if(d<-60&&x<700)return -4;
 let g=high(x,z);const sand=ss(150,60,d)*ss(800,740,x);
 let y=d<0?Math.max(-4,d*.09):Math.max(5.6*(1-Math.pow(1-cl(d/58),1.8))+.012*d,(g-4.5)*ss(60,130,d)+5.6*ss(150,60,d));y+=ss(10,40,d)*sand*((fb(x*.02,z*.04)-.5)*1.0+(nz(x*.11,z*.15)-.5)*.25);
 if(x>690&&z<620){const w=ss(700,800,x)*ss(150,20,z),[q,W,H]=near(x,z),inn=d>0?q:-q;if(w>0){const s=Math.min(ridge(z),14*ss(820,900,x)+4+.62*(d>0?near(x,z,6)[0]:0))+(fb(x*.03,z*.03)-.5)*4*ss(6,30,inn);y=mix(y,s,w)}
  if(inn<W+4){const top=x<800?y:Math.max(y,H-3),k=cl(inn/W);y=inn<0?Math.max(-5,inn*.5):mix(y,Math.min(y,mix(-3,top-6,k)),ss(W+4,W-1,inn)*ss(765,800,x))}}
 return y+(d>150?(nz(x*.05,z*.05)-.5)*1.6:0)};
export function nazare(K){const{terrain,inst,put,leafy,plm,mat,rockM,rockG,box,add,GL,rnd,rr,ground,nz,fb,wl,mm,cap,sph,cone,pine}=K,hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
 // rows follow the waterline up to the headland. Fine by the water, coarse behind
 const fan=(g,mask)=>{const pos=[],col=[],uv=[],ix=[],A=(nx,ny,f)=>{const o=pos.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const[x,z]=f(i/nx,j/ny);pos.push(x,g(x,z),z);uv.push(x,z);col.push(...mask(x,z))}
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=o+j*(nx+1)+i,b=a+nx+1;if(Math.max(pos[a*3+1],pos[b*3+1],pos[a*3+4],pos[b*3+4])<-1.5)continue;ix.push(a,b,a+1,b,b+1,a+1)}};
  A(230,130,(s,t)=>{const x=-2400+3180*Math.pow(s,.62),q=-14+70*t+Math.pow(t,2.5)*1500;return[x,nazCoast(x)+q]});
  A(150,170,(s,t)=>{const z=-225+430*t+Math.pow(t,3)*1250;return[780+s*(250+ss(-220,600,z)*620+Math.max(0,z-600)*.6),z]});return{pos,col,uv,ix}};
 const veg=(x,z)=>{const d=z-wl(x);if(x<790)return Math.max(x>250?ss(9,15,ground(x,z)+(nz(x*.05,z*.05)-.5)*8):0,ss(-.25,.35,.9-1.9*Math.max(cover(x,z,1),ss(85,50,d))+(nz(x*.05,z*.05)-.5)*.7));const q=near(x,z)[0];return ss(4,16,q+(nz(x*.09,z*.09)-.5)*16)*(1-.55*ss(.66,.76,nz(x*.03+4,z*.05)))};
 terrain({sand:[[.60,.445,.275],[.73,.575,.385],[.27,.185,.105]],grass:[[.085,.095,.034],[.185,.170,.070]],hill:[[.030,.046,.016],[.080,.092,.032]],earth:[.34,.20,.095],bush:[.35,1.2,3.0,4.4,1e5],leaf:[[.048,.066,.020],[.125,.130,.040]],rock:[[.40,.27,.13],[.62,.46,.26],[.22,.13,.07]],rs:1.6,st:[.80,.62],fan,
  mask:(x,z)=>{const v=veg(x,z);return[v,v*ss(.25,.7,cover(x,z,2)+(nz(x*.06,z*.06)-.5)*.5),x>760&&z<650?1-v*.6:0]}});
 // ---- the cliff, a sheet of its own round the headland: pale yellow limestone on the south side and the tip, darker red brown rock low down, layers that lean, gullies
 const CM=mat('attribute vec4 color;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);wp=w.xyz;nn=normalize(mat3(modelMatrix)*normal);vc=color.rgb;vu=uv;gl_Position=projectionMatrix*viewMatrix*w;}',`void main(){vec3 n=normalize(nn);float y=vu.y,u=vu.x;
  float a=texture2D(cl,vec2(u*.012,y*.03)).g,b=texture2D(cl,vec2(u*.05,y*.12)).a,g=texture2D(dtl,vec2(u*.06,y*.13)).g-.5,h=texture2D(dtl,vec2(u*.19,y*.30)+.4).g-.5,st=texture2D(cl,vec2(u*.07,y*.010)).b;
  float ly=y+u*.16+(a-.5)*3.,l1=texture2D(cl,vec2(.37+u*.0011,ly*.045)).g,l2=texture2D(cl,vec2(.11+u*.003,ly*.16)).b;
  vec3 c=mix(vec3(.50,.335,.155),vec3(.78,.635,.40),smoothstep(.3,.72,l1*.6+a*.25+b*.2));c=mix(c,vec3(.44,.225,.085),smoothstep(.54,.68,l2)*.55);
  float lo=smoothstep(.62,.25,vc.g+(a-.5)*.55);c=mix(c,mix(vec3(.20,.095,.045),vec3(.42,.215,.105),b*.6+l1*.4),lo*.85);/* the old red brown rock it stands on */
  c=mix(c,mix(vec3(.052,.062,.020),vec3(.135,.130,.048),b),smoothstep(.62,.80,vc.g+(a-.5)*.5+(st-.5)*.3)*vc.b);
  c*=1.-.40*smoothstep(.55,.8,st)*(1.-lo);c*=(1.+g*1.5+h*1.1)*mix(1.,.42,vc.r);
  float wet=smoothstep(7.,1.,wp.y+(a-.5)*5.);c=mix(c,c*vec3(.44,.41,.38),wet);
  n=normalize(n+vec3(g,h*.6,g-h)*1.3);c=lit(c,n,mix(1.,.45,vc.r));hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide});
 {const L=[0];for(let i=1;i<OUT.length;i++)L.push(L[i-1]+Math.hypot(OUT[i][0]-OUT[i-1][0],OUT[i][1]-OUT[i-1][1]));const tot=L[L.length-1],at=s=>{s=cl(s,0,tot);let i=0;while(i<L.length-2&&L[i+1]<s)i++;const t=(s-L[i])/(L[i+1]-L[i]);return OUT[i].map((v,k)=>mix(v,OUT[i+1][k],t))};
  const cols=460,rows=54,pos=[],CC=[],uv=[],I=[];for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const s=tot*Math.pow(i/cols,1.18),[x,z,W,H]=at(s),p=at(s-5),q=at(s+5),l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,ix=-(q[1]-p[1])/l,iz=(q[0]-p[0])/l,k=j/rows,u=s*.06,south=ss(330,420,s);
   const ex=x+ix*(W+3),ez=z+iz*(W+3),y1=ground(ex,ez)-.4,la=k*H*.30+nz(s*.02,3)*1.4,fi=Math.floor(la),bed=mix(hash(fi,3),hash(fi+1,3),ss(.7,1,la-fi)),g1=1-Math.abs(2*nz(u,k*2+4)-1),g2=1-Math.abs(2*nz(u*2.7,k*4+9)-1),e=Math.sin(Math.PI*Math.min(1,k*1.02)),big=(nz(s*.03,2)-.5)*7+(nz(s*.10,5)-.5)*4;
   const out=(big*(1-.5*k)+(bed-.42)*2.4+(nz(s*.4,k*30)-.5)*1.3-ss(.7,.98,g1)*4-ss(.78,.99,g2)*1.6)*Math.min(1,H/14)*(k>.94?(1-k)/.06:1),run=Math.pow(k,mix(1.05,1.9,south));
   pos.push(x+ix*(run*(W+3)-out-.5*(1-k)),mix(-2.2,y1,Math.pow(k,mix(.95,.72,south))),z+iz*(run*(W+3)-out-.5*(1-k)));uv.push(s,k*H);CC.push(cl(ss(.74,.98,g1)*.7+ss(.8,.99,g2)*.4+ss(.4,.1,bed)*.4),k,1-south*.8,0)}
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+cols+1;I.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(CC,4));g.setIndex(I);g.computeVertexNormals();inst(g,CM,1,()=>{});
  // loose rock in the white water: a stack off the tip, and blocks along the foot
  const bm=rockM('.10,.060,.036','.30,.195,.115',.9);for(let v=0;v<3;v++)inst(rockG(3+v*2,.5),bm,v?70:7,(i,o)=>{let x,z,s;if(!v){[x,z,s]=[[934,-226,6],[942,-243,7.5],[925,-222,4],[956,-262,3.4],[963,-292,4.6],[972,-330,2.6],[915,-214,3.4]][i];s*=1}else{const p=at(rr(0,tot*.62));x=p[0]+rr(-7,7);z=p[1]+rr(-7,5);s=rr(.8,2.8)}put(o,x,z,s);o.position.y=v?rr(-.4,.8):s*.35;o.rotation.set(rr(-.5,.5),rr(0,6),rr(-.4,.4));if(!v)o.scale.y=s*rr(.9,1.5)})}
 // ---- the fort: old limestone walls that lean in a little, a flat terrace, and the small red lighthouse on its seaward corner
 const cy=new T.CylinderGeometry(1,1,1,20),mul=(A,B)=>new T.Matrix4().multiplyMatrices(A,B),FM=new T.Matrix4().compose(new T.Vector3(934,0,-128),new T.Quaternion().setFromEuler(new T.Euler(0,.10,0)),new T.Vector3(1,1,1)),
  loc=(x,y,z,sx,sy,sz)=>mul(FM,new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(sx,sy,sz))),FY=39.5,
  wall=(P,y0,y1,lean,c)=>{const ps=[],ns=[],n=P.length;let a2=0;for(let i=0;i<n;i++)a2+=P[i][0]*P[(i+1)%n][1]-P[(i+1)%n][0]*P[i][1];const sg=a2>0?1:-1,tri=(a,b,d)=>{const u=b.map((v,i)=>v-a[i]),w=d.map((v,i)=>v-a[i]),q=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...q)||1;ps.push(...a,...b,...d);for(let k=0;k<3;k++)ns.push(q[0]/l,q[1]/l,q[2]/l)},cx=P.reduce((s,p)=>s+p[0],0)/n,cz=P.reduce((s,p)=>s+p[1],0)/n,f=(p,o,y)=>[cx+(p[0]-cx)*o,y,cz+(p[1]-cz)*o];
   for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n],a=f(p,lean,y0),b=f(q,lean,y0),c1=f(p,1,y1),d=f(q,1,y1);if(sg>0){tri(a,c1,b);tri(b,c1,d)}else{tri(a,b,c1);tri(b,d,c1)}const m=[cx,y1,cz];sg>0?tri(m,d,c1):tri(m,c1,d)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('normal',new T.Float32BufferAttribute(ns,3));add(g,FM,c)};
 const ST=[.40,.31,.205],S2=[.46,.365,.25],RED=[.46,.022,.020],F=[[-15,-24],[0,-33],[15,-22],[17,20],[-17,22]];
 wall(F,20,FY-1.6,1.10,[.27,.205,.135]);wall(F.map(([x,z])=>[x*1.025,z*1.025]),FY-1.9,FY-1.5,1,S2);wall(F,FY-1.5,FY-.05,1.0,ST);
 // the walls are brown field stone: one thin face for each block, in five shades, with the lighter mortar between them
 {const SH=[[.150,.100,.058],[.195,.138,.085],[.110,.074,.046],[.235,.175,.112],[.165,.104,.055]],P5=SH.map(()=>[]),N5=SH.map(()=>[]),cx=F.reduce((s,p)=>s+p[0],0)/5,cz=F.reduce((s,p)=>s+p[1],0)/5,yT=FY-1.95,oa=y=>1.004+.10*(FY-1.6-y)/(FY-21.6);
  for(let i=0;i<5;i++){const A=F[i],B=F[(i+1)%5],L=Math.hypot(B[0]-A[0],B[1]-A[1]),nx=(B[1]-A[1])/L,nz=-(B[0]-A[0])/L,sg=nx*((A[0]+B[0])/2-cx)+nz*((A[1]+B[1])/2-cz)>0?1:-1,at=(u,y)=>{const o=oa(y),x=A[0]+(B[0]-A[0])*u,z=A[1]+(B[1]-A[1])*u;return[cx+(x-cx)*o,y,cz+(z-cz)*o]};
   for(let y=yT,k=0;y>23;k++){const h=.34+.34*hash(k,i);for(let u=-.9*hash(i,k)/L;u<1;){const w=(.35+.95*hash(u*97,k+i*31))/L,u0=Math.max(0,u)+.05/L,u1=Math.min(1,u+w)-.05/L;u+=w;if(u1<=u0)continue;const s=Math.floor(hash(u*53+i,k*1.7)*4.999),a=at(u0,y-h+.05),b=at(u1,y-h+.05),c=at(u1,y-.04),d=at(u0,y-.04);P5[s].push(...(sg>0?[...a,...c,...b,...a,...d,...c]:[...a,...b,...c,...a,...c,...d]));for(let q=0;q<6;q++)N5[s].push(nx*sg,.12,nz*sg)}y-=h}}
  SH.forEach((c,i)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P5[i],3));g.setAttribute('normal',new T.Float32BufferAttribute(N5[i],3));add(g,FM,c)})}
 for(let i=0;i<5;i++){const[a,b]=F[i],[c,d]=F[(i+1)%5],l=Math.hypot(c-a,d-b),q=mul(FM,new T.Matrix4().compose(new T.Vector3((a+c)/2,FY+.45,(b+d)/2),new T.Quaternion().setFromEuler(new T.Euler(0,-Math.atan2(d-b,c-a),0)),new T.Vector3(l+.6,1.0,.75)));add(new T.BoxGeometry(1,1,1),q,S2)}
 {const x=0,z=-26;add(cy,loc(x,FY+1.7,z,2.05,3.5,2.05),RED);add(cy,loc(x,FY+3.5,z,2.45,.16,2.45),RED);add(cy,loc(x,FY+4.7,z,1.62,2.3,1.62),[.60,.66,.66]);for(let k=0;k<8;k++){const a=k*Math.PI/4;add(cy,loc(x+1.68*Math.cos(a),FY+4.7,z+1.68*Math.sin(a),.07,2.3,.07),RED);add(cy,loc(x+2.4*Math.cos(a),FY+4.0,z+2.4*Math.sin(a),.03,.95,.03),RED)}
  add(cy,loc(x,FY+4.45,z,2.42,.05,2.42),RED);add(cy,loc(x,FY+5.95,z,1.95,.30,1.95),RED);add(sph,loc(x,FY+6.0,z,1.72,1.25,1.72),RED);add(cy,loc(x,FY+7.3,z,.32,.7,.32),RED);add(sph,loc(x,FY+7.8,z,.42,.42,.42),RED);add(cy,loc(x,FY+8.9,z,.05,2.0,.05),[.10,.03,.03])}
 // ---- the people who come to watch, thousands on a big day: on the terrace, along the path and all over the slope that looks at the wave
 const CO=[[.05,.05,.06],[.03,.05,.10],[.40,.04,.04],[.10,.13,.08],[.55,.54,.52],[.06,.20,.36],[.45,.27,.05],[.12,.12,.13]],sk=[[.48,.29,.19],[.60,.41,.29],[.28,.17,.11]],bx=new T.BoxGeometry(1,1,1),
  man=(M,s)=>{const c=CO[Math.floor(rnd()*8)],l=rnd()<.6?[.045,.055,.085]:[.05,.05,.055],q=(y,a,b,d,k,g=bx)=>add(g,mul(M,new T.Matrix4().compose(new T.Vector3(0,y*s,0),new T.Quaternion(),new T.Vector3(a*s,b*s,d*s))),k);q(.42,.26,.84,.24,l);q(1.13,.44,.64,.28,c);q(1.60,.21,.25,.23,sk[Math.floor(rnd()*3)]);if(rnd()<.6)q(1.70,.23,.13,.25,CO[Math.floor(rnd()*8)])},
  stand=(x,y,z)=>man(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,rr(0,6),0)),new T.Vector3(1,1,1)),rr(.9,1.06));
 for(let i=0;i<110;i++){const e=rnd()<.7,x=e?-15.6+rr(0,3)+(rnd()<.35?rr(0,26):0):rr(-13,13),z=rr(-21,18),v=new T.Vector3(x,FY,z).applyMatrix4(FM);stand(v.x,FY,v.z)}
 for(let i=0;i<330;i++){const g=rnd(),z=g<.55?rr(-95,30):rr(20,190),x=905-22*g-Math.abs(rr(0,1)*rr(0,1))*75+z*.05;stand(x,ground(x,z)-.05,z)}
 // ---- scrub on the slopes, pines behind the beach
 const pk=(k,x0,x1,z0,z1,min)=>{let x,z,n=0;do{x=rr(x0,x1);z=rr(z0,z1)}while((k===0?veg(x,z)<.7||cover(x,z,3)>.2:cover(x,z,k)<min)&&n++<40);return n>40?null:[x,z]};
 for(const c of[[.052,.068,.024],[.098,.100,.038],[.135,.115,.050]])inst(leafy(8,.5,c),plm,900,(i,o)=>{const p=i%3?pk(0,790,1010,-170,330):pk(0,-500,800,90,330),s=p?rr(.6,1.7):.01;put(o,...(p||[900,60]),s);o.position.y-=s*.15;o.scale.y=s*rr(.5,.8);o.rotation.y=rr(0,6)});
 for(const c of[[.030,.050,.018],[.048,.066,.024],[.022,.040,.018]])inst(leafy(11,.5,c),plm,520,(i,o)=>{const p=pk(2,-1150,800,150,620,.7),s=p?rr(2.6,5.2):.01;put(o,...(p||[0,400]),s);o.position.y+=s*.55;o.scale.y=s*rr(.75,1.05);o.rotation.y=rr(0,6)});
 // ---- the old town on top of the cliff: white walls, orange tiled roofs. A house stands where the satellite sees a roof
 {const roof=(w,d,h)=>{const P=[[-w,0,-d],[w,0,-d],[w,0,d],[-w,0,d],[-w+d*.8,h,0],[w-d*.8,h,0]],F=[[0,4,5],[0,5,1],[1,5,2],[2,5,4],[2,4,3],[3,4,0]],p=[],n=[];for(const f of F){const[a,b,c]=f.map(i=>P[i]),u=b.map((v,i)=>v-a[i]),q=c.map((v,i)=>v-a[i]),m=[u[1]*q[2]-u[2]*q[1],u[2]*q[0]-u[0]*q[2],u[0]*q[1]-u[1]*q[0]],l=Math.hypot(...m)||1;p.push(...a,...b,...c);for(let k=0;k<3;k++)n.push(m[0]/l,m[1]/l,m[2]/l)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g};
  const g=NCOVER;let n=0;for(let j=16;j<g.nz;j++)for(let i=60;i<128;i++){if(cell(i,j)!==3||rnd()<(j>48?.55:.18)||n>520)continue;n++;const x=g.x+i*g.st+rr(-3,3),z=g.z+j*g.st+rr(-3,3),w=rr(9,17),d=rr(8,11),fl=rnd()<.45?2:3,h=fl*3,y=ground(x,z)-1.2,ry=.35+(rnd()<.5?0:Math.PI/2)+rr(-.12,.12),c=rnd()<.82?[.76,.75,.71]:[.70,.60,.44];
   box(x,y+h/2+.6,z,w,h+1.2,d,c,ry);add(roof(w/2+.4,d/2+.4,2.1),new T.Matrix4().compose(new T.Vector3(x,y+h+1.2,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(1,1,1)),rnd()<.8?[.46,.17,.070]:[.36,.15,.085]);
   if(z<760)for(let f=0;f<fl;f++)box(x,y+2.4+f*3,z,w*.74,1.1,d+.12,GL,ry)}}
}
