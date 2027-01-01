// The quiver. Sizes are real shapes: the step-up is a published stock size (a Pipeline shaper's 6'6" x 19 1/4 x 2 9/16, 32.2 liters), the others sit in the middle of
// the usual range for their type. n and t are the widths a foot from the nose and a foot from the tail, wp is how far the widest point sits from the tail, rk is nose and tail rocker. All in inches.
import * as T from 'three';import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js';import file from './boards.bin.gz';import {DESIGNS,VS,paintBoard} from './boardart.js';
const IN=.0254;
export const BOARDS={
 short:{name:'Shortboard 6\'0"',L:72,W:18.75,D:2.375,vol:27.6,n:11.4,t:14.4,wp:.515,rk:[5.2,2.5],tail:'squash',fins:'thruster',p:1.25,rail:.62,fo:0.8515,turn:1.08,loose:.24,note:'6\'0" x 18 3/4" x 2 3/8", 28 liters. Quick and loose. At home from waist high to double overhead.'},
 step:{name:'Step-up 6\'6"',L:78,W:19.25,D:2.5625,vol:32.2,n:11.6,t:13.9,wp:.53,rk:[5.4,2.3],tail:'pin',fins:'thruster',p:1.22,rail:.60,fo:0.9693,turn:.99,loose:.05,note:'6\'6" x 19 1/4" x 2 9/16", 32 liters. Longer, for early drops and holding on in big barrels.'},
 fish:{name:'Fish 5\'8"',L:68,W:21,D:2.5,vol:34.5,n:16.2,t:16.4,wp:.54,rk:[3.4,1.5],tail:'swallow',fins:'keel',p:1.6,rail:.66,fo:0.5742,turn:.98,loose:.45,note:'5\'8" x 21" x 2 1/2", 35 liters. Flat and wide, so it flies in small waves and slides in big ones.'},
 long:{name:'Longboard 9\'2"',L:110,W:22.75,D:3,vol:70,n:18.2,t:14.8,wp:.51,rk:[4.4,3.2],tail:'square',fins:'single',p:2.1,rail:.72,fo:0.8341,turn:.60,loose:.30,note:'9\'2" x 22 3/4" x 3", 70 liters. Catches waves early and glides. Slow to turn, and the nose digs in if you stand up late.'}};
