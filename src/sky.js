import * as T from 'three';import midday from './sky/midday.webp';import afternoon from './sky/afternoon.webp';import morning from './sky/morning.webp';import dusk from './sky/dusk.webp';import overcast from './sky/overcast.webp';
const PIC={midday,afternoon,morning,dusk,overcast};import {draw} from './textures.js';
// one sky picture is shared by the dome, the reflections in the water and the haze
export function makeSky(r,tx,day){
 const psun=new T.Vector3();const u={sun:{value:psun},zen:{value:day.zenith},hor:{value:day.horizon},warm:{value:day.warm},cov:{value:0},over:{value:0},glow:{value:1},aur:{value:0},storm:{value:0},ph:{value:null},on:{value:0},pq:{value:new T.Vector4()},gain:{value:new T.Vector3()},sat:{value:1},cl:{value:tx.cloud},sc:{value:day.sunColor}};
 const target=new T.WebGLRenderTarget(4096,1024,{type:T.HalfFloatType,wrapS:T.RepeatWrapping,wrapT:T.ClampToEdgeWrapping,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,depthBuffer:false});
 const du={sx:SX,t:{value:target.texture},sun:{value:day.sun},sc:{value:day.sunColor},night:{value:0},over:{value:0},cl:{value:tx.cloud}};
 const one=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false}),dq={skyT:{value:target.texture},sx:{value:1},sun:{value:psun}};
 const paint=()=>{psun.copy(day.sun);psun.x*=day.sx||1;u.cov.value=day.clouds;u.over.value=day.over;u.storm.value=day.storm||0;u.glow.value=day.glow;u.aur.value=day.aurora||0;du.night.value=day.night;du.over.value=day.over;const P=day.photo,on=P&&pic.k===P.k;u.on.value=on?1:0;u.ph.value=pic.t;if(on){u.pq.value.set(P.u,P.a/6.283185,Math.max(.02,P.h*Math.PI/180),P.el*Math.PI/180);u.gain.value.copy(P.gain);u.sat.value=P.sat}
  draw(r,[4096,1024],`uniform sampler2D ph;uniform float on,sat;uniform vec4 pq;uniform vec3 gain;uniform vec3 sun,zen,hor,warm,sc;uniform float cov,over,glow,aur,storm;uniform sampler2D cl;
 void main(){float az_=(v.x-.5)*6.28318,th=v.y*1.570796;vec3 d=vec3(cos(az_)*cos(th),sin(th),sin(az_)*cos(th));
  if(on>.5){ // a photographed sky, turned so its sun stands where ours does
   float e=th<pq.z?th*pq.w/pq.z:pq.w+(th-pq.z)*(1.570796-pq.w)/(1.570796-pq.z);vec3 p=texture2D(ph,vec2(fract(v.x-.5-pq.y+pq.x),max(e/1.570796,.006))).rgb;
   if(over>.5){vec2 c0=vec2(fract(v.x-.5-pq.y+pq.x),max(e/1.570796,.006)),px=vec2(1.)/vec2(textureSize(ph,0));p=vec3(0.);float ws=0.;for(int i=-4;i<=4;i++)for(int j=-4;j<=4;j++){vec2 o=vec2(float(i),float(j));float w_=exp(-dot(o,o)*.13);p+=texture2D(ph,vec2(c0.x+o.x*px.x*3.2,max(c0.y+o.y*px.y*3.2,.006))).rgb*w_;ws+=w_;}p/=ws; // the compressed picture has square blocks in its greys: melt them, then put real cloud detail back
    vec2 q=d.xz/(d.y+.16);float a1=texture2D(cl,q*.16+.2).r-.5,a2=texture2D(cl,q*vec2(.42,.55)+.37).g-.5,a3=texture2D(cl,q*1.35+.11).a-.5;p*=1.+(a1*.55+a2*.42+a3*.20)*smoothstep(.015,.22,d.y);}
   p=p*p;float burnt=smoothstep(.42,.90,min(p.r,min(p.g,p.b)))*smoothstep(.10,.04,sun.y);p*=gain;
   {float sa=acos(clamp(dot(d,sun),-1.,1.)),gl=dot(gain,vec3(.25,.65,.10));vec3 dw=mix(vec3(1.55,.86,.34),vec3(1.12,.62,.50),smoothstep(.03,.24,sa));dw=mix(dw,vec3(.70,.46,.60),smoothstep(.16,.52,sa));dw=mix(dw,vec3(1.22,.66,.32),.7*exp(-th*13.));p=mix(p,dw*gl*.50,burnt*.92);} // the camera burnt out around the low sun: give that part its sunset back
   float l=dot(p,vec3(.25,.65,.10));p=max(vec3(0.),l+(p-l)*sat);float s=max(dot(d,sun),0.);p+=sc*(.012*pow(s,24.)+.05*pow(s,220.))*(1.-over);
   gl_FragColor=vec4(mix(p,hor,.75*exp(-th*34.)),0.);return;}float y=max(d.y,0.),m=dot(d,sun),s=max(m,0.);
  float az=max(dot(normalize(d.xz+1e-5),normalize(sun.xz)),0.);
  vec3 c=mix(hor,zen,1.-exp(-y*3.4));c=mix(c,warm,exp(-y*7.)*(.35+.65*pow(s,3.))*.8);
  c=mix(c,warm*1.15,glow*.30*exp(-y*5.)*pow(az,2.5)*smoothstep(.45,.05,sun.y));   // the low sun paints its own side of the sky
  c+=sc*(.035*pow(s,8.)+.10*pow(s,64.))*mix(1.,glow,.4);c=mix(vec3(dot(c,vec3(.2,.7,.1))),c,1.12);float A=0.;
  if(aur>0.&&d.y>.02){ // curtains: folded sheets seen from below, green low down, rose at the top
   vec3 au=vec3(0.);for(int b=0;b<3;b++){float fb=float(b);float ang=az_+fb*.9;float fold=(texture2D(cl,vec2(ang*.23+fb*.37,.13+fb*.2)).r-.5)*.62+(texture2D(cl,vec2(ang*.71,.6+fb*.1)).g-.5)*.16;
    float e0=.20+fb*.15+fold,h=(th-e0)/(.26+.12*fb);float ray=.45+.9*texture2D(cl,vec2(ang*2.6+fold*1.5,.3+fb*.11)).a*texture2D(cl,vec2(ang*.9,.8)).g*1.7;
    float body=smoothstep(-.06,.05,h)*exp(-max(h,0.)*2.3)*ray*smoothstep(.36,.60,texture2D(cl,vec2(ang*.16+fb*.3,.45+fb*.21)).r+.10);
    au+=mix(vec3(.05,1.,.42),vec3(.62,.16,.60),smoothstep(.25,1.3,h))*body*(1.-.24*fb);}
   if(aur>1.5)au*=smoothstep(3.14,2.75,abs(az_)); // the picture's two ends meet here
   c+=au*.155*aur*smoothstep(.02,.16,d.y);}
  if(d.y>.01){ // two decks: cumulus low on the horizon, thin cirrus above
   vec2 p=d.xz/(d.y+.12);vec2 q=p*.115;float n=texture2D(cl,q*.5).r*.62+texture2D(cl,q*1.6+.3).r*.28+texture2D(cl,q*5.).a*.14;
   vec2 q2=q+sun.xz*.018;float n2=texture2D(cl,q2*.5).r*.62+texture2D(cl,q2*1.6+.3).r*.28;
   float k=smoothstep(1.-cov*.52-.02,1.-cov*.52+.13,n+.02),lit=clamp(.5+(n-n2)*5.,0.,1.);float thick=smoothstep(0.,.25,n-(1.-cov*.52));
   vec3 cc=mix(mix(zen,hor,.80)*1.02+hor*vec3(.12,.06,.02),sc*.115+mix(hor,warm,.4*glow*az)*.62,lit*(1.-.55*thick));cc+=sc*.05*pow(s,6.)*(1.-thick);
   float f=exp(-1.0/(d.y*9.+.02));float ka=k*.93*smoothstep(.01,.07,d.y)*(1.-over);c=mix(c,mix(hor,cc,f),ka);A=ka;
   float ci=smoothstep(.52,.86,texture2D(cl,vec2(p.x*.05+p.y*.03,p.y*.19)).r+.25*texture2D(cl,p*vec2(.22,.6)).a-.1);c=mix(c,c+mix(hor*.30,sc*.06+warm*.12,.6),ci*.5*smoothstep(.12,.5,d.y)*(1.-over));
   if(over>0.){float b=texture2D(cl,q*.42+.2).r*.6+texture2D(cl,q*1.3).g*.3+texture2D(cl,q*3.7).a*.12,b2=texture2D(cl,(q+sun.xz*.02)*.42+.2).r*.6+texture2D(cl,(q+sun.xz*.02)*1.3).g*.3;
    vec3 lo=mix(zen,hor,.25)*mix(.80,.42,storm),hi=mix(zen,hor,.8)*mix(1.22,1.55,storm)+sc*.20*pow(s,3.);vec3 o=mix(lo,hi,clamp((b-.42)*2.6+(b-b2-.06)*3.,0.,1.));o=mix(hor,o,smoothstep(.0,.28,d.y));c=mix(c,o,over);A=max(A,over);}}
  gl_FragColor=vec4(max(c,0.),1.-A);}`,{uniforms:u,target});
  draw(r,1,SKYFN+`uniform vec3 sun;void main(){gl_FragColor=vec4(sky(vec3(0.,1.,0.),5.)*.6+sky(normalize(vec3(sun.x,.3,sun.z)),6.)*.25+sky(normalize(vec3(-sun.x,.3,-sun.z)),6.)*.25,1.);}`,{uniforms:dq,target:one})};
 const pic={k:'',t:null};let want='';
 // only the sky in use is unpacked; once it is painted into the shared picture its memory is given back
 const load=async()=>{const P=day.photo;want=P?P.k:'';if(!P)return paint();const t=await new T.TextureLoader().loadAsync(PIC[P.k]);if(want!==P.k){t.dispose();return}t.wrapS=T.RepeatWrapping;t.generateMipmaps=false;t.minFilter=T.LinearFilter;pic.k=P.k;pic.t=t;paint();t.dispose();return true};
 const m=new T.Mesh(new T.SphereGeometry(1,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:du,
  vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform sampler2D t,cl;uniform vec3 sun,sc;uniform float night,over,sx;
  float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  void main(){vec3 n=normalize(d);vec2 u=vec2(atan(n.z,n.x*sx)/6.28318+.5,asin(clamp(n.y,0.,1.))/1.570796);vec4 k=textureLod(t,u,0.);vec3 c=k.rgb;if(n.y<0.)c*=mix(1.,.6,smoothstep(0.,-.2,n.y));float s=max(dot(n,sun),0.),op=k.a;
   if(night<.5)c+=sc*(smoothstep(.99985,.99995,s)*18.+.25*pow(s,900.))*(1.-over);
   else{vec3 R=normalize(cross(sun,vec3(0,1,0))),U=cross(R,sun);vec2 q=vec2(dot(n,R),dot(n,U))/.0125;float l=length(q),mo=smoothstep(1.,.93,l)*step(0.,dot(n,sun));float mr=texture2D(cl,q*.13+.31).r*.6+texture2D(cl,q*.3+.1).g*.4;
    c=mix(c,vec3(1.35,1.30,1.16)*mix(.55,1.05,smoothstep(.38,.62,mr))*1.5,mo*mix(1.,.2,over));c+=vec3(.5,.58,.75)*(.10*exp(-max(l-1.,0.)*.9)+.022*exp(-l*.16))*mix(1.,.5,over);
    if(n.y>0.){for(int i=0;i<2;i++){vec3 g=n*(i==0?95.:210.),c0=floor(g);float r=h(c0+float(i)*7.);if(r>.90){vec3 o=vec3(h(c0+1.),h(c0+2.),h(c0+3.))*.6+.2;float e=length(fract(g)-o);float b=pow(fract(r*91.7),5.);c+=mix(vec3(.75,.85,1.),vec3(1.,.86,.7),fract(r*37.))*smoothstep(.13,.0,e)*(i==0?.10+1.0*b:.05+.12*b)*op*op*smoothstep(.02,.25,n.y)*(1.-mo);}}}}
   gl_FragColor=vec4(c,1.);}`}));
 m.frustumCulled=false;m.renderOrder=-10;return{tex:target.texture,day:one.texture,mesh:m,paint,load}}
// the sky is painted once, for the way the beach is best known. Going the other way it is read back mirrored
export const SX={value:1};
export const SKYFN=`uniform sampler2D skyT;uniform float sx;vec3 sky(vec3 d,float lod){return textureLod(skyT,vec2(atan(d.z,d.x*sx)/6.28318+.5,asin(clamp(d.y,0.,1.))/1.570796),lod+1.).rgb;}`;
