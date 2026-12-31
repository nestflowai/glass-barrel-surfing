import * as T from 'three';
// bloom, light in the air, filmic colour, a grade for the hour, a little grain and vignette
const RAY=.55;
// one broken pixel, far too bright, below black or not a number at all, would be spread by the glow into a colored flash. It is put right before anything reads it
const OK_='vec3 ok_(vec3 c,float m){float s=c.r+c.g+c.b;if(!(s>-1e4&&s<1e6))return vec3(0.);return clamp(c,vec3(0.),vec3(m));}\n';
export class Post{constructor(r,samples=4){this.r=r;this.s=new T.Scene();this.c=new T.OrthographicCamera(-1,1,1,-1,0,1);this.q=new T.Mesh(new T.PlaneGeometry(2,2));this.q.frustumCulled=false;this.s.add(this.q);
 const o={type:T.HalfFloatType,depthBuffer:false};this.main=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples});this.m=[0,1,2,3,4].map(()=>[new T.WebGLRenderTarget(4,4,o),new T.WebGLRenderTarget(4,4,o)]);
 this.k=0;const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(f,u)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
 this.over=new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 v;uniform sampler2D a;uniform float k;void main(){gl_FragColor=vec4(texture2D(a,v).rgb,k);}',uniforms:{a:{value:null},k:{value:0}},transparent:true,depthTest:false,depthWrite:false});
 this.down=M(OK_+'varying vec2 v;uniform sampler2D a;uniform vec2 p;uniform float th;void main(){vec3 c=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 k=ok_(texture2D(a,v+vec2(x,y)*p*1.5).rgb,14.);c+=k*(x==0?2.:1.)*(y==0?2.:1.)/16.;}float l=max(c.r,max(c.g,c.b));if(th>0.)c*=smoothstep(th,th*2.6,l);gl_FragColor=vec4(c,1.);}',{a:{value:null},p:{value:new T.Vector2()},th:{value:0}});
 this.up=M('varying vec2 v;uniform sampler2D a,b;uniform vec2 p;void main(){vec3 c=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=texture2D(b,v+vec2(x,y)*p).rgb*(x==0?2.:1.)*(y==0?2.:1.)/16.;gl_FragColor=vec4(texture2D(a,v).rgb+c*.85,1.);}',{a:{value:null},b:{value:null},p:{value:new T.Vector2()}});
 // light you can see in the air: the bright sky around a low sun, smeared away from it at a quarter of the size. Whatever stands in front, lip or surfer, cuts a gap in it
 this.ry=new T.WebGLRenderTarget(4,4,o);this.fx={ray:1,grade:1};this.ray=M('varying vec2 v;uniform sampler2D a;uniform vec2 su,ar;void main(){vec2 d=(su-v)*.86/20.;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec2 q=v+d*j;vec3 c=vec3(0.);float w=1.;for(int i=0;i<20;i++){float k=smoothstep(.62,.0,length((q-su)*ar));c+=min(texture2D(a,clamp(q,.002,.998)).rgb,vec3(3.))*k*w;w*=.955;q+=d;}gl_FragColor=vec4(c/13.,1.);}',{a:{value:null},su:{value:new T.Vector2()},ar:{value:new T.Vector2(1,1)}});
 this.fin=M(OK_+`varying vec2 v;uniform sampler2D a,b,mist,rt;uniform vec3 rc,gs,gh;uniform float gk;uniform float t,wet,fl,exp_,flip;uniform vec2 asp;uniform mat4 pvp;uniform vec3 cp,cx,cy,cz;uniform vec4 who;uniform float mb,py,cut;
 vec3 aces(vec3 x){x=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);x=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*x;
  // deep teal falls outside what a screen can show. Cutting it off there prints hard-edged patches on the sea, so it is eased in instead
  float l=max(dot(x,vec3(.2126,.7152,.0722)),1e-4),m=min(x.r,min(x.g,x.b))/l,k=.05+.16*log(1.+exp((m-.05)/.16));return clamp(l+(x-l)*(1.-k)/max(1.-m,.02),0.,1.);}
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 u=v;float wd=0.;if(flip>.5)u.x=1.-u.x;
  if(wet>.01)for(int k=0;k<2;k++){vec2 g=v*asp*(k==0?7.:13.),i=floor(g),f=fract(g)-.5;float r=h(i+float(k)*7.);if(r>1.-.13*wet){vec2 o=(vec2(h(i+3.),h(i+5.))-.5)*.5;vec2 e=(f-o)*vec2(1.,.8);float l=length(e),R=.04+.11*h(i+9.)*h(i+4.);l*=1.+.10*sin(atan(e.y,e.x)*2.+h(i+2.)*6.)+.05*sin(atan(e.y,e.x)*3.+h(i)*6.);float q=smoothstep(R,R*.35,l);u-=e*q*.55*wet;wd=max(wd,q*(.5+.5*smoothstep(0.,R,e.y+R*.4)));}}
  vec3 c;
  // what rushes past the camera smears, the way it does on film. The surfer it follows stays sharp
  if(mb>.001){vec2 e=u*2.-1.;vec3 d=normalize(cz+cx*e.x+cy*e.y);float h_=d.y<-.004?min((cp.y-py)/-d.y,500.):500.;vec4 q=pvp*vec4(cp+d*h_,1.);vec2 vl=(q.xy/q.w*.5+.5-u)*mb;vl*=smoothstep(.75,1.5,length((u-who.xy)/who.zw));float ln=length(vl);vl*=min(1.,.022/max(ln,1e-5));
   if(ln>.0006){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));c=vec3(0.);for(int i=0;i<8;i++)c+=ok_(textureLod(a,clamp(u+vl*((float(i)+j)/8.-.5),.0015,.9985),0.).rgb,3.2);c/=8.;}else c=ok_(textureLod(a,u,0.).rgb,60.);}else c=ok_(textureLod(a,u,0.).rgb,60.);
  float al=1.;if(cut>.5){al=clamp(textureLod(a,u,0.).a,0.,1.);c/=max(al,.02);}else c+=texture2D(b,u).rgb*.075;if(cut<.5&&rc.r+rc.g>.001)c+=texture2D(rt,u).rgb*rc;c=mix(c,vec3(.75,.85,.92)*1.3,fl);
  c*=exp_*1.14*(1.-.20*pow(length((v-.5)*vec2(.9,1.))*1.32,2.6));c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);
  c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));
  // the grade: shadows lean cool, highlights take the color of the sun, and black is really black
  {float g_=dot(c,vec3(.25,.6,.15));c+=(gs*pow(1.-g_,3.)*smoothstep(0.,.12,g_)+gh*g_*g_)*gk;c=mix(c,c*c*(3.-2.*c),.16*gk);}
  c+=(h(v*917.+fract(t))-.5)*.014;gl_FragColor=vec4(clamp(c,0.,1.)*al,al);}`,{a:{value:null},b:{value:null},mist:{value:null},rt:{value:null},rc:{value:new T.Vector3()},gs:{value:new T.Vector3()},gh:{value:new T.Vector3()},gk:{value:1},t:{value:0},wet:{value:0},fl:{value:0},exp_:{value:1},flip:{value:0},pvp:{value:new T.Matrix4()},cp:{value:new T.Vector3()},cx:{value:new T.Vector3()},cy:{value:new T.Vector3()},cz:{value:new T.Vector3()},who:{value:new T.Vector4(.5,.5,.1,.2)},mb:{value:0},cut:{value:0},py:{value:0},asp:{value:new T.Vector2(1,1)}})}
 // one picture of the last moment, laid over the new one while it fades: a change underneath is never seen
 snap(){const w=this.main.width,h=this.main.height;if(!this.old)this.old=new T.WebGLRenderTarget(4,4,{depthBuffer:false});if(this.old.width!==w||this.old.height!==h)this.old.setSize(w,h);if(!this.fin.uniforms.a.value)return;this.pass(this.fin,this.old);this.over.uniforms.a.value=this.old.texture;this.k=1}
 // where the camera was one picture ago, so that the last pass knows what moved and how far
 move(cam,at,py,dt){const F=this.fin.uniforms,v=this.vp||(this.vp=new T.Matrix4()),q=this.v3||(this.v3=new T.Vector3());cam.updateMatrixWorld();const far=q.copy(cam.position).distanceTo(F.cp.value);F.pvp.value.copy(v);v.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  const e=cam.matrixWorld.elements,ty=Math.tan(cam.fov*Math.PI/360),tx=ty*cam.aspect;F.cp.value.copy(cam.position);F.cx.value.set(e[0],e[1],e[2]).multiplyScalar(tx);F.cy.value.set(e[4],e[5],e[6]).multiplyScalar(ty);F.cz.value.set(-e[8],-e[9],-e[10]);F.py.value=py;
  const d=Math.max(1,at.distanceTo(cam.position));q.copy(at).project(cam);F.who.value.set(q.x*.5+.5,q.y*.5+.5,.95/(d*tx),1.15/(d*ty));F.mb.value=this.blur===false||far>1.5||dt<=0?0:.12*Math.min(1,.0167/dt)}
 samples(n){if(this.main.samples!==n){this.main.samples=n;this.main.dispose()}}
 size(w,h){this.main.setSize(w,h);let a=w>>1,b=h>>1;for(const m of this.m){a=Math.max(2,a);b=Math.max(2,b);m[0].setSize(a,b);m[1].setSize(a,b);a>>=1;b>>=1}this.ry.setSize(this.m[2][0].width,this.m[2][0].height);this.ray.uniforms.ar.value.set(Math.min(1.6,w/h),1);this.fin.uniforms.asp.value.set(w/h*1.6,1.6)}
 // the mood of the hour: where the sun stands on the picture, and what it does to the colors
 mood(day,cam){const F=this.fin.uniforms,v=this.sv||(this.sv=new T.Vector4()),y=day.sun.y,ov=Math.min(1,day.over||0),low=1-Math.min(1,Math.max(0,(y-.10)/.38)),dk=day.night?.35:1;
  v.set(cam.position.x+day.sun.x*4e3,cam.position.y+y*4e3,cam.position.z+day.sun.z*4e3,1).applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix);let k=0;if(v.w>0){const x=v.x/v.w*.5+.5,z=v.y/v.w*.5+.5,o=Math.max(0,-x,x-1,-z,z-1);this.ray.uniforms.su.value.set(x,z);k=Math.max(0,1-o/.35)}
  k*=this.fx.ray*(.25+.75*low)*(1-ov)*(day.night?0:1);this.rk=k;const c=day.sunColor,m=Math.max(c.r,c.g,c.b,1e-3);F.rc.value.set(c.r/m,c.g/m,c.b/m).multiplyScalar(RAY*k);
  const g=low*(1-ov);F.gs.value.set(-.016-.022*g,.002-.004*g,.018+.022*g);F.gh.value.set(.012+.050*g,.006+.012*g,-.010-.040*g);F.gk.value=this.fx.grade*dk*(1-.5*ov)}
 pass(m,to){this.q.material=m;this.r.setRenderTarget(to);this.r.render(this.s,this.c)}
 render(sc,cam){const r=this.r;r.toneMapping=T.NoToneMapping;r.setRenderTarget(this.main);r.render(sc,cam);let s=this.main;
  this.m.forEach((m,i)=>{this.down.uniforms.a.value=s.texture;this.down.uniforms.p.value.set(1/s.width,1/s.height);this.down.uniforms.th.value=i?0:1.05;this.pass(this.down,m[0]);s=m[0]});
  let u=this.m[4][0];for(let i=3;i>=0;i--){this.up.uniforms.a.value=this.m[i][0].texture;this.up.uniforms.b.value=u.texture;this.up.uniforms.p.value.set(1/u.width,1/u.height);this.pass(this.up,this.m[i][1]);u=this.m[i][1]}
  if(this.rk>.01){this.ray.uniforms.a.value=this.m[1][0].texture;this.pass(this.ray,this.ry)}this.fin.uniforms.rt.value=this.ry.texture;this.fin.uniforms.a.value=this.main.texture;this.fin.uniforms.b.value=u.texture;this.pass(this.fin,null);if(this.k>0){this.over.uniforms.k.value=this.k;r.autoClear=false;this.pass(this.over,null);r.autoClear=true}}}
