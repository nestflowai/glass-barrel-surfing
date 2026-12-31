// Where the reef is at each beach, read by the sea floor under the water and by the surface above it. The maps themselves are in reefmap.js:
// red is how deep it is (metres = 20 * red * red), green how much of it is reef (0 sand, 1 coral).
// Places are counted from the land: x along the ride, z in to the shore, as in tres.js
import * as T from 'three';import {reefMap} from './reefmap.js';import {BOTTOM} from './bottoms.js';
export const RF={rfT:{value:null},rfB:{value:new T.Vector4(0,0,1,1)},rfO:{value:new T.Vector3(1,0,0)}};
// one read of the map. Gives back how much reef there is and how deep it is, for a place in the world
export const REEF=`uniform sampler2D rfT;uniform vec4 rfB;uniform vec3 rfO;vec2 shoreXZ(vec2 p){return vec2(rfO.x*(p.x-rfO.y),p.y-rfO.z);}
 vec2 reef(vec2 p){vec4 a=textureLod(rfT,(shoreXZ(p)-rfB.xy)*rfB.zw,0.);return vec2(a.g,20.*a.r*a.r);}`;
// a beach nobody has measured for us: an even slope, with the rock in patches of a few dozen metres. near: how far out the wave breaks
const edge=(L,x)=>{let i=0;while(i<L.length-2&&x>L[i+1][0])i++;const[a,b]=[L[i],L[i+1]],t=Math.min(1,Math.max(0,(x-a[0])/(b[0]-a[0])));return a[1]+(b[1]-a[1])*t};
// how far a spot is from a line of rocks, such as the foot of a jetty (rocky)
const near_=(L,x,z)=>{let m=1e9;for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],u=b[0]-a[0],v=b[1]-a[1],t=Math.min(1,Math.max(0,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));m=Math.min(m,Math.hypot(x-a[0]-t*u,z-a[1]-t*v))}return m};
const made_=(place,ready)=>{const b=BOTTOM[place],n=128,w=900,px=new Uint8Array(n*n*4),h=(i,j)=>{const s=Math.sin(i*127.1+j*311.7+place.length*7.3)*43758.5453;return s-Math.floor(s)},no=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f*=f*(3-2*f);g*=g*(3-2*g);return(h(i,j)*(1-f)+h(i+1,j)*f)*(1-g)+(h(i,j+1)*(1-f)+h(i+1,j+1)*f)*g};
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i/n*w/34,y=j/n*w/34,v=no(x,y)*.65+no(x*2.3+9,y*2.3)*.35,out=(n-1-j)/n*w-(b.at||0)-(b.edge?edge(b.edge,i/n*w-w/2):b.near||150),d=Math.max(1.5,b.deep+out*b.slope+(no(x*.6+4,y*.6)-.5)*.9),o=(j*n+i)*4;px[o]=Math.min(255,Math.sqrt(d/20)*255);px[o+1]=255*Math.min(1,Math.max(0,b.share+(v-.5)*1.1,b.rocky?1.25-near_(b.rocky,i/n*w-w/2,(j/n-1)*w+(b.at||0))/22+(v-.5)*.6:0));px[o+3]=255}
 setTimeout(ready,0);return{n,px,x0:-w/2,z0:-w+(b.at||0),w,d:w}};
const made={};let M=null;
// a beach's map, ready to read. ver goes up when the picture has been unpacked
export function loadReef(place){let m=made[place];if(m)return m.job;m=made[place]={};m.job=new Promise(ok=>{Object.assign(m,(BOTTOM[place].map?reefMap:made_)(place,()=>{if(m.t)m.t.needsUpdate=true;m.ver++;ok(m)}),{ver:0});const t=m.t=new T.DataTexture(m.px,m.n,m.n);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true});return m.job}
export function useReef(place){loadReef(place);M=made[place];RF.rfT.value=M.t;RF.rfB.value.set(M.x0,M.z0,1/M.w,1/M.d);return M.ver}
// the same read, for the program: c 0 depth in metres, 1 how much reef, at x, z counted from the land
export function reefAt(x,z,c=1){const n=M.n,u=Math.min(n-1.001,Math.max(0,(x-M.x0)/M.w*n-.5)),v=Math.min(n-1.001,Math.max(0,(z-M.z0)/M.d*n-.5)),i=u|0,j=v|0,f=u-i,g=v-j,a=(p,q)=>M.px[((j+q)*n+i+p)*4+c];const r=((a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g)/255;return c?r:20*r*r}
