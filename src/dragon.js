// The Silver Dragon, Qiantang River, Hangzhou, China: a tidal bore that runs up the river through the middle of the city. There is no beach.
// z is upstream, the way the wave runs, compass 215. x is compass 125. The banks and every building stand where they really are (dragondata.js, see CREDITS).
import * as T from 'three';import {RIV,TOWN} from './dragondata.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const side=(L,z)=>{const u=cl((z-RIV.z0)/RIV.st,0,L.length-1.001),i=Math.floor(u);return mix(L[i],L[i+1],u-i)};
export const bankL=z=>side(RIV.l,z),bankR=z=>side(RIV.r,z);
export const dragonCoast=()=>2600;
// how far onto the land a spot is: under 0 is river
const inland=(x,z)=>Math.max(bankL(z)-x,x-bankR(z));
// the seawall: rocks at its foot, a stone slope, a wall, the promenade, the green strip, the city
const CUT=[[-26,-4.2],[-7,-1.1],[0,.2],[10,3.4],[10.3,4.7],[10.8,4.7],[10.9,4.0],[24,4.05],[25,4.5],[74,5.0],[76,4.7],[104,4.7],[106,5],[2600,6]];
export const dragonHeight=(x,z)=>{const d=inland(x,z);if(d<=CUT[0][0])return-4.2;let i=1;while(i<CUT.length-1&&CUT[i][0]<d)i++;const a=CUT[i-1],b=CUT[i];return mix(a[1],b[1],cl((d-a[0])/(b[0]-a[0])))};
export function silverdragon(K){const{mat,grp,box,add,inst,put,leafy,plm,marina,rnd,rr,br,of,mm,cap,sph,rockM,rockG,GL}=K,Z0=RIV.z0,Z1=Z0+RIV.st*(RIV.l.length-1);
 // ---- the two banks
 {const pos=[],col=[],uv=[],ix=[],cc=[[.15,.115,.075],[.17,.13,.085],[.21,.17,.12],[.36,.34,.30],[.44,.42,.38],[.50,.48,.44],[.36,.35,.33],[.42,.40,.37],[.075,.10,.035],[.09,.12,.04],[.13,.13,.135],[.13,.13,.135],[.10,.125,.05],[.16,.17,.12]],n=CUT.length;
  for(const s of[-1,1]){const o=pos.length/3,m=Math.round((Z1-Z0)/40);for(let j=0;j<=m;j++){const z=Z0+j*40,b=s<0?bankL(z):bankR(z);for(let i=0;i<n;i++){pos.push(b+s*CUT[i][0],CUT[i][1],z);uv.push(CUT[i][0],z);col.push(...cc[i])}}
   for(let j=0;j<m;j++)for(let i=0;i<n-1;i++){const a=o+j*n+i,b=a+n;s<0?ix.push(a,a+1,b,b,a+1,b+1):ix.push(a,b,a+1,b,b+1,a+1)}}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g=g.toNonIndexed();g.computeVertexNormals();
  grp.add(new T.Mesh(g,mat('attribute vec3 color;void main(){vc=color;vu=uv;nn=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',`void main(){vec3 n=normalize(nn);if(n.y<0.)n=-n;float d=length(cameraPosition-wp),g=texture2D(cl,vu*vec2(.09,.05)).g,h=texture2D(cl,vu*vec2(.4,.21)).a,k=texture2D(cl,vu*.012).r;vec3 c=vc*(.72+.36*g+.22*h);
   // the slope is laid in big stone slabs, with steps between them
   float sl=step(.2,vu.x)*step(vu.x,10.2),px=fwidth(vu.y)+.001;c*=1.-.34*sl*max(smoothstep(.05+px,.0,abs(fract(vu.x/2.)-.5)*2.)*smoothstep(260.,40.,d),smoothstep(.06+px*.2,.0,abs(fract(vu.y/6.)-.5)*2.)*smoothstep(400.,60.,d));
   // what the river leaves: dark and wet at the waterline, mud above it
   float wet=smoothstep(1.7,.2,wp.y+(g-.5)*1.1);c=mix(c,vec3(.115,.088,.055)*(.7+.6*h),wet*.86);c=mix(c,vec3(.25,.20,.13),smoothstep(3.2,1.5,wp.y+(k-.5)*1.6)*(1.-wet)*.5);
   c=lit(c,n,1.);hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide})));
  // loose rock along the foot of the slope
  const rm=rockM('.10,.080,.055','.30,.25,.185',.5);for(let v=0;v<3;v++)inst(rockG(3+v*3,.4),rm,420,(i,o)=>{const s=i%2?1:-1,z=rr(-1500,2300),d=rr(-4,2.4),x=s<0?bankL(z)-d:bankR(z)+d,q=rr(.5,1.5);put(o,x,z,q);o.position.y=-.35+Math.max(-1,d*.18)+q*.1;o.rotation.set(rr(-.4,.4),rr(0,6),rr(-.4,.4))})}
 // ---- the city: every building is its real outline, drawn up to its height. What it is made of depends on its kind
 {const by=Uint8Array.from(atob(TOWN),c=>c.charCodeAt(0)),dv=new DataView(by.buffer),pos=[],nor=[],col=[],uv=[],kd=[],G0=5;let o=0,id=0;
  const tone=[[[.52,.44,.34],[.60,.54,.45],[.46,.36,.27],[.63,.60,.54],[.55,.49,.42]],[[.13,.22,.31],[.22,.27,.30],[.09,.15,.21],[.30,.30,.27],[.27,.22,.17],[.16,.26,.28]],[[.50,.49,.46],[.42,.41,.39],[.58,.55,.49],[.38,.34,.29]],[[.60,.58,.54],[.52,.48,.42],[.44,.42,.40]]];
  while(o<by.length){const n=by[o],k=by[o+1],h=dv.getInt16(o+2,true)/4;o+=4;const P=[];let cx=0,cz=0;for(let i=0;i<n;i++,o+=4){const x=dv.getInt16(o,true)/4,z=dv.getInt16(o+2,true)/4;P.push([x,z]);cx+=x/n;cz+=z/n}
   const c=of(tone[k]).map(v=>v*br(.88,1.10)),sd=(id++,h===310?.2:(id*.6180339)%1),y=G0+h,wall=(a,b,y0,y1,u0)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,N=[-dz/L,0,dx/L];// the outlines run one way round, so the outside is always on the same side
     for(const[p,v,u]of[[a,y0,u0],[a,y1,u0],[b,y1,u0+L],[a,y0,u0],[b,y1,u0+L],[b,y0,u0+L]]){pos.push(p[0],v,p[1]);nor.push(...N);col.push(...c);uv.push(u,v-G0);kd.push(k+sd*.9)}return u0+L};
   let u=0;for(let i=0;i<n;i++)u=wall(P[i],P[(i+1)%n],0,y,u);
   const top=(q,yy)=>{for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n];for(const p of[a,b,[cx,cz]]){pos.push(p[0],yy,p[1]);nor.push(0,1,0);col.push(c[0]*.7,c[1]*.7,c[2]*.7);uv.push(0,0);kd.push(9)}}};top(P,y);
   // plant rooms and crowns on the roofs, so the skyline isn't cut off with a knife
   if(h>28){const f=k===1?.72:.42,q=P.map(p=>[cx+(p[0]-cx)*f,cz+(p[1]-cz)*f]),e=k===1?h*.035+3:3.4+sd*3;let w=0;for(let i=0;i<n;i++)w=wall(q[i],q[(i+1)%n],y,y+e,w);top(q,y+e)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('kd',new T.Float32BufferAttribute(kd,1));
  grp.add(new T.Mesh(g,mat('attribute vec3 color;attribute float kd;varying float kk;void main(){vc=color;vu=uv;kk=kd;nn=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',`varying float kk;
   float bx(float x,float w,float h){return 1.-smoothstep(h-w,h+w,abs(fract(x)-.5));}float rh(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5453);}
   void main(){vec3 n=normalize(nn),V=normalize(cameraPosition-wp);float k=floor(kk+.001),s=fract(kk+.001);vec3 c=vc;float win=0.,lt=0.;
   if(k<8.){// how wide a window is and how much of the wall is glass, for each kind of building
    vec2 cell=k<.5?vec2(3.3+s*1.2,3.0):k<1.5?vec2(1.6+s*1.4,4.0):k<2.5?vec2(4.2+s*3.,3.7):vec2(3.4,3.2),half_=k<.5?vec2(.27+.1*s,.27):k<1.5?vec2(.45,.41):k<2.5?vec2(s>.5?.5:.34,.27):vec2(.26,.24);
    vec2 q=vu/cell,w=fwidth(q)*.7+.0001,id=floor(q);float m=bx(q.x,min(w.x,.45),half_.x)*bx(q.y,min(w.y,.45),half_.y),far=smoothstep(.55,1.25,max(w.x,w.y));win=mix(m,4.*half_.x*half_.y*.92,far);
    float r=mix(rh(id+floor(s*97.)),.5,far),ed=step(vu.y,3.);
    // homes: balconies that throw a shadow, in stripes from the ground to the roof
    if(k<.5){float st=bx(vu.x/(cell.x*3.),fwidth(vu.x)/(cell.x*3.)+.001,.17);c*=mix(1.,.74,st*(1.-far*.5));c=mix(c,c*vec3(.80,.74,.70),step(vu.y,9.));}
    {vec2 G=vu/(cell*vec2(k<.5?4.:6.,6.)),gw=fwidth(G)+.001;c*=1.-(k<.5?.22:.13)*bx(G.x,min(gw.x,.4),.20);c*=1.-.16*bx(G.y,min(gw.y,.4),.05);c*=mix(.86,1.05,s);}
    if(k>.5&&k<1.5){float rib=bx(vu.x/(cell.x*4.),fwidth(vu.x)/(cell.x*4.)+.001,.06+.05*s);c=mix(c,vec3(.42,.43,.43),.55*rib);}
    vec3 gl=mix(vec3(.030,.040,.050),k>.5&&k<1.5?vc*.55:vec3(.075,.085,.095),r);float fr=.10+.75*pow(1.-abs(dot(V,n)),3.);vec3 R=reflect(-V,n);vec3 sky=mix(fogC*.85,amb*1.1,clamp(R.y*1.6,0.,1.));
    float sp=pow(max(dot(R,sun),0.),60.)*(k>.5&&k<1.5?1.:.25);
    vec3 a=lit(c,n,1.);vec3 g_=lit(gl,n,1.)*.6+sky*fr*(k>.5&&k<1.5?1.05:.55)+sc*sp*.9;c=mix(a,g_,win);
    // after dark: some windows are on, and the glass towers glow in their own colors, slowly
    float on=mix(step(k<.5?.60:.66,rh(id*1.7+s*31.)),k<.5?.40:.32,far);vec3 lc=mix(vec3(1.,.66,.32),vec3(.90,.92,.90),step(.78,rh(id+3.3)));c+=night*win*on*lc*(k>.5&&k<1.5?.20:.30);
    if(k>.5&&k<1.5){float e=smoothstep(0.,260.,vu.y);vec3 gc=s<.33?vec3(1.,.62,.26):s<.62?vec3(.20,.48,1.):s<.8?vec3(.18,.80,.82):vec3(.95,.90,.82);c+=night*gc*(.035+.10*e+.16*e*bx(vu.x/(cell.x*8.),fwidth(vu.x)/(cell.x*8.)+.001,.05))*(.85+.15*sin(t*.4+s*20.));}
   }else c=lit(c,n,1.);
   hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide})))}
 // ---- the shapes everybody knows this skyline by, built from their real outlines and places
 const X=x=>x+170,Z=z=>z-1250,quad=(a,b,c,d,col)=>{const g=new T.BufferGeometry(),A=new T.Vector3(...a),n=new T.Vector3().crossVectors(new T.Vector3(...b).sub(A),new T.Vector3(...c).sub(A)).normalize();g.setAttribute('position',new T.Float32BufferAttribute([a,b,c,a,c,d].flat(),3));g.setAttribute('normal',new T.Float32BufferAttribute(Array(6).fill([n.x,n.y,n.z]).flat(),3));add(g,new T.Matrix4(),col)};
 const both=(a,b,c,d,col)=>{quad(a,b,c,d,col);quad(b,a,d,c,col.map(v=>v*.72))};
 // the two lotus flowers: a big stadium of white steel petals and a small one beside it
 const LP=[],LN=[],LC=[],petal=(a,b,c,d,col)=>{const A=new T.Vector3(...a),n=new T.Vector3().crossVectors(new T.Vector3(...b).sub(A),new T.Vector3(...c).sub(A)).normalize();for(const p of[a,b,c,a,c,d]){LP.push(...p);LN.push(n.x,n.y,n.z);LC.push(...col)}};
 const lotus=(cx,cz,rx,rz,H,N,col)=>{const at=(a,f,y)=>[cx+Math.cos(a)*rx*f,y,cz+Math.sin(a)*rz*f];
  // wide petals in front, narrow darker ones set back between them, and a thin bright edge on every wide one
  for(let i=0;i<N*2;i++){const big=i%2===0,a=i/N/2*6.2832,w=6.2832/N,y=q=>5+H*(big?1:.93)*Math.pow(q/7,.8),f=q=>(big?1:.955)*(.80+.25*Math.sin(q/7*2.35)),h=q=>w*(big?.20+.23*Math.sin(Math.min(1,q/4.5)*1.57)-.27*Math.pow(q/7,3.2):.34),p=(e,q)=>at(a+e*h(q),f(q)+(big?.035*(1-e*e):0),y(q));
   for(let j=0;j<7;j++)for(const[e0,e1,k]of big?[[-1,-.93,1.12],[-.93,-.5,.93],[-.5,0,1],[0,.5,1],[.5,.93,.93],[.93,1,1.12]]:[[-1,0,.5],[0,1,.5]])petal(p(e0,j),p(e1,j),p(e1,j+1),p(e0,j+1),col.map(v=>v*k))}
  for(let i=0;i<48;i++){const a=i/48*6.2832,b=(i+1)/48*6.2832;petal(at(a,.77,5),at(b,.77,5),at(b,.80,5+H*.62),at(a,.80,5+H*.62),[.30,.31,.32])}};
 lotus(X(1195),Z(1812),150,157,56,16,[.80,.81,.82]);lotus(X(1678),Z(1740),70,71,33,14,[.78,.79,.80]);
 // the golden ball, the crescent of glass across the square from it, and the two long shells by the big stadium
 {const g=new T.SphereGeometry(1,40,22);add(g,new T.Matrix4().compose(new T.Vector3(X(-835),44,Z(1401)),new T.Quaternion(),new T.Vector3(44,42,44)),[.62,.42,.14]);
  const cx=X(-815),cz=Z(1125);for(let i=0;i<30;i++){const p=(i,s)=>{const u=i/30*2-1,x=cx+u*83;return[x,5+46*Math.sqrt(Math.max(0,1-u*u)),cz+s*26-s*18*u*u]},q=(i,s)=>{const v=p(i,s);return[v[0],5,v[2]+s*20]};for(const s of[-1,1])both(q(i,s),q(i+1,s),p(i+1,s),p(i,s),[.055,.10,.13]);both(p(i,-1),p(i+1,-1),p(i+1,1),p(i,1),[.42,.45,.47])}
  add(g,new T.Matrix4().compose(new T.Vector3(X(-818),5,Z(1172)),new T.Quaternion(),new T.Vector3(19,21,19)),[.50,.50,.48]);
  for(const s of[-1,1])add(g,new T.Matrix4().compose(new T.Vector3(X(1239)+s*112,4,Z(1290)-Math.abs(s)*4),new T.Quaternion().setFromEuler(new T.Euler(0,s*.18,0)),new T.Vector3(124,33,46)),[.64,.66,.68])}
 {const A=[2144,253],B=[2135,362];for(const s of[-1,1])for(let i=0;i<48;i++){const u=i/48,v=(i+1)/48,h=q=>5+38+236*Math.pow(Math.abs(q*2-1),2.7),l=q=>5+26*Math.sqrt(Math.max(0,1-Math.pow((q-.5)/.34,2))),P=(q,y)=>[A[0]+(B[0]-A[0])*q+s*(34-6*Math.sin(Math.PI*q)),y,A[1]+(B[1]-A[1])*q];petal(P(u,l(u)),P(v,l(v)),P(v,h(v)),P(u,h(u)),[.62,.50,.30])}
  for(const[x,z]of[A,B])add(new T.SphereGeometry(1,20,10),new T.Matrix4().compose(new T.Vector3(x,313,z),new T.Quaternion(),new T.Vector3(31,15,26)),[.42,.38,.32])}
 {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(LP,3));g.setAttribute('normal',new T.Float32BufferAttribute(LN,3));g.setAttribute('color',new T.Float32BufferAttribute(LC,3));
  grp.add(new T.Mesh(g,mat('attribute vec3 color;void main(){vc=color;nn=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',`void main(){vec3 n=normalize(nn);if(dot(n,cameraPosition-wp)<0.)n=-n;vec3 c=lit(vc,n,1.);c+=vc.b<.35&&vc.r>.5?night*vec3(.62,.34,.08)*(.35+.65*step(.45,fract((wp.y+wp.z)*.12))):night*vec3(.03,.42,.40)*(vc.r>.86?1.7:vc.r>.6?.75:.22)*(1.1-.7*smoothstep(8.,60.,wp.y));hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide})))}
 // the wide white deck that stands out over the river on legs
 {const x0=X(-617),x1=X(-440),z0=Z(1125),z1=Z(1450),cx=(x0+x1)/2,cz=(z0+z1)/2;box(cx,8.3,cz,x1-x0,1.1,z1-z0,[.60,.59,.56]);box(cx,9.35,z0,x1-x0,1.0,.2,[.42,.45,.46]);box(cx,9.35,z1,x1-x0,1.0,.2,[.42,.45,.46]);box(x1,9.35,cz,.2,1.0,z1-z0,[.42,.45,.46]);for(let z=z0+6;z<z1;z+=19)for(const x of[x1-5,x1-24,x1-43])box(x,2.6,z,1.5,11,1.5,[.46,.45,.42]);for(let z=z0+20;z<z1;z+=48)box(x1-34,14,z,34,.5,30,[.70,.70,.68]),box(x1-34,11.4,z,.6,5,.6,[.6,.6,.6])}
 // ---- the two bridges. Upstream the one with cables, downstream the long low ones that carry the trains and the road
 {const zAt=x=>Z(2545)+(x-170)*.109,CC=[.50,.49,.46],a=Math.atan2(-.109,1),L0=bankL(1300)-240,L1=bankR(1300)+240;for(let x=L0;x<L1;x+=40)box(x+20,18.6,zAt(x+20),40.3,2.6,29,CC,a),box(x+20,20.6,zAt(x+20)-14,40.3,1.1,.4,[.62,.62,.60],a);
  const mid=(bankL(1300)+bankR(1300))/2;for(let x=mid-168*3.5;x<=mid+168*3.6;x+=84){const near=Math.abs(x-mid);if(near>200)box(x,7,zAt(x),4,22,18,CC,a)}
  for(const s of[-1,1]){const x=mid+s*168;box(x,42,zAt(x),5,92,5,[.56,.55,.52],a);box(x,6,zAt(x),9,24,22,CC,a);for(const e of[-1,1])for(let i=1;i<=10;i++){const d=i*14.6,h=84-(10-i)*3.6,X1=x+e*d;both([x,h,zAt(x)],[X1,19,zAt(X1)],[X1,19.6,zAt(X1)],[x,h+.6,zAt(x)],[.70,.69,.64])}}
  for(const[z,w,y]of[[-2470,9,15],[-2492,11,15],[-2513,20,15],[-2566,26,17]])for(let x=bankL(-3750)-300;x<bankR(-3750)+300;x+=80){box(x+40,y,Z(z),80.3,2.8,w,CC);box(x,y/2-2,Z(z),3.4,y+3,w*.62,CC)}}
 // ---- trees along the promenade and behind it
 const tr=(n,z0,z1,d0,d1,s0,s1,c,f)=>inst(leafy(12,f,c),plm,n,(i,o)=>{const e=i%2?1:-1,z=rr(z0,z1),d=rr(d0,d1),s=rr(s0,s1);put(o,e<0?bankL(z)-d:bankR(z)+d,z,s);o.position.y-=s*.12;o.rotation.y=rr(0,6)});
 tr(760,-900,1500,27,36,5.5,8.5,[.040,.070,.020],1.2);tr(820,-900,1500,38,72,6,10,[.050,.082,.024],1.2);tr(260,-2300,-900,27,70,6,10,[.045,.076,.022],1.2);tr(260,1500,3000,27,70,6,10,[.045,.076,.022],1.2);tr(360,-900,1500,25,34,1.2,2.6,[.055,.090,.028],.5);
 // ---- lamps, and the people who come to see it pass, all behind the wall
 for(let z=-1000;z<1700;z+=34)for(const s of[-1,1]){const x=s<0?bankL(z)-13:bankR(z)+13;box(x,7.6,z,.16,7.2,.16,[.30,.31,.32]);box(x-s*.9,11.1,z,2,.14,.3,[.52,.52,.52])}
 {const SK=[[.48,.32,.22],[.55,.38,.27],[.42,.28,.19]],CL=[[.70,.10,.08],[.80,.78,.74],[.05,.05,.06],[.80,.52,.08],[.08,.36,.40],[.12,.20,.42],[.60,.40,.30],[.34,.35,.38]];for(let i=0;i<520;i++){const s=i%2?1:-1,g=Math.floor(rnd()*26),z=-820+g*88+br(-24,24)*br(.4,1),d=11.7+rnd()*rnd()*5,x=s<0?bankL(z)-d:bankR(z)+d,h=br(.9,1.04),y=4.05,a=br(-.5,.5),c=of(CL),p=of(CL);box(x,y+.42*h,z,.26,.84*h,.30,p,a);box(x,y+1.12*h,z,.28,.60*h,.44,c,a);box(x,y+1.60*h,z,.20,.24,.18,rnd()<.8?[.03,.025,.022]:of(SK),a);if(rnd()<.25)box(x-s*.2,y+1.45*h,z,.40,.09,.5,of(SK),a);if(rnd()<.05){box(x,y+2.2,z,1.3,.12,1.3,of(CL),a)}}}
 // ---- a few river barges at anchor, well past the end of the ride
 {const barge=(x,z,ry,c)=>{const C=Math.cos(ry),S=Math.sin(ry),b=(u,y,v,w,h,d,q)=>box(x+u*C+v*S,y,z-u*S+v*C,w,h,d,q,ry);b(0,.6,0,46,2.6,8.6,c);b(24.2,.9,0,3.4,2.2,6.4,c);b(26.4,1.3,0,1.8,1.6,3.4,c);b(3,2.1,0,33,.7,7.2,[.30,.24,.16]);for(let i=0;i<4;i++)b(-8+i*8,2.8,0,6.4,1.5,5.4,[.42,.35,.23]);b(-18.5,3.6,0,6.4,3.6,6.6,[.70,.70,.66]);b(-17.8,6.3,0,4.2,2.0,5.2,[.74,.74,.70]);b(-15.6,6.5,0,.2,1.0,4.4,GL);b(-20,8.4,0,.16,3.2,.16,[.5,.5,.5])};
  barge(X(330),Z(2140),1.45,[.10,.13,.17]);barge(X(420),Z(2230),1.62,[.26,.08,.05]);barge(X(-240),Z(2290),1.50,[.09,.11,.10]);barge(X(80),Z(2360),1.60,[.12,.15,.20])}}
