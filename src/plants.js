// Real looking plants. Each one is a picture of a detailed model, taken six times with the light from a different side,
// so a flat card can be lit by whatever sun and sky the game has. Models: Poly Haven (CC0) trees and shrubs, our own palms and Norfolk pine.
import * as T from 'three';
export const CELL=/*CELLS*/{palm1:{u:[0.0,0.45312,0.1875,0.54688],a:[0.1591,0.1763,0.0797]},palm2:{u:[0.1875,0.45312,0.1875,0.54688],a:[0.1575,0.1735,0.0801]},palm3:{u:[0.375,0.67188,0.1875,0.32812],a:[0.1457,0.167,0.0644]},bush1:{u:[0.375,0.48047,0.1875,0.1875],a:[0.179,0.212,0.0587]},pine:{u:[0.56445,0.5,0.11719,0.5],a:[0.0519,0.0799,0.0341]},tree1:{u:[0.68359,0.5625,0.21875,0.4375],a:[0.1016,0.1079,0.0307]},tree2:{u:[0.0,0.01172,0.16406,0.4375],a:[0.1018,0.1072,0.0324]},tree3:{u:[0.16602,0.11328,0.25,0.33594],a:[0.102,0.1089,0.0301]},bush2:{u:[0.41797,0.26172,0.1875,0.1875],a:[0.127,0.1522,0.0418]},dry1:{u:[0.41797,0.07031,0.1875,0.1875],a:[0.1653,0.1743,0.0718]},dry2:{u:[0.60742,0.26172,0.1875,0.1875],a:[0.1574,0.1705,0.0713]}}/*END*/;
// for each kind: which pictures to choose from, how wide and tall one is when its size is 1, how much it sways, how dark its foot is, how bright it is
const KIND={palm:[['palm1','palm2','palm1','palm2','palm3'],1.0,1.38,1,0,1.5],tree:[['tree1','tree2','tree3','tree1'],.205,.175,.35,.4,2.8],bush:[['bush1','bush2'],.54,.58,.2,.25,1.3],dry:[['dry1','dry2'],.54,.54,.25,.35,2.1],pine:[['pine'],1,1,.3,.2,3.6]};
const SIZE={palm1:[9.6,14],palm2:[9.6,14],palm3:[9.6,8.4],pine:[9.6,20.5],tree1:[12,12],tree2:[10,13.4],tree3:[15,10],bush1:[5,2.5],bush2:[5,2.5],dry1:[5,2.5],dry2:[5,2.5]};
const quad=new T.PlaneGeometry(1,1).translate(0,.5,0);
export function makePlants(tx,mat){
 const m=mat(`attribute vec4 r;attribute vec4 q;attribute vec3 k;uniform vec3 sun;varying vec3 l1,ps;varying vec2 l2;void main(){mat4 M=modelMatrix*instanceMatrix;vec3 b=M[3].xyz,to=cameraPosition-b;vec3 f=normalize(vec3(to.x,0.,to.z)),R=vec3(f.z,0.,-f.x);
  float e=.55*atan(to.y,length(to.xz)),ce=cos(e),se=sin(e);vec3 U=vec3(0.,ce,0.)-f*se,F=f*ce+vec3(0.,se,0.);float fl=sign(q.x),y=position.y;
  vec2 z=vec2(abs(q.x)*length(M[0].xyz),q.y*length(M[1].xyz));float sw=(sin(t*1.5+b.x*.2+b.z*.13)*.6+sin(t*2.7+b.x*.5)*.25)*q.z*y*y*.35;
  wp=b+R*(position.x*z.x+sw)+U*(y*z.y);vu=r.xy+vec2(fl*position.x+.5,y)*r.zw;vc=k;ps=vec3(y,abs(q.w),q.w<.01?.10:.26);
  vec3 s=vec3(dot(sun,R)*fl,dot(sun,U),dot(sun,F)),S=s*s;l1=vec3(s.x>0.?S.x:0.,s.x>0.?0.:S.x,s.y>0.?S.y:0.);l2=s.z>0.?vec2(S.z,0.):vec2(0.,S.z);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 `uniform sampler2D pA,pL,pM;varying vec3 l1,ps;varying vec2 l2;void main(){vec4 a=texture2D(pA,vu);vec2 g=fwidth(vu)*vec2(2048.,1024.);float lod=max(0.,.5*log2(max(dot(g,g)*.5,1e-4)));float al=a.a*(1.+lod*ps.z)*clamp((1.-ps.x)/max(fwidth(ps.x)*1.5,1e-4)-.3,0.,1.);/* the picture's top edge touches the next plant's: from far away its foot showed as a thin line in the sky */al=(al-.5)/max(fwidth(al),.08)+.5;if(al<.25)discard;
  vec3 A=texture2D(pL,vu).rgb,B=texture2D(pM,vu).rgb;A*=A*1.6;B*=B*1.6;float s=dot(A,l1)+dot(B.rg,l2);vec3 al_=a.rgb*.5*mix(vc,vec3(.75*(vc.r*.3+vc.g*.6+vc.b*.1)),smoothstep(.05,.16,1.-a.g/max(a.r,1e-3)));float ft=mix(1.,smoothstep(-.25,.5,ps.x),ps.y);
  vec3 c=al_*(sc*.318*s*1.25*ft+amb*B.b*1.05*ft)+al_*al_*sc*.5*B.g*l2.y;if(snowy>0.)c=mix(c,vec3(.7,.74,.8)*(amb+sc*.1),snowy*smoothstep(.25,.7,A.b)*.8);hz(c);gl_FragColor=vec4(c,min(al,1.));}`,{side:T.DoubleSide});
 m.uniforms=Object.assign(m.uniforms,{pA:{value:tx.plants},pL:{value:tx.plantsA},pM:{value:tx.plantsB}});m.alphaToCoverage=true;
 // kind, color wanted (or none), how strongly
 return{kind:(name,tint=null,amt=.6)=>({plant:name,tint,amt}),
  inst(g,n,fn,D,grp,rnd){const K=KIND[g.plant],L=[];for(let i=0;i<n;i++){D.position.set(0,0,0);D.rotation.set(0,0,0);D.scale.setScalar(1);fn(i,D);const p=D.position,s=D.scale;L.push([p.x,p.y,p.z,s.x,s.y])}
   L.sort((a,b)=>a[2]-b[2]);// nearest the sea first, so what they hide is never painted
   const G=quad.clone(),r=[],q=[],k=[],I=new T.InstancedMesh(G,m,n),M=new T.Matrix4();L.forEach((o,i)=>{const c=K[0][Math.floor(rnd()*K[0].length)],z=SIZE[c],u=CELL[c],b=K[5]*(.76+.48*rnd()),w=.92+.16*rnd();M.makeScale(o[3],o[4],o[3]);M.setPosition(o[0],o[1],o[2]);I.setMatrixAt(i,M);r.push(...u.u);q.push((rnd()<.5?-1:1)*z[0]*K[1]*w,z[1]*K[2],K[3],K[4]);const h=(rnd()-.5)*.16;for(let j=0;j<3;j++){const t=g.tint?1+(g.tint[j]/u.a[j]-1)*g.amt:1;k.push(t*b*(j===0?1+h:j===2?1-h:1))}});
   G.setAttribute('r',new T.InstancedBufferAttribute(new Float32Array(r),4));G.setAttribute('q',new T.InstancedBufferAttribute(new Float32Array(q),4));G.setAttribute('k',new T.InstancedBufferAttribute(new Float32Array(k),3));I.frustumCulled=false;grp.add(I);return I}}}
