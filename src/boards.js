import {SIGN} from './name.js';// The quiver. Sizes are real shapes: the step-up is a published stock size (a Pipeline shaper's 6'6" x 19 1/4 x 2 9/16, 32.2 liters), the others sit in the middle of
// the usual range for their type. n and t are the widths a foot from the nose and a foot from the tail, wp is how far the widest point sits from the tail, rk is nose and tail rocker. All in inches.
import * as T from 'three';
const IN=.0254;
export const BOARDS={
 short:{name:'Shortboard 6\'0"',L:72,W:18.75,D:2.375,vol:27.6,n:11.4,t:14.4,wp:.515,rk:[5.2,2.5],tail:'squash',fins:'thruster',p:1.25,rail:.62,turn:1.08,loose:.24,note:'6\'0" x 18 3/4" x 2 3/8", 28 liters. Quick and loose. At home from waist high to double overhead.'},
 step:{name:'Step-up 6\'6"',L:78,W:19.25,D:2.5625,vol:32.2,n:11.6,t:13.9,wp:.53,rk:[5.4,2.3],tail:'pin',fins:'thruster',p:1.22,rail:.60,turn:.99,loose:.05,note:'6\'6" x 19 1/4" x 2 9/16", 32 liters. Longer, for early drops and holding on in big barrels.'},
 fish:{name:'Fish 5\'8"',L:68,W:21,D:2.5,vol:34.5,n:16.2,t:16.4,wp:.54,rk:[3.4,1.5],tail:'swallow',fins:'keel',p:1.6,rail:.66,turn:.98,loose:.45,note:'5\'8" x 21" x 2 1/2", 35 liters. Flat and wide, so it flies in small waves and slides in big ones.'},
 long:{name:'Longboard 9\'2"',L:110,W:22.75,D:3,vol:70,n:18.2,t:14.8,wp:.51,rk:[4.4,3.2],tail:'square',fins:'single',p:2.1,rail:.72,turn:.60,loose:.30,note:'9\'2" x 22 3/4" x 3", 70 liters. Catches waves early and glides. Slow to turn, and the nose digs in if you stand up late.'}};
// which one a surfer would take down to the beach
export const FIT={small:'long',medium:'fish',roll:'long',over:'short',big:'step',huge:'step'};
// How far outside the break each one still gets into a wave, in wave sizes (32 is a good usual one). A long board floats high and slides in early, on the softest rollers too.
// A short one sits low in the water: it needs a wave with a steep face, so a small or a rolling one goes by underneath. 0: not on this wave
export const reach=(ride,S)=>{const soft=S.set&&S.set.same?0:S.size==='roll'||S.kind==='roll'?2:S.size==='small'?1:0;return ride==='long'?soft?44:38:ride==='fish'?[30,24,14][soft]:soft?0:ride==='short'?26:32};
// Where a board floats with somebody on it. y: the board against the water in meters (minus is under), pitch: how far the nose lifts. Lying down it carries you flat.
// Sitting puts all of you behind the middle: what the board can't carry, you sink into the water yourself. A short one goes under at the tail with the nose in the air, a lighter surfer stays higher, a longboard stays flat on top
// Standing still, a board only carries you while it moves: 'stand' is how deep it would go in the end
export const KG={man:76,woman:58};
export const floats=(k,who,pose)=>{const B=BOARDS[k]||BOARDS.step,kg=KG[who]||KG.man;if(pose==='lie')return{y:Math.min(.045,Math.max(-.10,.0032*(B.vol-.74*kg))),pitch:.03+.07*Math.min(1,Math.max(0,(kg-B.vol)/47))};if(pose==='stand'){const d=Math.min(1,Math.max(0,(kg*.96-B.vol)/47));return{y:-.10-d,pitch:.04+.16*d}}const own=B.vol*.055+1.2,wet=Math.max(0,(kg+own-B.vol)/kg),q=Math.min(1,Math.max(0,(wet-.10)/.58));return{y:.04-.21*q*q,pitch:.02+.25*q*q*Math.min(1.1,78/B.L)}};
const herm=(P,x)=>{let i=0;while(i<P.length-2&&x>P[i+1][0])i++;const m=j=>j<=0?(P[1][1]-P[0][1])/(P[1][0]-P[0][0]):j>=P.length-1?(P[j][1]-P[j-1][1])/(P[j][0]-P[j-1][0]):(()=>{const a=(P[j][1]-P[j-1][1])/(P[j][0]-P[j-1][0]),b=(P[j+1][1]-P[j][1])/(P[j+1][0]-P[j][0]);return a*b<=0?0:2*a*b/(a+b)})();
 const [x0,y0]=P[i],[x1,y1]=P[i+1],h=x1-x0,t=(x-x0)/h,t2=t*t,t3=t2*t;return y0*(2*t3-3*t2+1)+m(i)*h*(t3-2*t2+t)+y1*(-2*t3+3*t2)+m(i+1)*h*(t3-t2)};
