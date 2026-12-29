// Short wet hair, grown at load time from the scalp of the surfer: every ribbon is a clump of strands that leaves the
// skin, lies down along the way the hair is combed, and stays outside the head. It hangs on the head bone.
import * as T from 'three';
export const CUTS={short:{top:.070,side:.024,lift:.0120,n:5200},tie:{top:.115,side:.085,lift:.0055,n:3600}};
export function growHair({body,old,rest,cut='short',seed=7}){
 let s=seed;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647},rr=(a,b)=>a+(b-a)*rnd(),C=CUTS[cut];
 const P=body.attributes.position,N=body.attributes.normal,I=body.index,O=old.attributes.position,H=rest.head,near=[],id=new Map();
 // the part of the head the old hair covered is the scalp
 const op=[];for(let i=0;i<O.count;i+=1)op.push(O.getX(i),O.getY(i),O.getZ(i));
 const mask=new Float32Array(P.count);
 for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(y<H.y-.09||Math.abs(x)>.13)continue;id.set(i,near.length);near.push([x,y,z,N.getX(i),N.getY(i),N.getZ(i),0,i]);
  let d=9;for(let k=0;k<op.length;k+=3){const a=op[k]-x,b=op[k+1]-y,c=op[k+2]-z,q=a*a+b*b+c*c;if(q<d)d=q}d=Math.sqrt(d);const ear=Math.abs(x)>.069&&y<H.y+.052&&z>H.z-.058&&z<H.z+.012;near[near.length-1][6]=mask[i]=ear||y<H.y-.040||(z>H.z+.004&&y<H.y+.040)?0:Math.max(1-Math.min(1,Math.max(0,(d-.010)/.012)),Math.min(1,Math.max(0,(y-H.y-.088)/.012))*Math.min(1,Math.max(0,(H.z+.088+.022*Math.min(1,Math.max(0,(y-H.y-.100)/.012))-z)/.012)));
  // a real hairline: high on the forehead, back at the temples, down in front of the ears
  {const f=Math.min(1,Math.max(0,(z-H.z-.004)/.062)),t=Math.min(1,Math.max(0,(Math.abs(x)-.030)/.035)),lim=cut==='tie'?H.y+.036+.069*Math.pow(f,.85)-.010*t*f+.002*Math.sin(x*190):H.y+.036+.070*Math.pow(f,1.05)+.003*Math.sin(x*190)+.002*Math.sin(x*470);const side=!ear&&Math.abs(x)>.045&&y>H.y+.030&&z>H.z-.045&&z<H.z+.062?1:0;near[near.length-1][6]=mask[i]=Math.max(mask[i],side*Math.min(1,Math.max(0,(y-H.y-.030)/.010)));const k=ear?0:mask[i];near[near.length-1][6]=mask[i]=z>H.z+.004?k*Math.min(1,Math.max(0,(y-lim)/.008)):k}}
 const tris=[];let area=0;for(let k=0;k<I.count;k+=3){const a=I.getX(k),b=I.getX(k+1),c=I.getX(k+2);if(!(mask[a]>.35&&mask[b]>.35&&mask[c]>.35))continue;const A=near[id.get(a)],B=near[id.get(b)],D=near[id.get(c)];
  const u=new T.Vector3(B[0]-A[0],B[1]-A[1],B[2]-A[2]),v=new T.Vector3(D[0]-A[0],D[1]-A[1],D[2]-A[2]);area+=u.cross(v).length()/2;tris.push([area,A,B,D])}
 const pick=()=>{const q=rnd()*area;let lo=0,hi=tris.length-1;while(lo<hi){const m=lo+hi>>1;tris[m][0]<q?lo=m+1:hi=m}return tris[lo]};
 // only the outside of the head pushes back
 const hull=near.filter(q=>q[6]>.05||q[1]>H.y-.02);
 const SEG=5,pos=[],nor=[],uv=[],rnd_=[],idx=[],p=new T.Vector3(),d=new T.Vector3(),n=new T.Vector3(),w=new T.Vector3(),f=new T.Vector3();
 let bz_=0;for(const q of near)if(Math.abs(q[0])<.02&&Math.abs(q[1]-H.y-.066)<.012)bz_=Math.min(bz_,q[2]);const TIE=new T.Vector3(0,H.y+.066,bz_-.004),tied=cut==='tie';
 const flow=(p,o)=>{if(tied)return o.copy(TIE).sub(p).normalize(); // everything is combed back to one tie
  const top=Math.min(1,Math.max(0,(p.y-H.y-.07)/.05)),part=p.x-.022,fr=Math.min(1,Math.max(0,(p.z-H.z-.045)/.03))*Math.min(1,Math.max(0,(.066-Math.abs(p.x))/.014));if(fr>.5&&top<1){o.set(part*9,.45,-.8);return o}o.set(Math.sign(part)*Math.min(1,Math.abs(part)*22)*.55*top,-.10-(1-top)*1.05,-.85*top-.42*(1-top));return o}; // pushed back off the face and away from a loose part, then down behind the ears
 const surf=q=>{let b=null,m=9;for(const h of hull){const a=h[0]-q.x,c=h[1]-q.y,e=h[2]-q.z,k=a*a+c*c+e*e;if(k<m){m=k;b=h}}return b};
 // wet hair hangs together: every tenth ribbon leads, and its neighbours close on it toward the tip
 const lead=[],LN=Math.round(C.n*.085);
 for(let i=0;i<C.n;i++){const[,A,B,D]=pick();let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}const t=1-u-v,m=k=>A[k]*t+B[k]*u+D[k]*v;p.set(m(0),m(1),m(2));n.set(m(3),m(4),m(5)).normalize();
  const topness=Math.min(1,Math.max(0,(p.y-H.y-.055)/.07)),edge=Math.min(1,(m(6)-.35)/.5),L=(C.side+(C.top-C.side)*topness)*rr(.6,1.3)*(.55+.45*edge)*(p.z>H.z+.012&&topness<.35&&Math.abs(p.x)>.05?.42:p.y<H.y+.012?.42:1),st=(tied?Math.min(L*1.5,TIE.distanceTo(p)*1.03):L)/SEG,W=rr(.0026,.0056)*(.6+.4*edge),lay=rnd(),sway=rr(-.6,.6)*(rnd()<.2?2:1),r=rnd(),base=pos.length/3;
  let G_=null,own=[];if(i>=LN){let m=9;for(const l of lead){const a=l[0].x-p.x,b=l[0].y-p.y,c=l[0].z-p.z,q=a*a+b*b+c*c;if(q<m){m=q;G_=l}}if(m>.0004)G_=null}
  // a few wet locks have come loose and hang over the forehead and the temples
  const loose=G_?G_.loose:p.z>H.z+.050&&p.y>H.y+.095&&rnd()<(tied?0:.13)?rr(-.5,.5):null;if(!G_)own.loose=loose;const comb=(p,o)=>loose===null||loose===undefined?flow(p,o):o.set(loose,-1.,p.y>H.y+.105?1.1:.15);if(m(6)<.72&&loose==null&&rnd()<(tied?.15:.45))continue;
  p.addScaledVector(n,.0006);comb(p,f);d.copy(n).multiplyScalar(.85).add(f).normalize();
  for(let g=0;g<=SEG;g++){const k=g/SEG,b=surf(p),h=C.lift*(.25+.75*lay)*Math.sin(Math.min(1,k*1.5)*1.571)*(.45+.55*topness)*(1-.55*k*k)+.0012;
   n.set(b[3],b[4],b[5]).normalize();const out=(p.x-b[0])*n.x+(p.y-b[1])*n.y+(p.z-b[2])*n.z;p.addScaledVector(n,(h-out)*(out<h?.9:.35));if(G_)p.lerp(G_[g],.34*k*k);else own.push(p.clone());
   w.crossVectors(d,n).normalize();const wd=W*(1-.72*k*k)*(g?1:.8);
   for(const e of[-1,1]){pos.push(p.x+w.x*wd*e-H.x,p.y+w.y*wd*e-H.y,p.z+w.z*wd*e-H.z);nor.push(n.x,n.y,n.z);uv.push(e*.5+.5,k);rnd_.push(r,lay)}
   if(g<SEG){const q=base+g*2;idx.push(q,q+1,q+2,q+1,q+3,q+2)}
   comb(p,f);f.addScaledVector(w,sway*.8);f.addScaledVector(n,-f.dot(n)*.8);d.lerp(f.normalize(),.55).normalize();p.addScaledVector(d,st)}if(i<LN)lead.push(own)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('hr',new T.Float32BufferAttribute(rnd_,2));g.setIndex(idx);
 const mat=strand(tied?[.050,.028,.014]:[.034,.021,.013]);
 const mesh=new T.Mesh(g,mat);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;return{mesh,mask,tie:TIE}}

