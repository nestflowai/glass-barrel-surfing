// Skeleton Bay, Namibia: a bare sand spit between the ocean and Walvis Bay. No hills, no trees, no houses. Where the water starts and what covers the sand is read from satellite pictures (skeletondata.js).
// x runs along the ride, compass 45 degrees. z runs in to the sand. At the end of the ride the spit turns away to the left and lies across the horizon, like it really does.
import * as T from 'three';import {SX0,SCOAST,SCOVER} from './skeletondata.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const skelCoast=x=>{const u=cl((x-SX0)/20,0,SCOAST.length-1.001),i=Math.floor(u);return mix(SCOAST[i],SCOAST[i+1],u-i)};
let W=null;const cell=(i,j)=>{const g=SCOVER;return W[cl(j,0,g.nz-1)*g.nx+cl(i,0,g.nx-1)]};
// how much of one kind of ground lies here, 0 to 1, soft between the squares
const cover=(x,d,k)=>{const g=SCOVER;if(!W){const b=Uint8Array.from(atob(g.c),c=>c.charCodeAt(0));W=new Uint8Array(b.length*4);for(let i=0;i<W.length;i++)W[i]=b[i>>2]>>(i%4*2)&3}const u=(x-SX0)/g.st,v=d/g.st,i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j,c=(a,b)=>cell(a,b)===k?1:0;return mix(mix(c(i,j),c(i+1,j),f),mix(c(i,j+1),c(i+1,j+1),f),q)};
// a steep face up from the water, a crest, then flat sand a little lower with long low swells in it
export const skelHeight=(x,z,nz,fb)=>{const d=z-skelCoast(x);if(d<-40)return -3.2;const cr=2.5+.7*nz(x*.006,3.1)+.35*(nz(x*.03,8)-.5),cusp=1.1*Math.sin(x*.19+2*nz(x*.01,5))*ss(-6,6,d)*ss(34,12,d);
 let y=d<0?Math.max(-3.2,d*.085):cr*(1-Math.pow(1-cl((d+cusp*2)/34),1.7));y-=ss(40,130,d)*(.75+.5*(nz(x*.004,z*.004)-.5));y+=ss(26,60,d)*((fb(x*.012,z*.03)-.5)*1.1+(nz(x*.12,z*.16)-.5)*.22)+(nz(x*.4,z*.4)-.5)*.07*ss(4,14,d);
 const w=d>60?cover(x,d,3):0;return w>0?mix(y,-1.4,ss(.35,.65,w+(nz(x*.03,z*.03)-.5)*.35)):y};
