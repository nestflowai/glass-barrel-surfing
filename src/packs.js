// Beaches that load on their own. Each is one small file in the folder beaches, next to the page, made from src/beaches/<name>.js by build.mjs.
// The page opens without them. The first time one is picked its file is fetched, and then it stays. A script tag works from a website, a private link and a page opened by double click.
import {InstancedMesh,InstancedBufferAttribute,SphereGeometry,CapsuleGeometry,PlaneGeometry,Color,Vector2,Vector4,BufferGeometry,Float32BufferAttribute,BoxGeometry,CylinderGeometry,ConeGeometry,IcosahedronGeometry,Vector3,Quaternion,Euler,Matrix4,Mesh,ShaderMaterial,DoubleSide,AdditiveBlending} from 'three';
// the parts of three.js such a file may use. It gets the page's own, so nothing is loaded twice. Add a name here when a new beach needs one more
self.GB_THREE={InstancedMesh,InstancedBufferAttribute,SphereGeometry,CapsuleGeometry,PlaneGeometry,Color,Vector2,Vector4,BufferGeometry,Float32BufferAttribute,BoxGeometry,CylinderGeometry,ConeGeometry,IcosahedronGeometry,Vector3,Quaternion,Euler,Matrix4,Mesh,ShaderMaterial,DoubleSide,AdditiveBlending};
export const PACKED=['silverdragon','riyue','sebastian','lobos','chicama','uluwatu','kumari','cloud9','cloudbreak','tsurigasaki','nazare','noronha','skeletonbay','gland','bells'],DIR='beaches/',PACK={};// name: {height(x,z,nz,fb), coast(x), ring, build(K)}
self.GB_BEACH=(k,p)=>{PACK[k]=p};
const on={};
// null when the beach is ready to use, otherwise a promise. A file that doesn't come within 20 seconds counts as missing, and the next try starts over
export const need=k=>!PACKED.includes(k)||PACK[k]?null:on[k]||(on[k]=new Promise((ok,no)=>{const s=document.createElement('script'),end=f=>{clearTimeout(t);on[k]=null;PACK[k]?ok():(s.remove(),no(new Error('beach '+k)))},t=setTimeout(end,20000);s.src=DIR+k+'.js';s.onload=s.onerror=end;document.head.append(s)}));
