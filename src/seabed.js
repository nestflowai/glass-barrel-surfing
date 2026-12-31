// The sea floor of a coral reef: sand, reef rock and living coral. The corals are real kinds, modelled in Blender from photos (tools/reef).
// Everything stands on the land's own coordinates, so a coral head stays where it is when you come back to it.
import * as T from 'three';import {CAU,SHW} from './caustics.js';import {RF,REEF,reefAt,useReef,loadReef} from './reef.js';import {BOTTOM} from './bottoms.js';import {shapes} from './shapes.js';import file from '../assets/corals.bin.gz';import coral from './pic/reef-coral.webp';import floor from './pic/reef-floor.webp';import fan from './pic/reef-fan.webp';
const KIND=['elk1','elk2','elk3','brain','star','finger','rod','tube','rock','plate','turtle'],PIC={};export let GEO=null;
export async function loadSeabed(){const L=new T.TextureLoader();await Promise.all(Object.entries({coral,floor,fan}).map(async([k,v])=>{const t=PIC[k]=await L.loadAsync(v);t.wrapS=t.wrapT=k==='fan'?T.ClampToEdgeWrapping:T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=T.NoColorSpace;t.anisotropy=k==='floor'?4:2}));
 const b=new Uint8Array(await new Response(new Blob([file]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),D=new DataView(b.buffer);let o=0;GEO=shapes();await loadReef('trespalmas');
 for(const k of KIND)GEO[k]=[0,1].map(()=>{const n=D.getUint16(o,true),m=D.getUint16(o+2,true),lo=[4,8,12].map(q=>D.getFloat32(o+q,true)),s=D.getFloat32(o+16,true);o+=20;const p=new Float32Array(n*3),at=new Uint8Array(n*2),I=new Uint16Array(m*3);
  for(let a=0;a<3;a++){let v=0;for(let i=0;i<n;i++){const q=a*n+i;v=(v+b[o+q]+(b[o+n*3+q]<<8))&65535;p[i*3+a]=lo[a]+v/1023*s}}o+=n*6;for(let i=0;i<n;i++){at[i*2]=b[o+i];at[i*2+1]=b[o+n+i]}o+=n*2;{let v=0;for(let i=0;i<m*3;i++){v=(v+b[o+i]+(b[o+m*3+i]<<8))&65535;I[i]=v}}o+=m*6;
  for(let i=0;i<n;i++){const y=p[i*3+1];p[i*3+1]=p[i*3+2];p[i*3+2]=-y}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('at',new T.BufferAttribute(at,2,true));g.setIndex(new T.BufferAttribute(I,1));g.computeVertexNormals();return g});
 // a sea fan is flat: a sheet with a slight bow in it, and the net is cut out of it
 GEO.fan=[7,3].map(k=>{const g=new T.PlaneGeometry(1,1,k,k),p=g.attributes.position,at=new Uint8Array(p.count*2);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+.5;p.setXYZ(i,x,y-.02,.16*x*x*4*.5+.10*y*y*Math.sin(x*5+1));at[i*2]=140+110*y;at[i*2+1]=y*255}g.setAttribute('at',new T.BufferAttribute(at,2,true));g.computeVertexNormals();return g})}
// ---- the shape of the bottom, 64 metres that repeat. r: where the reef rises, g: its lumps, b: which colors grow there, a: swells in the sand
const S=64,N=512;let RL=null,rlT=null;const relief=()=>{if(RL)return;const rnd=(s=>()=>{s=(s*1664525+1013904223)|0;return(s>>>0)/4294967296})(77),lay=(c,w)=>{const g=new Float32Array(c*c).map(rnd),o=new Float32Array(N*N);for(let j=0;j<N;j++){const y=j/N*c,b=y|0;let v=y-b;v=v*v*v*(v*(v*6-15)+10);for(let i=0;i<N;i++){const x=i/N*c,a=x|0;let u=x-a;u=u*u*u*(u*(u*6-15)+10);const p=g[b*c+a],q=g[b*c+(a+1)%c],r=g[(b+1)%c*c+a],s=g[(b+1)%c*c+(a+1)%c];o[j*N+i]=(p+(q-p)*u+((r+(s-r)*u)-(p+(q-p)*u))*v)*w}}return o};
 const sum=(...l)=>{const a=l.map(([c,w])=>lay(c,w)),o=a[0];for(let k=1;k<a.length;k++)for(let i=0;i<o.length;i++)o[i]+=a[k][i];return o},ch=[sum([11,.50],[23,.30],[49,.20]),sum([34,.46],[71,.32],[150,.22]),sum([9,.55],[27,.45]),sum([16,.6],[41,.4])];RL=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++)for(let c=0;c<4;c++)RL[i*4+c]=Math.max(0,Math.min(255,((ch[c][i]-.5)*1.45+.5)*255));
 rlT=new T.DataTexture(RL,N,N);rlT.wrapS=rlT.wrapT=T.RepeatWrapping;rlT.minFilter=T.LinearMipmapLinearFilter;rlT.magFilter=T.LinearFilter;rlT.generateMipmaps=true;rlT.needsUpdate=true};
