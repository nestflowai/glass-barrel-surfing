// Under the wave, for the seconds of a duck dive: the lit surface from below, and the white water rolling over your head.
import * as T from 'three';
const NO=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=ns(p)*w;p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;w*=.5;}return a;}`;
export function makeUnder(day){
 const U={t:{value:0},hs:{value:1},over:{value:0},bub:{value:0},clr:{value:0},wd:{value:new T.Vector2(0,1)},shal:{value:day.shallow},deep:{value:day.deep},sunc:{value:day.sunColor},amb:{value:day.amb},sun:{value:day.sun},rs:{value:new T.Vector2(1,1)}};
 const LIT=`uniform float t,hs,over,bub,clr;uniform vec2 wd,rs;uniform vec3 shal,deep,sunc,amb,sun;float lum(){return dot(amb,vec3(.33))*.9+sunc.g*.085*max(sun.y,.25);}`;
 const back=new T.Mesh(new T.SphereGeometry(40,32,20),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthTest:false,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
  fragmentShader:`varying vec3 d;${LIT}${NO}void main(){vec3 r=normalize(d);float L=lum();vec3 blue=mix(deep*1.25,shal*.62+vec3(.0,.035,.05),smoothstep(-.7,.85,r.y))*L*2.1;vec3 c=blue;
  vec3 sr=normalize(vec3(sun.x*.7,max(sun.y,.35)+.45,sun.z*.7));float g=max(dot(r,sr),0.);c+=sunc*vec3(.10,.17,.17)*(pow(g,5.)*.32+pow(g,40.)*.5);
  // the surface from below: folded light, brightest straight up
  float up=smoothstep(.02,.16,r.y);if(r.y>.015){float D=hs/r.y;vec2 q=cameraPosition.xz+r.xz*D;float a=ns(q*1.7+t*.55),b=ns(q*1.9-t*.47+7.),w=1.-abs(a-b)*3.2;w=pow(max(w,0.),3.);float f=exp(-D*.17)*up;c=mix(c,(shal*1.5+vec3(.05,.14,.16))*L*2.4,f*.55);c+=vec3(.55,.80,.80)*L*w*f*1.5;c+=vec3(.7,.9,.95)*L*1.4*smoothstep(.62,.80,r.y)*f;
   vec2 z=(q-wd*t*3.2)*.55;float k=fb(z+fb(z*1.7+t*.8)*1.3);float m=smoothstep(.36,.66,k)*over*exp(-D*.085)*up;c=mix(c,vec3(.80,.93,.95)*L*(1.0+1.5*k),m*.93);}
  // what the wave drives down: clouds of bubbles hanging under it
  vec2 e=vec2(atan(r.z,r.x)*2.6,r.y*3.4+t*.9);float k=fb(e*1.3+fb(e*2.2-t*.6)*1.1);c=mix(c,vec3(.62,.80,.82)*L*(.7+1.3*k),smoothstep(.44,.80,k)*over*smoothstep(-.55,.35,r.y)*.80);
  // shafts of sun coming down from the ripples, fanned out around the sun. The clearer the day, the brighter
  {vec3 sx=normalize(cross(sr,vec3(0.,1.,.01))),sy=cross(sx,sr);vec2 q=vec2(dot(r,sx),dot(r,sy));float an=atan(q.x,q.y),rd=length(q);
   float s1=ns(vec2(an*9.,t*.30)),s2=ns(vec2(an*21.+5.,t*.45+rd*.6)),s3=ns(vec2(an*3.5-2.,t*.12));float sh=smoothstep(.42,.92,s1*.55+s2*.30+s3*.30)*smoothstep(.05,.30,rd);
   c+=sunc*vec3(.085,.17,.165)*sh*pow(max(g,0.),1.6)*mix(.18,.85,clr)*smoothstep(-.75,.35,r.y)*(1.-over*.7);}gl_FragColor=vec4(c,1.);}`}));
 const front=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;${LIT}${NO}void main(){float L=lum();vec3 c=(shal*.55+deep*.6+vec3(0.,.03,.045))*L*1.8;float a=.24;float B=0.;for(int k=0;k<3;k++){float s=7.+float(k)*8.;vec2 g=(v+vec2(sin(t*2.+v.y*9.)*.006,-t*(.10+.05*float(k))))*rs*s,i=floor(g),f=fract(g)-.5;float r=h2(i+float(k)*17.);vec2 o=(vec2(h2(i+3.),h2(i+5.))-.5)*.7;float l=length(f-o),R=.05+.16*h2(i+9.)*h2(i+2.);B=max(B,step(1.-.42*bub,r)*(smoothstep(R,R*.55,l)*.35+smoothstep(R*.35,0.,abs(l-R*.75))*.4));}
  float k=fb(v*rs*3.+vec2(t*.3,-t*1.6));float m=smoothstep(.40,.78,k)*over*.75*smoothstep(-.1,.7,v.y);c=mix(c,vec3(.72,.88,.90)*L*(.8+k),m);a=max(a,m);c=mix(c,vec3(.75,.92,.94)*L*1.7,B);a=max(a,B);gl_FragColor=vec4(c,a);}`}));
 back.frustumCulled=front.frustumCulled=false;back.renderOrder=-9;front.renderOrder=9;const grp=new T.Group();grp.add(back,front);grp.visible=false;return{grp,U}}
