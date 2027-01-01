// What stands in the water: rocks, piers, boats and the beach itself, so a surfer who paddles up to them bumps into the thing and not into nothing.
// It is read from the very meshes the beach is drawn with, once per beach, a little at a time. Everything is kept in the beach's own coordinates, so it goes wherever the land goes.
// A mesh with userData.soft (foam, weed) is not solid. userData.ground marks the ground sheet: its height comes from the beach's own height function
import {Matrix4,Vector3} from 'three';import {PT} from './point.js';
const CS=.4,N=32,LOW=.14,HIGH=1.15,FLOAT=.2,R=.3; // cell, cells in a tile, a rock counts from here to here above still water, water a board needs, half a board
const all=new Map(),va=new Vector3(),vb=new Vector3(),vc=new Vector3(),q=new Vector3();
const tile=(G,i,j,mk)=>{const a=Math.floor(i/N),b=Math.floor(j/N),k=a*8192+b;let t=G.t.get(k);if(!t&&mk){t={s:new Uint8Array(N*N),h:new Float32Array(N*N)};G.t.set(k,t)}return t};
function*read(G,grp,high){grp.updateWorldMatrix(true,true);const inv=new Matrix4().copy(grp.matrixWorld).invert(),L=[];grp.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position&&!o.userData.soft&&!o.userData.ground)L.push(o)});let n_=0;
 for(const o of L){const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count,cnt=o.isInstancedMesh?o.count:1,base=new Matrix4().multiplyMatrices(inv,o.matrixWorld),m=new Matrix4(),im=new Matrix4(),id=j=>I?I.getX(j):j;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const B=o.geometry.boundingSphere;
  for(let k=0;k<cnt;k++){m.copy(base);if(o.isInstancedMesh){o.getMatrixAt(k,im);m.multiply(im);q.copy(B.center).applyMatrix4(m);const r=B.radius*m.getMaxScaleOnAxis();if(!(r>.25)||q.y-r>HIGH||q.y+r<LOW||r<60&&high(q.x,q.z)>1.6&&high(q.x-r,q.z)>1.6&&high(q.x+r,q.z)>1.6&&high(q.x,q.z-r)>1.6){if(++n_%64===0)yield;continue}}
   for(let i=0;i<n;i+=3){if(++n_%256===0)yield;va.fromBufferAttribute(P,id(i)).applyMatrix4(m);vb.fromBufferAttribute(P,id(i+1)).applyMatrix4(m);vc.fromBufferAttribute(P,id(i+2)).applyMatrix4(m);
    const lo=Math.min(va.y,vb.y,vc.y),hi=Math.max(va.y,vb.y,vc.y);if(!(hi>LOW)||lo>9||high((va.x+vb.x+vc.x)/3,(va.z+vb.z+vc.z)/3)>1.6)continue;const e=Math.max(va.distanceTo(vb),vb.distanceTo(vc),vc.distanceTo(va));if(e>150)continue;const S=Math.ceil(e/(CS*.8))+1;
    for(let a=0;a<=S;a++)for(let b=0;b<=S-a;b++){q.set(0,0,0).addScaledVector(va,a/S).addScaledVector(vb,b/S).addScaledVector(vc,1-(a+b)/S);if(q.y<LOW||q.y>9)continue;const x=Math.floor(q.x/CS),z=Math.floor(q.z/CS),t=tile(G,x,z,1),c=(x-Math.floor(x/N)*N)*N+z-Math.floor(z/N)*N;if(q.y<HIGH||o.userData.stone)t.s[c]=1;if(q.y>t.h[c])t.h[c]=q.y}}}}
 // from where can a board get out to the open sea? Filled in from the sea's side, between the rocks (only where there are rocks you can walk on)
 if(L.some(o=>o.userData.stone)){const S=G.sea={i:1e9,j:1e9,a:-1e9,b:-1e9};for(const o of L){if(!o.userData.stone)continue;o.geometry.boundingBox||o.geometry.computeBoundingBox();const B=o.geometry.boundingBox,m=new Matrix4().multiplyMatrices(inv,o.matrixWorld),im=new Matrix4();for(let k=0,c=o.isInstancedMesh?o.count:1;k<c;k++){const M=m.clone();if(o.isInstancedMesh){o.getMatrixAt(k,im);M.multiply(im)}for(let e=0;e<8;e++){q.set(e&1?B.max.x:B.min.x,e&2?B.max.y:B.min.y,e&4?B.max.z:B.min.z).applyMatrix4(M);const x=Math.floor(q.x/CS),z=Math.floor(q.z/CS);S.i=Math.min(S.i,x-6);S.a=Math.max(S.a,x+6);S.j=Math.min(S.j,z-6);S.b=Math.max(S.b,z+6)}}}
  const w=S.w=S.a-S.i+1,h=S.b-S.j+1;if(w*h<4e6){const at=(i,j)=>{const a=Math.floor(i/N),b=Math.floor(j/N),t=G.t.get(a*8192+b);return t?t.s[(i-a*N)*N+j-b*N]:0},m=new Uint8Array(w*h),Q=[],go=(i,j)=>{const x=i+S.i,z=j+S.j;if(i<0||j<0||i>=w||j>=h||m[j*w+i])return;m[j*w+i]=1;if(at(x,z)||at(x+1,z)||at(x-1,z)||at(x,z+1)||at(x,z-1)||high((x+.5)*CS,(z+.5)*CS)>-.3)return;m[j*w+i]=2;Q.push(j*w+i)};for(let i=0;i<w;i++)go(i,0);while(Q.length){const c=Q.pop(),i=c%w,j=(c-i)/w;go(i+1,j);go(i-1,j);go(i,j+1);go(i,j-1);if(++n_%400===0)yield}S.h=h;S.m=m}else G.sea=null}
 G.done=1}