const rl=(x,z,c)=>{const u=x/S*N-.5,v=z/S*N-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,q=(a,b)=>RL[(((j+b)&511)*512+((i+a)&511))*4+c];return((q(0,0)*(1-f)+q(1,0)*f)*(1-g)+(q(0,1)*(1-f)+q(1,1)*f)*g)/255},ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// how deep the floor lies under the still water, never so shallow that you'd hit it on a dive
const deep=(x,z)=>Math.min(B.cap||9,Math.max(2.8,reefAt(x,z,0))),kk=d=>Math.min(1,Math.max(.5,(d-1.9)/1.6)),mound=(x,z)=>ss(-.05,.09,rl(x,z,0)-.5+reefAt(x,z)*.56-.43+B.more),lump=(x,z)=>{const q=B.grain,g=rl(q[0]*x+q[1]*z,q[2]*x+q[3]*z,1),n=B.shape[2],s=g*n,f=Math.floor(s);return g+((f+ss(.62,1,s-f))/n-g)*B.shape[3]},high=(x,z)=>{const m=mound(x,z),g=lump(x,z),d=deep(x,z);return -d+m*(B.shape[0]+B.shape[1]*g*g)*kk(d)+(1-m)*(rl(x,z,3)-.5)*B.dunes};
// the beach you are at now
let B=BOTTOM.trespalmas;const SF={sh_:{value:new T.Vector4()},gr_:{value:new T.Vector4()},mo_:{value:new T.Vector3()},rk:{value:[0,1,2,3,4].map(()=>new T.Vector3())},mx_:{value:new T.Vector4()}};
const useBottom=k=>{B=BOTTOM[k];SF.sh_.value.fromArray(B.shape);SF.gr_.value.fromArray(B.grain);SF.mo_.value.set(B.more,B.dunes,B.cap||9);B.rock.forEach((c,i)=>SF.rk.value[i].fromArray(c));SF.mx_.value.fromArray(B.mix)};
const BED=`uniform sampler2D rlT;uniform vec4 sh_,gr_;uniform vec3 mo_;${REEF}
 vec4 rlf(vec2 q){vec4 a=textureLod(rlT,q/${S}.,0.);float g=textureLod(rlT,vec2(dot(gr_.xy,q),dot(gr_.zw,q))/${S}.,0.).g,s=g*sh_.z,f=floor(s);a.g=g+((f+smoothstep(.62,1.,s-f))/sh_.z-g)*sh_.w;return a;}float mnd(vec2 q,float r,float R){return smoothstep(-.05,.09,r-.5+R*.56-.43+mo_.x);}
 float hgt(vec4 a,float m,float d){return -d+m*(sh_.x+sh_.y*a.g*a.g)*clamp((d-1.9)/1.6,.5,1.)+(1.-m)*(a.a-.5)*mo_.y;}`;
