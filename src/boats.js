// The boats that wait in the channel, modelled point by point with the shade in their corners baked in. boats.bin.gz holds the points as steps from one to the next.
import * as T from 'three';import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js';import file from './boats.bin.gz';
const M={skiff0:[4879,16011],skiff1:[5040,16995],skiff2:[3834,12429],jukung0:[4281,14349],jukung1:[4281,14349],speed:[6893,21033],cruiser:[9829,31299],wood:[12736,40101],tower:[9167,21240]};
let G=null;
const open=()=>{if(G)return G;G={};const b=gunzipSync(file);let o=0;
 for(const k in M){const [n,m]=M[k],un=v=>v&1?-(v+1)/2:v/2,A=[];
  for(let a=0;a<9;a++){const w=a<3,V=new Float32Array(n);let s=0;for(let i=0;i<n;i++){s+=un(b[o+i]+(w?b[o+n+i]*256:0));V[i]=s}o+=w?2*n:n;A.push(V)}
  const pack=(a,f)=>{const R=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)R[i*3+k]=f(A[a+k][i]);return new T.BufferAttribute(R,3)};
  const I=new Uint16Array(m);let top=-1;for(let i=0;i<m;i++){I[i]=top+1-(b[o+i]+b[o+m+i]*256);if(I[i]>top)top=I[i]}o+=2*m;
  const g=new T.BufferGeometry();g.setAttribute('position',pack(0,v=>v/100));g.setAttribute('normal',pack(3,v=>v/15));g.setAttribute('color',pack(6,v=>(v/85)**2));g.setIndex(new T.BufferAttribute(I,1));G[k]=g}
 return G};
// 'skiff' and 'jukung' come in a few colors, taken in turns
export const boatShape=(k,turn=0)=>{const g=open();if(g[k])return g[k];const L=Object.keys(g).filter(n=>n.startsWith(k));return g[L[turn%L.length]]};
