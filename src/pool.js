// The wave pool. Made up: no real pool looks like this one. A fan-shaped basin with a wave engine at the narrow end and a beach at the wide end.
// The wave peaks in the middle and peels both ways, along the slanted sides, so either way you go you ride the full length of the pool.
// Everything about its shape lives here: the water shader, the ground and the walls all read the same numbers.
import * as T from 'three';
import {works} from './works.js';
import {hall,hallA,HALL,HALLFN} from './hall.js';
import {spa,BEDS} from './spa.js';
import {DAP,HUE} from './flora.js';
export const POOL={
 back:-236,        // where the engine wall stands
 z0:-196,w0:40,k:.80, // half as wide as this where the wave breaks, and how fast the sides open up toward the beach
 min:34,max:176,
 run:150,          // meters a wave rolls after it breaks. The same for every size, so every size ends at the same beach
 deck:.95,deep:2.3};
const P=POOL,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const CX=-200; // the peak, on the beach's own map
export const half=z=>cl(P.w0+(z-P.z0)*P.k,P.min,P.max);
// how far inside the walls a spot is, in meters. Under zero is dry land
export const inside=(x,z)=>Math.min((half(z)-Math.abs(x-CX))*(z>P.z0-8&&half(z)<P.max?.78:1),z-P.back);
export const depth=z=>Math.min(P.deep,Math.max(0,-z*.052+.02));
const F=x=>'('+x.toFixed(4)+')';
export const POOLFN=`uniform vec4 pool; // x: the peak in the world, z: 1 when this is the pool, w: 1 with the lights on
 float phw(float z){return clamp(${F(P.w0)}+(z-${F(P.z0)})*${F(P.k)},${F(P.min)},${F(P.max)});}
 float pin(vec2 p){return min((phw(p.y)-abs(p.x-pool.x))*.78,p.y-${F(P.back)});}
 float pdep(float z){return clamp(-z*.052+.02,.0,${F(P.deep)});}
 float pl_(float x,float w,float a){return 1.-smoothstep(w,w+a,abs(x));}
 // the floor: pale plaster in big slabs, two dark lines that fan out under the ride, and a band of small tiles along the walls. s: how much floor one pixel covers
 // the lines on the floor. After dark they are strips of light
 float plines(vec2 p,float aa){float ax=abs(p.x-pool.x),q=(p.y-${F(P.z0)})*${F(P.k)},ln=0.;for(int i=0;i<3;i++){float o=(ax-q-${F(4)}+float(i)*13.)*.78;ln=max(ln,pl_(o,.16+.10*step(float(i),.5),aa)*min(1.,.34/aa));}ln*=smoothstep(${F(P.z0-6)},${F(P.z0+4)},p.y)*smoothstep(-16.,-22.,p.y);
  ln=max(ln,pl_(p.y-${F(P.z0-14)},.22,aa)*step(ax,26.));{float r=length(vec2(ax,p.y-${F(P.z0-14)}));ln=max(ln,pl_(r-7.,.12,aa));}return ln;}
 // light in the water at a spot on the floor: lamps in the walls, and the strips
 vec3 pglow(vec2 p,float s){float in_=max(pin(p),0.),l=abs(fract(p.y/9.)-.5)*9.,lobe=exp(-l*l/(1.2+in_*in_*.30)),w=1.15*exp(-in_/4.2)*lobe+.20*exp(-in_/26.);float ln=plines(p,s+.05),hz_=plines(p,s+1.7);float hue=smoothstep(-.35,.75,sin(p.y*.034+1.1)+.45*sin((p.x-pool.x)*.026));vec3 lc=mix(vec3(.05,.80,.86),vec3(.34,.20,1.10),hue);
   vec2 sc_=p/3.1,si=floor(sc_);float sh=fract(sin(dot(si,vec2(12.98,78.23)))*43758.5);vec2 so=fract(sc_)-.5-.34*vec2(fract(sh*17.)-.5,fract(sh*31.)-.5);float sr=length(so)*3.1,st=step(.45,sh)*(smoothstep(.16+s,.05,sr)*min(1.,.16/(s+.02))*2.6+.10*exp(-sr*1.7));
   return lc*w*1.5+mix(vec3(.60,1.,.95),lc*1.5,.45)*ln*1.5+lc*hz_*.34+vec3(.85,.95,1.)*st*step(.6,in_)+mix(vec3(.004,.085,.125),vec3(.030,.045,.150),hue);}
 vec3 pfloor(vec2 p,float s,vec3 base,sampler2D n){float ax=abs(p.x-pool.x),in_=pin(p),aa=s+.01;
  vec3 c=base*(.90+.20*textureLod(n,p*.05,2.).r+.06*(textureLod(n,p*.4,1.+log2(1.+s*20.)).g-.5));
  vec2 g=abs(fract(p/5.+.5)-.5)*5.;float jn=max(pl_(g.x,.03,aa),pl_(g.y,.03,aa))*min(1.,.06/aa*1.6);c*=1.-.05*jn;
  float ln=plines(p,aa);
  c=mix(c,vec3(.012,.095,.20),ln*.46);
  float bd=smoothstep(2.2+aa,2.2,in_);vec2 tq=abs(fract(p/.34)-.5);float tl=smoothstep(.40,.47,max(tq.x,tq.y))*smoothstep(.10,.02,s);float th=fract(sin(dot(floor(p/.34),vec2(12.98,78.23)))*43758.5);c=mix(c,mix(vec3(.03,.22,.33),vec3(.08,.42,.50),mix(.5,th,smoothstep(.25,.05,s)))*(1.-.35*tl),bd*.85);
  return c;}
`;
// ---- the land around it. h gives the building blocks that every beach is made of
export const ground=(x,z)=>{const i=inside(x,z);
 const shore=z>-20&&Math.abs(x-CX)<P.max+8?-1.35+ss(-30,24,z)*2.45:P.deck;
 if(z>-24&&Math.abs(x-CX)<P.max)return shore;
 return i>0?-4:P.deck};
