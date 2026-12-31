// Clothes with a real edge. The cloth is cut out of the resting body along its hems, pushed out by its own thickness and closed with a rolled rim, so it sits on the skin instead of being painted on it.
import * as T from 'three';import{split}from'./hips.js';import{SHORTS}from'./shorts.js';
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const oval=(x,y,a,b)=>{const u=Math.max(x,0)/a,v=Math.max(y,0)/b,g=u**1.3,h=v**1.3,e=Math.max((g*u+h*v)**(1/2.3),.05);return(e-1)*e**1.3/Math.max(Math.hypot(g/a,h/b),1e-3)};
// the same measure as cut_ in the shaders: meters inside the edge of the cloth
export const cutter=(U,t,b)=>{const sh=U.sh_.value,el=U.el_.value,wl=U.wl_.value,bu=U.bu_.value,m1=U.m1_.value,m2=U.m2_.value,ax=el.x-sh.x,ay=el.y-sh.y,az=el.z-sh.z,bx=wl.x-el.x,by=wl.y-el.y,bz=wl.z-el.z,aa=ax*ax+ay*ay+az*az,bb=bx*bx+by*by+bz*bz;
 return(x0,y,z)=>{const x=Math.abs(x0),px=x-sh.x,py=y-sh.y,pz=z-sh.z;let s=(px*ax+py*ay+pz*az)/aa,on=0;if(s>.1&&s<1.25&&Math.hypot(px-ax*s,py-ay*s,pz-az*s)<.092)on=1;if(x>el.x-.045&&y>wl.y-.28)on=1;const s2=((x-el.x)*bx+(y-el.y)*by+(z-el.z)*bz)/bb;if(on&&s2>0&&s>.8)s=1+s2;
  const sl=t<1.5?-1:((t<2.5?.62:t<3.5?1.90:9)-s)*.26,k=m2.z,neck=m1.x+(b>1.5?.020:.008)*k+mix(.26,-.16,m2.w)*Math.max(Math.min(z,.085*k)-.02*k,0)-2.2*(1-m2.w)*Math.max(z-.085*k,0)-y;
  const leg=b<1.5?-1:b<2.5?y-(m1.z-.135*k):b<3.5?y-(m2.x+.042):1;if(b>1.5)return on&&s>.25?sl:Math.min(neck,leg);
  let c=-1;if(t>1.5)c=on&&s>.25?sl:Math.min(neck,y-(m1.y-HEM*k));
  else if(t>.5){const f=ss(-.045,.045,z-.010),xs=mix(.0895,.0985,f);c=Math.min(y-bu.y+.080,oval(x,bu.y+mix(.095,.125,f)-y,xs-.0148,mix(.085,.088,f)),oval(.176-x,bu.y+mix(.088,.100,f)-y,.176-xs-.0148,mix(.092,.100,f)),.172-x,m1.x+.034-y)}
  if(b>.5&&b<1.5&&!on){const zf=ss(-.05,.05,z),lo=m1.z-.012-.024*(1-ss(.030,.085,x))+mix(.056,.092,zf)*Math.pow(cl(x/.165,0,1),mix(1.5,1.05,zf));c=Math.max(c,Math.min(m1.z+.160-y,(y-lo)*.8))}
  return c}};
