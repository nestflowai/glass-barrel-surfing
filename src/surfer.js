import * as T from 'three';import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import man from '../assets/man.glb.gz';import woman from '../assets/woman.glb.gz';import {makeBoard,shape} from './boards.js';import {growHair,tail,strand} from './hair.js';import {INKS,setOf} from './kit.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),mix=(a,b,t)=>a+(b-a)*t;
let deck=x=>shape('step').deck(x);
// ---------- poses, written in the board's own space: x toward the nose, y up, z away from the wave (heel side)
// p pelvis, py/pp/pr its yaw (toward the nose), lean, tilt; cy/cp/cr the chest on top of that; hf/hb front and back hand; ff/fb feet x; look: yaw, pitch
const F_={ff:.21,fb:-.47,tf:.70,tb:.30,prone:0}; // the feet stay where they are planted: only the pop-up moves them
export const POSES={
 trim:{p:[-.15,.55,.13],py:.80,pp:.62,pr:-.03,cy:.26,cp:.40,cr:-.03,hf:[.50,.56,-.26],hb:[-.34,.62,-.42],look:[1.46,-.02],...F_},
 // between turns: up a little, the arms hanging loose, the back hand by the hip
 easy:{p:[-.13,.66,.10],py:.74,pp:.40,pr:-.02,cy:.20,cp:.30,cr:0,hf:[.44,.74,-.20],hb:[-.44,.80,-.28],look:[1.42,.02],...F_},
 // going down: weight over the front knee, front arm pointing the way
 speed:{p:[-.08,.47,.11],py:.78,pp:.66,pr:-.06,cy:.26,cp:.42,cr:-.04,hf:[.60,.50,-.24],hb:[-.42,.64,-.42],look:[1.50,-.06],...F_},
 tube:{p:[-.15,.39,.10],py:.66,pp:.66,pr:0,cy:.42,cp:.44,cr:.02,hf:[.54,.42,-.32],hb:[-.30,.54,-.50],look:[1.50,.12],...F_},
 // toe side, out of the bottom: folded deep at the knees, chest open up the wave, front arm low, back hand reaching for the water
 bottom:{p:[-.09,.56,-.07],py:.48,pp:.44,pr:-.04,cy:.48,cp:.20,cr:-.16,hf:[.48,.58,-.50],hb:[-.40,.28,-.64],look:[.80,.42],...F_},
 // up the face: standing out of the turn, chest wound back toward the foam, back arm behind
 rise:{p:[-.05,.57,.04],py:.42,pp:.48,pr:.02,cy:.08,cp:.34,cr:.02,hf:[.64,.76,-.40],hb:[-.52,.84,-.34],look:[1.55,.18],...F_},
 // heel side, off the top: everything unwinds together, head and front arm first
 heel:{p:[-.10,.49,.20],py:.66,pp:.34,pr:.02,cy:.60,cp:.16,cr:.12,hf:[.54,.60,.36],hb:[-.50,1.14,-.24],look:[1.9,-.04],...F_},
 snap:{p:[-.16,.46,.15],py:.76,pp:.38,pr:.08,cy:.84,cp:.18,cr:.14,hf:[.34,.50,.62],hb:[-.40,1.40,-.16],look:[2.2,-.10],...F_},
 crouch:{p:[-.09,.44,.05],py:.50,pp:.66,pr:0,cy:.32,cp:.24,cr:0,hf:[.54,.44,-.26],hb:[-.44,.52,-.46],look:[1.45,.10],...F_},
 spring:{p:[.01,.82,.04],py:.48,pp:.12,pr:0,cy:.28,cp:.06,cr:0,hf:[.44,1.44,-.28],hb:[-.44,1.40,-.04],look:[1.40,.12],...F_},
 air:{p:[-.06,.40,.10],py:.40,pp:.78,pr:0,cy:.25,cp:.45,cr:0,hf:[.62,1.08,-.10],hb:[-.06,.09,-.27],look:[1.25,-.35],...F_},
 // the other grabs. Slob: front hand on the near rail, back arm high. Stalefish: back hand behind the back leg to the heel rail. Tail and nose: a hand on each end
 slob:{p:[-.02,.38,.12],py:.46,pp:.86,pr:0,cy:.10,cp:.50,cr:0,hf:[.20,.09,-.27],hb:[-.58,1.16,.10],look:[1.25,-.30],...F_},
 stale:{p:[-.12,.40,.17],py:.46,pp:.98,pr:-.02,cy:.40,cp:.36,cr:-.04,hf:[.58,1.0,-.36],hb:[-.10,.035,.285],look:[1.45,-.25],...F_},
 tailg:{p:[-.36,.30,.04],py:.60,pp:.4,pr:-.5,cy:.58,cp:.3,cr:-.4,hf:[.50,1.16,-.30],hb:[-.80,.12,-.06],look:[1.40,-.25],...F_},
 noseg:{p:[.12,.38,.08],py:.62,pp:.98,pr:0,cy:.34,cp:.62,cr:0,hf:[.80,.16,-.04],hb:[-.50,1.20,.08],look:[1.42,-.40],...F_},
 fly:{p:[-.06,.46,.10],py:.50,pp:.56,pr:0,cy:.32,cp:.30,cr:0,hf:[.58,1.02,-.42],hb:[-.56,1.10,-.12],look:[1.40,-.30],...F_},
 land:{p:[-.06,.34,.06],py:.50,pp:.80,pr:0,cy:.30,cp:.30,cr:0,hf:[.60,.66,-.34],hb:[-.54,.74,-.34],look:[1.45,-.05],...F_},
 pump:{p:[-.04,.62,.08],py:.52,pp:.42,pr:-.02,cy:.34,cp:.32,cr:0,hf:[.50,.98,-.32],hb:[-.52,.98,-.28],look:[1.42,.05],...F_},
 prone:{p:[-.24,.10,0],py:1.571,pp:1.50,pr:0,cy:0,cp:-.30,cr:0,hf:[.55,.12,.36],hb:[.10,-.12,-.36],ff:-1.20,fb:-1.20,look:[1.571,.10],tf:1.571,tb:1.571,prone:1},
 // both hands flat by the ribs, hips up, feet swinging through
 push:{p:[-.32,.50,.02],py:1.25,pp:1.22,pr:0,cy:.05,cp:-.10,cr:0,hf:[.20,.10,.21],hb:[.20,.10,-.21],ff:.02,fb:-.72,look:[1.5,.15],tf:1.0,tb:.7,prone:.22},
 // under a wave: arms straight, all the weight through the hands to sink the nose, one foot pressing the tail
 duck:{p:[-.34,.40,.02],py:1.571,pp:1.42,pr:0,cy:0,cp:.16,cr:0,hf:[.30,.06,.24],hb:[.30,.06,-.24],ff:-.70,fb:-1.20,look:[1.571,-.35],tf:1.3,tb:1.571,prone:.80},
 // backs to the wall: folded low, the back hand holding the far rail, the front hand out over the water, looking down the line
 pig:{p:[-.10,.33,.02],py:.42,pp:.86,pr:-.04,cy:.50,cp:.36,cr:-.06,hf:[.66,.62,-.20],hb:[-.10,.06,-.27],look:[1.62,.14],...F_},
 // facing the wall: folded low, the back arm goes down between the legs and holds the outside rail behind them, front arm pointing down the line
 hold:{p:[-.12,.40,.17],py:.46,pp:.98,pr:-.02,cy:.40,cp:.36,cr:-.04,hf:[.68,.52,-.34],hb:[-.10,.035,.285],look:[1.56,.06],...F_},
 win:{p:[-.07,.80,.03],py:.55,pp:.06,pr:0,cy:.35,cp:.02,cr:0,hf:[.42,1.98,-.12],hb:[-.42,1.92,.02],look:[1.2,.22],...F_}};
