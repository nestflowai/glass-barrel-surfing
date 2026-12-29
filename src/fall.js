// Rain and snow: a box of drops that follows the camera. All motion happens on the graphics card.
import * as T from 'three';
export function makeFall(day){const n=4200,g=new T.InstancedBufferGeometry(),s=new Float32Array(n*4);for(let i=0;i<n*4;i++)s[i]=Math.random();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('s',new T.InstancedBufferAttribute(s,4));g.instanceCount=n;
 const U={t:{value:0},snow:{value:0},gale:{value:0},col:{value:day.fog},sc:{value:day.sunColor},cv:{value:new T.Vector3()}};
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,vertexShader:`attribute vec4 s;uniform float t,snow,gale;uniform vec3 cv;varying vec2 q;varying float a;
  void main(){float b=1.;vec3 B=snow>.5?vec3(15.,9.,15.):vec3(17.,10.,17.);vec3 vel=snow>.5?vec3(-1.1,-1.5-s.w*.8,-1.6):vec3(-.5-6.5*gale,-8.5-3.*s.w,-.8-4.*gale);vec3 p=s.xyz*B+vel*t;if(snow>.5)p.xz+=vec2(sin(t*.9+s.w*40.),cos(t*.7+s.w*60.))*.35;
   vec3 c=cameraPosition;p=c+mod(p-c,B)-B*.5;vec3 rel=vel-cv*(snow>.5?.35:.6);vec4 v=viewMatrix*vec4(p,1.);vec3 d=normalize((viewMatrix*vec4(rel,0.)).xyz);q=vec2(position.x,position.y*2.-1.);
   if(snow>.5){float r=.010+.016*s.w;v.xy+=vec2(position.x,q.y)*r;}else{vec3 side=normalize(cross(d,normalize(v.xyz)));float w0=.0030+.0012*gale,w1=max(w0,-v.z*.0011);b=w0/w1;v.xyz+=side*position.x*w1+d*position.y*mix(.30,.46,gale);}
   a=b*smoothstep(.5,1.6,-v.z)*smoothstep(8.5,4.,-v.z);gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying vec2 q;varying float a;uniform vec3 col,sc;uniform float snow;void main(){float k=snow>.5?smoothstep(1.,.3,length(q)):max(0.,1.-q.x*q.x)*max(0.,1.-q.y*q.y)*.46;gl_FragColor=vec4((col*(snow>.5?1.7:2.1)+sc*.15),k*a*(snow>.5?.9:1.));}`}));
 m.frustumCulled=false;m.renderOrder=6;m.visible=false;return{mesh:m,U}}
