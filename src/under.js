// Under the water: the real wave seen from below as it rolls over you, the sea floor, shafts of sun, and the clouds the lip drives down.
import * as T from 'three';import {CAU,SHW,LU} from './caustics.js';import {draw} from './textures.js';import {W,phase,bend} from './water.js';import {R} from './profile.js';import {SKYFN} from './sky.js';import {POOLFN,ladders,CX} from './pool.js';import {laddersUnder} from './ladder.js';import {makeSeabed} from './seabed.js';import {makeFish} from './fish.js';
const f=x=>'('+x.toFixed(5)+')',hs_=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const NO=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float nw(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,w),b=mod(i.x+1.,w);return mix(mix(h2(vec2(a,i.y)),h2(vec2(b,i.y)),f.x),mix(h2(vec2(a,i.y+1.)),h2(vec2(b,i.y+1.)),f.x),f.y);}
float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=ns(p)*w;p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;w*=.5;}return a;}`;
// What the bottom is made of at each beach. kd: 0 sand, 1 coral, 2 flat lava rock with cracks, 3 cobblestones, 4 boulders with weed, 5 the pool's own floor.
// Drawn once for each beach, eighteen metres that repeat. x = height in metres, y = how much of it is not sand, z = a number of its own for every stone or coral head, w = how open to the light
const BED=`uniform sampler2D cl,foamT;uniform float rfy,kd;
vec3 hd(vec2 p,float w){vec2 i=floor(p),f=fract(p);float a=9.;vec2 c=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),q=mod(i+o,w),d=o+h2(q)*.84+.08-f;float l=dot(d,d);if(l<a){a=l;c=q;}}return vec3(sqrt(a),h2(c+.5));}
float dome(float d,float r){return sqrt(max(0.,1.-d*d/(r*r)));}
void main(){vec4 a=texture2D(cl,v+.3),b=texture2D(cl,v*2.+.1),c=texture2D(cl,v*5.);float fine=texture2D(foamT,v*8.).a,h=0.,k=0.,id=.5,op=1.;
 float m=smoothstep(.47,.57,a.r*.62+b.g*.38+(rfy-.62)*.34),rip=sin(6.28318*(v.x*14.+v.y*26.)+7.*b.r)*.030*(.3+c.g)+sin(6.28318*(v.x*31.+v.y*74.)+9.*c.r+5.*b.g)*.010+.05*(a.g-.5);
 if(kd<.5||kd>4.5){h=kd>4.5?0.:rip*1.2;}
 else if(kd<1.5){vec3 q=hd(v*13.,13.),s=hd(v*36.,36.),t=hd(v*88.,88.);float tb=step(.72,q.z),r=.34+.30*q.y,hb=mix(dome(q.x,r)*(.22+.42*q.z),.46*smoothstep(r*1.25,r*1.1,q.x)*(.92+.08*c.r),tb),hs=dome(s.x,.52)*(.06+.17*s.y),ht=dome(t.x,.6)*.05;
  float big=smoothstep(.02,.12,hb);h=m*(.07+max(hb+ht*(1.-tb*.6),hs+ht*.6))+(1.-m)*rip;k=max(m*.86,m*big);id=mix(s.z,q.y*.999,step(hs,hb));op=mix(1.,smoothstep(-.02,.30,max(hb,hs)+ht),m);}
 else if(kd<2.5){float t=(a.r*.55+b.r*.45)*7.,f=fract(t),st=(floor(t)+smoothstep(.72,.98,f))*.135-.30;vec2 w=worley(v*7.+.35*vec2(b.g,b.r),7.);float cr=smoothstep(.13,.02,w.y-w.x+.05*(c.r-.5));vec3 p=hd(v*52.,52.);float pit=smoothstep(.34,.12,p.x)*step(.55,p.y);
  h=m*clamp(st+.10,.05,.62)-m*cr*.30-m*pit*.05+m*.05*fine+(1.-m)*rip;h=max(h,-.02);k=m*(1.-cr*.65);id=fract(floor(t)*.37+p.z*.25);op=1.-.75*max(cr,pit*.6)*m;}
 else if(kd<3.5){vec3 s=hd(v*46.,46.),q=hd(v*20.,20.);float mb=smoothstep(.40,.52,a.r*.5+b.g*.5+(rfy-.6)*.5),r1=.40+.14*s.y,d1=dome(s.x,r1)*(.09+.08*s.z),r2=.30+.18*q.y,d2=dome(q.x,r2)*(.16+.20*q.z)*step(.45,q.y),u=max(d1,d2);h=mb*(u+.01*fine)+(1.-mb)*(rip+d1*.35*step(.8,s.y));k=max(mb*smoothstep(.0,.03,u),(1.-mb)*step(.8,s.y)*smoothstep(.02,.05,d1));id=d2>d1?q.z:s.z;op=mix(1.,smoothstep(-.015,.10,u),mb);}
 else{vec3 q=hd(v*8.+.12*vec2(b.g,c.r),8.),s=hd(v*27.,27.);float r=.40+.22*q.y,d=min(dome(q.x+.05*(c.g-.5),r)*(.45+.55*q.z),.70),e=dome(s.x,.46)*(.08+.16*s.y),u=max(d*step(.25,q.y+m*.5),e*step(.35,s.z));h=m*(u+.05*c.r+.03*fine)+(1.-m)*(rip+e*step(.86,s.z));k=max(m*smoothstep(-.01,.05,u),(1.-m)*step(.86,s.z)*smoothstep(.01,.05,e));id=d>e?q.z:s.y;op=mix(1.,smoothstep(-.03,.22,u),m);}
 gl_FragColor=vec4(h,k,id,op);}`;
export function makeUnder(day,tx,r,wa){let made='',rt=null;const sh_=new T.Color(),dp_=new T.Color(),M=new T.Color();
 const U={t:{value:0},hs:{value:1},over:{value:0},bub:{value:0},clr:{value:0},wd:{value:new T.Vector2(0,1)},shal:{value:sh_},deep:{value:dp_},vk:{value:.05},mud:{value:0},kd:{value:0},nu:{value:0},ab_:{value:1},ts:{value:0},pool:wa.U.pool,mos:wa.U.tintT,sunc:{value:day.sunColor},amb:{value:day.amb},sun:{value:day.sun},rs:{value:new T.Vector2(1,1)},bedT:{value:null},cl:{value:tx.cloud},rip:{value:tx.ripple},foamT:{value:tx.foam},sand:{value:day.sand},fd:{value:2.5},fy:{value:-3},lit:{value:1},absb:{value:day.absorb},uwS:LU.uwS,cauT:LU.cauT,shT:LU.shT,shM:LU.shM,shK:LU.shK};
 // the color of the water itself in every direction: whatever is far away sinks into it
 const LIT=`uniform float t,hs,over,bub,clr,vk,mud,kd,nu,ts;uniform vec2 wd,rs;uniform vec3 shal,deep,sunc,amb,sun;float lum(){return dot(amb,vec3(.33))*.9+sunc.g*.085*max(sun.y,.25);}
  vec3 sunr(){return normalize(vec3(sun.x*.7,max(sun.y,.35)+.45,sun.z*.7));}
  vec3 blu(vec3 r){float L=lum();vec3 b=mix(deep*mix(vec3(1.,1.15,1.7),vec3(1.),mud)+shal*vec3(.02,.05,.09),shal*mix(vec3(.42,.50,.62),vec3(.62,.62,.58),mud)+vec3(.0,.03,.075)*(1.-mud),smoothstep(-.55,.85,r.y))*L*2.0;float g=max(dot(r,sunr()),0.);return b+sunc*mix(vec3(.07,.15,.16),vec3(.12,.14,.09),mud)*(pow(g,4.)*.30+pow(g,30.)*.35);}`;const SHAFT=`vec3 shaft(vec3 r){vec3 sr=sunr();float g=max(dot(r,sr),0.);if(g<=.0||r.y<=-.75)return vec3(0.);vec3 sx=normalize(cross(sr,vec3(0.,1.,.01))),sy=cross(sx,sr);vec2 q=vec2(dot(r,sx),dot(r,sy));float an=atan(q.x,q.y)*.159155+.5,rd=length(q);
   float s1=nw(vec2(an*57.,ts*.30),57.),s2=nw(vec2(an*132.,ts*.45+rd*.6),132.),s3=nw(vec2(an*22.,ts*.12),22.);float sh=smoothstep(.42,.92,s1*.55+s2*.30+s3*.30)*smoothstep(.05,.30,rd);
   return sunc*mix(vec3(.085,.17,.165),vec3(.12,.14,.09),mud)*sh*pow(max(g,0.),1.6)*mix(.18,.85,clr)*smoothstep(-.75,.35,r.y)*(1.-over*.5);}`;
 const FLOOR=`uniform sampler2D bedT;uniform vec3 sand;vec4 bed(vec2 p,float l){return textureLod(bedT,p*.0555556,l);}
  vec3 stuff(vec2 p,vec4 b,float l){float g1=textureLod(foamT,p*.55,l+1.).b,g2=textureLod(cl,p*.6,l+.5).a,i=b.z,j=fract(i*7.31);
   vec3 cs=sand*(.86+.22*(g2-.5)+.18*(g1-.5)),cr;
   if(kd<1.5){cr=mix(vec3(.20,.13,.075),vec3(.44,.31,.16),j);cr=mix(cr,vec3(.40,.20,.27),smoothstep(.62,.66,i)*.85);cr=mix(cr,vec3(.16,.24,.13),smoothstep(.22,.18,i)*.8);cr=mix(cr,vec3(.50,.45,.30),smoothstep(.45,.75,g1)*.35);cr*=.72+.55*smoothstep(.1,.6,b.x);}
   else if(kd<2.5){cr=mix(vec3(.075,.068,.062),vec3(.21,.18,.145),smoothstep(.25,.75,g1*.5+g2*.5));cr=mix(cr,vec3(.17,.19,.085),smoothstep(.46,.62,textureLod(cl,p*.09+.6,l).r)*.75);cr=mix(cr,vec3(.36,.20,.20),smoothstep(.60,.72,g2*.5+j*.45)*.55);}
   else if(kd<3.5){cr=mix(vec3(.19,.185,.18),vec3(.40,.36,.30),j);cr=mix(cr,vec3(.33,.22,.16),step(.78,i)*.7);cr*=.85+.3*g2;cr=mix(cr,vec3(.17,.17,.07),smoothstep(.50,.66,textureLod(cl,p*.09+.6,l).r)*.6);}
   else{cr=mix(vec3(.13,.115,.10),vec3(.30,.265,.22),j*.6+g1*.4);float w=smoothstep(.42,.60,textureLod(cl,p*.09+.6,l).r+.25*(g2-.5));cr=mix(cr,mix(vec3(.10,.095,.028),vec3(.26,.19,.055),g1),w*.85);}
   return mix(cs,cr*(.45+.55*b.w),b.y);}`;
 const back=new T.Mesh(new T.SphereGeometry(40,32,20),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=vec4(q.xy,q.w*.9999999,q.w);}',
  fragmentShader:`varying vec3 d;uniform sampler2D cl,foamT,rip;${LIT}${NO}${SHAFT}${CAU}${SHW}${FLOOR}${POOLFN}uniform vec3 absb,uwS;uniform float fd,lit;uniform sampler2D mos;
  void main(){vec3 r=normalize(d);float L=lum();vec3 c=blu(r),sr=sunr();float g=max(dot(r,sr),0.);
  // the pool: a closed basin. Every ray ends on its tiled floor or on one of its walls, and the walls stay in sight all the way across
  if(kd>4.5){vec3 o=cameraPosition,p;float k,hit=pexit(o.xz,r.xz,k),wl=1.,w=.0024;{float zs=max(o.z,-44.),q=.052*r.z-r.y,tf=r.y<-1e-3?fd/-r.y:1e4;if(q>1e-3)tf=min(tf,max(fd-.052*(o.z-zs),.1)/q);if(tf<hit){hit=tf;wl=0.;}}p=o+r*hit;
   float px=hit*w,lamp=0.;vec2 h_=normalize(r.xz+1e-5);vec3 al,n,net;float sh=1.;
   if(wl>.5){float sx=sign(p.x-pool.x);n=k>.5?vec3(0.,0.,1.):normalize(vec3(-sx,0.,step(${f(35)},abs(p.x-pool.x))*.8));float cs=max(abs(dot(r,n)),.06);al=pwall(p,k,px*1.3,sand,mos,vec2(px/cs,0.),vec2(0.,px),lamp);net=cau(vec2(mix(p.z*1.28,p.x,k)*.9,p.y*1.6+t*.05),t,max(0.,log2(hit*.22)));net=mix(vec3(1.),net,smoothstep(-2.6,-.2,p.y));al*=.62+.38*smoothstep(0.,.5,p.y-o.y+fd);}
   else{n=vec3(0.,1.,0.);float ry=max(-r.y,.02);al=pfloor(p.xz,px*1.1/max(ry,.12),sand,mos,h_*px/ry,vec2(-h_.y,h_.x)*px);al*=.62+.38*smoothstep(0.,.6,pin(p.xz));vec3 en=p+uwS*((o.y+hs-p.y)/uwS.y);float sh2=shw(p,.10,ign_());sh=mix(min(shw(en,.08+.05*(o.y-p.y),ign_()),sh2),1.,over*.6);net=cau(p.xz+uwS.xz/uwS.y*(o.y+hs-p.y),t,max(0.,log2(hit*.22)+1.1*(1.-clamp(-r.y*2.,0.,1.))));}
   vec3 li=sunc*.36*mix(max(dot(n,uwS),0.),.72,wl)*mix(vec3(1.),net,lit*.68)*sh*(1.-over*.6)+amb*(.9+.6*n.y+.25*wl)*(.55+.45*sh);if(pool.w>0.)li+=pglow(p.xz,.02+px)*pool.w*2.2;
   float path=(o.y+hs-p.y)*(1.-wl*.5)+hit;vec3 f_=al*li*exp(-absb*min(path,70.)*.10)*1.7+lamp*vec3(.75,1.,1.)*pool.w*9.*exp(-hit*.012);c=mix(c,f_,exp(-hit*vk*mix(.80,.45,wl)));}
  else
  // looking down: the floor, with the sun's net sliding over it and your own shadow in the middle
  if(r.y<.02&&nu<.5){float D0=(fd-.85)/max(-r.y,.02),D1=fd/max(-r.y,.02),st=(D1-D0)/18.,T_=D0+st*(fract(ign_()*.159155)-.5),hit=D1;vec3 o=cameraPosition;float l=clamp(log2(D0*.30)+1.,1.,5.);
   if(D0<34.&&D1*vk<9.){if(kd<4.5)for(int i=0;i<19;i++){vec3 p=o+r*T_;float g=p.y-(o.y-fd)-bed(p.xz,l).x;if(g<0.){float a=T_-st,b=T_;for(int j=0;j<4;j++){float m=(a+b)*.5;vec3 q=o+r*m;if(q.y-(o.y-fd)-bed(q.xz,l).x<0.)b=m;else a=m;}hit=b;break;}T_+=st;}
   vec3 p=o+r*hit;vec4 b=bed(p.xz,l);float e=.05+hit*.006;vec3 n=normalize(vec3(b.x-bed(p.xz+vec2(e,0.),l).x,e*.9,b.x-bed(p.xz+vec2(0.,e),l).x));
   vec3 al=stuff(p.xz,b,l),en=p+uwS*((o.y+hs-p.y)/uwS.y);
   float sh=shw(en*1.,.08+.05*(o.y-p.y),ign_());float sh2=shw(p,.10,ign_());sh=mix(min(sh,sh2),1.,over*.6);
   vec3 net=cau(p.xz+uwS.xz/uwS.y*(o.y+hs-p.y),t,max(0.,log2(hit*.22)+1.1*(1.-clamp(-r.y*2.,0.,1.))));
   vec3 li=sunc*.36*max(dot(n,uwS),0.)*mix(vec3(1.),net,lit)*sh*(1.-over*.6)+amb*(.9+.6*n.y)*(.55+.45*sh)*mix(1.,.62+.5*smoothstep(.1,.6,b.x),b.y);
   float path=(o.y+hs-p.y)+hit;vec3 f=al*li*mix(exp(-absb*path*.13),vec3(.62,.60,.45),mud*.7)*1.7;float vis=exp(-hit*vk);
   c=mix(c,f,vis*smoothstep(34.,18.,D0));}}
  c+=shaft(r);gl_FragColor=vec4(c,1.);}`}));
 // the wave: the very same sheet of water you ride, only looked at from the other side. Steep enough you look out through it at the sky, flatter than that it is a mirror
 const WF=`precision highp float;precision highp sampler2D;varying vec3 wp,nn,tx_,bt;varying vec4 q0;varying vec4 q1;varying float vfoam;flat varying vec3 day;uniform sampler2D foamT,rip,cl;uniform float land,fy,H;uniform vec4 pool;${LIT}${NO.replace(/\bh2\b/g,'hh2').replace(/float fb\(/,'float fbu_(')}${SHAFT}${SKYFN}${CAU}${FLOOR}${POOLFN.replace('uniform vec4 pool;','')}
  uniform sampler2D tintT;void main(){if(kd>4.5&&pin(wp.xz)<0.)discard;vec3 r=wp-cameraPosition;float D=length(r);r/=D;float a=q0.x,u=q0.y,M=q0.z,L=lum(),ld=log2(1.+D*.18);
   vec3 N=normalize(nn);if(dot(N,r)<0.)N=-N;vec3 Tx=normalize(tx_),B=normalize(bt);
   float fc=smoothstep(${f(R[1])},${f(R[1]+.12)},u)*(1.-smoothstep(${f(R[5]-.02)},${f(R[5]+.04)},u))*smoothstep(-2.2,-.2,a);
   vec2 m=vec2(wp.x,M*mix(1.,.45,fc));
   vec2 s=textureLod(rip,m*.060+wd*t*.030,ld+1.3).xy*1.15+textureLod(rip,mat2(.8,.6,-.6,.8)*m*.15-wd.yx*t*.05,ld+1.6).xy*.72+textureLod(rip,mat2(.6,-.8,.8,.6)*m*.40+t*.06,ld+2.2).xy*.34*exp(-D*.2);
   vec3 n=normalize(N+Tx*s.x*.78+B*s.y*.78);float ci=max(dot(r,n),0.),s2=1.77*(1.-ci*ci),win=smoothstep(1.06,.86,s2);
   // out through it: the real sky, squeezed into a round window. Inside the barrel the roof is in the way, and the sun glows through it
   vec3 out_=vec3(0.);if(win>0.){vec3 o=refract(r,-n,1.33);vec3 oy=normalize(vec3(o.x,max(o.y,.04),o.z)+1e-5);out_=sky(oy,2.5)*vec3(.66,.93,.97)*1.12;{float sg=max(dot(oy,sun),0.);out_+=sunc*(.10*pow(sg,12.)+1.6*pow(sg,260.));}
   float tube=smoothstep(.12,.75,a)*(1.-smoothstep(land+1.3,land+2.8,a))*smoothstep(${f(R[1]*.45)},${f(R[1])},u)*(1.-smoothstep(${f(R[4])},${f(R[4]+.02)},u));
   out_=mix(out_,(shal*2.1+vec3(.10,.22,.23))*L*(2.1+1.1*smoothstep(-.2,.9,o.y)),tube*.85);}
   // the mirror: it shows the floor again, upside down and far away
   vec3 rm=reflect(r,-n);float fl=(wp.y-fy)/max(-rm.y,.06),k=0.,tw=1e9;vec2 q=wp.xz+rm.xz*fl;if(kd>4.5)tw=pexit(wp.xz,rm.xz,k);bool wl=tw<fl;fl=min(fl,tw);float fw=exp(-(fl+D*.3)*(vk+.02))*.9;vec3 mir=blu(rm)*1.08;if(fw*(1.-win*.94)>.02){vec3 fb_;if(kd>4.5){float s_=.05+fl*.01,lm;if(wl)fb_=pwall(vec3(wp.x,wp.y,wp.z)+rm*tw,k,s_,sand,tintT,vec2(s_,0.),vec2(0.,s_),lm);else fb_=pfloor(q,s_,sand,tintT,vec2(s_,0.),vec2(0.,s_));}else fb_=stuff(q,bed(q,ld+1.5),ld+1.5);fb_*=(sunc*.30*cau(q,t,1.8+ld*.6)+amb*1.4)*vec3(.35,.80,.82);mir=mix(mir,fb_,fw);}
   float gl=pow(max(1.-abs(s.x*.6+s.y*.8)*1.15,0.),10.);mir+=vec3(.50,.80,.82)*L*gl*.50*textureLod(cl,m*.13-t*.02,ld+1.).g;
   vec3 c=mix(mir,out_,win*.94);
   // white water seen from underneath: bright where it is thin, gray where it is thick, always churning
   float lip=smoothstep(${f(R[4]-.06)},${f(R[4])},u)*(1.-smoothstep(${f(R[5]-.05)},${f(R[5]+.02)},u))*smoothstep(.3,1.,a);
   if(max(vfoam*1.5,lip*.6)*1.7>.16){
   vec2 z=vec2(wp.x,wp.z*.8-t*2.6)*.16;float k1=textureLod(cl,z+textureLod(cl,z*2.3+t*.07,ld).rg*.10,ld*.6).r,k2=textureLod(foamT,vec2(wp.x,M)*.33+k1*.2,ld+1.).b,k3=textureLod(cl,z*3.1-t*.05,ld).g;
   float fo=clamp(max(vfoam*1.5,lip*.6)*(.45+.9*k1+.35*k2)-.16,0.,1.);fo=smoothstep(.12,.62,fo*(.55+.75*k3));
   c=mix(c,vec3(.80,.95,.97)*L*(1.05+2.3*k1*k1+.9*k2),fo*.94*mix(.10,1.,smoothstep(.35,2.4,D)));
   }
   c=mix(blu(r),c,exp(-D*(vk*.85+.01)))+shaft(r)*(1.-exp(-D*.16));gl_FragColor=vec4(clamp(c,0.,30.),1.);}`;
 const WU={...U,...wa.U,sand:{value:day.sand},clr:U.clr,shal:U.shal,deep:U.deep};// seen from below every second row and column of the sea's mesh is enough: a quarter of the triangles, and most were smaller than a pixel
 const rg=new T.BufferGeometry();{const pa=wa.mesh.geometry.attributes.position,P=pa.array;let n=1;while(P[n*3]===P[0])n++;const m=pa.count/n-1,I=[];for(let i=0;i<m;i+=2)for(let j=0;j<n-1;j+=2){const i2=Math.min(m,i+2),j2=Math.min(n-1,j+2),a=i*n+j,b=i2*n+j,c=i*n+j2,d=i2*n+j2;I.push(a,b,c,b,d,c)}rg.setAttribute('position',pa);rg.setIndex(I)}
 const roof=new T.Mesh(rg,new T.ShaderMaterial({uniforms:WU,vertexShader:wa.mesh.material.vertexShader,fragmentShader:WF,side:T.DoubleSide}));roof.frustumCulled=false;roof.renderOrder=-5;
 // clouds of white water: where the lip hits, it drives air down in front of it, and that boils up again behind the wave
 const grp0=[],N=150,pg=new T.InstancedBufferGeometry(),qd=new T.PlaneGeometry(2,2);pg.index=qd.index;pg.setAttribute('position',qd.attributes.position);const ip=new Float32Array(N*4),ia=new Float32Array(N*2),AP=new T.InstancedBufferAttribute(ip,4),AA=new T.InstancedBufferAttribute(ia,2);AP.setUsage(T.DynamicDrawUsage);AA.setUsage(T.DynamicDrawUsage);pg.setAttribute('ip',AP);pg.setAttribute('ia',AA);pg.instanceCount=N;
 const puff=new T.Mesh(pg,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:'attribute vec4 ip;attribute vec2 ia;varying vec2 v;varying vec2 w;varying vec3 r;varying float up;void main(){v=position.xy;w=ia;vec4 p=viewMatrix*vec4(ip.xyz,1.);r=ip.xyz-cameraPosition;float a=ia.y*6.28,c=cos(a),s=sin(a);vec2 o=mat2(c,s,-s,c)*position.xy;up=o.y;p.xy+=o*ip.w;p.z+=ip.w*.3;gl_Position=projectionMatrix*p;}',
  fragmentShader:`varying vec2 v,w;varying vec3 r;varying float up;uniform sampler2D cl;${LIT}void main(){float D=length(r);vec2 q=v*.17+w.y*7.;float k=texture2D(cl,q+texture2D(cl,q*2.1+t*.05).rg*.09).r,k2=texture2D(cl,q*3.-t*.03).g,e=1.-length(v);float m=smoothstep(.16,.62,e*1.35+(k-.5)*1.5+(k2-.5)*.6-.12)*w.x*smoothstep(1.1,3.2,D);if(m<.004)discard;float L=lum();
   vec3 c=vec3(.70,.90,.92)*L*(.85+1.5*k*k+.5*k2)*(.86+.34*up+.55*(k-.5));c=mix(blu(normalize(r)),c,exp(-D*(vk*.9+.02)));gl_FragColor=vec4(c,m);}`}));puff.frustumCulled=false;puff.renderOrder=3;
 // fish: a few small schools at the beaches where you can see them. Our own shapes and colors, no real kind copied. They swim off by themselves and get out of your way
 const NF=54,fg=new T.InstancedBufferGeometry(),SC=[0,1,2].map(()=>new T.Vector4()),FA=new T.InstancedBufferAttribute(new Float32Array(NF*4),4),FB=new T.InstancedBufferAttribute(new Float32Array(NF*4),4);{const V=[],I=[],n=9,k=6;
  for(let i=0;i<=n;i++){const s=i/n,h=.17*Math.pow(Math.sin(Math.PI*Math.pow(s,.72)),.8)*(1-.12*s)+.018*s+.004;for(let j=0;j<k;j++){const a=j/k*6.2832;V.push(.5-s*.86,Math.sin(a)*h,Math.cos(a)*h*.36);if(i<n){const p=i*k+j,q=i*k+(j+1)%k;I.push(p,q,p+k,q,q+k,p+k)}}}
  const fin=(...p)=>{const b=V.length/3;for(const q of p)V.push(q[0],q[1],0);for(let i=1;i<p.length-1;i++)I.push(b,b+i,b+i+1)};fin([-.33,0],[-.52,.155],[-.44,0],[-.52,-.155]);fin([.12,.14],[-.02,.25],[-.24,.17],[-.26,.06]);fin([-.02,-.13],[-.14,-.22],[-.25,-.13],[-.25,-.05]);
  fg.setAttribute('position',new T.Float32BufferAttribute(V,3));fg.setIndex(I);fg.setAttribute('fa',FA);fg.setAttribute('fb',FB);fg.instanceCount=0}
 U.sch={value:SC};U.me={value:new T.Vector3()};U.ft={value:0};
 const fish=new T.Mesh(fg,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:`attribute vec4 fa,fb;uniform vec4 sch[3];uniform vec3 me;uniform float t,ft,fy;varying vec3 l,wp,nn;varying vec2 kn;
  void main(){vec4 c=sch[int(fb.x+.5)];float ph=fb.y*6.28318,h=c.w+.22*sin(t*.55+ph)+.10*sin(t*1.7+ph*3.),sl=.42+.16*sin(ph*5.);vec3 f=vec3(cos(c.w),0.,sin(c.w)),g=vec3(-f.z,0.,f.x),p=c.xyz+f*(fa.x+ft*sl)+g*(fa.z+.12*sin(t*.8+ph))+vec3(0.,fa.y+.06*sin(t*1.1+ph*2.),0.);
   vec3 e=p-me;float q=smoothstep(1.8,.5,length(e));p+=normalize(e*vec3(1.,.35,1.)+vec3(.001))*q*1.1;p.y=clamp(p.y,fy+.35,-.75);p.z+=.14*sin(t*.9);
   vec3 v=position;v.y*=fb.w;l=v;float b=.5-v.x;v.z+=sin(t*(8.+3.*fb.y)-b*4.2+ph)*(.012+.085*b*b)*(1.+q);v*=fa.w;
   vec3 F_=vec3(cos(h),0.,sin(h)),G=vec3(-F_.z,0.,F_.x);wp=p+F_*v.x+vec3(0.,v.y,0.)+G*v.z;nn=normalize(vec3(0.,position.y*1.0,0.)+G*(position.z*7.+.0001));kn=vec2(fb.z,fb.y);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:`varying vec3 l,wp,nn;varying vec2 kn;uniform vec3 absb;uniform float lit;${LIT}${CAU}
  void main(){vec3 r=wp-cameraPosition;float D=length(r),L=lum(),k=kn.x,x=l.x,y=l.y;r/=D;vec3 a;
   if(k<.5){a=mix(vec3(.46,.52,.54),vec3(.07,.12,.15),smoothstep(-.02,.09,y));a=mix(a,vec3(.72,.66,.34),smoothstep(.02,.0,abs(y-.02))*.5);}
   else if(k<1.5){a=vec3(.80,.50,.03)*(.72+.28*smoothstep(-.45,.2,x));a=mix(a,vec3(.92,.88,.70),smoothstep(-.02,-.16,y)*.6);a=mix(a,vec3(.03),smoothstep(.05,.015,abs(x-.385+y*.18))*.85);}
   else if(k<2.5){a=mix(vec3(.74,.76,.72),vec3(.72,.62,.16),smoothstep(.02,.16,y));a=mix(a,vec3(.045,.05,.06),smoothstep(-.1,.35,sin(x*30.+1.)));}
   else if(k<3.5){a=mix(vec3(.05,.20,.58),vec3(.10,.42,.74),smoothstep(.1,-.1,y));a=mix(a,vec3(.80,.62,.08),smoothstep(-.30,-.38,x));}
   else{a=mix(vec3(.08,.36,.34),vec3(.12,.46,.24),smoothstep(-.2,.3,x));a=mix(a,vec3(.52,.24,.30),smoothstep(-.05,-.13,y));a*=.8+.3*step(.5,fract(x*17.+step(.5,fract(y*22.))*.5));}
   a=mix(a,vec3(.01),smoothstep(.022,.014,length(vec2(x-.41,y-.016))));vec3 n=normalize(nn);float up=n.y*.5+.5,gr=step(.5,fract(x*26.+.5*step(.5,fract(y*34.))));a*=.90+.10*gr;a*=mix(.62,1.,smoothstep(-.36,-.30,x)*smoothstep(.20,.13,abs(y)));a=pow(a,vec3(1.35));
   vec3 c=a*(sunc*.34*(.12+.78*up*up)*mix(vec3(1.),cau(wp.xz+.4*wp.y,t,1.5),lit*.8)+amb*(.22+.55*up))*exp(-absb*(D+max(-wp.y,0.))*.13)*1.7;
   if(k<.5)c+=sunc*.10*pow(max(1.-abs(n.y-.25),0.),12.);gl_FragColor=vec4(mix(blu(r),c,exp(-D*vk)),1.);}`}));fish.frustumCulled=false;fish.renderOrder=-3;grp0.push(fish);
 // three schools near you at the start of every dive: ahead of the camera, swimming across the picture
 let fl0=-9;const school=(cam,me)=>{const P=day.place,K=P.fish,tm=U.t.value;U.me.value.copy(me);if(tm-fl0>.5||tm<fl0){U.ft.value=0;const a=Math.atan2(me.z-cam.position.z,me.x-cam.position.x),sd=Math.floor(tm*7)%97;let n=0;if(K)for(let j=0;j<3;j++){const kd=K[j%K.length],h=i=>hs_(sd*3+j*41+i),side=h(1)<.5?-1:1,far=[1.1,2.4,.1][j]+h(2)*1.4,lat=-side*(1.2+h(3)*1.8),y=U.fy.value*[.52,.74,.80][j];
   SC[j].set(me.x+Math.cos(a)*far-Math.sin(a)*lat,y,me.z+Math.sin(a)*far+Math.cos(a)*lat,a+side*1.5708+(h(4)-.5)*.7);const m=[[24,.24,.86],[7,.34,1.5],[10,.27,1.55],[16,.17,1.2],[4,.58,1.1]][kd],sp=m[1]*4.6*Math.cbrt(m[0]/10);
   for(let i=0;i<m[0]&&n<NF;i++,n++){const z=m[1]*(.8+.4*h(i*5+9));FA.setXYZW(n,(h(i*5+5)-.5)*sp*2.2,(h(i*5+6)-.5)*sp*.8,(h(i*5+7)-.5)*sp*1.3,z);FB.setXYZW(n,j,h(i*5+8),kd,m[2])}}fg.instanceCount=n;FA.needsUpdate=FB.needsUpdate=true}else U.ft.value+=Math.max(0,tm-fl0);fl0=tm;fish.visible=fg.instanceCount>0&&U.vk.value<.21};
 const tick=(cam,on,me,land)=>{rungs.visible=U.kd.value>4.5;U.ts.value=U.t.value;const nu=U.nu.value=land&&day.place.reef?1:0;bed_.grp.visible=life.grp.visible=nu>0;if(nu){bed_.tick(cam,land,day.place.reef);if(me){U.fy.value=-bed_.depth(me.x,me.z);U.fd.value=Math.max(.9,cam.position.y-U.fy.value)}if(me)life.tick(cam,me,bed_,day.place.reef);fish.visible=false}else if(me)school(cam,me);const st=.20,b=Math.round(cam.position.x/st),g=W.g,H=W.H;let live=0;for(let i=0;i<N;i++){const id=b+i-(N>>1),h1=hs_(id),h2=hs_(id+.37),h3=hs_(id+.71),x=id*st+(h1-.5)*.5,A=(phase(x)-W.land)*g;let al=0;if(on&&A>0&&A<4.2){const dn=1-Math.exp(-A*(2.2+1.6*h3)),dp=(.18+.62*h2)*Math.min(H,2.8)*dn;ip[i*4]=x;ip[i*4+1]=-.12-dp+.20*A*h1+Math.sin(A*3+h3*6)*.08;ip[i*4+2]=W.zc+bend(x)+(1.75*W.cast+.15)*H*(1-W.fat)+W.fat*H*.6-W.c*A*(.10+.62*h2);ip[i*4+3]=.30+.62*Math.sqrt(A)*(.6+.6*h1);al=.62*Math.exp(-A*.62)*Math.min(1,A*7)*Math.min(1,H/1.2);live++}ia[i*2]=al;ia[i*2+1]=h3+A*.04*(h1-.5)}AP.needsUpdate=AA.needsUpdate=true;puff.visible=live>0};
 const bed_=makeSeabed(U,LIT,NO,SHAFT),life=makeFish(U,LIT,day);grp0.push(bed_.grp,life.grp);
 const front=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;${LIT}${NO}void main(){float L=lum();vec3 c=(shal*.55+deep*.6+vec3(0.,.03,.045))*L*1.8;float a=.03;float B=0.;for(int k=0;k<3;k++){float s=7.+float(k)*8.;vec2 g=(v+vec2(sin(t*2.+v.y*9.)*.006,-t*(.10+.05*float(k))))*rs*s,i=floor(g),f=fract(g)-.5;float r=h2(i+float(k)*17.);vec2 o=(vec2(h2(i+3.),h2(i+5.))-.5)*.7;float l=length(f-o),R=.025+.20*pow(h2(i+9.),4.);B=max(B,step(1.-.20*bub,r)*(smoothstep(R,R*.3,l)*.22+smoothstep(R*.45,0.,abs(l-R*.7))*.22));}
  float k=fb(v*rs*3.+vec2(t*.3,-t*1.6));float m=smoothstep(.40,.78,k)*over*.26*smoothstep(-.1,.7,v.y);c=mix(c,vec3(.72,.88,.90)*L*(.8+k),m);a=max(a,m);c=mix(c,vec3(.75,.92,.94)*L*1.7,B);a=max(a,B);gl_FragColor=vec4(c,a);}`}));
 back.frustumCulled=front.frustumCulled=false;back.renderOrder=2;/* behind everything and drawn last, so that only what you see of it is worked out */front.renderOrder=9;const grp=new T.Group(),rungs=laddersUnder(U,ladders(),CX,LIT);grp.add(back,roof,puff,front,rungs,...grp0);grp.visible=false;return{grp,U,tick,
 // how far you can see down there: the place, and what the weather and the swell have stirred up. rough: 0 glassy to 1
 see(rough,big){const p=day.place,[k0,m0]=p.see||[.12,.2],w=day.storm?1:day.rain?.42:day.snow?.35:0,cv=(day.over||0)*.10,st=p.pool?0:Math.min(1,Math.max(w,cv)+Math.max(0,rough-.55)*.5+(p.sand_?big*.12:0)),fine=p.pool||day.over>.3?0:Math.max(0,1-rough*2.2);
  const k=(p.murk?k0*(1-.42*fine):k0)+st*(p.murk?.62:.50);U.vk.value=k;U.clr.value=Math.exp(-k*3.2);const m=Math.min(1,m0+st*.95);U.mud.value=m;
  // stirred up sand: gray green and brown. The tropics turn milky before they turn brown
  M.setRGB(.215,.225,.135);sh_.copy(day.shallow).lerp(M,m*.88);M.setRGB(.070,.078,.050);dp_.copy(day.deep).lerp(M,m*.88)},
 floor(kd,k){const q=kd+' '+k;U.kd.value=kd;if(q===made)return;made=q;const o=rt;U.bedT.value=draw(r,1024,BED,{half:true,aniso:4,uniforms:{cl:U.cl,foamT:U.foamT,rfy:{value:k},kd:{value:kd}}});if(o)o.dispose();rt=U.bedT.value}}}
