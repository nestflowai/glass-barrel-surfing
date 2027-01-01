// Whitewater, thrown spray and the mist that blows off the top. Tens of thousands of puffs and drops, and none of them is stored:
// the graphics card works out where each one is from the wave's own position and the time, so they cost the processor nothing.
import * as T from 'three';
const quad=(n,seed)=>{let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647,g=new T.InstancedBufferGeometry(),a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=r();
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('r',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;return g};
const COMMON=`precision highp float;attribute vec4 r;uniform vec4 PO;uniform float t,xp,xm,xs,zc,H,Vp,g,c,pv,land,fat,throwK,plume,wall;uniform vec2 wind;uniform vec3 sfr;varying vec2 q,u;varying vec4 k;varying vec3 wp;varying vec2 vz;
 vec4 h4(vec4 p){p=fract(p*vec4(.1031,.1030,.0973,.1099)*vec4(91.7,83.3,97.1,79.9));p+=dot(p,p.wzxy+33.33);return fract((p.xxyz+p.yzzw)*p.zywx);}
 float wob(float x){return (.16*sin(x*.21)+.10*sin(x*.47+1.3))*(1.-wall);}
 float fold(float x){float q=x-xm;return q>200.?x:xm+sqrt(q*q+xs*xs);}
 float bend(float x){float d=fold(x)-xp;float s=PO.x>.5?max(0.,-d-30.):0.;return(d>0.?-.010*d*d/(1.+d/45.):.002*d*d/(1.-d/30.))-.24*s*s/(s+40.);}
 float crest(float a){return mix(mix(.30,1.,smoothstep(-6.5,-.25,a)),mix(.88,1.,smoothstep(-7.,-2.6,a)),wall);}
 void put(vec3 w,float size,float rot,vec2 st){size*=smoothstep(xm-2.5,xm+.5,w.x)*smoothstep(.16,.44,H);vec4 e=viewMatrix*vec4(w,1.);q=position.xy;vz=vec2(-e.z,size);float ca=cos(rot),sa=sin(rot);vec2 p=mat2(ca,sa,-sa,ca)*(position.xy*st);e.xy+=p*size;wp=w+(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*p.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*p.y)*size;gl_Position=projectionMatrix*e;}`;
const LIGHT=`uniform vec3 sun,sc,fogC,sky0,tint;uniform float fogK,fw;varying vec2 q,u;varying vec4 k;varying vec3 wp;
 /* under a gray sky white water is gray, not sky blue */ vec3 haze(vec3 c){float rv_=smoothstep(1.075,1.10,tint.r/tint.g)*step(.38,tint.b/tint.r);c=mix(c,mix(vec3(dot(c,vec3(.3,.55,.15))),c,.35)*vec3(1.,.875,.69),smoothstep(.04,.10,tint.r-tint.b*1.2)*(1.-rv_));/* the foam of a river full of silt is the color of milky tea */{float fm=max(fogC.r,max(fogC.g,fogC.b)),fs=(fm-min(fogC.r,min(fogC.g,fogC.b)))/max(fm,1e-4);c=mix(vec3(dot(c,vec3(.25,.55,.2))),c,mix(.12,1.,smoothstep(.11,.20,fs)));if(rv_>0.)c=mix(c,mix(vec3(dot(c,vec3(.3,.55,.15))),c,.35)*mix(vec3(1.,.93,.825),vec3(1.,.875,.69),smoothstep(.11,.20,fs)),rv_);}return mix(c,fogC,1.-exp(-length(cameraPosition-wp)*fogK));}`;
export function makeFoam(tx,day,n={}){
 const U={PO:{value:new T.Vector4()},wall:{value:0},lamp:{value:0},t:{value:0},xp:{value:0},xm:{value:-4e3},xs:{value:1},zc:{value:0},H:{value:4},Vp:{value:8.4},g:{value:.6},c:{value:8.8},pv:{value:8},land:{value:1.6},fat:{value:0},throwK:{value:1},plume:{value:.7},rough:{value:.5},cl:{value:tx.cloud},mass:{value:tx.mass},heap:{value:tx.heap},foamT:{value:tx.foam},wind:{value:new T.Vector2(0,-3)},
  sun:{value:day.sun},sc:{value:day.sunColor},fogC:{value:day.fog},sky0:{value:day.amb},tint:{value:day.shallow},fogK:{value:day.fogK},puff:{value:tx.puff},mist:{value:tx.mist},burst:{value:tx.burst},sfr:{value:new T.Vector3(0,-99,0)},fw:{value:1},bf:{value:new T.Vector3(1,0,0)},bu:{value:new T.Vector3(0,1,0)},bs:{value:new T.Vector3(.245,1.98,0)},tn:{value:0},tin:{value:0}};
 const grp=new T.Group(),mk=(g,vs,fs,o,ord)=>{const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,vertexShader:COMMON+vs,fragmentShader:LIGHT+fs,...o}));m.frustumCulled=false;m.renderOrder=ord;grp.add(m);return m};
 // ---- the pile. Whitewater is one mass of water, so it is drawn as one: every billow, clump and lump only says how near its surface is.
 // The nearest wins, the result is smoothed into a single skin, and that skin is lit once, with its own hollows and its own shadow.
 const ps=new T.Scene(),CLEAR=`uniform vec3 sfr;uniform float xm;float clearing(){if(wp.x<xm-.5)return 0.;vec3 sv=wp-sfr;sv.y=(sv.y-.75)*.72;return smoothstep(.55,1.25,length(sv))*smoothstep(2.6,7.5,vz.x)*smoothstep(xm-.5,xm+2.5,wp.x);}`;
 const pile=(g,vs,fs,side)=>{const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,defines:{PILE:1},vertexShader:vs,fragmentShader:'precision highp float;varying vec2 q,u;varying vec4 k;varying vec3 wp;varying vec2 vz;'+CLEAR+fs,side:side||T.FrontSide,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquationAlpha:T.AddEquation,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor}));m.frustumCulled=false;ps.add(m)};
 const SPR=w=>`uniform sampler2D puff;void main(){vec4 p=texture2D(puff,u);float r2=dot(q,q);if(r2>1.)discard;float er=mix(1.05,.10,smoothstep(0.,.8,k.x)),a=smoothstep(er,er+.40,p.a)*clearing();if(a<.02)discard;float z=vz.x+vz.y*(.35-1.05*smoothstep(.05,.95,p.a)*sqrt(sqrt(1.-r2))*mix(.55,1.2,p.b)*smoothstep(0.,.8,a));gl_FragColor=vec4(8./max(z,.3),a,0.,a*${w.toFixed(2)});}`;
 // ---- the white explosion: thrown up where the lip lands, then a rolling pile
 const bg=quad(n.billow||3200,11),BV=`varying float nf;uniform sampler2D cl;void main(){float s=sqrt(H/3.8),P=mix(.95,2.1,r.x)*mix(.6,1.,s),T0=t/P+r.y,cy=floor(T0),tau=fract(T0)*P;vec4 h=h4(vec4(r.zw*17.,cy*.137,r.y*7.)),j=h4(h*13.7+r);
  float ab=h.x<.5?h.y*1.7:pow(h.y,1.25)*9.5;float E=exp(-ab*.62)*(1.-fat);ab+=mix(land,.35,fat)-.02;
  float x0=xp-pv*tau-ab*Vp*g,x=x0+(wob(x0-xm))*Vp*g,B=bend(x);
  float out_=mix(1.50*throwK+.16*(ab-land),mix(.25,1.7,clamp(ab/mix(1.9,3.6,fat*(1.-wall)),0.,1.)),fat)+(j.x-.5)*mix(.75,.5,fat)+.22*(1.-smoothstep(land,land+.8,ab))*(1.-fat);
  float top=mix(.10+.40*j.y*j.y,.26+.80*j.y*j.y,E)*mix(1.,.62,fat)*mix(1.,.22+1.05*smoothstep(.0,1.25,ab-land),wall);
  float vy=sqrt(2.*8.4*H*top),y=(.03+.25*j.z*(1.-E))*H+mix(0.,.55*H*(1.-clamp(ab/mix(1.9,3.6,fat*(1.-wall)),0.,1.)),fat)+vy*tau-4.2*tau*tau;
  float z=zc-c*tau+B+out_*H+(c*mix(.62,1.05,j.w)+wind.y*.10*tau)*tau+(h.z-.5)*tau*1.6;
  float edge=step(r.w,.34)*(1.-fat),ek=1.;
  #ifdef PILE
  if(edge>.5){gl_Position=vec4(2.,2.,2.,1.);return;}
  #else
  if(edge<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
  #endif
  if(edge>.5){ // torn water along the falling lip, so its edge is thick and never a clean line
   tau*=.26;P*=.26;float eb=mix(.10,land*.92,h.y);ek=smoothstep(.12,.75,eb);{float lk=textureLod(cl,vec2((xp-pv*tau-eb*Vp*g)*.13,(t-tau)*.55+eb*.3),0.).a*.6+textureLod(cl,vec2((xp-pv*tau-eb*Vp*g)*.42,(t-tau)*1.6),0.).a*.4;ek*=mix(.10,1.15,smoothstep(.40+.13*wall,.62+.13*wall,lk))*mix(1.,.30,wall);}x0=xp-pv*tau-eb*Vp*g;x=x0+wob(x0-xm)*Vp*g;B=bend(x);float sg=sqrt(9.81*H);
   y=(1.+.16*eb-.5*eb*eb)*H+((.16-eb)*sg+(j.y-.25)*1.1)*tau-4.9*tau*tau;z=zc-c*tau+B+throwK*eb*H+(c+throwK*sg*(.92+.14*j.z))*tau+(h.z-.35)*.10*H*min(eb,1.);}
  float xj=x+(h.w-.5)*tau*2.2*(1.-edge);float f=tau/P,gone=smoothstep(-.10*H,.02*H,y)*mix(smoothstep(.02,.62,(xp-xj)/(Vp*g)-land*.72+fat*.48),1.,edge);
  gone*=mix(1.,smoothstep(1.05,1.40,(z-zc-B+c*tau*0.)/(H*throwK)),(1.-edge)*(1.-fat)*smoothstep(land+4.5,land+2.5,ab)); // none of it hangs in the open mouth of the barrel
  float sz=mix(.040+.125*h.w*h.w*h.w,.003+ek*(.006+.040*pow(h.w,4.)),edge)*mix(1.,.62,fat*(1.-edge))*H*(.75+1.0*f*(1.-edge*1.4))*gone*smoothstep(.9,mix(4.2,3.2,fat),distance(cameraPosition,vec3(x,y,z)));
  #ifdef HALO
  sz*=mix(2.1,1.5,edge);
  #endif
  float K=floor(h.z*4.);u=(position.xy*.5+.5)*.5+vec2(mod(K,2.),floor(K*.5))*.5;
  k=vec4(smoothstep(0.,.10,f)*(1.-smoothstep(mix(.55,.1,edge),1.,f))*mix(mix(.02,1.,smoothstep(.22,1.35,(xp-xj)/(Vp*g)-land*.72+fat*.62)),1.,edge),mix(clamp(y/H,0.,1.4),1.3,edge),mix((j.x-.3)*1.4,1.,edge),f);
  put(vec3(x+(h.w-.5)*tau*2.2,max(y,-.05*H),z),sz,mix((h.x-.5)*2.4+tau*(j.y-.5),(h.x-.5)*.5,edge),vec2(1.-.62*edge,1.+edge*(.9+2.6*h.y*h.y)*ek));{vec4 e=viewMatrix*vec4(x+(h.w-.5)*tau*2.2,max(y,-.05*H),z,1.);e.z=min(e.z+sz*mix(.40,1.0,fat)*(1.-edge),-.3);e=projectionMatrix*e;gl_Position.z=e.z/e.w*gl_Position.w;} // a billow bulges toward you, so the face behind it cannot slice it off in a straight line
  nf=smoothstep(3.6,7.5,distance(cameraPosition,vec3(x,y,z)));if(nf<.02)sz=0.;if(sz<mix(.01,.003,edge))gl_Position=vec4(2.,2.,2.,1.);}`;
 const BF=`uniform sampler2D puff,cl,mass;uniform float t;uniform vec3 sfr;varying float nf;void main(){vec4 p=texture2D(puff,u);float er=mix(1.05,.12,smoothstep(.0,.75,k.x))+.30*(1.-nf),a=smoothstep(er,er+mix(.34,.60,smoothstep(.2,.9,k.y)),p.a-.16*smoothstep(.30,.0,k.y)*(1.-p.b));{vec3 sv=wp-sfr;sv.y=(sv.y-.75)*.72;a*=smoothstep(.45,1.05,length(sv));}
  #ifdef HALO
  a=smoothstep(er-.10,er+.62,p.a)*.30*nf*smoothstep(.45,1.05,length((wp-sfr-vec3(0.,.75,0.))*vec3(1.,.72,1.)));if(a<.01)discard;
  #else
  a*=smoothstep(.0,.35,nf);
  if(k.y>1.29){float ds=length(cameraPosition-wp),gl=log2(max(ds,3.)/9.),gs=.55*exp2(-floor(gl));float gr=textureLod(mass,(wp.xy+wp.z*.6+k.z*7.)*gs,log2(ds*1.25)+log2(gs)).a;a=smoothstep(er+.05,er+.42,p.a+(gr-.5)*2.1-.10)*smoothstep(.0,.35,nf);} // torn water, not pellets
  if(a<.05)discard;
  #endif

  vec3 V=normalize(cameraPosition-wp),R=normalize(cross(vec3(0.,1.,0.),V)),Up=cross(V,R);vec2 nn=(p.rg*2.-1.)*.17+q*.62;vec3 n=normalize(R*nn.x+Up*nn.y+V*.62+vec3(0.,.22,0.));
  float d=clamp(dot(n,sun)*.62+.38,0.,1.),bk=pow(max(dot(-V,sun),0.),3.)*(1.-p.b);
  float bw=textureLod(cl,vec2(wp.x*.075+wp.z*.060,wp.y*.11-t*.13),2.).r*.80+textureLod(cl,vec2(wp.x*.21+wp.z*.16,wp.y*.27-t*.28),2.).g*.24;float occ=mix(.80,1.06,p.b)*mix(.56,1.08,smoothstep(-.02,.70,k.y+.34*nn.y))*mix(mix(.72,1.14,smoothstep(.38,.66,bw)),1.12,step(1.29,k.y))*mix(.80,1.05,clamp(k.z*.7+.5,0.,1.));
  vec3 am=vec3(dot(sky0,vec3(.3,.5,.2)))*.55+sky0*.55,s1=mix(sc,vec3(dot(sc,vec3(.3,.5,.2))),.6*step(1.29,k.y));vec3 c=mix(vec3(.90,.965,1.02),vec3(.84,.98,1.),step(1.29,k.y))*(s1*(.045+.155*d+.24*bk)+am*(.98+.62*n.y)*vec3(.95,1.,1.06));float o2=smoothstep(.22,1.05,clamp(occ,0.,1.15));c=c*mix(vec3(.72,.82,.90),vec3(1.20,1.20,1.20),o2)*mix(.80,1.10,smoothstep(.25,.95,d))+tint*vec3(.55,.85,1.)*(am*.42+sc*.035)*(1.-o2);c*=mix(1.,.90,smoothstep(.9,1.25,max(c.r,c.g)));if(k.y>1.29){c=mix(c*vec3(.84,1.03,1.05),c*.55+tint*(am*.9+s1*.05),.35*p.b);}
  gl_FragColor=vec4(haze(c*fw),a);}`;
 pile(bg,COMMON+BV,SPR(.55));
 mk(bg,BV,BF,{alphaToCoverage:true},3).name='bil'; // the solid heart of each billow
 mk(bg,BV,BF,{defines:{HALO:1},transparent:true,depthWrite:false},4).name='bil'; // and its soft edge, so whitewater ends in mist and not in grit
 const VF=`   uniform sampler2D heap;float L0(){return mix(land-.12,.18,fat);}
   vec3 P(float ab,float v){float s=max(ab-L0(),0.),x0=xp-ab*Vp*g,x=x0+wob(x0-xm)*Vp*g,ks=3.8/H,grow=1.-exp(-s*2.6),rnd=sqrt(clamp(s/.55,0.,1.)*(2.-clamp(s/.55,0.,1.))),burst=mix(exp(-s*.70),smoothstep(.0,.95,s)*exp(-max(s-1.6,0.)*.30)*.92,wall),col=smoothstep(.9,3.2,s),q=clamp(s/mix(1.9,3.6,fat*(1.-wall)),0.,1.);
    vec2 A=mix(vec2(1.5*throwK+.06+.40*rnd+mix(.17,.30,wall)*min(s,3.),-.15),vec2(mix(.05,1.95,pow(q,.85)),mix(.97,-.15,q)),fat),K=mix(vec2(mix(1.5*throwK-.10-.22*rnd,-.30,col),-.06+.55*col),vec2(mix(-.04,-.40,rnd),mix(1.0,.72,smoothstep(1.,6.,s))),fat);
    float nn=.42+.20*sin(x*.83*ks+t*.9)+.14*sin(x*1.9*ks-t*1.3+1.),bu=mix(rnd*(.40+.85*burst*(.45+1.25*nn)*smoothstep(-.1,.8,s))*mix(1.,.72,smoothstep(3.,10.,s)),.04+.40*rnd,fat);bu*=mix(1.,.72,col*(1.-fat));
    vec2 d=A-K,no=vec2(-d.y,d.x)/length(d);float an=3.14159*v,sn=sin(an);vec2 c=(A+K)*.5+cos(an)*d*.5+pow(max(sn,0.),.82)*no*bu;return vec3(x,c.y*H,zc+bend(x)+c.x*H);}
   float burstv(float s){return mix(exp(-s*.55),.35,fat);}
   float D(vec3 a,out float h){float ks=3.8/H;vec2 m=vec2(a.x-(a.z-zc)*.30,a.y*1.05-(a.z-zc)*.40);float hq=textureLod(heap,(m+vec2(0.,t*2.3))*.052*ks,3.).b,hb=textureLod(mass,(m+vec2(0.,t*2.3))*.058*ks,3.6).b,hm=textureLod(mass,(m+vec2(3.1,t*3.4))*.131*ks,3.6).b;h=hq;return (hq-.42)*1.25+(hb-.44)*.34+(hm-.44)*.26;}
`;
 // ---- the body of the whitewater: one solid rolling heap with lumps on it, so foam reads as a mass of water and not as a pile of balls
 {const nx=n.massX||200,nv=n.massV||40,SH=n.shells||1,g=new T.InstancedBufferGeometry(),p=[],ix=[];for(let i=0;i<=nx;i++)for(let j=0;j<=nv;j++)p.push(i/nx,j/nv,0);for(let i=0;i<nx;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,b,b+1,a+1)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
  g.setAttribute('sh',new T.InstancedBufferAttribute(new Float32Array(Array.from({length:SH},(_,i)=>i/Math.max(1,SH-1))),1));g.instanceCount=SH; // thin skins stacked outward, each more torn than the last: that is what frays the edges
  pile(g,COMMON.replace('attribute vec4 r;','attribute float sh;')+`uniform sampler2D mass;varying vec3 vn,vt;varying vec4 e;
${VF}   void main(){float s=pow(position.x,1.7)*11.,ab=L0()+s,v=clamp(position.y,.01,.99),ks=3.8/H;vec3 a=P(ab,v),b=P(ab+.05,v),c=P(ab,v+.015);vec3 Tx=normalize(a-b),N=normalize(cross(Tx,c-a));
    float bn=bend(a.x),tp=smoothstep(0.,.12,v)*smoothstep(1.,.88,v)*smoothstep(0.,1.1,s)*H*mix(1.,.62,fat);float h,h1;a+=N*D(a,h)*tp;b+=N*D(b,h1)*tp;c+=N*D(c,h1)*tp;a-=N*.045*tp;a.y=max(a.y,-.20*H);
    vn=normalize(mix(N,normalize(cross(a-b,c-a)),.85));a+=(vn+vec3(0.,.35,0.))*sh*(.05+.09*burstv(s))*H*smoothstep(0.,.5,s)*mix(.66,1.,smoothstep(8.,28.,distance(cameraPosition,a)));vt=Tx;e=vec4(bn,sh,s,h);wp=a;k=vec4(v,0.,0.,0.);q=u=vec2(0.);vec4 e_=viewMatrix*vec4(a,1.);vz=vec2(-e_.z,0.);gl_Position=projectionMatrix*e_;}`,`varying vec4 e;uniform sampler2D mass;uniform float fat;void main(){float te=textureLod(mass,(wp.xy+wp.z*.6)*.21,2.5).b,a=smoothstep(0.,.5,e.z*.85+(te-.5)*1.2-.12)*smoothstep(11.,8.,e.z)*smoothstep(.08,mix(.42,.8,fat),e.z)*smoothstep(.015,.11,k.x)*smoothstep(1.,.88,k.x+(te-.5)*.1);a*=1.-(1.-fat)*smoothstep(.34,.52,k.x+(te-.5)*.2)*(1.-smoothstep(2.0,4.2,e.z));a*=clearing();if(a<.03)discard;gl_FragColor=vec4(8./(vz.x+(1.-a)*.3),a,0.,a*2.2);}`,T.BackSide);
  // tufts: torn clumps riding on that body. They break its outline up, big ones and small ones, and each fades before it is replaced
  const tg=quad(n.tufts||5200,53);pile(tg,COMMON+`uniform sampler2D mass;varying vec3 vn;varying vec4 e;${VF}
   void main(){float P0=mix(.9,2.1,r.x)*mix(.7,1.,sqrt(H/3.8)),T0=t/P0+r.y,cy=floor(T0),tau=fract(T0)*P0,f=tau/P0;vec4 h=h4(vec4(r.zw*13.,cy*.151,r.y*4.)),j=h4(h*8.3+r);
    float s=pow(h.x,1.35)*9.5+pv*tau/(Vp*g)-.05,v=clamp(mix(.02,.94,h.y)-tau*.10,.02,.94);vec3 a=P(L0()+s,v),b=P(L0()+s+.06,v),c=P(L0()+s,v+.03),N=normalize(cross(a-b,c-a));float hh,tp=smoothstep(0.,.12,v)*smoothstep(1.,.88,v)*smoothstep(0.,1.1,s)*H*mix(1.,.62,fat);
    float sz=mix(.035,.24,h.z*h.z*h.z)*H*smoothstep(0.,.18,f)*(1.-.55*f)*smoothstep(-.05,.35,s)*mix(1.,.75,fat);a+=N*(D(a,hh)*tp+sz*.30+tau*.35*burstv(s));a.x+=(j.z-.5)*tau;a.y+=(.9*j.x*tau-1.2*tau*tau)*burstv(s);a.y=max(a.y,sz*.15);
    float K=floor(h.w*4.);u=(position.xy*.5+.5)*.5+vec2(mod(K,2.),floor(K*.5))*.5;vn=N;e=vec4(sz,f,s,hh);k=vec4(smoothstep(0.,.12,f)*(1.-smoothstep(.55,1.,f))*(1.-(1.-fat)*smoothstep(.34,.50,v)*(1.-smoothstep(2.0,4.2,s))),j.xyz);
    
    #ifdef HALO
    sz*=1.75;
    #endif
    put(a,sz,(j.w-.5)*5.,vec2(1.));{vec4 q_=viewMatrix*vec4(a,1.);q_.z=min(q_.z+sz*.75,-.3);q_=projectionMatrix*q_;gl_Position.z=q_.z/q_.w*gl_Position.w;}if(sz<.01)gl_Position=vec4(2.,2.,2.,1.);}`,SPR(.62));}
 const BUF=`uniform sampler2D burst;uniform vec3 sfr;void main(){vec2 p=q*.5+.5;float v=texture2D(burst,u).r,v2=textureLod(burst,u+vec2(.006,.016),1.5).r,v3=textureLod(burst,u+vec2(.010,.034),3.).r;v=pow(v,1.5);float win=smoothstep(0.,.50,p.y+.10*sin(p.x*11.+k.w*20.))*smoothstep(0.,.22,min(p.x,1.-p.x)),er=.05+.85*k.y*k.y+(1.-win)*.95,a=smoothstep(er-.04,er+.50,v)*k.x;vec3 sv=wp-sfr;sv.y=(sv.y-.75)*.72;a*=smoothstep(.45,1.05,length(sv));if(a<.012)discard;
   vec3 V=normalize(cameraPosition-wp);float mu=max(dot(-V,sun),0.),bk=pow(mu,3.);vec3 am=vec3(dot(sky0,vec3(.3,.5,.2)))*.25+sky0*.86,s1=mix(sc,vec3(dot(sc,vec3(.3,.5,.2))),.42);float rl=clamp((pow(v,.667)-v2)*.9+(v-v3)*.55,-.5,.5);float sh=mix(.70,1.06,smoothstep(.10,.95,v))*k.z*(1.+.62*rl-.16*smoothstep(.45,.95,v3));
   vec3 c=vec3(.92,.97,1.02)*(s1*(.13+.10*p.y+.22*bk)+am*1.02)*mix(vec3(.72,.86,.95),vec3(1.),smoothstep(.2,.9,v)*smoothstep(.55,1.,k.z))*sh;c*=mix(1.,.90,smoothstep(.9,1.25,max(c.r,c.g)));gl_FragColor=vec4(haze(c*fw),a*.95);}`;
 // ---- bursts: water torn upward out of the pile. Their shapes are photographs of real splashes, worn away grain by grain as each one falls apart
 mk(quad(n.bursts||900,97),`uniform vec3 sun;uniform sampler2D mass;${VF}
   void main(){float tl=step(.60,fract(r.w*7.3+r.x*3.1))*(1.-fat)*(1.-wall),P0=mix(mix(.45,1.05,r.x),mix(1.25,2.0,r.x),tl)*mix(.7,1.,sqrt(H/3.8)),T0=t/P0+r.y,cy=floor(T0),tau=fract(T0)*P0,f=tau/P0;vec4 h=h4(vec4(r.zw*31.,cy*.141,r.y*8.)),j=h4(h*6.1+r);
    float s=pow(h.x,1.5)*mix(9.5,4.5,tl)+pv*tau/(Vp*g)*.6-.05,v=mix(mix(.05,.56,h.y),mix(.04,.92,h.y),fat);tl*=exp(-s*.16);v=mix(v,mix(.22,.52,h.y),tl);vec3 a=P(L0()+s,v),b=P(L0()+s+.06,v),c=P(L0()+s,v+.03),N=normalize(cross(a-b,c-a));float hh,tp=smoothstep(0.,.12,v)*smoothstep(1.,.88,v)*smoothstep(0.,1.1,s)*H*mix(1.,.62,fat);
    float sz=mix(.07,.235,h.z*h.z)*H*mix(1.,.62,fat)*(.55+.60*smoothstep(0.,.5,f))*smoothstep(-.05,.35,s)*mix(1.,.55,smoothstep(2.,8.,s))*mix(1.,mix(1.25,2.0,h.w)*(.60+.75*f),tl);a+=N*D(a,hh)*tp;a+=N*(tau*1.2*burstv(s)*j.y);a.x+=(j.z-.5)*tau*1.5;a.y+=mix(((.7+1.7*j.x)*tau-3.4*tau*tau)*burstv(s),(mix(4.6,10.2,j.x*j.x)*tau-4.7*tau*tau)*sqrt(H/3.8),tl);float hi_=smoothstep(mix(.98,1.6,tl),mix(1.32,2.9,tl),a.y/H);
    vec3 up=normalize(vec3(0.,1.,0.)+N*.55+vec3((j.w-.5)*.7,0.,0.));vec2 vu=(viewMatrix*vec4(up,0.)).xy;a+=up*sz*.42;float K=floor(h.w*8.);if(tl>.3)K=j.w<.25?1.:4.+floor(fract(h.w*8.)*2.999);u=(position.xy*vec2(j.z<.5?-1.:1.,1.)*.5+.5)*vec2(.25,.5)+vec2(mod(K,4.)*.25,floor(K*.25)*.5);
    {vec3 vd=normalize(cameraPosition-a);float rim=smoothstep(.75,.12,abs(dot(N,vd))),lit=smoothstep(-.45,.9,dot(normalize(N+vec3(0.,.35,0.)),sun)),pt=textureLod(mass,vec2(a.x+(a.z-zc)*.6,a.y*1.3+t*2.1)*.10*3.8/H,3.).b;k=vec4(smoothstep(0.,.08,f)*mix(mix(mix(.02,.16,lit),mix(.30,.75,h.y),wall),1.,rim)*(1.-.75*hi_)*mix(1.,.95,wall),mix(f,1.,hi_*.45),mix(.60,1.08,lit)*mix(.66,1.08,smoothstep(.22,.62,hh))*mix(.88,1.05,smoothstep(.45,.80,pt))*mix(.84,1.05,smoothstep(0.,.9,a.y/H)),h.y);}put(a,sz,atan(vu.y,vu.x)-1.5708,vec2(1.));{vec4 q_=viewMatrix*vec4(a,1.);q_.z=min(q_.z+sz*.8,-.3);q_=projectionMatrix*q_;gl_Position.z=q_.z/q_.w*gl_Position.w;}if(sz<.02||distance(a,cameraPosition)<5.5)gl_Position=vec4(2.,2.,2.,1.);}`,
  BUF,{transparent:true,depthWrite:false},6.5).name='bursts';
 // ---- the drops: a sheet that nobody stores hangs from the falling lip, thinning out on the way down, and a fine grain that falls through it says where the drops are
 {const nx=110,nv=8,g=new T.BufferGeometry(),p=[],ix=[];for(let i=0;i<=nx;i++)for(let j=0;j<=nv;j++)p.push(i/nx,j/nv,0);for(let i=0;i<nx;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,b,b+1,a+1)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:COMMON+`uniform sampler2D cl;
   void main(){float v=position.y,ab=mix(.12,land*1.02,position.x),x0=xp-ab*Vp*g,x=x0+wob(x0-xm)*Vp*g,n0=textureLod(cl,vec2(x0*.10,ab*.2),2.5).a,yl=(1.+.16*ab-.5*ab*ab)*H,y=yl-v*min(yl,H*(.30+.55*n0)*smoothstep(.1,.9,ab)),on=(1.-fat)*smoothstep(.12,.5,ab)*smoothstep(xm-.5,xm+2.5,x);
    wp=vec3(x,y,zc+bend(x)+(throwK*ab-.05*v)*H);q=vec2(0.);k=vec4(x0,v,ab,0.);u=vec2(on,y/H);vec4 e=viewMatrix*vec4(wp,1.);vz=vec2(-e.z,0.);gl_Position=projectionMatrix*e;if(wall>.5||fat>.98)gl_Position=vec4(2.,2.,2.,1.);}`,
   fragmentShader:LIGHT+`uniform sampler2D cl;uniform float t,H;uniform vec3 sfr;varying vec2 vz;
   float h_(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
   float g1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1.,0.)),f.x),mix(h_(i+vec2(0.,1.)),h_(i+vec2(1.,1.)),f.x),f.y);}
   void main(){float on=u.x;if(on<.01)discard;float ds=length(cameraPosition-wp),v=k.y,far=smoothstep(5.,26.,ds);vec3 sv=wp-sfr;sv.y=(sv.y-.75)*.72;on*=smoothstep(.6,1.5,length(sv))*smoothstep(1.2,3.5,ds);
    vec2 gp=vec2(k.x*24.+wp.y*2.,(wp.y+t*2.6)*9.),fw2=max(abs(dFdx(gp)),abs(dFdy(gp)));float fx=max(fw2.x,fw2.y),gr=mix(g1(gp),.5,smoothstep(.5,1.1,fx))*.5+mix(g1(gp*vec2(2.3,2.1)+5.),.5,smoothstep(.22,.5,fx))*.5,fg=texture2D(cl,vec2(k.x*.21,k.z*.25+t*.05),2.5).a;
    float dn=pow(1.-v,1.6)*mix(.30,.60,smoothstep(.35,.65,fg)),sw=mix(.12,.40,far),al=smoothstep(1.-dn-sw,1.-dn+sw,gr)*mix(.85,.42,far)*smoothstep(1.,.6,v);al=max(al,dn*dn*.45)*on;if(al<.012)discard;
    vec3 V=normalize(cameraPosition-wp);float bk=pow(max(dot(-V,sun),0.),3.);vec3 am=vec3(dot(sky0,vec3(.3,.5,.2)))*.35+sky0*.76,s1=mix(sc,vec3(dot(sc,vec3(.3,.5,.2))),.4);
    gl_FragColor=vec4(haze(vec3(.93,.975,1.02)*(s1*(.11+.10*v+.24*bk)+am)*mix(.80,1.08,smoothstep(.28,.70,gr))*mix(.84,1.04,clamp(u.y*1.4,0.,1.))*fw),al*.94);}`}));m.frustumCulled=false;m.renderOrder=6.6;m.name='lipdrops';grp.add(m)}
 // ---- the falling edge of the lip: the same photographed shapes, pointing the way the water is thrown, so the edge ends in fingers and beads
 mk(quad(n.lipb||420,131),`uniform vec3 sun;uniform sampler2D cl;void main(){float s=sqrt(H/3.8),P=mix(.16,.40,r.x)*s,T0=t/P+r.y,cy=floor(T0),tau=fract(T0)*P,f=tau/P;vec4 h=h4(vec4(r.zw*37.,cy*.129,r.y*9.)),j=h4(h*5.3+r);
   float eb=mix(.03,land*.97,pow(h.x,.8)),ek=smoothstep(.02,.55,eb),x0=xp-pv*tau-eb*Vp*g,x=x0+wob(x0-xm)*Vp*g,B=bend(x),sg=sqrt(9.81*H);float lk=textureLod(cl,vec2(x0*.13,(t-tau)*.55+eb*.3),0.).a*.6+textureLod(cl,vec2(x0*.42,(t-tau)*1.6),0.).a*.4;ek*=mix(.12,1.45,smoothstep(.42,.62,lk));
   vec3 a=vec3(x,(1.+.16*eb-.5*eb*eb)*H+((.16-eb)*sg+(j.y-.3)*.8)*tau-4.9*tau*tau,zc-c*tau+B+throwK*eb*H+(c+throwK*sg*(.95+.12*j.z))*tau);
   vec3 dv=normalize(vec3((j.x-.5)*2.2,(.16-eb)*sg-9.81*tau+(j.w-.4)*3.,throwK*sg*.9));float sz=mix(.030,.105,h.y*h.y)*H*ek*(.7+.5*f)*(1.-fat)*mix(1.,.36,wall);vec2 vu=(viewMatrix*vec4(dv,0.)).xy;float fl=length(vu);a+=dv*sz*.30;
   float K=floor(h.w*8.);u=(position.xy*vec2(j.z<.5?-1.:1.,1.)*.5+.5)*vec2(.25,.5)+vec2(mod(K,4.)*.25,floor(K*.25)*.5);vec3 vd=normalize(cameraPosition-a);
   k=vec4(smoothstep(0.,.15,f),mix(.10,1.,f),mix(.70,1.04,smoothstep(-.6,.8,dot(vd,-sun)*-1.))*.98,h.x);put(a,sz,atan(vu.y,vu.x)-1.5708,vec2(1.,mix(.55,1.15,fl)));{vec4 q_=viewMatrix*vec4(a,1.);q_.z=min(q_.z+sz*.6,-.3);q_=projectionMatrix*q_;gl_Position.z=q_.z/q_.w*gl_Position.w;}if(sz<.015||distance(a,cameraPosition)<5.)gl_Position=vec4(2.,2.,2.,1.);}`,BUF,{transparent:true,depthWrite:false},6.6).name='lipb';
 // ---- the skirt: a planing board pushes water aside. It leaves both rails from where the board meets the wave back to the tail, low and torn, and falls behind
 {const kg=quad(n.skirt||1500,71);for(const soft of [1]){const sm=new T.Mesh(kg,new T.ShaderMaterial({uniforms:U,...(soft?{defines:{HALO:1}}:{}),transparent:true,depthWrite:false,vertexShader:COMMON+`uniform vec3 bf,bu,bs;uniform float tn;void main(){float v=bs.z,on=smoothstep(1.5,6.,v),P0=mix(.16,.52,r.x),T0=t/P0+r.y,cy=floor(T0),tau=fract(T0)*P0,f=tau/P0;vec4 h=h4(vec4(r.zw*29.,cy*.163,r.y*6.)),j=h4(h*7.7+r);
   float sd=h.x<.5-.44*tn?-1.:1.,tail=step(.72,h.y),L=bs.y,al=mix(mix(mix(.30,.10,smoothstep(4.,11.,v)),-.44,pow(h.z,.75)),-.47,tail)*L,w=bs.x*sqrt(max(1.-pow(abs(al)/(L*.5),2.4),.12))*mix(1.,h.w,tail);vec3 lt=normalize(cross(bf,bu));
   float gst=.35+1.1*textureLod(foamT,vec2((t-tau)*.9+sd*.23,al*.35),2.).b;vec3 p=sfr+bf*(al-v*tau*mix(.72,.90,tail))+lt*sd*(w-.02+(.25+1.5*h.w*gst)*tau*mix(1.,.45,tail)*on)+bu*(-.035+((.25+1.35*j.x*j.x*gst)*tau*on)-4.6*tau*tau*mix(1.,.8,j.y));
   float sz=mix(.007,.046,j.z*j.z*j.z)*(.7+1.6*f)*mix(1.,1.5,tail)*on;
   #ifdef HALO
   sz*=1.9;
   #endif
   float K=floor(j.w*4.);u=(position.xy*.5+.5)*.5+vec2(mod(K,2.),floor(K*.5))*.5;k=vec4(smoothstep(0.,.10,f)*(1.-smoothstep(.45,1.,f)),j.xy,f);put(p,sz,h.w*6.,vec2(1.));{vec4 q_=viewMatrix*vec4(p,1.);q_.z+=sz*.6;q_=projectionMatrix*q_;gl_Position.z=q_.z/q_.w*gl_Position.w;}if(sz<.004||sfr.y<-50.)gl_Position=vec4(2.,2.,2.,1.);}`.replace('void main(){','uniform sampler2D foamT;void main(){'),
  fragmentShader:LIGHT+`uniform sampler2D puff,mass;void main(){vec4 p=texture2D(puff,u);float ds=length(cameraPosition-wp),gs=.9*exp2(-floor(log2(max(ds,2.)/5.)));float gr=textureLod(mass,(wp.xy+wp.z*.7+k.yz*7.)*gs,log2(ds*1.25)+log2(gs)).a,er=mix(1.05,.22,k.x),a=smoothstep(er,er+.40,p.a+(gr-.5)*2.2-.16);
   #ifdef HALO
   a=smoothstep(er-.2,er+.8,p.a)*.13;
   #endif
   a*=smoothstep(.8,2.2,ds);if(a<.01)discard;vec3 V=normalize(cameraPosition-wp);float bk=pow(max(dot(-V,sun),0.),3.),d=clamp(q.y*.25+sun.y*.5+.45,0.,1.);vec3 am=vec3(dot(sky0,vec3(.3,.5,.2)))*.55+sky0*.5;vec3 c=vec3(.94,.975,1.)*(mix(sc,vec3(dot(sc,vec3(.3,.5,.2))),.4)*(.05+.13*d+.16*bk)+am*1.12)*mix(.72,1.08,gr);gl_FragColor=vec4(haze(c*fw),a*.86);}`}));sm.frustumCulled=false;sm.renderOrder=7+soft;sm.name='skirt';grp.add(sm)}}
 mk(quad(n.rail||1300,73),`uniform vec3 sun,bf,bu,bs;uniform float tn;uniform sampler2D foamT;void main(){float v=bs.z,on=smoothstep(1.5,6.,v),P0=mix(.14,.46,r.x),T0=t/P0+r.y,cy=floor(T0),tau=fract(T0)*P0,f=tau/P0;vec4 h=h4(vec4(r.zw*29.,cy*.163,r.y*6.)),j=h4(h*7.7+r);
   float sd=h.x<.5-.44*tn?-1.:1.,tail=step(.70,h.y),L=bs.y,al=mix(mix(mix(.26,.06,smoothstep(4.,11.,v)),-.46,pow(h.z,.75)),-.47,tail)*L,w=bs.x*sqrt(max(1.-pow(abs(al)/(L*.5),2.4),.12))*mix(1.,h.w,tail);vec3 lt=normalize(cross(bf,bu));
   float gst=.35+1.1*textureLod(foamT,vec2((t-tau)*.9+sd*.23,al*.35),2.).b;vec3 v0=bf*(-v*mix(.72,.90,tail))+lt*sd*((.35+1.5*h.w*gst)*mix(1.,.45,tail)*on)+bu*((.45+1.55*j.x*j.x*gst)*on),a=sfr+bf*al+lt*sd*(w-.02)+bu*(-.05)+v0*tau-bu*4.6*tau*tau*mix(1.,.8,j.y);
   vec3 dv=normalize(v0*vec3(.45,1.,.45)+vec3(0.,1.2-9.*tau,0.));float sz=mix(.016,.078,j.z*j.z*j.z)*(.6+1.1*f)*mix(1.,1.35,tail)*on*mix(1.,.58,wall);vec2 vu=(viewMatrix*vec4(dv,0.)).xy;a+=dv*sz*.35;
   float K=floor(j.w*8.);u=(position.xy*vec2(h.w<.5?-1.:1.,1.)*.5+.5)*vec2(.25,.5)+vec2(mod(K,4.)*.25,floor(K*.25)*.5);k=vec4(smoothstep(0.,.10,f)*.78,mix(.30,1.,f),mix(.86,1.06,gst*.7),h.z);
   put(a,sz,atan(vu.y,vu.x)-1.5708,vec2(1.,mix(.7,1.1,length(vu))));{vec4 q_=viewMatrix*vec4(a,1.);q_.z=min(q_.z+sz*.5,-.2);q_=projectionMatrix*q_;gl_Position.z=q_.z/q_.w*gl_Position.w;}if(sz<.01||sfr.y<-50.||distance(a,cameraPosition)<sz*3.+.8)gl_Position=vec4(2.,2.,2.,1.);}`,BUF.replace('er+.50,v)','er+.70,v)').replace('vec3 sv=wp-sfr;sv.y=(sv.y-.75)*.72;a*=smoothstep(.45,1.05,length(sv));',''),{transparent:true,depthWrite:false},7).name='rail';
 // ---- the veil: mist torn off the crest by the wind, and hanging over the explosion
 mk(quad(n.veil||2600,23),`uniform float veil,tin;void main(){float s=sqrt(H/3.8),P=mix(1.0,2.8,r.x)*mix(.7,1.,s),T0=t/P+r.y,cy=floor(T0),tau=fract(T0)*P,f=tau/P;vec4 h=h4(vec4(r.zw*19.,cy*.173,r.y*5.)),j=h4(h*11.3+r);
  float ex=step(.52,h.w);float ab=mix(mix(-1.9,land+1.2,pow(h.y,.8)),land+pow(h.y,1.6)*6.,ex);
  float x0=xp-pv*tau-ab*Vp*g,x=x0+wob(x0-xm)*Vp*g,B=bend(x),kk=1.-exp(-tau*1.7);
  float str=mix(smoothstep(-2.,.15,ab)*plume,exp(-(ab-land)*.35)*.9*(1.-fat*.6)*mix(1.,smoothstep(.1,1.5,ab-land),wall),ex);
  vec3 v0=vec3((j.x-.5)*2.,mix(1.2+3.2*j.y,2.+4.6*j.y,ex)*s*mix(.5,1.1,plume),c*mix(1.05,.85,ex));
  vec3 p0=vec3(x,mix(crest(ab)*(1.+.02*h.z),.35+.5*j.z,ex)*H,zc-c*tau+B+mix(-.02+.10*max(ab,0.),1.45*throwK+(j.w-.5)*.6,ex)*H);
  vec3 a3=vec3(wind.x,.35,wind.y);vec3 w=p0+(v0-a3)*kk/1.7+a3*tau-vec3(0.,.35*tau*tau,0.);
  float sz=mix(.05+.07*h.z,.15+.17*h.z,ex)*H*(1.+f*mix(4.2,2.8,ex));k=vec4(str*smoothstep(0.,.06,f)*pow(1.-f,1.5)*mix(mix(.065,.125,wall),mix(.36,.13,wall),ex),clamp(w.y/H,0.,2.),ex,f);u=position.xy*.5+.5;
  /*tall*/float tl=smoothstep(6.,9.,H);sz*=1.+tl*mix(.5,.9,ex);k.x*=1.+tl*mix(1.6,2.6,ex);w.y+=tl*ex*(.10+.55*j.y)*H*f;k.x=min(k.x,.62)*(1.-tin*smoothstep(.0,.35,ab));
  put(w,sz,h.x*6.28,vec2(1.));if(k.x<.003||w.y<0.)gl_Position=vec4(2.,2.,2.,1.);}`,
 `uniform sampler2D mist,cl;uniform float t;float wisp(vec2 wq){return texture2D(cl,wq*.045+vec2(-t*.05,t*.03)).r*.6+texture2D(cl,wq*.15+vec2(-t*.11,.3)).a*.4;}void main(){/* the wisps run through the air along one line. Looked at along that line they all meet in one spot and draw a star, so there they turn to another line */float along=smoothstep(.70,.90,abs(dot(normalize(cameraPosition-wp),vec3(-.3633,.2098,.9080)))),wn=along<1.?wisp(vec2(wp.x+wp.z*.4,wp.y*1.3-wp.z*.3)):0.;if(along>0.)wn=mix(wn,wisp(vec2(wp.z-wp.x*.3,wp.y*1.3+wp.x*.3)),along);float a=texture2D(mist,u).a*k.x*smoothstep(.6,3.,length(cameraPosition-wp))*mix(.12,1.55,smoothstep(.36,.66,wn));if(a<.002)discard;vec3 V=normalize(cameraPosition-wp);float b=pow(max(dot(-V,sun),0.),5.);
  vec3 am=vec3(dot(sky0,vec3(.3,.5,.2)))*.6+sky0*.5;vec3 sg=mix(sc,vec3(dot(sc,vec3(.3,.5,.2))),.55);vec3 c=vec3(.96,.98,1.)*(sg*(.14+.17*b)+am*1.45)*mix(vec3(.76,.83,.90),vec3(1.05),smoothstep(.34,.62,wn));gl_FragColor=vec4(haze(c*mix(1.,fw,.75)),a);}`,{transparent:true,depthWrite:false},5);
 // ---- the curtain: water the wind peels off the crest and off the falling edge, in overlapping sheets.
 // Every point is a packet of spray with the moment it left the wave, so the streaks in it travel with the air and never slide.
 {const nx=n.curtain||150,nt=20,L=9,g=new T.InstancedBufferGeometry(),p=[],ix=[];for(let i=0;i<=nx;i++)for(let j=0;j<=nt;j++)p.push(i/nx,j/nt,0);for(let i=0;i<nx;i++)for(let j=0;j<nt;j++){const a=i*(nt+1)+j,b=a+nt+1;ix.push(a,b,a+1,b,b+1,a+1)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);const q=[];for(let i=0;i<L;i++)q.push(i<6?(i+.5)/6:(i-6+.5)/3,(i*.618+.13)%1,(i*.377+.4)%1,i<6?0:1);g.setAttribute('r',new T.InstancedBufferAttribute(new Float32Array(q),4));g.instanceCount=L;
  mk(g,`uniform sampler2D cl;uniform float tin;varying vec4 e;varying float edx;void main(){float s=sqrt(H/3.8),lip=r.w,T=mix(mix(.75,1.75,min(plume,1.3)/1.3),.62,lip)*mix(.55,1.,s)*mix(.75,1.15,r.x);
   float pt=position.y,tau=pt*pt*T,ab=lip<.5?mix(-3.2,land+1.5,position.x):mix(.02,land+.30,position.x);ab*=mix(1.,1.,fat);float te=t-tau;
   float x0=xp-ab*Vp*g,x=x0+wob(x0-xm)*Vp*g,B=bend(x),a0=ab-tau*pv/(Vp*g);
   float n1=textureLod(cl,vec2(x*.021+r.y,te*.16+r.z),0.).r,n2=textureLod(cl,vec2(x*.085+r.z,te*.55),0.).a,n3=textureLod(cl,vec2(x*.05+tau*.10+r.y,te*.22+tau*.22+r.x),0.).g,n4=textureLod(cl,vec2(x*.13+r.y,te*.5+tau*.4+r.z),0.).a;
   float gust=clamp((n1-.5)*1.7+(n2-.5)*.7+.55,0.,1.25),sg=sqrt(9.81*H),la=max(a0,0.)*lip;vec3 p0,v0;float kd=mix(2.3,3.4,lip);
   p0=vec3(x,lip<.5?crest(a0)*H*1.0:(1.+.16*la-.5*la*la)*H,zc-c*tau+B+throwK*la*H);
   v0=vec3((r.y-.5)*1.5,(1.1+3.9*r.x*(.45+.75*gust))*s*mix(.35,1.05,min(plume,1.2)),c*1.0);
   if(lip>.5)v0=vec3((r.y-.5)*2.,(.16-la)*sg*.55+(.4+2.6*r.x)*s,c+throwK*sg*mix(.35,.85,r.x)*smoothstep(0.,.3,la));
   vec3 air=vec3(wind.x,.5*plume,wind.y);float kk=(1.-exp(-kd*tau))/kd;vec3 w=p0+air*tau+(v0-air)*kk-vec3(0.,mix(.25,1.6,lip)*tau*tau,0.);
   w+=vec3((n3-.5)*2.6,(n4-.5)*3.0,(n3+n4-1.)*2.2)*tau*s*mix(1.,.22,wall);
   float body=lip<.5?smoothstep(-2.6,-.55,a0)*smoothstep(land+1.5,land+.4,ab)*plume*mix(1.,.62,wall):smoothstep(.0,.35,a0)*smoothstep(land+.3,land-.1,ab)*(.45+.35*plume)*(1.-fat);
   body*=smoothstep(xm-2.5,xm+.5,x); /* the wave starts at xm: past it there is no crest here, and the spray hung in the empty air as a thin white line */ body*=1.-tin*smoothstep(.0,.35,ab);k=vec4(body*mix(.10+1.05*gust*gust,.35+.9*gust,lip),pt,lip,tau);e=vec4(x,te*6.5,tau,r.y*3.);edx=position.x;wp=w;q=vec2(0.);u=vec2(0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(w.y<-.2)gl_Position.z=gl_Position.w*2.;}`,
  `uniform sampler2D cl,foamT;varying vec4 e;varying float edx;void main(){float str=k.x;if(str<.01)discard;float d=length(cameraPosition-wp),tau=e.z,o=e.w;vec2 m=e.xy;
   m+=(vec2(texture2D(cl,m*.07+o).r,texture2D(cl,m*.07+o+.5).r)-.5)*(1.+5.*tau);
   float a=texture2D(cl,m*vec2(.055,.040)+o).r,b=texture2D(cl,m*vec2(.17,.10)+o*1.7).a,c=texture2D(cl,m*vec2(.55,.33)+o*.6).a,f=texture2D(foamT,m*vec2(.55,.42)+o).g,h=texture2D(foamT,m*1.9+o).g;
   float n=(a-.5)*1.25+(b-.5)*.85+(c-.5)*.55+.5,near=smoothstep(34.,6.,d);n+=(f-.45)*.34*mix(.55,1.,near)*(1.-smoothstep(.1,.9,tau))+(h-.4)*.30*near;
   float ky=clamp(k.y,0.,1.),lo=mix(.18,.46,sqrt(ky))+(1.-min(str,1.))*.34,al=smoothstep(lo,lo+mix(.34,.60,ky),n)*pow(1.-ky,1.15)* /* at the rim of the sheet k.y runs a hair past 1, and the root of a negative number is a white dot on a real graphics chip */ min(1.25,str)*mix(.42,.52,k.z);
   al*=smoothstep(.0,mix(.012,.16,k.z),tau)*mix(1.,.62,k.z)*mix(smoothstep(.8,5.,d),smoothstep(8.,20.,d),k.z)*mix(smoothstep(3.,20.,d)*.45+.55,1.,k.z)*smoothstep(0.,.10,edx)*smoothstep(1.,.90,edx);vec3 V=normalize(cameraPosition-wp);{vec3 sn=cross(dFdx(wp),dFdy(wp));float ln=length(sn);al*=mix(.10,1.,smoothstep(.05,.75,ln>1e-9?abs(dot(sn/ln,V)):0.));}if(!(al>=.004))discard;
   float mu=max(dot(-V,sun),0.),bk=pow(mu,5.);vec3 am=vec3(dot(sky0,vec3(.3,.5,.2)))*.6+sky0*.5;
   vec3 col=vec3(.955,.975,1.)*(sc*(.125+.075*(n-.4)+.20*bk)+am*1.22);gl_FragColor=vec4(haze(col*mix(1.,fw,.75)),min(al,.95));}`,{transparent:true,depthWrite:false,side:T.DoubleSide},5)}
 // ---- drops: heavy grains that leave the lip, the landing and the crest
 mk(quad(n.drops||12000,37),`uniform sampler2D cl;void main(){float s=sqrt(H/3.8),P=mix(.45,1.35,r.x)*mix(.6,1.,s),T0=t/P+r.y,cy=floor(T0),tau=fract(T0)*P,f=tau/P;vec4 h=h4(vec4(r.zw*23.,cy*.119,r.y*3.)),j=h4(h*9.1+r);
  float w3=h.w<mix(.30,.74,wall)?0.:h.w<mix(.62,.86,wall)?1.:2.; // 0 crest, 1 landing, 2 lip edge
  float ab=w3<.5?mix(-1.5,land+.4,h.y):w3<1.5?land+pow(h.y,1.7)*7.:mix(.1,land,h.y);
  float x0=xp-pv*tau-ab*Vp*g,x=x0+wob(x0-xm)*Vp*g,B=bend(x);float E=exp(-(ab-land)*.6);
  vec3 p0,v0;float tl=clamp(ab,0.,land);
  if(w3<.5){p0=vec3(x,crest(ab)*H*1.005,zc+B);v0=vec3((j.x-.5)*2.,(1.+3.6*j.y)*s*(.5+plume*.6),c*.55+wind.y*(.5+j.z)*.8);v0=mix(v0,vec3((j.x-.5)*1.4-.6,(.5+5.2*j.y*j.y)*s,c*.25-j.z*1.2),wall);}
  else if(w3<1.5){p0=vec3(x,(.05+.4*j.z)*H,zc+B+(1.5*throwK+(j.w-.4)*.8)*H);v0=vec3((j.x-.5)*5.,sqrt(2.*9.*H*(.15+(1.35*E+.35)*j.y*j.y)),c*(.5+.8*h.z)+(j.z-.3)*3.);}
  else{p0=vec3(x,(1.+.16*tl-.5*tl*tl)*H,zc+B+throwK*tl*H);v0=vec3((j.x-.5)*1.6,(.16-tl)*sqrt(9.81*H)*.75+j.y*2.2,c+throwK*sqrt(9.81*H)*(.85+.35*j.z));}
  vec3 w=p0+vec3(0.,0.,-c*tau)+v0*tau*(1.-.18*tau)+vec3(wind.x,0.,wind.y)*.25*tau*tau-vec3(0.,mix(4.6,w3<.5?2.1:4.6,wall)*tau*tau,0.);
  float al=(w3<.5?smoothstep(-1.6,0.,ab)*min(1.,plume):1.)*(1.-smoothstep(.55,1.,f))*smoothstep(-.02,.05,w.y)*(w3>1.5?1.-fat:1.);
  float d=-(viewMatrix*vec4(w,1.)).z,sz=mix(.0016,.021,pow(h.z,7.))*mix(.8,1.3,s)*mix(1.,.55,wall);{float cn=textureLod(cl,vec2(x*.16,(t-tau)*.9+w3*.3),0.).a*.6+textureLod(cl,vec2(x*.55,(t-tau)*2.6),0.).g*.4;al*=smoothstep(.44,.58,cn);}float mn=d*.00042;al*=min(1.,sz/mn*.9);sz=min(max(sz,mn),d*mix(.0005,.0011,h.x*h.x*h.x*h.x));
  al*=smoothstep(.75,1.4,distance(w,sfr+vec3(0.,.7,0.)));k=vec4(al*.85,0.,0.,f);u=vec2(0.);vec3 vv=(viewMatrix*vec4(v0-vec3(0.,9.*tau,0.),0.)).xyz;float sp=length(vv.xy);put(w,sz,atan(vv.y,vv.x),vec2(1.+min(sp*.10,1.8),1.));if(al<.02||d<.4)gl_Position=vec4(2.,2.,2.,1.);}`,
 `void main(){float l=dot(q,q);if(l>1.)discard;vec3 V=normalize(cameraPosition-wp);float b=pow(max(dot(-V,sun),0.),4.);vec3 c=vec3(.96,.98,1.)*(sc*(.20+.5*b)+sky0*1.5);gl_FragColor=vec4(haze(c),k.x*(1.-l)*.95);}`,{transparent:true,depthWrite:false},7);
 const vol=makePile(ps,U,tx);grp.add(vol.mesh);
 return{grp,U,pre:vol.pre,warm:vol.warm}}