// everything built of straight pieces in the house: loungers, posts, beams, stone. Warm light finds it after dark
const boxes=({grp,mat})=>{const bx=new T.BoxGeometry(1,1,1).toNonIndexed(),P_=[],N_=[],C_=[],v=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),nm=new T.Matrix3();return{box:(cx,cy,cz,w,h,d,c,ry=0,rx=0)=>{m.compose(new T.Vector3(cx,cy,cz),q.setFromEuler(e.set(rx,ry,0,'YXZ')),new T.Vector3(w,h,d));nm.getNormalMatrix(m);const p=bx.attributes.position,n=bx.attributes.normal;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P_.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N_.push(v.x,v.y,v.z);C_.push(...c)}},
 done:()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));g.setAttribute('normal',new T.Float32BufferAttribute(N_,3));g.setAttribute('color',new T.Float32BufferAttribute(C_,3));grp.add(new T.Mesh(g,mat('attribute vec3 color;void main(){vc=color;nn=normal*vec3(sign(modelMatrix[0][0]),1.,1.);vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}','uniform vec4 pool;'+DAP+`void main(){vec3 n=normalize(nn);float g=texture2D(cl,vec2(wp.x+wp.z*.7,wp.y*3.)*.31).g,h=texture2D(cl,wp.xz*.9+wp.y*.7).a,ins=step(abs(wp.x-pool.x),236.)*step(wp.z,119.);vec3 b=vc*(.84+.32*mix(g,h,.4));vec3 c=lit(b,n,mix(1.,dap(wp),ins));
  if(night>0.){c+=b*night*vec3(1.20,.72,.36)*mix(.05,.30+.75*exp(-max(wp.y-1.2,0.)*.22),max(ins,step(abs(wp.x-pool.x),9.)*step(wp.z,134.5)))*(.72+.38*n.y);if(vc.b>vc.r*1.5&&wp.y<.9)c+=b*night*vec3(.9,2.2,2.3)*.9;}
  if(vc.r>.985)c=mix(c,vec3(1.,.70,.38)*1.7,mix(.0,1.,night));hz(c);gl_FragColor=vec4(c,1.);}`)))}}};