// which one a surfer would take down to the beach
export const FIT={small:'long',medium:'fish',roll:'long',over:'short',big:'step',huge:'step'};
// How far outside the break each one still gets into a wave, in wave sizes (32 is a good usual one). A long board floats high and slides in early, on anything from knee high up.
// A short one sits low in the water: in small or rolling waves you have to be close to where they break
const kindOf=S=>S.set&&S.set.same?'pool':S.size==='roll'||S.kind==='roll'?'roll':S.size;
export const reach=(ride,S)=>{const s=kindOf(S),q=(a,b,c,d)=>s==='roll'?a:s==='small'?b:s==='medium'?c:d;return ride==='long'?q(62,62,56,56):ride==='fish'?q(22,26,30,30):ride==='short'?q(12,12,22,26):q(14,14,26,32)};
// How hard it is to get into, 0 to 1. Nothing is out of reach, but a small wave barely moves a short board: you have to dig, in a rhythm, right up to the moment it lifts you
export const effort=(ride,S)=>{if(S.wall)return 0;/* the pool: steep, clean and always the same, so every board gets in */const s=kindOf(S);return({short:{small:1,roll:.85,medium:.5},step:{small:1,roll:.85,medium:.45},fish:{small:.3,roll:.4}}[ride]||{})[s]||0};
// How each board turns, against the shortboard. carve: how fast the hard carve comes round. slash: can it whip round at the lip, whip: how much longer that takes, far: how far past straight down it goes, skid: the tail lets go.
// cut: how long a cutback takes. spin: does it come all the way round, and if not, back: where it stops (minus pi is straight back at the foam). hop: how high it leaves the lip, on a small wave and on a big one, 0 is never: it goes over the back. tail: weight on the back foot, the nose comes up and it swings round the tail.
// Set BOARDTURNS to 0 and all four turn the same way again
export const BOARDTURNS=1;
const SAME={carve:1,slash:1,whip:1,far:1,skid:0,cut:1,spin:1,back:-3.05,hop:[1,1],tail:0};
const TURNS={short:{},fish:{carve:.90,whip:1.36,far:.67,skid:1,cut:1.2,hop:[.9,.9]},step:{carve:.84,whip:1.36,far:.67,cut:1.3,hop:[.85,1]},long:{carve:.56,slash:0,cut:2.8,spin:0,back:-2.45,hop:[0,0],tail:1}};
export const turnsOf=k=>BOARDTURNS?{...SAME,...TURNS[k]}:SAME;
// Where a board floats with somebody on it. y: the board against the water in meters (minus is under), pitch: how far the nose lifts. Lying down it carries you flat.
// Sitting puts all of you behind the middle: what the board can't carry, you sink into the water yourself. A short one goes under at the tail with the nose in the air, a lighter surfer stays higher, a longboard stays flat on top
// Standing still, a board only carries you while it moves: 'stand' is how deep it would go in the end
export const KG={man:76,woman:58};
export const floats=(k,who,pose)=>{const B=BOARDS[k]||BOARDS.step,kg=KG[who]||KG.man;if(pose==='lie')return{y:Math.min(.045,Math.max(.022,.0032*(B.vol-.74*kg))),pitch:.025+.03*Math.min(1,Math.max(0,(kg-B.vol)/47))};if(pose==='stand'){const d=Math.min(1,Math.max(0,(kg*.96-B.vol)/47));return{y:-.10-d,pitch:.04+.16*d}}const own=B.vol*.055+1.2,wet=Math.max(0,(kg+own-B.vol)/kg),q=Math.min(1,Math.max(0,(wet-.10)/.58));return{y:.04-.21*q*q,pitch:.02+.25*q*q*Math.min(1.1,78/B.L)}};
const herm=(P,x)=>{let i=0;while(i<P.length-2&&x>P[i+1][0])i++;const m=j=>j<=0?(P[1][1]-P[0][1])/(P[1][0]-P[0][0]):j>=P.length-1?(P[j][1]-P[j-1][1])/(P[j][0]-P[j-1][0]):(()=>{const a=(P[j][1]-P[j-1][1])/(P[j][0]-P[j-1][0]),b=(P[j+1][1]-P[j][1])/(P[j+1][0]-P[j][0]);return a*b<=0?0:2*a*b/(a+b)})();const[x0,y0]=P[i],[x1,y1]=P[i+1],h=x1-x0,t=(x-x0)/h;return y0*(2*t**3-3*t*t+1)+m(i)*h*(t**3-2*t*t+t)+y1*(-2*t**3+3*t*t)+m(i+1)*h*(t**3-t*t)};
// the outline: the points joined, then sanded, so the bend never changes suddenly
const sand=P=>{const n=128,r=11,g=i=>i<0?2*A[0]-A[-i]:i>n?2*A[n]-A[2*n-i]:A[i];let A=Array.from({length:n+1},(_,i)=>herm(P,i/n));for(let q=0;q<3;q++)A=A.map((_,i)=>{let v=0;for(let j=-r;j<=r;j++)v+=g(i+j);return v/(2*r+1)});const k=Math.max(...A);A=A.map(v=>v/k);return x=>{const i=Math.min(n-1,x*n|0),t=x*n-i,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))}};
// sanding pulls the line off the points, so aim past them until it lands on the measured widths
const curve=P=>{const Q=P.map(p=>[...p]);for(let k=0;k<6;k++){const f=sand(Q);for(const i of[1,3])Q[i][1]+=.8*(P[i][1]-f(P[i][0]))}return sand(Q)};
// The shapes themselves are modeled in Blender (blend/boards.py): the hull, the fins, the grip pad and the leash plug. These are the same curves, for everything that stands on a board or hangs from it.
// wid: half the width, s from the tail (0) to the nose (1). top: how high the deck is there, c 0 at the stringer, 1 at the rail
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export function shapeOf(k){const B=BOARDS[k],L=B.L*IN,W=B.W*IN,D=B.D*IN,f=12/B.L,p=B.p,q=v=>Math.pow(v/B.W,p),tip={squash:6.2,pin:1.2,swallow:12.2,square:7.5}[B.tail];
 const P=[[0,q(tip)],[f,q(B.t)],[B.wp,1],[1-f,q(B.n)],[1,0]],out=curve(P),wid=s=>W/2*Math.pow(Math.max(0,out(cl(s))),1/p);
 const rock=s=>B.rk[0]*IN*Math.pow(Math.max(0,(s-.46)/.54),2.35)+B.rk[1]*IN*Math.pow(Math.max(0,(.46-s)/.46),1.9),thk=s=>D*Math.pow(Math.max(0,Math.sin(Math.PI*cl(s*.95+.025))),B.fo)+.003;
 const ap=s=>k==='long'?.42+.06*s:.33+.15*ss(.25,.95,s),top=(s,c)=>rock(s)+thk(s)*(ap(s)-.38+(1-ap(s))*Math.pow(Math.max(0,1-Math.pow(c,2.1)),.56));
 // where the fins stand: along, across, length, toe
 const F={thruster:()=>{const a=.29-.0555,r=wid(.24/L)-.036;return[[a,r,.111,.045],[a,-r,.111,-.045],[.145-.0545,0,.109,0]]},keel:()=>{const a=.335-.1025,r=wid(.235/L)-.040;return[[a,r,.205,.021],[a,-r,.205,-.021]]},single:()=>[[.44-.079,0,.158,0]]}[B.fins]();
 const ps=k==='long'?.055:.034;
 return{B,L,W,D,wid,rock,thk,top,fins:F,plug:[(ps-.46)*L+(B.tail==='swallow'?.108*Math.pow(1-ps/.17,1.5):0),rock(ps)+thk(ps)*.62+.0014],liters:B.vol,deck:x=>top(cl(x/L+.46),0)}}