export const HEM=.075; // how far a shirt comes down over the waistband
// The folds a bent joint makes, in meters. r: resting point. The same lines move the cloth and shade it
export const FOLD=SHORTS+`uniform float bn_[5];uniform vec4 jt_[5];uniform float thk_,shr_;
 float rg_(float s){s=abs(fract(s)-.5)*2.;return s*s*(3.-2.*s);}
 float fd1_(vec3 q,int i,vec3 ax,vec3 inn,float R){vec3 p=q-jt_[i].xyz;float s=dot(p,ax);vec3 o=p-ax*s;float l=length(o);if(l>R||abs(s)>.16)return 0.;float c=dot(o/max(l,1e-4),inn),t=length(o-inn*dot(o,inn));float n1=bd_(q*26.+float(i)*7.),n2=bd_(q*61.+3.);
  float lam=mix(.026,.017,thk_),in_=smoothstep(-.25,.55,c),u=(s+sign(s)*t*.55*smoothstep(0.,.02,abs(s))+(n1-.5)*.018+(n2-.5)*.005)/lam;
  float h=rg_(u)*mix(.45,1.,n1)*exp(-s*s/mix(.0060,.0042,thk_))*in_;return h*bn_[i];}
 float fold_(vec3 r){float h=0.;vec3 q=vec3(abs(r.x),r.yz);int e=r.x>0.?0:1;
  // shorts hang in a few soft upright folds that open toward the hem, and pull in short creases from the fork
  if(shr_>1.5){float t=clamp((so_.w+.03-r.y)/max(so_.w-so_.y,.01),0.,1.);vec2 c=normalize(vec2(q.x-mix(ho_.x,ko_.x,.3),r.z-.02)+1e-5);float s=sign(r.x)*3.;float a=bd_(vec3(c*2.3+s,r.y*2.6+s)),b=bd_(vec3(c*4.4-s,r.y*4.+9.));
   h=(smoothstep(.34,.80,a)*.0085+smoothstep(.42,.9,b)*.0032)*t*t*(3.-2.*t);
   float u=q.x*.80-(r.y-so_.w-.018),w=q.x*.55+(r.y-so_.w+.01);float fr=smoothstep(.0,.05,r.z)*smoothstep(.012,.035,q.x)*smoothstep(.15,.09,q.x);
   h+=(smoothstep(.55,1.,rg_(w/.050+bd_(r*13.)*.35))*.0022)*fr*exp(-w*w/.0030);
   float hb=bn_[4];float y=r.y-ho_.y-.012;h+=rg_((y+q.x*.30+(bd_(r*15.)-.5)*.03)/.036)*exp(-y*y/.0022)*smoothstep(-.02,.05,r.z)*smoothstep(.02,.05,q.x)*hb*.0060;return h;}
  vec3 a=normalize(wl_-sh_);vec3 fi=normalize(vec3(0.,0.,1.)-a*a.z);h+=fd1_(r,e,vec3(r.x>0.?a.x:-a.x,a.yz),fi,.075)*mix(.0072,.0050,thk_);
  h+=fd1_(r,2+e,vec3(0.,1.,0.),vec3(0.,0.,-1.),.11)*mix(.0082,.0034,thk_);
  {float y=r.y-jt_[4].y,n1=bd_(r*vec3(17.,22.,17.)),lam=mix(.038,.026,thk_),u=(y+abs(r.x)*.35+(n1-.5)*.034)/lam;h+=rg_(u)*mix(.35,1.,n1)*exp(-y*y/.0075)*smoothstep(-.05,.05,r.z-.01)*smoothstep(.24,.16,q.x)*bn_[4]*mix(.0100,.0080,thk_);}
  // thick rubber gathers a little in the small of the back and under the arm even when the body is straight
  if(thk_<.5&&shr_<.5){float y=r.y-m1_.y+.004,n1=bd_(r*vec3(15.,24.,15.)+7.);h+=rg_((y-q.x*.30+(n1-.5)*.040)/.030)*mix(.2,1.,n1)*exp(-y*y/.0018)*smoothstep(.03,-.03,r.z)*smoothstep(.20,.13,q.x)*.0036;
   vec2 v=vec2(q.x-(sh_.x-.015),r.y-sh_.y+.075);float l=length(v),an=atan(v.y,-v.x);h+=rg_(an*2.9+bd_(r*17.+3.)*.8)*smoothstep(.02,.045,l)*exp(-l/.030)*step(q.x,sh_.x+.01)*mix(.0014,.0010,smoothstep(.03,-.02,r.z));
   y=r.y-m1_.z+.012;h+=rg_((y+(n1-.5)*.03)/.024)*mix(.3,1.,n1)*exp(-y*y/.0006)*smoothstep(.0,-.03,r.z)*.0026;}
  // a shirt is never quite still: it hangs in soft upright folds toward the hem and pulls in creases from under the arm
  if(shr_>.5){float ay=sh_.y-.085,x=q.x,tor=smoothstep(.215,.165,x);
   float d=(1.-smoothstep(m1_.y-.01,ay,r.y))*tor;vec2 c=normalize(vec2(r.x,r.z*1.35)+1e-5);float w=(r.y-m1_.y);float n0=bd_(vec3(c*4.6+vec2(w*1.6,w*.7),r.y*4.)+11.),n3=bd_(vec3(c*9.+vec2(-w*2.2,w*2.),r.y*6.)+31.);
   h+=(smoothstep(.30,.84,n0)*.0040+smoothstep(.40,.9,n3)*.0012)*d;
   vec2 v=vec2(x-(sh_.x-.012),r.y-ay);float l=length(v),an=atan(v.y,-v.x);h+=rg_(an*2.6+bd_(r*19.)*.7)*smoothstep(.035,.07,l)*exp(-l/.085)*tor*.0018*(1.-.6*smoothstep(-.02,.02,v.y));
   float se=smoothstep(.2,.26,x);h+=se*smoothstep(.40,.8,bd_(vec3(r.x*30.,(r.y+r.z)*13.,(r.y-r.z)*9.)))*.0010;}
  return h;}`;