export function strand(c){const mat=new T.MeshPhysicalMaterial({color:new T.Color(...c),roughness:.46,side:T.DoubleSide,alphaTest:.3,alphaToCoverage:true,specularIntensity:.55,envMapIntensity:.30});
 mat.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 hr;varying vec2 hr_,hu_;varying vec3 hw_;').replace('#include <begin_vertex>','#include <begin_vertex>\nhr_=hr;hu_=uv;').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>');
  q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 hr_,hu_;float h1_(float x){return fract(sin(x*127.1+hr_.x*311.7)*43758.5);}float hn_(float x){float i=floor(x),f=x-i;return mix(h1_(i),h1_(i+1.),f*f*(3.-2.*f));}`).replace('#include <map_fragment>',`float sx_=hu_.x+.10*sin(hu_.y*5.+hr_.x*9.)*hu_.y,s1_=hn_(sx_*11.),s2_=hn_(sx_*27.+40.),s3_=hn_(sx_*58.+90.);
   // strands end at different lengths, and the clump comes apart toward the tip
   diffuseColor.a=smoothstep(1.02,.86,hu_.y+(1.-s1_)*.42*hu_.y)*smoothstep(0.,.12,hu_.x)*smoothstep(1.,.88,hu_.x);diffuseColor.a*=mix(1.,smoothstep(.12,.42,s1_*.6+s2_*.4),hu_.y);
   diffuseColor.rgb*=mix(.55,1.35,s1_*.3+s2_*.35+s3_*.35)*mix(.62,1.05,hu_.y*.6+hr_.y*.4)*mix(vec3(1.),vec3(1.35,1.18,1.),hr_.x*hu_.y);`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec2 du=vec2(dFdx(hu_.x),dFdy(hu_.x));vec3 tx=normalize(px*du.x+py*du.y+1e-9);float b=(hu_.x-.5)*.34+(s2_-.5)*.42+(s3_-.5)*.30;normal=normalize(normal+tx*b);}`)};mat.customProgramCacheKey=()=>'strands';return mat}

