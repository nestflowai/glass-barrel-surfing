// The wave pool. Made up: no real pool looks like this one. A fan-shaped basin with a wave engine at the narrow end and a beach at the wide end.
// The wave peaks in the middle and peels both ways, along the slanted sides, so either way you go you ride the full length of the pool.
// Everything about its shape lives here: the water shader, the ground and the walls all read the same numbers.
import * as T from 'three';
import {RUN,EX,WIDE,STEP} from './size.js';
import {works} from './works.js';
import {hall,hallA,HALL,HALLFN} from './hall.js';
import {spa,BEDS} from './spa.js';
import {DAP,HUE} from './flora.js';
import {EARTH} from './leaves.js';
import {ladders3D} from './ladder.js';
export const POOL={
 back:-236-EX,        // where the engine wall stands
 z0:-196-EX,w0:40,k:.80, // half as wide as this where the wave breaks, and how fast the sides open up toward the beach
 min:34,max:WIDE,
 run:RUN,          // meters a wave rolls after it breaks. The same for every size, so every size ends at the same beach
 deck:.95,deep:3.2};
const P=POOL,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const CX=-200; // the peak, on the beach's own map
export const half=z=>cl(P.w0+(z-P.z0)*P.k,P.min,P.max);
// how far inside the walls a spot is, in meters. Under zero is dry land
export const inside=(x,z)=>Math.min((half(z)-Math.abs(x-CX))*(z>P.z0-8&&half(z)<P.max?.78:1),z-P.back);
// the ladders: where each one meets the water's edge, and which way the deck lies. One in front of every planted bed, and two beside the wave machine
export const ladders=()=>{const L=[],q=Math.hypot(1,P.k);for(const s of[-1,1])for(let i=0;i<BEDS.n;i++){const z=BEDS.z0+i*BEDS.step;if(z<-36)L.push({x:CX+s*half(z),z,nx:s/q,nz:-P.k/q})}for(const s of[-1,1])L.push({x:CX+s*22,z:P.back,nx:0,nz:-1});return L};
export const depth=z=>Math.min(P.deep,Math.max(0,-z*.052+.02));
const F=x=>'('+x.toFixed(4)+')';
export const POOLFN=`uniform vec4 pool; // x: the peak in the world, z: 1 when this is the pool, w: 1 with the lights on
 float phw(float z){return clamp(${F(P.w0)}+(z-${F(P.z0)})*${F(P.k)},${F(P.min)},${F(P.max)});}
 float pin(vec2 p){return min((phw(p.y)-abs(p.x-pool.x))*.78,p.y-${F(P.back)});}
 float pdep(float z){return clamp(-z*.052+.02,.0,${F(P.deep)});}
 float pl_(float x,float w,float a){return 1.-smoothstep(w,w+a,abs(x));}
 // the lines on the floor. After dark they are strips of light
 float plines(vec2 p,float aa){float ax=abs(p.x-pool.x),q=(p.y-${F(P.z0)})*${F(P.k)},ln=0.;for(int i=0;i<3;i++){float o=(ax-q-${F(4)}+float(i)*13.)*.78;ln=max(ln,pl_(o,.16+.10*step(float(i),.5),aa)*min(1.,.34/aa));}ln*=smoothstep(${F(P.z0-6)},${F(P.z0+4)},p.y)*smoothstep(-16.,-22.,p.y);
  ln=max(ln,pl_(p.y-${F(P.z0-14)},.22,aa)*step(ax,26.));{float r=length(vec2(ax,p.y-${F(P.z0-14)}));ln=max(ln,pl_(r-7.,.12,aa));}return ln;}
 // light in the water at a spot on the floor: lamps in the walls, and the strips
 vec3 pglow(vec2 p,float s){float in_=max(pin(p),0.),l=abs(fract(p.y/9.)-.5)*9.,lobe=exp(-l*l/(1.2+in_*in_*.30)),w=1.15*exp(-in_/4.2)*lobe+.20*exp(-in_/26.);float ln=plines(p,s+.05),hz_=plines(p,s+1.7);float hue=smoothstep(-.35,.75,sin(p.y*.034+1.1)+.45*sin((p.x-pool.x)*.026));vec3 lc=mix(vec3(.05,.80,.86),vec3(.34,.20,1.10),hue);
   vec2 sc_=p/3.1,si=floor(sc_);float sh=fract(sin(dot(si,vec2(12.98,78.23)))*43758.5);vec2 so=fract(sc_)-.5-.34*vec2(fract(sh*17.)-.5,fract(sh*31.)-.5);float sr=length(so)*3.1,st=step(.45,sh)*(smoothstep(.16+s,.05,sr)*min(1.,.16/(s+.02))*2.6+.10*exp(-sr*1.7));
   return lc*w*1.5+mix(vec3(.60,1.,.95),lc*1.5,.45)*ln*1.5+lc*hz_*.34+vec3(.85,.95,1.)*st*step(.6,in_)+mix(vec3(.004,.085,.125),vec3(.030,.045,.150),hue);}
 // the floor: glass mosaic in fish scales (mosaic() below draws it once), two dark lines that fan out under the ride, and a deep blue border along the walls.
 // s: how much floor one pixel covers. gx, gy: the same, with its direction
 vec3 pfloor(vec2 p,float s,vec3 base,sampler2D mos,vec2 gx,vec2 gy){float in_=pin(p),aa=s+.01;vec3 m=textureGrad(mos,p*(1./9.6),gx*(1./9.6),gy*(1./9.6)).rgb,c=base*m;
  c=mix(c,vec3(.012,.095,.20)*(.55+.6*m.g),plines(p,aa)*.55);float bd=smoothstep(2.2+aa,2.2,in_);
  return mix(c,vec3(.045,.27,.40)*(.30+.95*m.g),bd*.85);}
 // how far a ray runs from o before it meets a wall. The basin is a narrow box that opens into a fan. k: 0 a side, 1 the engine wall
 float pexit(vec2 o,vec2 d,out float k){o.x-=pool.x;float tb=d.y<-1e-5?(${F(P.back)}-o.y)/d.y:1e4,ta=(${F(P.min)}*sign(d.x)-o.x)/(abs(d.x)<1e-5?1e-5:d.x),c=${F(P.w0)}-${F(P.z0)}*${F(P.k)},n1=c-o.x+${F(P.k)}*o.y,n2=c+o.x+${F(P.k)}*o.y,d1=d.x-${F(P.k)}*d.y,d2=-d.x-${F(P.k)}*d.y,t0=0.,t1=1e4;
  if(d1>1e-5)t1=min(t1,n1/d1);else if(d1<-1e-5)t0=max(t0,n1/d1);if(d2>1e-5)t1=min(t1,n2/d2);else if(d2<-1e-5)t0=max(t0,n2/d2);
  float e;if(abs(o.x)<${F(P.min)}){e=ta;if(t0<=e)e=max(e,t1);}else{e=t1;if(abs(o.x+d.x*e)<${F(P.min)})e=max(e,ta);}
  k=step(tb,e);return max(min(e,tb),.01);}
 // the walls under water: the same small glass tiles, darker toward the top, a white line at the edge, round lamps, and the gates of the engine at the narrow end
 vec3 pwall(vec3 p,float k,float s,vec3 base,sampler2D mos,vec2 gx,vec2 gy,out float lamp){float u=mix(p.z*1.28,p.x-pool.x,k),y=p.y;vec3 m=textureGrad(mos,vec2(u,y)*(1./9.6)+vec2(0.,.31),gx*(1./9.6),gy*(1./9.6)).rgb;float aa=s+.01;
  vec3 c=mix(base*vec3(1.02,1.05,1.02),vec3(.03,.20,.36),smoothstep(-1.05-aa,-1.05+aa,y)*.88)*(.42+.66*m);c=mix(c,vec3(.80,.86,.84)*(.6+.4*m.g),pl_(y+1.05,.06,aa)*min(1.,.1/aa));c=mix(c,vec3(.015,.075,.17)*(.5+.6*m.g),smoothstep(-.42-aa,-.42+aa,y)*.9);
  float g=(1.-smoothstep(.95,.95+aa,abs(fract(u/3.2)-.5)*3.2))*(1.-smoothstep(-.62-aa,-.62+aa,y))*k;c=mix(c,vec3(.006,.022,.035)*(1.+1.5*pl_(fract(y*4.)-.5,.12,aa*4.)),g*.94);
  vec2 q=vec2((fract(p.z/9.)-.5)*9.*1.28,y+1.55);c*=1.-.45*(1.-k)*pl_(abs(q.x)-5.76,.16,aa)*min(1.,.3/aa);float r=length(q);lamp=(1.-k)*(1.-smoothstep(.11,.11+aa,r))*min(1.,.14/aa);c=mix(c,vec3(.55,.62,.64),(1.-k)*pl_(r-.14,.025,aa)*min(1.,.05/aa));return c;}
`;
// the mosaic, 9.6 metres of it that repeat: tiles of ten centimetres laid in fish scales. Every tile has one color, picked by where its middle falls in the pattern and by a little chance
export const MOSAIC=`vec3 tile(vec2 p){vec2 i=floor(p*96.),c=(i+.5)/96.,q=c*vec2(4.,16.);vec2 hh=h2(i+3.);float h=hh.x,h_=hh.y,row=floor(q.y),r=9.,id=0.;
 for(int k=1;k>=0;k--){float y=row-float(k),o=mod(y,2.)*.5,x=floor(q.x-o+.5);vec2 d=vec2(q.x-o-x,(q.y-y)*.25);float l=length(d)*2.;if(l<=1.02&&l<r){r=l;id=h2(vec2(mod(x,4.),mod(y,16.))+9.).x;break;}}
 r+=(h-.5)*.05;vec3 w=vec3(1.00,1.02,1.00),a=vec3(.82,.98,.98),t=vec3(.60,.90,.92),b=vec3(.17,.52,.66),g=vec3(1.02,.90,.62);
 vec3 c_=r>.91?b:r>.80?t:r>.62?a:r>.54?t:r>.36?w:r>.27?a:mix(t,g,step(.6,id));c_=mix(c_,a,step(.90,h_)*.6);c_*=.88+.22*h;
 vec2 f=abs(fract(p*96.)-.5);return mix(c_,vec3(.66,.74,.74),smoothstep(.425,.47,max(f.x,f.y))*.75);}
void main(){vec3 c=vec3(0.);for(int y=0;y<3;y++)for(int x=0;x<3;x++)c+=tile(v+(vec2(x,y)-1.)/3072.);gl_FragColor=vec4(c/9.*.93,1.);}`;
// ---- the land around it. h gives the building blocks that every beach is made of
export const ground=(x,z)=>{const i=inside(x,z);
 const shore=z>-24&&Math.abs(x-CX)<P.max+8?-1.35+ss(-30,24,z)*2.45:P.deck;
 if(z>-24&&Math.abs(x-CX)<P.max)return shore;
 return i>0?-4:P.deck};