const cache={};export const shape=k=>cache[k]||(cache[k]=shapeOf(k));
// Surf wax: rubbed on by hand, so it is a rough coat of small clumps and smeared streaks that catches the light as bumps, thick where the feet go, thin toward the nose, with a clean border at the rails.
const waxed=(m,k)=>{const lg=k==='long';m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float _rail;varying float rl_;varying vec3 bp_;varying vec2 bu_;').replace('#include <begin_vertex>','#include <begin_vertex>\nrl_=_rail;bp_=position;bu_=uv;');
 q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
 varying float rl_;varying vec3 bp_;varying vec2 bu_;float wh_,wm_;vec2 h2w(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.xx+p.yx)*p.yx*vec2(1.7,2.3)+p);}
 float n2w(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2w(i).x,h2w(i+vec2(1.,0.)).x,f.x),mix(h2w(i+vec2(0.,1.)).x,h2w(i+1.).x,f.x),f.y);}
 float clw(vec2 p,float am){vec2 i=floor(p);float h=0.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 c=i+vec2(float(a),float(b)),r=h2w(c+7.);float R=.30+.45*r.y;if(fract(r.x*7.3+r.y*3.1)>am)continue;vec2 d=p-c-r;d.x*=.55+.45*fract(r.y*9.);h=max(h,sqrt(max(0.,1.-dot(d,d)/(R*R)))*(.5+.5*r.x));}return h;}`).replace('#include <map_fragment>',`#include <map_fragment>
 wh_=0.;wm_=0.;float px_=length(fwidth(bp_.xz)),nr_=1.-smoothstep(.0014,.0050,px_);
 if(rl_>0.){float s=bu_.x;
  float n=n2w(bp_.xz*vec2(9.,13.)),e=smoothstep(.022,.040,rl_+.010*(n2w(bp_.xz*60.)-.5)),am=smoothstep(${lg?'.05,.12':k==='fish'?'.262,.292':'.212,.242'},s+.02*(n-.5))*smoothstep(${lg?'.93,.66':'.84,.56'},s+.10*(n-.5))*e;float pt_=n2w(bp_.xz*vec2(34.,26.)+3.)*.6+n2w(bp_.xz*vec2(85.,70.))*.4;am*=smoothstep(.18,.62,pt_*.75+n*.40)*.92;
  if(am>.01){vec2 g=bp_.xz+.007*vec2(n2w(bp_.zx*70.),n2w(bp_.xz*70.+5.));float a=clw(g*128.,am*.52),b=clw(g*250.+20.,am*.55),a1=.55+(n2w(bp_.xz*7.+3.)-.5)*1.6;mat2 r=mat2(cos(a1),-sin(a1),sin(a1),cos(a1));vec2 sg=r*bp_.xz;float st=smoothstep(.66-.20*am,.86,n2w(sg*vec2(45.,430.)))*am*smoothstep(.35,.6,n2w(sg*vec2(21.,60.)+9.));
   wh_=max(max(a,b*.5),st*.55);wm_=mix(am*.62,clamp(smoothstep(.0,.35,wh_)*.85+am*.12,0.,1.),nr_);float sh=mix(1.,mix(.72,1.06,smoothstep(.1,.8,wh_)),nr_),lt=smoothstep(.35,.7,dot(diffuseColor.rgb,vec3(.3,.55,.15)));diffuseColor.rgb*=1.-lt*mix(.30*am,.34*am*(1.-smoothstep(0.,.35,wh_)),nr_);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.80,.785,.73),vec3(.74,.72,.655),lt)*sh,wm_*mix(.22,.34,lt));}}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.62,wm_);').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float b=wh_*.0030*nr_;vec3 gx=vec3(dFdx(b),dFdy(b),0.),px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);vec3 sl=(gx.x*r1+gx.y*r2)*sign(dt)/max(abs(dt),1e-12);normal=normalize(normal-sl*min(1.,1.2/max(length(sl),1e-6)));}`).replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=(1.-.85*wm_);')};m.customProgramCacheKey=()=>'wax5'+k;return m};