// plants, trees and frames in six slices around the middle of the pool, so that what stands behind the camera is not drawn
const sectors=grp=>{const m=new T.Matrix4(),v=new T.Vector3();for(const q of[...grp.children]){if(!q.isInstancedMesh||q.count<20||q.material.transparent||q.count*(q.geometry.index||q.geometry.attributes.position).count/3<9000)continue;const S=[[],[],[],[],[],[]];for(let i=0;i<q.count;i++){q.getMatrixAt(i,m);v.setFromMatrixPosition(m);S[Math.min(5,Math.floor((Math.atan2(v.z+120,v.x-CX)/6.2832+.5)*6))].push(i)}
 for(const L of S)if(L.length){const n=new T.InstancedMesh(q.geometry,q.material,L.length);L.forEach((j,i)=>{q.getMatrixAt(j,m);n.setMatrixAt(i,m)});n.renderOrder=q.renderOrder;n.computeBoundingSphere();n.boundingSphere.radius+=3;n.userData.cull=1;grp.add(n)}grp.remove(q);q.dispose()}};
export function land(h){const{grp,mat,box,add,inst,put,palm,leafy,plm,rr,rnd,fb,nz,crowd,cols,cap,cone,sph,mm,GL,block,setWl}=h;
 // which side of the pool, how far along it, and how far back from the edge
 const slope=Math.hypot(1,P.k),spot=(s,z,d)=>[CX+s*(half(z)+d*slope),z],ang=s=>-s*(Math.PI/2-Math.atan(P.k)); // the way the slanted side runs
 // ---- the ground: stone deck around the water, sand and dry grass behind it, dunes, and bare mountains far off
 // a wide white valley, then the mountains: sharp ridges that split into smaller ones, and one very big peak far behind the wave
 const rmf=(x,z)=>{let q=0,w=1,a=.52,f=.00072;const wx=(nz(x*.0011+3,z*.0011)-.5)*520,wz=(nz(x*.0011+9,z*.0011+5)-.5)*520;x+=wx;z+=wz;for(let o=0;o<6;o++){let n=1-Math.abs(2*nz(x*f+o*7.3,z*f+o*3.1)-1);n=n*n*w;w=cl(n*1.9);q+=n*a;f*=2.07;a*=.53}return q};
 const gy=(x,z)=>{const R=Math.hypot(x-CX,z+90),o=ss(640,2100,R),b=Math.hypot(x-CX-620,z+3050)/1250,big=Math.max(0,1-b);let y=P.deck-.02+ss(270,620,R)*20*(fb(x*.0055,z*.0055)-.34);if(o>0)y+=o*(30+rmf(x,z)*(640+520*ss(1500,3300,R))+big*big*1150*(.72+.5*rmf(x*1.6,z*1.6)));return y};
 {const pos=[],ix=[],na=440,nr=180;for(let j=0;j<=nr;j++){const f=j/nr,R=8+Math.pow(f,2.5)*4300+f*330;for(let i=0;i<na;i++){const a=i/na*6.28318,x=CX+Math.cos(a)*R,z=-120+Math.sin(a)*R,o=ss(520,2600,R);pos.push(x,gy(x,z),z)}}
  for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const a=j*na+i,b=j*na+(i+1)%na;ix.push(a,b,a+na,b,b+na,a+na)}
  // the beach at the shallow end
  const b0=pos.length/3,nx=60,nzz=24;for(let j=0;j<=nzz;j++)for(let i=0;i<=nx;i++){const x=CX+(i/nx*2-1)*P.max,z=-28+j/nzz*52;pos.push(x,z>23?P.deck-.02:ground(x,z)+.10*(nz(x*.4,z*.4)-.5)*ss(2,10,z),z)}
  for(let j=0;j<nzz;j++)for(let i=0;i<nx;i++){const a=b0+j*(nx+1)+i,b=a+nx+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();const kind=new Float32Array(pos.length/3);kind.fill(1,b0);g.setAttribute('kind',new T.BufferAttribute(kind,1));
  grp.add(new T.Mesh(g,mat('attribute float kind;centroid varying vec2 vq;void main(){vc=vec3(kind,0.,0.);vu=vq=position.xz;nn=normal*vec3(sign(modelMatrix[0][0]),1.,1.);vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',POOLFN+`
   centroid varying vec2 vq; // where the deck really is in this pixel: seen edge on, the middle of the pixel can lie far off it, and then deck shows up inside the pool as a white line
   void main(){float in_=min(pin(vq),24.-vq.y);if(vc.x<.5&&in_>0.)discard;float d=length(cameraPosition-wp),px=d*.0016;vec3 n=normalize(nn);if(n.y<0.)n=-n;
   float f=texture2D(cl,vu*.011).r,g=texture2D(cl,vu*.06).g,h=texture2D(cl,vu*.31).a,k=texture2D(cl,vu*.004).r;
   vec3 sand_=mix(vec3(.66,.52,.36),vec3(.78,.66,.49),g)*(.86+.28*h);float wet=vc.x*smoothstep(.55,.0,wp.y+(g-.5)*.4);
   if(vc.x>.5){vec3 c=sand_*mix(1.,.42,wet);float foot=smoothstep(.50,.72,texture2D(cl,vu*.45).b)*(1.-wet);c*=1.-.22*foot;c=lit(c,normalize(n+(vec3(g,0.,h)-.5)*.3),1.);if(wet>.05)c+=fogC*.5*wet*pow(1.-max(dot(n,normalize(cameraPosition-wp)),0.),4.);hz(c);gl_FragColor=vec4(c,1.);return;}
   // from the water out: a curb of dark stone, planks of warm wood, a path of pale stone, then dark earth under the plants
   float ow=-in_,front=step(22.,vu.y)*step(abs(vu.x-pool.x),${F(P.max)}),back=step(vu.y,${F(P.back)}),al=mix(vu.y*1.2806,vu.x,max(front,back));if(back>.5)ow=max(${F(P.back)}-vu.y,ow);float w0=front*22.;
   vec3 slate=mix(vec3(.050,.055,.058),vec3(.105,.110,.112),h*.6+g*.4);
   float bi=floor(ow/.165),bf=abs(fract(ow/.165)-.5)*.165,a2=al+h1_(vec2(bi,3.))*4.,bj=floor(a2/3.8),be=abs(fract(a2/3.8)-.5)*3.8,near_=smoothstep(.16,.03,px);float gap=max(1.-smoothstep(0.,.007+px,.0825-bf),(1.-smoothstep(0.,.007+px,1.9-be)))*min(1.,.011/(px+.004));float id=h1_(vec2(bi,bj));
   float gr_=texture2D(cl,vec2(al*.045+id*7.,ow*1.9)).g*.6+texture2D(cl,vec2(al*.17+id*3.,ow*5.3)).a*.4;vec3 wood=mix(vec3(.225,.112,.047),vec3(.43,.245,.115),clamp(mix(.5,id,near_)*.55+gr_*.62-.05,0.,1.));wood*=1.-.72*gap;wood*=.86+.26*f;
   vec2 q=vec2(al,ow)/vec2(1.8,.9);q.x+=.5*mod(floor(q.y),2.);vec2 e=abs(fract(q)-.5)*vec2(1.8,.9);float jn=max(1.-smoothstep(.0,.012+px,.9-e.x),1.-smoothstep(.0,.012+px,.45-e.y))*min(1.,.02/(px+.01));float i2=h1_(floor(q)+31.);
   vec3 trav=mix(vec3(.46,.40,.32),vec3(.60,.545,.455),i2*.5+.5*texture2D(cl,vec2(al*.05+i2*3.,ow*.9)).g)*(.90+.18*h);trav*=1.-.4*jn;
   vec3 earth=mix(vec3(.045,.060,.020),vec3(.095,.135,.040),smoothstep(.35,.65,g*.5+h*.5))*(.7+.6*h);
   float e1=w0+.95+front*.0,wd=smoothstep(e1-px,e1+px,ow),tv=smoothstep(w0+11.5-px,w0+11.5+px,ow),so_=smoothstep(w0+16.6,w0+16.9,ow+(g-.5)*.8);
   vec3 c=mix(slate,wood,wd);c=mix(c,trav,max(tv,back*wd));c=mix(c,earth,so_*(1.-back));float sm_=smoothstep(w0-1.5,w0+1.,ow+(g-.5)*4.);if(front>.5)c=mix(sand_,c,sm_);else sm_=1.;
   float spl=smoothstep(3.4,.3,ow+(g-.5)*2.6)*(1.-front);c*=mix(1.,.60,spl*wd);float glo=mix(.10,.34,spl)*mix(1.,.5,tv)*(1.-so_)*sm_;
   // plants throw broken shade on everything near them
   float bz=abs(fract((vu.y+190.)/13.4+.5)-.5)*13.4*1.28,bd=length(vec2(bz/4.9,(ow-7.6)/2.2)),nr_=max(smoothstep(1.9,.95,bd)*(1.-front),smoothstep(w0+11.,w0+17.5,ow));float ls=mix(1.,smoothstep(.34,.62,texture2D(cl,(wp.xz+sun.xz*2.)*.14).g*.6+texture2D(cl,(wp.xz+sun.xz*2.)*.37).a*.4)*.8+.2,nr_*.85);
   float hq=huez(vu);vec3 em=vec3(0.);
   if(night>0.){ // low lamps in the floor, the colored light of the water, and the warm light of the house
    float rw=ow<w0+6.?w0+1.35:w0+11.9;vec2 lq=vec2((fract(al/4.27)-.5)*4.27,ow-rw);float r_=length(lq);float on=(1.-back)*(1.-so_)*max(1.-front,step(w0+6.,ow));em+=vec3(1.,.80,.55)*smoothstep(.075+px,.055,r_)*min(1.,.075/(px+.02))*3.2*on;
    em+=c*vec3(1.25,.74,.36)*(1.7*exp(-r_*r_*1.1)*on+.34)+c*mix(vec3(.10,.95,1.),vec3(.55,.35,1.25),hq)*1.5*exp(-max(ow,0.)*.33)*(1.-front)+c*vec3(1.25,.70,.32)*2.1*exp(-max(vu.y-${F(P.back)},0.)*.035)*back;em*=night;}
   float hi=hin(vu);if(hi<.3){ // deep snow outside, bare rock where it is too steep to hold, dark forest on the lower slopes
    float b0=texture2D(cl,vec2(vu.x*.013+vu.y*.006,vu.y*.030)).g,up=wp.y,far=smoothstep(300.,900.,d);vec2 w1=vec2(vu.x+vu.y*.35,up);float b1=texture2D(cl,vu*.0031+up*.0009).g,b2=texture2D(cl,vec2(vu.x*.0080+vu.y*.0052,up*.0046)).a,b3=texture2D(cl,vec2(vu.x*.021-vu.y*.017,up*.012)).g;
    float dr_=texture2D(cl,vec2(vu.x*.021+vu.y*.009,vu.y*.055-vu.x*.006)).r;vec3 sn=mix(vec3(.55,.62,.72),vec3(.76,.79,.83),clamp(b0*.5+h*.25+dr_*.5-.1,0.,1.));float st=n.y+(b1-.5)*.30+(b2-.5)*.42+(b3-.5)*.26,bare=smoothstep(.70,.54,st)*smoothstep(20.,120.,up);vec3 rk=mix(vec3(.040,.044,.052),vec3(.135,.130,.135),b2*.6+b3*.5);
    float tl=smoothstep(330.,190.,up+(b1-.5)*170.)*smoothstep(24.,60.,up)*smoothstep(.40,.56,b1*.45+b0*.3+f*.3)*smoothstep(.60,.80,n.y);float tt=texture2D(cl,vu*.045).a*.6+texture2D(cl,vu*.11).g*.4;vec3 tre=mix(vec3(.018,.032,.028),vec3(.30,.34,.38),smoothstep(.52,.74,tt));
    // the path from the house to the plane, and the runway it stands on
    float zz=vu.y-${F(HALL.zf)},pc=sin(zz*.017)*14.*clamp((zz-16.)/60.,0.,1.),pa=smoothstep(2.9,2.3,abs(vu.x-pool.x-pc)+(g-.5)*1.2)*step(0.,zz)*smoothstep(222.,214.,zz),rn=smoothstep(17.,14.5,abs((vu.x-pool.x-58.)*.765-(zz-92.)*.644)+(g-.5)*3.)*smoothstep(170.,150.,abs((vu.x-pool.x-58.)*.644+(zz-92.)*.765));sn*=1.-.13*max(pa,rn*.8)*(.6+.8*h);
    vec3 s2=mix(mix(sn,rk,bare),tre,tl*.92);vec3 bn=normalize(n+(vec3(b0*.6+dr_*.9,.25,g*.6+b0*.6)-.5)*.75*(1.-far*.8)+(vec3(b1,.5,b2)-.5)*smoothstep(30.,160.,up)*1.15+(vec3(b3,.5,b2)-.5)*bare*.7);float sun_=max(dot(bn,sun),0.);
    c=s2*(sc*.318*sun_*mix(vec3(1.),vec3(1.06,1.,.92),sun_)+amb*(.80+.35*bn.y)*mix(vec3(.88,1.06,1.40),vec3(1.),sun_)*1.15);
    if(night>0.){float ho=max(-hi-1.,0.);c+=s2*night*(vec3(1.05,.58,.25)*(.95*exp(-ho*.075)+.16*exp(-ho*.016))+vec3(.05,.32,.36)*.35*exp(-ho*.03)+vec3(.016,.066,.052)*1.7*(.4+.6*bn.y));
     float lz=(fract((zz-24.)/14.+.5)-.5)*14.;if(zz>10.&&zz<215.){float lx=abs(vu.x-pool.x-pc)-3.6;c+=s2*vec3(1.1,.66,.30)*1.5*exp(-(lx*lx+lz*lz)*.10);}}
    hz(c);gl_FragColor=vec4(c,1.);return;}
   c=lit(c,normalize(n+(vec3(g,0.,h)-.5)*mix(.05,.4,so_)),dap(wp)*ls);c*=mix(1.,.80+.20*ls,1.);c+=em*(.5+.5*ls);
   {vec3 V=normalize(cameraPosition-wp);float fr=pow(1.-max(dot(n,V),0.),4.),k2=texture2D(cl,vu*vec2(.09,.21)).g;c+=(fogC*.55+amb*.4+vec3(.55,.32,.14)*night*.6)*fr*glo*1.6*(.6+.8*k2);}
   hz(c);gl_FragColor=vec4(c,1.);}`
   .replace('void main()',HALLFN()+DAP+HUE+'float h1_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n   void main()'))))}
 // ---- the walls: blue tile at the waterline, white stone on top
 const W0=[.15,.155,.158],TL=[.062,.21,.30],zs=P.z0+(P.min-P.w0)/P.k,ze=P.z0+(P.max-P.w0)/P.k;
 for(const s of[-1,1]){const run=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),ry=-Math.atan2(z1-z0,x1-x0),nx=(z1-z0)/L,nz_=-(x1-x0)/L,k=Math.sign(nx*s)||1,ox=nx*k*.25,oz=nz_*k*.25,cx=(x0+x1)/2+ox,cz=(z0+z1)/2+oz;box(cx,-1.35,cz,L,3.5,.5,TL,ry);box(cx,.66,cz,L,.54,.5,W0,ry);box(cx+ox*.5,P.deck+.03,cz+oz*.5,L+.4,.12,.95,[.105,.110,.112],ry)};
  run(CX+s*P.min,P.back,CX+s*P.min,zs);run(CX+s*P.min,zs,CX+s*P.max,ze);run(CX+s*P.max,ze,CX+s*P.max,23)}
 const own=boxes(h);h={...h,box:own.box};works({...h,spot,ang});hall({...h,gy});spa({...h,spot,ang});own.done();sectors(grp);
 setWl(x=>P.z0+(Math.min(P.max-6,Math.max(P.min+1,Math.abs(x-CX)))-P.w0)/P.k);}
