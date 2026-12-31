// Sunlight, folded by the ripples into a moving net of bright lines, and the surfer's own shadow in the water.
// The net is a picture worked out once from how light bends through a rippled surface (tools/bake_caustic.py). It tiles, and its average is 1, so far away it fades into plain light.
import * as T from 'three';import pic from './pic/caustic.webp';
export const LU={cauT:{value:null},cauL:{value:0},shT:{value:null},shM:{value:new T.Matrix4()},shK:{value:0},uwK:{value:0},uwS:{value:new T.Vector3(0,1,0)},lt:{value:0},bnc:{value:new T.Color(0,0,0)},wy:{value:0}};
export async function loadCaustics(){const t=await new T.TextureLoader().loadAsync(pic);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=T.NoColorSpace;t.anisotropy=4;LU.cauT.value=t}
// p: metres on the floor, l: how soft (0 sharp). One tile is about four and a half metres
export const CAU=`uniform sampler2D cauT;
 vec3 cau(vec2 p,float t,float l){vec2 q=p*.215,w=.022*vec2(sin(q.y*8.+t*1.1),cos(q.x*7.-t*.9));
  vec3 a=textureLod(cauT,q+w+t*vec2(.021,.012),l).rgb,b=textureLod(cauT,mat2(.80,.60,-.60,.80)*q*.83-w.yx+t*vec2(-.016,.019)+.37,l).rgb;
  return mix(min(a,b)*8.4,vec3(1.),smoothstep(3.,6.,l));}`;
// how much sun reaches a point: 1 lit, 0 in the surfer's shadow. r: how soft its edge is, in metres
export const SHW=`float ign_(){return 6.2832*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));}
 const vec2 SP_[10]=vec2[10](vec2(-0.6605,-0.1169),vec2(0.6258,-0.3979),vec2(0.8659,0.3165),vec2(-0.9011,0.3716),vec2(0.2236,0.0000),vec2(-0.2856,0.2616),vec2(0.0437,-0.4981),vec2(0.3599,0.4695),vec2(-0.2095,0.7785),vec2(-0.3990,-0.7687));
 uniform highp sampler2DShadow shT;uniform mat4 shM;uniform float shK;
 float shw(vec3 p,float r,float n){if(shK<.01)return 1.;vec3 c=(shM*vec4(p,1.)).xyz;vec2 e=abs(c.xy-.5);if(max(e.x,e.y)>.5||c.z<0.)return 1.;c.z=min(c.z,.9995)-.004;r*=.294;float s=0.;vec2 n0=vec2(cos(n),sin(n));mat2 m_=mat2(n0,-n0.y,n0.x)*r;
  for(int i=0;i<10;i++){if(i==4&&(s<.001||s>3.999)){s*=2.5;break;}s+=texture(shT,vec3(c.xy+m_*SP_[i],c.z));} // four looks first. Only at the edge of the shadow are more needed
  return mix(1.,s/10.,shK*smoothstep(.5,.42,max(e.x,e.y)));}`;
// the same light on the surfer and the board: a net of it over their backs when they are under, and a softer one thrown up from the water when they are not
const done=new WeakSet();
export function lightUp(root){root.traverse(o=>{for(const m of o.isMesh?[o.material].flat():[]){if(!m||!m.isMeshStandardMaterial||done.has(m))continue;done.add(m);const f0=m.onBeforeCompile,k0=m.customProgramCacheKey.bind(m);
 m.onBeforeCompile=(s,r)=>{f0&&f0.call(m,s,r);for(const k of ['cauT','uwK','uwS','lt','bnc','wy'])s.uniforms[k]=LU[k];
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uwK,lt,wy;uniform vec3 uwS,bnc;'+CAU).replace('#include <aomap_fragment>',`{mat3 iq_=transpose(mat3(viewMatrix));vec3 wq_=cameraPosition-iq_*vViewPosition,nq_=iq_*normal;
   if(uwK>.5){vec3 cq_=cau(wq_.xz+uwS.xz/uwS.y*(wy-wq_.y),lt,1.2);cq_=mix(vec3(1.),cq_,.92);reflectedLight.directDiffuse*=cq_*vec3(1.5,1.9,1.8);reflectedLight.indirectDiffuse*=vec3(.62,.80,.78);reflectedLight.directSpecular*=cq_*.25;reflectedLight.indirectSpecular*=.25; // no wet shine under water: there is no edge between water and skin for light to bounce off
    #ifdef USE_CLEARCOAT
    clearcoatSpecularDirect*=.05;clearcoatSpecularIndirect*=.05;
    #endif
    }
   else if(bnc.g>.001){vec3 cq_=cau(wq_.xz*1.5+nq_.xz*.7+wq_.y*vec2(.5,.8),lt*1.7,2.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*RECIPROCAL_PI*bnc*max(cq_-.45,0.)*smoothstep(.35,-.65,nq_.y)*exp(-max(wq_.y-wy,0.)*.9);}}
  #include <aomap_fragment>`)};m.customProgramCacheKey=()=>k0()+'cau';m.needsUpdate=true}})}
