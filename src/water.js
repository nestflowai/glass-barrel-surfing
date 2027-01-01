import * as T from 'three';import {makeTrack,TS} from './track.js';import {table,tableJob,NA,NU,AMIN,AMAX,R,TLAND} from './profile.js';import {SKYFN,SX} from './sky.js';import {CAU,SHW,LU} from './caustics.js';import {HALLFN} from './hall.js';import {EX,STEP} from './size.js';import {POOLFN} from './pool.js';import {worksFn} from './works.js';import {PT} from './point.js';
export const NX=460,XA=6,XK=Math.asinh(900/6);
const tb=table();
const ftex=d=>{const t=new T.DataTexture(d,NU,NA,T.RGBAFormat,T.FloatType);t.needsUpdate=true;return t};
export const f=x=>'('+x.toFixed(5)+')';
// ---- a point break (point.js): where the sand is, and how the lines of swell bend on their way in. The waterline of the beach is in cst, one spot every five meters. The second row is the other shore, round the back of the point: x for every z
const COASTN=640,COAST=(()=>{const t=new T.DataTexture(new Float32Array(COASTN*2),COASTN,2,T.RedFormat,T.FloatType);t.needsUpdate=true;return t})();
export const coastline=(f,g)=>{const d=COAST.image.data;for(let i=0;i<COASTN;i++){d[i]=f((i+.5)*5-700);d[i+COASTN]=g?g((i+.5)*5-700):-9999}COAST.needsUpdate=true};
const POINT=`uniform vec4 PO,POw;uniform float POs;uniform vec3 POk;uniform mat4 hb;uniform sampler2D cst;
 float cs_(float x,int r){float u=clamp((x+700.)*.2-.5,0.,${f(COASTN-1.01)}),i=floor(u);return mix(texelFetch(cst,ivec2(int(i),r),0).r,texelFetch(cst,ivec2(int(i)+1,r),0).r,u-i);}
 float offL(vec2 l){vec2 d=vec2(cs_(l.x,0)-l.y,cs_(l.y,1)-l.x);return min(max(d.x,d.y),0.)+length(max(d,0.));}
 float offs(vec2 p){return offL((hb*vec4(p.x,0.,p.y,1.)).xz);}
 float lagF(float d){float s=PO.x>.5?max(0.,-d-30.):0.;return -.24*s*s/(s+40.);}
 // x, y: which way the swell runs here. z: how far along it is. In deep water the lines stand steep to the beach, over the sand they swing round to it
 vec3 lines(vec2 p){vec2 l=(hb*vec4(p.x,0.,p.y,1.)).xz;float o=max(cs_(l.x,0)-l.y,0.),e=o-PO.w,u=clamp(-e/PO.w,0.,1.),q=exp(-max(e,0.)/250.),k=e>0.?POk.x+(1.-POk.x)*q:1.+.7*u*u,G=e>0.?POk.x*e+(1.-POk.x)*250.*(1.-q):-PO.w*(u+.2333*u*u*u);
  vec2 n=normalize(vec2(PO.z*PO.y*(1.-k),PO.z*PO.z+PO.y*PO.y*k));return vec3(n.x*sign(hb[0][0]),n.y,PO.z*l.x-PO.y*G);}
 `;
// ---- the same surface, for the surfer, the camera and the spray (JavaScript side)
export const W={wall:0,wall_:0,fat:0,thick:1,cast:1,pv:8,land:TLAND,H:4,c:8.86,Vp:8.4,xp:0,zc:0,t:0,xm:-4e3,xs:1,mo:0,lx:0,ls:0,sg:1,get g(){return Math.sqrt(this.H/9.81)}};
let job=null; // the next wave's shape is worked out while the surfer paddles, so that nothing stops when it is needed
export const prepare=(fat,thick,cast,wall=0)=>{job={k:[fat,thick,cast,wall].join(),it:tableJob(fat,thick,cast,wall),out:null}};
export const prepTick=ms=>{if(!job||job.out)return;const t=performance.now();while(performance.now()-t<ms){const r=job.it.next();if(r.done){job.out=r.value;break}}};
export const reshape=(fat,thick=1,cast=1,wall=0)=>{W.wall=wall;if(wall===W.wall_&&Math.abs(fat-W.fat)+Math.abs(thick-W.thick)+Math.abs(cast-W.cast)<.01)return false;let n;if(job&&job.k===[fat,thick,cast,wall].join()){while(!job.out)prepTick(50);n=job.out;job=null;W.wall_=wall}else n=table(fat,thick,cast,wall);W.wall_=wall;tb.pos.set(n.pos);tb.vis.set(n.vis);W.fat=fat;W.thick=thick;W.cast=cast;W.land=TLAND+(.45-TLAND)*fat;return true};
const cl=(x,a,b)=>Math.min(b,Math.max(a,x));
// every wave starts as a peak at xm and breaks away from it to both sides: fold() makes one side the mirror of the other
export const fold=x=>{const q=x-W.xm;return q>200?x:W.xm+Math.sqrt(q*q+W.xs*W.xs)};
export const phase=x=>{const X=fold(x);return cl((W.xp-X)/W.Vp/W.g+wob(X-W.xm)*(1-W.wall),AMIN,AMAX)};
const wob=x=>.16*Math.sin(x*.21)+.10*Math.sin(x*.47+1.3);
// at a point break the white end of the line swings round toward the beach: it runs in shallower water, so it falls behind (see lagF in the shader, the same sum)
export const lag_=d=>{const s=Math.max(0,-d-30);return PT.on?-.24*s*s/(s+40):0};
export const bend=x=>{const d=fold(x)-W.xp;return(d>0?-.010*d*d/(1+d/45):-.004*d*d/(1-d/30)*-.5)+lag_(d)};
const low=x=>PT.on?PT.low(x,W.zc+bend(x),W.H):1;
export const tallAt=x=>W.H*Math.max(.02,low(x)); // the wave's height right here: near the sand it has shrunk, and how far it has moved the water has shrunk with it (hw_ in the shader)
export function surf(x,u,o){ // world point for (x, row u)
 const a=(phase(x)-AMIN)/(AMAX-AMIN)*(NA-1),j=Math.min(NA-2,Math.floor(a)),fa=a-j,b=cl(u,0,1)*(NU-1),i=Math.min(NU-2,Math.floor(b)),fb=b-i,p=tb.pos;
 const g=c=>{const q=(jj,ii)=>p[(jj*NU+ii)*4+c];return(q(j,i)*(1-fb)+q(j,i+1)*fb)*(1-fa)+(q(j+1,i)*(1-fb)+q(j+1,i+1)*fb)*fa};
 {const h=W.H*low(x);o.set(x,g(1)*h,W.zc+bend(x)+g(0)*h)}o.s=g(2);return o}
export function seat(x,M,o){const a=(phase(x)-AMIN)/(AMAX-AMIN)*(NA-1),j=Math.min(NA-2,Math.floor(a)),k=a-j,p=tb.pos,s=(W.zc+W.mo+bend(x)-M)/tallAt(x),S=i=>p[(j*NU+i)*4+2]*(1-k)+p[((j+1)*NU+i)*4+2]*k;let l=0,h=NU-1;while(h-l>1){const m=l+h>>1;S(m)<s?l=m:h=m}const A=S(l),B=S(h);surf(x,(l+cl((s-A)/(B-A||1),0,1))/(NU-1),o);return p[(j*NU+Math.min(NU-1,l+2))*4+1]<p[(j*NU+l)*4+1]}
// how far a point in the air is from the face of the wave, below zero once the water has swallowed it
export function above(x,y,z){const j=Math.round((phase(x)-AMIN)/(AMAX-AMIN)*(NA-1))*NU,p=tb.pos,h=W.H*Math.max(.05,low(x))/* lower where the line runs out on the point, like surf() and level() */,Y=y/h,Z=(z-W.zc-bend(x))/h;let b=1e9,k=0;const near=(i,e,st)=>{for(;i<e;i+=st){const q=(j+i)*4,m=(p[q+1]-Y)**2+(p[q]-Z)**2;if(m<b){b=m;k=i}}};near(0,NU,5);near(Math.max(0,k-4),Math.min(NU,k+5),1);
 const A=(j+Math.max(0,k-1))*4,B=(j+Math.min(NU-1,k+1))*4,Q=(j+k)*4,ty=p[B+1]-p[A+1],tz=p[B]-p[A];const d=((Y-p[Q+1])*-tz+(Z-p[Q])*ty)/(Math.hypot(ty,tz)||1)*h;return d<0&&y>level(x,z)?-d:d/* where nothing is thrown yet the lip lies folded flat on the wave, two sheets in one place: over the top one is always over the water */}
// how high the water stands at a spot on the map: the highest sheet there. For anyone who is not riding the face
export function under(x,z){const h_=tallAt(x),a=(phase(x)-AMIN)/(AMAX-AMIN)*(NA-1),j=Math.min(NA-2,Math.floor(a)),k=a-j,p=tb.pos,q=(z-W.zc-bend(x))/h_,j0=j*NU*4,j1=j0+NU*4;let best=-9,s_=0,z0=0,y0=0,c0=0;
 for(let i=0;i<NU;i++){const o=i*4,zz=p[j0+o]*(1-k)+p[j1+o]*k,yy=p[j0+o+1]*(1-k)+p[j1+o+1]*k,c=p[j0+o+2]*(1-k)+p[j1+o+2]*k;if(i&&(q-z0)*(q-zz)<=0&&zz!==z0){const f=(q-z0)/(zz-z0),y=y0+(yy-y0)*f;if(y>best){best=y;s_=c0+(c-c0)*f}}z0=zz;y0=yy;c0=c}
 return best<-8?z+W.mo:W.zc+W.mo+bend(x)-s_*h_}
export function level(x,z){const a=(phase(x)-AMIN)/(AMAX-AMIN)*(NA-1),j=Math.min(NA-2,Math.floor(a)),k=a-j,p=tb.pos,h_=W.H*Math.max(.02,low(x)),q=(z-W.zc-bend(x))/h_,j0=j*NU*4,j1=j0+NU*4;let best=-9,z0=0,y0=0;
 for(let i=0;i<NU;i++){const o=i*4,zz=p[j0+o]*(1-k)+p[j1+o]*k,yy=p[j0+o+1]*(1-k)+p[j1+o+1]*k;if(i&&(q-z0)*(q-zz)<=0&&zz!==z0){const y=y0+(yy-y0)*(q-z0)/(zz-z0);if(y>best)best=y}z0=zz;y0=yy}
 return best<-8?0:best*h_}
// f: 0 = bottom of the face, 1 = the crest; below 0 is the flat water in front, one unit = one face length
export function rowAt(x,f){const a=(phase(x)-AMIN)/(AMAX-AMIN)*(NA-1),j=Math.min(NA-2,Math.floor(a)),k=a-j,p=tb.pos,S=i=>p[(j*NU+i)*4+2]*(1-k)+p[((j+1)*NU+i)*4+2]*k;
 const iT=Math.round(R[1]*(NU-1)),iC=Math.round(R[2]*(NU-1)),s0=S(iT),L=S(iC)-s0,s=s0+f*L;let i=f<0?iT:iT;if(f<0){while(i>1&&S(i)>s)i--}else{while(i<iC&&S(i+1)<s)i++}
 const A=S(i),B=S(i+1);rowAt.L=L;return Math.min(R[2]+.02,(i+Math.min(1,Math.max(0,(s-A)/(B-A||1))))/(NU-1))}
