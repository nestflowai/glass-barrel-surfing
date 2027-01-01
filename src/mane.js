// Long wet hair. The roots lie on the head the scan already has; from the nape down it hangs on seven strings of weights,
// held together sideways, that rest on the real shape of the neck and the back. Only the strings are worked out here: the graphics card bends the strands along them.
import * as T from 'three';
const G=7,N=6,SEG=.081,TH=1.12;const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const LONG=[.138,.074,.042]; // the color of the hair, dry it would be a light brown
export function mane({face,skin,rest,B}){
 let sd=31;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+(b-a)*rnd(),H=rest.head,CZ=.065;
 // how far out the head reaches, for every angle round the back and every height
 const AN=29,YN=20,Y0=1.42,DY=.0135,R=new Float32Array(AN*YN),P=face.attributes.position;
 for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.atan2(x,-(z-CZ)),u=Math.round((a/1.9*.5+.5)*(AN-1)),v=Math.round((y-Y0)/DY);if(u<0||u>=AN||v<0||v>=YN)continue;const k=v*AN+u;R[k]=Math.max(R[k],Math.hypot(x,z-CZ))}
 for(let t=0;t<3;t++)for(let v=0;v<YN;v++)for(let u=0;u<AN;u++){const k=v*AN+u;if(R[k])continue;let s=0,n=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const p=u+a,q=v+b;if(p<0||q<0||p>=AN||q>=YN)continue;const r=R[q*AN+p];if(r){s+=r;n++}}if(n)R[k]=s/n}
 {const S=R.slice();for(let v=1;v<YN-1;v++)for(let u=1;u<AN-1;u++){let s=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)s+=S[(v+a)*AN+u+b];R[v*AN+u]=Math.max(s/9,S[v*AN+u]*.985)}}
 const rad=(a,y)=>{const u=cl((a/1.9*.5+.5)*(AN-1),0,AN-1.001),v=cl((y-Y0)/DY,0,YN-1.001),i=u|0,j=v|0,f=u-i,g=v-j;return mix(mix(R[j*AN+i],R[j*AN+i+1],f),mix(R[j*AN+AN+i],R[j*AN+AN+i+1],f),g)};
 const at=(a,y,h,o)=>{const r=rad(a,y)+h;return o.set(Math.sin(a)*r,y,CZ-Math.cos(a)*r)};
 // where the hair leaves the head: low at the back, higher behind the ears
 const ya=a=>1.586+.006*Math.pow(Math.abs(a)/TH,2),ang=u=>(u/(G-1)*2-1)*TH,anch=[];for(let g=0;g<G;g++){const a=ang(g),y=ya(a),p=at(a,y,.004,V());anch.push(p.sub(H))}
 const pos=[],nor=[],hg=[],hr=[],uv=[],idx=[],p=V(),n=V(),HS=5,LS=11;
 const card=(ua,a0,y0,wd,lay,L,uc,cv,r)=>{const b0=pos.length/3,aa=ang(ua),y1=ya(aa);for(let g=0;g<=HS+LS;g++){const on=g<HS,k=g/(HS+LS);let w=wd*(.55+.45*sm(0,.25,k));
   if(on){const t=g/HS,e=t*t*(3-2*t),a=mix(a0,aa,e),y=mix(y0,y1,t),h=.0012+lay*.0075*sm(0,.8,t);at(a,y,h,p);n.set(Math.sin(a),.25,-Math.cos(a)).normalize();const c=Math.cos(a),s=Math.sin(a),sl=(aa-a0)*rad(a,y)/Math.max(.02,y0-y1);for(const q of[-1,1]){const x=q*w;pos.push(p.x+c*x-H.x,p.y+sl*x*.8-H.y,p.z+s*x-H.z);nor.push(n.x+c*q*.35,n.y,n.z+s*q*.35);hg.push(ua,0,0,-1);hr.push(r,lay);uv.push(q*.5+.5,k)}}
   else{const s=(g-HS)/LS*L,kk=(g-HS)/LS;w*=1-.55*kk*kk;for(const q of[-1,1]){pos.push(0,0,0);nor.push(q*.35,0,1);hg.push(mix(ua,uc,cv*sm(0,.75,kk)),s,mix(.0012+lay*.0075-.004,.002+lay*.013*(1-.55*kk),sm(0,.25,kk)),q*w);hr.push(r,lay);uv.push(q*.5+.5,k)}}
   if(g<HS+LS){const q=b0+g*2;idx.push(q,q+2,q+1,q+1,q+2,q+3)}}};
 // under everything a closed layer, so no skin shows through
 for(let i=0;i<30;i++){const u=i/29*(G-1);card(u,ang(u)*.96,1.618+rr(-.008,.014),.0066,0,.78+.12*Math.sin(i*2.4)+rr(-.04,.04),u,.0,i*.37%1)}
 // wet hair hangs in ropes: each has its own length, and its strands close in on it toward the tip
 const RO=[];for(let i=0;i<31;i++)RO.push({u:cl((i+.5+rr(-.45,.45))/31*(G-1),.05,G-1.05),L:rr(.70,1.0)*(1-.10*Math.pow(Math.abs((i-15)/15),2)),l:rr(.25,1),r:rnd()});
 for(const q of RO)for(let i=0;i<9;i++){const u=cl(q.u+rr(-.30,.30),0,G-1),a=ang(u);card(u,a*rr(.95,1.12)+rr(-.05,.05),1.612+.052*Math.pow(rnd(),.8)-.008*Math.pow(a/TH,2)*rnd(),rr(.0018,.0037),cl(q.l+rr(-.45,.35)),q.L*rr(.78,1.04),q.u,rr(.40,.88),(q.r*.6+rnd()*.4))}
 // and a few thin ones that went their own way
 for(let i=0;i<44;i++){const u=rr(0,G-1);card(u,ang(u)*rr(.95,1.15),1.612+.052*rnd(),rr(.0011,.0018),rr(.8,1.25),rr(.62,.98),cl(u+rr(-.7,.7),0,G-1),1,rnd())}
 const g=new T.BufferGeometry(),f=(k,a,s)=>g.setAttribute(k,new T.Float32BufferAttribute(a,s));f('position',pos,3);f('normal',nor,3);f('hg',hg,4);f('hr',hr,2);f('uv',uv,2);g.setIndex(idx);
 const U={g_:{value:Array.from({length:G*(N+1)},()=>V())},wn_:{value:new T.Vector2()}};
 const VS=`uniform vec3 g_[${G*(N+1)}];uniform vec2 wn_;attribute vec4 hg;attribute vec2 hr;varying vec3 tv_;
 vec3 gp_(int c,float s){float t=clamp(s*${N}.,0.,${N}.-.001);int i=int(t);float f=t-float(i);int b=c*${N+1};vec3 p1=g_[b+i],p2=g_[b+i+1],p0=i>0?g_[b+i-1]:p1*2.-p2,p3=i<${N-1}?g_[b+i+2]:p2*2.-p1;return .5*(2.*p1+(p2-p0)*f+(2.*p0-5.*p1+4.*p2-p3)*f*f+(3.*p1-p0-3.*p2+p3)*f*f*f);}
 vec3 gs_(float u,float s){u=clamp(u,0.,${G-1}.-.001);int i=int(u);return mix(gp_(i,s),gp_(i+1,s),fract(u));}
 vec3 no_(float u,float s){vec3 d=gs_(u,min(s+.1,1.))-gs_(u,max(s-.1,0.)),a=gs_(${G-1}.,s)-gs_(0.,s);return normalize(cross(normalize(a+vec3(1e-6,0.,0.)),normalize(d+vec3(0.,-1e-5,0.))));}
 void hair_(inout vec3 p,inout vec3 n,out vec3 t){if(hg.w<-.5){t=vec3(0.,-1.,0.);n=normalize(mix(normalize(n),no_(hg.x,.30),.5*smoothstep(.06,.30,uv.y)));return;}float i=clamp(floor(hg.x+.5),1.,${G-2}.);vec3 c=gs_(hg.x,hg.y),d=gs_(hg.x,min(hg.y+.06,1.))-gs_(hg.x,max(hg.y-.06,0.)),a=gs_(i+1.,hg.y)-gs_(i-1.,hg.y);t=normalize(d+vec3(0.,-1e-5,0.));a-=t*dot(a,t);a=normalize(a+vec3(1e-6,0.,0.));vec3 o=normalize(cross(a,t));
  vec3 m=gs_(i+1.,hg.y)+gs_(i-1.,hg.y)-2.*gs_(i,hg.y);o=normalize(o-a*dot(m,o)*0.);float s_=smoothstep(.08,.75,hg.y)*wn_.x,q_=.5+.36*sin(hg.x*5.3+1.)+.12*(fract(hr.x*13.7)-.5),k_=.5+.36*sin(hg.x*8.9+2.6)+.12*(fract(hr.x*41.3)-.5); // the faster the ride, the more the strands stand off each other, and they flutter
  float fl_=sin(wn_.y+hg.y*5.+hr.x*2.+hg.x*2.3)*.6+sin(wn_.y*1.7+hg.y*9.+hg.x*4.1)*.4;float wa_=smoothstep(.10,.6,hg.y)*(.0075*sin(hg.y*13.+hr.x*7.+hg.x*1.7)+.004*sin(hg.y*23.+hg.x*5.));p=c+a*wa_+o*(hg.z*(1.+.7*s_)+s_*(q_*.036+fl_*.008*hg.y))+a*(hg.w*(1.+.6*s_)+s_*((k_-.5)*.022+fl_*.004));n=normalize(o*n.z+a*(n.x+(hg.x/${G-1}.-.5)*1.1));float ha_=(hg.x/${G-1}.*2.-1.)*${TH};n=normalize(mix(vec3(sin(ha_),.25,-cos(ha_)),n,.5+.5*smoothstep(0.,.42,hg.y)));}`;
 const mat=new T.MeshStandardMaterial({color:new T.Color(...LONG),roughness:.46,side:T.DoubleSide,alphaTest:.3,alphaToCoverage:true,envMapIntensity:.55});
 mat.onBeforeCompile=q=>{q.uniforms.g_=U.g_;q.uniforms.wn_=U.wn_;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 hr_,hu_;'+VS).replace('#include <beginnormal_vertex>','vec3 objectNormal=normal,hp_=position,ht_;hair_(hp_,objectNormal,ht_);tv_=normalMatrix*ht_;hr_=hr;hu_=uv;').replace('#include <begin_vertex>','vec3 transformed=hp_;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 hr_,hu_;varying vec3 tv_;float sh1_,sh2_,oc1_;float h1_(float x){return fract(sin(x*127.1+hr_.x*311.7)*43758.5);}float hn_(float x){float i=floor(x),f=x-i;return mix(h1_(i),h1_(i+1.),f*f*(3.-2.*f));}`).replace('#include <map_fragment>',`float sx_=hu_.x+.10*sin(hu_.y*5.+hr_.x*9.)*hu_.y,s1_=hn_(sx_*7.),s2_=hn_(sx_*17.+40.),w_=fwidth(hu_.x),fr_=smoothstep(.10,.40,w_);
   diffuseColor.a=smoothstep(1.02,.86,hu_.y+(1.-s1_)*.30*hu_.y)*smoothstep(0.,.14,hu_.x)*smoothstep(1.,.86,hu_.x);diffuseColor.a*=mix(1.,smoothstep(.12,.42,s1_*.6+s2_*.4),hu_.y*hu_.y*.8);diffuseColor.a=mix(diffuseColor.a,step(hu_.y,.93-.18*fract(hr_.x*7.)),fr_);diffuseColor.a*=smoothstep(.0,.07,hu_.y+(s1_-.5)*.05);
   // the sun bleaches the top layer and the ends; every rope has its own shade
   {float st_=smoothstep(.30,.85,hr_.x+.22*(s2_-.5))*(.35+.65*hr_.y),tip_=smoothstep(.25,.95,hu_.y);oc1_=mix(.34,1.,smoothstep(0.,.75,hr_.y));diffuseColor.rgb*=mix(vec3(.66,.60,.57),vec3(3.35,3.12,2.95),st_*(.26+.74*smoothstep(.10,.85,hu_.y)))*mix(1.,1.05,tip_*.8)*mix(mix(.60,1.30,s1_*.45+s2_*.55),.95,fr_);diffuseColor.rgb*=mix(.55,1.,oc1_)*mix(vec3(1.25,1.2,1.15),vec3(.86),smoothstep(.12,.42,hu_.y));}`).replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
   normal=normalize(vNormal);if(dot(normal,normalize(vViewPosition))<-.25)normal=-normal;nonPerturbedNormal=normal;
   sh1_=(s2_-.5)*.30+(hr_.x-.5)*.16;sh2_=(s1_-.5)*.34+(hr_.x-.5)*.20;`).replace('#include <lights_physical_pars_fragment>',T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;',`{vec3 T_=normalize(tv_),h_=normalize(directLight.direction+geometryViewDir);float w1=clamp((dot(geometryNormal,directLight.direction)+.35)/1.35,0.,1.),a1=dot(normalize(T_+geometryNormal*(sh1_-.06)),h_),a2=dot(normalize(T_+geometryNormal*(sh2_+.10)),h_);
   reflectedLight.directSpecular+=directLight.color*w1*oc1_*(.0085*pow(max(1.-a1*a1,0.),110.)*vec3(1.,.95,.88)+.10*pow(max(1.-a2*a2,0.),18.)*material.diffuseColor);
   float b_=clamp(-dot(directLight.direction,geometryViewDir),0.,1.),e_=1.-clamp(abs(dot(geometryNormal,geometryViewDir)),0.,1.);reflectedLight.directDiffuse+=directLight.color*b_*b_*e_*e_*material.diffuseColor*.55;}`).replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );','float dotNL=clamp((dot(geometryNormal,directLight.direction)+.25)/1.25,0.,1.);')).replace('#include <aomap_fragment>',`#include <aomap_fragment>
   {float gi_=dot(reflectedLight.indirectDiffuse,vec3(.3,.5,.2)),al_=dot(diffuseColor.rgb,vec3(.3,.5,.2));reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,gi_*diffuseColor.rgb/max(al_,1e-4),.75)*oc1_*1.1;float sp_=dot(reflectedLight.indirectSpecular,vec3(.3,.5,.2));reflectedLight.indirectSpecular=sp_*vec3(1.,.93,.84)*oc1_*.16;}`)};mat.customProgramCacheKey=()=>'mane14';
 const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;mesh.name='mane';
 {const d=new T.MeshDepthMaterial({side:T.DoubleSide});d.onBeforeCompile=q=>{q.uniforms.g_=U.g_;q.uniforms.wn_=U.wn_;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\n'+VS).replace('#include <begin_vertex>','vec3 transformed=position,hn2_=normal,ht_;hair_(transformed,hn2_,ht_);tv_=ht_;')};d.customProgramCacheKey=()=>'maned6';mesh.customDepthMaterial=d}
 // the back, as a sheet of depths, in the space of the chest at rest
 const XN=15,ZN=16,X0=-.21,DX=.03,BY=1.02,BD=.028,Z=new Float32Array(XN*ZN).fill(9),SP=skin.attributes.position;for(let i=0;i<SP.count;i++){const x=SP.getX(i),y=SP.getY(i),z=SP.getZ(i);if(y<BY-.02||y>1.455)continue;const u=(x-X0)/DX,v=(y-BY)/BD;for(let a=0;a<2;a++)for(let b=0;b<2;b++){const i=Math.floor(u)+a,j=Math.floor(v)+b;if(i>=0&&i<XN&&j>=0&&j<ZN)Z[j*XN+i]=Math.min(Z[j*XN+i],z)}}
 const back=(x,y)=>{const u=(x-X0)/DX,v=(y-BY)/BD;if(u<0||v<0||u>=XN-1||v>=ZN-1)return 9;const i=u|0,j=v|0,f=u-i,g=v-j,a=Z[j*XN+i],b=Z[j*XN+i+1],c=Z[j*XN+XN+i],d=Z[j*XN+XN+i+1];return Math.max(a,b,c,d)>5?9:mix(mix(a,b,f),mix(c,d,f),g)};
 let m_=0;const W=[],O=[],A=[],A1=anch.map(()=>V()),m0=V(),m1=V(),d=V(),w=V(),q=V(),nk=V(),nk2=V(),hc=V(),CR=rest.spine01.clone(),wind=V(),D0=anch.map(()=>V()),dl=anch.map((a,g)=>{const t=ang(g);return V(-Math.sin(t)*.04,-1,-Math.cos(t)*.16).normalize()}),qt=new T.Quaternion(),q0=new T.Quaternion();for(let i=0;i<G*(N+1);i++){W.push(V());O.push(V())}for(let i=0;i<G;i++)A.push(V());
 const wide0=anch.map((a,i)=>i?a.distanceTo(anch[i-1]):0),wide=(g,i)=>wide0[g]*mix(1.0,1.42,i/N);let on=false;
 const cd=V(),step=(h,head,chest)=>{cd.set(0,-1,0).transformDirection(chest.matrixWorld); // wet hair clings to the back

  for(let g=0;g<G;g++){W[g*(N+1)].copy(A[g]);for(let i=1;i<=N;i++){const k=g*(N+1)+i,a=W[k];d.copy(a).sub(O[k]).multiplyScalar(Math.exp(-h*(i<3?7:4.6)));O[k].copy(a);a.add(d);a.y-=9.8*h*h;a.addScaledVector(wind,h*h*(.4+.6*i/N)).addScaledVector(cd,h*h*3.6)}}
  for(let t=0;t<5;t++)for(let g=0;g<G;g++)for(let i=1;i<=N;i++){const k=g*(N+1)+i,a=W[k],b=W[k-1];
    d.copy(a).sub(b);const l=d.length()||1e-4;if(i===1){d.multiplyScalar(1/l).addScaledVector(D0[g],.28).normalize();a.copy(b).addScaledVector(d,SEG)}else{const c=(l-SEG)/l*.5;a.addScaledVector(d,-c);b.addScaledVector(d,c)}
    if(g){const c=W[k-N-1];d.copy(a).sub(c);const l=d.length()||1e-4,m=wide(g,i),e=l>m?(l-m)/l*.42:l<m*(m_=mix(.97,.90,i/N))?(l-m*m_)/l*.4:0;if(e){a.addScaledVector(d,-e);c.addScaledVector(d,e)}}
    if(i>1){// it does not fold sharply
     const c=W[k-2];d.copy(a).sub(c);const l=d.length()||1e-4,m=SEG*1.92;if(l<m)a.addScaledVector(d,(m-l)/l*.5)}
    // the head, the neck, the back
    d.copy(a).sub(hc);let r=d.length();if(r<.094)a.addScaledVector(d,(.094-r)/Math.max(r,.01));
    w.copy(nk2).sub(nk);const u=cl(d.copy(a).sub(nk).dot(w)/w.lengthSq(),-.3,1);d.copy(a).sub(q.copy(nk).addScaledVector(w,u));r=d.length();const nr=mix(.080,.068,u);if(r<nr)a.addScaledVector(d,(nr-r)/Math.max(r,.01));
    q.copy(a);chest.worldToLocal(q);const z=back(q.x+CR.x,q.y+CR.y)-CR.z-.011;if(z<5&&q.z>z&&q.z<z+.13){q.z=z;const p=chest.localToWorld(q);d.copy(p).sub(a);a.copy(p);O[k].addScaledVector(d,.8).lerp(a,.10)}}};
 const swing=(dt,head,chest,neck)=>{mesh.updateWorldMatrix(true,false);hc.set(0,1.585-H.y,.062-H.z);mesh.localToWorld(hc);neck.getWorldPosition(nk);head.getWorldPosition(nk2);m1.set(0,0,0);for(let g=0;g<G;g++){A1[g].copy(anch[g]);mesh.localToWorld(A1[g]);m1.addScaledVector(A1[g],1/G);D0[g].copy(dl[g]).transformDirection(mesh.matrixWorld)}
  mesh.getWorldQuaternion(qt);const jump=!on||m1.distanceTo(m0)>1.2||qt.angleTo(q0)>.9;q0.copy(qt);d.copy(m1).sub(m0);
  if(jump){on=true;wind.set(0,0,0);U.wn_.value.x=0;const dn=V(0,-1,-.15).transformDirection(chest.matrixWorld);for(let g=0;g<G;g++){A[g].copy(A1[g]);for(let i=0;i<=N;i++){const k=g*(N+1)+i;W[k].copy(A[g]).addScaledVector(dn,SEG*i);O[k].copy(W[k])}}for(let i=0;i<70;i++)step(1/60,head,chest)}
  else if(dt>0){const n=Math.min(4,Math.ceil(dt*75)),h=Math.min(dt,.066)/n;// it travels with the surfer and feels the air going by
   w.copy(d).divideScalar(dt);const l=w.length();if(l>9)w.multiplyScalar(9/l);wind.lerp(w.multiplyScalar(-.95),1-Math.exp(-6*dt));{const k=sm(2.2,7.5,wind.length());U.wn_.value.x=k;U.wn_.value.y=(U.wn_.value.y+dt*(5+wind.length()*2.2))%628.3185}for(const a of W)a.add(d);for(const a of O)a.add(d);const S=A.map(a=>a.clone().add(d));for(let i=1;i<=n;i++){for(let g=0;g<G;g++)A[g].copy(S[g]).lerp(A1[g],i/n);step(h,head,chest)}}
  else{for(const a of W)a.add(d);for(const a of O)a.add(d);for(let g=0;g<G;g++){A[g].copy(A1[g]);W[g*(N+1)].copy(A[g])}}
  m0.copy(m1);const im=q_.copy(mesh.matrixWorld).invert();for(let i=0;i<W.length;i++)U.g_.value[i].copy(W[i]).applyMatrix4(im)},q_=new T.Matrix4();
 return{mesh,swing,W,tris:idx.length/3}}