export function shapeOf(k){const B=BOARDS[k],L=B.L*IN,W=B.W*IN,D=B.D*IN,f=12/B.L,p=B.p,q=v=>Math.pow(v/B.W,p),tip={squash:6.2,pin:1.2,swallow:12.2,square:7.5}[B.tail];
 const P=[[0,q(tip)],[f,q(B.t)],[B.wp,1],[1-f,q(B.n)],[1,0]],wid=s=>W/2*Math.pow(Math.max(0,herm(P,Math.min(1,Math.max(0,s)))),1/p); // half width, s from the tail (0) to the nose (1)
 const rock=s=>B.rk[0]*IN*Math.pow(Math.max(0,(s-.46)/.54),2.35)+B.rk[1]*IN*Math.pow(Math.max(0,(.46-s)/.46),1.9),foil=s=>Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,s*.95+.025)))),B.fo||.52);
 // thickness across the board: full in the middle, thinner toward the rails; the dome is solved so the loft holds the stated liters
 let dome=.5;const vol=()=>{let v=0;for(let i=0;i<200;i++){const s=(i+.5)/200;v+=2*wid(s)*D*foil(s)*(1-dome*.62)*L/200}return v*1000};for(let i=0;i<30;i++)dome=Math.min(.95,Math.max(.02,dome+(vol()-B.vol)*.02));
 return{B,L,W,D,wid,rock,thk:s=>D*foil(s),dome,liters:vol(),deck:x=>{const s=x/L+.46;return rock(s)+D*foil(s)*.62}}}