export function makeWater(tx,sky,day){
 const g=new T.BufferGeometry(),// the flat water from the last row to the sand, and from the first row to the horizon, is laid in steps: one strip hundreds of meters long and a hand wide draws as bright lines over everything
  LA=[1,.5,.24,.10,.035],SE=[.008,.03,.08,.2,.45,1],NV=NU+LA.length+SE.length,ROW=[...LA.map(f=>[0,f]),...Array.from({length:NU},(_,j)=>[j/(NU-1),0]),...SE.map(f=>[1,f])],pos=new Float32Array((NX+1)*NV*3),idx=new Uint32Array(NX*(NV-1)*6);let k=0;
 for(let i=0;i<=NX;i++)for(let j=0;j<NV;j++){pos[k++]=i/NX*2-1;pos[k++]=ROW[j][0];pos[k++]=ROW[j][1]}
 k=0;for(let i=0;i<NX;i++)for(let j=0;j<NV-1;j++){const a=i*NV+j,b=a+NV;idx[k++]=a;idx[k++]=b;idx[k++]=a+1;idx[k++]=b;idx[k++]=b+1;idx[k++]=a+1}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(idx,1));
 const trail=makeTrack();
 const MO={value:0},U={pwA:{value:new T.Vector3()},pwB:{value:new T.Vector3()},pwC:{value:new T.Vector3()},mo_:MO,cauT:LU.cauT,shT:LU.shT,shM:LU.shM,shK:LU.shK,rg:{value:Array.from({length:8},()=>new T.Vector4(0,0,-99,0))},rgc:{value:new T.Vector3(0,0,-1)},sitk:{value:0},rgd:{value:Array.from({length:8},()=>new T.Vector3(1,0,1))},prof:{value:ftex(tb.pos)},vis:{value:ftex(tb.vis)},skyT:{value:sky.tex},dayT:{value:sky.day},sx:SX,foamT:{value:tx.foam},rip:{value:tx.ripple},cl:{value:tx.cloud},chopT:{value:tx.chop},trail:{value:trail.map},trw:{value:trail.at},
  xf:{value:0},xp:{value:0},xm:{value:-4e3},xs:{value:1},mo:MO,sgr:{value:1},zc:{value:0},zm:{value:0},H:{value:4},c:{value:8.86},Vp:{value:8.4},g:{value:.64},t:{value:0},shore:{value:0},bay:{value:new T.Vector4()},edge:{value:new T.Vector4()},rf:{value:new T.Vector3(350,0,0)},PO:{value:new T.Vector4(0,1,0,100)},POk:{value:new T.Vector3(.36,0,-262)},POw:{value:new T.Vector4(0,0,1,0)},POs:{value:1},cst:{value:COAST},hb:{value:new T.Matrix4()},snp:{value:0},seaT:{value:tx.snap?.snapSea||null},tintT:{value:tx.snap?.snapTint||null},lag:{value:0},pool:{value:new T.Vector4(0,0,0,0)},land:{value:TLAND},fat:{value:0},throwK:{value:1},plume:{value:.7},blk:{value:0},
  sun:{value:day.sun},sc:{value:day.sunColor},deep:{value:day.deep},shal:{value:day.shallow},absb:{value:day.absorb},fogC:{value:day.fog},fogK:{value:day.fogK},sand:{value:day.sand},clr:{value:0},rfy:{value:.6},surfer:{value:new T.Vector4(0,-99,0,0)},brd:{value:new T.Vector4(1,0,0,-1)},brs:{value:new T.Vector2(.245,1.98)},brr:{value:new T.Vector4(0,1,0,0)},rain:{value:0},ov:{value:0},chop:{value:1},rough:{value:.5},fw:{value:1},ex:{value:new T.Vector4(0,0,0,1)},exm:{value:new T.Vector2(0,0)},lw:{value:new T.Vector4(0,1,0,0)}};
 const VS=`precision highp float;precision highp sampler2D;
 ${POINT}uniform vec4 bay;uniform float snp;uniform sampler2D prof,vis,cl;uniform float xf,xp,zc,H,Vp,g,t,shore,land,fat,throwK,rough,xm,xs,mo;uniform float sitk;uniform vec4 surfer,brd,pool,ex,brr;uniform vec2 brs,exm;float wl_(float q){return mix(mix(.10,-.55,smoothstep(-.12,-.44,q)),1.5,smoothstep(-.02,.30,q));}
 varying vec3 wp,nn,tx_,bt;varying vec4 q0;varying vec4 q1;varying float vfoam,cz,sunk;flat varying vec3 day;uniform sampler2D dayT;
 float wob(float x){return (.16*sin(x*.21)+.10*sin(x*.47+1.3))*(1.-pool.z);}
 float fold(float x){float q=x-xm;return q>200.?x:xm+sqrt(q*q+xs*xs);}
 // ex: another wave of the set (1 green, 2 broken), how far along it is, its middle and how wide it runs
 // exm: 1 when it breaks from a peak like the main wave does, and a number of its own so no two lines are ragged in the same places
 // a bay with only two places where waves break: along the causeway between them they stay green
 uniform vec4 edge;uniform vec3 rf;float calm(float x){if(bay.x<=0.)return edge.w>0.?smoothstep(rf.x+30.,rf.x+120.,(hb*vec4(x,0.,zc,1.)).x)*smoothstep(55.,120.,abs(x-xp)):0.;float l=(hb*vec4(x,0.,zc,1.)).x;return(1.-max(smoothstep(-820.,-760.,l)*smoothstep(-520.,-590.,l),smoothstep(-400.,-320.,l)))*smoothstep(55.,120.,abs(x-xp));}
 float ph_(float x){float X=fold(x),a=clamp((xp-X)/Vp/g+wob(X-xm),${f(AMIN)},${f(AMAX)});if(ex.x>.5&&exm.x<1.){float q=(x-ex.z)/ex.w,s=exm.y,b=clamp(ex.x-1.,0.,1.),n=mix(.62*sin(x*.019+s)+.38*sin(x*.047+2.*s),1.9*sin(x*.023+s)+1.1*sin(x*.061+1.7*s)+.5*sin(x*.14+s),b);a=mix(clamp(ex.y+n-mix(3.4,7.,b)*smoothstep(.35,1.6,abs(q)),${f(AMIN)},${f(AMAX)}),a,exm.x);}return a;}
 float bend(float x){float d=fold(x)-xp,r=d>0.?-.010*d*d/(1.+d/45.):.002*d*d/(1.-d/30.);if(ex.x>.5&&exm.x<1.){float q=x-ex.z,s=exm.y;r=mix(5.*sin(x*.011+s)*H*.35+2.*sin(x*.029+s*2.)*H*.3-min(q*q*.0006,40.),r,exm.x);}return r+lagF(d);}
 vec4 tb(sampler2D s,float a,int i){float b=(a-${f(AMIN)})/${f(AMAX-AMIN)}*${f(NA-1)};int j=min(int(floor(b)),${NA-2});return mix(texelFetch(s,ivec2(i,j),0),texelFetch(s,ivec2(i,j+1),0),b-float(j));}
 // the shape itself is blended through four neighbours, so the roof of the barrel has no folds in it
 vec4 tc(sampler2D s,float a,int i){float b=(a-${f(AMIN)})/${f(AMAX-AMIN)}*${f(NA-1)};int j=min(int(floor(b)),${NA-2});float k=b-float(j);vec4 p0=texelFetch(s,ivec2(i,max(j-1,0)),0),p1=texelFetch(s,ivec2(i,j),0),p2=texelFetch(s,ivec2(i,j+1),0),p3=texelFetch(s,ivec2(i,min(j+2,${NA-1})),0);
  return p1+.5*k*(p2-p0+k*(2.*p0-5.*p1+4.*p2-p3+k*(3.*(p1-p2)+p3-p0)));}
 // up the point from where it opens, a line runs green until it hits the rocks, and between the rocks and there it is all broken. And nothing breaks where the water is too deep for it
 float ph(float x){float a=ph_(x);if(PO.x>.5&&x<xp-25.){float o=offs(vec2(x,zc+bend(x)));if(x<xm&&hb[0][0]>0.){float b=(xp-xm-xs)/Vp/g;if(b>0.)a=mix(a,max(a,min(b+wob(x-xm),${f(AMAX)})),(ex.x>.5?1.:smoothstep(2.5,5.,b))*smoothstep(-48.,-13.,(hb*vec4(x,0.,zc,1.)).x-POk.z)*smoothstep(PO.w+25.,PO.w,o));}if(x<xm)a=mix(a,max(a,6.),smoothstep(0.,-25.,x-xm)*smoothstep(42.,20.,o));a=mix(a,min(a,-1.6),smoothstep(PO.w+20.,PO.w+45.,o)*smoothstep(-25.,-60.,x-xp));}return mix(a,min(a,-6.),calm(x));}
 float hk_=1.;vec3 P(float x,vec4 p){float b=zc+bend(x),h=H;if(PO.x>.5){hk_=smoothstep(-6.,16.*H*POs+10.,offs(vec2(x,b))+PO.x-1.);h*=hk_;}return vec3(x,p.y*h,b+p.x*h);}
 void main(){float x=xf+${f(XA)}*sinh(position.x*${f(XK)});int i=int(position.y*${f(NU-1)}+.5);float a=ph(x);
  vec4 p=tc(prof,a,i);vec3 w=P(x,p);float hw_=H*hk_;/* the wave's height right here: near the sand it has shrunk, and the water's own coordinates must shrink with it or the foam is drawn out into streaks */float sk_=1.-smoothstep(.07,.16,hk_);/* 1 where the wave has died in front of the sand: nothing of it is drawn there, or its colors would lie on calm water as a thin strip */vec3 w0_=w;int ia=max(i-1,0),ib=min(i+1,${NU-1});
  vec3 du=P(x,tc(prof,a,ib))-P(x,tc(prof,a,ia));float e=.06+abs(x-xf)*.02;vec3 dx=P(x+e,tc(prof,ph(x+e),i))-P(x-e,tc(prof,ph(x-e),i));
  vec3 n=normalize(cross(dx,du));if(length(cross(du,dx))<1e-7)n=vec3(0,1,0);
  float u=position.y;float M=zc+mo+bend(x)-p.z*hw_; // where this water was before the wave picked it up. Lines of waves bend and shift, the water under them does not
  // whitewater: white, and rough in shape
  float fs_=fat*(1.-pool.z),dn_=fs_*2.*clamp((${f(R[2])}-u)/${f(R[2]-R[1])},0.,1.);float bore=smoothstep(land-.05+.35*pool.z,land+1.1+.6*pool.z+fs_*.9,a-dn_)*smoothstep(${f(R[1]*.75)},${f(R[1]+.03)},u)*(1.-smoothstep(${f(R[5]-.02)},${f(R[5]+.10)},u));
  float inside=step(u,${f(R[4]-.015)})*(1.-smoothstep(land+1.5+fat*1.6,land+2.8+fat*1.6,a));bore*=1.-inside;
  float age=max(a-land,0.);
  float l1=smoothstep(${f(R[4]-.05)},${f(R[4]+.02)},u)*(1.-smoothstep(${f(R[4]+.05)},${f(R[5]+.02)},u))*smoothstep(.12,1.1,a);
  // thrown-up water where the lip lands
  float zl=p.x-1.75*throwK;float spl=exp(-zl*zl*2.2)*smoothstep(land-.1,land+.25,a)*(1.-smoothstep(land+1.2,land+3.2,a))*step(u,${f(R[1]+.01)})*(1.-fat);
  vec3 nq=vec3(x,w.y,w.z-t*2.);
  float n1=.5,n2=.5,n3=.5;if(bore+spl+l1>0.){n1=textureLod(cl,vec2(x*.045+t*.05,(w.z-zc)*.05+w.y*.07-t*.17),0.).r;n2=textureLod(cl,vec2(x*.15-t*.08,(w.z-zc)*.14+w.y*.16+t*.31),0.).g;n3=textureLod(cl,vec2(x*.36,(w.z-zc)*.3+w.y*.33-t*.5),0.).g;}
  float bump=(n1-.5)*1.5+(n2-.5)*.95+(n3-.5)*.55;
  float dsp=max(bump*mix(.36,.20,smoothstep(${f(R[4])},${f(R[5])},u))*(1.-.45*fat)+.05,-.01-.4*smoothstep(land+2.8,land+4.4,a));w+=n*bore*dsp*smoothstep(3.,15.,distance(cameraPosition,w))*H*.62*mix(1.,.7,smoothstep(3.,9.,age))*(1.+fat*.7);
  w.y+=spl*H*(.03+.11*smoothstep(0.,.8,n1-.25+(n2-.5)*.7));
  // the lip is torn, and each tear belongs to the water it is in: it falls with it (te = when that water left the crest)
  if(a>.1&&u>${f(R[2]+.02)}&&u<${f(R[5])}){float te=t-p.x/throwK*g*step(${f(R[2])},u),tm=mix(1.,.42,pool.z)*smoothstep(${f(R[2]+.02)},${f(R[4]-.02)},u)*(1.-smoothstep(${f(R[4]+.02)},${f(R[5]-.01)},u))*smoothstep(.10,.8,a);
   float k1=textureLod(cl,vec2(x*.13,te*.62),0.).a,k2=textureLod(cl,vec2(x*.37+.4,te*1.7),0.).a,k3=textureLod(cl,vec2(x*.9,te*4.1),0.).g;float top=step(${f(R[4]-.004)},u);
   float nc=smoothstep(3.,15.,distance(w,cameraPosition));if(nc<1.){k1=mix(textureLod(cl,vec2(x*.11,te*.40),3.).r,k1,nc);k2=mix(textureLod(cl,vec2(x*.31+.4,te*.95),3.2).r,k2,nc);} // up close, only tears the mesh can draw as curves; the fine ones are cut pixel by pixel
w+=vec3(0.,-.62,1.)*tm*tm*((k1-.45)*mix(.24,.34,nc)+(k2-.45)*mix(.09,.30,nc)+(k3-.45)*.20*tm*nc)*H*min(1.,a)*mix(1.,.95,fat);
   w+=n*top*smoothstep(${f(R[5])},${f(R[4]+.03)},u)*smoothstep(.15,.9,a)*max(0.,(k1-.40)*.13+(k2-.42)*.12*nc+(k3-.45)*.09*nc)*H*(1.-.4*fat);}
  w+=vec3(0,-.4,1.)*l1*((n3-.5)*(.10+fat*.10)+(n2-.5)*fat*.16)*H*smoothstep(${f(R[4]+.09)},${f(R[4])},u);
  // the very top is never a clean line: wind lifts it into small peaks
  if(a>-2.6&&u>${f(R[4]-.07)}&&u<${f(R[5]+.1)}){float cr=exp(-pow((u-${f(R[5])})/.030,2.))+.8*exp(-pow((u-${f(R[4]+.03)})/.030,2.))*smoothstep(.1,.8,a);float j1=textureLod(cl,vec2(x*.09+t*.05,t*.05),0.).a,j2=textureLod(cl,vec2(x*.31-t*.10,.3+t*.08),0.).a;w.y+=cr*smoothstep(-2.6,-.4,a)*((j1-.42)*.05+(j2-.42)*.06)*H*mix(1.,.12,pool.z);}
  if(sk_>0.){w=mix(w,w0_,sk_);n=normalize(mix(n,vec3(0.,1.,0.),sk_));bore*=1.-sk_;spl*=1.-sk_;a=mix(a,-8.,sk_);M=mix(M,w.z+mo,sk_);}
  // the board presses the water down under it, so a curved face never swallows the middle of a straight board
  if(brd.w>=0.){vec3 bq=w-surfer.xyz;if(dot(bq,bq)<9.){float al=dot(bq,brd.xyz);vec3 bu=normalize(n*(n.y<0.?-1.:1.)-brd.xyz*dot(n*(n.y<0.?-1.:1.),brd.xyz)),lt=cross(brd.xyz,bu);float cp_=-.05;
   if(brr.w>0.){float q_=al/brs.y,sr_=dot(cross(brd.xyz,brr.xyz),bu),lo_=dot(bq,lt)*sign(dot(cross(brd.xyz,brr.xyz),lt)*sr_);cp_=mix(-.05,-.10*max(dot(brr.xyz,bu),0.)-brs.x*abs(sr_)*wl_(q_),brr.w);
    // the water it pushes aside stands up along the outside of the turn
    w+=bu*brr.w*.13*exp(-pow((lo_-.30)/.16,2.))*smoothstep(.16,-.10,q_)*smoothstep(-.95,-.45,q_)*step(u,${f(R[2])});bq=w-surfer.xyz;}
   float hb=dot(bq,bu)-cp_;
   w-=bu*max(hb,0.)*(1.-sitk)*smoothstep(brs.x+.40,brs.x+.08,abs(dot(bq,lt)))*smoothstep(brs.y*.62+.25,brs.y*.62-.1,abs(al))*smoothstep(.75,.40,hb)*step(u,${f(R[2])});}}
  // small swell in front and behind
  float flatw=1.-smoothstep(${f(R[1]*.5)},${f(R[1])},u)*(1.-smoothstep(${f(R[5])},${f(R[5]+.14)},u));flatw=mix(flatw,1.,sk_);
  flatw*=mix(.10,1.,smoothstep(.8,6.,length(vec2(x,w.z)-surfer.xz)))*mix(1.,.05,pool.z);
  {float ch=max(0.,rough-.75);if(ch>0.){float s1=textureLod(cl,vec2(x*.010+t*.004,M*.016+t*.013),0.).a,s2=textureLod(cl,vec2(x*.022-t*.006,M*.030+t*.02),0.).a;float e2=1.-abs(s1-.5)*4.;w.y+=flatw*ch*(max(-.4,e2)*.52+(s2-.5)*.95);}}
  flatw*=1.-.85*smoothstep(60.,240.,zc-w.z);w.y+=flatw*mix(.55,1.25,smoothstep(.2,1.3,rough))*(.16*sin(M*.33+t*.7+x*.06)+.10*sin(x*.31-M*.21+t*1.1)+.22*(textureLod(cl,vec2(x,M)*.011,0.).r-.5));
  // dry rock right behind the reef (reef_ with a short run in, under 100 m): the wave dies where the rock starts, or it would stand up out of the land
  float SUNK=ex.x>.5?.35+.35*H:0.; // a sheet laid over the sea has to go under it
  if(rf.y>0.&&rf.z<100.&&edge.w>0.){vec2 l_=(hb*vec4(w,1.)).xz;float e_=(l_.x-edge.x)*(l_.x>edge.x?edge.y:edge.z),k_=smoothstep(-16.,2.,l_.y-(sqrt(e_*e_+edge.w*edge.w)-edge.w));w.y=mix(w.y,min(w.y,0.)-SUNK,k_);n=normalize(mix(n,vec3(0.,1.,0.),k_));}
  // the last row toward land reaches all the way to the sand, so there is never a gap to look into
  if(PO.x>.5&&PO.x<1.5){float o_=offs(w.xz)+14.;if(o_<0.){M+=o_*1.4;w.z+=o_*1.4;w.y=min(w.y,0.)-SUNK;n=vec3(0.,1.,0.);}else if(i==0&&position.z>0.){float z1=w.z;for(int k=0;k<5;k++)z1+=(offs(vec2(w.x,z1))+14.)*1.35;z1=mix(w.z,z1,position.z);M+=z1-w.z;w.z=z1;w.y=0.;n=vec3(0.,1.,0.);}}else{float z1=shore+16.;if(bay.x<0.)z1+=max(-10.,cs_((hb*vec4(w.x,0.,0.,1.)).x,0));/* the water follows the real waterline into the bay */else if(bay.x>0.){float e_=(w.x-bay.z)*bay.w;z1-=min(130.,e_<0.?bay.x*e_*e_:bay.y*e_*max(e_-20.,0.));w.z=min(w.z,z1);}if(i==0&&position.z>0.&&z1>w.z){z1=mix(w.z,z1,position.z);M+=z1-w.z;w.z=z1;w.y=0.;n=vec3(0.,1.,0.);}}
  // and the first row out to sea reaches the horizon, also when the wave itself has sunk to nothing
  if(i==${NU-1}&&position.z>0.){float z2=zc-1200.;if(z2<w.z){z2=mix(w.z,z2,position.z);M+=z2-w.z;w.z=z2;w.y=0.;n=vec3(0.,1.,0.);}}
  if(ex.x>.5){float ed=max(smoothstep(${f(R[1]*.85)},${f(R[1]*.5)},u),smoothstep(${f(R[5]+(1-R[5])*.18)},${f(R[5]+(1-R[5])*.60)},u));ed=max(ed,sk_);w.y-=ed*(.35+.35*H);}
  cz=0.;if(PO.x>.5){float d_=fold(x)-xp;if(d_<-25.)cz=bend(x)*smoothstep(-25.,-45.,d_);} // where the crest is, for a line that swings round to the beach
  wp=w;nn=n;tx_=normalize(dx);bt=normalize(du+vec3(0,1e-6,0));if(sk_>0.){tx_=normalize(mix(tx_,vec3(1.,0.,0.),sk_));bt=normalize(mix(bt,vec3(0.,0.,-1.),sk_));}sunk=sk_;q0=vec4(a,u,M,p.w*hw_*(1.-sk_));q1=vec4(tb(vis,a,sk_>.5?0:i).xy,spl,p.z);vfoam=max(bore,spl);
  day=texelFetch(dayT,ivec2(0),0).rgb;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
 const FS=`precision highp float;precision highp sampler2D;
 varying vec3 wp,nn,tx_,bt;varying vec4 q0;varying vec4 q1;varying float vfoam,cz,sunk;flat varying vec3 day;
 uniform vec3 pwA,pwB,pwC;uniform sampler2D foamT,rip,cl,trail,chopT;uniform float xp,zc,zm,H,c,Vp,g,t,shore,lag,fogK,land,fat,sgr;uniform vec3 sun,sc,deep,shal,absb,fogC,sand;uniform float blk;uniform float sitk;uniform vec4 surfer,brd,ex,lw,trw,brr;uniform vec2 brs;float wl_(float q){return mix(mix(.10,-.55,smoothstep(-.12,-.44,q)),1.5,smoothstep(-.02,.30,q));}uniform float clr,rfy,ov,rain,chop,rough,fw;uniform vec4 rg[8];uniform vec3 rgc;uniform vec3 rgd[8];uniform float mo_;${CAU}${SHW}${SKYFN}${POOLFN+HALLFN()+worksFn()}
 ${POINT}uniform vec4 bay;float shoreV,offV;uniform vec4 edge;uniform vec3 rf;float surfs(vec2 p){if(bay.x<=0.)return edge.w>0.?smoothstep(rf.x+120.,rf.x+30.,(hb*vec4(p.x,0.,p.y,1.)).x):1.;float l=(hb*vec4(p.x,0.,p.y,1.)).x;return max(smoothstep(-820.,-760.,l)*smoothstep(-520.,-590.,l),smoothstep(-400.,-320.,l));}float bayF(float x){if(bay.x<0.)return -cs_((hb*vec4(x,0.,0.,1.)).x,0);float e=(x-bay.z)*bay.w;return e>690.?-3000.:min(900.,e<0.?bay.x*e*e:bay.y*e*max(e-20.,0.));}
