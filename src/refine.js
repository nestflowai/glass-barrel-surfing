// Rounds off a person. The models are kept small, so an arm was a tube with sixteen flat sides and its outline showed every corner.
// Here every edge that is long or bends gets a new point in its middle, lifted onto the curve that the two ends' own directions ask for. Done once, when a person loads.
import * as T from 'three';
const key=(p,i)=>Math.round(p.getX(i)*2e4)+'_'+Math.round(p.getY(i)*2e4)+'_'+Math.round(p.getZ(i)*2e4);
// extra: more sets of numbers for the same points (another resting shape, other bones). Returns the same sets for the new points
export function refine(g,{passes=2,len=.016,bend=.00028,skip=null,parts=null,extra={},rims=true}={}){
 const at={...g.attributes};for(const k in extra)at['x:'+k]=extra[k];const mp={};for(const k in g.morphAttributes)mp[k]=g.morphAttributes[k];mp.position&&mp.position.forEach((a,i)=>at['mp'+i]=a);mp.normal&&mp.normal.forEach((a,i)=>at['mn'+i]=a);
 const pairs=[];for(const k in at)if(k.endsWith('skinIndex'))pairs.push([k,k.replace('skinIndex','skinWeight')]);const isPair=new Set(pairs.flat());
 let n=at.position.count;const cap=n*14,D={},S={};for(const k in at){const a=at[k];S[k]=a.itemSize;const v=isPair.has(k)&&k.endsWith('skinIndex')?new Uint16Array(cap*a.itemSize):new Float32Array(cap*a.itemSize);for(let i=0;i<n;i++)for(let c=0;c<a.itemSize;c++)v[i*a.itemSize+c]=a.getComponent(i,c);D[k]=v}
 const alts=Object.keys(at).filter(k=>k==='position'||k.startsWith('x:position'));
 // one direction for every place on the skin, seams included
 const id=new Int32Array(cap),mp_=new Map();let M=0;const nn=[];for(let i=0;i<n;i++){const k=key(at.position,i);let v=mp_.get(k);if(v===undefined){mp_.set(k,v=M++);nn.push([0,0,0])}id[i]=v;for(let c=0;c<3;c++)nn[v][c]+=D.normal[i*3+c]}
 for(const v of nn){const l=Math.hypot(...v)||1;v[0]/=l;v[1]/=l;v[2]/=l}
 let P=parts?parts.map(([a,b])=>Array.from(g.index.array.slice(a,b))):[Array.from(g.index.array)];
 for(let t=0;t<passes;t++){const cnt=new Map(),ek=(a,b)=>{a=id[a];b=id[b];return a<b?a*2097152+b:b*2097152+a};
  if(!rims)for(const F of P)for(let i=0;i<F.length;i+=3)for(let e=0;e<3;e++){const k=ek(F[i+e],F[i+(e+1)%3]);cnt.set(k,(cnt.get(k)||0)+1)}
  const want=new Map(),place=new Map(),mid=new Map(),p=D.position;
  const need=(a,b)=>{const k=ek(a,b);let r=want.get(k);if(r!==undefined)return r;const x=p[b*3]-p[a*3],y=p[b*3+1]-p[a*3+1],z=p[b*3+2]-p[a*3+2],l=Math.hypot(x,y,z),u=nn[id[a]],v=nn[id[b]],h=Math.hypot(...[0,1,2].map(c=>((x*u[0]+y*u[1]+z*u[2])*u[c]-(x*v[0]+y*v[1]+z*v[2])*v[c])/8));r=id[a]!==id[b]&&l>.004&&(t===0&&l>len||h>bend)&&!(skip&&skip((p[a*3]+p[b*3])/2,(p[a*3+1]+p[b*3+1])/2,(p[a*3+2]+p[b*3+2])/2));want.set(k,r);return r};
  const make=(a,b)=>{const e=a<b?a*2097152+b:b*2097152+a;let m=mid.get(e);if(m!==undefined)return m;m=n++;if(n>=cap)throw Error('refine: too many points');mid.set(e,m);const k=ek(a,b);let q=place.get(k);const u=nn[id[a]],v=nn[id[b]];if(q===undefined){place.set(k,q=M++);const s=[u[0]+v[0],u[1]+v[1],u[2]+v[2]],l=Math.hypot(...s)||1;nn.push(s.map(c=>c/l))}id[m]=q;
   for(const K in D){const s=S[K],A=D[K];if(isPair.has(K))continue;for(let c=0;c<s;c++)A[m*s+c]=(A[a*s+c]+A[b*s+c])/2}
   for(const K of alts){const A=D[K],x=A[b*3]-A[a*3],y=A[b*3+1]-A[a*3+1],z=A[b*3+2]-A[a*3+2],w1=x*u[0]+y*u[1]+z*u[2],w2=x*v[0]+y*v[1]+z*v[2],lim=.22*Math.hypot(x,y,z);let h=[0,1,2].map(c=>(w1*u[c]-w2*v[c])/8);const l=Math.hypot(...h);if(l>lim)h=h.map(c=>c*lim/l);for(let c=0;c<3;c++)A[m*3+c]-=h[c]}
   {const N=D.normal,s=S.normal,l=Math.hypot(N[m*s],N[m*s+1],N[m*s+2])||1;for(let c=0;c<3;c++)N[m*s+c]/=l}
   for(const[J,W]of pairs){const j=D[J],w=D[W],o=new Map();for(const i of[a,b])for(let c=0;c<4;c++){const v=w[i*4+c];if(v)o.set(j[i*4+c],(o.get(j[i*4+c])||0)+v/2)}const q=[...o].sort((x,y)=>y[1]-x[1]),l=q[4]?q[4][1]:0;let T_=0;for(let c=0;c<4;c++){const v=q[c]?q[c][1]-l:0;j[m*4+c]=q[c]?q[c][0]:0;w[m*4+c]=v;T_+=v}for(let c=0;c<4;c++)w[m*4+c]/=T_||1}
   return m};
  P=P.map(F=>{const R=[];for(let i=0;i<F.length;i+=3){let v=[F[i],F[i+1],F[i+2]],e=v.map((a,q)=>need(a,v[(q+1)%3])?make(a,v[(q+1)%3]):-1);const c=e.filter(x=>x>=0).length,rot=()=>{v=[v[1],v[2],v[0]];e=[e[1],e[2],e[0]]};
   if(!c)R.push(...v);else if(c===3)R.push(v[0],e[0],e[2],e[0],v[1],e[1],e[2],e[1],v[2],e[0],e[1],e[2]);
   else if(c===1){while(e[0]<0)rot();R.push(v[0],e[0],v[2],e[0],v[1],v[2])}
   else{while(e[2]>=0)rot();const d=(a,b)=>(p[a*3]-p[b*3])**2+(p[a*3+1]-p[b*3+1])**2+(p[a*3+2]-p[b*3+2])**2;R.push(e[0],v[1],e[1]);if(d(e[0],v[2])<d(v[0],e[1]))R.push(v[0],e[0],v[2],e[0],e[1],v[2]);else R.push(v[0],e[0],e[1],v[0],e[1],v[2])}}return R})}
 const G=new T.BufferGeometry(),out={},ix=[];let s0=0;const spans=P.map(F=>{const a=[s0,s0+F.length];s0+=F.length;return a});for(const F of P)for(const i of F)ix.push(i);
 const attr=k=>new T.BufferAttribute(D[k].slice(0,n*S[k]),S[k]);for(const k in at){if(k.startsWith('x:'))out[k.slice(2)]=attr(k);else if(!/^m[pn]\d/.test(k))G.setAttribute(k,attr(k))}
 if(mp.position){G.morphAttributes.position=mp.position.map((_,i)=>attr('mp'+i));if(mp.normal)G.morphAttributes.normal=mp.normal.map((_,i)=>attr('mn'+i));G.morphTargetsRelative=g.morphTargetsRelative}
 G.setIndex(ix);G.userData={...g.userData};return{g:G,extra:out,spans}}