export function sew(g,cut,o){const A=g.attributes,ix=g.index.array,n0=A.position.count,lim=o.count||ix.length;
 const P=[],N=[],U=[],C=[],D=[],J=[],W=[],c=[],E=o.over,BX=[],BY=[],Z0=[0,0,0];
 const get=(a,i,k)=>{const r=[];for(let h=0;h<k;h++)r.push(a.getComponent(i,h));return r};
 const map=new Map(),use=i=>{let v=map.get(i);if(v!==undefined)return v;v=P.length;map.set(i,v);const p=get(A.position,i,3);P.push(p);N.push(get(A.normal,i,3));U.push(get(A.uv,i,2));BX.push(A._bend?get(A._bend,i,A._bend.itemSize):Z0);BY.push(A._bendn?get(A._bendn,i,A._bendn.itemSize):Z0);C.push(get(A._cloth,i,3));D.push(get(A._clothn,i,3));J.push(get(A.skinIndex,i,4));W.push(get(A.skinWeight,i,4));c.push(cut(...p));return v};
 let F=[];for(let i=0;i<lim;i+=3){const a=ix[i],b=ix[i+1],d=ix[i+2],q=[a,b,d].map(k=>cut(A.position.getX(k),A.position.getY(k),A.position.getZ(k)));if(Math.max(...q)>(o.smooth?-.03:-.004))F.push([use(a),use(b),use(d)])}
 const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
 const between=(a,b,t)=>{const m=new Map();J[a].forEach((j,i)=>m.set(j,(m.get(j)||0)+W[a][i]*(1-t)));J[b].forEach((j,i)=>m.set(j,(m.get(j)||0)+W[b][i]*t));const a_=[...m].sort((x,y)=>y[1]-x[1]),l=a_[4]?a_[4][1]:0,e=a_.slice(0,4).map(q=>[q[0],q[1]-l]);while(e.length<4)e.push([0,0]);const s=e.reduce((x,y)=>x+y[1],0)||1;const v=P.length;P.push(lerp(P[a],P[b],t));N.push(lerp(N[a],N[b],t));U.push(lerp(U[a],U[b],t));BX.push(lerp(BX[a],BX[b],t));BY.push(lerp(BY[a],BY[b],t));C.push(lerp(C[a],C[b],t));D.push(lerp(D[a],D[b],t));J.push(e.map(q=>q[0]));W.push(e.map(q=>q[1]/s));c.push(cut(...P[v]));return v};
 const slice=(L,keep)=>{const mm=new Map(),at=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;let v=mm.get(k);if(v!==undefined)return v;if(a>b)[a,b]=[b,a];let lo=0,hi=1;const s=c[a]>L;for(let i=0;i<14;i++){const m=(lo+hi)/2,p=lerp(P[a],P[b],m);(cut(...p)>L)===s?lo=m:hi=m}v=between(a,b,(lo+hi)/2);c[v]=L;mm.set(k,v);return v},R=[];
  for(const f of F){const q=f.map(v=>c[v]>L),n=q[0]+q[1]+q[2];if(n===3){R.push(f);continue}if(n===0){if(!keep)R.push(f);continue}const i=q.indexOf(n===1),a=f[i],b=f[(i+1)%3],d=f[(i+2)%3],x=at(a,b),y=at(a,d);if(n===1){R.push([a,x,y]);if(!keep)R.push([x,b,d],[x,d,y])}else{R.push([x,b,d],[x,d,y]);if(!keep)R.push([a,x,y])}}F=R};
 const fine=(len,ok)=>{const mm=new Map(),mid=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;let v=mm.get(k);if(v===undefined){const p=P[a],q=P[b],l=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);v=l>len&&ok((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2)?between(a,b,.5):-1;mm.set(k,v)}return v},R=[];
  for(const[a,b,d]of F){const x=mid(a,b),y=mid(b,d),z=mid(d,a),n=(x>=0)+(y>=0)+(z>=0);if(!n)R.push([a,b,d]);else if(n===3)R.push([a,x,z],[x,b,y],[z,y,d],[x,y,z]);else{let v=[a,b,d],e=[x,y,z];if(n===1){while(e[0]<0){v=[v[1],v[2],v[0]];e=[e[1],e[2],e[0]]}R.push([v[0],e[0],v[2]],[e[0],v[1],v[2]])}else{while(e[2]>=0){v=[v[1],v[2],v[0]];e=[e[1],e[2],e[0]]}R.push([v[1],e[1],e[0]],[v[0],e[0],e[1]],[v[0],e[1],v[2]])}}}F=R};
 if(o.smooth){const ne=(x,y,z)=>{const d=cut(x,y,z);return d>-.02&&d<.034};fine(.011,ne);fine(.0055,ne)}slice(0,true);if(o.zone){fine(.0105,o.zone);fine(.0070,o.zone)}slice(o.hem,false);
 const nrm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)},O=[],M=[],n1=P.length;
 // swimwear hugs the body, so it is its hem that shows every small jump in how the skin is tied to the bones. The hem gets an even share of both sides, over seams too, and stays one clean line in any bend
 if(o.calm){const id=new Map(),nb=[],w=[],bx=[],by=[],nn=[],m=[],of=P.map((p,i)=>{const k=p.map(x=>Math.round(x*2e4)).join();let v=id.get(k);if(v===undefined){v=w.length;id.set(k,v);nb.push(new Set());w.push(new Map(J[i].map((j,h)=>[j,W[i][h]]).filter(q=>q[1]>0)));bx.push(BX[i].slice());by.push(BY[i].slice());nn.push([0,0,0]);m.push(o.calm(p))}for(let h=0;h<3;h++)nn[v][h]+=N[i][h];return v});
  for(const f of F)for(let e=0;e<3;e++){const a=of[f[e]],b=of[f[(e+1)%3]];if(a!==b){nb[a].add(b);nb[b].add(a)}}
  for(let t=0;t<24;t++){const go=w.map((r0,i)=>{const n=nb[i].size;if(!n||m[i]<=0)return null;const k=m[i]*.8,g=k/n,r=new Map(),x=bx[i].map(v=>v*(1-k)),y=by[i].map(v=>v*(1-k));for(const[j,v]of r0)r.set(j,v*(1-k));for(const q of nb[i]){for(const[j,v]of w[q])r.set(j,(r.get(j)||0)+v*g);for(let h=0;h<x.length;h++){x[h]+=bx[q][h]*g;y[h]+=by[q][h]*g}}return[r,x,y]});go.forEach((q,i)=>{if(q)[w[i],bx[i],by[i]]=q})}
  for(let i=0;i<n1;i++){const v=of[i];N[i]=nrm(nn[v]);if(m[v]<=0)continue;BX[i]=bx[v];BY[i]=by[v];const a_=[...w[v]].sort((x,y)=>y[1]-x[1]),l=a_[4]?a_[4][1]:0,e=a_.slice(0,4).map(q=>[q[0],q[1]-l]);while(e.length<4)e.push([0,0]);const S=e.reduce((x,y)=>x+y[1],0)||1;J[i]=e.map(q=>q[0]);W[i]=e.map(q=>q[1]/S)}}
 // away from the edge the cloth bridges the hollows between muscles; at the edge it follows the skin
 for(let i=0;i<n1;i++){const k=ss(0,.03,c[i]);D[i]=nrm(nrm(N[i]).map((x,h)=>mix(x,D[i][h],.25+.75*k)));const t=o.th+(o.lip||0)*(c[i]<=o.hem+1e-6?1:0)+(o.ease?o.ease(P[i],c[i]):0);let p=P[i].map((x,h)=>x+C[i][h]*.08*k+D[i][h]*t);if(E)p=E(p,P[i],c[i],t,i,J,W);O.push(p);M.push(D[i])}
 // the cloth passes the bend of the waist on over a wide stretch, so a deep lean rolls it instead of folding it shut
 if(o.roll){const id=new Map(),w=[],nb=[],m=[],of=P.map(p=>{const k=p.map(x=>Math.round(x*2e4)).join();let v=id.get(k);if(v===undefined){v=w.length;id.set(k,v);w.push(null);nb.push(new Set());m.push(o.roll(p))}return v});for(let i=0;i<n1;i++)if(!w[of[i]])w[of[i]]=new Map(J[i].map((j,h)=>[j,W[i][h]]).filter(q=>q[1]>0));
  for(const f of F)for(let e=0;e<3;e++){const a=of[f[e]],b=of[f[(e+1)%3]];if(a!==b){nb[a].add(b);nb[b].add(a)}}
  const on=m.map((v,i)=>v>.001&&nb[i].size?i:-1).filter(i=>i>=0);for(let t=0;t<30;t++){const nw=on.map(i=>{const r=new Map(),k=m[i]*.8,g=k/nb[i].size;for(const[j,v]of w[i])r.set(j,v*(1-k));for(const n of nb[i])for(const[j,v]of w[n])r.set(j,(r.get(j)||0)+v*g);return r});on.forEach((i,h)=>{w[i]=nw[h]})}
  for(let i=0;i<n1;i++){if(m[of[i]]<=.001)continue;const e=[...w[of[i]]].sort((x,y)=>y[1]-x[1]).slice(0,4);while(e.length<4)e.push([0,0]);const s=e.reduce((x,y)=>x+y[1],0)||1;J[i]=e.map(q=>q[0]);W[i]=e.map(q=>q[1]/s)}}
 // the rolled rim along every open edge
 const id=new Map(),key=i=>P[i].map(x=>Math.round(x*2e4)).join(),ed=new Map();F.forEach(f=>{for(let e=0;e<3;e++){const a=f[e],b=f[(e+1)%3];if(c[a]!==0||c[b]!==0)continue;const k=[key(a),key(b)].sort().join('|');ed.set(k,ed.has(k)?null:[a,b])}});
 const RW=[0,.8,1.571,2.4,3.05],rim=i=>{let v=id.get(i);if(v)return v;const p=P[i],e=.002,g_=[0,1,2].map(h=>{const a=p.slice(),b=p.slice();a[h]+=e;b[h]-=e;return cut(...b)-cut(...a)}),n=D[i],d=g_[0]*n[0]+g_[1]*n[1]+g_[2]*n[2],x=nrm(g_.map((q,h)=>q-d*n[h])),r=(o.th+(o.lip||0)+.0012)/2;v=RW.map(a=>{const s=Math.sin(a),k=Math.cos(a),q=O.length;O.push(O[i].map((y,h)=>y-n[h]*r*(1-k)+x[h]*s*r*.9));M.push(n.map((y,h)=>y*k+x[h]*s));U.push(U[i]);BX.push(BX[i]);BY.push(BY[i]);J.push(J[i]);W.push(W[i]);P.push(P[i]);c.push(-r*a);return q});id.set(i,v);return v};
 let nr=0;for(const e of ed.values()){if(!e)continue;const a=rim(e[0]),b=rim(e[1]);nr++;for(let k=0;k<RW.length-1;k++)F.push([a[k],a[k+1],b[k]],[b[k],a[k+1],b[k+1]])}
 const G=new T.BufferGeometry(),n=O.length,fl=(a,k)=>{const r=new Float32Array(n*k);a.forEach((v,i)=>r.set(v,i*k));return new T.BufferAttribute(r,k)};
 G.setAttribute('position',fl(O,3));G.setAttribute('normal',fl(M,3));G.setAttribute('uv',fl(U,2));G.setAttribute('_rest',fl(P,3));G.setAttribute('_cut',new T.BufferAttribute(Float32Array.from(c),1));G.setAttribute('skinWeight',fl(W,4));const j=new Uint16Array(n*4);J.forEach((v,i)=>j.set(v,i*4));G.setAttribute('skinIndex',new T.BufferAttribute(j,4));G.setIndex(F.flat());if(A._bend)split(G,i=>P[i][0]*(o.side?o.side(P[i][1]):1),BX.flat(),BY.flat(),o.left||1);G.userData={rim:nr,faces:F.length};return G}