// everything built of straight pieces in the house: loungers, posts, beams, stone. Warm light finds it after dark
const boxes=({grp,mat})=>{const bx=new T.BoxGeometry(1,1,1).toNonIndexed(),P_=[],N_=[],C_=[],v=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),nm=new T.Matrix3();return{box:(cx,cy,cz,w,h,d,c,ry=0,rx=0)=>{m.compose(new T.Vector3(cx,cy,cz),q.setFromEuler(e.set(rx,ry,0,'YXZ')),new T.Vector3(w,h,d));nm.getNormalMatrix(m);const p=bx.attributes.position,n=bx.attributes.normal;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P_.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N_.push(v.x,v.y,v.z);C_.push(...c)}},
 done:()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));g.setAttribute('normal',new T.Float32BufferAttribute(N_,3));g.setAttribute('color',new T.Float32BufferAttribute(C_,3));grp.add(new T.Mesh(g,mat('attribute vec3 color;void main(){vc=color;nn=normal*vec3(sign(modelMatrix[0][0]),1.,1.);vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}','uniform vec4 pool;'+DAP+`float rn_(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec3 n=normalize(nn);float g=texture2D(cl,vec2(wp.x+wp.z*.7,wp.y*3.)*.31).g,h=texture2D(cl,wp.xz*.9+wp.y*.7).a,ins=step(abs(wp.x-pool.x),${F(WIDE+60)})*step(wp.z,119.);vec3 b=vc*(.84+.32*mix(g,h,.4)),V=normalize(cameraPosition-wp),em=vec3(0.);float d_=length(cameraPosition-wp),px=d_*.0012,gs_=0.;
  if(vc.b>vc.r*3.&&wp.y<.96){ // small glass tiles, no two the same, each set a hair crooked so that every one shines a little differently
   float u=dot(wp.xz,vec2(n.z,-n.x)),y=wp.y-.93,near=smoothstep(.040,.012,px);vec2 q=vec2(u,y)/.062,i=floor(q),e=abs(fract(q)-.5);float r1=rn_(i),r2=rn_(i+17.),r3=rn_(i+41.),big=rn_(floor(q/vec2(4.,3.))+7.);
   float tone=mix(.5,r1*.62+big*.38,near);vec3 a=vc*mix(.58,1.42,tone);a=mix(a,vc.b>.4?vec3(.30,.58,.58):vec3(.025,.11,.24),step(.86,r2)*.75*near);a=mix(a,vec3(.62,.70,.68)*(.8+.3*r1),smoothstep(.031+px,.031,abs(wp.y-.403))); // one pale row where the dark tiles end
   float gr=smoothstep(.425,.468,max(e.x,e.y))*near,grb=max(gr,(1.-near)*.13);b=mix(a*(1.-.30*(1.-near)*0.),vec3(.40,.46,.47)*(.75+.5*h),grb*.62);
   vec3 tn=vec3(n.z,0.,-n.x);n=normalize(n+((r3-.5)*.16*tn+vec3(0.,(r1-.5)*.16,0.))*near*(1.-gr)+(tn*sign(fract(q.x)-.5)*smoothstep(.36,.46,e.x)+vec3(0.,1.,0.)*sign(fract(q.y)-.5)*smoothstep(.36,.46,e.y))*.35*near*(1.-gr));gs_=1.-gr*.85;
   float w_=wp.y+(texture2D(cl,vec2(u*.09+t*.012,t*.02)).g-.5)*.16;b*=mix(.62,1.,smoothstep(.06,.17,w_)); // still wet where the water has just been
   // light the water throws up onto the wall, always moving
   vec2 cq=vec2(u*.19+t*.021,y*.42-t*.017);float c1=texture2D(cl,cq).g,c2=texture2D(cl,cq*1.7+vec2(-t*.031,.4)).a;float rip=pow(max(1.-abs(c1-c2)*5.5,0.),5.);em+=a*rip*exp(-max(wp.y,0.)*1.5)*(sc*.16*max(sun.y,.12)+amb*.55+night*vec3(.25,1.3,1.4));}
  else if(vc.r<.14&&abs(vc.r-vc.b)<.02&&vc.r>.05){ // dark stone, honed and a little worn, cut in slabs
   float al=abs(wp.z-(${F(P.back)}))<1.6?wp.x:wp.z*1.2806,m1=texture2D(cl,wp.xz*vec2(.17,.21)+wp.y*vec2(.13,.29)).g,m2=texture2D(cl,wp.xz*1.7+wp.y*2.3).a,m3=texture2D(cl,wp.xz*5.3+wp.y*6.1).g,sl=floor(al/1.25),jf=(.5-abs(fract(al/1.25)-.5))*1.25;
   b=mix(vec3(.052,.057,.061),vec3(.155,.160,.160),clamp(m1*.55+m2*.35+(rn_(vec2(sl,3.))-.5)*.35,0.,1.));b*=.80+.40*mix(.5,m3,smoothstep(.02,.004,px));b=mix(b,vec3(.24,.245,.24),smoothstep(.60,.72,m2)*smoothstep(.5,.65,m3)*.35);b*=1.-.65*(1.-smoothstep(.004,.010+px,jf))*min(1.,.012/px);
   float wt=smoothstep(.46,.60,m1*.6+m2*.4)*step(.4,n.y);b*=1.-.38*wt;n=normalize(n+(vec3(m2,.5,m3)-.5)*mix(.10,.02,wt));gs_=.30+.55*wt;}
  else if(vc.r>.33&&vc.r<.36&&vc.b>vc.r){float u=dot(wp.xz,vec2(n.z,-n.x)),br=texture2D(cl,vec2(u*.05,wp.y*9.)).g;b=vc*(.38+.42*br);gs_=1.6;}
  vec3 c=lit(b,n,mix(1.,dap(wp),ins))+em;
  if(gs_>0.){ // what shines in it: the bright roof above, dark green all around, the light water below
   vec3 R=reflect(-V,n);float fr=(.045+.955*pow(1.-max(dot(n,V),0.),5.))*gs_;if(gs_>1.5)fr=.30;vec3 hi=mix(fogC,amb*1.6,.35)*(1.-.75*night),lo=mix(vec3(.05,.085,.04)*(amb*1.6+sc*.05),hi,smoothstep(.10,.62,R.y+(g-.5)*.25)),wa_=vec3(.20,.46,.52)*(amb*.9+sc*.05)+night*vec3(.03,.32,.36);c=c*(1.-fr*.8)+mix(lo,wa_,smoothstep(.03,-.12,R.y))*fr+night*(gs_>1.5?vec3(.30,.27,.24):vec3(1.1,.66,.32))*fr*.22*smoothstep(.0,.35,R.y);c+=sc*pow(max(dot(R,sun),0.),140.)*.35*min(gs_,1.)*mix(1.,dap(wp),ins);}
  if(night>0.){c+=b*night*(gs_>1.5?vec3(.86,.80,.72):vec3(1.20,.72,.36))*(gs_>0.&&wp.y<.94?.62:1.)*mix(.05,.30+.75*exp(-max(wp.y-1.2,0.)*.22),max(ins,step(abs(wp.x-pool.x),9.)*step(wp.z,134.5)))*(.72+.38*n.y);if(vc.b>vc.r*1.5&&wp.y<.94)c+=b*night*vec3(.5,1.5,1.6)*.52;}
  if(vc.r>.985)c=mix(c,vec3(1.,.70,.38)*1.7,mix(.0,1.,night));hz(c);gl_FragColor=vec4(c,1.);}`)))}}};