// A wet ponytail: ribbons around a curve that hangs from the tie. Two weights on a string decide where the curve goes.
export function tail(){let s=11;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647},rr=(a,b)=>a+(b-a)*rnd(),N=230,SEG=11,pos=[],nor=[],uv=[],hr=[],idx=[];
 for(let i=0;i<N;i++){const a=rnd()*6.2832,rad=Math.sqrt(rnd()),L=rr(.72,1.02),w=rr(.0022,.0046),r=rnd(),cl=Math.floor(a/6.2832*5)/5*6.2832+.6,b0=pos.length/3;
  for(let g=0;g<=SEG;g++){const k=g/SEG,e=k*L,an=a+(cl-a)*.75*e+Math.sin(e*4+r*6)*.2,R=(.0075+.0150*Math.sin(Math.min(1,e*2.6)*1.571)*(1-e*.80))*(.35+.65*rad);
   for(const q of[-1,1]){pos.push(R*Math.cos(an)-q*w*Math.sin(an)*(1-.5*k),e,R*Math.sin(an)+q*w*Math.cos(an)*(1-.5*k));nor.push(Math.cos(an),0,Math.sin(an));uv.push(q*.5+.5,k);hr.push(r,rad)}
   if(g<SEG){const q=b0+g*2;idx.push(q,q+2,q+1,q+1,q+2,q+3)}}}
 // the solid middle of it
 {const b0=pos.length/3,M=12;for(let g=0;g<=SEG;g++){const e=g/SEG*.93,R=(.0075+.0150*Math.sin(Math.min(1,e*2.6)*1.571)*(1-e*.80))*(.86-.62*e*e);for(let q=0;q<=M;q++){const a=q/M*6.2832,b=1-.16*Math.pow(Math.abs(Math.sin(a*2.5+e*3)),3);pos.push(R*b*Math.cos(a),e,R*b*Math.sin(a));nor.push(Math.cos(a),0,Math.sin(a));uv.push(.2+.6*(q%4)/4,.06+e*.25);hr.push(Math.floor(q/4)*.31,.3);if(g<SEG&&q<M){const o=b0+g*(M+1)+q;idx.push(o,o+M+1,o+1,o+1,o+M+1,o+M+2)}}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('hr',new T.Float32BufferAttribute(hr,2));g.setIndex(idx);
 const mat=strand([.050,.028,.014]),f0=mat.onBeforeCompile,pt={value:[new T.Vector3(),new T.Vector3(0,-.1,-.05),new T.Vector3(0,-.27,-.04)]};mat.onBeforeCompile=q=>{f0(q);q.uniforms.pt_=pt;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 pt_[3];').replace('#include <beginnormal_vertex>','float k_=position.y;vec3 tg_=normalize(mix(pt_[1]-pt_[0],pt_[2]-pt_[1],k_)+1e-5),sx_=normalize(cross(tg_,vec3(0.,.31,.95))),sy_=cross(sx_,tg_);vec3 objectNormal=sx_*normal.x+sy_*normal.z;').replace('#include <begin_vertex>','vec3 transformed=mix(mix(pt_[0],pt_[1],k_),mix(pt_[1],pt_[2],k_),k_)+sx_*position.x+sy_*position.z;')};mat.customProgramCacheKey=()=>'ponytail';
 const mesh=new T.Mesh(g,mat);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;
 const tieM=new T.Mesh(new T.TorusGeometry(.0105,.0042,8,18),new T.MeshStandardMaterial({color:0x14181c,roughness:.8}));tieM.position.set(0,-.004,-.012);tieM.rotation.x=.5;mesh.add(tieM);
 const A=[.13,.15],W=[new T.Vector3(),new T.Vector3()],O=[new T.Vector3(),new T.Vector3()],o=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3(),v=new T.Vector3();let t0=0;
 const swing=head=>{const now=performance.now(),dt=Math.min(.04,(now-t0)/1000);o.set(0,0,0);mesh.localToWorld(o);c.set(0,.055,.0);head.localToWorld(c);const back=v.set(0,-.02,-1).transformDirection(head.matrixWorld).clone();
  if(now-t0>400||W[0].distanceTo(o)>.6){W[0].copy(o).addScaledVector(back,.07);W[0].y-=.10;W[1].copy(W[0]);W[1].y-=.14;O[0].copy(W[0]);O[1].copy(W[1])}t0=now;
  for(let i=0;i<2;i++){d.copy(W[i]).sub(O[i]).multiplyScalar(.94);const m=d.length();if(m>.10)d.multiplyScalar(.10/m);O[i].copy(W[i]);W[i].add(d);W[i].y-=9.8*dt*dt*1.4;W[i].addScaledVector(back,dt*dt*(i?1.5:5))}
  for(let n=0;n<4;n++){let a=o;for(let i=0;i<2;i++){d.copy(W[i]).sub(a);const m=d.length()||1;W[i].copy(a).addScaledVector(d,A[i]/m);a=W[i];
    d.copy(W[i]).sub(c);d.y*=i?.55:.8;const r=d.length(),R=i?.135:.125;if(r<R)W[i].addScaledVector(d,(R-r)/Math.max(r,.01))}}
  for(let i=0;i<2;i++)mesh.worldToLocal(pt.value[i+1].copy(W[i]))};
 return{mesh,swing}}