const CURL=3;
const PALM={_L:{n:V(-.751,-.659,.029),d:V(.438,-.464,.77)},_R:{n:V(.751,-.659,.029),d:V(-.438,-.464,.77)}};
const KEYS=Object.keys(POSES.trim);
const basis=(d,p,m)=>{const y=d.clone().normalize(),x=V().crossVectors(p,y).normalize(),z=V().crossVectors(x,y);return m.makeBasis(x,y,z)};
const NZ='float bh_(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float bd_(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(bh_(i),bh_(i+vec3(1,0,0)),f.x),mix(bh_(i+vec3(0,1,0)),bh_(i+vec3(1,1,0)),f.x),f.y),mix(mix(bh_(i+vec3(0,0,1)),bh_(i+vec3(1,0,1)),f.x),mix(bh_(i+vec3(0,1,1)),bh_(i+vec3(1,1,1)),f.x),f.y),f.z);}';
// Clothes that sit on the skin are measured from the resting body: how far inside the edge of the cloth a point is, in meters
const CUT=`uniform vec3 sh_,el_,wl_,bu_;uniform vec4 m1_,m2_;uniform vec2 fit_; // m1: neck, waist, crotch, knee. m2: ankle, head, scale
 vec2 arm_(vec3 q){vec3 a=el_-sh_,b=wl_-el_,p=q-sh_;float s=dot(p,a)/dot(a,a),on=0.;if(s>.1&&s<1.25&&length(p-a*s)<.092)on=1.;if(q.x>el_.x-.045&&q.y>wl_.y-.28)on=1.;float s2=dot(q-el_,b)/dot(b,b);if(on>.5&&s2>0.&&s>.8)s=1.+s2;return vec2(s,on);}
 float cut_(vec3 r){vec3 q=vec3(abs(r.x),r.yz);float t=fit_.x,b=fit_.y;vec2 a=arm_(q);float sl=t<1.5?-1.:((t<2.5?.62:t<3.5?1.90:9.)-a.x)*.26,k=m2_.z,neck=m1_.x+(b>1.5?.020:-.010)*k+mix(.26,-.16,m2_.w)*max(min(q.z,.085*k)-.02*k,0.)-2.2*(1.-m2_.w)*max(q.z-.085*k,0.)-q.y;
  if(t>3.5&&q.y>m1_.x-.05){vec2 f=vec2(q.x,q.y-m2_.y-.036*k)/vec2(.060,.086);return q.z>.05?(length(f)-1.)*.07:.05;}
  float leg=b<1.5?-1.:b<2.5?q.y-(m1_.z-.135*k):b<3.5?q.y-(m2_.x+.042):1.;
  if(b>1.5)return a.y>.5&&a.x>.25?sl:min(neck,leg);
  float c=-1.;
  if(t>1.5)c=a.y>.5&&a.x>.25?sl:min(neck,q.y-(m1_.y-(b<.5?.075:.045)*k));
  else if(t>.5){ // a sporty surf top: one smooth edge all the way round, wide straps that run over the shoulders and in toward the spine
   float f=smoothstep(-.045,.045,q.z-.018),dn=bu_.y-.080,x=q.x,up=mix(dn+.056+.016*smoothstep(.02,.09,x),bu_.y+.022+.046*smoothstep(.0,.085,x)-.036*smoothstep(.095,.160,x),f),h=clamp((q.y-bu_.y)/.15,0.,1.);
   float xs=mix(.052+.050*h,.090+.012*h,f),bd=min(min(q.y-dn,up-q.y),.178-x),st=min(.0150-abs(x-xs),min(q.y-dn-.01,m1_.x+.005-q.y)),kk=max(.026-abs(bd-st),0.)/.026;c=max(bd,st)+kk*kk*.026*.25;}
  if(b>.5&&b<1.5&&a.y<.5){float zf=smoothstep(-.05,.05,q.z),lo=m1_.z-.012+mix(.056,.092,zf)*pow(clamp(q.x/.165,0.,1.),mix(1.5,1.05,zf));c=max(c,min(m1_.z+.148-q.y+.02*step(q.z,0.),(q.y-lo)*.8));}
  return c;}`;