// Only what the camera can see is drawn. Plants, trees and lamps are sorted into view one by one, the nearest first so they hide what is behind them,
// and again when the camera has moved a little. It hangs on a LOD because three.js hands that the camera just before it looks at the rest of the group
const LITE=55*55,seen=(grp,parts)=>{const L=[],m=new T.Matrix4(),pv=new T.Matrix4(),fr=new T.Frustum(),c=new T.Vector3(),d=new T.Vector3(),sp=new T.Sphere(),inv=new T.Matrix4(),lc=new T.Vector3(1e9),ld=new T.Vector3(),u=new T.Vector3(),lu=new T.Vector3(),H=grp.children.filter(q=>q.userData.show);let lp=0,lm=0;
 for(const q of[...grp.children]){if(!q.isInstancedMesh||q.count<20||(q.material.transparent&&!q.userData.sift)||q.count*(q.geometry.index||q.geometry.attributes.position).count/3<9000)continue;const g=q.geometry,n=q.count;if(!g.boundingSphere)g.computeBoundingSphere();const A=q.instanceMatrix.array.slice(),S=new Float32Array(n*4);
  for(let i=0;i<n;i++){m.fromArray(A,i*16);sp.copy(g.boundingSphere).applyMatrix4(m);S.set([sp.center.x,sp.center.y,sp.center.z,sp.radius],i*4)}q.instanceMatrix.setUsage(T.DynamicDrawUsage);const lo=g.userData.lite&&new T.InstancedMesh(g.userData.lite,q.material,n);if(lo){lo.instanceMatrix.setUsage(T.DynamicDrawUsage);lo.renderOrder=q.renderOrder;grp.add(lo)}L.push({q,lo,R2:g.userData.near||LITE,n,A,S,D:new Float32Array(n),O:Array.from({length:n},(_,i)=>i),K:Object.values(g.attributes).filter(a=>a.isInstancedBufferAttribute).map(a=>[a,a.array.slice(),a.itemSize])})}
 const o=new T.LOD();o.update=cam=>{for(const q of H)q.visible=q.userData.show(q.material.uniforms);pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(grp.matrixWorld);c.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv.copy(grp.matrixWorld).invert());d.set(cam.matrixWorld.elements[8],cam.matrixWorld.elements[9],cam.matrixWorld.elements[10]);u.set(cam.matrixWorld.elements[4],cam.matrixWorld.elements[5],cam.matrixWorld.elements[6]);
  const P_=cam.projectionMatrix.elements,p0=P_[0]+P_[5]*7;if(c.distanceToSquared(lc)<4&&d.dot(ld)>.9994&&u.dot(lu)>.9994&&Math.abs(p0-lp)<.02&&grp.matrixWorld.elements[0]===lm)return;lc.copy(c);ld.copy(d);lu.copy(u);lp=p0;lm=grp.matrixWorld.elements[0];
  fr.setFromProjectionMatrix(pv);const E=fr.planes,far=(x,y,z,r)=>{const t=Math.hypot(x-c.x,y-c.y,z-c.z)*.045+2.5+r;for(let k=0;k<4;k++){const e=E[k].normal;if(e.x*x+e.y*y+e.z*z+E[k].constant<-t)return true}return false};
  for(const p of parts){const b=p.geometry.boundingSphere;p.visible=!far(b.center.x,b.center.y,b.center.z,b.radius)}
  for(const{q,lo,R2,n,A,S,D,O,K}of L){let k=0;for(let i=0;i<n;i++){const j=i*4,x=S[j],y=S[j+1],z=S[j+2];if(far(x,y,z,S[j+3]))continue;D[i]=(x-c.x)**2+(y-c.y)**2+(z-c.z)**2;O[k++]=i}O.length=k;q.visible=k>0;if(lo)lo.visible=k>0;q.count=k;if(!k)continue;if(lo||!q.material.transparent)O.sort((a,b)=>D[a]-D[b]);let h=k;if(lo){h=0;while(h<k&&D[O[h]]<R2)h++;q.count=h;q.visible=h>0;lo.count=k-h;lo.visible=k>h}const M=q.instanceMatrix.array,M2=lo&&lo.instanceMatrix.array;for(let i=0;i<k;i++){const s=O[i]*16,R=i<h?M:M2,t=(i<h?i:i-h)*16;for(let e=0;e<16;e++)R[t+e]=A[s+e]}q.instanceMatrix.needsUpdate=true;if(lo)lo.instanceMatrix.needsUpdate=true;
   for(const[a,src,w]of K){for(let i=0;i<k;i++)for(let e=0;e<w;e++)a.array[i*w+e]=src[O[i]*w+e];a.needsUpdate=true}}};
 grp.add(o);grp.children.unshift(grp.children.pop())};
