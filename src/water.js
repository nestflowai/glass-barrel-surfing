import * as T from 'three';import {table,tableJob,NA,NU,AMIN,AMAX,R,TLAND} from './profile.js';import {SKYFN,SX} from './sky.js';
export const NX=460,XA=6,XK=Math.asinh(900/6);
const tb=table();
const ftex=d=>{const t=new T.DataTexture(d,NU,NA,T.RGBAFormat,T.FloatType);t.needsUpdate=true;return t};
export const f=x=>'('+x.toFixed(5)+')';
// ---- the same surface, for the surfer, the camera and the spray (JavaScript side)
export const W={fat:0,thick:1,cast:1,pv:8,land:TLAND,H:4,c:8.86,Vp:8.4,xp:0,zc:0,t:0,xm:-4e3,xs:1,mo:0,lx:0,ls:0,get g(){return Math.sqrt(this.H/9.81)}};
let job=null; // the next wave's shape is worked out while the surfer paddles, so that nothing stops when it is needed
export const prepare=(fat,thick,cast)=>{job={k:[fat,thick,cast].join(),it:tableJob(fat,thick,cast),out:null}};
export const prepTick=ms=>{if(!job||job.out)return;const t=performance.now();while(performance.now()-t<ms){const r=job.it.next();if(r.done){job.out=r.value;break}}};
export const reshape=(fat,thick=1,cast=1)=>{if(Math.abs(fat-W.fat)+Math.abs(thick-W.thick)+Math.abs(cast-W.cast)<.01)return false;let n;if(job&&job.k===[fat,thick,cast].join()){while(!job.out)prepTick(50);n=job.out;job=null}else n=table(fat,thick,cast);tb.pos.set(n.pos);tb.vis.set(n.vis);W.fat=fat;W.thick=thick;W.cast=cast;W.land=TLAND+(.45-TLAND)*fat;return true};
const cl=(x,a,b)=>Math.min(b,Math.max(a,x));
// every wave starts as a peak at xm and breaks away from it to both sides: fold() makes one side the mirror of the other
export const fold=x=>{const q=x-W.xm;return q>200?x:W.xm+Math.sqrt(q*q+W.xs*W.xs)};
export const phase=x=>{const X=fold(x);return cl((W.xp-X)/W.Vp/W.g+wob(X-W.xm),AMIN,AMAX)};
const wob=x=>.16*Math.sin(x*.21)+.10*Math.sin(x*.47+1.3);
export const bend=x=>{const d=fold(x)-W.xp;return d>0?-.010*d*d/(1+d/45):-.004*d*d/(1-d/30)*-.5};
export function surf(x,u,o){ // world point for (x, row u)
 const a=(phase(x)-AMIN)/(AMAX-AMIN)*(NA-1),j=Math.min(NA-2,Math.floor(a)),fa=a-j,b=cl(u,0,1)*(NU-1),i=Math.min(NU-2,Math.floor(b)),fb=b-i,p=tb.pos;
 const g=c=>{const q=(jj,ii)=>p[(jj*NU+ii)*4+c];return(q(j,i)*(1-fb)+q(j,i+1)*fb)*(1-fa)+(q(j+1,i)*(1-fb)+q(j+1,i+1)*fb)*fa};
 o.set(x,g(1)*W.H,W.zc+bend(x)+g(0)*W.H);o.s=g(2);return o}
// how high the water stands at a spot on the map: the highest sheet there. For anyone who is not riding the face
export function level(x,z){const a=(phase(x)-AMIN)/(AMAX-AMIN)*(NA-1),j=Math.min(NA-2,Math.floor(a)),k=a-j,p=tb.pos,q=(z-W.zc-bend(x))/W.H,j0=j*NU*4,j1=j0+NU*4;let best=-9,z0=0,y0=0;
 for(let i=0;i<NU;i++){const o=i*4,zz=p[j0+o]*(1-k)+p[j1+o]*k,yy=p[j0+o+1]*(1-k)+p[j1+o+1]*k;if(i&&(q-z0)*(q-zz)<=0&&zz!==z0){const y=y0+(yy-y0)*(q-z0)/(zz-z0);if(y>best)best=y}z0=zz;y0=yy}
 return best<-8?0:best*W.H}
// f: 0 = bottom of the face, 1 = the crest; below 0 is the flat water in front, one unit = one face length
export function rowAt(x,f){const a=(phase(x)-AMIN)/(AMAX-AMIN)*(NA-1),j=Math.min(NA-2,Math.floor(a)),k=a-j,p=tb.pos,S=i=>p[(j*NU+i)*4+2]*(1-k)+p[((j+1)*NU+i)*4+2]*k;
 const iT=Math.round(R[1]*(NU-1)),iC=Math.round(R[2]*(NU-1)),s0=S(iT),L=S(iC)-s0,s=s0+f*L;let i=f<0?iT:iT;if(f<0){while(i>1&&S(i)>s)i--}else{while(i<iC&&S(i+1)<s)i++}
 const A=S(i),B=S(i+1);rowAt.L=L;return Math.min(R[2]+.02,(i+Math.min(1,Math.max(0,(s-A)/(B-A||1))))/(NU-1))}