export const SO={G:null,high_:null,p:[0,0,1,0,1],ld:1e9,out:[0,0,0,0],
 set(k,grp,high){if(!grp){this.G=null;return}let G=all.get(k);if(!G){G={t:new Map(),done:0};G.it=read(G,grp,high);all.set(k,G)}this.G=G;this.high_=high},
 work(ms){const G=this.G;if(!G||G.done)return;const t=performance.now();while(!G.done&&performance.now()-t<ms)G.it.next();if(G.done)G.it=null},
 // where the land lies: from the last picture. A point break knows it by itself (point.js)
 pose(g){const a=g.rotation.y;this.p=[g.position.x,g.position.z,Math.cos(a),Math.sin(a),g.scale.x]},
 loc(x,z){if(PT.on)return PT.land(x,z);const[px,pz,c,s,k]=this.p,X=x-px,Z=z-pz;return[(c*X-s*Z)*k,s*X+c*Z]},
 // a direction on the land, as one in the game's map
 dir(a,b){if(PT.on)return[PT.sx*(a*PT.c-b*PT.s),a*PT.s+b*PT.c];const[,,c,s,k]=this.p;return[c*a*k+s*b,c*b-s*a*k]},
 cell(i,j){const t=tile(this.G,i,j);return t?t.s[(i-Math.floor(i/N)*N)*N+j-Math.floor(j/N)*N]:0},
 // is there open water for a board here, or within r of here, with a way out to sea? gives the spot, or null. Where no map was made: the spot itself
 sea(u,v,r=.8){const S=this.G&&this.G.sea;if(!S||!S.m)return[u,v];const i=Math.floor(u/CS)-S.i,j=Math.floor(v/CS)-S.j;if(i<0||j<0||i>=S.w||j>=S.h)return[u,v];let b=null,d=r+.01;const n=Math.ceil(r/CS);for(let a=-n;a<=n;a++)for(let c=-n;c<=n;c++){const x=i+a,z=j+c,l=Math.hypot(a,c)*CS;if(l<d&&x>=0&&z>=0&&x<S.w&&z<S.h&&S.m[z*S.w+x]===2){d=l;b=[(x+S.i+.5)*CS,(z+S.j+.5)*CS]}}return b},
 solid(u,v){return this.cell(Math.floor(u/CS),Math.floor(v/CS))},
 // in the game's own map: the ground (over 0 is dry), is there something solid, and how high whatever is there reaches
 high(x,z){const[u,v]=this.loc(x,z);return this.high_(u,v)},
 hit(x,z){const[u,v]=this.loc(x,z);return!!this.G&&!!this.cell(Math.floor(u/CS),Math.floor(v/CS))},
 top(x,z){const[u,v]=this.loc(x,z),i=Math.floor(u/CS),j=Math.floor(v/CS),t=tile(this.G,i,j);return Math.max(this.high_(u,v),t?t.h[(i-Math.floor(i/N)*N)*N+j-Math.floor(j/N)*N]:0)},
 // how deep a spot is inside something, and the way out (on the land). out: [meters, u, v, 1 rock 2 sand]
 pen(u,v){const o=this.out;o[0]=o[3]=0;const i0=Math.floor(u/CS),j0=Math.floor(v/CS);
  if(this.cell(i0,j0)){let b=99,x=0,z=-1;for(let r=1;r<9&&r*CS<b+CS;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j+=Math.abs(i)===r?1:2*r){if(this.cell(i0+i,j0+j))continue;const e=(i0+i+.5)*CS-u,f=(j0+j+.5)*CS-v,d=Math.hypot(e,f);if(d<b){b=d;x=e/d;z=f/d}}o[0]=Math.min(b,3)+R*.5;o[1]=x;o[2]=z;o[3]=1}
  else{let b=R,x=0,z=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){if(!this.cell(i0+i,j0+j))continue;const e=u-Math.max((i0+i)*CS,Math.min(u,(i0+i+1)*CS)),f=v-Math.max((j0+j)*CS,Math.min(v,(j0+j+1)*CS)),d=Math.hypot(e,f);if(d<b){b=d;x=e;z=f}}if(b<R&&b>1e-4){o[0]=R-b;o[1]=x/b;o[2]=z/b;o[3]=1}}
  const h=this.high_(u,v)+FLOAT;if(h>0){const e=.7,a=this.high_(u-e,v)-this.high_(u+e,v),b=this.high_(u,v-e)-this.high_(u,v+e),g=Math.hypot(a,b)/(2*e),d=Math.min(2,h/Math.max(g,.05));if(d>o[0]){o[0]=d;o[1]=g>.004?a/(2*e*g):0;o[2]=g>.004?b/(2*e*g):-1;o[3]=2}}return o}};