// A hood: a smooth shell stretched over the head, hair and ears pressed flat under it, cut open round the face and tucked into the collar
export function hood(face,{eye,neck,k,nz}){const p=face.attributes.position,NB=72,NT=22,yb=neck-.030*k,yc=eye+.012*k,NY=22,NR=NT+NY,ce=.062*k,pick=[];for(let i=0;i<p.count;i++)if(p.getY(i)>eye-.06*k&&p.getY(i)<eye+.04*k)pick.push(p.getZ(i));pick.sort((a,b)=>a-b);const zc=(pick[pick.length*.02|0]+pick[pick.length*.98|0])/2-.012;
 const axis=y=>{const t=ss(neck+.075*k,neck+.01*k,y);return zc+(nz(y)-zc)*t},R=new Float32Array(NR*NB);
 // rows 0..NT-1 go from the crown down to the brow, the rest go down to the collar
 const bin=(x,y,z)=>{if(y>yc){const c=zc,h=Math.hypot(x,z-c),r=Math.hypot(h,y-yc);return[(1-Math.atan2(y-yc,h)/1.5708)*(NT-.5)-.5,r,Math.atan2(x,z-c)]}return[NT-1+(yc-y)/(yc-yb)*NY,Math.hypot(x,z-axis(y)),Math.atan2(x,z-axis(y))]};
 for(let i=0;i<p.count;i++){const[q,r,a]=bin(p.getX(i),p.getY(i),p.getZ(i));if(q>NR+.5||r>.17*k||p.getY(i)<neck+.045*k&&r>(.072+.45*Math.max(0,p.getY(i)-neck-.02*k))*k)continue;const u=Math.round(q),w=Math.round((a/6.28319+1)*NB);for(let s=-1;s<2;s++)for(let t=-1;t<2;t++){const h=u+s;if(h>=0&&h<NR){const j=h*NB+(w+t+NB)%NB;R[j]=Math.max(R[j],r)}}}
 const blur=(a,n)=>{let A=a.slice();for(let t=0;t<n;t++){const B=new Float32Array(A.length);for(let h=0;h<NR;h++)for(let w=0;w<NB;w++){let m=0,s=0;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){let e=h+u,f=(w+v+NB)%NB;if(e<0){e=0;f=(f+NB/2)%NB}if(e>=NR)e=NR-1;const g=(u?1:2)*(v?1:2),r=A[e*NB+f];if(r>0){m+=r*g;s+=g}}B[h*NB+w]=s?m/s:0}A=B}return A};
 let S=R;for(let t=0;t<6&&S.some(v=>v<=0);t++)S=blur(S,1).map((v,i)=>R[i]>0?R[i]:v);const wide=blur(S,14);S=S.map((v,i)=>Math.min(v,wide[i]+.002));S=blur(S,4);
 const at=(h,w)=>{const a=w/NB*6.28319,r=S[Math.min(h,NR-1)*NB+w%NB]-.0015;if(h<NT){const e=(1-(h+.5)/(NT-.5))*1.5708,q=Math.max(0,e);return[Math.sin(a)*Math.cos(q)*r,yc+Math.sin(q)*r,zc+Math.cos(a)*Math.cos(q)*r]}const y=yc-(h-NT+1)/NY*(yc-yb);return[Math.sin(a)*r,y,axis(y)+Math.cos(a)*r]};
 const P=[],ix=[];for(let h=0;h<NR;h++)for(let w=0;w<NB;w++)P.push(at(h,w));const top=P.length;{let y=0;for(let w=0;w<NB;w++)y+=P[w][1]/NB;P.push([0,y+.0008,zc])}
 for(let w=0;w<NB;w++){const v=(w+1)%NB;ix.push(top,w,v);for(let h=0;h<NR-1;h++){const a=h*NB+w,b=h*NB+v,c=a+NB,d=b+NB;ix.push(a,c,b,b,c,d)}}
 // it moves with the skin under it
 const n=P.length,J=new Uint16Array(n*4),W=new Float32Array(n*4),sj=face.attributes.skinIndex,sw=face.attributes.skinWeight;P.forEach((q,i)=>{const m=new Map();let s=0;for(let v=0;v<p.count;v+=2){const d=(p.getX(v)-q[0])**2+(p.getY(v)-q[1])**2+(p.getZ(v)-q[2])**2;if(d>.0016)continue;const g=Math.exp(-d/.00018)+1e-9;s+=g;for(let h=0;h<4;h++)m.set(sj.getComponent(v,h),(m.get(sj.getComponent(v,h))||0)+sw.getComponent(v,h)*g)}const e=[...m].sort((x,y)=>y[1]-x[1]).slice(0,4),t=e.reduce((x,y)=>x+y[1],0)||1;e.forEach((q,h)=>{J[i*4+h]=q[0];W[i*4+h]=q[1]/t})});
 const G=new T.BufferGeometry(),z=()=>new T.BufferAttribute(new Float32Array(n*3),3),uv=new Float32Array(n*2).fill(.985);G.setAttribute('position',new T.BufferAttribute(Float32Array.from(P.flat()),3));G.setAttribute('uv',new T.BufferAttribute(uv,2));G.setIndex(ix);G.computeVertexNormals();G.setAttribute('_cloth',z());G.setAttribute('_clothn',new T.BufferAttribute(G.attributes.normal.array.slice(),3));G.setAttribute('skinIndex',new T.BufferAttribute(J,4));G.setAttribute('skinWeight',new T.BufferAttribute(W,4));return G}