const FIT_={value:new T.Vector2()},INK=[0,1,2].map(()=>({value:new T.Vector3()})),CLOTH={value:0}; // shared by both people: what is worn now, its colors, and if it is thin cloth or neoprene
const faceSkin=(map,W,K0,U,Y=0)=>{const f=(v,k=1)=>(v+Y*k).toFixed(4),z=Y?-.014:0;map.anisotropy=8;const m=new T.MeshPhysicalMaterial({map,vertexColors:true,color:new T.Color(2*W[0],2*W[1],2*W[2]),roughness:.55,clearcoat:.3,clearcoatRoughness:.3,specularIntensity:.8,sheen:.10,sheenColor:new T.Color(.5,.17,.09),sheenRoughness:.55});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 rp_;').replace('#include <begin_vertex>','#include <begin_vertex>\nrp_=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 rp_;float hr_,lm_;'+NZ+CUT).replace('#include <lights_physical_pars_fragment>',SKL('hr_')).replace('#include <color_fragment>',`#include <color_fragment>
   if(rp_.y<${K0.toFixed(4)}-(fit_.x>.5?.013:0.)||rp_.y<${f(1.66)}&&cut_(rp_)>.005)discard;{float m0=bd_(rp_*14.),m1=bd_(rp_*46.+5.);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.80,.72,.68),vec3(1.12,1.08,1.05),m0*.55+m1*.45)/vec3(.96,.90,.865),smoothstep(${f(1.60)},${f(1.545)},rp_.y));}{float e_=(1.-smoothstep(.65,1.,length(vec2((abs(rp_.x)-.031)/.0145,(rp_.y-${Y?1.573:1.6925})/.0062))))*step(.1,rp_.z);diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.3,.5,.2))*vec3(1.05,1.,.95),e_*.75);}lm_=dot(diffuseColor.rgb,vec3(.3,.5,.2));hr_=smoothstep(.075,.035,lm_)*(1.-smoothstep(${(.07+z).toFixed(3)},${(.12+z).toFixed(3)},rp_.z)*step(rp_.y,${f(1.705)}));${Y?'float bn_=smoothstep(-.050,-.066,rp_.z)*step(1.445,rp_.y);hr_=max(hr_,bn_);diffuseColor.rgb*=1.-.45*bn_;':''}diffuseColor.rgb*=.95+.10*bd_(rp_*230.);`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=mix(roughnessFactor,.46,hr_);`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {float b=mix(bd_(rp_*190.)*.00035+bd_(rp_*520.)*.00010,lm_*.028,hr_);vec3 gx=vec3(dFdx(b),dFdy(b),0.),px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);normal=normalize(abs(dt)*normal-sign(dt)*(gx.x*r1+gx.y*r2));}`).replace('#include <clearcoat_normal_fragment_maps>','clearcoatNormal=normal;').replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   {float wt=bd_(rp_*9.+3.)*.6+bd_(rp_*vec3(38.,11.,38.))*.4;material.clearcoat*=mix(smoothstep(.36,.66,wt),.7,hr_);vec3 dn=fwidth(normal);float vn=min(dot(dn,dn)*.5,.35)*hr_;material.roughness=min(1.,sqrt(material.roughness*material.roughness+vn));material.clearcoatRoughness=min(1.,sqrt(material.clearcoatRoughness*material.clearcoatRoughness+vn));}`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {float g_=dot(reflectedLight.indirectDiffuse,vec3(.3,.5,.2));vec3 al=max(diffuseColor.rgb,vec3(.001));float la=dot(al,vec3(.3,.5,.2));vec3 warm=g_*pow(al/la,vec3(.88))*vec3(1.05,.99,.96);reflectedLight.indirectDiffuse=mix(mix(reflectedLight.indirectDiffuse,warm,.80)*1.24,reflectedLight.indirectDiffuse,hr_);}`+FLESH('hr_'))};m.customProgramCacheKey=()=>'facekit7'+Y;return m};
// Light goes a little way into skin and comes out red, so the edge of a shadow on a person is soft and warm; and wet skin picks up the sky at its rim
const SKL=sk=>{const c=T.ShaderChunk.lights_physical_pars_fragment,a='reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );';return c.replace(a,`{vec3 w_=vec3(.28,.13,.08),l_=clamp((dot(geometryNormal,directLight.direction)+w_)/(1.+w_),0.,1.);l_*=mix(vec3(1.),l_,.35);reflectedLight.directDiffuse+=mix(l_*directLight.color,irradiance,${sk})*diffuseBRDF*(1.-F);}`)};
const FLESH=(h)=>`{float rm=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.5);reflectedLight.indirectDiffuse+=rm*reflectedLight.indirectDiffuse*.9*(1.-${h});vec3 cd_=clearcoatSpecularDirect;clearcoatSpecularDirect*=1.-.88*smoothstep(.0,.35,(cd_.b-cd_.r)/(cd_.b+1e-4));vec3 rd_2=reflectedLight.directSpecular;reflectedLight.directSpecular*=1.-.8*smoothstep(.0,.35,(rd_2.b-rd_2.r)/(rd_2.b+1e-4));}`; // the sky's fill light never sparkles blue on wet skin
// The shape under the skin, brought out: every normal is pushed away from the average of the skin around it, and the hollows between muscles are a little darker
const sculpt=(g,k,ao,ok)=>{const p=g.attributes.position,m=g.attributes.normal,c=g.attributes.color,N=p.count,id=new Int32Array(N),mp=new Map(),ix=g.index.array;let M=0;for(let i=0;i<N;i++){const q=Math.round(p.getX(i)*2e4)+'_'+Math.round(p.getY(i)*2e4)+'_'+Math.round(p.getZ(i)*2e4);let a=mp.get(q);if(a===undefined)mp.set(q,a=M++);id[i]=a}
 const n0=new Float32Array(M*3),q0=new Float32Array(M*3);for(let i=0;i<N;i++){const a=id[i]*3;n0[a]+=m.getX(i);n0[a+1]+=m.getY(i);n0[a+2]+=m.getZ(i);q0[a]=p.getX(i);q0[a+1]=p.getY(i);q0[a+2]=p.getZ(i)}
 const E=[];for(let i=0;i<ix.length;i+=3)for(let e=0;e<3;e++)E.push(id[ix[i+e]],id[ix[i+(e+1)%3]]);const blur=(src,it)=>{let a=src.slice(),b=new Float32Array(M*3),w=new Float32Array(M);for(let t=0;t<it;t++){b.set(a);w.fill(1);for(let i=0;i<E.length;i+=2){const u=E[i],v=E[i+1];w[u]++;w[v]++;for(let h=0;h<3;h++){b[u*3+h]+=a[v*3+h];b[v*3+h]+=a[u*3+h]}}for(let i=0;i<M;i++)for(let h=0;h<3;h++)b[i*3+h]/=w[i];[a,b]=[b,a]}return a};
 for(let i=0;i<M;i++){const l=Math.hypot(n0[i*3],n0[i*3+1],n0[i*3+2])||1;for(let h=0;h<3;h++)n0[i*3+h]/=l}
 const nb=blur(n0,14),qb=blur(q0,8);for(let i=0;i<N;i++){const a=id[i]*3,f=ok?ok(p.getX(i),p.getY(i),p.getZ(i)):1;if(f<=0)continue;let x=m.getX(i)+(n0[a]-nb[a])*k*f,y=m.getY(i)+(n0[a+1]-nb[a+1])*k*f,z=m.getZ(i)+(n0[a+2]-nb[a+2])*k*f;const l=Math.hypot(x,y,z)||1;m.setXYZ(i,x/l,y/l,z/l);
  const h=(qb[a]-q0[a])*n0[a]+(qb[a+1]-q0[a+1])*n0[a+1]+(qb[a+2]-q0[a+2])*n0[a+2],d=Math.max(.45,Math.min(1.10,1-h*ao*f));if(c){const e=d<1?d:1,u=Math.min(1,c.getX(i)*d);c.setXYZ(i,u,Math.min(1,c.getY(i)*d*Math.pow(e,.25)),Math.min(1,c.getZ(i)*d*Math.pow(e,.35)))}}m.needsUpdate=true;if(c)c.needsUpdate=true};
const TUCK=.045,DRAPE=.10; // how far the body is drawn in under the shorts, and how much of each settled drape moves the front of the cloth (all of it at the sides and back), so the front stays on top of a bent thigh
async function person(file,occ,cut){
 const cib=window.createImageBitmap;window.createImageBitmap=undefined; // read the skin pictures as plain images: locked-down pages refuse the faster way and the surfer turns white
 const raw=await new Response(new Blob([file]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),g=await new Promise((ok,no)=>new GLTFLoader().parse(raw,'',ok,no));window.createImageBitmap=cib;
 const K=g.asset.extras,body=g.scene,B={},rest={},par={};
 body.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isSkinnedMesh){o.frustumCulled=false;o.castShadow=o.receiveShadow=true}});
 body.updateMatrixWorld(true);for(const n in B)rest[n]=B[n].getWorldPosition(V());for(const n in B)par[n]=B[n].parent&&B[n].parent.isBone?B[n].parent.name:null;
 const mats={};body.traverse(o=>{if(o.isMesh)mats[o.material.name]=o.material});
 const up=(o,p)=>{const m=new T.MeshPhysicalMaterial({map:mats[o].map,...p});if(mats[o].map)mats[o].map.anisotropy=8;body.traverse(q=>{if(q.isMesh&&q.material===mats[o])q.material=m});return m};
 const nm=mats.skin.normalMap;if(nm)nm.anisotropy=8;const skin=up('skin',{normalMap:nm,normalScale:new T.Vector2(1,1).multiplyScalar(cut==='tie'?.8:1.2),vertexColors:true,color:new T.Color(.47,.355,.275),roughness:.50,clearcoat:.62,clearcoatRoughness:.22,sheen:.10,sheenColor:new T.Color(.5,.17,.09),sheenRoughness:.55,specularIntensity:.8});
 const side=v=>({value:V(Math.abs(v.x),v.y,v.z)}),wm=cut==='tie',U={fit_:FIT_,c0_:INK[0],c1_:INK[1],c2_:INK[2],thin_:CLOTH,sh_:side(rest.upperarm01_L),el_:side(rest.lowerarm01_L),wl_:side(rest.wrist_L),bu_:{value:V(...K.bust)},m1_:{value:new T.Vector4(rest.neck01.y,K.waist,K.crotch,rest.lowerleg01_L.y)},m2_:{value:new T.Vector4(rest.foot_L.y,rest.head.y,K.tall/1.8,K.neck?1:0)},hid_:{value:new T.Vector2(K.hidlo-.04,K.rim[2])},rim_:{value:new T.Vector2(...K.rim)},nk_:{value:9},rd_:{value:K.neck?0:.45}};
 skin.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 _cloth,_clothn;varying vec3 rp_;uniform vec2 hid_,rim_;'+CUT).replace('#include <beginnormal_vertex>','float ck_=smoothstep(-.006,.010,cut_(position));vec3 objectNormal=normalize(mix(normal,_clothn.xyz,ck_));{float sp_=(1.-smoothstep(.015,.075,abs(position.x)))*step(position.z,0.)*smoothstep(1.12,1.22,position.y)*(1.-ck_);objectNormal=normalize(mix(objectNormal,vec3(0.,objectNormal.yz),sp_*.9));}').replace('#include <begin_vertex>','vec3 transformed=position+ck_*(_cloth.xyz*.08+_clothn.xyz*(fit_.x<1.5?.0022:.0040));\nrp_=position;if(fit_.y<.5&&abs(position.x)<.24){vec2 rd=vec2(abs(position.x),position.z-hid_.y);float rm=mix(rim_.x,rim_.y,smoothstep(-.80,.66,rd.y/length(rd)));transformed-=normal*.014*smoothstep(rm+.034,rm-.002,position.y)*smoothstep(rm-.10,rm-.05,position.y);}');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 rp_;uniform vec2 hid_,rim_;uniform float nk_,rd_;uniform vec3 c0_,c1_,c2_;uniform float thin_;float sk_,wr_;'+NZ+CUT).replace('#include <lights_physical_pars_fragment>',SKL('sk_')).replace('#include <color_fragment>',`#include <color_fragment>
   if(rp_.y>nk_+.001&&cut_(rp_)<.0)discard;sk_=0.;wr_=0.;vec3 q=vec3(abs(rp_.x),rp_.yz);float sc=1./m2_.z;if(fit_.y<.5&&q.y>hid_.x&&q.x<.24){vec2 rd=vec2(q.x,q.z-hid_.y);if(q.y<mix(rim_.x,rim_.y,smoothstep(-.80,.66,rd.y/length(rd)))-.004)discard;}
   {float m0=bd_(rp_*14.),m1=bd_(rp_*46.+5.),m2=bd_(rp_*230.);diffuseColor.rgb*=mix(vec3(.80,.72,.68),vec3(1.12,1.08,1.05),m0*.55+m1*.45);diffuseColor.rgb*=.93+.14*m2;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.10,.80,.72),smoothstep(1.30,1.45,rp_.y*sc)*rd_);}
   float ct=cut_(rp_);if(ct>-.012){float aw=max(fwidth(rp_.x)+fwidth(rp_.y)+fwidth(rp_.z),.0004);sk_=clamp(ct/aw+.5,0.,1.);diffuseColor.rgb*=1.-.42*smoothstep(-.007,0.,ct);
    vec2 ar=arm_(q);float y=q.y*sc,seam=0.,sl=step(.5,ar.y);vec3 cc=c0_;
    if(fit_.x<1.5&&fit_.x>.5||fit_.y>.5&&fit_.y<1.5&&q.y<m1_.y){float gr=smoothstep(.0016,.0006,abs(ct-.0085));cc=c0_*mix(1.,.55,gr)*mix(1.,1.18,smoothstep(.0085,.0060,ct));}
    else if(thin_>.5){float rg=y+.62*q.x-(1.475+.05*step(q.z,0.));cc=c0_;float sd_=abs(q.z+.012+.05*(y-1.2));seam=max(smoothstep(.0026,.0010,abs(rg))*step(.06,q.x),smoothstep(.0024,.0010,sd_)*(1.-sl)*step(y,1.32));cc=mix(cc,c1_,smoothstep(.014,.0125,ct)*step(m1_.x-.09,q.y)*(1.-sl)*.8);cc=cc*(1.-.45*seam)+.010*seam;}
    else{cc=vec3(.0115,.0130,.0160);float yk=y+.30*q.x-1.335;float pan=smoothstep(-aw,aw,yk)*step(q.x,.30);cc=mix(cc,mix(c1_,c0_,.55)*.62+.004,pan*(fit_.x>3.5?.25:1.));seam=max(smoothstep(.0030,.0012,abs(yk))*step(q.x,.30),max(smoothstep(.0030,.0012,abs(y-.52-.04*q.x)),smoothstep(.0028,.0012,abs(q.z+.010+.05*(y-.7)))*step(y,1.30)*(1.-sl)));
     cc=mix(cc,mix(cc,c2_,.35),smoothstep(.0052,.0042,abs(yk+.0165))*step(q.x,.30));if(fit_.x>3.5&&(y<.13||ar.x>1.95))cc=vec3(.02);cc+=.035*seam;}
    cc*=mix(1.,.72,smoothstep(.006,.003,ct));{float wv=bd_(rp_*vec3(6.,4.,6.)+2.),k1=bd_(rp_*vec3(7.,30.,7.)+wv*3.5),k2=bd_(rp_*vec3(15.,64.,15.)+wv*5.+7.),r1=bd_(vec3((q.x*.75-q.y*.66)*46.+wv*3.,rp_.z*9.,3.)),ss_=smoothstep(.10,.34,q.x-.10);k1=mix(k1,r1,ss_);k2=mix(k2,r1,ss_);float cr=1.-abs(k1*2.-1.),c2=1.-abs(k2*2.-1.);float bend=mix(smoothstep(.34,.0,abs(y-1.10))*.75+.35,.75,ss_);wr_=(cr*cr*.72+c2*c2*.30)*bend+bd_(rp_*vec3(420.))*.03;cc*=.74+.42*wr_;}cc*=thin_>.5||fit_.x<1.5?.82:1.;diffuseColor.rgb=mix(diffuseColor.rgb,cc,sk_);}`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,thin_>.5?.78:.62,sk_);`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {float b0=bd_(rp_*62.),b1=bd_(rp_*190.);vec3 gx=vec3(dFdx(b0*.0016+b1*.00035),dFdy(b0*.0016+b1*.00035),0.),px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);normal=normalize(abs(dt)*normal-(1.-sk_)*sign(dt)*(gx.x*r1+gx.y*r2));if(sk_>.5){float b=wr_*(thin_>.5?.0062:.0040);gx=vec3(dFdx(b),dFdy(b),0.);normal=normalize(abs(dt)*normal-sign(dt)*(gx.x*r1+gx.y*r2));}}`).replace('#include <clearcoat_normal_fragment_maps>',`#include <clearcoat_normal_fragment_maps>
{ // the film of water breaks into beads and runs, so its shine does too
    float b0=bd_(rp_*vec3(150.,70.,150.)),b1=bd_(rp_*330.+9.);float b=b0*b0*.0007+smoothstep(.60,.95,b1)*.00012;vec3 gx=vec3(dFdx(b),dFdy(b),0.),px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);clearcoatNormal=normalize(abs(dt)*normal-(1.-sk_)*sign(dt)*(gx.x*r1+gx.y*r2));}`).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   {float wt=bd_(rp_*9.+3.)*.6+bd_(rp_*vec3(38.,11.,38.))*.4;material.clearcoat*=mix(smoothstep(.36,.66,wt),thin_>.5?.05:.14,sk_);}`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {float g_=dot(reflectedLight.indirectDiffuse,vec3(.3,.5,.2));vec3 al=max(diffuseColor.rgb,vec3(.001));float la=dot(al,vec3(.3,.5,.2));vec3 warm=g_*pow(al/la,vec3(.88))*vec3(1.05,.99,.96);reflectedLight.indirectDiffuse=mix(mix(reflectedLight.indirectDiffuse,warm,.80)*1.24,reflectedLight.indirectDiffuse,sk_);{float cl=dot(clearcoatSpecularIndirect,vec3(.3,.5,.2));clearcoatSpecularIndirect=mix(min(mix(vec3(cl),clearcoatSpecularIndirect,.35)*.26,vec3(.045)),clearcoatSpecularIndirect,sk_);}reflectedLight.indirectSpecular*=mix(.6,1.,sk_);}`+FLESH('sk_'))};skin.customProgramCacheKey=()=>'skinkit6';
 const hair=mats.hair;up('lash',{color:new T.Color(.6,.45,.38),roughness:.8,transparent:true,opacity:.62,alphaTest:.06,depthWrite:false,side:T.DoubleSide});const bm_=up('brow',{color:new T.Color(1.9,1.35,1.0),roughness:.9,transparent:true,opacity:.66,alphaTest:.05,depthWrite:false,side:T.DoubleSide});up('eye',{roughness:.12,color:new T.Color(.74,.70,.66),envMapIntensity:.6});
 body.traverse(q=>{if(q.isMesh&&q.material===bm_){const p=q.geometry.attributes.position;let a=9,b=0;for(let i=0;i<p.count;i++){const x=Math.abs(p.getX(i));a=Math.min(a,x);b=Math.max(b,x)}for(let i=0;i<p.count;i++){const k=(Math.abs(p.getX(i))-a)/(b-a);p.setY(i,p.getY(i)+.0030*(1-k)-.0034*Math.sin(Math.min(1,k*1.25)*3.1416)*k)}p.needsUpdate=true}}); // a calm brow, not an angry one
 body.traverse(q=>{if(q.isMesh&&q.material===skin)sculpt(q.geometry,cut==='tie'?.7:1.5,cut==='tie'?18:34,(x,y,z)=>z<0?.25+.75*Math.min(1,Math.abs(x)/.05):1)});
 // hands at rest are never flat: the fingers close a little and curl, the little finger most
 body.traverse(q=>{if(!q.isMesh||q.material!==skin)return;const p=q.geometry.attributes.position,m=q.geometry.attributes.normal,a=V(),b=V();for(const s of['_L','_R']){const w=rest['wrist'+s],n=PALM[s].n.clone().normalize(),d=PALM[s].d.clone().addScaledVector(n,-PALM[s].d.dot(n)).normalize(),x=V().crossVectors(d,n);if(s==='_R')x.negate();
  for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).sub(w);if(a.lengthSq()>.06)continue;let t=a.dot(d),h=a.dot(n),e=a.dot(x);const k0=.088;if(t<k0||t>.26)continue;const u=t-k0,k=11+Math.max(-1,Math.min(1,e/.04))*CURL,f=k*u;e*=1-.16*Math.min(1,u/.07);b.fromBufferAttribute(m,i);const bt=b.dot(d),bh=b.dot(n),be=b.dot(x),c=Math.cos(f),z=Math.sin(f);
   a.copy(w).addScaledVector(d,k0+z/k-h*z).addScaledVector(n,(1-c)/k+h*c).addScaledVector(x,e);p.setXYZ(i,a.x,a.y,a.z);b.set(0,0,0).addScaledVector(d,bt*c-bh*z).addScaledVector(n,bt*z+bh*c).addScaledVector(x,be);m.setXYZ(i,b.x,b.y,b.z)}}p.needsUpdate=m.needsUpdate=true});
 // a head made for this person: it takes the place of the plain one above the neck, unless a hood is worn
 let head=null;if(K.neck){let bg,fm;const old=[];body.traverse(q=>{if(!q.isMesh)return;if(q.material===skin)bg=q;else if(q.material===mats.face)fm=q;else if(q.material!==mats.shorts)old.push(q)});
  body.traverse(q=>{if(q.isMesh&&q.material===hair)q.visible=false});const oh=old.filter(q=>q.material!==hair),gx=bg.geometry,ix=gx.index,py=gx.attributes.position,lo=[],hi=[];for(let i=0;i<ix.count;i+=3){const t=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];(Math.min(py.getY(t[0]),py.getY(t[1]),py.getY(t[2]))>K.neck+.11?hi:lo).push(...t)}gx.setIndex(lo.concat(hi));
  const W=1.22,t_=wm?[1.13,.95,.82]:[1.10,.91,.76];skin.color.setRGB(K.tone[0]*W*t_[0]/.96,K.tone[1]*W*t_[1]/.90,K.tone[2]*W*t_[2]/.865);fm.material=faceSkin(mats.face.map,t_.map(v=>v*W),K.neck,U,K.facey||0);occ(fm.material);B.head.userData.hair=[];
  head=on=>{fm.visible=on;for(const o of oh)o.visible=!on;gx.setDrawRange(0,on?lo.length:Infinity);U.nk_.value=on?K.neck:9}}
 else{let bg,og;body.traverse(q=>{if(q.isMesh){if(q.material===skin)bg=q;if(q.material===hair)og=q}});const h=growHair({body:bg.geometry,old:og.geometry,rest,cut});og.removeFromParent();B.head.add(h.mesh);B.head.userData.hair=[h.mesh];if(wm){const t=tail();B.head.add(t.mesh);t.mesh.position.set(0,h.tie.y-rest.head.y,h.tie.z-rest.head.z);B.head.userData.hair.push(t.mesh);B.head.userData.tail=t}
  // the scalp is dark under the clumps
  const c=bg.geometry.attributes.color;for(let i=0;i<c.count;i++){const k=h.mask[i];if(k>0)c.setXYZ(i,c.getX(i)*(1-k*.97),c.getY(i)*(1-k*.965),c.getZ(i)*(1-k*.955))}c.needsUpdate=true}
 // Boardshorts, cut and sewn in a cloth simulation on this person's own body. Three drapes were settled by gravity: standing, knees bent and folded low.
 // Each leg moves between them with its own hip, and the folds of each drape come back as a picture of which way the cloth faces
 const so=mats.shorts,TX=[so.map,so.normalMap,so.metalnessMap||so.roughnessMap,so.emissiveMap,so.aoMap];TX.forEach(t=>{t.colorSpace=T.NoColorSpace;t.anisotropy=8;t.needsUpdate=true});const DR={value:new T.Vector2()};
 const vh=`attribute vec4 _db,_dt;uniform vec2 dr_;vec3 dw_(vec3 p){float k=mix(dr_.y,dr_.x,smoothstep(-.035,.035,p.x)),t=max(k-1.,0.),b=k-2.*t;return vec3(1.-b-t,b,t);}`,mv='vec3 w_=dw_(position);vec3 transformed=position+(_db.xyz*w_.y+_dt.xyz*w_.z)*mix(.5,'+DRAPE.toFixed(3)+',smoothstep(.02,.09,position.z));';
 const sm=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.62,side:T.DoubleSide,specularIntensity:.42,clearcoat:.16,clearcoatRoughness:.42,sheen:.16,sheenRoughness:.6,sheenColor:new T.Color(.2,.2,.2),envMapIntensity:.7});
 sm.defines={...sm.defines,USE_UV:''};sm.onBeforeCompile=s=>{Object.assign(s.uniforms,{c0_:INK[0],c1_:INK[1],c2_:INK[2],dr_:DR,t0_:{value:TX[0]},t1_:{value:TX[1]},t2_:{value:TX[2]},t3_:{value:TX[3]},t4_:{value:TX[4]}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 rp_,wv_;varying mat3 nm_;'+vh).replace('#include <begin_vertex>',mv+'rp_=position;wv_=w_;').replace('#include <skinnormal_vertex>',`#include <skinnormal_vertex>
   nm_=normalMatrix*mat3(skinMatrix);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 rp_,wv_;varying mat3 nm_;uniform vec3 c0_,c1_,c2_;uniform sampler2D t0_,t1_,t2_,t3_,t4_;float cv_,wt_;vec3 dt_;'+NZ).replace('#include <color_fragment>',`dt_=texture2D(t0_,vUv).rgb;cv_=dot(texture2D(t4_,vUv).rgb,wv_);
   {float n0=bd_(rp_*13.+4.),n1=bd_(rp_*41.);wt_=smoothstep(.30,.62,n0*.65+n1*.35);vec3 cc=mix(c0_,c1_,dt_.g);float inn=gl_FrontFacing?0.:1.;
   float st=smoothstep(.16,.36,dt_.r),cd=smoothstep(.55,.85,dt_.r);cc*=mix(1.,.62,smoothstep(.46,.22,dt_.b));cc=mix(cc,mix(cc,c2_,.20),st*(1.-inn));cc=mix(cc,c2_*.85+.03,cd*(1.-inn));
   cc*=mix(1.12,.62,smoothstep(.36,.80,cv_));cc*=mix(1.05,.62,wt_)*(.94+.12*bd_(rp_*420.));cc=mix(vec3(dot(cc,vec3(.3,.55,.15))),cc,1.04);diffuseColor.rgb=mix(cc,cc*.5,inn);}`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=mix(.86,.60,wt_);`).replace('#include <normal_fragment_maps>',`{vec3 on=texture2D(t1_,vUv).rgb*wv_.x+texture2D(t2_,vUv).rgb*wv_.y+texture2D(t3_,vUv).rgb*wv_.z;normal=normalize(nm_*(on*2.-1.))*faceDirection;
   float b=dt_.b*.0030*(1.-smoothstep(.0012,.0040,length(vViewPosition)*.0011))+bd_(rp_*620.)*.00010;vec3 gx=vec3(dFdx(b),dFdy(b),0.),px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);vec3 sl=(gx.x*r1+gx.y*r2)*sign(dt)/max(abs(dt),1e-12);normal=normalize(normal-sl*min(1.,.5/max(length(sl),1e-6)));vec3 vd=normalize(vViewPosition);float nv=dot(normal,vd);if(nv<.08)normal=normalize(normal+vd*(.08-nv));}`).replace('#include <clearcoat_normal_fragment_maps>','clearcoatNormal=normal;').replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   {vec3 dn=fwidth(normal);float vn=min(dot(dn,dn)*.6,.5);material.roughness=min(1.,sqrt(material.roughness*material.roughness+vn));material.clearcoat*=wt_*(1.-smoothstep(.02,.25,vn));}`).replace('#include <aomap_fragment>',`#include <aomap_fragment>
   {float ca=mix(1.,.45,smoothstep(.45,.95,cv_));reflectedLight.indirectDiffuse*=ca;reflectedLight.indirectSpecular*=ca;
   // wet cloth shines softly, it never glitters
   reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.05));reflectedLight.indirectSpecular=min(reflectedLight.indirectSpecular,vec3(.022));clearcoatSpecularDirect=min(clearcoatSpecularDirect,vec3(.05));clearcoatSpecularIndirect=min(clearcoatSpecularIndirect,vec3(.045));sheenSpecularDirect=min(sheenSpecularDirect,vec3(.02));sheenSpecularIndirect=min(sheenSpecularIndirect,vec3(.02));}`)};sm.customProgramCacheKey=()=>'sewn2';
 const dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});dm.onBeforeCompile=s=>{s.uniforms.dr_=DR;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+vh).replace('#include <begin_vertex>',mv)};dm.customProgramCacheKey=()=>'sewnd2';
 let shorts;body.traverse(q=>{if(q.isMesh&&q.material===so){q.material=sm;q.customDepthMaterial=dm;shorts=q}});occ(skin);occ(sm);
 // Under the shorts the body is drawn in a little, so a bent thigh never comes through the cloth. Measured from the hems and the waistband inward
 const tucks=[];{const g=shorts.geometry,p=g.attributes.position,ix=g.index.array,id=[],mp=new Map(),P=[];for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e4)).join();if(!mp.has(k)){mp.set(k,P.length);P.push(V(p.getX(i),p.getY(i),p.getZ(i)))}id.push(mp.get(k))}
  const E=new Map();for(let i=0;i<ix.length;i+=3)for(let e=0;e<3;e++){const a=id[ix[i+e]],b=id[ix[i+(e+1)%3]];if(a===b)continue;const k=a<b?a+'_'+b:b+'_'+a;E.set(k,(E.get(k)||0)+1)}
  const rim=new Set();for(const[k,n]of E)if(n===1)k.split('_').forEach(v=>rim.add(+v));let lo=9,hi=-9;for(const q of P){lo=Math.min(lo,q.y);hi=Math.max(hi,q.y)}const md=(lo+hi)/2,hem=[],top=[];for(const i of rim)(P[i].y<md?hem:top).push(P[i]);
  const near=(L,q)=>{let d=9,b=null;for(const r of L){if(L===hem&&r.x*q.x<0)continue;const t=Math.hypot(r.x-q.x,r.z-q.z);if(t<d){d=t;b=r}}return b},ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
  body.traverse(m=>{if(!m.isMesh||m.material!==skin)return;const a=m.geometry.attributes.position,n=m.geometry.attributes.normal,c=a.clone();let k=0;for(let i=0;i<a.count;i++){const q=V(a.getX(i),a.getY(i),a.getZ(i));if(q.y<lo||q.y>hi||Math.abs(q.x)>.3)continue;const h=near(hem,q),w=near(top,q);if(!h||!w)continue;
   const t=TUCK*ss(.012,.045,q.y-h.y)*ss(.03,.08,w.y-q.y);if(t>0){c.setXYZ(i,q.x-n.getX(i)*t,q.y-n.getY(i)*t,q.z-n.getZ(i)*t);k++}}
   tucks.push(on=>m.geometry.setAttribute('position',on?c:a));if(window.TK)console.log('tuck',lo,hi,hem.length,top.length,k)})}
 const tuck=on=>tucks.forEach(f=>f(on));
 const HP=K.hips,leg=(q,i)=>{const a=2*Math.acos(Math.min(1,Math.abs(q.w)))*57.2958;return a<HP[1][i]?a/HP[1][i]:Math.min(2,1+(a-HP[1][i])/(HP[2][i]-HP[1][i]))},drape=()=>DR.value.set(leg(B.upperleg01_L.quaternion,0),leg(B.upperleg01_R.quaternion,1));
 // the leash cuff on the back ankle
 {const m=new T.Mesh(new T.CylinderGeometry(.037,.041,.034,20,1,true),new T.MeshStandardMaterial({color:0x121418,roughness:.7,side:T.DoubleSide}));m.castShadow=true;m.position.set(0,.050,-.008);m.scale.setScalar(K.tall/1.8);B.foot_L.add(m)}
 return{body,B,rest,par,skin,sm,shorts,tuck,drape,head,h:K.tall/1.8}}
export async function makeSurfer(who='man'){
 const occ_=[];const root=new T.Group(),board=new T.Group(),body=new T.Group(),quiver={};let kind_='step',coat='sunset',turned=false;const read=o=>{const t=o.userData.tx;if(t){t.repeat.y=turned?1:-1;t.offset.y=turned?0:1}};
 const ride_=(k=kind_,c=coat)=>{kind_=k;coat=c;const id=k+c;if(!quiver[id]){board.add(quiver[id]=makeBoard(k,c));quiver[id].traverse(o=>{if(o.isMesh)occ_.push(o.material)});occ_.flush&&occ_.flush()}for(const n in quiver){quiver[n].visible=n===id;read(quiver[n])}deck=shape(k).deck};ride_();root.add(board);root.add(body);
 // The body shades itself. Fourteen balls ride on the bones, and every point of the skin, the shorts and the board is darker where they fill its view of the sky
 const OC=[['head','neck03',-.9,.115],['spine02','spine01',.3,.175],['spine04','spine03',.3,.16],['root','spine05',.2,.175]];for(const s of ['_L','_R'])OC.push(['upperleg01'+s,'lowerleg01'+s,.30,.095],['upperleg01'+s,'lowerleg01'+s,.78,.075],['lowerleg01'+s,'foot'+s,.45,.06],['upperarm01'+s,'lowerarm01'+s,.5,.055],['lowerarm01'+s,'wrist'+s,.55,.043]);
 const oc={value:OC.map(()=>new T.Vector4(0,-99,0,.1))},ocA=V(),ocB=V(),shadeSelf=()=>{hang();me.drape();B.head.userData.tail&&B.head.userData.tail.swing(B.head);OC.forEach(([a,b,k,r],i)=>{ocA.setFromMatrixPosition(B[a].matrixWorld).lerp(ocB.setFromMatrixPosition(B[b].matrixWorld),k);oc.value[i].set(ocA.x,ocA.y,ocA.z,r*H)})};
 const occ=(m)=>{if(m.userData.occ)return;m.userData.occ=1;const f0=m.onBeforeCompile,k0=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{f0&&f0.call(m,s,r);s.uniforms.oc_=oc;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 oc_['+OC.length+'];').replace('#include <aomap_fragment>',`#include <aomap_fragment>
   {mat3 iv_=transpose(mat3(viewMatrix));vec3 wn_=iv_*normal,wp_=cameraPosition-iv_*vViewPosition;float ao_=1.;for(int i=0;i<${OC.length};i++){vec3 v_=oc_[i].xyz-wp_;float d2_=dot(v_,v_),r2_=oc_[i].w*oc_[i].w*1.35;ao_*=1.-.92*clamp((dot(wn_,v_)/sqrt(d2_)+.12)*r2_/max(d2_,r2_*.8),0.,1.);}ao_=max(ao_,.10);
   vec3 aq_=mix(vec3(1.),pow(vec3(ao_),vec3(.82,1.,1.06)),1.);reflectedLight.indirectDiffuse*=aq_;reflectedLight.indirectSpecular*=ao_;reflectedLight.directDiffuse*=mix(1.,ao_,.45);
   #ifdef USE_CLEARCOAT
   clearcoatSpecularIndirect*=ao_;
   #endif
   }`)};m.customProgramCacheKey=()=>k0+'oc'};
 occ_.flush=()=>{for(const m of occ_)occ(m);occ_.length=0};occ_.flush();
 let B,rest,par,me,H=1;const crew={},load=k=>crew[k]||(crew[k]=person(k==='woman'?woman:man,occ,k==='woman'?'tie':'short').then(p=>{p.body.visible=false;body.add(p.body);return p}));
 const be=async k=>{who=k;const p=await load(k);if(who!==k)return;if(me)me.body.visible=false;me=p;({B,rest,par}=p);H=p.h;p.body.visible=true;api.B=B;put()};
 let set_='shorts',ink='reef';const put=()=>{const s=setOf(set_);FIT_.value.set(s.top,s.low);CLOTH.value=s.cloth?1:0;INKS[ink].c.forEach((c,i)=>INK[i].value.set(...c));if(!me)return;me.shorts.visible=s.low<1;me.tuck(s.low<1);for(const h of B.head.userData.hair)h.visible=s.top<4;me.head&&me.head(s.top<4)};
 const wear=(s,c)=>{set_=s;if(c)ink=c;put()};
 // the leash runs from the back ankle to the tail of the board and hangs in between
 const LS={value:[V(),V(),V()]},leash=(()=>{const g=new T.CylinderGeometry(.0034,.0034,1,6,22,true),m=new T.MeshStandardMaterial({color:0x15191d,roughness:.45});m.onBeforeCompile=s=>{s.uniforms.ls_=LS;s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform vec3 ls_[3];`).replace('#include <beginnormal_vertex>',`float k_=position.y+.5;vec3 tg_=normalize(mix(ls_[1]-ls_[0],ls_[2]-ls_[1],k_)+1e-5),sx_=normalize(cross(tg_,vec3(.13,.2,.97))),sy_=cross(sx_,tg_);vec3 objectNormal=sx_*normal.x+sy_*normal.z;`).replace('#include <begin_vertex>','vec3 transformed=mix(mix(ls_[0],ls_[1],k_),mix(ls_[1],ls_[2],k_),k_)+sx_*position.x+sy_*position.z;')};const o=new T.Mesh(g,m);o.frustumCulled=false;o.castShadow=false;root.add(o);return o})();
 const hang=()=>{const[a,b,c]=LS.value,S=shape(kind_);a.set(.0,.06,-.05);B.foot_L.localToWorld(a);root.worldToLocal(a);c.set(-.415*S.L,S.deck(-.415*S.L)+.006,0);board.localToWorld(c);root.worldToLocal(c);const d=a.distanceTo(c);b.copy(a).add(c).multiplyScalar(.5);b.x-=.16;b.y+=.10-Math.max(0,.9-d)*.05;b.z-=.10;leash.visible=body.visible};
 // pose solver: every bone is given a direction in the board's space
 const W={},lq={},tm=new T.Matrix4(),tm2=new T.Matrix4(),e=new T.Euler(0,0,0,'YXZ'),pos={};
 const FLIP=Q().setFromAxisAngle(V(0,1,0),Math.PI); // the model faces +z; on the board it faces the wave (-z)
 const yaw=(y,p,r)=>Q().setFromEuler(e.set(p,-y,r,'YXZ')).premultiply(FLIP);
 const joint=(n,from)=>pos[from].clone().add(rest[n].clone().sub(rest[from]).applyQuaternion(W[from]));
 const aim=(n,child,dir,pole,rpole)=>{basis(rest[child].clone().sub(rest[n]),rpole,tm);basis(dir,pole,tm2);W[n]=Q().setFromRotationMatrix(tm2.multiply(tm.invert()))};
 const limb=(a,a2,b,b2,c,target,pole,rpole)=>{const A=pos[a],l1=rest[b].distanceTo(rest[a]),l2=rest[c].distanceTo(rest[b]),d=target.clone().sub(A);let L=d.length();const mx=(l1+l2)*.995;if(L>mx){d.multiplyScalar(mx/L);L=mx}
  const u=d.clone().normalize(),q=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-q*q)),p=pole.clone().addScaledVector(u,-pole.dot(u)).normalize(),K=A.clone().addScaledVector(u,q).addScaledVector(p,h);
  const d1=K.clone().sub(A),end=A.clone().add(d),d2=end.clone().sub(K);aim(a,b,d1,p,rpole);W[a2]=W[a].clone();pos[b]=K;aim(b,c,d2,p,rpole);W[b2]=W[b].clone();pos[c]=end};
 function apply(P,noise=0,t=0){ // P: blended pose
  const n1=Math.sin(t*2.3)*.5+Math.sin(t*3.7+1)*.5,n2=Math.sin(t*2.9+2)*.5+Math.sin(t*4.6)*.5;
  const pq=yaw(P.py+n1*.03*noise,P.pp,P.pr),pp=V(P.p[0]*H,P.p[1]*H+deck(P.p[0])*.5+n2*.012*noise,P.p[2]);W.root=pq;
  // place so that the middle of the hips sits at the pelvis target
  const hip=rest.upperleg01_L.clone().add(rest.upperleg01_R).multiplyScalar(.5);pos.root=pp.clone().sub(hip.sub(rest.root).applyQuaternion(pq));
  const cq=yaw(P.py+P.cy+n2*.03*noise,P.pp+P.cp,P.pr+P.cr);['spine05','spine04','spine03','spine02','spine01'].forEach((n,i)=>{W[n]=pq.clone().slerp(cq,(i+1)/5);pos[n]=joint(n,par[n])});
  const hq=yaw(P.look[0]+n1*.05*noise,-P.look[1]+.05,P.cr*.4);W.neck01=cq.clone().slerp(hq,.35);pos.neck01=joint('neck01','spine01');W.neck03=cq.clone().slerp(hq,.65);pos.neck03=joint('neck03','neck01');W.head=hq;pos.head=joint('head','neck03');
  // feet flat on the deck, toes to the wave; the right foot is in front
  for(const [s,fx,ty] of[['_R',P.ff*H,P.tf],['_L',P.fb*H,P.tb]]){const pr=P.prone||0,fq=yaw(ty,0,0);if(pr>.001)fq.slerp(yaw(1.571,2.55,0),pr);W['foot'+s]=fq;W['toe'+s]=fq;const lift=P.lift||0;
   const heel=rest['foot'+s],sole=V(rest['toe'+s].x-heel.x,0,rest['toe'+s].z-heel.z).multiplyScalar(.5).applyQuaternion(fq);const an=V(fx-sole.x,mix(deck(Math.max(-.85,fx))+heel.y+lift-sole.y*pr,.20,pr*.999),(s==='_R'?.085:-.085)*pr-sole.z);
   pos['upperleg01'+s]=joint('upperleg01'+s,'root');const out=s==='_R'?.72:mix(.66,-.42,Math.min(1,P.prone*4||0));limb('upperleg01'+s,'upperleg02'+s,'lowerleg01'+s,'lowerleg02'+s,'foot'+s,an,V(out,.15,-1).lerp(V(.1,-1,s==='_R'?.25:-.25),pr),V(0,0,1))}
  for(const [s,h,k] of[['_R',P.hf,1],['_L',P.hb,-1]]){pos['clavicle'+s]=joint('clavicle'+s,'spine01');W['clavicle'+s]=cq.clone();
   const tg=V(h[0]*H+n1*.03*noise*k,h[1]*H+n2*.035*noise,h[2]*H+n1*.02*noise),ra=rest['lowerarm01'+s].clone().sub(rest['upperarm01'+s]).normalize(),ci=cq.clone().invert();
   {const g=tg.clone().sub(joint('upperarm01'+s,'clavicle'+s)).normalize().applyQuaternion(ci),sw=Q().setFromUnitVectors(ra,g);W['clavicle'+s]=cq.clone().multiply(Q().slerp(sw,.22*(1-.6*(P.prone||0))))}
   pos['upperarm01'+s]=joint('upperarm01'+s,'clavicle'+s);limb('upperarm01'+s,'upperarm02'+s,'lowerarm01'+s,'lowerarm02'+s,'wrist'+s,tg,(k<0?V(.62,-.35,-.60).applyQuaternion(cq).add(V(0,-.55,0)):V(-.15,-.9,.5)).lerp(V(-.2,.8,k*.8),P.prone||0),V(0,0,-1));
   {const full=W['upperarm01'+s],c=W['clavicle'+s],sw=Q().setFromUnitVectors(ra,ra.clone().applyQuaternion(full).applyQuaternion(c.clone().invert())).premultiply(c);W['upperarm01'+s]=sw.clone().slerp(full,.30);W['upperarm02'+s]=sw.slerp(full,.75)}
   {const fd=pos['wrist'+s].clone().sub(pos['lowerarm01'+s]).normalize(),pr=P.prone||0,D=fd.clone().add(V(.10,-.10,-.04)).normalize();basis(PALM[s].d,PALM[s].n,tm);basis(D,V(.10*k,-1,-.22*k),tm2);const h2=Q().setFromRotationMatrix(tm2.multiply(tm.invert()));W['wrist'+s]=W['lowerarm02'+s].clone().slerp(h2,.92);W['lowerarm02'+s].slerp(h2.multiply(Q().setFromUnitVectors(rest['wrist'+s].clone().sub(rest['lowerarm01'+s]).normalize(),PALM[s].d)),.45)}}
  B.root.position.copy(pos.root);for(const n in B){const p=par[n];lq[n]=p?W[p].clone().invert().multiply(W[n]):W[n];B[n].quaternion.copy(lq[n])}}
 const cur=JSON.parse(JSON.stringify(POSES.trim)),tmp={};
 // each part of the body is on its own spring: eyes first, then shoulders, then hips, and the hands swing in last and a little too far
 const vel=JSON.parse(JSON.stringify(cur),(k,v)=>typeof v==='number'?0:v),SP={look:[17,1],cy:[12.5,.85],cr:[11,.85],cp:[11,.9],p:[10.5,.80],py:[9,.9],pp:[10,.85],pr:[10,.9],hf:[9.5,.62],hb:[8.2,.60]};
 function blend(w,dt,quick=1,snapTo=false){let s=0;for(const n in w)s+=w[n];const go=(o,v,i,to,f,z)=>{if(snapTo){o[i]=to;v[i]=0;return}f*=quick;const n=dt>.02?3:1,h=dt/n;for(let q=0;q<n;q++){v[i]+=((to-o[i])*f*f-2*z*f*v[i])*h;o[i]+=v[i]*h}};
  for(const key of KEYS){const a=POSES.trim[key],[f,z]=SP[key]||[15,1];if(Array.isArray(a)){for(let i=0;i<a.length;i++){let v=0;for(const n in w)v+=POSES[n][key][i]*w[n]/s;go(cur[key],vel[key],i,v,f,z)}}else{let v=0;for(const n in w)v+=(POSES[n][key]||0)*w[n]/s;go(cur,vel,key,v,f,z)}}return cur}
 const api={turn(k){turned=k;for(const n in quiver)read(quiver[n])},wear,be,shadeSelf,take:ride_,root,board,body,apply,blend,cur};await be(who);await load(who==='man'?'woman':'man');return api}