const cache={};export const shape=k=>cache[k]||(cache[k]=shapeOf(k));
const ART={sunset:{base:'#f4efe2',ink:'rgba(40,30,32,.82)'},lagoon:{base:'#2f97a0',ink:'rgba(246,242,228,.92)'},classic:{base:'#f1ead6',c:['#16324c','#c4452c'],ink:'rgba(22,50,76,.9)'},night:{base:'#14161a',c:['#e9e4d6','#0f7f86'],ink:'rgba(236,232,220,.92)'}};
// Surf wax: rubbed on by hand, so it is a rough coat of small clumps and smeared streaks that catches the light as bumps, thick where the feet go, thin toward the nose, with a clean border at the rails. And the grooves of the grip pad.
const waxed=(m,k)=>{const lg=k==='long';m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float _rail;varying float rl_;varying vec3 bp_;varying vec2 bu_;').replace('#include <begin_vertex>','#include <begin_vertex>\nrl_=_rail;bp_=position;bu_=uv;');
 q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
 varying float rl_;varying vec3 bp_;varying vec2 bu_;float wh_,wm_,pd_;vec2 h2w(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.xx+p.yx)*p.yx*vec2(1.7,2.3)+p);}
 float n2w(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2w(i).x,h2w(i+vec2(1.,0.)).x,f.x),mix(h2w(i+vec2(0.,1.)).x,h2w(i+1.).x,f.x),f.y);}
 float clw(vec2 p,float am){vec2 i=floor(p);float h=0.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 c=i+vec2(float(a),float(b)),r=h2w(c+7.);float R=.30+.45*r.y;if(fract(r.x*7.3+r.y*3.1)>am)continue;vec2 d=p-c-r;d.x*=.55+.45*fract(r.y*9.);h=max(h,sqrt(max(0.,1.-dot(d,d)/(R*R)))*(.5+.5*r.x));}return h;}`).replace('#include <map_fragment>',`#include <map_fragment>
 wh_=0.;wm_=0.;pd_=0.;float px_=length(fwidth(bp_.xz)),nr_=1.-smoothstep(.0014,.0050,px_);
 if(rl_>0.){float s=bu_.x,v=abs(bu_.y-.5);
  ${lg?'':'pd_=step(.045,s)*step(s,.200)*(step(v,.09)+step(.11,v)*step(v,.285))*step(.012,rl_);'}
  float n=n2w(bp_.xz*vec2(9.,13.)),e=smoothstep(.022,.040,rl_+.010*(n2w(bp_.xz*60.)-.5)),am=smoothstep(${lg?'.05,.12':'.215,.245'},s+.02*(n-.5))*smoothstep(${lg?'.93,.66':'.84,.56'},s+.10*(n-.5))*e;float pt_=n2w(bp_.xz*vec2(34.,26.)+3.)*.6+n2w(bp_.xz*vec2(85.,70.))*.4;am*=smoothstep(.18,.62,pt_*.75+n*.40)*.92;
  if(am>.01){vec2 g=bp_.xz+.007*vec2(n2w(bp_.zx*70.),n2w(bp_.xz*70.+5.));float a=clw(g*128.,am*.52),b=clw(g*250.+20.,am*.55),a1=.55+(n2w(bp_.xz*7.+3.)-.5)*1.6;mat2 r=mat2(cos(a1),-sin(a1),sin(a1),cos(a1));vec2 sg=r*bp_.xz;float st=smoothstep(.66-.20*am,.86,n2w(sg*vec2(45.,430.)))*am*smoothstep(.35,.6,n2w(sg*vec2(21.,60.)+9.));
   wh_=max(max(a,b*.5),st*.55);wm_=mix(am*.62,clamp(smoothstep(.0,.35,wh_)*.85+am*.12,0.,1.),nr_);float sh=mix(1.,mix(.72,1.06,smoothstep(.1,.8,wh_)),nr_),lt=smoothstep(.35,.7,dot(diffuseColor.rgb,vec3(.3,.55,.15)));diffuseColor.rgb*=1.-lt*mix(.30*am,.34*am*(1.-smoothstep(0.,.35,wh_)),nr_);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.80,.785,.73),vec3(.74,.72,.655),lt)*sh,wm_*mix(.88,.62,lt*(1.-nr_)));}}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.62,wm_);roughnessFactor=mix(roughnessFactor,.88,pd_);').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float b=wh_*.0030*nr_;if(pd_>.5){vec2 gg=abs(fract(vec2(bp_.x*88.+bp_.z*88.,bp_.x*88.-bp_.z*88.))-.5);b=-smoothstep(.36,.48,max(gg.x,gg.y))*.0016*nr_;}vec3 gx=vec3(dFdx(b),dFdy(b),0.),px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);vec3 sl=(gx.x*r1+gx.y*r2)*sign(dt)/max(abs(dt),1e-12);normal=normalize(normal-sl*min(1.,1.2/max(length(sl),1e-6)));}`).replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=(1.-.85*wm_)*(1.-pd_);')};m.customProgramCacheKey=()=>'wax3'+k;return m};