// corners that several triangles share exactly are worked out once, not once per triangle. The picture stays the same
function weld(g){const at=Object.values(g.attributes),n=g.attributes.position.count;if(g.index||n<900||at.some(a=>a.isInstancedBufferAttribute||!(a.array instanceof Float32Array)))return;
 const W=at.map(a=>a.itemSize),U=at.map(a=>new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length)),cap=1<<Math.ceil(Math.log2(n*2)),T_=new Int32Array(cap).fill(-1),ix=new Uint32Array(n),from=new Uint32Array(n);let m=0;
 const same=(a,b)=>{for(let k=0;k<U.length;k++)for(let e=0;e<W[k];e++)if(U[k][a*W[k]+e]!==U[k][b*W[k]+e])return false;return true};
 for(let i=0;i<n;i++){let h=0;for(let k=0;k<U.length;k++)for(let e=0;e<W[k];e++)h=Math.imul(h^U[k][i*W[k]+e],0x9E3779B1),h^=h>>>15;h&=cap-1;while(T_[h]>=0&&!same(from[T_[h]],i))h=h+1&cap-1;if(T_[h]<0){from[m]=i;T_[h]=m++}ix[i]=T_[h]}
 if(m>n*.8)return;at.forEach((a,k)=>{const w=W[k],o=new Float32Array(m*w);for(let i=0;i<m;i++)for(let e=0;e<w;e++)o[i*w+e]=a.array[from[i]*w+e];a.array=o;a.count=m});g.setIndex(new T.BufferAttribute(m<65536?new Uint16Array(ix):ix,1))}
