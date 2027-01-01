// The leash. The cuff is shaped on this person's own ankle and moves with the same bones as the skin under it, so it is always closed around the leg. The cord is a real string of short links: it hangs from the cuff, lies on the deck and ends in the plug at the tail
import * as T from 'three';import {shape} from './boards.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// a thing that sits on top of the clothes is drawn a hair nearer to the eye, by a fixed distance, so the clothes never flicker through it
export const nearer=(m,d,key)=>{const f=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{f&&f.call(m,s,r);s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
{vec4 c2_=projectionMatrix*vec4(mvPosition.xyz*(1.-${d.toFixed(4)}/length(mvPosition.xyz)),1.);gl_Position.z=c2_.z/c2_.w*gl_Position.w;}`)};m.customProgramCacheKey=()=>key;return m};
// neoprene with a bound edge on both sides, the strap that wraps over it, and its pull tab
let art=null;const cloth=()=>{if(art)return art;const w=1024,h=128,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;x.fillStyle='#24282d';x.fillRect(0,0,w,h);
 for(let i=0;i<9000;i++){x.fillStyle=r()<.5?'rgba(0,0,0,.16)':'rgba(255,255,255,.05)';x.fillRect(r()*w,r()*h,2,2)}
 x.fillStyle='#14171a';x.fillRect(0,0,w,15);x.fillRect(0,h-15,w,15);x.fillStyle='#181b1f';x.fillRect(0,36,w,56);x.fillStyle='rgba(205,214,220,.55)';for(let i=0;i<w;i+=13)for(const y of[19,41,86,107])x.fillRect(i,y,8,2);
 x.fillStyle='#c9d0d4';x.fillRect(150,58,250,12);x.fillStyle='#0e1012';x.fillRect(560,32,7,64);x.fillStyle='#30363c';x.fillRect(567,34,86,60);x.fillStyle='#c9d0d4';x.fillRect(632,34,7,60);
 art=new T.CanvasTexture(c);art.colorSpace=T.SRGBColorSpace;art.wrapS=T.RepeatWrapping;art.anisotropy=8;return art};
// g: the skin of the body at rest. a, b: knee and ankle joint. Returns the cuff worn on bare skin and the wider one worn over a wetsuit
export function makeCuff(mesh,a,b,k,occ){const g=mesh.geometry,p=g.attributes.position,sj=g.attributes.skinIndex,sw=g.attributes.skinWeight,ax=a.clone().sub(b).normalize(),sx=Math.sign(b.x)||1,NB=64,NR=9,H=.0235*k,mid=.066*k;
 const back=V(sx*.80,0,-.60);back.addScaledVector(ax,-back.dot(ax)).normalize();const side=V().crossVectors(ax,back),q=V(),near=[],R=new Float32Array(NR*NB);let cx=0,cz=0,n=0;
 for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i).sub(b);const h=q.dot(ax);if(h<mid-.05*k||h>mid+.05*k||q.length()>.14*k)continue;const u=q.dot(back),v=q.dot(side);if(Math.hypot(u,v)>.075*k)continue;near.push([h,u,v,i]);if(Math.abs(h-mid)<H){cx+=u;cz+=v;n++}}cx/=n;cz/=n;
 // how far the leg reaches in every direction, bridged and rounded like a strap pulled tight
 const TA=6.28319,put=(r,w,d)=>{const j=r*NB+(w+NB)%NB;R[j]=Math.max(R[j],d)};for(const[h,u,v]of near){const r=Math.round((h-mid+H)/(2*H)*(NR-1)),w=Math.round((Math.atan2(v-cz,u-cx)/TA+1)*NB),d=Math.hypot(u-cx,v-cz);for(let e=-2;e<3;e++)for(let f=-3;f<4;f++)if(r+e>=0&&r+e<NR)put(r+e,w+f,d*Math.cos(f/NB*TA))}
 let S=R;for(let t=0;t<5;t++){const Q=new Float32Array(NR*NB);for(let r=0;r<NR;r++)for(let w=0;w<NB;w++){let m=0,c=0;for(let e=-1;e<2;e++)for(let f=-2;f<3;f++){const z=S[cl(r+e,0,NR-1)*NB+(w+f+NB)%NB];if(z>0){m+=z;c++}}Q[r*NB+w]=c?Math.max(m/c,S[r*NB+w]*.985):0}S=Q}
 const rad=(y,w)=>{const h=cl((y+1)/2,0,1)*(NR-1),r=Math.min(NR-2,Math.floor(h)),f=h-r;return S[r*NB+w]*(1-f)+S[(r+1)*NB+w]*f};
 const ties=pt=>{const m=new Map();let s=0;for(const[h,u,v,i]of near){const d=(h-pt[0])**2+(u-pt[1])**2+(v-pt[2])**2,e=Math.exp(-d/.0007)+1e-9;s+=e;for(let c=0;c<4;c++){const j=sj.getComponent(i,c),w=sw.getComponent(i,c);if(w)m.set(j,(m.get(j)||0)+w*e)}}const e=[...m].sort((x,y)=>y[1]-x[1]).slice(0,4);while(e.length<4)e.push([0,0]);const t=e.reduce((x,y)=>x+y[1],0);return[e.map(x=>x[0]),e.map(x=>x[1]/t)]};
 // across the band: tucked into the skin, over the rounded edge, the padded middle, and back in
 const PR=[[-1,-.004],[-1.02,.0012],[-.97,.0040],[-.86,.0054],[-.45,.0060],[0,.0063],[.45,.0060],[.86,.0054],[.97,.0040],[1.02,.0012],[1,-.004]];
 const mk=over=>{const P=[],U=[],J=[],W=[],I=[],N=PR.length;for(let w=0;w<=NB;w++){const an=w/NB*TA,c=Math.cos(an),s=Math.sin(an),lap=.0013*ss(.545,.553,w/NB)*(1-ss(.640,.648,w/NB));for(let j=0;j<N;j++){const[y,o]=PR[j],r=rad(y,w%NB)+(o>0?over:0)+o+(Math.abs(y)<.6?lap:0),h=mid+y*H,u=cx+c*r,v=cz+s*r;P.push(b.x+ax.x*h+back.x*u+side.x*v,b.y+ax.y*h+back.y*u+side.y*v,b.z+ax.z*h+back.z*u+side.z*v);U.push(w/NB,j/(N-1));const[jj,ww]=w===NB?[J.slice(j*4,j*4+4),W.slice(j*4,j*4+4)]:ties([h,u,v]);J.push(...jj);W.push(...ww)}}
  for(let w=0;w<NB;w++)for(let j=0;j<N-1;j++){const e=w*N+j,f=e+N;I.push(e,e+1,f,f,e+1,f+1)}
  // the horn the cord comes out of, molded onto the strap
  const r0=rad(0,0)+over+.004,HP=[[0,.0105],[.004,.0100],[.008,.0072],[.017,.0056],[.021,.0060],[.024,.0052],[.0245,.0001]],K=12,base=P.length/3,[bj,bw]=ties([mid,cx+r0,cz]);
  for(const[o,r]of HP)for(let i=0;i<K;i++){const an=i/K*TA,dn=o*o*22,h=mid+Math.cos(an)*r*1.15-dn,v=cz+Math.sin(an)*r,u=cx+r0+o-Math.cos(an)*r*-.55*o/.0245;P.push(b.x+ax.x*h+back.x*u+side.x*v,b.y+ax.y*h+back.y*u+side.y*v,b.z+ax.z*h+back.z*u+side.z*v);U.push(.02,.06);J.push(...bj);W.push(...bw)}
  for(let j=0;j<HP.length-1;j++)for(let i=0;i<K;i++){const e=base+j*K+i,f=base+j*K+(i+1)%K;I.push(e,e+K,f,f,e+K,f+K)}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setAttribute('skinIndex',new T.Uint16BufferAttribute(J,4));G.setAttribute('skinWeight',new T.Float32BufferAttribute(W,4));G.setIndex(I);G.computeVertexNormals();
  {const m=G.attributes.normal;for(let j=0;j<N;j++){const e=j,f=NB*N+j,x=m.getX(e)+m.getX(f),y=m.getY(e)+m.getY(f),z=m.getZ(e)+m.getZ(f),l=Math.hypot(x,y,z)||1;m.setXYZ(e,x/l,y/l,z/l);m.setXYZ(f,x/l,y/l,z/l)}}
  G.userData={root:base+2*K,tip:base+5*K,K};return G};
 const made={},m=nearer(new T.MeshStandardMaterial({map:cloth(),roughness:.74,side:T.DoubleSide}),.0085,'cuff1');occ(m);const o=new T.SkinnedMesh(new T.BufferGeometry(),m);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.name='cuff';
 o.over=suit=>{const id=suit?1:0;o.geometry=made[id]||(made[id]=mk(suit?.0052*k:0))};o.over(0);
 // where the cord leaves the cuff, and which way it points there
 const t=V();o.end=(at,dir)=>{const u=o.geometry.userData,mean=(f,to)=>{to.set(0,0,0);for(let i=0;i<u.K;i+=3){o.getVertexPosition(f+i,t);to.add(t)}return to.multiplyScalar(3/u.K).applyMatrix4(o.matrixWorld)};mean(u.tip,at);mean(u.root,dir);dir.subVectors(at,dir).normalize()};return o}
// where the plug sits: on the middle of the deck, just behind the grip pad
export const plug=k=>{const p=shape(k).plug;return V(p[0],p[1],0)};
export function makeCord(root,board){const N=22,RI=66,K=8,X=Array.from({length:N},()=>V()),O=X.map(v=>v.clone()),g=new T.BufferGeometry(),P=new Float32Array(RI*K*3),M=new Float32Array(RI*K*3),C=new Float32Array(RI*K*3),I=[];for(let i=0;i<RI-1;i++)for(let j=0;j<K;j++){const a=i*K+j,b=i*K+(j+1)%K;I.push(a,b,a+K,b,b+K,a+K)}
 g.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(M,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(I);
 const m=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.46,clearcoat:.4,clearcoatRoughness:.25,side:T.DoubleSide}),o=new T.Mesh(g,m);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.name='leash';root.add(o);
 let kind='';
 const A=V(),D=V(),E=V(),Z=V(),G_=V(),iR=new T.Matrix4(),iB=new T.Matrix4(),BR=new T.Matrix4(),was=new T.Matrix4(),t1=V(),t2=V(),wA=V(),UP=V(0,1,0),pA=V(0,-999,0),pE=V(),wasA=V(),grab=V(),lp=V(),ln=V();let lipped=false,on_=0;const mix=(a,b,t)=>a+(b-a)*t;let len=.6,live=false,pin=0;
 // links pull on their neighbours, the ends are held, and the deck is solid
 const step=(n,S)=>{const s0=len/(N-1),sA=pin?mix(s0,Math.max(.9,Math.min(1.5,Math.max(grab.distanceTo(A)*1.12,2.3-grab.distanceTo(E))))/pin,on_):s0,sB=pin?mix(s0,grab.distanceTo(E)*1.004/(N-1-pin),on_):s0,sg=s0;for(let q=0;q<n;q++){for(let i=1;i<N-1;i++){const x=X[i],o=O[i];t1.subVectors(x,o).multiplyScalar(.965);o.copy(x);x.add(t1).addScaledVector(G_,.00007)}
   for(let e=0;e<14;e++){X[0].copy(A);t1.subVectors(X[3],A).normalize().multiplyScalar(1.25).add(D).normalize();X[1].copy(A).addScaledVector(t1,sA);X[N-1].copy(E);t1.subVectors(X[N-6],E);t1.addScaledVector(UP,-t1.dot(UP)*.8).normalize();X[N-2].copy(E).addScaledVector(t1,sB);X[N-3].lerp(t2.copy(E).addScaledVector(t1,2*sB),pin?0:.5);if(pin)X[pin].copy(grab);for(let i=0;i<N-1;i++){const a=X[i],b=X[i+1];t1.subVectors(b,a);const l=t1.length()||1e-6,f=(l-(i<pin?sA:sB))/l,wa=i<2||i===N-2||i===pin&&pin?0:1,wb=i+1>=N-2||i+1<2||i+1===pin?0:1;if(!(wa+wb))continue;t1.multiplyScalar(f/(wa+wb));if(wa)a.add(t1);if(wb)b.sub(t1)}
    // a cord this thick never folds sharply
    for(let i=1;i<N-1;i++){t1.addVectors(X[i-1],X[i+1]).multiplyScalar(.5).sub(X[i]).multiplyScalar(.10);if(i>1)X[i].add(t1)}
    // the stone edge of the pool: the cord lies over it
    if(lipped)for(let i=2;i<N-1;i++){t2.subVectors(X[i],lp);const s=t2.dot(ln)+.008,h=t2.dot(UP)-.008;if(s>0&&h<0){if(s<-h)X[i].addScaledVector(ln,-s);else X[i].addScaledVector(UP,-h);O[i].lerp(X[i],.5)}}
    for(let i=2;i<N-1;i++){t2.copy(X[i]).applyMatrix4(iB);const s=t2.x/S.L+.46;if(s<.004||s>.99)continue;const w=S.wid(s),z=Math.abs(t2.z);if(z>w)continue;const c=z/w,h=S.top(s,c)+.0045;if(t2.y<h&&t2.y>h-.07){t2.y=h;t2.applyMatrix4(BR);X[i].copy(t2);O[i].lerp(X[i],.35)}}}}};
 const cur=(i,to)=>{const k=i/(RI-1)*(N-1),a=Math.min(N-2,Math.floor(k)),f=k-a,p0=X[Math.max(0,a-1)],p1=X[a],p2=X[a+1],p3=X[Math.min(N-1,a+2)];for(const h of['x','y','z'])to[h]=.5*(2*p1[h]+(p2[h]-p0[h])*f+(2*p0[h]-5*p1[h]+4*p2[h]-p3[h])*f*f+(3*p1[h]-p0[h]-3*p2[h]+p3[h])*f*f*f);return to};
 const c0=V(),c1=V(),tg=V(),sd=V(),up=V();let painted=0;const skin_=()=>{const L=len;c1.copy(E);sd.set(0,0,1).transformDirection(BR);const pts=[];for(let i=0;i<RI;i++)pts.push(cur(i,V()));
  for(let i=RI-1;i>=0;i--){tg.subVectors(pts[Math.max(0,i-1)],pts[Math.min(RI-1,i+1)]).normalize();sd.addScaledVector(tg,-sd.dot(tg));if(sd.lengthSq()<1e-6)sd.set(0,1,0).cross(tg);sd.normalize();up.crossVectors(tg,sd);
   const d=(1-i/(RI-1))*L,e=i/(RI-1)*L,flat=1-ss(.085,.092,d),bead=ss(.086,.092,d)*(1-ss(.108,.114,d))+1-ss(.012,.018,e),r=.0035+.0026*Math.min(1,bead),a=r+(.0100-r)*flat*ss(0,.012,d),b=r+(.0017-r)*flat;
   for(let j=0;j<K;j++){const an=j/K*6.28319,x=Math.cos(an),y=Math.sin(an),q=(i*K+j)*3,l=Math.hypot(x/a,y/b);for(let h=0;h<3;h++){const u=h?h>1?'z':'y':'x';P[q+h]=pts[i][u]+sd[u]*x*a+up[u]*y*b;M[q+h]=(sd[u]*x/a+up[u]*y/b)/l}const z=Math.max(flat,bead);C[q]=.074*(1-z)+.013*z;C[q+1]=.066*(1-z)+.013*z;C[q+2]=.057*(1-z)+.013*z}}
  g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=g.attributes.color.needsUpdate=true};
 const api={mesh:o,hold:null,lip:null,hang(cuff,k,on){o.visible=on;if(!on){live=false;return}if(k!==kind){kind=k;live=false}const S=shape(k);root.updateMatrixWorld();iR.copy(root.matrixWorld).invert();board.updateMatrixWorld();BR.multiplyMatrices(iR,board.matrixWorld);iB.copy(BR).invert();UP.set(0,1,0).transformDirection(BR);
  cuff.end(A,D);wA.copy(A);A.applyMatrix4(iR);D.transformDirection(iR);E.copy(plug(k));E.y+=.0045;E.applyMatrix4(BR);
  // weight pulls it down, and the water rushing by draws it back over the tail
  // a hand on the cord (walk.js): from there to the tail it is tight, the rest hangs
  pin=0;if(api.hold){grab.copy(api.hold);pin=11}
  G_.set(0,-9.8,0).transformDirection(iR).multiplyScalar(9.8);t1.set(-3.2,0,0).transformDirection(BR);G_.addScaledVector(t1,1.4);
  let d=A.distanceTo(E);lipped=!!api.lip;on_=pin?Math.min(1,on_+.06):0;if(lipped){lp.copy(api.lip.p).applyMatrix4(iR);ln.copy(api.lip.n).transformDirection(iR);const a=t1.subVectors(A,lp).dot(ln),b=t2.subVectors(E,lp).dot(ln);if(a>0&&b<0&&t2.dot(UP)<0){t1.lerpVectors(A,E,a/(a-b));t2.subVectors(t1,lp);t1.addScaledVector(UP,-t2.dot(UP));d=Math.max(d,A.distanceTo(t1)+t1.distanceTo(E))}}
  const want=api.hold?Math.max(2.1,grab.distanceTo(E)+Math.min(1.5,grab.distanceTo(A)*1.05)):cl(d*1.13,.30,2.4);if(live&&pA.distanceTo(A)>.30){if(wasA.distanceTo(wA)<.8){const f=new T.Matrix4().multiplyMatrices(iR,was);for(let i=0;i<N;i++){X[i].applyMatrix4(f);O[i].applyMatrix4(f)}}else live=false}
  if(!live){len=want;for(let i=0;i<N;i++){const f=i/(N-1);X[i].lerpVectors(A,E,f);X[i].addScaledVector(D,.10*Math.sin(f*3.14159));X[i].y+=.03*Math.sin(f*3.14159);O[i].copy(X[i])}step(150,S);live=true}else{len+=(want-len)*.06;if(d*1.02>len)len=d*1.02;step(3,S)}
  pA.copy(A);wasA.copy(wA);was.copy(root.matrixWorld);skin_()}};return api}