// ---- unpacking what Blender made. Whole numbers of a twentieth of a millimeter, stored as steps from the point before
let DATA=null;const data=()=>{if(DATA)return DATA;const b=gunzipSync(file),n=new DataView(b.buffer,b.byteOffset).getUint32(0,true),m=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),raw=b.slice(4+n).buffer;for(const k in m){const M=m[k],{N,K}=M,A=new Int16Array(raw,M.hull,N*K*3),H=new Float32Array(N*K*3);for(let c=0;c<3;c++)for(let j=0;j<K;j++)for(let i=0,v=0;i<N;i++){v+=A[(c*K+j)*N+i];H[(i*K+j)*3+c]=v/20000}
  M.H=H;M.P=M.parts.map(([kind,nv,nt,pv,pt,ps])=>{const e=new Int16Array(raw,pv,nv*3),P=new Float32Array(nv*3),t=new Int16Array(raw,pt,nt),I=new Uint16Array(nt),s=new Uint8Array(raw,ps,nv*2);for(let c=0;c<3;c++)for(let i=0,v=0;i<nv;i++){v+=e[c*nv+i];P[i*3+c]=v/20000}for(let i=0,v=0;i<nt;i++)I[i]=v+=t[i];return{kind,P,I,s,nv}})}return DATA=m};
const geo={};
function build(k){if(geo[k])return geo[k];const M=data()[k],S=shape(k),{N,K,D,H}=M,{L,W}=S,HB=K-D; // points of half a slice: D on the deck down to the rail, then around and under
 // both halves as one skin, for smooth normals
 const R=2*K-2,P=new Float32Array((N*R+2)*3),I=[];for(let i=0;i<N;i++)for(let j=0;j<R;j++){const h=j<K?j:R-j,g=j<K?1:-1,a=(i*K+h)*3,b=(i*R+j)*3;P[b]=H[a];P[b+1]=H[a+1];P[b+2]=g*H[a+2]}
 for(let i=0;i<N-1;i++)for(let j=0;j<R;j++){const a=i*R+j,b=i*R+(j+1)%R;I.push(a,b,a+R,b,b+R,a+R)}
 for(const[e,o]of[[0,N*R],[N-1,N*R+1]]){let x=0,y=0;for(let j=0;j<R;j++){x+=P[(e*R+j)*3];y+=P[(e*R+j)*3+1]}P[o*3]=S.B.tail==='swallow'&&!e?P[e*R*3]:x/R;P[o*3+1]=y/R;for(let j=0;j<R;j++){const a=e*R+j,b=e*R+(j+1)%R;e?I.push(a,b,o):I.push(b,a,o)}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const n0=g.attributes.normal.array;
 // then cut along the widest line of the rail, so each side can carry its own paint
 const V=[],NM=[],U=[],U2=[],RL=[],J=[],put=(v,low)=>{const x=P[v*3],z=P[v*3+2],s=x/L+.46,t=z/W*.5*VS;V.push(x,P[v*3+1],z);NM.push(n0[v*3],n0[v*3+1],n0[v*3+2]);U.push(s,low?.75-t:.25+t);U2.push(s,low?.75+t:.25-t);RL.push(low?-1:Math.max(0,S.wid(s)-Math.abs(z)));return V.length/3-1},top=new Map(),low=new Map(),at=(v,l)=>{const m=l?low:top;let i=m.get(v);if(i===undefined)m.set(v,i=put(v,l));return i},isTop=v=>{if(v>=N*R)return null;const j=v%R,h=j<K?j:R-j;return h<D-1?1:h>D-1?0:null};
 for(let i=0;i<I.length;i+=3){const t=[I[i],I[i+1],I[i+2]],q=t.map(isTop),l=q.includes(0)?1:q.includes(1)?0:1;for(const v of t)J.push(at(v,l))}
 g=new T.BufferGeometry();const f=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s));f('position',V,3);f('normal',NM,3);f('uv',U,2);f('_rail',RL,1);g.setIndex(J);g.userData.uv=[g.attributes.uv,new T.Float32BufferAttribute(U2,2)];
 return geo[k]={hull:g,parts:M.P}}
