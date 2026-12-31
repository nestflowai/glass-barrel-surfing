// The real land behind Teahupo'o, and the real far skyline of every beach. Heights are measured, in metres, in the beach's own axes:
// x along the ride, z in to the shore. Nothing here is scaled, so distance, height and outline are right from the water.
import * as T from 'three';
import {TEA,TEA_COAST,FAR} from './landdata.js';import {DRING} from './devdata.js';FAR.devereux=DRING;import {TRING} from './tresdata.js';FAR.trespalmas=TRING;import {PRING} from './pipedata.js';FAR.pipeline=PRING;
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
let H=null;const cub=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
const raw=(x,z)=>{if(!H)H=new Uint16Array(bytes(TEA.h).buffer);const u=(x-TEA.x0)/TEA.st,v=(z-TEA.z0)/TEA.st,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,n=TEA.nx,m=TEA.nz;if(i<1||j<1||i>n-3||j>m-3)return 0;const r=k=>{const o=(j+k)*n+i;return cub(H[o-1],H[o],H[o+1],H[o+2],f)};return Math.max(0,cub(r(-1),r(0),r(1),r(2),g)/20)};
// how far in the waterline is: about 700 m off the side you start from, 320 m at its nearest
export const teaCoast=x=>{const u=Math.min(TEA_COAST.length-1.001,Math.max(0,(x+1000)/40)),i=Math.floor(u),f=u-i,a=k=>TEA_COAST[Math.min(TEA_COAST.length-1,Math.max(0,i+k))],s=k=>(a(k-1)+2*a(k)+a(k+1))/4;return s(0)*(1-f)+s(1)*f};
export const teaHeight=(x,z,nz,fb)=>{const h=raw(x,z),in_=ss(-1000,-900,x)*(1-ss(900,1080,x)),wl=z-teaCoast(x);
 const far=h>.6?h:-3; // beyond the village: only what was measured
 let y=-1.7+ss(-34,14,wl)*3.6+(nz(x*.35,z*.35)-.5)*.14*ss(0,8,wl)+ss(14,40,wl)*.9;y+=Math.max(0,h-3)*ss(20,110,wl);
 y=far+(y-far)*in_;
 // the measurements are 30 m apart, so the sharp fins and gullies between them are added back, only where it is steep
 if(h>40){const k=ss(40,220,h),r=1-Math.abs(2*nz(x*.0125+z*.004,z*.0085-x*.003)-1),r2=1-Math.abs(2*nz(x*.031+7,z*.021+x*.008)-1);y+=k*((r*r-.4)*46+(r2-.5)*20)+(fb(x*.02,z*.02)-.5)*16}
 return y};
// a fan of triangles seen from the wave: fine near, coarse far, about the same size on screen everywhere
export const teaFan=(ground,mask,nx=620,ny=205)=>{const X0=-120,Z0=-200,pos=[],col=[],uv=[],ix=[];for(let j=0;j<=ny;j++){const d=330*Math.pow(9300/330,Math.pow(j/ny,.86));for(let i=0;i<=nx;i++){const a=(-14+160*i/nx)*Math.PI/180,x=X0+Math.cos(a)*d,z=Z0+Math.sin(a)*d;pos.push(x,ground(x,z),z);uv.push(x,z);col.push(...mask(x,z))}}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if(Math.max(pos[a*3+1],pos[b*3+1],pos[a*3+4],pos[b*3+4])<-1)continue;ix.push(a,a+1,b,b,a+1,b+1)}return{pos,col,uv,ix}};
// everything farther off than the modelled land, as an outline on the horizon. It follows the camera, so it never comes closer.
// It is measured from the water, so it fades away as the camera climbs for the opening shot
export const farRing=(k,U,HAZE,own)=>{const f=own||FAR[k];if(!f)return null;const e=bytes(f[1]),d=bytes(f[2]),n=e.length,D=i=>{let s=0,w=0;for(let j=-6;j<7;j++){const q=(i+j+n)%n;if(e[q]){s+=d[q];w++}}return w?s/w:d[i%n]},R=9600,lo=k==='trespalmas'?-60:-6,P=[],C=[],I=[];for(let i=0;i<=n;i++){const a=i%n*.5*Math.PI/180,y=Math.tan(e[i%n]/40*Math.PI/180)*R;for(const t of[0,1]){P.push(Math.cos(a)*R,t?y+2:lo,Math.sin(a)*R);C.push(D(i)*250,t)}if(i<n&&(e[i%n]||e[(i+1)%n])){const q=i*2;I.push(q,q+2,q+1,q+1,q+2,q+3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('far',new T.Float32BufferAttribute(C,2));g.setIndex(I);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,vertexShader:'attribute vec2 far;varying vec2 v;void main(){v=far;vec4 w=vec4(position.x*sign(modelMatrix[0][0])+cameraPosition.x,position.y,position.z+cameraPosition.z,1.);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'precision highp float;varying vec2 v;uniform vec3 sun,sc,amb;'+HAZE+'void main(){vec3 c=vec3(.050,.085,.045)*(sc*.318*(.35+.4*max(sun.y,0.))+amb);float d=max(v.x,4000.);c=mix(c,fogC,min(.93,1.-exp(-d*fogK*.42)));gl_FragColor=vec4(c,1.-smoothstep(28.,95.,cameraPosition.y));if(gl_FragColor.a<.01)discard;}'}));m.frustumCulled=false;m.renderOrder=-1;return m};
