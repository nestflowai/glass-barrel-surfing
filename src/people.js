// The people on the sand: pictures of our own surfers in their own clothes (src/pic/people.webp, 16 of them), one flat card each that turns to the camera.
// The light, the haze and the night are the beach's own. One draw for a whole crowd.
import * as T from 'three';
const quad=new T.PlaneGeometry(1,1).translate(0,.5,0);
export function makePeople(tx,mat){
 const m=mat(`attribute vec4 q;attribute vec3 k;uniform vec3 sun;void main(){vec3 b=instanceMatrix[3].xyz;b=(modelMatrix*vec4(b,1.)).xyz;vec3 to=cameraPosition-b;vec3 f=normalize(vec3(to.x,0.,to.z)),R=vec3(f.z,0.,-f.x);
  float s=q.y;wp=b+R*position.x*.86*s*q.z+vec3(0.,(position.y*(1.-q.w)*2.04)*s,0.);float c=abs(q.x)-1.;vu=vec2((mod(c,8.)+.5+position.x*sign(q.x)*.97)/8.,(1.-floor(c/8.)+q.w+position.y*(1.-q.w))/2.);vc=k;nn=normalize(f+vec3(0.,.45,0.)+R*position.x*1.6);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 `uniform sampler2D ppl;void main(){vec4 a=texture2D(ppl,vu);float al=clamp((a.a-.5)/max(fwidth(a.a),.1)+.5,0.,1.);if(al<.3)discard;vec3 c=lit(a.rgb*vc,normalize(nn),1.);hz(c);gl_FragColor=vec4(c,al);}`,{side:T.DoubleSide});
 m.uniforms=Object.assign(m.uniforms,{ppl:{value:tx.snap.people}});m.alphaToCoverage=true;
 // each one: x, y, z, size, which picture (0 to 15), sitting or not, how dark the skin is
 return(L,grp,rnd)=>{const q=[],k=[],I=new T.InstancedMesh(quad.clone(),m,L.length),M=new T.Matrix4();L.sort((a,b)=>a[2]-b[2]).forEach(([x,y,z,s,c,sit,d],i)=>{M.makeTranslation(x,y,z);I.setMatrixAt(i,M);q.push((rnd()<.5?-1:1)*(c+1),s,.94+.14*rnd(),sit?.52:0);k.push(d*1.6,d*1.55,d*1.5)});
  I.geometry.setAttribute('q',new T.InstancedBufferAttribute(new Float32Array(q),4));I.geometry.setAttribute('k',new T.InstancedBufferAttribute(new Float32Array(k),3));I.frustumCulled=false;grp.add(I)}}
