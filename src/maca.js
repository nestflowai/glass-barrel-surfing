// Macaronis, the Mentawais. The point, the bay that opens past it, the far shore and the island over the channel lie where they really do (macadata.js).
// x runs along the ride into the bay, z runs in to the land. The takeoff is at -200, -330. The land is flat: what looks like a hill is jungle.
import {MC,MD,MH} from './macadata.js';
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const lin=(A,x)=>{const u=Math.min(A.length-1.001,Math.max(0,(x+1100)/20)),i=Math.floor(u);return mix(A[i],A[i+1],u-i)};
const at=(g,x,z)=>{const G=g.G||(g.G=Uint8Array.from(atob(g.d),c=>c.charCodeAt(0))),n=g.nx,u=Math.min(n-1.01,Math.max(0,(x-g.x0)/g.st)),v=Math.min(g.nz-1.01,Math.max(0,(z-g.z0)/g.st)),i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j,o=j*n+i;return mix(mix(G[o],G[o+1],f),mix(G[o+n],G[o+n+1],f),q)};
export const macaCoast=x=>lin(MC,x)-(8*Math.sin(x*.008+2)+2*Math.sin(x*.047))*(1-ss(300,520,x));
// 1 on the far shores, 0 on the beach beside the ride. sea: how far in from the water's edge
const away=(x,z)=>Math.max(ss(980,1060,x),ss(-60,-160,z)),sea=(x,z)=>{const k=away(x,z),n=z-macaCoast(x);return k<=0?n:mix(n,(at(MD,x,z)-128)*2,k)};
export const macaHeight=(x,z,nz,fb)=>{const wl=sea(x,z),k=away(x,z);let y=-1.7+ss(-26,16,wl)*3.7+(nz(x*.35,z*.35)-.5)*.14*ss(0,8,wl)+ss(14,30,wl)*1.2+(fb(x*.04,z*.04)-.5)*1.5*ss(24,60,wl);
 // the tops of the jungle, from the height map: right behind the sand on the far shores, behind the real trees on this one
 const up=mix(ss(150,330,wl),ss(22,60,wl),k);if(up>0){const h=Math.max(15,Math.min(46,at(MH,x,z)/4));y=mix(y,h+(nz(x*.03,z*.03)-.5)*9+(nz(x*.09,z*.09)-.5)*4,up)}return y};
// a fan of triangles seen from the wave, from the island on the left to the beach behind. What lies under water is left out
const fan=(ground,mask,nx=430,ny=140)=>{const X0=-160,Z0=-330,pos=[],col=[],uv=[],ix=[];for(let j=0;j<=ny;j++){const d=240*Math.pow(2600/240,Math.pow(j/ny,.92));for(let i=0;i<=nx;i++){const a=(-86+250*i/nx)*Math.PI/180,x=X0+Math.cos(a)*d,z=Z0+Math.sin(a)*d;pos.push(x,ground(x,z),z);uv.push(x,z);col.push(...mask(x,z))}}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if(Math.max(pos[a*3+1],pos[b*3+1],pos[a*3+4],pos[b*3+4])<-1.2)continue;ix.push(a,a+1,b,b,a+1,b+1)}return{pos,col,uv,ix}};
export function maca(K){const{terrain,inst,put,palm,leafy,plm,rockM,ground,rnd,rr,nz,wl,bld,br}=K;
 bld('bar',96,wl(96)+31,{ry:.06,mir:false});for(const[x,z]of[[54,33],[72,46],[122,32],[139,36],[156,31],[173,37],[34,40]])bld('bung',x,wl(x)+z,{ry:br(-.2,.2),s:br(.95,1.08)});
 terrain({sand:[[.76,.67,.50],[.86,.79,.63],[.40,.34,.24]],grass:[[.030,.050,.016],[.070,.085,.030]],hill:[[.016,.050,.012],[.060,.125,.028]],earth:[.16,.13,.06],bush:[.5,1.3,5.2,8.4,60],leaf:[[.016,.048,.010],[.060,.120,.026]],fan,mask:(x,z)=>{const w=sea(x,z)+7*(nz(x*.12,z*.12)-.5);return[ss(17,25,w),mix(ss(60,160,w),ss(20,40,w),away(x,z)),0]}});
 // the coconut palms: a close wall of tall thin ones, their heads at about one height, a few leaning over the sand
 const near=()=>{const u=rnd();return u<.72?rr(-420,420):u<.9?rr(420,700):rr(-640,-420)};
 inst(palm([.115,.165,.050],.45),plm,760,(i,o)=>{const x=near(),z=wl(x)+(i<270?rr(17,28):i<560?rr(28,52):rr(52,120)),s=(i<270?rr(.80,1.12):rr(1.02,1.24));put(o,x,z,s);o.scale.y=s*rr(1.04,1.16)});
 // the same trees on the far shores: only their heads show
 const far=(n,fn)=>{let L=[];for(let k=0;k<n*30&&L.length<n;k++){const x=fn?rr(980,2300):rr(-60,1000),z=fn?rr(-1900,420):rr(-1950,-1050),d=sea(x,z);if(away(x,z)>.9&&d>16&&d<60)L.push([x,z])}return L};
 const F=[...far(330),...far(520,1)];if(F.length)inst(palm([.10,.15,.045],.45),plm,F.length,(i,o)=>{const[x,z]=F[i],s=rr(.95,1.35);put(o,x,z,s);o.position.y=Math.min(o.position.y,rr(-1,3))});
 // jungle trees behind and between them, thick green at their feet
 for(const c of[[.050,.105,.026],[.085,.130,.034]]){inst(leafy(18,1.3,c),plm,400,(i,o)=>{const x=near(),z=wl(x)+(i<170?rr(46,70):rr(70,250)),s=rr(4.6,8.4);put(o,x,z,s);o.scale.y=s*rr(.95,1.4)});
  inst(leafy(9,.5,c),plm,720,(i,o)=>{const x=near(),z=wl(x)+(i<400?rr(16,25):i<570?rr(25,46):rr(46,62)),s=i<400?rr(1.1,2.3):i<570?rr(1.8,3.6):rr(4,7);put(o,x,z,s);o.position.y-=s*.12;o.scale.y*=rr(.85,1.25)})}
 // the top of the reef: flat dark heads of old coral that just reach the air close to the sand
 const cm=rockM('.030,.026,.018','.120,.098,.058',.7);for(let v=0;v<3;v++)inst(K.rockG(5+v*3,.30),cm,120,(i,o)=>{let x,k=0;do x=rr(-420,640);while(nz(x*.013,17)<.42&&k++<8);const z=wl(x)+rr(-30,-5)-12*nz(x*.03,5),s=rr(.7,3.4);put(o,x,z,s);o.position.y=-.10-s*.07+rr(-.08,.06);o.scale.set(s*rr(.9,1.6),s*rr(.35,.6),s*rr(.8,1.2));o.rotation.set(0,rr(0,6),0)});
}