// smooth the pile's surface, then light it
function makePile(ps,U,tx){
 const F=T.FloatType,o={type:F,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter},A=new T.WebGLRenderTarget(4,4,{...o,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),B=new T.WebGLRenderTarget(4,4,{...o,type:T.HalfFloatType}),C=[0,1].map(()=>new T.WebGLRenderTarget(4,4,{...o,type:T.HalfFloatType}));
 const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
 const M=(f,u)=>new T.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;varying vec2 v;uniform sampler2D a;uniform vec2 p;'+f,uniforms:{a:{value:null},p:{value:new T.Vector2()},...u},depthTest:false,depthWrite:false});
 // near skin: a small blur that knows depth. Out: depth x weight, density, weight, cover
 const near=M(`void main(){vec4 c=textureLod(a,v,0.);float z0=c.r;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)z0=max(z0,textureLod(a,v+vec2(x,y)*p*2.,0.).r);if(z0<=0.){gl_FragColor=vec4(0.);return;}z0=8./z0;vec4 s=vec4(0.);float ws=0.;
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec4 k=textureLod(a,v+vec2(x,y)*p,0.);float g=exp(-float(x*x+y*y)*.28);ws+=g;s.ga+=k.ag*g;if(k.r>0.){float z=8./k.r,w=g*(k.g+.02)*exp(-max(z-z0,0.)*1.2);s.r+=z*w;s.b+=w;}}
  gl_FragColor=vec4(s.r,s.g/ws,s.b,s.a/ws);}`),wide=M(`uniform vec2 dir;uniform float rad;void main(){vec4 s=vec4(0.);for(int i=-6;i<=6;i++){float f=float(i)/6.;s+=textureLod(a,v+dir*f*rad,0.)*exp(-f*f*2.6);}gl_FragColor=s/5.6;}`,{dir:{value:new T.Vector2()},rad:{value:.05}});
 const V={...U,A1:{value:B.texture},A2:{value:C[1].texture},ip:{value:new T.Vector2()},hp:{value:new T.Vector2()},pj:{value:new T.Vector4()}};
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:V,transparent:true,depthWrite:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;uniform sampler2D A1,A2,mass,cl,heap;uniform float lamp;uniform vec2 ip,hp;uniform vec4 pj;uniform mat4 projectionMatrix;uniform vec3 sun,sc,fogC,sky0,tint;uniform float fogK,fw,t,H,fat,zc,wall;
  vec3 at(vec2 u,float z){return vec3((u*2.-1.)*pj.xy*z,-z);}
  float dz(vec2 u,float z){vec4 s=textureLod(A1,u,0.);return s.b>.004?s.r/s.b:z;}float dw(vec2 u,float z){vec4 s=textureLod(A2,u,0.);return s.b>.004?s.r/s.b:z;}
  vec3 nrm(vec2 u,float z,vec2 e,bool wd){float a=wd?dw(u+vec2(e.x,0.),z):dz(u+vec2(e.x,0.),z),b=wd?dw(u-vec2(e.x,0.),z):dz(u-vec2(e.x,0.),z),c=wd?dw(u+vec2(0.,e.y),z):dz(u+vec2(0.,e.y),z),d=wd?dw(u-vec2(0.,e.y),z):dz(u-vec2(0.,e.y),z);
   vec3 P=at(u,z),X=abs(a-z)<abs(b-z)?at(u+vec2(e.x,0.),a)-P:P-at(u-vec2(e.x,0.),b),Y=abs(c-z)<abs(d-z)?at(u+vec2(0.,e.y),c)-P:P-at(u-vec2(0.,e.y),d);return normalize(cross(X,Y));}
  void main(){vec2 uv=gl_FragCoord.xy*ip,uv0=uv;vec4 w=textureLod(A2,uv,0.),s=textureLod(A1,uv,0.);if(w.g<.004)discard;float zw=w.b>.004?w.r/w.b:0.,z=s.b>.004?s.r/s.b:zw,ks=3.8/H;if(z<=0.)discard;
   {vec3 W0=cameraPosition+transpose(mat3(viewMatrix))*at(uv,zw);float l0=log2(zw*1.25);vec2 m0=vec2(W0.x+W0.z*.55,W0.y+W0.z*.3+t*2.1);vec2 o=(textureLod(mass,m0*.17*ks,l0+log2(.17*ks)).rg-.5)*.055+(textureLod(mass,m0*.47*ks+.3,l0+log2(.47*ks)).rg-.5)*.030+(vec2(textureLod(cl,m0*1.1*ks,l0+log2(.55*ks)).a,textureLod(cl,m0*1.1*ks+.41,l0+log2(.55*ks)).a)-.5)*.040;vec4 g3=textureLod(mass,m0*1.9*ks,l0+log2(1.9*ks));o+=(vec2(g3.a,g3.b)-.5)*.022;
    if(wall>.5){vec4 g4=textureLod(mass,m0*4.3*ks,l0+log2(4.3*ks)),g5=textureLod(mass,m0*9.*ks+.2,l0+log2(9.*ks));o=o*.55+(vec2(g4.a,g4.b)-.5)*.040+(vec2(g5.a,g5.b)-.5)*.045;}uv+=o*mix(.55,.78,smoothstep(5.,26.,zw*ks))*H/zw/pj.xy*.5;s=textureLod(A1,uv,0.);w=textureLod(A2,uv,0.);zw=w.b>.004?w.r/w.b:z;z=s.b>.004?s.r/s.b:zw;} // every edge, outside and inside, is torn by the water's own turbulence
   vec3 P=at(uv,z);mat3 iv=transpose(mat3(viewMatrix));vec3 wp=cameraPosition+iv*P;float dist=length(P);vec3 V=normalize(cameraPosition-wp);
   vec3 n1=iv*nrm(uv,z,hp*1.5,false),n2=iv*nrm(uv,zw,hp*7.,true);vec3 n=normalize(n1*mix(.30,.10,wall)+n2*.80);vec3 ww=cameraPosition+iv*at(uv0,zw);vec2 hmq=(vec2(ww.x-(ww.z-zc)*.30,ww.y*1.05-(ww.z-zc)*.40)+vec2(0.,t*2.3))*.052*ks+(textureLod(mass,ww.xy*.09*ks+vec2(0.,t*.2),4.).rg-.5)*.05;vec4 hp1=textureLod(heap,hmq,max(log2(dist*.6)-1.,0.)),hp2=textureLod(heap,hmq,5.);float ho=smoothstep(-.32,.10,hp1.b-hp2.b)*smoothstep(-.15,.50,hp1.b-(hp1.g-.5)*1.7);ho=mix(ho,.86,wall*.88);float nv=clamp(dot(n,V),0.,1.);
   // fine stuff pinned to the water itself
   vec3 an=abs(n2);vec2 mm=an.y>max(an.x,an.z)?vec2(wp.x+7.3,wp.z-zc-t*1.6):an.x>an.z?vec2(wp.z-zc+3.7,wp.y+t*2.3):vec2(wp.x,wp.y+t*2.3);float lb=log2(dist*1.25);
   vec4 a=textureLod(mass,mm*.19*ks+vec2(.31,t*.10),lb+log2(.19*ks)),b=textureLod(mass,mm*.52*ks+vec2(.17,t*.17),lb+log2(.52*ks));float gl=log2(max(dist,4.)/9.),g0=floor(gl),gf=gl-g0,gs=.38*exp2(-g0);vec2 gm=mm+vec2(0.,t*.8);
   float g1=mix(textureLod(mass,gm*gs,lb+log2(gs)).a,textureLod(mass,gm*gs*.5+.37,lb+log2(gs*.5)).a,gf),gr=clamp((g1-.5)*1.9+.5,0.,1.);
   vec3 Tx=normalize(cross(vec3(0.,1.,.01),n)),Bi=cross(n,Tx);n=normalize(n-(Tx*(hp1.r*2.-1.)+Bi*(hp1.g*2.-1.))*mix(.95,.16,wall));n=normalize(n-(Tx*((a.r*2.-1.)+(b.r*2.-1.)*.8)+Bi*((a.g*2.-1.)+(b.g*2.-1.)*.8))*(.24+0.5*(1.-wall)*smoothstep(34.,10.,dist)*smoothstep(.45,1.1,dot(sc,vec3(.3,.5,.2))*.2+dot(sky0,vec3(.3,.5,.2))*1.1)));
   // cover: solid inside, torn into grain where it thins out, a breath of mist past that
   float dn=1.-exp(-s.g*1.5),cl_=smoothstep(16.,5.,dist*ks),al=smoothstep(mix(.20-.10*cl_,.24,wall),mix(.78+.18*cl_,.62,wall),dn+(gr-.5)*mix(1.05,2.1,wall)*smoothstep(1.,.35,dn)+(a.b-.5)*.30);al=max(al,.55*smoothstep(.02,.7,dn))*smoothstep(.25,1.0,w.g);if(s.g<.012||s.b<.004)al=0.;
   // and the haze of fine spray that hangs around all of it, so it never ends in a cut line
   float ms=.84*smoothstep(.01,1.35,w.g)*mix(.50,1.20,smoothstep(.34,.66,a.b*.6+b.b*.4))*smoothstep(3.,9.,dist*ks);ms=min(ms,.80)*mix(1.,.42,wall);if(max(al,ms)<.012)discard;
   // its own hollows and its own shadow
   float cav=(z-zw)/(H*.11),ao=1.-.88*smoothstep(-1.25,1.6,cav*.85+(.5-a.b)*1.0+(.5-b.b)*.4+(.5-textureLod(cl,mm*.030*ks,2.).r)*1.7)*smoothstep(.15,.7,dn)*mix(.62,1.,smoothstep(-.05,.55,wp.y/H));ao=mix(ao,.45+.55*ao,wall);vec3 sv=mat3(viewMatrix)*sun;float sh=0.;
   for(int i=1;i<=5;i++){float f=float(i)/5.;vec3 Q=P+sv*H*.62*f*f+vec3(0.,0.,.02);if(Q.z>-.4)break;vec2 u2=(Q.xy/(-Q.z)/pj.xy)*.5+.5;if(abs(u2.x-.5)>.5||abs(u2.y-.5)>.5)break;vec4 k=textureLod(A1,u2,0.);if(k.b>.004){float d=-Q.z-k.r/k.b;sh+=smoothstep(.0,.30*H,d)*smoothstep(1.5*H,.5*H,d)*smoothstep(.1,.8,k.g)*(1.25-f);}}
   sh=exp(-sh*mix(1.05,.50,wall));float dl=smoothstep(-.35,.95,dot(n,sun)),mu=max(dot(-V,sun),0.),thin=exp(-s.g*.55),bs=smoothstep(-.1,.8,dot(-V,sun)),bk=mu*mu*(.35*thin+.35*pow(1.-nv,2.))+bs*(.10+.55*smoothstep(.85,.15,dn)+.16*pow(1.-nv,2.));
   vec3 am=vec3(dot(sky0,vec3(.3,.5,.2)))*.25+sky0*.86,s1=mix(sc,vec3(dot(sc,vec3(.3,.5,.2))),.48);
   vec3 col=vec3(.90,.965,1.03)*(s1*(.205*dl*mix(.06,1.,sh)+.30*bk)+(am*(.80+.26*n.y)+s1*.050*(1.-dl*sh))*mix(vec3(.86,1.,1.12),vec3(.96,1.,1.04),dl*sh)*mix(vec3(.58,.73,.84),vec3(1.10),ao))*mix(.70,1.05,ao)*mix(.74,1.08,dl*sh)*.92*mix(.84,1.06,smoothstep(.05,.95,wp.y/H));{float aq=smoothstep(.42,.72,textureLod(cl,mm*.021*ks+.23,2.).r+(a.b-.5)*.5)*(1.-dl*sh*.75);col*=mix(vec3(1.),vec3(.74,.97,1.03),aq*.6*(1.-.7*wall));}col*=mix(mix(vec3(.40,.56,.68),vec3(.80,.86,.89),wall),vec3(1.12,1.105,1.08),ho);if(wall<.5){float nr_=smoothstep(40.,12.,dist)*mix(.45,1.,smoothstep(.45,1.1,dot(sc,vec3(.3,.5,.2))*.2+dot(sky0,vec3(.3,.5,.2))*1.1)),y_=clamp(wp.y/H,0.,1.2);vec2 jq_=vec2(wp.x-(wp.z-zc)*.3,wp.y-t*1.4);float js_=textureLod(cl,jq_*vec2(.30,.11)*ks,1.).a*.6+textureLod(cl,jq_*vec2(.85,.30)*ks+.4,1.).a*.4;col*=mix(vec3(1.),mix(vec3(.46,.57,.65),vec3(1.06),smoothstep(-.45,.70,n.y)),nr_);col*=mix(vec3(1.),mix(vec3(.50,.62,.70),vec3(1.05),smoothstep(-.15,.55,y_+(js_-.5)*1.1)),nr_);}col+=tint*vec3(.6,.85,.95)*(am*.26+sc*.022)*(1.-ao*mix(.6,1.,ho));
   {float pb=b.b*.55+a.b*.45,pd=smoothstep(.22,.86,pb);col*=mix(vec3(.80,.90,.97),vec3(1.06,1.055,1.04),pd)*mix(1.,.97,pd);}
   col*=mix(1.,.80+.36*gr,.50*smoothstep(22.,6.,dist)+.30*smoothstep(.9,.4,dn));if(wall>.5){vec2 jq=vec2(wp.x-(wp.z-zc)*.3,wp.y-t*1.4);float j1=textureLod(cl,jq*vec2(.30,.11)*ks,1.).a*.6+textureLod(cl,jq*vec2(.85,.30)*ks+.4,1.).a*.4,j2=textureLod(cl,vec2(wp.x,wp.y)*.045*ks+vec2(.3,-t*.03),2.).r,fg=textureLod(mass,gm*.9*ks,lb+log2(.9*ks)).a;
    float up=smoothstep(-.10,1.05,wp.y/H+(j2-.5)*.9+(j1-.5)*.35);col=mix(col,vec3(dot(col,vec3(.3,.45,.25)))*vec3(.90,.99,1.085),.80);col+=lamp*(vec3(1.,.97,.92)*1.15*mix(.55,1.,up)+vec3(.04,.60,.66)*1.3*smoothstep(1.1,.0,wp.y/H));col*=mix(vec3(.66,.76,.85),vec3(1.03,1.04,1.05),up)*(1.+(fg-.5)*.50+(gr-.5)*.40)*mix(.86,1.05,smoothstep(.34,.62,j1));}col*=mix(1.,.90,smoothstep(.9,1.25,max(col.r,col.g)));
   float zz=z-.05;gl_FragDepth=clamp((projectionMatrix[2][2]*-zz+projectionMatrix[3][2])/zz*.5+.5,0.,1.);
   vec3 mc=(s1*(.17+.20*bk)+am*1.12)*vec3(.92,.98,1.03)*.88;al*=mix(1.,.80,smoothstep(.95,.45,dn)*smoothstep(7.,18.,dist*ks));{float e_=smoothstep(.16,.44,H);al*=e_;ms*=e_;if(max(al,ms)<.012)discard;}/* run out to a wash at the edge of the sand, it is foam on the water and no pile any more */float A_=al+(1.-al)*ms;mc*=mix(vec3(.62,.71,.79),vec3(1.),ho);{float dk_=(1.-wall)*smoothstep(1.1,.45,dot(sc,vec3(.3,.5,.2))*.2+dot(sky0,vec3(.3,.5,.2))*1.1);vec3 w_=vec3(.3,.5,.2),t_=vec3(1.0,.985,1.03);col=mix(col,dot(col,w_)*t_,.75*dk_)*(1.+1.9*dk_);mc=mix(mc,dot(mc,w_)*t_,.75*dk_)*(1.+1.9*dk_);}col=mix(mc,col,mix(al/A_*(1.-.12*ms)*mix(1.,mix(.70,.97,wall),smoothstep(5.,20.,dist*ks)),1.-pow(1.-al,2.),.9*(1.-wall)*smoothstep(40.,12.,dist)));
   float rv_=smoothstep(1.075,1.10,tint.r/tint.g)*step(.38,tint.b/tint.r);{float gm=max(fogC.r,max(fogC.g,fogC.b)),gs=(gm-min(fogC.r,min(fogC.g,fogC.b)))/max(gm,1e-4);col=mix(vec3(dot(col,vec3(.25,.55,.2))),col,mix(.12,1.,smoothstep(.11,.20,gs)));if(rv_>0.)col=mix(col,mix(vec3(dot(col,vec3(.3,.55,.15))),col,.35)*mix(vec3(1.,.93,.825),vec3(1.,.875,.69),smoothstep(.11,.20,gs)),rv_);}col=mix(col,mix(vec3(dot(col,vec3(.3,.55,.15))),col,.35)*vec3(1.,.875,.69),smoothstep(.04,.10,tint.r-tint.b*1.2)*(1.-rv_));gl_FragColor=vec4(mix(col*fw,fogC,1.-exp(-dist*fogK)),A_*mix(1.,.42,(1.-wall)*smoothstep(45.,15.,dist)));}`}));
 mesh.frustumCulled=false;mesh.renderOrder=6;mesh.name='pile';const sz={w:0,h:0},cc=new T.Color();
 const pre=(r,cam,W,Hh)=>{if(!mesh.visible)return;const w=W>>1,h=Hh>>1;if(!sz.w&&!r.extensions.has('EXT_float_blend'))A.texture.type=T.HalfFloatType;if(sz.w!==w||sz.h!==h){sz.w=w;sz.h=h;A.setSize(w,h);B.setSize(w,h);C.forEach(c=>c.setSize(w>>1,h>>1))}
  r.getClearColor(cc);const ca=r.getClearAlpha();r.setClearColor(0,0);r.setRenderTarget(A);r.clear(true,false,false);r.render(ps,cam);r.setClearColor(cc,ca);
  const go=(m,s,to)=>{m.uniforms.a.value=s.texture;m.uniforms.p.value.set(1/s.width,1/s.height);qm.material=m;r.setRenderTarget(to);r.render(qs,qc)};go(near,A,B);
  const e=cam.projectionMatrix.elements;wide.uniforms.rad.value=Math.min(.09,.035*e[5]*.5);wide.uniforms.dir.value.set(h/w,0);go(wide,B,C[0]);wide.uniforms.dir.value.set(0,1);go(wide,C[0],C[1]);
  V.ip.value.set(1/W,1/Hh);V.hp.value.set(1/w,1/h);V.pj.value.set(1/e[0],1/e[5],0,0)};
 const warm=async(r,cam,wait)=>{await wait(r.compileAsync(ps,cam));for(const m of [near,wide]){qm.material=m;await wait(r.compileAsync(qs,qc))}};
 return{mesh,pre,warm}}