// fins, grip pad and leash plug: one thing to draw. kd: 0 fin, 1 pad, 2 plug
const lin=c=>new T.Color(c),partsOf=(k,D)=>{const Q=build(k).parts,P=[],C=[],KD=[],I=[],a=lin(D.fin[0]),b=lin(D.fin[1]),p0=lin(D.pad[0]),p1=lin(D.pad[1]),dk=lin('#131517'),st=lin('#c9c6bd'),q=new T.Color();for(const{kind,P:V,I:J,s,nv}of Q){const o=P.length/3;for(const v of V)P.push(v);for(let i=0;i<nv;i++){const u=s[i]/255,d=s[nv+i]/255;
   // colored resin with a clear, brighter rim where the glass thins out
   if(kind==='fin')q.copy(a).lerp(b,Math.max(ss(.62,.98,u),ss(.70,1,d),ss(.14,.02,u)*.8)).multiplyScalar(.62+.38*ss(0,.16,d));else if(kind==='pad')q.copy(p0).lerp(p1,u<.014&&u>0?.9:0);else q.copy(u>.5?st:dk);C.push(q.r,q.g,q.b);KD.push(kind==='fin'?0:kind==='pad'?1:2)}for(const i of J)I.push(o+i)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('kd',new T.Float32BufferAttribute(KD,1));g.setIndex(I);g.computeVertexNormals();return g};
const foam_=m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float kd;varying float kd_;varying vec3 bp_;').replace('#include <begin_vertex>','#include <begin_vertex>\nkd_=kd;bp_=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float kd_;varying vec3 bp_;float pf_;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\npf_=step(.5,kd_)*step(kd_,1.5);roughnessFactor=mix(roughnessFactor,.92,pf_);').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=1.-pf_;')
  // grooves cut crosswise into the foam
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  if(pf_>.5){float px_=length(fwidth(bp_.xz)),nr_=1.-smoothstep(.0012,.0045,px_);vec2 g_=abs(fract(vec2(bp_.x+bp_.z,bp_.x-bp_.z)*96.)-.5);float gr_=smoothstep(.34,.47,max(g_.x,g_.y));diffuseColor.rgb*=1.-.45*mix(.35,gr_,nr_);float b=-gr_*.0011*nr_;vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);vec3 sl=(dFdx(b)*r1+dFdy(b)*r2)*sign(dt)/max(abs(dt),1e-12);normal=normalize(normal-sl*min(1.,1./max(length(sl),1e-6)));}`)};m.customProgramCacheKey=()=>'parts1';return m};
// paint: one of the seven names, or a design of your own (see boardart.js). fine: 2 for a close look
export function makeBoard(k,paint='sunset',fine=1){const S=shape(k),D=typeof paint==='string'?DESIGNS[paint]||DESIGNS.sunset:paint,g0=build(k).hull,g=g0.clone(),gl=D.gloss??1;g.userData={};const uv=g0.userData.uv.map(a=>a.clone());g.setAttribute('uv',uv[0]);
 const tx=new T.CanvasTexture(paintBoard(S,D,fine));tx.flipY=false;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const G=new T.Group();
 G.add(new T.Mesh(g,waxed(new T.MeshPhysicalMaterial({map:tx,roughness:.52-.14*gl,specularIntensity:.45,clearcoat:.30+.45*gl,clearcoatRoughness:.24-.17*gl}),k)));
 G.add(new T.Mesh(partsOf(k,D),foam_(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.30,clearcoat:.5,clearcoatRoughness:.10,side:T.DoubleSide}))));
 G.traverse(o=>{o.castShadow=o.receiveShadow=true});
 // the game sometimes shows the world mirrored: then the lettering is laid the other way around, so it always reads right
 G.userData.tx=tx;G.userData.mirror=on=>g.setAttribute('uv',uv[on?1:0]);G.userData.free=()=>{tx.dispose();G.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})};return G}