export function land(h){const parts=[];const{grp,mat,box,add,inst,put,palm,leafy,plm,rr,rnd,fb,nz,crowd,cols,cap,cone,sph,mm,GL,block,setWl}=h;
 // which side of the pool, how far along it, and how far back from the edge
 const slope=Math.hypot(1,P.k),spot=(s,z,d)=>[CX+s*(half(z)+d*slope),z],ang=s=>-s*(Math.PI/2-Math.atan(P.k)); // the way the slanted side runs
 // ---- the ground: stone deck around the water, sand and dry grass behind it, dunes, and bare mountains far off
 // the land around Moose Creek: flat forest, a wide frozen river behind the pool, low wooded hills, and the Alaska Range far off behind the wave (made about three times taller than life, or the walls would hide it)
 const rmf=(x,z)=>{let q=0,w=1,a=.52,f=.00072;const wx=(nz(x*.0011+3,z*.0011)-.5)*520,wz=(nz(x*.0011+9,z*.0011+5)-.5)*520;x+=wx;z+=wz;for(let o=0;o<6;o++){let n=1-Math.abs(2*nz(x*f+o*7.3,z*f+o*3.1)-1);n=n*n*w;w=cl(n*1.9);q+=n*a;f*=2.07;a*=.53}return q};
 const gy=(x,z)=>{const dx=x-CX,dz=z+90+EX*.5,R=Math.hypot(dx,dz),c=-dz/(R+1),S=ss(-.05,.55,c);let y=P.deck-.02+ss(270+EX*1.2,620+EX*1.2,R)*3*(fb(x*.0055,z*.0055)-.34);const o=ss(1000,2500,R);if(o>0)y+=o*(1-.72*S)*(26+330*Math.pow(fb(x*.00105+5,z*.00105+2),1.5));const m=ss(2900,3900,R)*S;if(m>0)y+=m*(330+rmf(x*1.35,z*1.35)*900);return y};
 {const pos=[],ix=[],na=440,nr=180;for(let j=0;j<=nr;j++){const f=j/nr,R=8+Math.pow(f,2.5)*4300+f*330;for(let i=0;i<na;i++){const a=i/na*6.28318,x=CX+Math.cos(a)*R,z=-120-EX*.5+Math.sin(a)*R,o=ss(520,2600,R);pos.push(x,gy(x,z),z)}}
  for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const a=j*na+i,b=j*na+(i+1)%na;ix.push(a,b,a+na,b,b+na,a+na)}
  // the beach at the shallow end
  const b0=pos.length/3,nx=60,nzz=24;for(let j=0;j<=nzz;j++)for(let i=0;i<=nx;i++){const x=CX+(i/nx*2-1)*P.max,z=-28+j/nzz*52;pos.push(x,z>23?P.deck-.02:ground(x,z)+.10*(nz(x*.4,z*.4)-.5)*ss(2,10,z),z)}
  for(let j=0;j<nzz;j++)for(let i=0;i<nx;i++){const a=b0+j*(nx+1)+i,b=a+nx+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();const kind=new Float32Array(pos.length/3);kind.fill(1,b0);g.setAttribute('kind',new T.BufferAttribute(kind,1));
  // cut like a cake with three rings, so that ground behind the camera is not drawn
  const cut=[],W_=11,qn=(ix.length-nx*nzz*6)/6;for(let i=0;i<3*W_;i++)cut[i]=[];for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const k=(j*na+i)*6,r=j<48?0:j<104?1:2,p=r*W_+(r?Math.floor(i/na*W_):0);for(let e=0;e<6;e++)cut[p].push(ix[k+e])}for(let k=qn*6;k<ix.length;k++)cut[0].push(ix[k]);
  const gm=mat('attribute float kind;centroid varying vec2 vq;void main(){vc=vec3(kind,0.,0.);vu=vq=position.xz;nn=normal*vec3(sign(modelMatrix[0][0]),1.,1.);vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',POOLFN+`
   centroid varying vec2 vq; // where the deck really is in this pixel: seen edge on, the middle of the pixel can lie far off it, and then deck shows up inside the pool as a white line
   float riv(vec2 p){float w=p.y+760.+sin(p.x*.0021)*170.+sin(p.x*.0057+1.)*60.,k=texture2D(cl,p*.0016).g;return smoothstep(120.,100.,abs(w)+(k-.5)*130.)*smoothstep(.30,.36,k+abs(w)*.0004+.06);}
   void main(){float in_=min(pin(vq),24.-vq.y);if(vc.x<.5&&in_>0.)discard;float d=length(cameraPosition-wp),px=d*.0016;vec3 n=normalize(nn);if(n.y<0.)n=-n;
   float f=texture2D(cl,vu*.011).r,g=texture2D(cl,vu*.06).g,h=texture2D(cl,vu*.31).a,k=texture2D(cl,vu*.004).r;
   vec3 sand_=mix(vec3(.66,.52,.36),vec3(.78,.66,.49),g)*(.86+.28*h);float wet=vc.x*smoothstep(.55,.0,wp.y+(g-.5)*.4);
   if(vc.x>.5){vec3 c=sand_*mix(1.,.42,wet);float foot=smoothstep(.50,.72,texture2D(cl,vu*.45).b)*(1.-wet);c*=1.-.22*foot;c=lit(c,normalize(n+(vec3(g,0.,h)-.5)*.3),1.);if(wet>.05)c+=fogC*.5*wet*pow(1.-max(dot(n,normalize(cameraPosition-wp)),0.),4.);hz(c);gl_FragColor=vec4(c,1.);return;}
   float hi=hin(vu);if(hi<.3){vec3 c; // deep snow, dark forest of spruce and bare birch, a frozen river, and rock only on the far range
    float b0=texture2D(cl,vec2(vu.x*.013+vu.y*.006,vu.y*.030)).g,up=wp.y,far=smoothstep(300.,900.,d);vec2 w1=vec2(vu.x+vu.y*.35,up);float b1=texture2D(cl,vu*.0031+up*.0009).g,b2=texture2D(cl,vec2(vu.x*.0080+vu.y*.0052,up*.0046)).a,b3=texture2D(cl,vec2(vu.x*.021-vu.y*.017,up*.012)).g;
    float dr_=texture2D(cl,vec2(vu.x*.021+vu.y*.009,vu.y*.055-vu.x*.006)).r;vec3 sn=mix(vec3(.55,.62,.72),vec3(.76,.79,.83),clamp(b0*.5+h*.25+dr_*.5-.1,0.,1.));float st=n.y+(b1-.5)*.30+(b2-.5)*.42+(b3-.5)*.26,rv=riv(vu),bare=smoothstep(.74,.58,st)*smoothstep(150.,260.,up);vec3 rk=mix(vec3(.040,.044,.052),vec3(.135,.130,.135),b2*.6+b3*.5);
    float tl=smoothstep(300.,190.,up+(b1-.5)*150.)*smoothstep(${F(430+EX)},${F(760+EX)},length(vu-vec2(pool.x,${F(-90-EX*.5)})))*smoothstep(.27,.36,b1*.5+f*.5)*(1.-rv);float tt=texture2D(cl,vu*.045).a*.6+texture2D(cl,vu*.11).g*.4;vec3 tre=mix(mix(vec3(.020,.032,.028),vec3(.098,.086,.080),smoothstep(.42,.60,b2)),vec3(.30,.34,.38),smoothstep(.56,.80,tt));sn=mix(sn,mix(vec3(.72,.76,.82),vec3(.40,.50,.58),smoothstep(.56,.70,b0)),rv);
    // the path from the house to the plane, and the runway it stands on
    float zz=vu.y-${F(HALL.zf)},pc=sin(zz*.017)*14.*clamp((zz-16.)/60.,0.,1.),pa=smoothstep(2.9,2.3,abs(vu.x-pool.x-pc)+(g-.5)*1.2)*step(0.,zz)*smoothstep(222.,214.,zz),rn=smoothstep(17.,14.5,abs((vu.x-pool.x-58.)*.765-(zz-92.)*.644)+(g-.5)*3.)*smoothstep(170.,150.,abs((vu.x-pool.x-58.)*.644+(zz-92.)*.765));sn*=1.-.13*max(pa,rn*.8)*(.6+.8*h);
    vec3 s2=mix(mix(sn,rk,bare),tre,tl*.92);vec3 bn=normalize(n+(vec3(b0*.6+dr_*.9,.25,g*.6+b0*.6)-.5)*.75*(1.-far*.8)+(vec3(b1,.5,b2)-.5)*smoothstep(30.,160.,up)*1.15+(vec3(b3,.5,b2)-.5)*bare*.7);float sun_=max(dot(bn,sun),0.);
    c=s2*(sc*.318*sun_*mix(vec3(1.),vec3(1.06,1.,.92),sun_)+amb*(.80+.35*bn.y)*mix(vec3(.88,1.06,1.40),vec3(1.),sun_)*1.15);
    if(night>0.){float ho=max(-hi-1.,0.);c+=s2*night*(vec3(1.05,.58,.25)*(.95*exp(-ho*.075)+.16*exp(-ho*.016))+vec3(.05,.32,.36)*.35*exp(-ho*.03)+vec3(.016,.066,.052)*1.7*(.4+.6*bn.y));
     float lz=(fract((zz-24.)/14.+.5)-.5)*14.;if(zz>10.&&zz<215.){float lx=abs(vu.x-pool.x-pc)-3.6;c+=s2*vec3(1.1,.66,.30)*1.5*exp(-(lx*lx+lz*lz)*.10);}}
    hz(c);{float rg=smoothstep(2500.,3300.,length(vu-vec2(pool.x,${F(-90-EX*.5)})))*smoothstep(60.,240.,up);c*=mix(vec3(1.),vec3(.26,.46,.76),rg*mix(1.,.42,smoothstep(360.,800.,up+(b1-.5)*260.)));} // miles of cold air turn the foot of the range blue
    gl_FragColor=vec4(c,1.);return;}
   // from the water out: a curb of dark stone, planks of warm wood, a path of pale stone, then dark earth under the plants
   float ow=-in_,front=step(22.,vu.y)*step(abs(vu.x-pool.x),${F(P.max)}),back=step(vu.y,${F(P.back)}),al=mix(vu.y*1.2806,vu.x,max(front,back));if(back>.5)ow=max(${F(P.back)}-vu.y,ow);float w0=front*22.;
   vec3 slate=mix(vec3(.050,.055,.058),vec3(.105,.110,.112),h*.6+g*.4);
   float bi=floor(ow/.165),bf=abs(fract(ow/.165)-.5)*.165,a2=al+h1_(vec2(bi,3.))*4.,bj=floor(a2/3.8),be=abs(fract(a2/3.8)-.5)*3.8,near_=smoothstep(.16,.03,px);float gap=max(1.-smoothstep(0.,.007+px,.0825-bf),(1.-smoothstep(0.,.007+px,1.9-be)))*min(1.,.011/(px+.004));float id=h1_(vec2(bi,bj));
   float gr_=texture2D(cl,vec2(al*.045+id*7.,ow*1.9)).g*.6+texture2D(cl,vec2(al*.17+id*3.,ow*5.3)).a*.4;vec3 wood=mix(vec3(.225,.112,.047),vec3(.43,.245,.115),clamp(mix(.5,id,near_)*.55+gr_*.62-.05,0.,1.));wood*=1.-.72*gap;wood*=.86+.26*f;
   vec2 q=vec2(al,ow)/vec2(1.8,.9);q.x+=.5*mod(floor(q.y),2.);vec2 e=abs(fract(q)-.5)*vec2(1.8,.9);float jn=max(1.-smoothstep(.0,.012+px,.9-e.x),1.-smoothstep(.0,.012+px,.45-e.y))*min(1.,.02/(px+.01));float i2=h1_(floor(q)+31.);
   vec3 trav=mix(vec3(.46,.40,.32),vec3(.60,.545,.455),i2*.5+.5*texture2D(cl,vec2(al*.05+i2*3.,ow*.9)).g)*(.90+.18*h);trav*=1.-.4*jn;
   vec3 earth=vec3(.04);if(ow>w0+16.6&&back<.5){earth=soil(px,g,h,ow-w0-16.72);earth=mix(vec3(.105,.108,.108)*(.8+.4*h),earth,smoothstep(w0+16.84-px,w0+16.84+px,ow));earth*=mix(.55,1.,smoothstep(0.,.10,abs(ow-w0-16.86)));} // a low edge of dark stone keeps the bark off the path
   float e1=w0+.95+front*.0,wd=smoothstep(e1-px,e1+px,ow),tv=smoothstep(w0+11.5-px,w0+11.5+px,ow),so_=smoothstep(w0+16.72-px,w0+16.72+px,ow);
   vec3 c=mix(slate,wood,wd);c=mix(c,trav,max(tv,back*wd));c=mix(c,earth,so_*(1.-back));float sm_=smoothstep(w0-1.5,w0+1.,ow+(g-.5)*4.);if(front>.5)c=mix(sand_,c,sm_);else sm_=1.;
   float spl=smoothstep(3.4,.3,ow+(g-.5)*2.6)*(1.-front);c*=mix(1.,.60,spl*wd);float glo=mix(.10,.34,spl)*mix(1.,.5,tv)*(1.-so_)*sm_;
   // plants throw broken shade on everything near them
   float bz=abs(fract((vu.y+${F(190+EX)})/13.4+.5)-.5)*13.4*1.28,bd=length(vec2(bz/4.9,(ow-7.6)/2.2)),nr_=max(smoothstep(1.9,.95,bd)*(1.-front),smoothstep(w0+11.,w0+17.5,ow));float ls=mix(1.,smoothstep(.34,.62,texture2D(cl,(wp.xz+sun.xz*2.)*.14).g*.6+texture2D(cl,(wp.xz+sun.xz*2.)*.37).a*.4)*.8+.2,nr_*.85);
   float hq=huez(vu);vec3 em=vec3(0.);
   if(night>0.){ // low lamps in the floor, the colored light of the water, and the warm light of the house
    float rw=ow<w0+6.?w0+1.35:w0+11.9;vec2 lq=vec2((fract(al/4.27)-.5)*4.27,ow-rw);float r_=length(lq);float on=(1.-back)*(1.-so_)*max(1.-front,step(w0+6.,ow));em+=vec3(1.,.80,.55)*smoothstep(.075+px,.055,r_)*min(1.,.075/(px+.02))*3.2*on;
    em+=c*vec3(1.25,.74,.36)*(1.7*exp(-r_*r_*1.1)*on+.34)+c*mix(vec3(.10,.95,1.),vec3(.55,.35,1.25),hq)*1.5*exp(-max(ow,0.)*.33)*(1.-front)+c*vec3(1.25,.70,.32)*2.1*exp(-max(vu.y-${F(P.back)},0.)*.035)*back;em*=night;}
   c=lit(c,normalize(n+(vec3(g,0.,h)-.5)*mix(.05,.4,so_)),dap(wp)*ls);c*=mix(1.,.80+.20*ls,1.);c+=em*(.5+.5*ls);
   {vec3 V=normalize(cameraPosition-wp);float fr=pow(1.-max(dot(n,V),0.),4.),k2=texture2D(cl,vu*vec2(.09,.21)).g;c+=(fogC*.55+amb*.4+vec3(.55,.32,.14)*night*.6)*fr*glo*1.6*(.6+.8*k2);}
   hz(c);gl_FragColor=vec4(c,1.);}`
   .replace('void main()',HALLFN()+DAP+HUE+EARTH+'float h1_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n   void main()'));for(const[i,c]of cut.entries())if(c.length){const q=new T.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(c);const b=new T.Box3(),v=new T.Vector3();for(const e of c)b.expandByPoint(v.fromArray(pos,e*3));q.boundingSphere=new T.Sphere();b.getCenter(q.boundingSphere.center);let r=0;for(const e of c)r=Math.max(r,v.fromArray(pos,e*3).distanceTo(q.boundingSphere.center));q.boundingSphere.radius=r;const o=new T.Mesh(q,gm);o.renderOrder=.5+i*.001;grp.add(o);parts.push(o)}}
 // ---- the walls: glass tile, dark at the waterline and light above it, under a curb of dark stone
 const own=boxes(h),W0=[.115,.40,.47],TL=[.05,.20,.30],zs=P.z0+(P.min-P.w0)/P.k,ze=P.z0+(P.max-P.w0)/P.k;
 for(const s of[-1,1]){const run=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),ry=-Math.atan2(z1-z0,x1-x0),nx=(z1-z0)/L,nz_=-(x1-x0)/L,k=Math.sign(nx*s)||1,ox=nx*k*.25,oz=nz_*k*.25,cx=(x0+x1)/2+ox,cz=(z0+z1)/2+oz;own.box(cx,-1.35,cz,L,3.5,.5,TL,ry);own.box(cx,.66,cz,L,.54,.5,W0,ry);own.box(cx+ox*.5,P.deck+.03,cz+oz*.5,L+.4,.12,.95,[.105,.110,.112],ry)};
  run(CX+s*P.min,P.back,CX+s*P.min,zs);run(CX+s*P.min,zs,CX+s*P.max,ze);run(CX+s*P.max,ze,CX+s*P.max,23)}
 // the wall where the waves come out: nine deep mouths behind steel slats, tile between them, the same curb on top
 {const b=P.back,X=P.min,L=2*X+.5,st=[.34,.36,.375],y0=-.55,y1=.52,mid=(y0+y1)/2,hh=y1-y0;own.box(CX,(y0-3.1)/2,b-.25,L,y0+3.1,.5,TL);own.box(CX,.725,b-.25,L,.41,.5,W0);own.box(CX,P.deck+.03,b-.375,L,.12,.95,[.105,.110,.112]);own.box(CX,-.02,b-1.0,L,1.2,.1,[.010,.013,.015]);
  const pier=(x0,x1)=>{const w=x1-x0,x=CX+(x0+x1)/2;own.box(x,(y0+.40)/2,b-.45,w,.40-y0,.9,TL);own.box(x,(.40+y1)/2,b-.45,w,y1-.40,.9,W0)};
  for(let i=0;i<9;i++){const x=-28+i*7;pier(i?x-4.7:-X-.25,x-2.3);own.box(CX+x,y1+.02,b+.02,4.72,.06,.10,st);own.box(CX+x,y0,b+.02,4.72,.06,.10,st);for(const e of[-1,1])own.box(CX+x+e*2.33,mid,b+.02,.06,hh+.06,.10,st);for(const e of[-.78,.78])own.box(CX+x+e,mid,b-.10,.045,hh,.06,st);for(let j=0;j<6;j++)own.box(CX+x,y0+(j+.5)*hh/6,b-.16,4.57,.020,.17,st,0,.62);for(const e of[-1,1])own.box(CX+x+e*2.29,mid,b-.50,.02,hh,.92,[.010,.013,.015])}pier(30.3,X+.25);
  // a long trough of the same stone holds the plants behind it
  own.box(CX,P.deck+.24,b-3.35,182,.50,.24,[.105,.110,.112]);own.box(CX,P.deck+.24,b-6.25,182,.50,.24,[.105,.110,.112]);own.box(CX,P.deck+.18,b-4.8,182,.44,2.7,[.042,.034,.022])}
 ladders3D(h,ladders());h={...h,box:own.box};works({...h,spot,ang});hall({...h,gy});spa({...h,spot,ang});own.done();for(const q of grp.children){if(q.userData.ro)q.renderOrder=q.userData.ro;if(q.isMesh)weld(q.geometry)}seen(grp,parts);
 setWl(x=>P.z0+(Math.min(P.max-6,Math.max(P.min+1,Math.abs(x-CX)))-P.w0)/P.k);}