// sunlight at a point down there: what is left of it, the net, your shadow, and how the water in between takes the color
export const LIGHT=(LIT)=>`${LIT}${CAU}${SHW}uniform vec3 absb,uwS;uniform float lit,ab_;
 vec3 under(vec3 al,vec3 n,vec3 p,float D,float ao,float sf,float ds){float dp=max(cameraPosition.y+hs-p.y,.05);vec3 net=cau(p.xz+uwS.xz/uwS.y*dp,t,max(0.,log2(D*.20)+sf));
  float d=dot(n,uwS),w=clamp((d+.18)/1.18,0.,1.);vec3 li=sunc*.40*w*mix(vec3(1.),net,lit)*ds*(1.-over*.6)*mix(.45,1.,ao)+amb*(.95+.65*n.y)*(ao*.85+.10)*mix(.6,1.,ds)+sunc*.045*max(-n.y+.35,0.)*ao;
  return al*li*mix(exp(-absb*(dp*.055+D*.050)*ab_),vec3(.62,.60,.45),mud*.7)*1.75;}`;
export function makeSeabed(U,LIT,NO,SHAFT){relief();const R=26,grp=new T.Group(),V={...U,...RF,...SF,rlT:{value:rlT},flT:{value:PIC.floor},coT:{value:PIC.coral},fnT:{value:PIC.fan}};
 // ---- the ground itself: a sheet that is fine near you and coarse far away. Its corners always land on the same spots of the floor
 const TL=[],st=[];{let x=0;for(const[n,d]of[[44,.25],[14,.5],[10,1],[16,2]])for(let i=0;i<n;i++)st.push(x+=d)}const ax=[...st.map(v=>-v).reverse(),0,...st],n=ax.length,pos=new Float32Array(n*n*3);for(let j=0;j<n;j++)for(let i=0;i<n;i++)pos.set([ax[i],0,ax[j]],(j*n+i)*3);{const C=[];for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++)C.push([Math.hypot(ax[i],ax[j]),i,j]);C.sort((a,b)=>a[0]-b[0]);
  const CUT=[-26,-11,0,11,26],ti=v=>CUT.filter(c=>v>=c).length;for(const[,i,j]of C){const a=j*n+i;(TL[ti(ax[j])*6+ti(ax[i])]??=[]).push(a,a+n,a+1,a+1,a+n,a+n+1)}}
 const gp=new T.BufferAttribute(pos,3);
 const gmat=new T.ShaderMaterial({uniforms:V,side:T.DoubleSide,vertexShader:`${BED}uniform vec2 ct;varying vec3 wp,nn;varying vec2 q_;varying vec4 rf;void main(){vec3 p=position;p.xz+=ct;vec2 q=shoreXZ(p.xz);vec2 R=reef(p.xz);R.y=clamp(R.y,2.8,mo_.z);vec4 a=rlf(q);float m=mnd(q,a.r,R.x),h=hgt(a,m,R.y);vec2 e=vec2(.22,0.);vec4 b=rlf(q+e),c=rlf(q+e.yx);float hx=hgt(b,mnd(q,b.r,R.x),R.y),hz=hgt(c,mnd(q,c.r,R.x),R.y);
   nn=vec3((h-hx)*rfO.x,.22,h-hz);p.y=h;wp=p;q_=q;rf=vec4(m,a.g,a.b,h);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform sampler2D flT,coT,bedT;uniform vec3 sand,rk[5];uniform vec4 mx_;varying vec3 wp,nn;varying vec2 q_;varying vec4 rf;${LIGHT(LIT)}${NO}${SHAFT}
  void main(){vec3 r=wp-cameraPosition;float D=length(r);r/=D;float f=max(0.,exp(-D*vk)*smoothstep(58.,34.,D)-.012)*1.0121;if(f<=0.){gl_FragColor=vec4(blu(r)+shaft(r),1.);return;}vec3 n=normalize(nn);vec2 q=q_;
   vec4 a=texture2D(flT,q*.41),b=texture2D(flT,mat2(.8,.6,-.6,.8)*q*.093+.3);float g=texture2D(flT,mat2(.6,-.8,.8,.6)*q*1.05).b,g2=texture2D(flT,q*.19).b;
   float ed=rf.x+(a.r-.5)*.55+(b.r-.5)*.25,k=smoothstep(.34,.62,ed);
   // reef rock: pale and worn on top, brown turf in the hollows, pink crust in patches
   vec3 rc=mix(rk[0],rk[1],smoothstep(.1,.95,a.g*.7+b.g*.3));float e=.006+D*.0012,sk=0.,so=1.;vec3 sn=vec3(0.);
   // loose stones and cracks, drawn into the ground from the picture the old floor is made of
   if(mx_.w>0.){vec2 u=q*.0555556;float l=log2(1.+D*.35),d=.0012+D*.00012;vec4 bt=textureLod(bedT,u,l);sn=vec3(bt.x-textureLod(bedT,u+vec2(d,0.),l).x,0.,bt.x-textureLod(bedT,u+vec2(0.,d),l).x)/(d*18.)*mx_.w;sk=bt.y;so=mix(1.,bt.w,mx_.w);if(kd>2.5){float i=fract(bt.z*7.31);rc=mix(rc,mix(rk[0]*1.3,rk[1],i)*(.72+.5*a.g),mx_.w*sk);}else rc*=mix(1.,.45+.55*bt.w,mx_.w);}
   rc=mix(rc,mix(rk[2],rk[3],a.g),smoothstep(.45-mx_.x,.70-mx_.x,b.g*.5+rf.z*.6)*.75);rc=mix(rc,rk[4]*(.35+a.g),smoothstep(.56,.68,rf.z*.75+a.r*.25)*mx_.y);rc=mix(rc,vec3(.40,.35,.08)*(.4+.9*a.g),smoothstep(.40,.30,rf.z*.8+a.r*.2)*mx_.z);
   // sand: ground up shell and coral, in low ripples
   float w=dot(q,vec2(5.2,12.6))+3.5*b.r+2.2*a.r,rp=sin(w),rf_=exp(-D*.09)*(1.-k);vec3 sd=sand*vec3(1.05,1.06,1.10)*(.74+.44*g*.55+.44*g2*.45)*(1.+.10*rp*rf_);sd=mix(sd,rc*1.15,smoothstep(.62,.78,a.r)*smoothstep(.02,.3,ed)*.8);
   vec2 dh=vec2(texture2D(flT,q*.41+vec2(e,0.)).r-a.r,texture2D(flT,q*.41+vec2(0.,e)).r-a.r)/e;n=normalize(n+vec3(-dh.x,0.,-dh.y)*mix(.015,.085,k)*exp(-D*.05)-vec3(5.2,0.,12.6)*.0135*cos(w)*rf_+sn*k*exp(-D*.07));
   float ao=mix(mix(1.,.72,smoothstep(.0,.34,ed)),mix(.38,1.,smoothstep(.05,.75,rf.y))*(.55+.6*a.r)*so,k);
   vec3 en=wp;float s=min(shw(wp+uwS*((cameraPosition.y+hs-wp.y)/uwS.y),.08+.05*(cameraPosition.y+hs-wp.y),ign_()),shw(wp,.10,ign_()));
   vec3 c=under(mix(sd,rc,k),n,wp,D,ao,.9*(1.-clamp(-r.y*2.,0.,1.)),mix(s,1.,over*.6));c=mix(blu(r),c,f);if(f<.45)c+=shaft(r)*smoothstep(.45,.04,f);gl_FragColor=vec4(c,1.);}`});V.ct={value:new T.Vector2()};
 const tiles=TL.map(I=>{const g=new T.BufferGeometry();g.setAttribute('position',gp);g.setIndex(I);const m=new T.Mesh(g,gmat);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const i of I){const x=pos[i*3],z=pos[i*3+2];x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}m.frustumCulled=false;m.renderOrder=-6+.001*Math.hypot((x0+x1)/2,(z0+z1)/2);grp.add(m);return{m,x0,x1,z0,z1}});
 // ---- the corals
 const vs=`${BED}attribute vec2 at;attribute vec4 ia,ib;varying vec3 wp,nn,ob,on;varying vec2 a_;flat varying vec2 id;uniform float t,sw;
  void main(){vec3 p=position*ia.w,no=normal;float c=cos(ib.x),s=sin(ib.x);ob=position*ia.w+ib.y*7.;on=normal;p.xz=mat2(c,-s,s,c)*p.xz;no.xz=mat2(c,-s,s,c)*no.xz;p.xz+=ib.zw*p.y;no.y-=dot(ib.zw,no.xz);if(sw>0.){float y=max(p.y,0.);p.xz+=vec2(sin(t*1.1+ia.x*1.7+ia.z),.6*sin(t*.9+ia.z*2.1))*y*y*sw;}
   p+=ia.xyz;wp=p;nn=no;a_=at;id=vec2(ib.y,fract(ib.y*7.31));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
 const FS=sp=>`#define SP ${sp}
  uniform sampler2D coT,flT,fnT;uniform vec3 tA,tB,rk[5];uniform vec4 mx_;uniform float tq;varying vec3 wp,nn,ob,on;varying vec2 a_;flat varying vec2 id;${LIGHT(LIT)}
  void main(){vec3 r=wp-cameraPosition;float D=length(r);r/=D;vec3 n=normalize(nn),w=abs(normalize(on));float ao=a_.x,tp=a_.y,j=id.y;vec3 al;
  #if SP==8
   if(!gl_FrontFacing)n=-n;vec2 u=vec2(ob.x-id.x*7.,ob.y-id.x*7.)/id.x;
  #endif
   vec2 s1=w.x>w.z?ob.zy:ob.xy,s2=ob.xz;float up=smoothstep(.45,.75,w.y);
  #if SP<=1
   float f=SP==0?2.1:1.15;float h=mix(SP==0?texture2D(coT,s1*f).b:texture2D(coT,s1*f).r,SP==0?texture2D(coT,s2*f).b:texture2D(coT,s2*f).r,up);
  #elif SP==2
   float h=mix(texture2D(coT,s1*1.9).g,texture2D(coT,s2*1.9).g,up);
  #elif SP==7 || SP==9
   vec2 R0=mix(texture2D(flT,s1*.62).rg,texture2D(flT,s2*.62).rg,up);float h=R0.g;
  #else
   float h=mix(texture2D(coT,s1*2.6).b,texture2D(coT,s2*2.6).b,up);
  #endif
  #if SP==9
   // stones and boulders: one tone each, worn pale on top, a skin of turf where the light reaches
   al=mix(tA,tB,clamp(h*.75+.45*(fract(tp*5.3+j)-.5)+.12*w.y,0.,1.));float z=texture2D(flT,ob.xz*.27+id.x).r;al=mix(al,rk[3]*(.35+.9*h),smoothstep(.42,.68,z*.6+up*.35)*.60);al=mix(al,rk[4]*(.4+h),smoothstep(.70,.86,z)*(1.-.5*up)*mx_.y*.7);ao*=.6+.5*R0.r;
  #elif SP==10
   // weed: dark at the root, thin and lit through at the tips
   al=mix(tA,tB,j);al*=mix(.42,1.15,tp)*(.8+.4*h);n=normalize(faceforward(n,r,n)*.7+vec3(0.,.75,0.));
  #elif SP==11
   al=mix(tA,tB,step(.55,j));float h3=texture2D(coT,ob.xz*5.2+id.x).b,h4=texture2D(flT,ob.xz*.55+id.x).r;h=mix(h,h3,.75*exp(-D*.12));al*=mix(.22,1.25,h)*(.55+.6*h4)*mix(.62,1.,tp);al=mix(al,al*1.25+.16,smoothstep(.75,1.,tp)*.7);if(nn.y<0.)al*=.55;
  #elif SP==0
   al=mix(vec3(.20,.080,.018),vec3(.74,.36,.095),h*.75+.25*ao);al=mix(al,al*vec3(.86,1.02,.95),j*.7);al=mix(al,vec3(.98,.84,.62),smoothstep(.45,.98,tp)*.85);al*=.82+.25*smoothstep(.0,.5,ao);
  #elif SP==1
   al=mix(vec3(.105,.115,.035),mix(vec3(.62,.50,.20),vec3(.42,.47,.20),j),smoothstep(.25,.75,h));
  #elif SP==2
   al=j<.62?mix(vec3(.17,.125,.045),vec3(.58,.46,.21),h):mix(vec3(.13,.125,.12),vec3(.50,.46,.40),h);al*=.8+.35*tp;
  #elif SP==3
   al=mix(vec3(.22,.15,.13),j<.5?vec3(.66,.52,.33):vec3(.58,.42,.60),h*.5+.5*tp);
  #elif SP==4
   al=mix(vec3(.13,.07,.12),j<.6?vec3(.50,.27,.50):vec3(.55,.42,.20),h*.7+.3*tp);
  #elif SP==5
   al=mix(vec3(.28,.16,.02),j<.55?vec3(.95,.68,.09):vec3(.62,.30,.62),h*.4+.6*ao);
  #elif SP==6
   al=mix(vec3(.17,.13,.02),mix(vec3(.72,.60,.13),vec3(.66,.42,.16),j),h*.55+.45*ao);
  #elif SP==7
   al=mix(vec3(.075,.060,.040),vec3(.52,.43,.31),h);float z=texture2D(flT,ob.xz*.21+id.x).r+texture2D(flT,ob.xy*.17).g*.6;al=mix(al,vec3(.58,.17,.25)*(.35+h),smoothstep(.72,.95,z)*.85);al=mix(al,vec3(.85,.27,.05)*(.4+.8*h),smoothstep(.60,.48,z)*.65*(1.-up));al=mix(al,vec3(.27,.25,.08)*(.4+h),up*.35);ao*=.55+.6*R0.r;
  #else
   float ne=texture2D(fnT,vec2(u.x+.5,u.y)).r;if(ne<.05)discard;al=mix(vec3(.15,.045,.17),j<.7?vec3(.50,.21,.52):vec3(.72,.50,.15),.25+.75*ne);ao=mix(.6,1.,u.y);
  #endif
  #if SP>0 && SP<7
   if(tq>0.){vec3 q=mix(tA,tB,step(.62,j))*mix(.16,1.22,h*.72+.28*tp)*(.78+.44*texture2D(flT,s2*.37+id.x).r);
   #if SP==3 || SP==4
   q=mix(q,q*1.35+.10,smoothstep(.72,1.,tp)*.7);
   #endif
   al=mix(al,q,tq);}
  #endif
  #if SP!=8 && SP!=7 && SP<9
   ao*=mix(.72+.42*h,1.,smoothstep(3.,14.,D)*.6);
  #endif
   vec3 c=under(al,n,wp,D,ao,.8,1.);
  #if SP==10
   c+=al*sunc*.16*pow(max(dot(r,uwS),0.),2.)*exp(-absb*D*.1)*tp;
  #endif
  #if SP==8 || SP==4 || SP==0
   c+=al*sunc*.05*pow(max(dot(r,uwS),0.),2.)*exp(-absb*D*.1)*ao; // thin living edges let some light through
  #endif
   float A_=1.;
  #if SP==8
   A_=clamp((ne-.30)/max(fwidth(ne),.001)*.6+.5,0.,1.);A_=mix(A_,min(1.,ne*1.35),smoothstep(3.,9.,D));
  #endif
   gl_FragColor=vec4(mix(blu(r),c,exp(-D*vk)),A_);}`;
 // kind, which skin, how tall it is in metres at size 1, sizes from and to, how much it leans with the ground, sway
 const DEF=[['elk1',0,.80,1.1,2.1],['elk2',0,.88,1.,1.9],['elk3',0,.70,1.,2.],['brain',1,.45,.45,1.25],['star',2,.42,.55,1.35],['finger',3,.27,.6,1.2],['rod',4,.78,.6,1.25,.10],['tube',5,.38,.6,1.2],['rock',7,.40,.7,1.7],['plate',6,.26,.5,1.15],['fan',8,.95,.45,1.05,.09],['caul',4,.27,.4,.8],['table',11,.36,.7,1.8],['cob',9,.15,.8,1.4],['boulder',9,.52,.6,1.6],['slab',9,.29,.6,1.7],['kelp',10,.55,.6,1.2,.42],['bush',10,.27,.6,1.3,.30],['grass',10,.40,.8,1.4,.55]],MAX=[60,200],parts=[],mats={};
 for(const[k,sp,tall,s0,s1,sw]of DEF){const mt=mats[k]=new T.ShaderMaterial({uniforms:{...V,sw:{value:sw||0},tA:{value:new T.Vector3()},tB:{value:new T.Vector3()},tq:{value:0}},vertexShader:vs,fragmentShader:FS(sp),side:sp===8||sp===4||sp===10?T.DoubleSide:T.FrontSide,alphaToCoverage:sp===8});const M_=MAX.map(v=>sp===10||k==='cob'?v*2.2|0:v),L=[0,1].map(l=>{const g=new T.InstancedBufferGeometry(),q=GEO[k==='caul'?'finger':k][l];g.index=q.index;for(const a of['position','normal','at'])g.setAttribute(a,q.attributes[a]);const A=new T.InstancedBufferAttribute(new Float32Array(M_[l]*4),4),B=new T.InstancedBufferAttribute(new Float32Array(M_[l]*4),4);A.setUsage(T.DynamicDrawUsage);B.setUsage(T.DynamicDrawUsage);g.setAttribute('ia',A);g.setAttribute('ib',B);g.instanceCount=0;const m=new T.Mesh(g,mt);m.frustumCulled=false;m.renderOrder=-7;grp.add(m);return{g,A,B,m,n:0,max:M_[l]}});parts.push({k,sp,mt,tall,s0,s1,d0:s0,d1:s1,L,flat:sp===8})}
 const ID=Object.fromEntries(DEF.map((d,i)=>[d[0],i])),hs=(a,b,c)=>{let h=Math.imul(a,374761393)^Math.imul(b,668265263)^Math.imul(c,2147483647);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296};
 // what grows in each patch of the floor. Elkhorn takes the tops, mounds and crusts the sides, fans and rods the edges, and a few heads stand alone in the sand
 const C=.72,seen=new Map();let list=[],lx=1e9,lz=1e9,lk='',lf=0;
 const pick=(L,e,zo)=>{let w=0;const W=L.map(([k,v,p])=>{const q=v*(p?p>0?ss(.38,.62,zo)*1.7+.06:ss(.62,.38,zo)*1.7+.06:1);w+=q;return q});e*=w;for(let i=0;i<L.length;i++)if((e-=W[i])<=0)return ID[L[i][0]];return ID[L[L.length-1][0]]};
 const cell=(i,j)=>{const h=c=>hs(i,j,c),x=(i+.1+.8*h(1))*C,z=(j+.1+.8*h(2))*C,m=mound(x,z);let k=-1;const g=rl(x,z,1),zo=rl(x,z,2),a=h(3);
  if(B.top){const w=m>.55?0:m>.03?1:2;if(a>B.fill[w])return null;k=pick(w?w>1?B.sand:B.side:B.top,h(4),zo)}
  else if(m>.55){if(a>.74)return null;const e=h(4);if(m>.85&&zo>.42&&e<.62)k=e<.22?0:e<.42?1:2;else if(e<.40)k=zo<.5?ID.star:ID.brain;else if(e<.52)k=ID.finger;else if(e<.66)k=ID.plate;else if(e<.77)k=ID.fan;else if(e<.84)k=ID.rod;else if(e<.90)k=ID.tube;else k=ID.rock}
  else if(m>.03){if(a>.42)return null;const e=h(4);k=e<.28?ID.rock:e<.46?ID.fan:e<.62?ID.rod:e<.78?ID.star:ID.brain}
  else{if(a>.028)return null;const e=h(4);k=e<.35?ID.brain:e<.6?ID.star:e<.8?ID.rock:ID.rod}
  const p=parts[k],y=high(x,z),b=.25,nx=(high(x+b,z)-y)/b,nz=(high(x,z+b)-y)/b;let s=p.s0+(p.s1-p.s0)*Math.pow(h(5),1.6);if(m<.03&&k===ID.brain)s*=1.2;s=Math.min(s,Math.max(.25,(-1.75-y)/p.tall));if(s<.3)return null;
  const up=k===ID.fan||k===ID.rod||k===ID.tube||p.sp===10||k===ID.table?.25:.6;return{k,x,y:y-.05*s,z,s,r:k===ID.fan?.6*(h(6)-.5)+(h(7)<.5?0:3.1416):h(6)*6.2832,q:h(7),tx:-nx*up,tz:-nz*up}};
 const bx=new T.Box3(),fr=new T.Frustum(),mm=new T.Matrix4(),sp=new T.Sphere();
 const tick=(cam,land,place)=>{const ver=useReef(place),sx=land.scale.x<0?-1:1,gx=land.position.x,gz=land.position.z;RF.rfO.value.set(sx,gx,gz);const cx=cam.position.x,cz=cam.position.z;
  // the sheet moves in steps of two metres, counted from the land
  V.ct.value.set(Math.round((cx-gx)/2)*2+gx,Math.round((cz-gz)/2)*2+gz);const x=sx*(cx-gx),z=cz-gz,key=place+ver;if(key!==lk){lk=key;seen.clear();lx=1e9;useBottom(place);U.ab_.value=B.tint||1;for(const p of parts){const q=B.look&&B.look[p.k],z=B.size&&B.size[p.k],u=p.mt.uniforms;u.tq.value=q?q[2]??1:0;if(q){u.tA.value.fromArray(q[0]);u.tB.value.fromArray(q[1])}p.s0=z?z[0]:p.d0;p.s1=z?z[1]:p.d1}}
  if(Math.hypot(x-lx,z-lz)>1.2){lx=x;lz=z;list=[];const a=Math.ceil(R/C),i0=Math.round(x/C),j0=Math.round(z/C);for(let j=-a;j<=a;j++)for(let i=-a;i<=a;i++){if(i*i+j*j>a*a)continue;const q=(i0+i)+','+(j0+j);let c=seen.get(q);if(c===undefined){c=cell(i0+i,j0+j);seen.set(q,c)}if(c)list.push(c)}if(seen.size>30000)seen.clear();
   for(const c of list)c.d=Math.hypot(c.x-x,c.z-z);list.sort((a,b)=>a.d-b.d)}
  const RV=Math.min(R,3.7/U.vk.value);cam.updateMatrixWorld();fr.setFromProjectionMatrix(mm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));for(const p of parts)p.L[0].n=p.L[1].n=0;
  {const c=V.ct.value,far=Math.min(60,4.45/U.vk.value);for(const t of tiles){const x0=t.x0+c.x,x1=t.x1+c.x,z0=t.z0+c.y,z1=t.z1+c.y;bx.min.set(x0,-9.5,z0);bx.max.set(x1,1,z1);t.m.visible=Math.hypot(Math.max(x0-cx,cx-x1,0),Math.max(z0-cz,cz-z1,0))<far&&fr.intersectsBox(bx)}}
  for(const c of list){const p=parts[c.k],wx=gx+sx*c.x,wz=gz+c.z,d=Math.hypot(wx-cx,wz-cz);if(d>RV)continue;sp.center.set(wx,c.y+p.tall*c.s*.4,wz);sp.radius=c.s*.85;if(!fr.intersectsSphere(sp))continue;const g=ss(RV,RV*.77,d),l=d<3.6+2.2*c.s?0:1,L=p.L[l];if(L.n>=L.max)continue;const o=L.n++*4,A=L.A.array,B=L.B.array;A[o]=wx;A[o+1]=c.y-(1-g)*.4*c.s;A[o+2]=wz;A[o+3]=c.s;B[o]=sx*c.r;B[o+1]=p.flat?c.s:c.q;B[o+2]=c.tx*sx;B[o+3]=c.tz}
  let tri=0;for(const p of parts)for(const L of p.L){L.g.instanceCount=L.n;L.m.visible=L.n>0;if(L.n){L.A.needsUpdate=L.B.needsUpdate=true;tri+=L.n*L.g.index.count/3}}api.tri=tri};
 const api={grp,tick,tri:0,relief:rlT,ground:(x,z)=>high(RF.rfO.value.x*(x-RF.rfO.value.y),z-RF.rfO.value.z),depth:(x,z)=>deep(RF.rfO.value.x*(x-RF.rfO.value.y),z-RF.rfO.value.z)};return api}