// a place with its own sea map (Snapper Rocks): the distance to the real rocks and sand, where the water breaks up white, and the color the real sea has there
 uniform float snp;uniform sampler2D seaT,tintT;float sds_=0.,sfo_=0.;vec2 sl_=vec2(0.);vec4 air_=vec4(0.);
 void seaMap(){sl_=(hb*vec4(wp,1.)).xz;vec2 q=(sl_-vec2(-420.,-90.))/vec2(1290.,420.);vec2 m=texture2D(seaT,vec2(q.x,1.-q.y)).rg;float e=(m.r*255.-130.)/3.125,f=offV;sds_=mix(e,max(e,f),smoothstep(32.,39.,e));if(q.y<0.)sds_=max(39.,f);sfo_=m.g*smoothstep(0.,.09,q.y+.03*sin(sl_.x*.09)+.02*sin(sl_.x*.23))*smoothstep(0.,.02,min(q.x,1.-q.x));}
 const vec4 WV[8]=vec4[8](vec4(0.648645,0.761091,0.950000,1.678176),vec4(0.175487,0.984482,1.368000,2.013811),vec4(-0.822593,0.568631,1.969920,2.416574),vec4(0.948409,0.317050,2.836685,2.899888),vec4(-0.767443,0.641117,4.084826,3.479866),vec4(0.042016,0.999117,5.882150,4.175839),vec4(0.726256,0.687424,8.470295,5.011007),vec4(-0.946051,0.324017,12.197225,6.013208));const vec4 WP[6]=vec4[6](vec4(0.564642,0.825336,1.150000,1.678541),vec4(0.141120,-0.989992,1.748000,2.069444),vec4(-0.772764,0.634693,2.656960,2.551382),vec4(0.998543,0.053955,4.038579,3.145555),vec4(-0.699875,-0.714266,6.138640,3.878101),vec4(0.033623,0.999435,9.330733,4.781244));
 vec2 rp(vec2 p){return texture2D(rip,p).xy;}
 float lg(vec2 p){vec2 x=dFdx(p),y=dFdy(p);return .25*log2(dot(x,x)*dot(y,y)+1e-24);} // how fine a detail one pixel can show here

 void main(){float pon=pool.z;offV=0.;float rz=wp.z;if(PO.x>.5){offV=offs(wp.xz);if(PO.x>1.5)rz=-offV;shoreV=PO.x>1.5?shore:wp.z+offV;}else shoreV=shore-bayF(wp.x);if(snp>.5){seaMap();shoreV=wp.z+sds_;}
#define shore shoreV
  vec2 wpx_=dFdx(wp.xz),wpy_=dFdy(wp.xz);if(pon>.5&&pin(wp.xz)<0.)discard; // the pool ends at its walls
  // how fast the water's own coordinates change across the screen, worked out once. With these, detail is only fetched where it shows
  vec2 bw=vec2(wp.x,wp.z-zc+wp.y*1.1-t*1.6),lc=vec2(wp.x,-max((wp.z-zc)/H,0.)*g*5.);float Lq=lg(vec2(wp.x,q0.z)),Lb=lg(bw),Ll=lg(lc);
  float a=q0.x,u=mix(q0.y,step(${f(R[4])},q0.y),sunk)/* where the wave has died, what was in front of its crest turns into the water in front, and what was behind it into the water behind. Going to the front from both sides left a blue band of its face lying on the shallows */,M=q0.z,thick=q0.w,see=q1.x,lip=q1.y;vec3 V=cameraPosition-wp;float dist=length(V);V/=dist;
  vec3 N=normalize(nn),Tx=normalize(tx_),B=normalize(bt);
  if(blk>.01&&pon<.5&&u<${f(R[5]+.05)}&&dot(N,V)<0.){N=-N;B=-B;}
  if(bay.x>0.){vec2 q_=(hb*vec4(wp,1.)).xz;if(q_.x>-840.&&q_.x<480.&&q_.y>14.)discard;} // behind the causeway is the harbor, which has its own water
  if(a>.1&&u>${f(R[2]+.04)}&&u<${f(R[5]-.02)}&&abs(u-${f(R[4])})>.008&&dot(normalize(nn),V)<-.04)discard; // the thrown sheet has two skins. Where one is seen from inside the lip it has poked through the other
  if(pon>.5&&a>.1&&abs(u-${f(R[4])})<=.008){vec3 fg_=cross(dFdx(wp),dFdy(wp));fg_*=sign(dot(fg_,V));if(dot(normalize(fg_),N)<-.12)discard;} // the pool's lip is thick enough for the camera to pass through it: from in there its front edge must not be left hanging
  // the rest of the swell: long low lines behind the wave and in front of it, seen from a distance and from the air
  float swq=0.,swf=0.;if(dist>45.&&pon<.5){vec3 zf=vec3(0.,1.,wp.z);if(PO.x>.5)zf=lines(wp.xz);swq=zf.z*.105-t*.72+1.5*sin(wp.x*.0052+wp.z*.0013)+.7*sin(wp.x*.0131+2.);float swg=.35+.65*smoothstep(-.6,.7,sin(wp.z*.0147-t*.05+wp.x*.0021));swf=smoothstep(45.,150.,dist)*smoothstep(1.2*H+14.,3.*H+46.,abs(wp.z-zc-cz))*(1.-smoothstep(${f(R[1])},${f(R[1]+.05)},u)*(1.-smoothstep(${f(R[5])},${f(R[5]+.03)},u)))*smoothstep(4.,40.,shore-wp.z)*smoothstep(1100.,420.,dist)*surfs(wp.xz)*(lag>0.?smoothstep(20.,-30.,rz):1.)*(1.-pon);
  float swn=cos(swq);swn=swn*swn*sign(swn)*.5+swn*.5;N=normalize(N+vec3(zf.x,0.,zf.y)*swn*swf*swg*.085*clamp(H/2.4,.5,1.6));}
  float up=clamp(1.-N.y,0.,1.);
  // the far end of the shoulder is a low swell, not a wall: it takes the light like the open sea around it
  float sf_=smoothstep(.22,.34,fat);float swl=mix(1.,smoothstep(-5.6,mix(-2.9,.2,sf_),a),smoothstep(mix(14.,3.,sf_),mix(38.,16.,sf_),dist)*(1.-pon));float LOW=pon>.5?1.:smoothstep(.12,.45,H);swl*=LOW;
  float face0=smoothstep(${f(R[1])},${f(R[1]+.10)},u)*(1.-smoothstep(${f(R[4]-.02)},${f(R[4])},u))*swl,face=face0*(1.-.75*smoothstep(${f(R[2]-.13)},${f(R[2])},u)*(1.-smoothstep(-.5,.4,a))); // before it throws, the face runs into the back without a seam
  float pf_=pon*face*(1.-smoothstep(.64,.69,u));bool wal=pf_>.985; // the pool's wall has its own ripples (further down). Where it is all wall, the sea's are not worked out
  // ---- ripples, stretched up the face as the wave draws the water up it
  vec2 m=vec2(wp.x,M),ms=vec2(wp.x*1.15,M*.30);float far=1./(1.+dist*.012);
  vec2 r=vec2(0);float wv=t*.045;
  #define RP(q) (rp((q)*.031+vec2(wv*.5,wv))*.60+rp((q)*mat2(.6,.8,-.8,.6)*.087+vec2(-wv,wv*1.3))*.62)
  #define RPL(q) (textureLod(rip,(q)*.031+vec2(wv*.5,wv),Lq+3.22).xy*.60+textureLod(rip,(q)*mat2(.6,.8,-.8,.6)*.087+vec2(-wv,wv*1.3),Lq+4.71).xy*.62+textureLod(rip,(q)*mat2(.8,-.6,.6,.8)*.23+vec2(wv*2.,-wv*2.6),Lq+6.11).xy*.62*far+textureLod(rip,(q)*vec2(.61,.53)+vec2(-wv*4.,wv*5.),Lq+7.42).xy*.5*far*far)
  // open water and the open face: short crossing chop, a little longer along the wave than up it. In the throat the water is drawn out into ribs
  // with little wind or wind off the beach, the climbing water is drawn out smooth in long lines over the whole face. Only side wind, onshore wind and storms leave it lumpy
  float cln=1.-smoothstep(.75,1.,rough),thr1=max(mix(.12,.75,cln),smoothstep(-.55,.75,a+(u-.4)*1.6))*(1.-.35*fat),thr0=face*thr1,sg=sgr; // sgr: small days have finer ripples. One size for the whole day: a size that follows the wave's height as it grows drags the pattern along, by the distance to the beach times the change

  vec2 mo=vec2(wp.x*.72,M)/sg,mt=vec2(wp.x*mix(1.25,.80,pon),M*mix(.20,.40,pon))/sg;
  // (the normal leans away from the uphill side: minus along x, and plus along the profile, which runs against the sheet's own second axis)
  float ys=1.-2.*smoothstep(.15,.75,face); // on the open face the bright side of each wavelet is the one tipped up to the sky
  #define CHL(q) (vec2(-1.,ys)*(textureLod(chopT,(q)*.095+vec2(wv*.5,wv*.7),Lt+5.60).xy*.85+mat2(.956,.292,-.292,.956)*textureLod(chopT,(q)*mat2(.956,.292,-.292,.956)*.31+vec2(-wv*1.3,wv),Lt+7.31).xy*.75+mat2(.921,-.390,.390,.921)*textureLod(chopT,(q)*mat2(.921,-.390,.390,.921)*.87+vec2(wv*3.,wv*2.),Lt+8.80).xy*.62*far))
  vec3 cA_=texture2D(chopT,mo*.095+vec2(wv*.5,wv*.7)).xyz,cB_=texture2D(chopT,mo*mat2(.956,.292,-.292,.956)*.27+vec2(-wv*1.3,wv)).xyz; // read once, used for the slopes here and for the light further down
  bool stl=pon>.5&&face<.02||wal;/* still pool water keeps only a twentieth of these small ripples (further down), so there they are not worked out */ float Lt=Lq-log2(sg);if(thr0<.99&&!stl){ // a few clear sizes of wavelet, each one crisp. Too many fine layers on top of each other turn to grain
   r=vec2(-1.,ys)*(cA_.xy+mat2(.956,.292,-.292,.956)*cB_.xy*.95+mat2(.921,-.390,.390,.921)*texture2D(chopT,mo*mat2(.921,-.390,.390,.921)*.71+vec2(wv*3.,wv*2.)).xy*.55*far)*1.35+RP(m)*mix(.10,.42,smoothstep(20.,70.,dist));}if(thr0>.01&&!wal)r=mix(r,CHL(mt)*vec2(1.5,.55)+RPL(ms)*.25,thr0);if(dist<26.&&!stl)r+=textureLod(rip,m*1.7+vec2(wv*9.,wv*7.),Lq+9.77).xy*mix(.10,mix(.42,.13,cln),thr0)*smoothstep(26.,4.,dist);if(dist<14.&&!stl){vec2 r0=vec2(0),r1=vec2(0),o4=vec2(-wv*13.,wv*17.);if(thr0<.99)r0=textureLod(rip,m*4.3+o4,Lq+11.1).xy;if(thr0>.01)r1=textureLod(rip,ms*4.3+o4,Lq+10.33).xy;r+=mix(r0,r1,thr0)*mix(.14,mix(.34,.10,cln),thr0)*smoothstep(14.,3.,dist);}
  r*=mix(1.,.62,cln*(1.-pon)*smoothstep(30.,8.,dist)*smoothstep(.0,.25,face)*(1.-.5*thr0));
  if(rough>.8)r+=texture2D(chopT,mo*.021+vec2(wv*.3,wv*.5)).xy*(rough-.8)*.8*(1.-.7*face);
  // the wall up close is not combed smooth. What wraps round it are short torn ripples, each with a dark side and a bright one
  float chp=0.,chf=(1.-pon)*thr0*mix(.55,1.,smoothstep(34.,6.,dist))*smoothstep(90.,40.,dist)*(1.-.6*fat)*(1.-.7*smoothstep(.9,1.7,rough)*smoothstep(${f(R[2]-.16)},${f(R[2]+.02)},u))*(1.-.94*(1.-pon)*smoothstep(${f(R[2]-.20)},${f(R[2]-.02)},u));if(chf>.01){vec2 q1=vec2(wp.x*.30+M*.07,M*.200-t*.02),q2=vec2(wp.x*.70-M*.16,M*.52+.3);vec4 c1=textureLod(chopT,q1,Lq+7.9),c2=textureLod(chopT,q2,Lq+9.2);float wr=.35+1.3*smoothstep(.36,.64,textureLod(cl,vec2(wp.x*.09,M*.045+.6),3.).r);
   r+=vec2(-1.,ys)*(c1.xy*vec2(1.25,.75)+c2.xy*vec2(.95,.80)*mix(.45,1.,smoothstep(24.,5.,dist)))*chf*wr*mix(1.,.40,cln);chp=((c1.z-.45)*1.25+(c2.z-.45)*1.15)*chf*wr;}
  float calm=mix(1.,mix(.80,.55,cln),face)*mix(1.,.9,smoothstep(1.,.2,see));
  // long vertical ribs seen on a clean face
  float ribs=0.;if(thr0>.01&&!wal)ribs=.8*(textureLod(cl,vec2(wp.x*.16,M*.012),Lq+4.49).g-.5)*.9+(textureLod(cl,vec2(wp.x*.5,M*.03+.4),Lq+5.97).a-.5)*.5;
  r*=calm*chop;if(rain>0.&&dist<30.){vec2 rq=vec2(wp.x,M)*5.2;for(int i=0;i<2;i++){vec2 ic=floor(rq),fc=fract(rq)-.5;float hs=fract(sin(dot(ic,vec2(12.98,78.23))+float(i))*43758.5),ti=fract(t*1.4+hs*9.);vec2 of=vec2(fract(hs*17.),fract(hs*31.))*.4-.2;vec2 e=fc-of;float l=length(e),w=l-ti*.42;r+=normalize(e+1e-4)*sin(w*42.)*smoothstep(.10,.0,abs(w))*(1.-ti)*(1.-ti)*rain*.8*smoothstep(30.,6.,dist);rq=rq*1.7+7.3;}}r.x+=ribs*thr0*mix(mix(.10,.38,smoothstep(${f(R[2]-.20)},${f(R[2]-.02)},u)),.07,pon); /* the roof is drawn out into long streaks of glass */
  // the water climbing the wall is combed into long lines that lie along the wave and tilt up it. Each has a bright side and a dark one
  float lsm=0.,lnk=face*smoothstep(.20,.75,face)*(1.-pon)*(1.-.5*smoothstep(-.7,.5,a))*(1.-.75*fat)*(1.-smoothstep(${f(R[2]-.16)},${f(R[2]+.02)},u))*smoothstep(75.,30.,dist);if(lnk>.01){vec2 l1=vec2(wp.x*.021+M*.012,M*.125+wv*.4),l2=vec2(wp.x*.055+M*.03+.3,M*.34-wv*.7),l3=vec2(wp.x*.15+M*.07+.6,M*.86+wv);
   float lm=textureLod(cl,vec2(wp.x*.021,M*.055+.2),Lq+4.).r*.6+textureLod(cl,vec2(wp.x*.06+.4,M*.16),Lq+5.).g*.4;lnk*=(.25+1.35*smoothstep(.38,.60,lm))*mix(.30,1.,smoothstep(.08,.42,abs(dot(N,V))));
   lsm=textureLod(chopT,l1,Lq+6.4).y*.78+textureLod(chopT,l2,Lq+7.8).y*.46+textureLod(chopT,l3,Lq+9.).y*.20*smoothstep(28.,6.,dist);r+=vec2(-.10,ys)*lsm*.50*lnk;lsm=lnk*lsm/(abs(lsm)+.45);}
  // inside the pool's barrel the glass is alive: short torn ripples wrap round with the water, each with a dark side and a bright one
  float inb=pon*face*smoothstep(-1.1,.7,a),pch=0.,gln=0.;if(inb>.01&&dist<40.&&!wal){float sl_=wp.x+M*.10,nr_=smoothstep(24.,4.,dist);vec4 c1=textureLod(chopT,vec2(sl_*.62,M*.085-t*.015),Lq+7.4),c2=textureLod(chopT,vec2(sl_*1.7+.2,M*.21+.3),Lq+8.6),c3=textureLod(chopT,vec2(sl_*.17,M*.035),Lq+6.4),c4=textureLod(chopT,vec2(sl_*4.1,M*.50+.7),Lq+9.8);float wd_=mix(1.,.14,smoothstep(6.,13.,dist)),wr=wd_*.30+wd_*1.3*smoothstep(.36,.64,textureLod(cl,vec2(sl_*.11,M*.05+.6),3.).r);
   r+=vec2(-1.,ys)*(c1.xy*vec2(1.2,.6)*.32+c2.xy*vec2(1.,.6)*.32*nr_+c4.xy*vec2(1.,.6)*.20*nr_*nr_+c3.xy*vec2(1.,.6)*.10)*inb*wr;pch=((c1.z-.60)*1.1+(c2.z-.60)*1.1*nr_+(c4.z-.60)*.7*nr_)*inb*wr;gln=smoothstep(.38,.80,(c2.z-.5)+(c1.z-.5)*.8+(c4.z-.5)*.5)*inb*wr*nr_;pch*=1.-pf_;gln*=1.-pf_;}
  if(pon>.5&&u>${f(R[3]-.03)}&&a>.02){float so_=smoothstep(${f(R[4])},${f(R[4]+.03)},u)*(1.-smoothstep(${f(R[5]+.01)},${f(R[5]+.045)},u))*smoothstep(.0,.35,a),te=t-max((wp.z-zc)/H,0.)*g;vec2 lq=vec2(wp.x,te*4.6);
   r+=(textureLod(chopT,lq*vec2(.95,.62),Lq+8.6).xy*.42+textureLod(chopT,lq*vec2(.33,.17)+.3,Lq+7.1).xy*.42+textureLod(chopT,lq*vec2(2.3,1.6)+.6,Lq+10.1).xy*.40*smoothstep(26.,8.,dist))*so_;
   float fe_=smoothstep(${f(R[3]-.02)},${f(R[3]+.004)},u)*(1.-smoothstep(${f(R[5])},${f(R[5]+.03)},u))*(1.-so_);/* only the lip: on the flat behind the wave it drew long straight lines */r+=(textureLod(chopT,vec2(wp.x*.55,te*1.9),Lq+7.8).xy*.8+textureLod(chopT,vec2(wp.x*1.6,te*4.),Lq+9.3).xy*.6)*fe_;}
  // the pool's wall: the water climbs it, so every ripple is drawn out UP the wall and never along it. Lines along the wave run together in the distance and look like beams of light
  float dk_=0.,sq_=wp.x+M*.14,pz_=0.;if(pf_>.01){float nr_=smoothstep(26.,5.,dist);vec4 k0=textureLod(chopT,vec2(sq_*.13,M*.085+t*.01),Lq+5.8),k1=textureLod(chopT,vec2(sq_*.47,M*.21),Lq+7.3),k2=textureLod(chopT,vec2(sq_*1.35+.3,M*.50+.1),Lq+9.2),k3=vec4(0.,0.,.5,0.);if(nr_>.02)k3=textureLod(chopT,vec2(sq_*3.7,M*1.30+.7),Lq+10.9);
   float pt_=.45+1.1*smoothstep(.36,.64,textureLod(cl,vec2(sq_*.085,M*.07+.6),3.).r)+.75*smoothstep(.34,.52,u);r*=1.-pf_;r+=vec2(-1.,ys)*.74*(1.-.35*smoothstep(.46,.58,u))*(k0.xy*vec2(.55,.50)+k1.xy*vec2(.95,.42)*.55*pt_+k2.xy*vec2(1.,.42)*.50*pt_*mix(.35,1.,nr_)+k3.xy*vec2(1.,.45)*.26*nr_*pt_*smoothstep(.15,.75,u/.5))*pf_*1.;pz_=(k1.z-.5)*.5+(k2.z-.5)*.35*nr_+(k3.z-.5)*.2*nr_;}
  // ---- the surfer's track: a groove, and the white line it leaves
  // painted onto the water itself (track.js), so it goes where the water goes: up the wall, over the roof and into the lip
  float tr=0.,trl_=0.,trs_=1.;if(trw.w>.5&&u<${f(R[4])}&&wp.x>trw.x+.5&&wp.x<trw.x+${f(TS-.5)}&&M>trw.y+.5&&M<trw.y+${f(TS-.5)}){vec4 k=textureLod(trail,vec2(wp.x,M)*${f(1/TS)},0.);if(k.z>.03){float as_x=abs(k.x),age=mod(t-k.y+64.,64.),s_=k.x*sign(k.w+1e-4),as_=abs(k.w),st=k.z;if(age<9.){
    // where the rail cut there is a hard line. The foam it threw lies on the side behind the board, and that side opens up with time
    float op_=1.-exp(-age*1.7),wc=.05+.08*st,wl=.10+.20*st+(.20+1.30*st)*op_,wm=mix(.5*(wc+wl),s_<0.?wc:wl,as_),q=abs(s_)/wm;
    vec2 tq=vec2(wp.x,wp.z+mo_-wp.y);vec2 dx_=dFdx(tq),dy_=dFdy(tq);tq=mat2(.82,.57,-.57,.82)*tq;float dA=dot(dx_,dx_)+1e-12,dB=dot(dy_,dy_)+1e-12,an_=clamp(.5*abs(log2(dA/dB)),0.,4.),L0=.25*log2(dA*dB)+.34*an_; // seen edge on, the lace closes up into a line instead of breaking into a comb
    float n0=textureLod(foamT,tq*.42+.6,L0+8.75).b,n1=textureLod(foamT,tq*1.15+.2,L0+10.2).g,n2=textureLod(foamT,tq*2.6,L0+11.38).r,nn_=textureLod(foamT,tq*.50+.13,L0+9.).r*.42+n1*.34+n2*.24;
    // how much foam there should be here, and then the foam's own holes and strands decide which points get it, so it is lace and never a soft band
    q+=(.51-n0)*2.1*op_+(.62-n1)*.55;float pk=clamp((nn_-.36)*2.1,0.,1.),ln_=exp(-pow((s_-.02)/(.05+.06*st),2.))*as_*smoothstep(.12,.5,st);
    float D=(1.-smoothstep(.15,1.05,q))*(.52+.38*st)*exp(-age*mix(.62,.17,st))+.62*exp(-age*mix(5.,3.4,st))*(1.-smoothstep(.4,1.05,q))+.42*ln_*exp(-age*.30);
    float fe_=smoothstep(.03,.13,st)*(1.-smoothstep(.80,1.05,as_x/(.45+1.35*st)));D*=fe_;float gw_=.16+.22*st;trl_=st;trs_=mix(.58,1.12,smoothstep(.30,.72,n1*.55+n2*.45))*mix(1.,.86,smoothstep(.2,.6,n0));tr=smoothstep(1.-D,1.-D+.30+.13*an_+.10*smoothstep(8.,30.,dist),pk)*smoothstep(0.,.12,D)*smoothstep(7.5,4.5,age)*mix(.62,1.,smoothstep(.1,.45,st));
    // on clean pool water it is churned bubbles, not paint: it thins out sooner, its edge is torn and see-through, and a pale cloud of small bubbles hangs under it
    if(pon>.5){float D2=D*mix(.98,.60,smoothstep(.25,2.2,age))*mix(1.,mix(.42,1.25,smoothstep(.34,.66,n0*.55+n1*.45)),smoothstep(.1,.9,age)),sf_=.34+.26*op_;tr=smoothstep(1.-D2,1.-D2+sf_,pk+(n2-.5)*.30*op_)*smoothstep(0.,.14,D2)*smoothstep(5.,2.6,age)*mix(.60,.94,smoothstep(.1,.45,st)*exp(-age*.35));
     tr=max(tr,smoothstep(.02,.55,D2)*(.10+.34*smoothstep(.34,.66,n0*.45+n1*.55))*smoothstep(1.35,.35,q)*fe_*smoothstep(5.,1.5,age)*.62);}
    r.y+=(1.-.6*thr0)*st*exp(-age*.8)*exp(-s_*s_/(gw_*gw_)*2.)*clamp(s_/gw_*2.,-1.,1.)*1.2*fe_;}}}
  // still pool water is a mirror that breathes: long, low, lazy folds lying along the wave, and nothing smaller
  if(pon>.5&&!stl&&face<.98){vec2 q=vec2(wp.x*.030,M*.115);r+=(rp(q+vec2(t*.010,-t*.016))*.60+rp(q*mat2(.98,.2,-.2,.98)*2.3+vec2(-t*.016,t*.020))*.42)*vec2(.22,1.)*.085*(1.-face)*mix(1.,.45,smoothstep(20.,90.,dist));r+=(texture2D(chopT,vec2(wp.x*.13+M*.03,M*.42-t*.03)).xy*.034+texture2D(chopT,vec2(wp.x*.42+.4,M*1.5+t*.05)).xy*.055*smoothstep(40.,6.,dist))*vec2(.35,1.)*(1.-face);}
  // open water on a calm day is not the same everywhere. Smooth slicks lie between ruffled patches, and long round wavelets of many sizes tip whole pieces of it up to the sky
  float cw=(1.-face)*(1.-pon)*smoothstep(1.35,.55,rough)*(1.-.7*rain)*(1.-smoothstep(.02,.3,vfoam)),slk=0.;vec2 bs_2=vec2(0.);float px_=length(vec2(dFdx(M),dFdy(M)))+.3*length(vec2(dFdx(wp.x),dFdy(wp.x)));
  if(cw>.01){vec2 P_=vec2(wp.x,M);float g1=texture2D(cl,P_*.0052+t*.0009).r,g2=texture2D(cl,P_*.017+vec2(.4,-t*.0016)).g,g3=texture2D(cl,P_*.052+vec2(t*.003,.2)).r;slk=smoothstep(.40,.60,g1*.5+g2*.32+g3*.18);
   r*=mix(1.,mix(1.05,.28,slk),cw);vec2 wv_=P_+vec2(g2-.5,g3-.5)*vec2(2.4,1.8);
   for(int i=0;i<8;i++){vec4 w4=WV[i];float fi=float(i),k=w4.z,fd=smoothstep(1.5,.35,k*px_);if(fd<.01)break;vec2 e=w4.xy;float ph=dot(e,wv_)*k+t*w4.w+fi*1.7+(g3-.5)*(1.6+.4*fi);bs_2+=e*cos(ph)*fd*(.55+.9*fract(g1*7.+fi*.37));}
   bs_2*=.044*mix(.75,1.15,smoothstep(.2,1.,rough));r+=vec2(-bs_2.x,bs_2.y)*cw*1.45;bs_2+=vec2(-r.x,r.y)*.10;
   // and the light has to know about the small swell too, or it moves without being seen
   {float A_=M*.33+t*.7+wp.x*.06,B_=wp.x*.31-M*.21+t*1.1,sf_=smoothstep(95.,25.,dist)*mix(.55,1.25,smoothstep(.2,1.3,rough))*1.7;vec2 h_=sf_*vec2(.0096*cos(A_)+.031*cos(B_),.0528*cos(A_)-.021*cos(B_));r+=vec2(-h_.x,h_.y)*cw*1.3;bs_2+=h_*.6;}}
  // indoors there is no wind, but the water is never still: small round wavelets run about between the walls and break up the roof and the palms in it
  if(pon>.5&&face<.97){r*=mix(.05,1.,face);vec2 P_=vec2(wp.x,M),p2=vec2(0.);float g1=texture2D(cl,P_*.013+t*.0012).r,g3=texture2D(cl,P_*.047+vec2(t*.003,.2)).r;P_+=vec2(g3-.5,g1-.5)*vec2(3.,2.4);
   for(int i=0;i<6;i++){vec4 w4=WP[i];float fi=float(i),k=w4.z,fd=smoothstep(1.5,.35,k*px_);if(fd<.01)break;vec2 e=w4.xy;p2+=e*cos(dot(e,P_)*k+t*w4.w+fi*1.7+(g3-.5)*(3.+fi))*fd*(.45+1.1*fract(g1*5.+fi*.37));}
   r+=vec2(-p2.x,p2.y)*.019*mix(.55,1.35,smoothstep(.35,.62,g1))*(1.-face);}
  // a surfer paddling. Each hand leaves a small whirl beside the hips, short torn ripples slanting back from it and a few bubbles. The tail and the fins leave a narrow trail. All of it is gone within a few meters
  if(dist<48.&&pon*face<.5){float lod_=smoothstep(.10,.03,px_),lw_=smoothstep(.30,.08,px_)*(1.-face);vec2 P_=vec2(wp.x,M),pa=vec2(0.);float pf=0.,ps=0.,pl=0.;
   if(trw.w>.5&&wp.x>trw.x+.5&&wp.x<trw.x+${f(TS-.5)}&&M>trw.y+.5&&M<trw.y+${f(TS-.5)}){vec4 k=textureLod(trail,P_*${f(1/TS)},0.);if(k.z<-.03){float age=mod(t-k.y+64.,64.),st=-k.z;if(age<6.){
     vec2 nn=vec2(cos(k.w*3.14159265),sin(k.w*3.14159265));float s_=k.x,a_=abs(s_),q=1.-smoothstep(.75,1.05,a_/(.45+1.35*st)),fr=st*exp(-age*.62)*q;
     float w=.15+.13*sqrt(age),g=exp(-s_*s_/(w*w)),br=texture2D(cl,P_*.31).r,e_=.22+.24*age,v=(a_-e_)/(.085+.045*age);
     // the smoothed strip behind the tail with a thin line down it, and a hint of wavelets at its edges, never a clean V
     ps=max(ps,g*fr*1.5);pa+=nn*(-s_/w*g*.42*(1.-.5*smoothstep(0.,1.5,age))+sign(s_)*(cos(v*2.6)*exp(-v*v*.55))*.26*smoothstep(.40,.62,br*.55+texture2D(cl,P_*.93+.2).g*.45+.07*sin(age*7.+s_*3.)))*fr*smoothstep(0.,.25,age);
     // the water between them stays stirred up, in small broken wavelets
     {float wb=.26+.22*age;pa+=(rp(P_*.62+vec2(.3,t*.03))+rp(P_*1.27+.6)*.6)*exp(-s_*s_/(wb*wb)*1.4)*fr*1.15*smoothstep(0.,.35,age);}
     // slow, only a thin strip of small bubbles one board wide. Hard, white churn at the tail for half a second, and then open lace, two boards wide and slowly wider, with dark water between
     float hd=smoothstep(.18,.48,st),wl=.44+.16*age;pf+=min(st,.26)*q*exp(-age*1.45)*2.0*exp(-s_*s_/(.012+.03*age))+hd*.30*exp(-age*2.8)*exp(-s_*s_/.05)*q;pl+=hd*q*exp(-age*.42)*smoothstep(.10,.55,age)*(.80*exp(-s_*s_/(wl*wl)*1.6)*smoothstep(.30,.60,br+.06));}}}
   if(distance(P_,rgc.xy)<rgc.z){float nz=0.;nz=texture2D(cl,P_*.43).r-.5;for(int i=0;i<8;i++){vec4 e=rg[i];float ag=t-e.z;if(e.w<.01||ag<0.||ag>5.)continue;vec2 h=rgd[i].xy,o_=vec2(-h.y,h.x)*rgd[i].z,d=P_-e.xy;float gr=1.-exp(-ag*1.3);
     vec2 p=vec2(dot(d,h)+.10+.34*gr,dot(d,o_)-.05-.16*gr);if(dot(p,p)>2.)continue;float fa=e.w*exp(-ag*.85)*smoothstep(0.,.14,ag);
     // the whirl
     float R=.17+.12*gr,l=length(p)+1e-3,an=atan(p.y,p.x),wh=exp(-l*l/(R*R)*.9)*fa;vec2 u_=p/l;float si=sin(an*2.+l/R*4.2-ag*3.4*exp(-ag*.35)*rgd[i].z);vec2 pn=(u_*(si*.75-l/R*.8)+vec2(-u_.y,u_.x)*cos(an*2.+l/R*4.2)*.35)*wh*(.75+1.1*smoothstep(-.12,.12,nz));
     // ripples slanting back and out from the pull, short and torn
     vec2 c_=normalize(vec2(-.62,.78));float z=dot(p,c_)-.10-.30*ag*exp(-ag*.25),y=dot(p,vec2(c_.y,-c_.x))+nz*.30,en=exp(-z*z/(.05+.09*gr))*exp(-y*y/(.07+.16*gr))*fa*smoothstep(-.10,.22,nz+.16*sin(y*11.+float(i)*2.));pn+=c_*cos(z*15.+nz*5.)*en*1.7;
     pa+=h*pn.x+o_*pn.y;
     // bubbles: most of them where the hand went back, in a streak along the hips
     float a1=p.x*.86+p.y*.5,a2=-p.x*.5+p.y*.86;pf+=e.w*exp(-ag*1.05)*smoothstep(0.,.08,ag)*exp(-a1*a1/(.10+.16*gr))*exp(-a2*a2/(.012+.035*gr))*.95;
     // then what is left of them: a ragged clump of lace, now and then curled into a loose C, that stays where it was made
     {float hd=smoothstep(.28,.80,e.w),lc=(l-R-.05+nz*.10)/.085;pl+=hd*exp(-ag*.42)*smoothstep(.12,.6,ag)*max(1.0*exp(-lc*lc)*smoothstep(-.35,.5,cos(an-float(i)*2.4)),.62*exp(-l*l/.16));}}}
   pf*=1.-.55*pon;pl*=1.-.40*pon;pa*=1.-.45*pon;
   if(pf>.004||ps>.004||pl>.004||dot(pa,pa)>1e-6){r*=1.-.55*min(ps,1.)*lw_;bs_2*=1.-.40*min(ps,1.)*lw_;pa*=lw_*3.4;r+=vec2(-pa.x,pa.y);bs_2+=pa*.55;
    if(pf>.004){vec2 q=mat2(.82,.57,-.57,.82)*P_;float L=lg(P_);float m=textureLod(foamT,q*1.05+.3,L+10.0).g*.30+textureLod(foamT,q*2.9,L+11.5).r*.34+textureLod(foamT,q*6.1+.4,L+12.6).r*.36;pf=min(pf*1.35,.72)*lod_+pf*.35*(1.-lod_);tr=max(tr,smoothstep(1.-pf,1.-pf+.50,clamp((m-.30)*2.1,0.,1.))*smoothstep(0.,.10,pf)*.62);}
    if(pl>.01){pl=min(pl,.95);vec2 q=mat2(.82,.57,-.57,.82)*P_;q+=(vec2(texture2D(cl,q*.55).r,texture2D(cl,q*.55+.37).r)-.5)*.30;float n1=texture2D(cl,q*.62+.1).r-.5,n2=texture2D(cl,q*1.05+.6).g-.5,w1=.008+px_*.55,w2=.010+px_*.8;
     float ln=max(1.-smoothstep(w1*.3,w1*2.2,abs(n1)),.8*(1.-smoothstep(w2*.3,w2*2.2,abs(n2)))),bk=texture2D(cl,P_*1.9+.4).r*.6+texture2D(cl,P_*.8).g*.4;tr=max(tr,ln*smoothstep(1.-pl-.12,1.-pl+.10,(bk-.30)*2.4)*mix(.50,.26,smoothstep(.012,.06,px_))*smoothstep(0.,.25,pl));}}}
  r*=mix(mix(.30,.8,inb),1.,smoothstep(.02,.45,abs(dot(N,V)))); // seen at a low angle, only the near side of each ripple shows
  float nk=.62*(1.+mix(.12,.55,smoothstep(.75,1.15,rough))*smoothstep(12.,3.,dist))*mix(1.,.72,cw*smoothstep(26.,6.,dist))*mix(1.,.62,face*smoothstep(4.,14.,dist)*smoothstep(1.2,.5,rough));vec3 n=normalize(N+Tx*r.x*nk+B*r.y*nk);
  n=normalize(mix(N,n,mix(1.,.55,smoothstep(80.,500.,dist))));
  float op=1.-face*smoothstep(.45,.95,thr0);float gz=dot(n,V),flk=0.,g0=max(dot(N,V),0.);{float gs=.5*(gz+sqrt(gz*gz+mix(.030,.090,(1.-face)*smoothstep(2.,14.,dist))));
   // squeeze the slopes into what can be seen, evenly. A hard floor here turns half the sea into one flat pale tone
   float sg0=.36*chop*nk;
   // the few wavelets that tip furthest away from you mirror the bright low sky: small crisp silver flecks, never a whole patch
   {float q=(g0-gz)/(sg0+1e-3);flk=smoothstep(1.05,1.75,q)*op*smoothstep(5.,16.,dist)*smoothstep(140.,30.,dist)*smoothstep(.75,.35,g0)*(1.-.6*face)*(1.-pon);}
   float m0=sqrt(g0*g0+sg0*sg0*.5),gl=max(m0+(gz-g0)*min(1.,m0/(2.3*sg0+1e-3)),.02);gs=mix(gs,gl,op);n=normalize(n+V*(gs-gz));gz=gs;} // chop that faces away is hidden behind chop that does not
  // a rough patch of sea, seen from far or low, blends the many small facets in it: their mirror strength averages out
  float nvg=max(dot(N,V),.06),nv=max(dot(n,V),0.06);nv=mix(nv,max(nvg,nv*.6),mix(mix(.42,.12,op),mix(.84,.70,op),smoothstep(3.,45.,dist))*(1.-.5*face));nv=mix(nv,.25,smoothstep(-.03,-.22,dot(N,V))); /* far out the sea is seen edge on, and a hard step here drew dark stripes along the horizon */ 
  // ---- foam amount
  float cvg=1.,hol_=0.,slt=smoothstep(1.075,1.10,shal.r/shal.g)*step(.38,shal.b/shal.r)/* 1 in a brown river, under a gray sky too */;float zl=(wp.z-zc-cz)/H; // heights in front of the crest
  float ed=smoothstep(${f(R[4]-.10)},${f(R[4])},u)*(1.-smoothstep(${f(R[4]+.02)},${f(R[5]+.03)},u)); // toward the lip tip
  if(dist<22.&&a>.05){float te_=abs(u-${f(R[4])});if(te_<.05){vec2 tq=vec2(wp.x,M);float tn=textureLod(foamT,tq*vec2(.33,.20),Lq+8.4).g*.55+textureLod(foamT,tq*vec2(1.1,.55)+.3,Lq+10.1).g*.45;float th_=smoothstep(mix(.050,.014,pon),.0,te_)*mix(.62,.36,pon)*smoothstep(22.,14.,dist)*smoothstep(.05,.5,a);cvg=min(cvg,smoothstep(-.03,.07,tn-th_));if(pon<.5){float k_=smoothstep(land+.2,land+.9,a);hol_=(1.-cvg)*k_;cvg=max(cvg,k_);}}} // the edge of the lip comes apart in strands and holes
  float hv=smoothstep(3.6,6.2,H)*(1.-fat),tub=0.;float d=0.;
  float sheet=smoothstep(${f(R[4])},${f(R[4]+.02)},u)*(1.-smoothstep(${f(R[5]-.02)},${f(R[5]+.05)},u));d=max(d,ed*smoothstep(.05,1.3,a)*mix(mix(.62,.88,smoothstep(${f(R[4]+.004)},${f(R[4]+.03)},u)),.50,smoothstep(${f(R[4]+.03)},${f(R[5])},u))*mix(1.,.06+.50*smoothstep(.85,2.0,a),pon));
  d=max(d,exp(-pow((u-${f(R[5])})/.012,2.))*smoothstep(mix(-.6,-2.4,pon),.2,a)*.62*(1.-.72*pon));
  d=max(d,vfoam*1.25);

#if TALL==1
  /*tall*/float big_=smoothstep(6.,9.,H)*(1.-pon);if(big_>.01){ // a giant wave: the water in front is torn white by the one before, and long threads of that foam are drawn up the face
   float g1=textureLod(cl,wp.xz*.0052+vec2(t*.0006,.3),0.).r,g2=textureLod(cl,wp.xz*.021+vec2(.2,-t*.002),1.).g,g3=textureLod(cl,vec2(wp.x*.050,M*.0075)+.4,1.).r,g4=textureLod(cl,vec2(wp.x*.013,M*.006),1.).g;
   float fl_=g1*.62+g2*.38,ins=smoothstep(-.4,1.2,zl)*smoothstep(1300.,300.,dist);
   float lc_=textureLod(foamT,wp.xz*.055,1.5).b-.45,lf_=textureLod(foamT,vec2(wp.x*.22,M*.045),1.).g-.45;
   d=max(d,big_*ins*(smoothstep(.36,.60,fl_+lc_*.25)*.56+smoothstep(.54,.74,fl_+lc_*.4)*.20));
   d=max(d,big_*ed*smoothstep(-.05,.55,a+lc_*.5)*(.95+lf_*.9)); // the lip of a giant wave falls as a white curtain, not as clear water
   d=max(d,big_*smoothstep(${f(R[2]+.02)},${f(R[4])},u)*step(u,${f(R[5])})*smoothstep(.2,1.4,a+lc_*1.2)*(.70+lf_*.9));
   /* the long threads belong to the face. On the flat water behind, the same foam lies in loose patches, or it looks like strips of tape */float bk_=max(smoothstep(-1.2,-3.2,zl),1.-smoothstep(.06,.34,face));d=max(d,big_*step(zl,1.2)*smoothstep(-9.,-2.,a)*mix(smoothstep(.40,.66,g3*.55+g4*.45+lf_*.35),bk_>0.?smoothstep(.42,.68,fl_+lc_*.55)*.95:0.,bk_)*.47);}
#endif
  float inshore=step(u,${f(R[1]+.02)});
  if(inshore>.5&&a>land&&zl<5.)d=max(d,inshore*smoothstep(land+fat*2.4,land+1.4+fat*2.8,a)*smoothstep(4.9-fat*1.0,1.2,zl)*(.44+.40*smoothstep(2.6,1.3,zl)+.55*(textureLod(cl,vec2(wp.x,M)*.034,1.).r-.45)));           // spreads ahead of the whitewater
  if(u<${f(R[4]+.02)}&&a>mix(land+.75+hv*.75,.30,fat)-.45){float fs_=fat*(1.-pon),cw=smoothstep(mix(land+.75+hv*.75,.30,fat),mix(land+1.75+hv*1.1,.95+.6*fs_,fat),a-fs_*2.*clamp((${f(R[2])}-u)/${f(R[2]-R[1])},0.,1.)+(mix(texture2D(foamT,vec2(wp.x,M)*.21).b-.5,(textureLod(foamT,vec2(wp.x*.34,M*.055)+.2,Lq+8.2).r-.45)*1.3+(textureLod(foamT,vec2(wp.x*1.25,M*.17),Lq+9.9).g-.45)*.9-.62+.30*smoothstep(land+1.,land+3.,a),(1.-pon)*(1.-fat)))*.8)*step(u,${f(R[4]+.02)});tub=(1.-pon)*cw*(1.-inshore)*step(u,${f(R[4]-.015)})*(1.-fat);d=max(d,cw*mix(1.12,.56,inshore*smoothstep(1.3,2.0,zl))*(1.-inshore*smoothstep(2.2,5.5,zl+(textureLod(cl,vec2(wp.x,M)*.021,1.).g-.5)*6.)));} // where the tube has shut, all of it is white
  float pt=texture2D(cl,vec2(wp.x,M)*.0085+.1).r,pt2=texture2D(cl,vec2(wp.x*.9,M*.7)*.031).g;
  float beh=smoothstep(${f(R[5])},${f(R[5]+.05)},u);
  if(beh>0.){float bz=max(-zl,0.),bn=pt-.5,bm=(textureLod(cl,vec2(wp.x*.0042+.4,M*.0036),1.).g-.5);
   // the wave ran along the reef as it broke, so the foam behind it lies in a long wedge. It thins with age, in patches, and is gone a few lengths back
   d=max(d,beh*smoothstep(land+.2,land+2.2+bz*.12,a-bz*.16+(pt2-.5)*3.*smoothstep(1.,8.,bz)+bn*9.*smoothstep(2.,12.,bz)+bm*12.*smoothstep(5.,18.,bz))*mix(.80,.40,smoothstep(1.,9.,bz))*smoothstep(19.,6.,bz+bn*16.*smoothstep(2.,8.,bz)+bm*14.*smoothstep(4.,12.,bz)));}       // lace left behind
  d*=LOW;float old=smoothstep(.40,.74,pt)*.36+smoothstep(.52,.8,pt2)*.12;                       // what the last wave left
  old*=smoothstep(.12,.75,rough)*mix(.62,1.,smoothstep(.6,1.1,rough));
  float cap_=0.;if(rough>.95&&beh<1.&&dist<520.){ // white horses: patches that break, slide with the wind and leave streaks
   // each cap has a hard, bright front where it topples, and leaves lace behind it as it runs on
   vec2 wq=vec2(wp.x*.0125+t*.010,M*.052-t*.030)+(vec2(pt2,pt)-.5)*.022;float wk=texture2D(cl,vec2(wp.x*.0075,M*.011-t*.004)).r,wh=texture2D(cl,wq).a,wt=max(texture2D(cl,wq+vec2(0.,.035)).a,texture2D(cl,wq+vec2(.004,.075)).a-.02),st=texture2D(cl,vec2(wp.x*.085,M*.009)).a;float sg=smoothstep(.95,2.,rough);
   float nb=(texture2D(foamT,vec2(wp.x*.13,M*.19)).b-.5)*.26+wk*.36+.05,nf=texture2D(foamT,vec2(wp.x*.42,M*.55)).g,lo=mix(.68,.565,sg)+(nf-.45)*-.16*smoothstep(45.,8.,dist)+(texture2D(foamT,vec2(wp.x*1.3,M*1.6)).r-.45)*-.12*smoothstep(25.,5.,dist);
   float cap=smoothstep(lo,lo+mix(.075,.17,smoothstep(40.,8.,dist)),wh*.52+nb),trl=smoothstep(lo-.01,lo+.13,wt*.52+nb);cap_=cap*(1.-.6*face);
   old=max(old,cap*(.34+.42*nf)*(1.-.45*face));old=max(old,trl*mix(.20,.34,sg)*(.45+.95*nf)*(1.-.5*face));old=max(old,smoothstep(.52,.72,st)*sg*.42*(1.-.6*face));}
  d=max(d,old*(1.-beh)*mix(1.,.80,face)*smoothstep(mix(260.,520.,smoothstep(.9,1.8,rough)),60.,dist));
  d=max(d,tr*.5);
  // the board lies in the water, not on it: a dark line under the rail, and white water pushed out along it
  float brk=0.,dkb=0.;{vec3 q=wp-surfer.xyz;float l2=dot(q,q);if(brd.w>=0.&&l2<4.){float al=dot(q,brd.xyz),pe=length(q-brd.xyz*al),fr=mix(.40,.12,brd.w)*brs.y,nz=textureLod(foamT,vec2(wp.x,M)*.75,Lq+9.58).r;float in_=smoothstep(-.60*brs.y,-.36*brs.y,al)*smoothstep(fr+.12,fr-.15,al),wd=mix(.02,.24,smoothstep(fr,-.9,al))*(.35+.65*brd.w);
   brk=in_*smoothstep(brs.x+.02+wd,brs.x-.04,pe+(nz-.5)*.22)*(.36+.16*brd.w);dkb=smoothstep(-1.,-.6,al)*smoothstep(.5*brs.y,.26*brs.y,al)*smoothstep(brs.x+.12,brs.x-.04,pe);
   if(brr.w>0.){float qa=al/brs.y;vec3 bu=normalize(nn*(nn.y<0.?-1.:1.));bu=normalize(bu-brd.xyz*dot(bu,brd.xyz));vec3 lt=cross(brd.xyz,bu),rt=cross(brd.xyz,brr.xyz);float sr=dot(rt,bu),cr=abs(dot(rt,lt)),so=sign(dot(rt,lt)*sr);
    float n5=textureLod(foamT,vec2(wp.x,M)*1.9+.3,Lq+10.9).g,ld=dot(q,lt)*so+brs.x*wl_(qa)*cr+(nz-.5)*.12+(n5-.5)*.10,run=smoothstep(.24,.06,qa+(nz-.5)*.12),bk_=smoothstep(.22,-.55,qa);
    float tn=max(smoothstep(mix(.12,.95,bk_),mix(.03,.30,bk_),ld)*smoothstep(-.05,.0,ld),smoothstep(-mix(.06,.24,bk_),-.01,ld)*step(ld,0.))*run*smoothstep(-1.05,-.62,qa);brk=mix(brk,max(brk*.35,tn*(.72+.30*bk_)),brr.w);}
   d=max(d,brk);}}
  // whitewater of the waves before this one, rolling in
  float lx_=0.,bk0=PO.w;if(PO.x>.5){lx_=(hb*vec4(wp,1.)).x;bk0*=mix(1.,POw.z,smoothstep(POw.x-40.,POw.x+20.,lx_)*smoothstep(POw.y+20.,POw.y-20.,lx_));}
  if(swf>.02&&wp.z>zc){float wq=sin(swq*.5+.4),wb=texture2D(cl,vec2(wp.x*.0031+.3,wp.z*.0016-t*.002)).r+(pt2-.5)*.20+(textureLod(foamT,vec2(wp.x,wp.z)*.06,2.).b-.5)*.10;float wz=swf*(PO.x>1.5?smoothstep(-34.,-8.,offV+(pt-.5)*16.):1.)*(PO.x>.5?smoothstep(bk0+4.,bk0-22.,offV+(pt-.5)*40.):smoothstep(230.,110.,shore-wp.z+(pt-.5)*60.));if(rf.y>0.&&edge.w>0.){vec2 l_=(hb*vec4(wp,1.)).xz;float e_=(l_.x-edge.x)*(l_.x>edge.x?edge.y:edge.z),q_=l_.y-(sqrt(e_*e_+edge.w*edge.w)-edge.w)+(pt-.5)*24.;wz=swf*rf.y*smoothstep(-6.,18.,q_)*smoothstep(rf.z,rf.z*.45,q_)*(1.-smoothstep(-60.,40.,l_.x-rf.x));float wr=wq+(pt2-.5)*.55+(textureLod(foamT,vec2(wp.x,wp.z)*.05,2.).b-.5)*.5-mix(1.45,.62,smoothstep(.36,.68,wb));d=max(d,smoothstep(0.,.42,wr)*(.55+.45*pt)*wz*1.05);wz*=.55;wb-=.10*(1.-pt);}/* lines of white water rolling in over the reef */d=max(d,smoothstep(.70,.93,wq)*smoothstep(.44,.56,wb)*wz*1.12);d=max(d,smoothstep(-.3,.8,wq)*smoothstep(.46,.64,wb)*wz*.52);}
  if(lw.w>.5&&ex.x<.5){float bz=lw.x-wp.z;if(PO.x>.5)bz+=lagF(wp.x-POk.y)-1e3*max(step(bk0-4.,offV+(pt2-.5)*12.),step((hb*vec4(wp,1.)).x,POk.z));d=max(d,smoothstep(-2.,3.,bz+(pt2-.5)*10.)*smoothstep(46.,4.,bz+(pt-.5)*30.)*lw.z*surfs(wp.xz)*mix(.46,.70,smoothstep(16.,2.,bz)));}
  // a big day at a point: up the point it never clears between two waves. Old foam in rows along the lines of swell, thicker close to the rocks
  if(PO.x>.5&&POw.w>0.&&offV<PO.w+20.){float wa=POw.w*smoothstep(1.3,4.6,H)*smoothstep(PO.w+4.,PO.w-34.,offV+(pt-.5)*46.)*smoothstep(8.,-70.,wp.x-xp)*smoothstep(POw.x-10.,POw.x-90.,lx_)*smoothstep(-760.,-640.,lx_);
   if(wa>.01){float wb=texture2D(cl,wp.xz*vec2(.0042,.0075)+vec2(t*.0012,-t*.0028)).r+(pt2-.5)*.30+(textureLod(foamT,wp.xz*.045,1.).b-.5)*.22;d=max(d,smoothstep(.72-.42*wa,.94-.42*wa,wb+.20*sin(swq*.5+.4))*(.35+.6*wa));}}
  // shoreline
  float dep=max(.0,(shore-wp.z)*.036+.25);float rn=lag>0.?textureLod(cl,wp.xz*.0065,1.).r-.5:0.;float rz_=PO.x>1.5?-offV:wp.z,ch_=0.;if(edge.w>0.){vec2 l_=(hb*vec4(wp,1.)).xz;float e_=(l_.x-edge.x)*(l_.x>edge.x?edge.y:edge.z);rz_=l_.y-(sqrt(e_*e_+edge.w*edge.w)-edge.w);ch_=smoothstep(-20.,70.,l_.x-rf.x-max(l_.y-216.,-80.)*.44+rn*60.);}/* a reef whose edge runs in at an angle, and the channel at its end */if(lag>0.)dep=min(dep,mix(10.,1.5+2.6*smoothstep(-.05,.25,rn),smoothstep(-40.,14.,rz_+rn*70.)*(1.-ch_))); // behind a reef: a shallow lagoon
  if(PO.x>1.5)dep=1.3+max(offV,0.)*.060;/* a reef: the depth follows its own edge, and the lagoon behind it is shallow */if(snp>.5)dep=clamp(sds_*.075+.15+clamp(sds_*.45,0.,1.9)*smoothstep(-150.,-195.,sl_.x),.05,7.);if(pon>.5)dep=pdep(wp.z);
  if(snp>.5){ // white water where the real sea has it: wide and broken in front of the rocks, a thin wash on the sand
   float sd_=sds_,sw_=sin(sd_*.42-t*.8+pt*6.),pf=smoothstep(.30,.62,pt2+.35*(pt-.5)+.16*sin(sl_.x*.05+t*.35)),sg_=.5+.5*sin(t*.42+sl_.x*.021+sl_.y*.03);float q1_=texture2D(cl,sl_*vec2(.021,.012)+vec2(0.,t*.006)).r,q2_=texture2D(cl,sl_*vec2(.063,.045)+vec2(t*.004,t*.010)).g;d=max(d,smoothstep(.20,.95,sfo_*(.62+.30*sg_)+(q1_-.5)*1.1+(q2_-.5)*.9)*smoothstep(.06,.35,sfo_)*mix(.78,1.05,smoothstep(40.,160.,dist))*mix(1.,.80,smoothstep(-215.,-150.,sl_.x)));d=max(d,smoothstep(2.6,.2,sd_-1.4*sg_+(pt2-.5)*4.)*.74);d=max(d,smoothstep(14.,2.,sd_+(pt2-.5)*14.)*pf*.40);d=max(d,smoothstep(.86,1.,sw_)*smoothstep(26.,8.,sd_)*pf*.42);}else{
  float sw=pon>.5||shore-wp.z>80.?0.:sin((shore-wp.z)*.30+t*.55+sin(wp.x*.05)*1.4+pt*5.);if(pon>.5)d=max(d,smoothstep(3.2,.4,shore-wp.z-2.+sin(t*.7+wp.x*.11)*1.1+(pt2-.5)*3.)*.80);else if(shore-wp.z<80.&&rf.y<=0.){float sd_=shore-wp.z+sw*4.5+(pt2-.5)*9.,up_=smoothstep(.04,.42,wp.y/H)*smoothstep(-5.,-2.,zl),lc_=mix(1.,.56+.26*(textureLod(cl,vec2(wp.x*.045,M*.02)+.2,1.).g-.5),up_);d=max(d,smoothstep(20.,3.,sd_)*.98*mix(lc_,1.,smoothstep(12.,2.,sd_)));float rl=sin((shore-wp.z)*.17+t*.42+sin(wp.x*.021)*1.9+pt*3.);d=max(d,smoothstep(.72,.98,rl)*smoothstep(74.,48.,shore-wp.z)*smoothstep(.40,.60,pt2+.25*sin(wp.x*.013+t*.05))*mix(.64,.88,smoothstep(14.,50.,dist))*lc_);d=max(d,smoothstep(.86,1.,sw)*smoothstep(46.,14.,shore-wp.z)*.75*lc_);}if(lag>0.){float re_=rf.y>0.?(rz_-30.+rn*90.+pt*12.)*(1.2+pt2):(PO.x>1.5?-offV:wp.z)+6.+rn*60.+pt*9.;/* where the reef's edge runs under your own wave, its white water stays on the flat: the open face is clean */float fc_=rf.y>0.||PO.x>1.5?1.-.94*smoothstep(.04,.20,wp.y/H)*smoothstep(zc+9.*H,zc+6.*H,wp.z):1.;d=max(d,fc_*smoothstep(17.,3.,abs(re_))*smoothstep(.36,.62,.5+pt2*.8+.22*sin(wp.x*.021+t*.35)+rn*.5)*.95*(rf.y>0.?.42+.40*sin(wp.x*.034+rn*9.):PO.x>1.5?smoothstep(.30,.75,.5+.5*sin((hb*vec4(wp,1.)).x*.031+rn*9.)+rn*.7)*.62:1.));}/* along a reef's edge the white water comes and goes in patches */}
  vec2 fm=vec2(wp.x,M),fs=vec2(wp.x,M*.38);float L1=Lq,L2=Lq-.70;
  if(vfoam>.25||brk>.04){fm=fs=bw;L1=L2=Lb;}
  /* and it is never one closed sheet over the whole sea: it opens up in wide patches, a few steps across */
  {float fl_=(1.-face)*(1.-smoothstep(.1,.4,vfoam))*(1.-pon)*(1.-snp)*mix(1.,.45,smoothstep(40.,150.,dist));if(fl_>.01&&d>.45){float o_=textureLod(foamT,wp.xz*vec2(.050,.085)+.17,1.5).b*.55+texture2D(cl,wp.xz*vec2(.021,.034)+vec2(t*.0012,0.)).r*.45;d=mix(d,min(d,mix(.44,1.02,smoothstep(.34,.60,o_))),fl_);}}
 vec4 f1=vec4(0.),f2=vec4(0.),f3=vec4(0.);vec2 fr2=vec2(0.);float foam=0.,thk=1.;bool wet=d>.02;
  if(wet){float fk=vfoam>.25?0.:face*(1.-smoothstep(.01,.15,brk));
   if(fk<.995){f1=textureLod(foamT,fm*.085,L1+6.44);f2=textureLod(foamT,fm*.31+.37,L1+8.31);}
   if(fk>.005){f1=mix(f1,textureLod(foamT,fs*.085,L2+6.44),fk);f2=mix(f2,textureLod(foamT,fs*.31+.37,L2+8.31),fk);}
   f3=textureLod(foamT,fm*.9,L1+9.85);
  float pat=f1.r*.52+f2.r*.32+f3.g*.22*smoothstep(40.,8.,dist)+mix(.02,.11,smoothstep(.40,.60,d))*smoothstep(8.,40.,dist);
  if(sheet>.01){float te=t-max(zl,0.)*g;vec2 lq=vec2(wp.x,te*5.);float st=textureLod(foamT,lq*vec2(.21,.10),Ll+7.21).r*.42+textureLod(foamT,lq*vec2(.55,.30)+.3,Ll+8.70).r*.30+textureLod(foamT,lq*vec2(1.3,.8),Ll+10.03).g*.30;pat=mix(pat,st,sheet*.9);}
  foam=smoothstep(1.-d,1.-d+mix(.55,.26,smoothstep(.40,.62,d)),pat-.02)*smoothstep(.02,.16,d);foam=max(foam,smoothstep(.85,1.2,d));foam=mix(foam,max(foam*.6,smoothstep(.28,.95,d+(pat-.45)*.9)),smoothstep(90.,240.,dist)*.8*step(vfoam,.25));thk=smoothstep(.02,.40,pat-1.+d);if(tr>foam){foam=tr;thk=max(thk,smoothstep(.2,.9,tr));}}
  // the falling edge itself: beaten white, with bits of clear water between
  if(a>.05&&abs(u-${f(R[4]+.004)})<.055){vec2 lq=vec2(wp.x,(t-max(zl,0.)*g)*5.);float ez=(u-${f(R[4]+.004)}),ed=exp(-ez*ez/mix(.00022,.0011,step(0.,ez)))*smoothstep(.05,.30,a);float s2=textureLod(foamT,lq*vec2(.42,.26)+.1,Ll+8.40).r*.55+textureLod(foamT,lq*vec2(1.7,1.1)+.6,Ll+10.45).r*.45;foam=max(foam,ed*mix(1.,.14,pon)*smoothstep(.16+.10*pon,.40+.14*pon,s2+.10*ed));}
  if(a>.10&&u>${f(R[4]-.034)}&&u<${f(R[4]+.040)}&&dist>5./*tall*/&&(TALL==0||H<6.||pon>.5)){float nw_=(1.-pon)*(1.-smoothstep(5.,9.5,dist+(textureLod(cl,vec2(wp.x*.11,M*.09),2.).g-.5)*5.)),ek=abs(u-${f(R[4]+.002)})/mix(.036,.046,step(${f(R[4]+.002)},u));vec2 lq=vec2(wp.x*1.25,(t-max(zl,0.)*g)*2.0);float tn=textureLod(foamT,lq*.34,Ll+8.8).r*.40+textureLod(foamT,lq*vec2(1.3,.75)+.3,Ll+10.4).r*.40+f3.g*.25+(textureLod(cl,lq*vec2(.11,.06)+.2,2.).r-.5)*1.1;tn=mix(tn,.36,.62*pon);foam*=mix(.42,1.,smoothstep(.02,.34,.20+ek*.72-tn+nw_*.9));cvg=min(cvg,smoothstep(.09,-.09,tn-.20-ek*.72-nw_*.9-pon*(.32+ek*1.6)));if(slt>.5){hol_=max(hol_,(1.-cvg)*smoothstep(.1,.4,a));cvg=max(cvg,smoothstep(.1,.4,a));}if(cvg<.03)discard;foam=max(foam,pon*smoothstep(.24,.04,ek)*smoothstep(.40,.62,tn+.10*f3.g)*smoothstep(.1,.5,a)*.60);if(pon>.5){float wn_=abs(u-${f(R[4]+.010)})/.05,br_=textureLod(chopT,vec2(wp.x*.55,(t-max(zl,0.)*g)*.9),Lq+7.8).z*.6+textureLod(foamT,lq*.34+.13,Ll+8.8).r*.55;foam*=mix(smoothstep(.50,.78,br_)*.85,1.,smoothstep(.75,1.,wn_));}}

#if TALL==1
  /*tall*/if(H>6.&&pon<.5)foam=max(foam,smoothstep(6.,9.,H)*smoothstep(.095,.02,abs(u-${f(R[4]+.004)}))*smoothstep(-1.1,-.1,a+(textureLod(foamT,vec2(wp.x*.11,M*.09),1.).g-.45)*1.6));
#endif
  if(pon>.5&&face>.0){float cr_=smoothstep(.955,1.0,wp.y/H)*smoothstep(-2.6,-.6,a)*(1.-smoothstep(.9,1.6,a));if(cr_>.01)foam=max(foam,cr_*smoothstep(.40,.72,textureLod(foamT,vec2(wp.x*.55,M*.9-t*.2),Lq+9.2).g*.6+textureLod(cl,vec2(wp.x*.10-t*.05,.4),2.).r*.45)*.8);}
  // the falling lip is never a wall between you and the surfer: where it crosses that line of sight close to the camera it tears open, with ragged edges
  if(a>mix(-.6,.10,pool.z)&&u>${f(R[2]+.02)}&&u<${f(R[5])}&&dist<9.&&blk>.01){vec3 cs_=surfer.xyz+vec3(0.,.7,0.)-cameraPosition;float sd_=length(cs_),an_=acos(clamp(dot(cs_/sd_,-V),-1.,1.)),rg_=(textureLod(cl,vec2(wp.x*.23,M*.19)+.3,2.).g-.5)*.55+(textureLod(foamT,vec2(wp.x*.55,M*.45),Ll+9.).r-.5)*.30;
   float cl_=(1.-pon)*smoothstep(.22,.08,fat)/* clean waves only */,up_=wp.y-mix(cameraPosition.y,surfer.y,clamp(-dot(cs_,V)*dist/(sd_*sd_),0.,1.)); // water lower than the line to their feet hides nothing: torn open there, it showed the sky under the wave as a flat gray sheet. Only the back of the sheet, the lip itself still tears
   cvg=min(cvg,1.-max(smoothstep(-.14,.10,up_+rg_*.3),step(u,${f(R[4])}))*(1.-smoothstep(.40,.56,an_+rg_-.55*smoothstep(4.2,1.6,dist)+cl_*(1.-min(blk,1.))*1.25))*smoothstep(.4,1.2,sd_-dist)*smoothstep(9.,6.5,dist)*mix(min(blk,1.),smoothstep(0.,.12,blk),cl_)*mix(smoothstep(mix(-.35,-.6,clamp(blk-1.,0.,1.)),mix(.1,-.1,clamp(blk-1.,0.,1.)),a),1.,step(.10,a)));if(pon<.5){float k_=smoothstep(land+.2,land+.9,a);hol_=max(hol_,(1.-cvg)*k_);cvg=max(cvg,k_);}if(cvg<.03)discard;}
  if(dist<1.6)foam*=smoothstep(.25,1.6,dist)*(.35+.65*smoothstep(.2,.9,f3.g+f2.r*.5));
  // ---- light through the water
  float H1=H;float sunUp=max(sun.y,0.);
  float tl=clamp(lip,0.,3.2);
  float sN=max(dot(n,sun),0.),inBar=1.-see;
  // is the sun hidden by the lip?
  float blk=0.;if(u<${f(R[4]-.01)}&&u>${f(R[1]*.7)}){float sa=atan(sun.y,sun.z);sa=sa<0.?sa+6.28318:sa;blk=smoothstep(tl-.12,tl+.25,sa);
  float exitX=sun.x/(length(sun.yz)+.001);if(exitX>0.)blk*=smoothstep(.0,1.,a*Vp*g/H/(exitX+.05)-.8);}
  float me_=dist<60.?shw(wp+N*.03,mix(.22,.05,smoothstep(.12,.45,sun.y)),ign_()):1.;me_=mix(1.,me_,mix(1.,mix(.35,1.,smoothstep(.12,.45,sun.y)),face)*mix(1.,.42,pon*(1.-face)));float sv=1.-blk*.93;sv=max(sv,vfoam*.9);float wsh=mix(1.,me_,sv);
  vec3 amb=day*1.05+vec3(.02);
  float glw=smoothstep(${f(R[1]+.08)},${f(R[2])},u)*(1.-smoothstep(${f(R[3]-.06)},${f(R[4])},u));
  float opn=mix(.26,1.,smoothstep(-.9,1.,a+(u-.45)*2.));vec3 body=deep*(sc*(.30*sv*(.40+.35*sN))+amb*3.0*mix(.30,1.,see));
  float shell=smoothstep(${f(R[1])},${f(R[1]+.16)},u)*(1.-smoothstep(${f(R[5]+.02)},${f(R[5]+.12)},u))*swl;
  float rb0=.5,rb1=.5;if(shell>.004){rb0=textureLod(cl,vec2(wp.x*.33,M*.02),Lq+5.38).g;rb1=textureLod(cl,vec2(wp.x*.9,M*.055),Lq+6.83).a;}
  float hi=cA_.z,hi2=cB_.z;float rbm=shell>.004?smoothstep(.36,.62,textureLod(cl,vec2(wp.x*.060,M*.030+.3),Lq+4.2).r*.6+textureLod(cl,vec2(wp.x*.17,M*.11),Lq+5.4).g*.4):.5;float th2=thick*(1.+((rb0-.5)*2.2+(rb1-.5)*1.3)*mix(.35,mix(.30,1.15,rbm),thr0)*mix(1.,.40,pon))*mix(1.9,1.,smoothstep(-1.2,.5,a))+.10-.16*(hi-.4)-(n.y-N.y)*1.1*face;vec3 abT=exp(-absb*(max(th2,0.)*1.95+.10));
  // light that enters the other side of the sheet
  float back=pow(max(dot(-V,sun),0.),3.);float topL=clamp(.25+sunUp*1.2,0.,1.)*mix(1.,.22,smoothstep(land-.3,land+1.6,a));
  float lens=clamp(1.+dot(n-N,vec3(0.,1.,-.35))*3.2*(1.-.45*thr0),.34,2.3);body*=mix(1.,lens,.44)*mix(1.,mix(1.,clamp(.92+(hi*.45+hi2*.55-.90)*1.7,.35,1.9),1.-.72*max(smoothstep(.04,.10,shal.r-shal.b*1.2),slt)/* a river full of silt is the same brown all over */),op*smoothstep(60.,12.,dist)*(1.-pon)*mix(.22,1.,smoothstep(.10,.40,chop)));vec3 thr=mix(.16,1.,smoothstep(${f(R[1]+.04)},${f(R[2]+.06)},u))*lens*opn*abT*shal*(sc*(.17*topL+.55*back)+amb*(.25+.65*topL))*shell;{float ls=smoothstep(.20,.04,sun.y);thr=mix(thr,mix(vec3(dot(thr,vec3(.25,.6,.15))),thr,.62)*vec3(.92,.80,.98),ls);} // a low sun lights the lip a dusty green, never a neon one

  body+=thr*mix(1.,.55,smoothstep(0.,.5,ed))*mix(1.,.30,smoothstep(land-.1,land+.9,a));body+=shal*exp(-absb*1.1)*sc*mix(.55,1.,opn)*(.018+.030*sN*sN)*sv*face*smoothstep(.0,.35,sun.z+.25);
  float lit_=smoothstep(.25,.32,dot(day,vec3(.25,.65,.10))); // at dusk and in a storm there is no light to spare
  // a real wave is darker than you think: light only gets through where it is thin, near the top and in the curl
  {float bl2=dot(body,vec3(.25,.55,.20))/(dot(amb,vec3(.33))*.30+dot(sc,vec3(.33))*.050*(.35+sunUp)+1e-3);body*=mix(1.,mix(.52,1.08,smoothstep(.15,1.25,bl2)),mix(.55,1.,face)*lit_);}
  body*=1.+clamp(chp*mix(2.9,1.35,cln),-.78,.50)*step(u,${f(R[4]-.01)});body*=mix(1.,mix(.62,1.,smoothstep(${f(R[1])},${f(R[2]-.10)},u)),thr0);body+=thr*glw*thr0*min(.40*max(chp,0.),.20);body*=1.-(.16+.16*hv)*glw*thr0*smoothstep(.2,1.4,a); // dark at the base, alight where the sheet is thin
  // the pool's own water: a soft grey blue-green, broad faint bands, deeper low on the wall and pale where the sheet is thin
  vec3 pn_=vec3(1.);vec3 Lp=vec3(0.);if(pon>.5){Lp=mix(amb,vec3(dot(amb,vec3(.3,.5,.2))),.75)*.95+sc*(.012+.020*sunUp)*mix(.55,1.,sv)+vec3(0.462,1.092,1.155)*pool.w;if(shell>.002){float b1=textureLod(cl,vec2(wp.x*.022,M*.13),Lq+4.77).r,b2=textureLod(cl,vec2(wp.x*.07+.3,M*.42),Lq+6.46).g,hg=clamp(wp.y/H,0.,1.1);
   float low=smoothstep(.62,.16,hg+(b1-.5)*.45+(b2-.5)*.32),tn_=smoothstep(.30,.85,exp(-max(th2,0.)*1.5));
   vec3 pal=mix(pwB,pwA,smoothstep(.0,.95,low))*(1.+(b1-.5)*.62+(b2-.5)*.20);pal=mix(pal,pwC*mix(1.,.80,inb),tn_*mix(.80,.60,smoothstep(6.,13.,dist))*mix(.55,1.,smoothstep(.55,.95,hg)));
   // inside the curl the bright hall bends round the wall as one clear ribbon with a sharp edge, from the lip down to the foot, and a thinner one beside it. More of them lie long and low along the open wall
   float ra_=a-.10-.85*hg*hg-(b1-.5)*.22-(rb0-.5)*.05+pz_*.34,rw_=(.11+.20*hg)*(.75+b2*.6),bn_=smoothstep(.25,.65,rb1*.4+b2*.6),r1_=smoothstep(-rw_*.55,-rw_*.38,ra_)*smoothstep(rw_,-rw_*.2,ra_)*mix(.55,1.,bn_),r2_=smoothstep(.0,.10,ra_-.42)*smoothstep(.34,.12,ra_-.42)*.28*bn_,rib_=max(r1_,r2_)*smoothstep(.04,.22,hg)*smoothstep(1.02,.80,hg)*smoothstep(-.35,.05,a)*(1.-smoothstep(.70,.80,u));
   float lg_=wal?0.:smoothstep(.60,.78,b1*.62+textureLod(cl,vec2(wp.x*.012+.6,M*.36+wp.x*.010),Lq+4.4).a*.55)*smoothstep(.9,-.4,a)*smoothstep(.08,.22,hg)*smoothstep(.80,.45,hg);pal=mix(pal,pwC*1.12,clamp(rib_*.62+lg_*.34,0.,.8));
   vec3 b_=pal*Lp*mix(.84,mix(.29,.82,see),inb)*mix(1.,lens,.35+.35*inb)*(1.+clamp(pch*1.7,-.55,.6));b_+=mix(pal*2.2,mix(pwC*.62,vec3(.85,.95,.98),smoothstep(.22,.70,hg)),.45)*Lp*gln*mix(.18,1.,smoothstep(-.1,.9,see))*.8;b_+=pal*sc*.10*back*tn_;
   float cw_=cau(vec2(wp.x,M*.55+wp.y*.8)*.62,t*1.3,1.6+max(0.,log2(dist*.2))).g-1.;b_*=1.+cw_*.26*see*(1.-.6*low)*mix(.5,1.,sv);body=mix(body,b_,shell);
   if(pf_>.01){float n1_=textureLod(cl,vec2(sq_*.10,M*.075),Lq+5.5).r-.5,n2_=textureLod(cl,vec2(sq_*.31+.3,M*.17),Lq+6.9).g-.5,n3_=textureLod(chopT,vec2(sq_*.62,M*.20+.4),Lq+7.5).z-.5,up_=smoothstep(.44,.58,u),hz_=mix(hg,.80,up_)+(n1_*.34+n2_*.13)*(1.-.45*up_)*(1.-.35*inb)+n3_*.20+pz_*.16;
    float ft_=smoothstep(.40,.10,hz_),tp_=smoothstep(.55,1.02,hz_);dk_=(1.-ft_)*(1.-tp_);vec3 p_=mix(mix(pwB,pwA,.62),pwB*1.15,smoothstep(.30,.0,abs(hz_-.45)-.18)*0.+tp_*.8);p_=mix(p_,mix(pwB,pwC,.62)*.95,ft_*.85);p_=mix(p_,mix(pwB,pwC,.80),clamp(tn_*smoothstep(.45,.95,hz_),0.,1.)*.85);
    p_=mix(p_,pal,inb*inBar*.30*smoothstep(.35,.75,abs(V.x)));p_=mix(p_,pwC*1.25,clamp(rib_*(.62+pz_*1.8),0.,.80)*inb*mix(.05,1.,inBar)*smoothstep(.35,.75,abs(V.x)));
    vec3 q_=p_*Lp*mix(.92,mix(mix(.48,.32,clamp(pool.w*1.5,0.,1.)),.94,see),inb)*mix(1.,lens,.30)*(1.+clamp(pz_*(.75+1.1*tp_*(1.-.6*up_)),-.34,.45));q_*=1.+cw_*.30*see*(.35+.65*ft_)*(1.-.7*inb)*mix(.5,1.,sv);q_*=1.-.45*dk_*clamp(pool.w*1.5,0.,1.);q_+=pwC*sc*.10*back*tn_;body=mix(body,q_,pf_*shell);}}}
  // sea bed, seen through clear shallow water. clr: how clear it is today. A calm sunny day over a tropical reef lets you see the bottom, wind and cloud and swell take it away
  // clear water: you look through the wave itself, down to the floor behind it. Only the thin top and the falling lip keep their own color
  float fl=1.-(pon>.5?smoothstep(${f(R[1]-.03)},${f(R[1]+.07)}+.13,u)*(1.-smoothstep(${f(R[5]+.02)},${f(R[5]+.12)},u)):shell);float dp_=mix(dep,min(dep,2.+min(dep*.30,3.)+max(0.,dep-10.)*.07)*mix(.62,1.,smoothstep(.1,.5,rfy)),clr);float bk_=mix(20.,70.,clr),bd_=mix(16.,60.,clr);float bz_=PO.x>.5?PO.w+10.-offV:wp.z-zm,bw_=max(smoothstep(-20.,10.,bz_),min(1.,clr*1.6)*smoothstep(-bk_,-bk_*.25,bz_))*smoothstep(bd_,bd_*.62,dep);if(pon>.5)bw_=mix(smoothstep(16.,12.,dep),smoothstep(60.,36.,dep),clr);if(fl>.01&&bw_>.01){if(pon>.5)dp_=dep+max(wp.y,0.);float bl_=max(0.,log2(dist*.05)+3.*(1.-clamp(V.y*3.,0.,1.)));vec3 rf=refract(-V,normalize(mix(n,N,max(.45*clr,min(.9,lnk*1.6)))),.75);vec2 sb=wp.xz+rf.xz/max(-rf.y,.25)*min(dp_,9.);if(pon>.5)fl*=smoothstep(.02,.30,-rf.y);
    float ca=0.;vec3 bed=sand;if(clr<.97&&pon<.5){ca=pow(1.-abs(textureLod(foamT,sb*.045+vec2(t*.012,0.),bl_+1.).r-.45),6.);if(pon<.5){float reef=smoothstep(.40,.62,textureLod(cl,sb*.011,bl_*.6).r*.7+textureLod(cl,sb*.05,bl_).g*.3);bed=mix(sand,vec3(.055,.075,.05),reef*smoothstep(1.2,2.6,dep));}}
    if(clr>.02){if(pon<.5){float r1=textureLod(cl,sb*.021+.3,bl_).r*.55+textureLod(cl,sb*.083,bl_+.8).g*.30+textureLod(cl,sb*.31,bl_+2.).a*.15,rk=smoothstep(.44,.56,r1+(rfy-.62)*.22),tx_=textureLod(foamT,sb*.13,bl_+2.6).b;
     vec3 b2=mix(sand*(.80+.40*tx_),mix(vec3(.045,.060,.040),vec3(.20,.17,.10),smoothstep(.35,.75,tx_)),rk*.88);bed=mix(bed,b2,clr);}
     // the ripples above fold the sunlight into a net that slides over the bottom
     }
    if(pon>.5)bed=pfloor(sb,length(vec2(dFdx(wp.x)+dFdx(wp.z),dFdy(wp.x)+dFdy(wp.z)))*.7,sand*1.25,tintT,wpx_*1.4,wpy_*1.4);
    if(pon>.5){ca=.04;pn_=cau(sb*.88,t,max(0.,log2(dist*.16)+1.5*(1.-clamp(V.y*2.5,0.,1.))+dp_*.06));float nf_=smoothstep(9.,1.,dp_);bed*=(sc*sunUp*.36+amb)*(.80+.14*ca)+(pn_-1.)*nf_*(sc*sunUp*.36*.62+amb*(.16+.20*ov));}else{vec3 sr_=refract(-sun,vec3(0.,1.,0.),.75);vec2 en=sb-sr_.xz/max(-sr_.y,.3)*dp_;float cs_=clr*smoothstep(12.,3.,dp_);vec3 net=mix(vec3(.75+.65*ca*smoothstep(7.,1.,dp_)),cau(sb,t,max(0.,log2(dist*.16)+1.5*(1.-clamp(V.y*2.5,0.,1.))+dp_*.12)),clr);float bs_=shw(vec3(en.x,wp.y,en.y),.05+.05*dp_,ign_());bed*=sc*sunUp*.36*mix(vec3(.9),net,max(cs_,1.-clr))*mix(1.,bs_,.9)+amb*mix(1.,bs_,.25);}if(pool.w>0.)bed+=pglow(sb,length(vec2(dFdx(wp.x)+dFdx(wp.z),dFdy(wp.x)+dFdy(wp.z)))*.7)*pool.w*(pon>.5?1.15:.7+.5*ca)*mix(vec3(1.),.45+.55*pn_,.8*pon);
    if(snp>.5)bed*=mix(vec3(1.),vec3(.34,.80,.76),smoothstep(.2,2.2,dep));
    // your own shadow, down on the sand
    if(shK<.01||pon>.5){vec2 q=sb-(surfer.xz-sun.xz/max(sun.y,.3)*dp_);float al=dot(q,normalize(brd.xz+1e-4)),pe=length(q)*length(q)-al*al;bed*=1.-.62*clr*step(.5,surfer.w)*exp(-al*al*.9-pe*5.)*smoothstep(.25,.6,sun.y);}
    float path=dp_*(1.+1./max(-rf.y,.35));body+=shal*exp(-absb*dep*.30)*(sc*.055*sunUp+amb*.20)*smoothstep(12.,1.5,dep)*fl*bw_*smoothstep(50.,150.,dist);body=mix(body,bed*exp(-absb*path*mix(.62,.26,clr))+body*(1.-exp(-path*mix(.20,.075,clr))),fl*bw_);} // the bottom fades out with depth, it never stops at a line, and it stays where it is when the next wave takes over
  if(snp>.5){vec2 q=(sl_-vec2(-640.,-720.))/vec2(1280.,1050.);vec3 tn=texture2D(tintT,vec2(q.x,1.-q.y)).rgb;tn*=1.+(pt-.5)*.22+(pt2-.5)*.12;vec3 lt_=sc*.318*max(sun.y,0.)+amb;float nr_=smoothstep(60.,6.,dist)*mix(.22,.60,smoothstep(1.5,.3,dep)),hi_=smoothstep(.10,.45,nv),sh_=shell*(1.-.8*smoothstep(50.,190.,dist));
   tn=mix(tn,max(tn*.80-vec3(.012,.006,.004),0.),hi_*smoothstep(40.,150.,dist));body=mix(body,tn*lt_*.92,(1.-sh_)*(1.-nr_));body=mix(body,body*mix(vec3(1.),tn*3.2,.6),sh_);body*=mix(1.,.52,(1.-sh_)*smoothstep(.85,.10,nv)*smoothstep(400.,90.,dist));air_=vec4(tn*lt_*.92,hi_*smoothstep(90.,260.,dist)*.8);}
  if(pool.w>0.){float in_=max(pin(wp.xz),0.);float hu_=smoothstep(-.35,.75,sin(wp.z*.034+1.1)+.45*sin((wp.x-pool.x)*.026));body+=mix(vec3(.004,.088,.110),vec3(.020,.050,.150),hu_*.5*(1.-.7*clamp(face,0.,1.)))*pool.w*mix(1.,mix(mix(.78,.40,inb*smoothstep(.46,.60,u)),.12,dk_)*(1.+clamp(pz_*2.2,-.5,.9)),pf_*shell)*(.55*(1.-.75*clamp(face,0.,1.))+mix(1.45,.10,pow(clamp(wp.y/H,0.,1.),.6))*(face>0.?min(face,1.)*(.35+1.5*smoothstep(.34,.70,textureLod(chopT,vec2(wp.x*.050,M*.42-t*.03),Lq+7.4).z*.5+textureLod(cl,vec2(wp.x*.035+t*.01,M*.20),2.5).g*.55)):0.)+2.1*exp(-in_/8.))*(1.+2.2*shell);} // the lit water itself: the thin lip glows most
  float shn=smoothstep(8.,3.,length(wp.xyz-surfer.xyz));body*=mix(1.,wsh,.55+.27*shn)*(1.+.36*ys*lsm+.12*lnk);
  // ---- reflection
  float mir=0.;vec3 Rf=reflect(-V,n);float blr=mix(1.3,3.1,smoothstep(.06,.22,chop))+2.9*smoothstep(.22,.42,chop)+1.1*smoothstep(8.,22.,dist)*smoothstep(.12,.3,chop)+smoothstep(12.,300.,dist)*mix(2.,.5,smoothstep(.15,.4,chop));float nr=smoothstep(16.,3.,dist)*face;blr*=mix(1.,.30,nr);blr=max(blr,mix(5.6*smoothstep(.5,7.,dist),3.4*smoothstep(3.,22.,dist),face));blr=mix(blr,mix(1.2,mix(4.4,1.6,inb),smoothstep(.0,.25,face)),pon);vec3 Rs=Rf;Rs.y=mix(.5*(Rs.y+sqrt(Rs.y*Rs.y+.022))+.012,.5*(Rs.y+sqrt(Rs.y*Rs.y+.11))+.01,op); // a ripple that would mirror the sea mirrors the ripple in front of it, and that one shows sky
    // sideways, a rough sea smears the sky wide, so one bright cloud never prints itself as hard patches
    vec3 Ra=reflect(-V,N);Rs.xz=mix(Rs.xz,Ra.xz,.62*op*(1.-pon));blr=mix(blr,max(blr,5.9),op*smoothstep(1.5,10.,dist)*smoothstep(.10,.3,chop));Rs=normalize(Rs);blr=mix(blr,min(blr,mix(4.6,3.6,slk)),cw*op);vec3 rc=wal?vec3(0.):sky(Rs,blr-.9*face);
  vec3 rwl=vec3(0.,1.,0.);
  if(pon>.5&&face<.9){vec3 rw=normalize(vec3(mix(Rs.x,Ra.x,.10)+(textureLod(foamT,vec2(wp.x*.22,wp.z*.55+t*.12),Lq+9.).b-.45)*.045,mix(max(Rf.y,.004),max(Ra.y,.004),.10),mix(Rs.z,Ra.z,.10)));vec4 mw=mworks(wp,rw,amb,sc,sun,fogC,smoothstep(.0,.20,pool.w),.010+.05*smoothstep(3.,60.,dist)*.4);{ // the arches and the snow of the roof, in the still water
     float th=(34.-wp.y)/max(rw.y,.03);vec2 hp=wp.xz+rw.xz*th;float hw=.16+th*.004,in_=step(hin(hp),0.),vis=smoothstep(900.,120.,th)*(1.-face);
     float rb_=in_<.5&&vis>0.?hallA(hp.y)*.105:1.,rib=max(1.-smoothstep(hw,hw*2.2,abs(fract((hp.y+${(247+EX).toFixed(1)})/${STEP.toFixed(1)}+.5)-.5)*${STEP.toFixed(1)}),.7*(1.-smoothstep(hw,hw*2.2,abs(fract((hp.x-pool.x)/rb_+.5)-.5)*rb_)));
     rc=mix(rc,vec3(.05,.065,.07)*(amb*1.6+sc*.05),rib*vis*(1.-in_)*.38*min(1.,.5/hw));}
    rc=mix(rc,mw.rgb,mw.a*(1.-face)*.94);rwl=rw;
    }
  if(pon>.5&&shell<.99&&Rf.y<.29&&Rf.y>-.11&&Rf.z>-.36){ // the green along the glass, all the way round, and its lamps after dark
    float az=atan(Rf.z,Rf.x),g1=textureLod(cl,vec2(az*1.35,.3),2.).g,g2=textureLod(cl,vec2(az*5.2,.7+Rf.y),2.).a,ht=.035+.13*smoothstep(.3,.7,g1)*(.5+g2),m=smoothstep(ht+.05,ht-.02,Rf.y)*smoothstep(-.10,.0,Rf.y)*step(-.35,Rf.z)*(1.-shell);vec3 gn=mix(vec3(.045,.085,.028),vec3(.10,.13,.05),g2)*(amb*1.2+sc*.10)+pool.w*mix(vec3(.10,.17,.05),vec3(.85,.50,.20),smoothstep(.45,.7,g2)*smoothstep(.12,.02,Rf.y))*.75;rc=mix(rc,gn,m*.80);}
  if(pon>.5&&rwl.y<.9){ // and the tiled wall it lies against
    float h_=max(length(rwl.xz),1e-3),kw,ew=pexit(wp.xz,rwl.xz/h_,kw);if(ew<140.){float yw=wp.y+rwl.y/h_*ew,sw=.02+.012*ew*(.2+length(vec2(dFdx(rwl.y),dFdy(rwl.y)))*6.),m=smoothstep(1.02+sw,1.02-sw,yw)*(1.-face)*smoothstep(140.,70.,ew);vec2 hw=wp.xz+rwl.xz/h_*ew;float bay=mix(1.,abs(fract((hw.x-pool.x+3.5)/7.)-.5)*7.,kw),mo=kw*smoothstep(2.35+sw,2.35-sw,bay)*smoothstep(.55+sw,.55-sw,yw)*step(abs(hw.x-pool.x),31.);
     vec3 tw=mix(vec3(.05,.20,.30),vec3(.13,.40,.46),smoothstep(.40-sw,.40+sw,yw));tw=mix(tw,vec3(.09,.10,.10),smoothstep(.93-sw,.93+sw,yw));tw=mix(tw,vec3(.10,.11,.115),mo);rc=mix(rc,tw*(amb*.95+sc*.09+pool.w*vec3(.30,.50,.48)),m*.92);}}
  // every pixel of open sea holds many facets, some of them turned away from you. Most of what they send back together is the calm average
  if(op>.02&&pon<.5){vec3 Rm=reflect(-V,normalize(mix(N,n,.38)));Rm.y=.05+.5*(Rm.y+sqrt(Rm.y*Rm.y+.11));Rm.xz=mix(Rm.xz,Ra.xz,.6);rc=mix(rc,sky(normalize(Rm),max(blr,5.9)),op*mix(.40,.66,smoothstep(2.,20.,dist))*(1.-.75*pon)*(1.-.45*cw));}
  rc=mix(rc,mix(vec3(.075,.10,.055),vec3(.20,.18,.14),pon)*(sc*.16+amb*1.4),smoothstep(.24,-.02,Rs.y+.02*pt)*smoothstep(-.15,.55,Rs.z)*mix(.55,.26,smoothstep(.05,.35,chop))*(1.-.9*face));        // land in the reflection
  // what the wave itself hides from the reflection: worked out from the big shape, so ripples soften it instead of chopping it up
  vec3 Rb=reflect(-V,normalize(mix(N,n,mix(.16,.75,inb))));
  float ra=atan(.5*(Rb.y+sqrt(Rb.y*Rb.y+.05)),Rb.z);float rb=smoothstep(tl-mix(.50,.16,inb),tl+mix(.45,.14,inb),ra)*step(u,${f(R[4]-.01)})*step(${f(R[1]*.6)},u);
  float ex=Rb.x/(length(Rb.yz)+.001);rb*=mix(1.,smoothstep(.0,1.,a*Vp*g/H/(max(ex,0.)+mix(.45,.05,pon))-.6),smoothstep(-.55,.45,ex));
  float hz=mix(mix(.30,1.,smoothstep(-6.5,-.25,a)),1.,pon)*H,el=atan(hz*.95,max(wp.z-zc,.3)),re=atan(Rb.y,-Rb.z);
  {float w=1.-smoothstep(${f(R[1]*.8)},${f(R[1]+.02)},u);float tow=smoothstep(.05,.75,-Rb.z/(length(Rb.xz)+.001))*smoothstep(9.,2.,(wp.z-zc)/H)*smoothstep(-6.,-1.,a);rb=mix(rb,smoothstep(el+.62,el-.62,re)*tow,w);rb=mix(rb,1.-pow(1.-clamp(rb,0.,1.),2.4),w);rb=mix(rb,.55*tow,w*.55);
   if(pon>.5&&w>0.){re+=((textureLod(foamT,vec2(wp.x*.10,M*1.1),Lq+8.41).b-.45)*.16+(textureLod(foamT,vec2(wp.x*.30,M*2.1),Lq+10.2).g-.45)*.12)*w;float el_=mix(el,min(el*1.45,1.4),smoothstep(land-.3,land+1.,a)*.8);rb=mix(rb,smoothstep(el_+.075,el_-.075,re)*smoothstep(.02,.20,-Rb.z)*step(zc,wp.z)*smoothstep(-7.,-5.,a),w);};} // still water holds a clear picture of the wall standing over it
  vec3 under=thr*.9+deep*amb*2.4+shal*exp(-absb*.9)*(sc*.10*topL+amb*.35);float dnr=smoothstep(.24,-.20,mix(Rb.y,Rf.y,.30))*face;rc=mix(rc,mix(under,deep*(amb*3.+sc*.25)+shal*amb*.25,dnr*.6),clamp(max(rb,dnr)+smoothstep(.0,-.35,Rb.y)*.8*face,0.,1.));
  // the surfer, mirrored: how close the bounced ray passes to a line from the feet to the head. The ripples break it up by themselves
  if(surfer.w>.6&&dist<60.&&!wal&&(pon>.5||u<${f(R[2]+.06)})){vec3 w0=wp-surfer.xyz;if(dot(w0,w0)<mix(12.,180.,pon)){vec3 up=normalize(vec3(0.,1.,.22)),ro=w0-up*.12,rd=normalize(mix(Rb,Rf,1.15)+vec3((textureLod(foamT,vec2(wp.x*.35,M*1.3),Lq+9.43).b-.5)*.55,0.,0.));float b=dot(rd,up),d0=dot(rd,ro),e0=dot(up,ro),dn=1.-b*b+1e-4;float sl=clamp((e0-b*d0)/dn,0.,1.12),tr_=max(dot(up*sl-ro,rd),0.);float ds=length(ro+rd*tr_-up*sl),wd=mix(.34,.20,smoothstep(.5,1.1,sl));float bl=smoothstep(wd+.16+.05*tr_,wd-.10,ds)*smoothstep(.0,.55,tr_)*smoothstep(mix(12.,180.,pon),mix(1.5,60.,pon),dot(w0,w0));if(bl>.002){bl*=max(pon*.9*(1.-face),smoothstep(.35,.62,textureLod(foamT,vec2(wp.x*.22+t*.05,M*1.05),Lq+8.94).b*.55+textureLod(cl,vec2(wp.x*.3,M*1.7),Lq+8.51).a*.5+.10*exp(-tr_)));
   rc=mix(rc,mix(vec3(.10,.05,.035),vec3(.22,.12,.08),smoothstep(.25,.7,sl))*mix(vec3(1.),vec3(.45,.80,1.15)*mix(1.,.6,smoothstep(.25,.7,sl)),pon)*(sc*.05+amb*1.1),bl*(pon>.5?1.:smoothstep(${f(R[2]+.06)},${f(R[2]-.10)},u))*mix(.85,mix(.95,.40,face),pon));mir=bl*mix(1.,mix(1.6,.45,face),pon);}}}
  // the reef and the sand under Pipeline send light back up, so the flat water in front is a cousin of the face and never ink blue
  {float fr_=1.-face;rc=mix(rc,vec3(dot(rc,vec3(.25,.55,.20))),.38*fr_*(1.-pon));if(pon>.5)rc=mix(rc,mix(mix(vec3(.046,.118,.140),vec3(.092,.196,.246),smoothstep(.0,1.1,re/max(el,.05))),vec3(.62,.72,.78),smoothstep(land-.2,land+1.,a+(textureLod(foamT,vec2(wp.x*.30,(wp.z-zc)*.12),2.).b-.45)*1.6)*.9)*Lp+vec3(.004,.05,.066)*pool.w,clamp(rb,0.,1.)*fr_*.92*(1.-mir*.6));body+=shal*exp(-absb*.95)*(1.-.6*snp)*(sc*.009*sv*(.5+sN)+amb*.036)*fr_*mix(.35,1.,see)*smoothstep(400.,40.,dist);}

#if TALL==1
  /*tall*/if(H>6.){float bg_=smoothstep(6.,9.,H)*(1.-pon);rc=mix(rc,vec3(dot(rc,vec3(.25,.55,.20)))*vec3(.86,1.,.96),.80*bg_)*mix(1.,.80,bg_);body=mix(body,vec3(dot(body,vec3(.2,.5,.3)))*vec3(.72,1.04,.96),.55*bg_);}
#endif
  float F=.02+.98*pow(1.-nv,5.)*mix(.72,1.18,face);F=mix(F,min(F,.42),smoothstep(60.,500.,dist));F=mix(F,min(F,.10+.45*F),face*smoothstep(-2.,-4.5,a)*(1.-pon));{float dn_=op*(1.-face)*smoothstep(.12,-.30,Rf.y);rc=mix(rc,rc*.42+shal*amb*.30+deep*amb,.62*dn_);F=mix(F,min(F,.46+.5*F),dn_);} // a ripple leaning away from you mirrors the sea in front of it, not the bright band of the horizon
  // flat open water is a grey mirror first and a color second: from low down the sky takes over, and each ripple is either silver or dark
  {float flt=(1.-face)*mix(1.,.10,smoothstep(.22,.60,nvg))*smoothstep(-.1,.4,1.-shell);body+=shal*exp(-absb*.75)*(sc*.026*sunUp+amb*.12)*(1.-shell)*smoothstep(.10,.42,nvg)*smoothstep(35.,130.,dist);body=mix(body,mix(vec3(dot(body,vec3(.25,.55,.20))),body,mix(.92,.78,lit_))*mix(1.12,.74,lit_),flt);
   float slp=(gz-g0)*mix(3.2,6.5,smoothstep(5.,26.,dist));slp=slp/(1.+abs(slp));F=mix(F,clamp(F*(1.35-1.1*slp)+.06*(1.-slp),.02,.80),flt*smoothstep(260.,20.,dist)*mix(1.,.6,rough*.4));}
  if(cw>.01){float bv=dot(Tx*-bs_2.x+B*bs_2.y+(N-vec3(0.,1.,0.))*.6*smoothstep(55.,18.,dist),V),w_=(.045+.05*px_)*(1.+1.4*ov),pt_=smoothstep(w_,-w_,bv+.022);F=mix(F,mix(F*.62+.010,min(F*1.25+.13,.66),pt_),cw*mix(.92,.46,ov)*(1.-foam)*smoothstep(150.,40.,dist)*(1.-shell));}
  if(pon>.5){float ff=.02+.98*pow(1.-clamp(mix(dot(N,V),dot(n,V),.5),.015,1.),5.);F=mix(F,ff*.96,(1.-face)*(1.-shell));rc*=1.+.42*(1.-face)*(1.-clamp(rb,0.,1.));}
  F*=mix(1.,.72,inBar*(1.-inb))*mix(1.,mix(.62,1.15,inb),face*pon);F=max(F,mir*.22);body*=1.-.26*mir;if(pon>.5)F=mix(F,min(F,.09+.24*F),face*(1.-smoothstep(${f(R[2])},${f(R[2]+.06)},u))*smoothstep(.10,.30,F)*smoothstep(16.,9.,dist));if(pon>.5){F*=mix(1.,mix(.74,.30,smoothstep(.0,.30,shell)),ov);rc*=mix(vec3(1.),vec3(.80,.93,.98),ov*.7);float dq=max(smoothstep(.0,.30,shell),smoothstep(.05,.45,face))*(1.-ov);F*=1.-.38*dq;rc*=mix(vec3(1.),vec3(.50,.90,1.),dq);} // under a white sky the pool stays blue: the steel and the glass of the roof hold half of that white back
  // a city along both banks: at night its windows lie on the river as long shaking streaks of light
  if(slt>0.&&amb.b<.12){float az_=atan(Rs.x,Rs.z),e_=abs(Rs.y),tw_=textureLod(cl,vec2(az_*1.1,.37),2.).r*.5+textureLod(cl,vec2(az_*2.6,.71),2.5).a*.5,hu_=textureLod(cl,vec2(az_*1.6+.4,.13),2.).r;vec3 lc_=mix(vec3(1.,.66,.36),vec3(.32,.78,1.),smoothstep(.52,.64,hu_));rc+=lc_*smoothstep(.38,.66,tw_)*smoothstep(.42,.02,e_)*mix(.25,1.,abs(Rs.z)/(length(Rs.xz)+1e-3))*smoothstep(.12,.05,amb.b)*(1.-.75*face)*(1.-clamp(rb,0.,1.))*1.5*(1.-.7*ov);}
  vec3 col=mix(body,rc,F*mix(1.,.45,pon*smoothstep(${f(R[4])},${f(R[4]+.03)},u)*(1.-smoothstep(${f(R[5]+.02)},${f(R[5]+.12)},u))));if(pon>.5)col*=mix(1.,.70,smoothstep(${f(R[4])},${f(R[4]+.03)},u)*(1.-smoothstep(${f(R[5]+.02)},${f(R[5]+.12)},u)));
  if(pf_>.01){float nv_=clamp(dot(n,V),.03,1.),F_=max(min(1.05*pow(1.-nv_,3.4),.64)-.004,0.)*mix(1.,.6,inBar*inb)*.9;vec3 wc_=body;if(F_>0.){vec3 Rw=reflect(-V,n);float ey=Rw.y,az=atan(Rw.z,Rw.x),g1=textureLod(cl,vec2(az*1.35,.3),2.).g,g2=textureLod(cl,vec2(az*5.2,.7+ey),2.).a,tr_=.07+.20*smoothstep(.3,.7,g1)*(.45+g2);
   vec3 sk=sky(normalize(vec3(Rw.x,max(ey,.02),Rw.z)),1.5+.06*dist);{float th=(34.-wp.y)/max(ey,.05);vec2 hp=wp.xz+Rw.xz*th;float hw=.30+th*.006,rb_=max(hallA(hp.y),1.)*.105,rib=max(1.-smoothstep(hw,hw*2.,abs(fract((hp.y+397.0)/20.1+.5)-.5)*20.1),.7*(1.-smoothstep(hw,hw*2.,abs(fract((hp.x-pool.x)/rb_+.5)-.5)*rb_)));sk*=1.-.55*rib*step(0.,hin(hp))*smoothstep(260.,60.,th);}
   vec3 gn=mix(vec3(.030,.062,.022),vec3(.085,.115,.045),g2)*(amb*1.2+sc*.10)+pool.w*mix(vec3(.08,.14,.05),vec3(.85,.50,.20),smoothstep(.45,.7,g2)*smoothstep(.12,.02,ey))*.75,wt=mix(pwB,pwC,.45)*Lp*.80,ev=mix(sk,gn,smoothstep(tr_+.05,tr_-.05,ey));ev=mix(ev,wt,smoothstep(.02,-.05,ey));if(pool.w>0.)ev+=pool.w*(1.-.94*smoothstep(.17,.44,u+(textureLod(cl,vec2(sq_*.10,M*.09+.3),3.).r-.5)*.50+(textureLod(cl,vec2(sq_*.34+.5,M*.21),3.).g-.5)*.22))*vec3(1.,.90,.72)*7.*smoothstep(.48,.70,g2*.6+g1*.4)*smoothstep(.03,.07,ey)*mix(.30,1.,smoothstep(.34,.14,ey));ev=mix(ev,under,clamp(rb,0.,1.)*.9);
   wc_=mix(body,ev,F_);}col=mix(col,wc_,pf_);}
  if(pon>.5&&shell>.01&&!(wal&&u<.60)){ // wet glass: broad soft shine from the bright sky, thin silver lines low on the wall, and a lit rim on the thick lip
   {float so2=smoothstep(${f(R[4])},${f(R[4]+.03)},u);col=mix(col,col*vec3(.70,.95,1.06)+vec3(.010,.050,.070)*Lp*.6,so2*.85*(1.-smoothstep(land+.8,land+2.2,a)));}
   float hg=clamp(wp.y/H,0.,1.1),up_=max(Rf.y,0.),sft=smoothstep(.30,.95,up_)*(.35+.65*smoothstep(-.3,.8,Rf.z)),bnd=smoothstep(.42,.66,textureLod(cl,vec2(wp.x*.030+.2,M*.30),Lq+5.8).r*.6+textureLod(chopT,vec2(wp.x*.085,M*.55),Lq+7.2).z*.45);
   vec3 sk_=mix(sky(normalize(vec3(Rf.x*.4,.55,.8)),4.),vec3(dot(amb,vec3(.33)))*1.5,.45);
   float so_=smoothstep(${f(R[4])},${f(R[4]+.03)},u),fe_=smoothstep(${f(R[3]-.03)},${f(R[3])},u)*(1.-so_)*smoothstep(.05,.4,a);
   col+=sk_*vec3(.38,.82,1.)*mix(.55,1.,smoothstep(.15,.55,hg))*see*(sft*mix(.0,.13,bnd)*(1.-so_)*(1.-fe_)*mix(1.,.5,inb)*(1.-pf_));
   float sil=smoothstep(6.,17.,dist)*smoothstep(.91,1.05,textureLod(chopT,vec2(wp.x*.055,M*1.05-t*.02),Lq+8.9).z*.62+textureLod(cl,vec2(wp.x*.035,M*.22),Lq+5.6).r*.42)*smoothstep(.62,.30,hg)*smoothstep(.02,.10,hg)*smoothstep(.2,-1.6,a);col=mix(col,sk_*1.05,sil*.40*(1.-pf_));
   float pb=max(dot(n,normalize(vec3(-.15,.75,.62))),0.);col+=sk_*so_*smoothstep(.1,.4,a)*(pow(pb,10.)*.03+pow(pb,70.)*.30)*smoothstep(.72,.96,textureLod(chopT,vec2(wp.x*.42,(t-max((wp.z-zc)/H,0.)*g)*1.5),Lq+7.6).z)*(1.-smoothstep(land+.6,land+1.6,a));
   float rim=exp(-pow((u-${f(R[3]+.001)})/.0045,2.))+exp(-pow((u-${f(R[4]+.004)})/.0028,2.)),glm=textureLod(chopT,vec2(wp.x*.9,M*.8+t*.4),Lq+8.4).z;
   col=mix(col,mix(vec3(.070,.200,.250),vec3(.30,.50,.56),smoothstep(.66,.90,glm*.75+textureLod(chopT,vec2(wp.x*2.6,M*2.2+t*.9),Lq+9.9).z*.30))*Lp*.44,fe_*.90);col=mix(col,sk_*1.15,clamp(rim*smoothstep(.05,.4,a)*smoothstep(.78,.97,glm)*.8,0.,.8));
   {float bw_=smoothstep(${f(R[4]-.012)},${f(R[4])},u)*(1.-smoothstep(${f(R[4]+.045)},${f(R[4]+.085)},u))*smoothstep(.05,.4,a),lf_=(t-max((wp.z-zc)/H,0.)*g),st_=textureLod(foamT,vec2(wp.x*.30,lf_*.55),Lq+8.6).r*.6+textureLod(cl,vec2(wp.x*.16,lf_*.5),Lq+7.).a*.5;vec3 glc_=mix(pwB,pwC,.38)*Lp;float lum_=dot(col,vec3(.3,.5,.2));col=mix(col,min(col,mix(glc_*(.85+.5*smoothstep(.35,.75,st_)),vec3(min(lum_,.9)),.22)),bw_*(1.-smoothstep(.74,.92,st_)*.55));}col+=vec3(.06,.40,.46)*pool.w*so_*(1.-smoothstep(.745,.825,u+(textureLod(cl,vec2(wp.x*.10,M*.11),3.).g-.5)*.05))*smoothstep(.02,.9,a+(textureLod(cl,vec2(wp.x*.13,M*.17+.4),3.).r-.5)*.5)*(1.-smoothstep(land+.8,land+2.2,a))*(.5+.8*hg)*see;}
  if(flk>.01){vec3 Rk=normalize(vec3(Ra.x,.16+.10*hi2,Ra.z));col=mix(col,sky(Rk,3.4),flk*.62*(1.-.7*mir)*mix(1.,.5,inBar));}
  if(snp>.5)col=mix(col,air_.rgb,air_.a); // from high up you look into the sea, not along it
  // sun glitter
  vec3 h=normalize(V+sun);if(dot(n,h)>.55){vec2 gt=textureLod(chopT,m*.83+vec2(wv*2.,-wv*1.8),Lq+8.73).xy*1.45*(1.-min(ov,1.));float nh=max(dot(normalize(n+vec3(gt.x,0.,gt.y)*.62),h),0.);if(nh>.95){float gf=face;float gl=pow(nh,mix(700.,420.,gf))*mix(11.,.16,gf)*(1.-min(ov*1.15,1.))+pow(nh,120.)*mix(.20,.16,gf);gl*=1.-.55*thr0;gl*=.35+1.3*smoothstep(.40,.72,textureLod(cl,m*.37+vec2(wv*3.,-wv*2.),Lq+7.57).a);col+=sc*gl*sv*wsh*(1.-foam)*(.02+F)*1.15;}}
  // the board under a seated surfer, seen through the water
  if(sitk>.01){vec3 q=wp-surfer.xyz;if(dot(q,q)<6.){vec3 bu=normalize(vec3(0.,1.,0.)-brd.xyz*brd.y),lt=cross(brd.xyz,bu),nw=normalize(mix(normalize(nn)*sign(nn.y),n,.55)),rd=refract(-V,nw,.75);float dn=dot(rd,bu),s_=-dot(q,bu)/min(dn,-.05);
   if(s_>0.&&s_<2.5){vec3 h_=q+rd*s_;float al=dot(h_,brd.xyz)/(brs.y*.5),la=abs(dot(h_,lt)),wd=brs.x*(al>0.?sqrt(max(0.,1.-pow(al,2.2))):(1.-.42*pow(-al,2.2))*sqrt(max(0.,1.-pow(min(-al,1.),9.)))),so=.025+s_*.10;
    float in_=smoothstep(wd+so,wd-so,la)*smoothstep(1.03,.97,abs(al));col=mix(col,vec3(.74,.80,.78)*mix(vec3(1.),shal/max(.001,max(shal.r,max(shal.g,shal.b))),1.-exp(-s_*2.6))*(sc*.050*max(sun.y,.1)+dot(amb,vec3(.3,.45,.25))*.95)*exp(-s_*.7),in_*sitk*.62*exp(-s_*mix(3.6,1.6,smoothstep(0.,.5,clr)))*(1.-F)*(.72+.5*texture2D(cl,h_.xz*1.3+surfer.xz*.3+vec2(t*.05,0.)).r));}}}
  if(hol_>.01)col=mix(col,mix(body*.8+shal*amb*.42,vec3(1.,.86,.66)*dot(body,vec3(.3,.5,.2))*1.15,slt),hol_*.85); // a gap in the white water shows the water in it, never the sky behind the wave
  // ---- foam on top
  if(foam>.002){if(snp>.5){float fd_=smoothstep(110.,230.,dist),sg=texture2D(cl,vec2(sl_.x*.0042+.1,sl_.y*.0051+.7)).r+(pt2-.5)*.22+(pt-.5)*.14;foam=min(1.,foam*1.08)*mix(1.,smoothstep(.10,.45,sfo_),smoothstep(-262.,-300.,sl_.x)*fd_)*mix(1.,max(smoothstep(.47,.60,sg),smoothstep(.15,.5,sfo_)),fd_);} // far off, a wave is white only in stretches
  float fh=f1.a*.5+f2.a*.35+f3.a*.15;
  // the relief of the foam: how its height changes a hand's width along the wave and up it
  float hx=textureLod(foamT,(fm+vec2(.16,0.))*.31+.37,L1+8.31).a,hy=textureLod(foamT,(fm+vec2(0.,.16))*.31+.37,L1+8.31).a,h0=textureLod(foamT,fm*.31+.37,L1+8.31).a;
  vec3 fn=normalize(n-(Tx*(hx-h0)+B*(hy-h0))*2.2*smoothstep(60.,8.,dist));
  vec3 fa=mix(amb,vec3(dot(amb,vec3(.30,.5,.2))),.62);float fsun=clamp(dot(fn,sun)*.62+.38,vfoam*.42,1.);
  vec3 fcol=vec3(.93,.955,.97)*(sc*.150*fsun*sv+(fa*1.05+vec3(.17,.215,.225)*pool.w)*mix(.42,1.,max(see,vfoam))*(.55+.45*fn.y+.35));
  fcol*=mix(.62,1.10,smoothstep(.10,.85,fh+(vfoam>.1?(f1.b-.5)*.5:0.)))*mix(1.,.80+.45*f3.g,smoothstep(30.,5.,dist));if(vfoam>.1){float lo=textureLod(cl,bw*.055,Lb+4.82).g*.6+textureLod(cl,bw*.16,Lb+6.36).a*.4;fcol*=mix(vec3(1.),mix(vec3(.40,.50,.56),vec3(1.10),smoothstep(.30,.64,lo)),smoothstep(.1,.6,vfoam));fcol*=mix(1.,.60+.46*smoothstep(.15,.75,f2.r)+.32*f3.g,smoothstep(45.,7.,dist)*smoothstep(.1,.5,vfoam));}fcol+=thr*.25;
  if(tub>.01){vec2 eq=vec2((wp.z-zc)+wp.x*.35-t*1.1,wp.y+wp.x*.12-t*.7);float e1=textureLod(cl,eq*.085,1.).r*.55+textureLod(cl,eq*.23+.3,1.).g*.30+textureLod(foamT,eq*.21,2.).b*.15;fcol=mix(fcol,vec3(.93,.955,.97)*(sc*.085+fa*1.25)*mix(mix(vec3(.30,.55,.66),vec3(.16,.34,.46),hv),vec3(1.12),smoothstep(.34,.62,e1+.16*(smoothstep(land+1.,land+2.4,a)-.5)-.10*hv)),tub);}
  if(snp>.5)fcol*=mix(.66,1.16,smoothstep(1.,6.,sc.g*sunUp))*mix(1.,.80+.36*smoothstep(.2,.7,f2.b*.6+f1.b*.4),smoothstep(120.,40.,dist));fcol*=mix(1.,fw,.9)*(1.-.24*cap_)*mix(1.,trs_,clamp(tr*1.4,0.,1.)*smoothstep(26.,6.,dist));fcol=mix(fcol,mix(vec3(dot(fcol,vec3(.3,.55,.15))),fcol,.35)*vec3(1.,.875,.69),smoothstep(.04,.10,shal.r-shal.b*1.2)*(1.-slt));float ca2=foam*mix(.72,1.,smoothstep(.35,1.,d));ca2*=1.-.42*smoothstep(.02,.2,brk)*.7*smoothstep(.75,.25,f3.g*.6+f2.r*.4);fcol*=mix(vec3(1.),vec3(.60,.88,.98),inBar*.8);ca2*=1.-.30*inBar;{float sh_=inshore*(1.-smoothstep(.1,.5,vfoam));fcol*=mix(vec3(1.),mix(vec3(.80,.97,1.02),vec3(1.05),thk)*mix(.86,1.06,smoothstep(.25,.65,f2.b*.6+f1.b*.4)),sh_);ca2*=mix(1.,smoothstep(-.10,.75,thk*.8+(f3.g-.42)*.9*smoothstep(45.,8.,dist)+(f2.b-.5)*.5),sh_);} // thin foam lets the water through, thick foam casts its own small shade
  {float gm=max(fogC.r,max(fogC.g,fogC.b)),gs=(gm-min(fogC.r,min(fogC.g,fogC.b)))/max(gm,1e-4);fcol=mix(vec3(dot(fcol,vec3(.25,.55,.2))),fcol,mix(.12,1.,smoothstep(.11,.20,gs)));if(slt>0.)fcol=mix(fcol,mix(vec3(dot(fcol,vec3(.3,.55,.15))),fcol,.35)*mix(vec3(1.,.93,.825),vec3(1.,.875,.69),smoothstep(.11,.20,gs)),slt);}fcol*=mix(1.,wsh,.48);
  /* old foam lying on flat water: close by it has lumps, small shadows and holes that show the water, never one sheet of white */
  {float fl_=(1.-face)*(1.-smoothstep(.1,.4,vfoam))*(1.-pon)*(1.-snp)*smoothstep(95.,10.,dist);if(fl_>.01){float r_=f1.b*.30+f2.a*.34+f3.g*.36,h_=f2.b*.55+f3.r*.45;fcol*=mix(vec3(1.),mix(vec3(.50,.60,.66),vec3(.98),smoothstep(.26,.66,r_)),fl_);ca2*=1.-fl_*.42*smoothstep(.50,.24,h_);}}
  col=mix(col,fcol,ca2);}
  {float ds_=smoothstep(1.7,3.4,a)*(1.-smoothstep(4.5,6.5,a))*smoothstep(${f(R[1]*.85)},${f(R[1]+.04)},u)*step(u,${f(R[4]-.01)})*(1.-fat)*smoothstep(3.,8.,dist)*smoothstep(.45,.85,abs(V.x));if(ds_>.001){vec2 eq=vec2((wp.z-zc)+wp.x*.35-t*1.1,wp.y+wp.x*.12-t*.7);float wsp=textureLod(cl,eq*.07,1.5).r*.6+textureLod(foamT,eq*.19,1.5).b*.4;ds_*=1.-.6*hv;vec3 mc=mix(vec3(.62,.90,.95),vec3(.97,.99,1.),smoothstep(.2,.8,ds_+(wsp-.5)*.9))*(sc*.080+amb*.95);col=mix(col,mc,clamp(ds_*(.42+1.5*(wsp-.5)),0.,.70));}}
  // soft contact shadow under board and rider
  vec3 sd=wp-surfer.xyz;sd+=sun*max(0.,dot(-sd,sun))*smoothstep(.0,.35,sun.y);if(brd.w>=0.)sd-=brd.xyz*dot(sd,brd.xyz)*.55;col*=(1.-mix(.50,.26,shK)*surfer.w*exp(-dot(sd,sd)*5.0))*(1.-.45*dkb*(1.-foam*.6));
  col*=mix(1.,mix(1.,me_,sv),.42*shn*(1.-.6*pon));
  // haze
  float fg2=1.-exp(-dist*fogK);col=mix(col,fogC,fg2);
  // at the very edge of a wave a pixel can land beside its triangle and read nonsense. One of those is enough to light up the whole corner once the glow has spread it
  gl_FragColor=vec4(all(lessThan(abs(col),vec3(1e4)))?clamp(col,0.,40.):fogC,cvg);}`;
 const tl_=[]/*tall*/;let tv_=0;const mat=U=>{const m=mat_(U);tl_.push(m);return m},mat_=U=>new T.ShaderMaterial({defines:{TALL:tv_},uniforms:U,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,alphaToCoverage:true}),mesh=new T.Mesh(g,mat(U));mesh.frustumCulled=false;
 const shape=(fat,thick,cast,wall)=>{if(reshape(fat,thick,cast,wall)){U.throwK.value=W.cast;U.prof.value.needsUpdate=U.vis.value.needsUpdate=true;U.land.value=W.land;U.fat.value=fat}};
 return{mesh,U,trail,shape,mat,tall/*tall*/(v){if(v!==tv_){tv_=v;for(const m of tl_){m.defines.TALL=v;m.needsUpdate=true}}}}}