// meters outside the edge of the opening round the face
export const opening=(o,x,y,z)=>{const u=x/o.w,v=(y-o.y)/o.h,e=Math.pow(Math.pow(Math.abs(u),2.35)+Math.pow(Math.abs(v),2.35),1/2.35);return z<o.z?.2:(e-1)*o.w*1.05};

// The body passes a bend from one bone to the next over a wider, even stretch. A point can follow four bones at most, so the weakest one fades to nothing before another takes its place. Without that, a straight hem came out as a staircase
export function even(g,mask,first,n=14){const A=g.attributes,N=A.position.count,ix=g.index.array,id=new Map(),of=new Int32Array(N),w=[],nb=[],m=[];for(let i=0;i<N;i++){const x=A.position.getX(i),y=A.position.getY(i),z=A.position.getZ(i),k=Math.round(x*2e4)+'_'+Math.round(y*2e4)+'_'+Math.round(z*2e4);let v=id.get(k);if(v===undefined){v=w.length;id.set(k,v);const r=new Map();for(let h=0;h<4;h++){const q=A.skinWeight.getComponent(i,h);if(q>0)r.set(A.skinIndex.getComponent(i,h),(r.get(A.skinIndex.getComponent(i,h))||0)+q)}if(first)first(r,x,y,z);w.push(r);nb.push(new Set());m.push(mask(x,y,z))}of[i]=v}
 for(let f=0;f<ix.length;f+=3)for(let e=0;e<3;e++){const a=of[ix[f+e]],b=of[ix[f+(e+1)%3]];if(a!==b&&(m[a]>0||m[b]>0)){nb[a].add(b);nb[b].add(a)}}
 const on=m.map((v,i)=>v>.001&&nb[i].size?i:-1).filter(i=>i>=0);for(let t=0;t<n;t++){const nw=on.map(i=>{const r=new Map(),k=m[i]*.8,q=k/nb[i].size;for(const[j,v]of w[i])r.set(j,v*(1-k));for(const n of nb[i])for(const[j,v]of w[n])r.set(j,(r.get(j)||0)+v*q);return r});on.forEach((i,h)=>{w[i]=nw[h]})}
 for(let i=0;i<N;i++){if(m[of[i]]<=.001)continue;const a_=[...w[of[i]]].sort((x,y)=>y[1]-x[1]),l=a_[4]?a_[4][1]:0,e=a_.slice(0,4).map(q=>[q[0],q[1]-l]);while(e.length<4)e.push([0,0]);const s=e.reduce((x,y)=>x+y[1],0)||1;for(let h=0;h<4;h++){A.skinIndex.setComponent(i,h,e[h][0]);A.skinWeight.setComponent(i,h,e[h][1]/s)}}A.skinIndex.needsUpdate=A.skinWeight.needsUpdate=true}
