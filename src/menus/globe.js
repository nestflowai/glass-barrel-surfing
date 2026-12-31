// The world on the location page, drawn on one canvas that fills the screen. The Earth picture is a ball in the shader, so it can sit anywhere and be any size.
// Pictures: NASA Blue Marble with sea floor, and NASA city lights at night.
export function makeGlobe(canvas,art,onready){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return null;
 const vertex=`#version 300 es
 in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
 const fragment=`#version 300 es
 precision highp float;out vec4 o;uniform sampler2D day,night,hill,sea_;uniform mat3 m;uniform vec3 sun;uniform vec2 c,size;uniform float r;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 vec3 stars(vec2 p){vec2 g=floor(p/3.),f=fract(p/3.)-.5;float h=hash(g);return h>.9976?vec3(.75,.85,1.)*exp(-dot(f,f)*14.)*(.25+.75*hash(g+7.)):vec3(0.);}
 void main(){
  vec2 q=(gl_FragCoord.xy-c)/r;float d=dot(q,q),l=sqrt(d),e=1.5/r;
  vec3 deep=mix(vec3(.004,.012,.020),vec3(.008,.030,.046),gl_FragCoord.y/size.y);
  float side=clamp(dot(normalize(vec3(q,.25)),sun)*.7+.42,0.,1.);
  vec3 air=vec3(.30,.66,.92);
  float h=max(l-1.,0.);vec3 space=deep+stars(gl_FragCoord.xy)+air*side*(exp(-h*26.)*.62+exp(-h*7.)*.13);
  if(l>1.+e){o=vec4(pow(space,vec3(.4545)),1.);return;}
  vec3 n=vec3(q,sqrt(max(0.,1.-d))),w=m*n;
  vec2 u=vec2(atan(w.x,w.z)/6.2831853+.5,.5-asin(clamp(w.y,-1.,1.))/3.14159265);
  vec2 dx=dFdx(u),dy=dFdy(u);if(abs(dx.x)>.5)dx.x-=sign(dx.x);if(abs(dy.x)>.5)dy.x-=sign(dy.x);
  vec3 t=textureGrad(day,u,dx,dy).rgb;float sea=smoothstep(.35,.65,textureGrad(sea_,u,dx,dy).r);
  // hills catch the light
  vec2 s=vec2(1./1400.,1./700.);float a=textureGrad(hill,u,dx,dy).r,ax=textureGrad(hill,u+vec2(s.x,0.),dx,dy).r-a,ay=textureGrad(hill,u-vec2(0.,s.y),dx,dy).r-a;
  vec3 east=normalize(vec3(w.z,0.,-w.x)+1e-5),north=cross(w,east);
  vec3 wn=normalize(w-(east*ax+north*ay)*9.*(1.-sea)),ws=m*sun;
  float lit=dot(wn,ws),flat_=dot(w,ws),dayk=smoothstep(-.10,.30,flat_);
  vec3 land=pow(t,vec3(1.85))*vec3(1.75,1.55,1.28)*1.5,ocean=vec3(.004,.040,.085)+vec3(.015,.34,.42)*pow(max(t.b-.10,0.),1.5)*2.1;
  vec3 col=mix(land,ocean,sea)*(max(lit,0.)*1.45+.10)*dayk;
  vec3 half_=normalize(sun+vec3(0.,0.,1.));col+=vec3(1.,.90,.72)*(pow(max(dot(n,half_),0.),70.)*.10+pow(max(dot(n,half_),0.),9.)*.05)*sea*dayk;
  col+=mix(vec3(.010,.022,.040),vec3(0.),dayk)*(.6+t*2.);
  float lights=textureGrad(night,u,dx,dy).r;col+=vec3(1.,.62,.28)*pow(lights,1.7)*2.6*(1.-smoothstep(-.16,.10,flat_));
  col+=vec3(.9,.34,.12)*smoothstep(-.14,.02,flat_)*(1.-smoothstep(.02,.18,flat_))*.012;
  float rim=pow(1.-n.z,2.6);col=mix(col,air*(.04+.95*side),rim*.72);
  col=col/(1.+col*.32);o=vec4(pow(mix(space,col,1.-smoothstep(1.-e,1.+e,l)),vec3(.4545)),1.);
 }`;
 const shader=(kind,text)=>{const s=gl.createShader(kind);gl.shaderSource(s,text);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(prog);gl.useProgram(prog);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const p=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
 const at=k=>gl.getUniformLocation(prog,k),U={m:at('m'),sun:at('sun'),c:at('c'),r:at('r'),size:at('size')},aniso=gl.getExtension('EXT_texture_filter_anisotropic');
 let left=4;const dead={v:false};
 [['day','day'],['night','night'],['hill','hill'],['sea','sea_']].forEach(([k,name],i)=>{gl.uniform1i(at(name),i);const im=new Image();im.onload=()=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);if(!--left)onready()};im.src=art[k]});
 canvas.addEventListener('webglcontextlost',()=>{dead.v=true});
 const D=Math.PI/180;
 return{get ready(){return!left&&!dead.v},
  // where a place on Earth lands on the page, in CSS pixels. front is above 0 on the side you can see
  spot(V,lat,lon){const a=lat*D,b=(lon-V.lon)*D,t=V.lat*D,x=Math.cos(a)*Math.sin(b),y=Math.sin(a)*Math.cos(t)-Math.cos(a)*Math.cos(b)*Math.sin(t),z=Math.sin(a)*Math.sin(t)+Math.cos(a)*Math.cos(b)*Math.cos(t);return{x:V.x+x*V.r,y:V.y-y*V.r,front:z}},
  draw(V,w,h,dpr){if(left||dead.v)return;const W=Math.round(w*dpr),H=Math.round(h*dpr);if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}gl.viewport(0,0,W,H);
   const cl=Math.cos(V.lon*D),sl=Math.sin(V.lon*D),ct=Math.cos(V.lat*D),st=Math.sin(V.lat*D);
   gl.uniformMatrix3fv(U.m,false,[cl,0,-sl,-sl*st,ct,-cl*st,sl*ct,st,cl*ct]);
   const s=[-.62,.44,.62],n=Math.hypot(...s);gl.uniform3f(U.sun,s[0]/n,s[1]/n,s[2]/n);
   gl.uniform2f(U.size,W,H);gl.uniform2f(U.c,V.x*dpr,H-V.y*dpr);gl.uniform1f(U.r,V.r*dpr);gl.drawArrays(gl.TRIANGLES,0,3)}}}