export const TRAIL=1024,TRX=.12;
export function makeWater(tx,sky,day){
 const g=new T.BufferGeometry(),pos=new Float32Array((NX+1)*NU*3),idx=new Uint32Array(NX*(NU-1)*6);let k=0;
 for(let i=0;i<=NX;i++)for(let j=0;j<NU;j++){pos[k++]=i/NX*2-1;pos[k++]=j/(NU-1);pos[k++]=0}
 k=0;for(let i=0;i<NX;i++)for(let j=0;j<NU-1;j++){const a=i*NU+j,b=a+NU;idx[k++]=a;idx[k++]=b;idx[k++]=a+1;idx[k++]=b;idx[k++]=b+1;idx[k++]=a+1}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(idx,1));
 const trail=new T.DataTexture(new Float32Array(TRAIL*4),TRAIL,1,T.RGBAFormat,T.FloatType);trail.needsUpdate=true;
 const U={prof:{value:ftex(tb.pos)},vis:{value:ftex(tb.vis)},skyT:{value:sky.tex},sx:SX,foamT:{value:tx.foam},rip:{value:tx.ripple},cl:{value:tx.cloud},chopT:{value:tx.chop},trail:{value:trail},trail0:{value:0},
  xf:{value:0},xp:{value:0},xm:{value:-4e3},xs:{value:1},mo:{value:0},zc:{value:0},H:{value:4},c:{value:8.86},Vp:{value:8.4},g:{value:.64},t:{value:0},shore:{value:0},lag:{value:0},land:{value:TLAND},fat:{value:0},throwK:{value:1},plume:{value:.7},
  sun:{value:day.sun},sc:{value:day.sunColor},deep:{value:day.deep},shal:{value:day.shallow},absb:{value:day.absorb},fogC:{value:day.fog},fogK:{value:day.fogK},sand:{value:day.sand},clr:{value:0},rfy:{value:.6},surfer:{value:new T.Vector4(0,-99,0,0)},brd:{value:new T.Vector4(1,0,0,-1)},brs:{value:new T.Vector2(.245,1.98)},rain:{value:0},ov:{value:0},chop:{value:1},rough:{value:.5},fw:{value:1}};
 const VS=`precision highp float;precision highp sampler2D;
 uniform sampler2D prof,vis,cl;uniform float xf,xp,zc,H,Vp,g,t,shore,land,fat,throwK,rough,xm,xs,mo;uniform vec4 surfer,brd;uniform vec2 brs;
 varying vec3 wp,nn,tx_,bt;varying vec4 q0;varying vec4 q1;varying float vfoam;flat varying vec3 day;uniform vec3 sun;${SKYFN}
 float wob(float x){return .16*sin(x*.21)+.10*sin(x*.47+1.3);}
 float fold(float x){float q=x-xm;return q>200.?x:xm+sqrt(q*q+xs*xs);}
 float ph(float x){float X=fold(x);return clamp((xp-X)/Vp/g+wob(X-xm),${f(AMIN)},${f(AMAX)});}
 float bend(float x){float d=fold(x)-xp;return d>0.?-.010*d*d/(1.+d/45.):.002*d*d/(1.-d/30.);}
 vec4 tb(sampler2D s,float a,int i){float b=(a-${f(AMIN)})/${f(AMAX-AMIN)}*${f(NA-1)};int j=min(int(floor(b)),${NA-2});return mix(texelFetch(s,ivec2(i,j),0),texelFetch(s,ivec2(i,j+1),0),b-float(j));}
 // the shape itself is blended through four neighbours, so the roof of the barrel has no folds in it
 vec4 tc(sampler2D s,float a,int i){float b=(a-${f(AMIN)})/${f(AMAX-AMIN)}*${f(NA-1)};int j=min(int(floor(b)),${NA-2});float k=b-float(j);vec4 p0=texelFetch(s,ivec2(i,max(j-1,0)),0),p1=texelFetch(s,ivec2(i,j),0),p2=texelFetch(s,ivec2(i,j+1),0),p3=texelFetch(s,ivec2(i,min(j+2,${NA-1})),0);
  return p1+.5*k*(p2-p0+k*(2.*p0-5.*p1+4.*p2-p3+k*(3.*(p1-p2)+p3-p0)));}
 vec3 P(float x,vec4 p){return vec3(x,p.y*H,zc+bend(x)+p.x*H);}
 void main(){float x=xf+${f(XA)}*sinh(position.x*${f(XK)});int i=int(position.y*${f(NU-1)}+.5);float a=ph(x);
  vec4 p=tc(prof,a,i);vec3 w=P(x,p);int ia=max(i-1,0),ib=min(i+1,${NU-1});
  vec3 du=P(x,tc(prof,a,ib))-P(x,tc(prof,a,ia));float e=.06+abs(x-xf)*.02;vec3 dx=P(x+e,tc(prof,ph(x+e),i))-P(x-e,tc(prof,ph(x-e),i));
  vec3 n=normalize(cross(dx,du));if(length(cross(du,dx))<1e-7)n=vec3(0,1,0);
  float u=position.y;float M=zc+mo-p.z*H; // where this water was before the wave picked it up
  // whitewater: white, and rough in shape
  float bore=smoothstep(land-.05,land+1.1,a)*smoothstep(${f(R[1]*.75)},${f(R[1]+.03)},u)*(1.-smoothstep(${f(R[5]-.02)},${f(R[5]+.10)},u));
  float inside=step(u,${f(R[4]-.015)})*(1.-smoothstep(land+1.5+fat*1.6,land+2.8+fat*1.6,a));bore*=1.-inside;
  float age=max(a-land,0.);
  float l1=smoothstep(${f(R[4]-.05)},${f(R[4]+.02)},u)*(1.-smoothstep(${f(R[4]+.05)},${f(R[5]+.02)},u))*smoothstep(.12,1.1,a);
  // thrown-up water where the lip lands
  float zl=p.x-1.75*throwK;float spl=exp(-zl*zl*2.2)*smoothstep(land-.1,land+.25,a)*(1.-smoothstep(land+1.2,land+3.2,a))*step(u,${f(R[1]+.01)})*(1.-fat);
  vec3 nq=vec3(x,w.y,w.z-t*2.);
  float n1=textureLod(cl,vec2(x*.045+t*.05,(w.z-zc)*.05+w.y*.07-t*.17),0.).r,n2=textureLod(cl,vec2(x*.15-t*.08,(w.z-zc)*.14+w.y*.16+t*.31),0.).g,n3=textureLod(cl,vec2(x*.36,(w.z-zc)*.3+w.y*.33-t*.5),0.).g;
  float bump=(n1-.5)*1.5+(n2-.5)*.95+(n3-.5)*.55;
  float dsp=max(bump*mix(.36,.20,smoothstep(${f(R[4])},${f(R[5])},u))*(1.-.45*fat)+.05,-.01-.4*smoothstep(land+2.8,land+4.4,a));w+=n*bore*dsp*smoothstep(3.,15.,distance(cameraPosition,w))*H*.62*mix(1.,.7,smoothstep(3.,9.,age))*(1.+fat*.7);
  w.y+=spl*H*(.03+.11*smoothstep(0.,.8,n1-.25+(n2-.5)*.7));
  // the lip is torn, and each tear belongs to the water it is in: it falls with it (te = when that water left the crest)
  {float te=t-p.x/throwK*g*step(${f(R[2])},u),tm=smoothstep(${f(R[2]+.02)},${f(R[4]-.02)},u)*(1.-smoothstep(${f(R[4]+.02)},${f(R[5]-.01)},u))*smoothstep(.10,.8,a);
   float k1=textureLod(cl,vec2(x*.13,te*.62),0.).a,k2=textureLod(cl,vec2(x*.37+.4,te*1.7),0.).a,k3=textureLod(cl,vec2(x*.9,te*4.1),0.).g;float top=step(${f(R[4]-.004)},u);
   float nc=smoothstep(3.,15.,distance(w,cameraPosition));if(nc<1.){k1=mix(textureLod(cl,vec2(x*.11,te*.40),3.).r,k1,nc);k2=mix(textureLod(cl,vec2(x*.31+.4,te*.95),3.2).r,k2,nc);} // up close, only tears the mesh can draw as curves; the fine ones are cut pixel by pixel
w+=vec3(0.,-.62,1.)*tm*tm*((k1-.45)*mix(.24,.34,nc)+(k2-.45)*mix(.09,.30,nc)+(k3-.45)*.20*tm*nc)*H*min(1.,a)*mix(1.,.95,fat);
   w+=n*top*smoothstep(${f(R[5])},${f(R[4]+.03)},u)*smoothstep(.15,.9,a)*max(0.,(k1-.40)*.13+(k2-.42)*.12*nc+(k3-.45)*.09*nc)*H*(1.-.4*fat);}
  w+=vec3(0,-.4,1.)*l1*((n3-.5)*(.10+fat*.10)+(n2-.5)*fat*.16)*H*smoothstep(${f(R[4]+.09)},${f(R[4])},u);
  // the very top is never a clean line: wind lifts it into small peaks
  {float cr=exp(-pow((u-${f(R[5])})/.030,2.))+.8*exp(-pow((u-${f(R[4]+.03)})/.030,2.))*smoothstep(.1,.8,a);float j1=textureLod(cl,vec2(x*.09+t*.05,t*.05),0.).a,j2=textureLod(cl,vec2(x*.31-t*.10,.3+t*.08),0.).a;w.y+=cr*smoothstep(-2.6,-.4,a)*((j1-.42)*.05+(j2-.42)*.06)*H;}
  // the board presses the water down under it, so a curved face never swallows the middle of a straight board
  if(brd.w>=0.){vec3 bq=w-surfer.xyz;if(dot(bq,bq)<9.){float al=dot(bq,brd.xyz);vec3 bu=normalize(n*(n.y<0.?-1.:1.)-brd.xyz*dot(n*(n.y<0.?-1.:1.),brd.xyz)),lt=cross(brd.xyz,bu);float hb=dot(bq,bu)+.05;
   w-=bu*max(hb,0.)*smoothstep(brs.x+.40,brs.x+.08,abs(dot(bq,lt)))*smoothstep(brs.y*.62+.25,brs.y*.62-.1,abs(al))*smoothstep(.75,.40,hb)*step(u,${f(R[2])});}}
  // small swell in front and behind
  float flatw=1.-smoothstep(${f(R[1]*.5)},${f(R[1])},u)*(1.-smoothstep(${f(R[5])},${f(R[5]+.14)},u));
  flatw*=mix(.10,1.,smoothstep(.8,6.,length(vec2(x,w.z)-surfer.xz)));
  {float ch=max(0.,rough-.75);if(ch>0.){float s1=textureLod(cl,vec2(x*.010+t*.004,M*.016+t*.013),0.).a,s2=textureLod(cl,vec2(x*.022-t*.006,M*.030+t*.02),0.).a;float e2=1.-abs(s1-.5)*4.;w.y+=flatw*ch*(max(-.4,e2)*.52+(s2-.5)*.95);}}
  w.y+=flatw*mix(.55,1.25,smoothstep(.2,1.3,rough))*(.16*sin(M*.33+t*.7+x*.06)+.10*sin(x*.31-M*.21+t*1.1)+.22*(textureLod(cl,vec2(x,M)*.011,0.).r-.5));
  // the last row toward land reaches all the way to the sand, so there is never a gap to look into
  if(i==0){float z1=shore+16.;if(z1>w.z){M+=z1-w.z;w.z=z1;w.y=0.;n=vec3(0.,1.,0.);}}
  // and the first row out to sea reaches the horizon, also when the wave itself has sunk to nothing
  if(i==${NU-1}){float z2=zc-1200.;if(z2<w.z){M+=z2-w.z;w.z=z2;w.y=0.;n=vec3(0.,1.,0.);}}
  wp=w;nn=n;tx_=normalize(dx);bt=normalize(du+vec3(0,1e-6,0));q0=vec4(a,u,M,p.w*H);q1=vec4(tb(vis,a,i).xy,spl,p.z);vfoam=max(bore,spl);
  day=sky(vec3(0.,1.,0.),5.)*.6+sky(normalize(vec3(sun.x,.3,sun.z)),6.)*.25+sky(normalize(vec3(-sun.x,.3,-sun.z)),6.)*.25;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
 const FS=`precision highp float;precision highp sampler2D;
 varying vec3 wp,nn,tx_,bt;varying vec4 q0;varying vec4 q1;varying float vfoam;flat varying vec3 day;
 uniform sampler2D foamT,rip,cl,trail,chopT;uniform float xp,zc,H,c,Vp,g,t,shore,lag,trail0,fogK,land,fat;uniform vec3 sun,sc,deep,shal,absb,fogC,sand;uniform vec4 surfer,brd;uniform vec2 brs;uniform float clr,rfy,ov,rain,chop,rough,fw;${SKYFN}
 vec2 rp(vec2 p){return texture2D(rip,p).xy;}
 float lg(vec2 p){vec2 x=dFdx(p),y=dFdy(p);return .25*log2(dot(x,x)*dot(y,y)+1e-24);} // how fine a detail one pixel can show here
 void main(){
  // how fast the water's own coordinates change across the screen, worked out once. With these, detail is only fetched where it shows
  vec2 bw=vec2(wp.x,wp.z-zc+wp.y*1.1-t*1.6),lc=vec2(wp.x,-max((wp.z-zc)/H,0.)*g*5.);float Lq=lg(vec2(wp.x,q0.z)),Lb=lg(bw),Ll=lg(lc);
  float a=q0.x,u=q0.y,M=q0.z,thick=q0.w,see=q1.x,lip=q1.y;vec3 V=cameraPosition-wp;float dist=length(V);V/=dist;
  vec3 N=normalize(nn),Tx=normalize(tx_),B=normalize(bt);
  // the rest of the swell: long low lines behind the wave and in front of it, seen from a distance and from the air
  float swq=wp.z*.105-t*.72+1.5*sin(wp.x*.0052+wp.z*.0013)+.7*sin(wp.x*.0131+2.),swg=.35+.65*smoothstep(-.6,.7,sin(wp.z*.0147-t*.05+wp.x*.0021)),swf=smoothstep(45.,150.,dist)*smoothstep(1.2*H+14.,3.*H+46.,abs(wp.z-zc))*(1.-smoothstep(${f(R[1])},${f(R[1]+.05)},u)*(1.-smoothstep(${f(R[5])},${f(R[5]+.03)},u)))*smoothstep(4.,40.,shore-wp.z)*(lag>0.?smoothstep(20.,-30.,wp.z):1.);
  float swn=cos(swq);swn=swn*swn*sign(swn)*.5+swn*.5;N=normalize(N+vec3(0.,0.,swn*swf*swg*.085*clamp(H/2.4,.5,1.6)));
  float up=clamp(1.-N.y,0.,1.);
  // the far end of the shoulder is a low swell, not a wall: it takes the light like the open sea around it
  float swl=mix(1.,smoothstep(-5.6,-2.9,a),smoothstep(14.,38.,dist));
  float face=smoothstep(${f(R[1])},${f(R[1]+.10)},u)*(1.-smoothstep(${f(R[4]-.02)},${f(R[4])},u))*swl;
  // ---- ripples, stretched up the face as the wave draws the water up it
  vec2 m=vec2(wp.x,M),ms=vec2(wp.x*1.15,M*.30);float far=1./(1.+dist*.012);
  vec2 r=vec2(0);float wv=t*.045;
  #define RP(q) (rp((q)*.031+vec2(wv*.5,wv))*.60+rp((q)*mat2(.6,.8,-.8,.6)*.087+vec2(-wv,wv*1.3))*.62+rp((q)*mat2(.8,-.6,.6,.8)*.23+vec2(wv*2.,-wv*2.6))*.62*far+rp((q)*vec2(.61,.53)+vec2(-wv*4.,wv*5.))*.5*far*far)
  #define RPL(q) (textureLod(rip,(q)*.031+vec2(wv*.5,wv),Lq+3.22).xy*.60+textureLod(rip,(q)*mat2(.6,.8,-.8,.6)*.087+vec2(-wv,wv*1.3),Lq+4.71).xy*.62+textureLod(rip,(q)*mat2(.8,-.6,.6,.8)*.23+vec2(wv*2.,-wv*2.6),Lq+6.11).xy*.62*far+textureLod(rip,(q)*vec2(.61,.53)+vec2(-wv*4.,wv*5.),Lq+7.42).xy*.5*far*far)
  // open water and the open face: short crossing chop, a little longer along the wave than up it. In the throat the water is drawn out into ribs
  // with little wind or wind off the beach, the climbing water is drawn out smooth in long lines over the whole face. Only side wind, onshore wind and storms leave it lumpy
  float cln=1.-smoothstep(.75,1.,rough),thr0=face*max(mix(.12,.75,cln),smoothstep(-.55,.75,a+(u-.4)*1.6))*(1.-.35*fat),sg=mix(1.,.55,smoothstep(3.,1.,H));
  vec2 mo=vec2(wp.x*.72,M)/sg,mt=vec2(wp.x*1.25,M*.20)/sg;
  // (the normal leans away from the uphill side: minus along x, and plus along the profile, which runs against the sheet's own second axis)
  float ys=1.-2.*smoothstep(.15,.75,face); // on the open face the bright side of each wavelet is the one tipped up to the sky
  #define CO(q) (vec2(-1.,ys)*(texture2D(chopT,(q)*.095+vec2(wv*.5,wv*.7)).xy*1.0+mat2(.956,.292,-.292,.956)*texture2D(chopT,(q)*mat2(.956,.292,-.292,.956)*.27+vec2(-wv*1.3,wv)).xy*.95+mat2(.921,-.390,.390,.921)*texture2D(chopT,(q)*mat2(.921,-.390,.390,.921)*.71+vec2(wv*3.,wv*2.)).xy*.55*far))
  #define CHL(q) (vec2(-1.,ys)*(textureLod(chopT,(q)*.095+vec2(wv*.5,wv*.7),Lt+5.60).xy*.85+mat2(.956,.292,-.292,.956)*textureLod(chopT,(q)*mat2(.956,.292,-.292,.956)*.31+vec2(-wv*1.3,wv),Lt+7.31).xy*.75+mat2(.921,-.390,.390,.921)*textureLod(chopT,(q)*mat2(.921,-.390,.390,.921)*.87+vec2(wv*3.,wv*2.),Lt+8.80).xy*.62*far))
  float Lt=Lq-log2(sg);if(thr0<.99){ // a few clear sizes of wavelet, each one crisp. Too many fine layers on top of each other turn to grain
   r=CO(mo)*1.35+RP(m)*mix(.10,.42,smoothstep(20.,70.,dist));}if(thr0>.01)r=mix(r,CHL(mt)*vec2(1.5,.55)+RPL(ms)*.25,thr0);if(dist<26.)r+=textureLod(rip,m*1.7+vec2(wv*9.,wv*7.),Lq+9.77).xy*mix(.10,.42,thr0)*smoothstep(26.,4.,dist);if(dist<14.)r+=textureLod(rip,mix(m,ms,thr0)*4.3+vec2(-wv*13.,wv*17.),Lq+11.1-.77*thr0).xy*mix(.14,.34,thr0)*smoothstep(14.,3.,dist);
  if(rough>.8)r+=texture2D(chopT,mo*.021+vec2(wv*.3,wv*.5)).xy*(rough-.8)*.8*(1.-.7*face);
  float calm=mix(1.,mix(.80,.55,cln),face)*mix(1.,.9,smoothstep(1.,.2,see));
  // long vertical ribs seen on a clean face
  float ribs=0.;if(thr0>.01)ribs=.8*(textureLod(cl,vec2(wp.x*.16,M*.012),Lq+4.49).g-.5)*.9+(textureLod(cl,vec2(wp.x*.5,M*.03+.4),Lq+5.97).a-.5)*.5;
  r*=calm*chop;if(rain>0.&&dist<30.){vec2 rq=vec2(wp.x,M)*5.2;for(int i=0;i<2;i++){vec2 ic=floor(rq),fc=fract(rq)-.5;float hs=fract(sin(dot(ic,vec2(12.98,78.23))+float(i))*43758.5),ti=fract(t*1.4+hs*9.);vec2 of=vec2(fract(hs*17.),fract(hs*31.))*.4-.2;vec2 e=fc-of;float l=length(e),w=l-ti*.42;r+=normalize(e+1e-4)*sin(w*42.)*smoothstep(.10,.0,abs(w))*(1.-ti)*(1.-ti)*rain*.8*smoothstep(30.,6.,dist);rq=rq*1.7+7.3;}}r.x+=ribs*thr0*.38;
  // ---- the surfer's track: a groove, and the white line it leaves
  float tr=0.,trg=0.;{float tu=(wp.x/${f(TRX)}-trail0)/${f(TRAIL)};if(tu>0.&&tu<.998&&u<${f(R[4])}&&u>${f(R[1]*.45)}){float tq=wp.x/${f(TRX)}-.5;int i0=int(floor(tq));vec4 k0=texelFetch(trail,ivec2(((i0%${TRAIL})+${TRAIL})%${TRAIL},0),0),k1=texelFetch(trail,ivec2((((i0+1)%${TRAIL})+${TRAIL})%${TRAIL},0),0),k=k0.w<.001?k1:(k1.w<.001||abs(k0.x-k1.x)>1.5?k0:mix(k0,k1,tq-float(i0)));if(k.w>.001){float age=max(t-k.y,0.),sl=k0.w<.001||k1.w<.001?0.:clamp((k1.x-k0.x)/${f(TRX)},-4.,4.),d=(M-k.x)/sqrt(1.+sl*sl),str=k.w*(.58+.42*k.z);if(abs(d)<4.&&age<9.){
    float n0=textureLod(foamT,vec2(wp.x,M)*.27+.6,Lq+8.11).b,n1=textureLod(foamT,vec2(wp.x,M)*.95+.2,Lq+9.93).g,n2=textureLod(foamT,vec2(wp.x,M)*2.4,Lq+11.26).r;
    float w=(.13+.20*k.z+(.22+.42*k.z)*min(age,3.))*(.55+.95*n0),q=abs(d)/w+(n1-.45)*.9*smoothstep(0.,.25,age);
    // fresh behind the fins it is beaten white; within a second it opens into lace and then thins out
    float solid=smoothstep(.95,.25,q)*exp(-age*2.6),lace=smoothstep(1.15,.35,q)*exp(-age*.62)*(.30+.62*smoothstep(.30,.62,n1*.55+n2*.45));
    tr=(1.-.45*smoothstep(-.2,.9,a)*face)*str*max(solid*(.86+.3*n2),lace*mix(.95,.80,smoothstep(.3,2.,age)));
    trg=(1.-.9*smoothstep(-1.5,-.3,a)*face)*k.w*exp(-age*.5)*exp(-d*d/(w*w)*3.)*clamp(d/w*3.,-1.,1.)*smoothstep(3.,0.,age);r.y+=trg*1.6;}}}}
  r*=mix(.30,1.,smoothstep(.02,.45,abs(dot(N,V)))); // seen at a low angle, only the near side of each ripple shows
  float nk=.62*(1.+.55*smoothstep(12.,3.,dist))*mix(1.,.62,face*smoothstep(4.,14.,dist)*smoothstep(1.2,.5,rough));vec3 n=normalize(N+Tx*r.x*nk+B*r.y*nk);
  n=normalize(mix(N,n,mix(1.,.55,smoothstep(80.,500.,dist))));
  float op=1.-face*smoothstep(.45,.95,thr0);float gz=dot(n,V),flk=0.,g0=max(dot(N,V),0.);{float gs=.5*(gz+sqrt(gz*gz+mix(.030,.090,(1.-face)*smoothstep(2.,14.,dist))));
   // squeeze the slopes into what can be seen, evenly. A hard floor here turns half the sea into one flat pale tone
   float sg0=.36*chop*nk;
   // the few wavelets that tip furthest away from you mirror the bright low sky: small crisp silver flecks, never a whole patch
   {float q=(g0-gz)/(sg0+1e-3);flk=smoothstep(1.05,1.75,q)*op*smoothstep(5.,16.,dist)*smoothstep(140.,30.,dist)*smoothstep(.75,.35,g0)*(1.-.6*face);}
   float m0=sqrt(g0*g0+sg0*sg0*.5),gl=max(m0+(gz-g0)*min(1.,m0/(2.3*sg0+1e-3)),.02);gs=mix(gs,gl,op);n=normalize(n+V*(gs-gz));gz=gs;} // chop that faces away is hidden behind chop that does not
  // a rough patch of sea, seen from far or low, blends the many small facets in it: their mirror strength averages out
  float nvg=max(dot(N,V),.06),nv=max(dot(n,V),0.06);nv=mix(nv,max(nvg,nv*.6),mix(mix(.42,.12,op),mix(.84,.70,op),smoothstep(3.,45.,dist))*(1.-.5*face));if(dot(N,V)<0.)nv=.25;
  // ---- foam amount
  float cvg=1.;float zl=(wp.z-zc)/H; // heights in front of the crest
  float ed=smoothstep(${f(R[4]-.10)},${f(R[4])},u)*(1.-smoothstep(${f(R[4]+.02)},${f(R[5]+.03)},u)); // toward the lip tip
  if(dist<22.&&a>.05){float te_=abs(u-${f(R[4])});if(te_<.05){vec2 tq=vec2(wp.x,M);float tn=textureLod(foamT,tq*vec2(.33,.20),Lq+8.4).g*.55+textureLod(foamT,tq*vec2(1.1,.55)+.3,Lq+10.1).g*.45;float th_=smoothstep(.050,.0,te_)*.62*smoothstep(22.,14.,dist)*smoothstep(.05,.5,a);cvg=min(cvg,smoothstep(-.03,.07,tn-th_));}} // the edge of the lip comes apart in strands and holes
  float d=0.;
  float sheet=smoothstep(${f(R[4])},${f(R[4]+.02)},u)*(1.-smoothstep(${f(R[5]-.02)},${f(R[5]+.05)},u));d=max(d,ed*smoothstep(.05,1.3,a)*mix(mix(.62,.88,smoothstep(${f(R[4]+.004)},${f(R[4]+.03)},u)),.50,smoothstep(${f(R[4]+.03)},${f(R[5])},u)));
  d=max(d,exp(-pow((u-${f(R[5])})/.012,2.))*smoothstep(-.6,.2,a)*.62);
  d=max(d,vfoam*1.25);
  float inshore=step(u,${f(R[1]+.02)});
  d=max(d,inshore*smoothstep(land+fat*2.4,land+1.4+fat*2.8,a)*smoothstep(4.9-fat*1.0,1.2,zl)*(.44+.40*smoothstep(2.6,1.3,zl)+.55*(textureLod(cl,vec2(wp.x,M)*.034,1.).r-.45)));           // spreads ahead of the whitewater
  {float cw=smoothstep(mix(land+.60,.30,fat),mix(land+1.5,.95,fat),a+(texture2D(foamT,vec2(wp.x,M)*.21).b-.5)*.8)*step(u,${f(R[4]+.02)});d=max(d,cw*mix(1.12,.56,inshore*smoothstep(1.3,2.0,zl))*(1.-inshore*smoothstep(2.2,5.5,zl+(textureLod(cl,vec2(wp.x,M)*.021,1.).g-.5)*6.)));} // where the tube has shut, all of it is white
  float pt=texture2D(cl,vec2(wp.x,M)*.0085+.1).r,pt2=texture2D(cl,vec2(wp.x*.9,M*.7)*.031).g;
  float beh=smoothstep(${f(R[5])},${f(R[5]+.05)},u);
  d=max(d,beh*smoothstep(land+.2,land+2.2,a+(pt2-.5)*3.*smoothstep(1.,8.,-zl)+(pt-.5)*7.*smoothstep(3.,14.,-zl))*mix(.80,.42,smoothstep(1.,9.,-zl)));       // lace left behind
  float old=smoothstep(.40,.74,pt)*.36+smoothstep(.52,.8,pt2)*.12;                       // what the last wave left
  old*=smoothstep(.12,.75,rough)*mix(.62,1.,smoothstep(.6,1.1,rough));
  float cap_=0.;if(rough>.95){ // white horses: patches that break, slide with the wind and leave streaks
   // each cap has a hard, bright front where it topples, and leaves lace behind it as it runs on
   vec2 wq=vec2(wp.x*.0125+t*.010,M*.052-t*.030)+(vec2(pt2,pt)-.5)*.022;float wk=texture2D(cl,vec2(wp.x*.0075,M*.011-t*.004)).r,wh=texture2D(cl,wq).a,wt=max(texture2D(cl,wq+vec2(0.,.035)).a,texture2D(cl,wq+vec2(.004,.075)).a-.02),st=texture2D(cl,vec2(wp.x*.085,M*.009)).a;float sg=smoothstep(.95,2.,rough);
   float nb=(texture2D(foamT,vec2(wp.x*.13,M*.19)).b-.5)*.26+wk*.36+.05,nf=texture2D(foamT,vec2(wp.x*.42,M*.55)).g,lo=mix(.68,.565,sg)+(nf-.45)*-.16*smoothstep(45.,8.,dist)+(texture2D(foamT,vec2(wp.x*1.3,M*1.6)).r-.45)*-.12*smoothstep(25.,5.,dist);
   float cap=smoothstep(lo,lo+mix(.075,.17,smoothstep(40.,8.,dist)),wh*.52+nb),trl=smoothstep(lo-.01,lo+.13,wt*.52+nb);cap_=cap*(1.-.6*face);
   old=max(old,cap*(.34+.42*nf)*(1.-.45*face));old=max(old,trl*mix(.20,.34,sg)*(.45+.95*nf)*(1.-.5*face));old=max(old,smoothstep(.52,.72,st)*sg*.42*(1.-.6*face));}
  d=max(d,old*(1.-beh)*mix(1.,.80,face)*smoothstep(mix(260.,520.,smoothstep(.9,1.8,rough)),60.,dist));
  d=max(d,tr*1.12);
  // the board lies in the water, not on it: a dark line under the rail, and white water pushed out along it
  float brk=0.,dkb=0.;{vec3 q=wp-surfer.xyz;float l2=dot(q,q);if(brd.w>=0.&&l2<4.){float al=dot(q,brd.xyz),pe=length(q-brd.xyz*al),fr=mix(.40,.12,brd.w)*brs.y,nz=textureLod(foamT,vec2(wp.x,M)*.75,Lq+9.58).r;float in_=smoothstep(-.60*brs.y,-.36*brs.y,al)*smoothstep(fr+.12,fr-.15,al),wd=mix(.02,.24,smoothstep(fr,-.9,al))*(.35+.65*brd.w);
   brk=in_*smoothstep(brs.x+.02+wd,brs.x-.04,pe+(nz-.5)*.22)*(.36+.16*brd.w);dkb=smoothstep(-1.,-.6,al)*smoothstep(.5*brs.y,.26*brs.y,al)*smoothstep(brs.x+.12,brs.x-.04,pe);d=max(d,brk);}}
  // whitewater of the waves before this one, rolling in
  if(swf>.02&&wp.z>zc){float wq=sin(swq*.5+.4),wb=texture2D(cl,vec2(wp.x*.0031+.3,wp.z*.0016-t*.002)).r+(pt2-.5)*.20+(textureLod(foamT,vec2(wp.x,wp.z)*.06,2.).b-.5)*.10;float wz=swf*smoothstep(230.,110.,shore-wp.z+(pt-.5)*60.);d=max(d,smoothstep(.70,.93,wq)*smoothstep(.44,.56,wb)*wz*1.12);d=max(d,smoothstep(-.3,.8,wq)*smoothstep(.46,.64,wb)*wz*.52);}
  // shoreline
  float dep=max(.0,(shore-wp.z)*.036+.25);float rn=lag>0.?textureLod(cl,wp.xz*.0065,1.).r-.5:0.;if(lag>0.)dep=min(dep,mix(10.,1.5+2.6*smoothstep(-.05,.25,rn),smoothstep(-40.,14.,wp.z+rn*70.))); // behind a reef: a shallow lagoon
  float sw=sin((shore-wp.z)*.30+t*.55+sin(wp.x*.05)*1.4+pt*5.);{float sd_=shore-wp.z+sw*4.5+(pt2-.5)*9.;d=max(d,smoothstep(20.,3.,sd_)*.98);float rl=sin((shore-wp.z)*.17+t*.42+sin(wp.x*.021)*1.9+pt*3.);d=max(d,smoothstep(.72,.98,rl)*smoothstep(74.,48.,shore-wp.z)*smoothstep(.40,.60,pt2+.25*sin(wp.x*.013+t*.05))*.88);}d=max(d,smoothstep(.86,1.,sw)*smoothstep(46.,14.,shore-wp.z)*.75);if(lag>0.){float re_=wp.z+6.+rn*60.+pt*9.;d=max(d,smoothstep(17.,3.,abs(re_))*smoothstep(.36,.62,.5+pt2*.8+.22*sin(wp.x*.021+t*.35)+rn*.5)*.95);}
  vec2 fm=vec2(wp.x,M),fs=vec2(wp.x,M*.38);float L1=Lq,L2=Lq-.70;
  if(vfoam>.25||brk>.04){fm=fs=bw;L1=L2=Lb;}
  vec4 f1=vec4(0.),f2=vec4(0.),f3=vec4(0.);vec2 fr2=vec2(0.);float foam=0.,thk=1.;bool wet=d>.02;
  if(wet){float fk=vfoam>.25?0.:face*(1.-smoothstep(.01,.15,brk));
   if(fk<.995){f1=textureLod(foamT,fm*.085,L1+6.44);f2=textureLod(foamT,fm*.31+.37,L1+8.31);}
   if(fk>.005){f1=mix(f1,textureLod(foamT,fs*.085,L2+6.44),fk);f2=mix(f2,textureLod(foamT,fs*.31+.37,L2+8.31),fk);}
   f3=textureLod(foamT,fm*.9,L1+9.85);
  float pat=f1.r*.52+f2.r*.32+f3.g*.22*smoothstep(40.,8.,dist)+mix(.02,.11,smoothstep(.40,.60,d))*smoothstep(8.,40.,dist);
  if(sheet>.01){float te=t-max(zl,0.)*g;vec2 lq=vec2(wp.x,te*5.);float st=textureLod(foamT,lq*vec2(.21,.10),Ll+7.21).r*.42+textureLod(foamT,lq*vec2(.55,.30)+.3,Ll+8.70).r*.30+textureLod(foamT,lq*vec2(1.3,.8),Ll+10.03).g*.30;pat=mix(pat,st,sheet*.9);}
  foam=smoothstep(1.-d,1.-d+mix(.55,.26,smoothstep(.40,.62,d)),pat-.02)*smoothstep(.02,.16,d);foam=max(foam,smoothstep(.85,1.2,d));foam=mix(foam,max(foam*.6,smoothstep(.28,.95,d+(pat-.45)*.9)),smoothstep(90.,240.,dist)*.8*step(vfoam,.25));thk=smoothstep(.02,.40,pat-1.+d);}
  // the falling edge itself: beaten white, with bits of clear water between
  if(a>.05&&abs(u-${f(R[4]+.004)})<.055){vec2 lq=vec2(wp.x,(t-max(zl,0.)*g)*5.);float ez=(u-${f(R[4]+.004)}),ed=exp(-ez*ez/mix(.00022,.0011,step(0.,ez)))*smoothstep(.05,.30,a);float s2=textureLod(foamT,lq*vec2(.42,.26)+.1,Ll+8.40).r*.55+textureLod(foamT,lq*vec2(1.7,1.1)+.6,Ll+10.45).r*.45;foam=max(foam,ed*smoothstep(.16,.40,s2+.10*ed));}
  if(a>.10&&u>${f(R[4]-.034)}&&u<${f(R[4]+.040)}&&dist>5.+4.*fract(wp.x*.37)){float ek=abs(u-${f(R[4]+.002)})/mix(.036,.046,step(${f(R[4]+.002)},u));vec2 lq=vec2(wp.x*1.25,(t-max(zl,0.)*g)*2.0);float tn=textureLod(foamT,lq*.34,Ll+8.8).r*.40+textureLod(foamT,lq*vec2(1.3,.75)+.3,Ll+10.4).r*.40+f3.g*.25+(textureLod(cl,lq*vec2(.11,.06)+.2,2.).r-.5)*1.1;foam*=mix(.42,1.,smoothstep(.02,.34,.20+ek*.72-tn));cvg=min(cvg,smoothstep(.09,-.09,tn-.20-ek*.72));if(cvg<.03)discard;}
  // ---- light through the water
  float H1=H;float sunUp=max(sun.y,0.);
  float tl=clamp(lip,0.,3.2);
  float sN=max(dot(n,sun),0.),inBar=1.-see;
  // is the sun hidden by the lip?
  float sa=atan(sun.y,sun.z);sa=sa<0.?sa+6.28318:sa;float blk=smoothstep(tl-.12,tl+.25,sa)*step(u,${f(R[4]-.01)})*step(${f(R[1]*.7)},u);
  float exitX=sun.x/(length(sun.yz)+.001);if(exitX>0.)blk*=smoothstep(.0,1.,a*Vp*g/H/(exitX+.05)-.8);
  float sv=1.-blk*.93;sv=max(sv,vfoam*.9);
  vec3 amb=day*1.05+vec3(.02);
  float opn=mix(.26,1.,smoothstep(-.9,1.,a+(u-.45)*2.));vec3 body=deep*(sc*(.30*sv*(.40+.35*sN))+amb*3.0*mix(.30,1.,see));
  float shell=smoothstep(${f(R[1])},${f(R[1]+.16)},u)*(1.-smoothstep(${f(R[5]+.02)},${f(R[5]+.12)},u))*swl;
  float rb0=.5,rb1=.5;if(shell>.004){rb0=textureLod(cl,vec2(wp.x*.33,M*.02),Lq+5.38).g;rb1=textureLod(cl,vec2(wp.x*.9,M*.055),Lq+6.83).a;}
  float hi=texture2D(chopT,mo*.095+vec2(wv*.5,wv*.7)).z,hi2=texture2D(chopT,mo*mat2(.956,.292,-.292,.956)*.27+vec2(-wv*1.3,wv)).z;float rbm=shell>.004?smoothstep(.36,.62,textureLod(cl,vec2(wp.x*.060,M*.030+.3),Lq+4.2).r*.6+textureLod(cl,vec2(wp.x*.17,M*.11),Lq+5.4).g*.4):.5;float th2=thick*(1.+((rb0-.5)*2.2+(rb1-.5)*1.3)*mix(.35,mix(.30,1.15,rbm),thr0))*mix(1.9,1.,smoothstep(-1.2,.5,a))+.10-.16*(hi-.4)-(n.y-N.y)*1.1*face;vec3 abT=exp(-absb*(max(th2,0.)*1.95+.10));
  // light that enters the other side of the sheet
  float back=pow(max(dot(-V,sun),0.),3.);float topL=clamp(.25+sunUp*1.2,0.,1.)*mix(1.,.22,smoothstep(land-.3,land+1.6,a));
  float lens=clamp(1.+dot(n-N,vec3(0.,1.,-.35))*3.2*(1.-.45*thr0),.34,2.3);body*=mix(1.,lens,.44)*mix(1.,clamp(.92+(hi*.45+hi2*.55-.90)*1.7,.35,1.9),op*smoothstep(60.,12.,dist));vec3 thr=mix(.16,1.,smoothstep(${f(R[1]+.04)},${f(R[2]+.06)},u))*lens*opn*abT*shal*(sc*(.17*topL+.55*back)+amb*(.25+.65*topL))*shell;{float ls=smoothstep(.20,.04,sun.y);thr=mix(thr,mix(vec3(dot(thr,vec3(.25,.6,.15))),thr,.62)*vec3(.92,.80,.98),ls);} // a low sun lights the lip a dusty green, never a neon one

  body+=thr*mix(1.,.55,smoothstep(0.,.5,ed))*mix(1.,.30,smoothstep(land-.1,land+.9,a));body+=shal*exp(-absb*1.1)*sc*mix(.55,1.,opn)*(.018+.030*sN*sN)*sv*face*smoothstep(.0,.35,sun.z+.25);
  float lit_=smoothstep(.25,.32,dot(day,vec3(.25,.65,.10))); // at dusk and in a storm there is no light to spare
  // a real wave is darker than you think: light only gets through where it is thin, near the top and in the curl
  {float bl2=dot(body,vec3(.25,.55,.20))/(dot(amb,vec3(.33))*.30+dot(sc,vec3(.33))*.050*(.35+sunUp)+1e-3);body*=mix(1.,mix(.52,1.08,smoothstep(.15,1.25,bl2)),mix(.55,1.,face)*lit_);}
  // sea bed, seen through clear shallow water. clr: how clear it is today. A calm sunny day over a tropical reef lets you see the bottom, wind and cloud and swell take it away
  float fl=1.-shell;float dp_=mix(dep,min(dep,2.+min(dep*.30,3.)+max(0.,dep-10.)*.07)*mix(.62,1.,smoothstep(.1,.5,rfy)),clr);if(fl>.01&&wp.z>zc-mix(20.,70.,clr)&&dep<mix(16.,60.,clr)){float bl_=max(0.,log2(dist*.05)+3.*(1.-clamp(V.y*3.,0.,1.)));vec3 rf=refract(-V,normalize(mix(n,N,.45*clr)),.75);vec2 sb=wp.xz+rf.xz/max(-rf.y,.25)*min(dp_,9.);
    float reef=smoothstep(.40,.62,textureLod(cl,sb*.011,bl_*.6).r*.7+textureLod(cl,sb*.05,bl_).g*.3);float ca=pow(1.-abs(textureLod(foamT,sb*.045+vec2(t*.012,0.),bl_+1.).r-.45),6.);
    vec3 bed=mix(sand,vec3(.055,.075,.05),reef*smoothstep(1.2,2.6,dep));
    if(clr>.02){float r1=textureLod(cl,sb*.021+.3,bl_).r*.55+textureLod(cl,sb*.083,bl_+.8).g*.30+textureLod(cl,sb*.31,bl_+2.).a*.15,rk=smoothstep(.44,.56,r1+(rfy-.62)*.22),tx_=textureLod(foamT,sb*.13,bl_+2.6).b;
     vec3 b2=mix(sand*(.80+.40*tx_),mix(vec3(.045,.060,.040),vec3(.20,.17,.10),smoothstep(.35,.75,tx_)),rk*.88);bed=mix(bed,b2,clr);
     // the ripples above fold the sunlight into a net that slides over the bottom
     vec2 cq=sb*.16;float k1=textureLod(cl,cq+vec2(t*.020,t*.011),bl_+3.).r,k2=textureLod(cl,cq*1.21+vec2(-t*.017,t*.015)+.4,bl_+3.).g;float w=1.-abs(k1-k2)*7.;ca=mix(ca,pow(max(w,0.),3.)*2.6*smoothstep(60.,14.,dist),clr);}
    bed*=(sc*sunUp*.36+amb)*(.75+.65*ca*smoothstep(7.,1.,dp_));
    // your own shadow, down on the sand
    {vec2 q=sb-(surfer.xz-sun.xz/max(sun.y,.3)*dp_);float al=dot(q,normalize(brd.xz+1e-4)),pe=length(q)*length(q)-al*al;bed*=1.-.62*clr*step(.5,surfer.w)*exp(-al*al*.9-pe*5.)*smoothstep(.25,.6,sun.y);}
    float path=dp_*(1.+1./max(-rf.y,.35));body+=shal*exp(-absb*dep*.30)*(sc*.055*sunUp+amb*.20)*smoothstep(12.,1.5,dep)*fl*smoothstep(50.,150.,dist);body=mix(body,bed*exp(-absb*path*mix(.62,.26,clr))+body*(1.-exp(-path*mix(.20,.075,clr))),fl*max(smoothstep(-20.,10.,wp.z-zc),clr*smoothstep(-70.,-50.,wp.z-zc))*mix(smoothstep(16.,12.,dep),smoothstep(60.,36.,dep),clr));}
  // ---- reflection
  float mir=0.;vec3 Rf=reflect(-V,n);float blr=mix(1.3,3.1,smoothstep(.06,.22,chop))+2.9*smoothstep(.22,.42,chop)+1.1*smoothstep(8.,22.,dist)*smoothstep(.12,.3,chop)+smoothstep(12.,300.,dist)*mix(2.,.5,smoothstep(.15,.4,chop));float nr=smoothstep(16.,3.,dist)*face;blr*=mix(1.,.30,nr);blr=max(blr,mix(5.6*smoothstep(.5,7.,dist),3.4*smoothstep(3.,22.,dist),face));vec3 Rs=Rf;Rs.y=mix(.5*(Rs.y+sqrt(Rs.y*Rs.y+.022))+.012,.5*(Rs.y+sqrt(Rs.y*Rs.y+.11))+.01,op); // a ripple that would mirror the sea mirrors the ripple in front of it, and that one shows sky
    // sideways, a rough sea smears the sky wide, so one bright cloud never prints itself as hard patches
    vec3 Ra=reflect(-V,N);Rs.xz=mix(Rs.xz,Ra.xz,.62*op);blr=mix(blr,max(blr,5.9),op*smoothstep(1.5,10.,dist)*smoothstep(.10,.3,chop));Rs=normalize(Rs);vec3 rc=sky(Rs,blr-.9*face);
  // every pixel of open sea holds many facets, some of them turned away from you. Most of what they send back together is the calm average
  if(op>.02){vec3 Rm=reflect(-V,normalize(mix(N,n,.38)));Rm.y=.05+.5*(Rm.y+sqrt(Rm.y*Rm.y+.11));Rm.xz=mix(Rm.xz,Ra.xz,.6);rc=mix(rc,sky(normalize(Rm),max(blr,5.9)),op*mix(.40,.66,smoothstep(2.,20.,dist)));}
  rc=mix(rc,vec3(.075,.10,.055)*(sc*.16+amb*1.4),smoothstep(.24,-.02,Rs.y+.02*pt)*smoothstep(-.15,.55,Rs.z)*mix(.55,.26,smoothstep(.05,.35,chop))*(1.-.9*face));        // land in the reflection
  // what the wave itself hides from the reflection: worked out from the big shape, so ripples soften it instead of chopping it up
  vec3 Rb=reflect(-V,normalize(mix(N,n,.16)));
  float ra=atan(.5*(Rb.y+sqrt(Rb.y*Rb.y+.05)),Rb.z);float rb=smoothstep(tl-.50,tl+.45,ra)*step(u,${f(R[4]-.01)})*step(${f(R[1]*.6)},u);
  float ex=Rb.x/(length(Rb.yz)+.001);rb*=mix(1.,smoothstep(.0,1.,a*Vp*g/H/(max(ex,0.)+.05)-.6),smoothstep(-.55,.45,ex));
  float hz=mix(.30,1.,smoothstep(-6.5,-.25,a))*H,el=atan(hz*.95,max(wp.z-zc,.3)),re=atan(Rb.y,-Rb.z);
  {float w=1.-smoothstep(${f(R[1]*.8)},${f(R[1]+.02)},u);float tow=smoothstep(.05,.75,-Rb.z/(length(Rb.xz)+.001))*smoothstep(9.,2.,(wp.z-zc)/H)*smoothstep(-6.,-1.,a);rb=mix(rb,smoothstep(el+.62,el-.62,re)*tow,w);rb=mix(rb,1.-pow(1.-clamp(rb,0.,1.),2.4),w);rb=mix(rb,.55*tow,w*.55);}
  vec3 under=thr*.9+deep*amb*2.4+shal*exp(-absb*.9)*(sc*.10*topL+amb*.35);float dnr=smoothstep(.24,-.20,mix(Rb.y,Rf.y,.30))*face;rc=mix(rc,mix(under,deep*(amb*3.+sc*.25)+shal*amb*.25,dnr*.6),clamp(max(rb,dnr)+smoothstep(.0,-.35,Rb.y)*.8*face,0.,1.));
  // the surfer, mirrored: how close the bounced ray passes to a line from the feet to the head. The ripples break it up by themselves
  if(surfer.w>.9&&dist<60.){vec3 w0=wp-surfer.xyz;if(dot(w0,w0)<30.){vec3 up=normalize(vec3(0.,1.,.22)),ro=w0-up*.12,rd=normalize(mix(Rb,Rf,1.15)+vec3((textureLod(foamT,vec2(wp.x*.35,M*1.3),Lq+9.43).b-.5)*.55,0.,0.));float b=dot(rd,up),d0=dot(rd,ro),e0=dot(up,ro),dn=1.-b*b+1e-4;float sl=clamp((e0-b*d0)/dn,0.,1.12),tr_=max(dot(up*sl-ro,rd),0.);float ds=length(ro+rd*tr_-up*sl),wd=mix(.34,.20,smoothstep(.5,1.1,sl));float bl=smoothstep(wd+.16+.05*tr_,wd-.10,ds)*smoothstep(.0,.55,tr_)*smoothstep(12.,1.5,dot(w0,w0))*smoothstep(.35,.62,textureLod(foamT,vec2(wp.x*.22+t*.05,M*1.05),Lq+8.94).b*.55+textureLod(cl,vec2(wp.x*.3,M*1.7),Lq+8.51).a*.5+.10*exp(-tr_));
   rc=mix(rc,mix(vec3(.10,.05,.035),vec3(.22,.12,.08),smoothstep(.25,.7,sl))*(sc*.05+amb*1.1),bl*.85);mir=bl;}}
  // the reef and the sand under Pipeline send light back up, so the flat water in front is a cousin of the face and never ink blue
  {float fr_=1.-face;rc=mix(rc,vec3(dot(rc,vec3(.25,.55,.20))),.38*fr_);body+=shal*exp(-absb*.95)*(sc*.009*sv*(.5+sN)+amb*.036)*fr_*mix(.35,1.,see)*smoothstep(400.,40.,dist);}
  float F=.02+.98*pow(1.-nv,5.)*mix(.72,1.18,face);F=mix(F,min(F,.42),smoothstep(60.,500.,dist));{float dn_=op*(1.-face)*smoothstep(.12,-.30,Rf.y);rc=mix(rc,rc*.42+shal*amb*.30+deep*amb,.62*dn_);F=mix(F,min(F,.46+.5*F),dn_);} // a ripple leaning away from you mirrors the sea in front of it, not the bright band of the horizon
  // flat open water is a grey mirror first and a color second: from low down the sky takes over, and each ripple is either silver or dark
  {float flt=(1.-face)*mix(1.,.10,smoothstep(.22,.60,nvg))*smoothstep(-.1,.4,1.-shell);body+=shal*exp(-absb*.75)*(sc*.026*sunUp+amb*.12)*(1.-shell)*smoothstep(.10,.42,nvg)*smoothstep(35.,130.,dist);body=mix(body,mix(vec3(dot(body,vec3(.25,.55,.20))),body,mix(.92,.78,lit_))*mix(1.12,.74,lit_),flt);
   float slp=(gz-g0)*mix(3.2,6.5,smoothstep(5.,26.,dist));slp=slp/(1.+abs(slp));F=mix(F,clamp(F*(1.35-1.1*slp)+.06*(1.-slp),.02,.80),flt*smoothstep(260.,20.,dist)*mix(1.,.6,rough*.4));}
  F*=mix(1.,.72,inBar);F=max(F,mir*.22);body*=1.-.26*mir;
  vec3 col=mix(body,rc,F);
  if(flk>.01){vec3 Rk=normalize(vec3(Ra.x,.16+.10*hi2,Ra.z));col=mix(col,sky(Rk,3.4),flk*.62*(1.-.7*mir)*mix(1.,.5,inBar));}
  // sun glitter
  vec3 h=normalize(V+sun);vec2 gt=textureLod(chopT,m*.83+vec2(wv*2.,-wv*1.8),Lq+8.73).xy*1.45*(1.-min(ov,1.));float nh=max(dot(normalize(n+vec3(gt.x,0.,gt.y)*.62),h),0.);if(nh>.95){float gf=face;float gl=pow(nh,mix(700.,420.,gf))*mix(11.,.16,gf)*(1.-min(ov*1.15,1.))+pow(nh,120.)*mix(.20,.16,gf);gl*=1.-.55*thr0;gl*=.35+1.3*smoothstep(.40,.72,textureLod(cl,m*.37+vec2(wv*3.,-wv*2.),Lq+7.57).a);col+=sc*gl*sv*(1.-foam)*(.02+F)*1.15;}
  // ---- foam on top
  if(foam>.002){float fh=f1.a*.5+f2.a*.35+f3.a*.15;
  // the relief of the foam: how its height changes a hand's width along the wave and up it
  float hx=textureLod(foamT,(fm+vec2(.16,0.))*.31+.37,L1+8.31).a,hy=textureLod(foamT,(fm+vec2(0.,.16))*.31+.37,L1+8.31).a,h0=textureLod(foamT,fm*.31+.37,L1+8.31).a;
  vec3 fn=normalize(n-(Tx*(hx-h0)+B*(hy-h0))*2.2*smoothstep(60.,8.,dist));
  vec3 fa=mix(amb,vec3(dot(amb,vec3(.30,.5,.2))),.62);float fsun=clamp(dot(fn,sun)*.62+.38,vfoam*.42,1.);
  vec3 fcol=vec3(.93,.955,.97)*(sc*.150*fsun*sv+fa*1.05*mix(.42,1.,max(see,vfoam))*(.55+.45*fn.y+.35));
  fcol*=mix(.62,1.10,smoothstep(.10,.85,fh+(vfoam>.1?(f1.b-.5)*.5:0.)))*mix(1.,.80+.45*f3.g,smoothstep(30.,5.,dist));if(vfoam>.1){float lo=textureLod(cl,bw*.055,Lb+4.82).g*.6+textureLod(cl,bw*.16,Lb+6.36).a*.4;fcol*=mix(vec3(1.),mix(vec3(.40,.50,.56),vec3(1.10),smoothstep(.30,.64,lo)),smoothstep(.1,.6,vfoam));fcol*=mix(1.,.60+.46*smoothstep(.15,.75,f2.r)+.32*f3.g,smoothstep(45.,7.,dist)*smoothstep(.1,.5,vfoam));}fcol+=thr*.25;
  fcol*=mix(1.,fw,.9)*(1.-.24*cap_);float ca2=foam*mix(.72,1.,smoothstep(.35,1.,d));ca2*=1.-.42*max(smoothstep(.10,.5,tr),smoothstep(.02,.2,brk)*.7)*smoothstep(.75,.25,f3.g*.6+f2.r*.4);fcol*=mix(vec3(1.),vec3(.60,.88,.98),inBar*.8);ca2*=1.-.30*inBar;{float sh_=inshore*(1.-smoothstep(.1,.5,vfoam));fcol*=mix(vec3(1.),mix(vec3(.80,.97,1.02),vec3(1.05),thk)*mix(.86,1.06,smoothstep(.25,.65,f2.b*.6+f1.b*.4)),sh_);ca2*=mix(1.,smoothstep(-.10,.75,thk*.8+(f3.g-.42)*.9*smoothstep(45.,8.,dist)+(f2.b-.5)*.5),sh_);} // thin foam lets the water through, thick foam casts its own small shade
  col=mix(col,fcol,ca2);}
  // soft contact shadow under board and rider
  vec3 sd=wp-surfer.xyz;sd+=sun*max(0.,dot(-sd,sun))*smoothstep(.0,.35,sun.y);col*=(1.-.40*surfer.w*exp(-dot(sd,sd)*4.0))*(1.-.45*dkb*(1.-foam*.6));
  // haze
  float fg2=1.-exp(-dist*fogK);col=mix(col,fogC,fg2);
  gl_FragColor=vec4(col,cvg);}`;
 const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,alphaToCoverage:true}));mesh.frustumCulled=false;
 const shape=(fat,thick,cast)=>{if(reshape(fat,thick,cast)){U.throwK.value=W.cast;U.prof.value.needsUpdate=U.vis.value.needsUpdate=true;U.land.value=W.land;U.fat.value=fat}};
 return{mesh,U,trail,shape}}
