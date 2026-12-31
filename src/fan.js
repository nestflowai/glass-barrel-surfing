// The sheet of water a hard turn throws off the rail. It is one surface, not a cloud of dots: across it runs the moment each
// strip of water left the board, up it runs how fast that water was thrown. As it flies it thins, tears into fingers and falls.
import * as T from 'three';
const N=128,M=14,HZ=110;
export class Fan{constructor(tx,day){this.b=new Float32Array(N*3*4);this.t=new T.DataTexture(this.b,N,3,T.RGBAFormat,T.FloatType);this.t.needsUpdate=true;this.i=0;this.last=null;this.now=0;
 const g=new T.BufferGeometry(),p=[],ix=[];for(let i=0;i<N-1;i++)for(let j=0;j<=M;j++)p.push(i,j/M,0);for(let i=0;i<N-2;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;ix.push(a,b,a+1,b,b+1,a+1)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
 this.U={d:{value:this.t},head:{value:0},now:{value:0},cl:{value:tx.cloud},foamT:{value:tx.foam},sun:{value:day.sun},sc:{value:day.sunColor},sky0:{value:day.amb},fogC:{value:day.fog},fogK:{value:day.fogK},tint:{value:day.shallow},fw:{value:1},sfr:{value:new T.Vector3(0,-99,0)}};
 this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:this.U,
 vertexShader:`precision highp sampler2D;uniform sampler2D d,cl;uniform float head,now;varying vec4 e;varying vec3 wp;varying float st;
 void main(){int i=int(mod(head+position.x+.5,${N}.));vec4 a=texelFetch(d,ivec2(i,0),0),b=texelFetch(d,ivec2(i,1),0),c=texelFetch(d,ivec2(i,2),0);float s=position.y,ta=max(now-a.w,0.);
  float dr=(1.-exp(-ta*.9))/.9;float n0=textureLod(cl,vec2(c.w*.21,s*.12),1.).a,n1=textureLod(cl,vec2(c.w*.40+.4,s*.25),2.).a,n2=textureLod(cl,vec2(c.w*.45+.7,s*.3+.2),2.).a;
  // no two strips leave alike: some are thrown harder, some drift along the wave, so the edge of the sheet is never a clean line
  vec3 fwd=normalize(cross(vec3(0.,1.,0.),b.xyz+vec3(1e-4,0.,0.)));vec3 w=a.xyz+c.xyz*dr*mix(.10,1.,s)+b.xyz*(s*s*.55+s*.45)*dr*mix(1.,.42+.75*n0+.55*n1,s)+fwd*(n2-.5)*1.7*dr*s*length(b.xyz)*.45-vec3(0.,4.7*ta*ta*mix(.75,1.,s),0.);
  wp=w;e=vec4(c.w,s,ta,a.w);st=b.w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`uniform sampler2D cl,foamT;uniform vec3 sun,sc,sky0,fogC,tint,sfr;uniform float fogK,fw;varying vec4 e;varying vec3 wp;varying float st;
 void main(){if(st<.01)discard;float s=e.y,ta=e.z,ds=length(cameraPosition-wp);vec2 m=vec2(e.x,s);m.x+=(texture2D(cl,m*vec2(.30,.45)).a-.5)*.9*s+(texture2D(cl,m*vec2(1.1,1.3)+.6).a-.5)*.22;
  float a=texture2D(cl,m*vec2(.55,.22)+vec2(s*.11,0.)).a,b=texture2D(foamT,m*vec2(.42,.30)+.3).g,c=texture2D(foamT,vec2(m.x*1.25,m.y*.9+m.x*.2)).r,f=texture2D(cl,m*vec2(1.7,.55)).a;
  float g_=texture2D(foamT,vec2(m.x*2.9,m.y*2.3+m.x*.5)).g,h=texture2D(cl,m*vec2(5.1,3.6)).a,h2=texture2D(foamT,m*vec2(7.3,6.1)+.2).g,dq=smoothstep(.15,.8,s+ta*.5);float n=a*.34+b*.22+c*.18+f*.18+g_*.16+h*.20-.13+(h2-.5)*mix(.10,.42,dq)+(texture2D(foamT,m*vec2(19.,15.)).r-.45)*mix(.12,.40,dq)*smoothstep(9.,3.,ds),lo=mix(.19,.49,smoothstep(.0,.80,s))+ta*.24+(1.-st)*.24;
  float al=smoothstep(lo,lo+mix(.20,.34,smoothstep(0.,.5,ta)),n)*smoothstep(1.,.62,s+(h2-.5)*.3)*smoothstep(-.02,.14,s+(b-.5)*.12)*smoothstep(1.05,.45,ta)*smoothstep(0.,.10,ta+(h2-.4)*.05)*smoothstep(.7,2.4,ds)*smoothstep(.02,.75,st+(b-.5)*.5);{vec3 sn=cross(dFdx(wp),dFdy(wp));float ln=length(sn);al*=mix(.12,1.,smoothstep(.06,.55,ln>1e-9?abs(dot(sn/ln,normalize(cameraPosition-wp))):1.));vec3 bd=wp-sfr;bd.y=(bd.y-.7)*.8;al*=smoothstep(.55,1.30,length(bd))*smoothstep(1.9,4.4,ds);
   // never a curtain between you and the surfer: spray on that line of sight thins out
   vec3 ry=(wp-cameraPosition)/ds,cs_=sfr+vec3(0.,.62,0.)-cameraPosition;float al_=dot(cs_,ry),dr_=length((cs_-ry*al_)*vec3(1.,.62,1.));if(al_>ds)al*=mix(.03,1.,smoothstep(.50,1.15,dr_));}if(al<.01)discard;
  vec3 V=normalize(cameraPosition-wp);float bk=pow(max(dot(-V,sun),0.),4.);float th=smoothstep(lo,lo+.30,n);vec3 am=vec3(dot(sky0,vec3(.3,.5,.2)))*.6+sky0*.5;
  vec3 col=vec3(.95,.975,1.)*(sc*(.085+.085*th+.20*bk)+am*(.85+.35*th));col=mix(col*vec3(.70,.86,.92)+tint*(am*.35+sc*.03),col,smoothstep(.1,.8,th+ta));
  col=mix(col*mix(1.,fw,.8),fogC,1.-exp(-ds*fogK));{float gm=max(fogC.r,max(fogC.g,fogC.b)),gs=(gm-min(fogC.r,min(fogC.g,fogC.b)))/max(gm,1e-4);col=mix(vec3(dot(col,vec3(.25,.55,.2))),col,mix(.12,1.,smoothstep(.11,.20,gs)));}gl_FragColor=vec4(col,al*.94);}`}));
 this.m.frustumCulled=false;this.m.renderOrder=3}
 // one frame: where the rail is, how the water leaves it, how hard
 step(now,p,out,carry,k,run){const L=this.last,n=L?Math.min(12,Math.max(1,Math.round((now-L.t)*HZ))):1;if(L&&now<=L.t)return;const b=this.b;this.run=(this.run||0);
  for(let q=1;q<=n;q++){const f=q/n,j=this.i=(this.i+1)%N,A=j*4,B=(N+j)*4,C=(2*N+j)*4,mx=(a,c)=>L?a+(c-a)*f:c;
   b[A]=mx(L&&L.p[0],p.x);b[A+1]=mx(L&&L.p[1],p.y);b[A+2]=mx(L&&L.p[2],p.z);b[A+3]=mx(L&&L.t,now);b[B]=mx(L&&L.o[0],out.x);b[B+1]=mx(L&&L.o[1],out.y);b[B+2]=mx(L&&L.o[2],out.z);b[B+3]=mx(L&&L.k,k);b[C]=mx(L&&L.c[0],carry.x);b[C+1]=mx(L&&L.c[1],carry.y);b[C+2]=mx(L&&L.c[2],carry.z);b[C+3]=this.run+run*f}
  this.run+=run;if(this.run>4096)this.run-=4096;this.last={t:now,p:[p.x,p.y,p.z],o:[out.x,out.y,out.z],c:[carry.x,carry.y,carry.z],k};this.t.needsUpdate=true;this.U.head.value=this.i+1;this.U.now.value=now}
 clear(){this.b.fill(0);this.last=null;this.t.needsUpdate=true}}