export function skeleton(K){const{terrain,inst,put,leafy,plm,mat,box,add,crowd,GL,rnd,rr,ground,nz,fb,wl,mm,cap,sph}=K;
 // rows follow the waterline: fine by the water, coarse behind. Close together beside the ride, wide apart where the spit runs off to the north
 const fan=(g,mask,nx=620,ny=120)=>{const pos=[],col=[],uv=[],ix=[];for(let j=0;j<=ny;j++){const f=j/ny,q=-16+62*f+Math.pow(f,2.7)*1560;for(let i=0;i<=nx;i++){const t=i/nx,x=-700+2500*t-1700*Math.pow(cl(.12-t)/.12,2)+5000*Math.pow(cl(t-.70)/.30,2.2),z=skelCoast(x)+q;pos.push(x,g(x,z),z);uv.push(x,z);col.push(...mask(x,z,q))}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if(Math.max(pos[a*3+1],pos[b*3+1],pos[a*3+4],pos[b*3+4])<-1.2)continue;ix.push(a,b,a+1,b,b+1,a+1)}return{pos,col,uv,ix}};
 terrain({sand:[[.58,.425,.285],[.70,.545,.385],[.205,.150,.092]],grass:[[.115,.098,.058],[.20,.165,.098]],hill:[[.33,.225,.145],[.47,.33,.215]],earth:[.40,.28,.18],fan,
  mask:(x,z,d)=>{const n=(nz(x*.02,z*.02)-.5)*.5;return[d<50?0:ss(.35,.8,cover(x,d,2)+n),.62*ss(30,14,d+10*(nz(x*.02,2)-.5))+(d<30?0:1)*.75*ss(.3,.9,cover(x,d,1)+n)+.35*ss(.62,.8,fb(x*.006,z*.02))*ss(40,90,d),0]}});
 // ---- tire tracks: pairs of lines along the crest, where everybody drives back up the beach
 const tm=mat('attribute vec4 color;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);wp=w.xyz;vc=color.rgb;gl_Position=projectionMatrix*viewMatrix*w;}','void main(){float a=texture2D(dtl,wp.xz*.23).g,g=texture2D(cl,wp.xz*.03).g,e=smoothstep(.5,.15,abs(vc.r-.5));vec3 c=lit(vec3(.36,.245,.150)*(.7+.6*a),normalize(vec3((vc.r-.5)*1.4,1.,0.)),1.);hz(c);gl_FragColor=vec4(c,e*smoothstep(.25,.55,g+.12)*.62*exp(-length(cameraPosition-wp)*.0022));}',{side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});
 const track=(x0,x1,d,k)=>{for(const s of[-.8,.8]){const pos=[],C=[],I=[];let n=0;for(let x=x0;x<=x1;x+=5){const z=wl(x)+d+9*(nz(x*.008,k)-.5)+s;for(const o of[-.17,.17]){pos.push(x,ground(x,z+o)+.07,z+o);C.push(o>0?1:0,0,0,0)}if(n++)I.push(n*2-4,n*2-3,n*2-2,n*2-3,n*2-1,n*2-2)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setAttribute('color',new T.Float32BufferAttribute(C,4));q.setIndex(I);inst(q,tm,1,()=>{})}};
 track(-900,2000,41,3);track(-700,1900,45,9);track(-300,1700,52,17);track(-900,1500,64,29);
 // ---- the trucks that bring the surfers, parked on the crest looking at the sea
 // side: the truck's outline seen from the side, [along, up] going around. half: how wide it is at each height, so the cabin leans in like a real one
 const DK=[.028,.028,.030],GD=[.035,.045,.052],cy=new T.CylinderGeometry(1,1,1,18),mul=(A,B)=>new T.Matrix4().multiplyMatrices(A,B),
  prism=(M,side,half,c)=>{const P=[],N=[],n=side.length,h=y=>half[0]+(half[1]-half[0])*cl((y-side[0][1])/(half[2]||1)),tri=(a,b,d)=>{const u=b.map((v,i)=>v-a[i]),w=d.map((v,i)=>v-a[i]),q=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...q)||1;P.push(...a,...b,...d);for(let k=0;k<3;k++)N.push(q[0]/l,q[1]/l,q[2]/l)},v=(i,k)=>[side[i%n][0],side[i%n][1],k*h(side[i%n][1])];
   for(let i=1;i<n-1;i++){tri(v(0,1),v(i,1),v(i+1,1));tri(v(0,-1),v(i+1,-1),v(i,-1))}for(let i=0;i<n;i++){tri(v(i,1),v(i,-1),v(i+1,-1));tri(v(i,1),v(i+1,-1),v(i+1,1))}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));add(g,M,c)},
  truck=(x,d,ry,c,wagon)=>{const z=wl(x)+d,M=new T.Matrix4().compose(new T.Vector3(x,ground(x,z)-.03,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(1,1,1)),at=(l,y,w,sx,sy,sz,rx=0)=>mul(M,new T.Matrix4().compose(new T.Vector3(l,y,w),new T.Quaternion().setFromEuler(new T.Euler(rx,0,0)),new T.Vector3(sx,sy,sz))),
   e=wagon?-2.36:-.42,gl=wagon?-2.14:-.34;
   add(cy,at(0,.05,0,2.7,.02,1.15),[.20,.145,.095]);// its shadow on the sand
   for(const a of[-1.42,1.42])for(const k of[-1,1]){add(cy,at(a,.62,k*.885,.50,.03,.50,Math.PI/2),DK);add(cy,at(a,.41,k*.80,.41,.27,.41,Math.PI/2),DK);add(cy,at(a,.41,k*.925,.21,.04,.21,Math.PI/2),[.30,.30,.30])}
   prism(M,[[-2.2,.36],[2.1,.36],[2.2,.60],[-2.3,.60]],[.70,.70],DK);prism(M,[[-2.38,.56],[2.30,.56],[2.40,.74],[2.38,1.05],[2.28,1.13],[1.02,1.22],[-2.40,1.22]],[.88,.86,.7],c);
   prism(M,[[e,1.21],[1.04,1.21],[.52,1.86],[.34,1.92],[e+.06,1.93]],[.86,.72,.72],c);prism(M,[[gl,1.29],[.86,1.29],[.47,1.80],[gl+.03,1.80]],[.862,.76,.51],GD);
   prism(M,[[1.02,1.27],[1.055,1.27],[.60,1.83],[.56,1.83]],[.76,.66,.56],GD);prism(M,[[e-.012,1.30],[e+.03,1.30],[e+.09,1.80],[e+.035,1.80]],[.72,.64,.5],GD);
   for(const l of wagon?[-.22,-1.18]:[.12])prism(M,[[l,1.22],[l+.07,1.22],[l+.07,1.90],[l,1.90]],[.875,.738,.68],c);
   prism(M,[[2.32,.52],[2.50,.52],[2.50,.72],[2.36,.74]],[.90,.90],DK);prism(M,[[-2.50,.52],[-2.34,.52],[-2.34,.72],[-2.50,.72]],[.90,.90],DK);prism(M,[[2.30,.80],[2.41,.80],[2.40,1.02],[2.30,1.02]],[.60,.60],DK);
   for(const k of[-1,1]){add(cy,at(2.40,.92,k*.71,.10,.10,.03).multiply(new T.Matrix4().makeRotationZ(0)),[.78,.78,.72]);add(cy,at(-2.40,.98,k*.80,.03,.22,.06),[.34,.03,.02])}
   if(!wagon)prism(M,[[-2.30,1.215],[-.50,1.215],[-.50,1.235],[-2.30,1.235]],[.74,.74],DK);
   const r0=wagon?-1.9:-.36;prism(M,[[r0,1.98],[.30,1.98],[.30,2.03],[r0,2.03]],[.66,.66],DK);for(let i=0;i<(wagon?3:2);i++)add(sph,at((r0+.3)/2+i*.05,2.08+i*.085,(i-1)*.10,1.0,.040,.27),[[.80,.80,.76],[.72,.66,.40],[.74,.74,.72]][i])};
 const PT=[[.64,.64,.61],[.52,.45,.33],[.70,.70,.68],[.20,.045,.030],[.115,.13,.10],[.34,.35,.36]];
 [[-150,43,1.5],[-138,45,1.62],[96,44,1.45],[110,42,1.7],[121,46,1.52],[330,47,.3],[640,45,1.6],[655,43,1.48],[980,46,2.7],[1290,44,1.55]].forEach(([x,d,ry],i)=>truck(x,d,ry,PT[i%6],i%3!==1?1:0));
 // ---- surfers in black suits. Everybody walks back up the beach after the ride, the board under one arm
 const suit=[.022,.023,.027],skin=[[.48,.29,.19],[.62,.42,.30],[.30,.18,.11]];
 for(let i=0;i<30;i++){const x=i<8?rr(-190,-60):i<14?rr(60,150):rr(150,1500),z=wl(x)+(i%5<3?rr(5,16):rr(24,38)),y=ground(x,z)-.03,s=rr(.94,1.06),k=skin[Math.floor(rnd()*3)],st=rr(-.32,.32);
  for(const q of[-1,1])add(cap,mm(x+q*st*.34,y+.42*s,z+q*.07,.075*s,.25*s,.08*s,q*st),suit);add(cap,mm(x,y+.90*s,z,.13*s,.12*s,.15*s),suit);add(cap,mm(x-.02,y+1.22*s,z,.115*s,.16*s,.17*s,.06),suit);add(sph,mm(x-.02,y+1.38*s,z,.10*s,.09*s,.215*s),suit);for(const q of[-1,1])add(cap,mm(x+q*st*.12,y+1.14*s,z+q*.20,.048*s,.185*s,.052*s,-q*st*.7),suit);add(sph,mm(x-.03,y+1.63*s,z,.105*s,.13*s,.10*s),k);add(sph,mm(x-.01,y+1.68*s,z,.112*s,.10*s,.108*s),[.045,.032,.024]);
  if(i%6)add(sph,mm(x+.05,y+1.02*s,z-.36,.95,.25,.035,rr(-.12,.12)),i%4?[.82,.82,.79]:[.76,.50,.20])}
 // ---- fur seals asleep above the waterline, away from the people
 const S1=[.060,.046,.034],S2=[.105,.080,.056],seal=(x,z,a,s,up)=>{const y=ground(x,z),c=rnd()<.5?S1:S2,cs=Math.cos(a),sn=Math.sin(a),p=(l,h,k,sx,sy,sz,rz=0)=>add(sph,new T.Matrix4().compose(new T.Vector3(x+l*cs*s,y+h*s,z-l*sn*s),new T.Quaternion().setFromEuler(new T.Euler(0,a,rz,'YXZ')),new T.Vector3(sx*s,sy*s,sz*s)),c);
  p(0,.24,0,.78,.27,.33,up?.16:0);p(-.72,.13,0,.42,.13,.20);p(.55,up?.52:.24,0,.38,.24,.24,up?.85:0);p(up?.80:.95,up?.90:.24,0,.22,.14,.13);for(const k of[-1,1])add(sph,mm(x+.3*cs*s+k*.3*sn*s,y+.08*s,z-.3*sn*s+k*.3*cs*s,.24*s,.05*s,.14*s),c)};
 for(let i=0;i<34;i++){const g=i%3,x=(g?g===1?-470:1660:-560)+rr(-26,26),z=wl(x)+rr(9,30);seal(x,z,rr(0,6.28),rr(.8,1.25),rnd()<.3)}
 // kelp the sea left behind, in a broken line along the last high tide
 inst(leafy(5,.35,[.060,.044,.020]),plm,170,(i,o)=>{const x=rr(-800,1900),z=wl(x)+17+4*(nz(x*.02,4)-.5)+rr(-1.5,1.5),s=rr(.16,.42);put(o,x,z,s);o.scale.y=s*.35;o.rotation.y=rr(0,6)});
 // low salt bushes, each on its own little heap of sand, by the lagoon behind the beach
 for(const c of[[.085,.092,.046],[.135,.120,.070]])inst(leafy(8,.5,c),plm,420,(i,o)=>{let x,d,k=0;do{x=rr(300,1900);d=rr(150,620)}while(cover(x,d,2)<.45&&k++<30);const s=k>30?.01:rr(.5,1.3);put(o,x,wl(x)+d,s);o.scale.y=s*rr(.4,.7);o.rotation.y=rr(0,6)});
 // ---- the only buildings on the whole spit: the lighthouse near its tip, black and white, 34 m, with a red top, and the old harbor control building beside it
 {const x=5290,z=-2430,y=2.5,B=[.03,.03,.032],WH=[.72,.71,.68];for(let i=0;i<7;i++){const r=mix(3.3,2.1,i/6);add(cy,mm(x,y+2.2+i*4.35,z,r,4.4,r),i%2?B:WH)}add(cy,mm(x,y+30.9,z,3.1,.5,3.1),B);add(cy,mm(x,y+32.4,z,1.7,2.6,1.7),[.42,.05,.035]);add(cy,mm(x,y+34,z,1.1,1,1.1),[.42,.05,.035]);
  box(x-46,y+5.5,z+16,26,11,13,WH,.2);box(x-46,y+11.4,z+16,27,.6,14,[.30,.30,.30],.2);for(let f=0;f<3;f++)box(x-46.9,y+2.4+f*3.5,z+9.6,22,1.3,.4,GL,.2)}}