export function makeBoard(k,paint='sunset'){const S=shape(k),{B,L,W}=S,g=new T.BufferGeometry(),P=[],U=[],R=[],I=[],N=72,K=32,pw=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p);
 for(let i=0;i<=N;i++){const s=Math.min(.9992,i/N),w=Math.max(.0015,S.wid(s)),t=S.thk(s)+.003,y=S.rock(s);for(let j=0;j<K;j++){const a=j/K*6.2832,c=Math.cos(a),n=Math.sin(a),z=pw(c,B.rail)*w,e=Math.abs(z)/w;let x=(s-.46)*L;
   if(B.tail==='swallow'&&s<.10)x+=(1-s/.10)*.10*Math.max(0,1-e*1.7);
   const h=n>0?pw(n,.85)*t*.62*(1-S.dome*.62*c*c):pw(n,.7)*t*.38+.004*Math.cos(e*3.1);P.push(x,y+h,z);R.push(n>0?w-Math.abs(z):-1);U.push(s,n>0?.5+z/W*.92:-1)}}
 for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*K+j,b=i*K+(j+1)%K;I.push(a,a+K,b,b,a+K,b+K)}
 const c0=P.length/3;P.push(-.46*L+(B.tail==='swallow'?.10:0),S.rock(0)+.006,0);U.push(0,.5);R.push(-1);for(let j=0;j<K;j++)I.push(c0,j,(j+1)%K);
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('_rail',new T.Float32BufferAttribute(R,1));g.setIndex(I);g.computeVertexNormals();
 const cw=2048,ch=600,c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d'),A=ART[paint]||ART.sunset,X=s=>s*cw,Y=z=>ch*(.5+z/W*.92);let sd=k.length*7+3;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 x.fillStyle=A.base;x.fillRect(0,0,cw,ch);
 // a line that follows the outline, d meters in from the rail
 const inset=(d,a,b)=>{x.beginPath();for(const g of[1,-1])for(let i=0;i<=80;i++){const s=a+(b-a)*(g>0?i/80:1-i/80),z=g*Math.max(0,S.wid(s)-d);i||g<0?x.lineTo(X(s),Y(z)):x.moveTo(X(s),Y(z))}x.closePath()},fade=(a,b,...q)=>{const g=x.createLinearGradient(X(a),0,X(b),0);q.forEach(([p,c])=>g.addColorStop(p,c));return g};
 const fog=(a,n,col,al)=>{for(let i=0;i<n;i++){x.fillStyle=col;x.globalAlpha=al*rn();x.beginPath();x.arc(X(a+(rn()+rn()-1)*.10),rn()*ch,1+rn()*3,0,7);x.fill()}x.globalAlpha=1};
 if(paint==='lagoon'){ // resin poured by hand: darker where it pools, with lighter smoke pulled through it
  for(let i=0;i<150;i++){const a=rn()*cw,b=rn()*ch,r=60+rn()*220,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,rn()<.55?'rgba(8,74,92,.17)':'rgba(130,214,206,.15)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r)}
  x.lineCap='round';for(let i=0;i<34;i++){let a=rn()*cw,b=rn()*ch,h=rn()*.8-.4;x.strokeStyle=rn()<.6?'rgba(196,240,232,.10)':'rgba(4,50,66,.12)';x.lineWidth=5+rn()*20;x.beginPath();x.moveTo(a,b);for(let q=0;q<16;q++){h+=(rn()-.5)*.9;h*=.9;a+=34*Math.cos(h);b+=34*Math.sin(h);x.lineTo(a,b)}x.stroke()}
  inset(.030,.004,.985);x.strokeStyle='rgba(244,240,226,.95)';x.lineWidth=5;x.stroke()}
 else if(paint==='classic'){inset(.026,.004,.985);x.strokeStyle=A.c[0];x.lineWidth=9;x.stroke();inset(.036,.004,.985);x.strokeStyle=A.c[1];x.lineWidth=3;x.stroke();x.fillStyle=A.c[0];x.fillRect(X(.715),0,X(.016),ch);x.fillStyle=A.c[1];x.fillRect(X(.737),0,X(.005),ch)}
 else if(paint==='night'){x.fillStyle='#1c1f23';for(let i=0;i<cw;i+=12)for(let q=(i/12%2)*6;q<ch;q+=12)x.fillRect(i,q,6,6);x.fillStyle=A.c[0];x.beginPath();x.moveTo(X(.60),ch);x.lineTo(X(.70),0);x.lineTo(X(.712),0);x.lineTo(X(.612),ch);x.fill();x.fillStyle=A.c[1];x.beginPath();x.moveTo(X(.62),ch);x.lineTo(X(.72),0);x.lineTo(X(.80),0);x.lineTo(X(.70),ch);x.fill()}
 else{x.fillStyle=fade(.50,1,[0,'rgba(248,196,84,0)'],[.16,'#f8c454'],[.46,'#f08a30'],[.78,'#df4526'],[1,'#a81f2c']);x.fillRect(X(.5),0,X(.5),ch);fog(.555,900,'#f8c454',.8);x.fillStyle=fade(0,.16,[0,'#a81f2c'],[.55,'#e8742c'],[1,'rgba(248,196,84,0)']);x.fillRect(0,0,X(.16),ch);inset(.022,.004,.985);x.strokeStyle='rgba(38,30,34,.85)';x.lineWidth=2.5;x.stroke()}
 // the wooden stringer, and the name of the game where a shaper signs
 x.fillStyle=paint==='night'?'rgba(170,40,36,.9)':'rgba(120,88,52,.70)';x.fillRect(0,ch/2-3,cw,6);x.fillStyle=paint==='night'?'rgba(255,240,205,.35)':'rgba(255,240,205,.30)';x.fillRect(0,ch/2-1,cw,1.5);
 x.save();x.translate(X(k==='long'?.62:.66),ch/2);x.scale(1,-1);x.rotate(Math.PI/2);x.font='italic 700 74px Georgia,"Times New Roman",serif';x.textAlign='center';x.fillStyle=A.ink;x.fillText(SIGN,0,-26);x.restore();
 // the grip pad: grooved foam in three pieces with a kick at the tail
 if(k!=='long'){const a=X(.045),w=X(.155),kick=X(.030);for(const[z,h]of[[ch*.215,ch*.175],[ch*.410,ch*.180],[ch*.610,ch*.175]]){x.fillStyle='#15171a';x.beginPath();x.roundRect(a,z,w,h,14);x.fill();x.fillStyle='#0b0c0e';x.fillRect(a+kick,z+3,7,h-6)}}
 const tx=new T.CanvasTexture(c);tx.wrapT=T.RepeatWrapping;tx.repeat.y=-1;tx.offset.y=1;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const G=new T.Group();G.add(new T.Mesh(g,waxed(new T.MeshPhysicalMaterial({map:tx,roughness:.46,specularIntensity:.40,clearcoat:.42,clearcoatRoughness:.12,side:T.DoubleSide}),k)));
 const fm=new T.MeshPhysicalMaterial({color:0x14343c,roughness:.25,side:T.DoubleSide}),sh=new T.Shape();
 if(B.fins==='keel'){sh.moveTo(.06,0);sh.quadraticCurveTo(-.02,-.10,-.17,-.125);sh.quadraticCurveTo(-.13,-.05,-.15,0)}else{sh.moveTo(0,0);sh.quadraticCurveTo(-.04,-.09,-.115,-.115);sh.quadraticCurveTo(-.085,-.05,-.10,0)}
 const tl=-.46*L,F={thruster:[[tl+.29,1,1],[tl+.29,-1,1],[tl+.11,0,.95]],keel:[[tl+.25,1,1],[tl+.25,-1,1]],single:[[tl+.36,0,2.05]]}[B.fins];
 for(const[fx,sd,sc]of F){const s=fx/L+.46,f=new T.Mesh(new T.ShapeGeometry(sh,8),fm);f.position.set(fx,S.rock(s),sd*(S.wid(s)-.032));f.scale.setScalar(sc);f.rotation.x=-sd*.12;G.add(f)}
 G.traverse(o=>{o.castShadow=o.receiveShadow=true});G.userData.tx=tx;return G}
