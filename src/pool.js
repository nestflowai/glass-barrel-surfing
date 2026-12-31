// The wave pool. Made up: no real pool looks like this one. A fan-shaped basin with a wave engine at the narrow end and a beach at the wide end.
// The wave peaks in the middle and peels both ways, along the slanted sides, so either way you go you ride the full length of the pool.
// Everything about its shape lives here: the water shader, the ground and the walls all read the same numbers.
import * as T from 'three';
import {works} from './works.js';
export const POOL={
 back:-236,        // where the engine wall stands
 z0:-196,w0:40,k:.80, // half as wide as this where the wave breaks, and how fast the sides open up toward the beach
 min:34,max:176,
 run:150,          // meters a wave rolls after it breaks. The same for every size, so every size ends at the same beach
 deck:.95,deep:2.3};
const P=POOL,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const CX=-200; // the peak, on the beach's own map
export const half=z=>cl(P.w0+(z-P.z0)*P.k,P.min,P.max);
// how far inside the walls a spot is, in meters. Under zero is dry land
export const inside=(x,z)=>Math.min((half(z)-Math.abs(x-CX))*(z>P.z0-8&&half(z)<P.max?.78:1),z-P.back);
export const depth=z=>Math.min(P.deep,Math.max(0,-z*.052+.02));
const F=x=>'('+x.toFixed(4)+')';
export const POOLFN=`uniform vec4 pool; // x: the peak in the world, z: 1 when this is the pool, w: 1 with the lights on
 float phw(float z){return clamp(${F(P.w0)}+(z-${F(P.z0)})*${F(P.k)},${F(P.min)},${F(P.max)});}
 float pin(vec2 p){return min((phw(p.y)-abs(p.x-pool.x))*.78,p.y-${F(P.back)});}
 float pdep(float z){return clamp(-z*.052+.02,.0,${F(P.deep)});}
 float pl_(float x,float w,float a){return 1.-smoothstep(w,w+a,abs(x));}
 // the floor: pale plaster in big slabs, two dark lines that fan out under the ride, and a band of small tiles along the walls. s: how much floor one pixel covers
 // the lines on the floor. After dark they are strips of light
 float plines(vec2 p,float aa){float ax=abs(p.x-pool.x),q=(p.y-${F(P.z0)})*${F(P.k)},ln=0.;for(int i=0;i<3;i++){float o=(ax-q-${F(4)}+float(i)*13.)*.78;ln=max(ln,pl_(o,.16+.10*step(float(i),.5),aa)*min(1.,.34/aa));}ln*=smoothstep(${F(P.z0-6)},${F(P.z0+4)},p.y)*smoothstep(-16.,-22.,p.y);
  ln=max(ln,pl_(p.y-${F(P.z0-14)},.22,aa)*step(ax,26.));{float r=length(vec2(ax,p.y-${F(P.z0-14)}));ln=max(ln,pl_(r-7.,.12,aa));}return ln;}
 // light in the water at a spot on the floor: lamps in the walls, and the strips
 vec3 pglow(vec2 p,float s){float in_=max(pin(p),0.),l=abs(fract(p.y/9.)-.5)*9.,lobe=exp(-l*l/(1.2+in_*in_*.30)),w=1.15*exp(-in_/4.2)*lobe+.20*exp(-in_/26.);float ln=plines(p,s+.05),hz_=plines(p,s+1.7);return vec3(.10,.78,.86)*w*1.25+vec3(.60,1.,.95)*ln*1.5+vec3(.06,.55,.62)*hz_*.34+vec3(.004,.045,.070);}
 vec3 pfloor(vec2 p,float s,vec3 base,sampler2D n){float ax=abs(p.x-pool.x),in_=pin(p),aa=s+.01;
  vec3 c=base*(.90+.20*textureLod(n,p*.05,2.).r+.06*(textureLod(n,p*.4,1.+log2(1.+s*20.)).g-.5));
  vec2 g=abs(fract(p/5.+.5)-.5)*5.;float jn=max(pl_(g.x,.03,aa),pl_(g.y,.03,aa))*min(1.,.06/aa*1.6);c*=1.-.05*jn;
  float ln=plines(p,aa);
  c=mix(c,vec3(.012,.095,.20),ln*.46);
  float bd=smoothstep(2.2+aa,2.2,in_);vec2 tq=abs(fract(p/.34)-.5);float tl=smoothstep(.40,.47,max(tq.x,tq.y))*smoothstep(.10,.02,s);float th=fract(sin(dot(floor(p/.34),vec2(12.98,78.23)))*43758.5);c=mix(c,mix(vec3(.03,.22,.33),vec3(.08,.42,.50),mix(.5,th,smoothstep(.25,.05,s)))*(1.-.35*tl),bd*.85);
  return c;}
`;
// ---- the land around it. h gives the building blocks that every beach is made of
export const ground=(x,z)=>{const i=inside(x,z);
 const shore=z>-20&&Math.abs(x-CX)<P.max+8?-1.35+ss(-30,24,z)*2.45:P.deck;
 if(z>-24&&Math.abs(x-CX)<P.max)return shore;
 return i>0?-4:P.deck};
export function land(h){const{grp,mat,box,add,inst,put,palm,leafy,plm,rr,rnd,fb,nz,crowd,cols,cap,cone,sph,mm,GL,block,setWl}=h;
 // which side of the pool, how far along it, and how far back from the edge
 const slope=Math.hypot(1,P.k),spot=(s,z,d)=>[CX+s*(half(z)+d*slope),z],ang=s=>-s*(Math.PI/2-Math.atan(P.k)); // the way the slanted side runs
 // ---- the ground: stone deck around the water, sand and dry grass behind it, dunes, and bare mountains far off
 {const pos=[],ix=[],na=150,nr=74;for(let j=0;j<=nr;j++){const f=j/nr,R=8+Math.pow(f,2.7)*4200+f*330;for(let i=0;i<na;i++){const a=i/na*6.28318,x=CX+Math.cos(a)*R,z=-120+Math.sin(a)*R,o=ss(520,2600,R);let y=P.deck-.02;y+=ss(330,700,R)*7*(fb(x*.006,z*.006)-.35);const rg=1-Math.abs(2*fb(x*.0011+3,z*.0011+8)-1);y+=o*(40+330*Math.pow(rg,2.2)*fb(x*.0006+5,z*.0006));pos.push(x,y,z)}}
  for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const a=j*na+i,b=j*na+(i+1)%na;ix.push(a,b,a+na,b,b+na,a+na)}
  // the beach at the shallow end
  const b0=pos.length/3,nx=60,nzz=24;for(let j=0;j<=nzz;j++)for(let i=0;i<=nx;i++){const x=CX+(i/nx*2-1)*P.max,z=-28+j/nzz*52;pos.push(x,z>23?P.deck-.02:ground(x,z)+.10*(nz(x*.4,z*.4)-.5)*ss(2,10,z),z)}
  for(let j=0;j<nzz;j++)for(let i=0;i<nx;i++){const a=b0+j*(nx+1)+i,b=a+nx+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();const kind=new Float32Array(pos.length/3);kind.fill(1,b0);g.setAttribute('kind',new T.BufferAttribute(kind,1));
  grp.add(new T.Mesh(g,mat('attribute float kind;centroid varying vec2 vq;void main(){vc=vec3(kind,0.,0.);vu=vq=position.xz;nn=normal*vec3(sign(modelMatrix[0][0]),1.,1.);vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',POOLFN+`
   centroid varying vec2 vq; // where the deck really is in this pixel: seen edge on, the middle of the pixel can lie far off it, and then deck shows up inside the pool as a white line
   void main(){float in_=min(pin(vq),24.-vq.y);if(vc.x<.5&&in_>0.)discard;float d=length(cameraPosition-wp),px=d*.0016;vec3 n=normalize(nn);if(n.y<0.)n=-n;
   float f=texture2D(cl,vu*.011).r,g=texture2D(cl,vu*.06).g,h=texture2D(cl,vu*.31).a,k=texture2D(cl,vu*.004).r;
   vec3 sand_=mix(vec3(.66,.52,.36),vec3(.78,.66,.49),g)*(.86+.28*h);float wet=vc.x*smoothstep(.55,.0,wp.y+(g-.5)*.4);
   if(vc.x>.5){vec3 c=sand_*mix(1.,.42,wet);float foot=smoothstep(.50,.72,texture2D(cl,vu*.45).b)*(1.-wet);c*=1.-.22*foot;c=lit(c,normalize(n+(vec3(g,0.,h)-.5)*.3),1.);if(wet>.05)c+=fogC*.5*wet*pow(1.-max(dot(n,normalize(cameraPosition-wp)),0.),4.);hz(c);gl_FragColor=vec4(c,1.);return;}
   // stone slabs with a joint, then a lawn, then dry ground
   vec2 q=vu/vec2(1.2,2.4);q.x+=.5*mod(floor(q.y),2.);vec2 e=abs(fract(q)-.5)*vec2(1.2,2.4);float jn=max(1.-smoothstep(.0,.02+px,.6-e.x),1.-smoothstep(.0,.02+px,1.2-e.y))*min(1.,.05/(px+.02));float id=h1_(floor(q));
   vec3 st=mix(vec3(.60,.555,.49),vec3(.72,.675,.60),id)*(.88+.24*h);st*=1.-.45*jn;float spl=smoothstep(-2.6,-.2,in_+(g-.5)*2.4);st*=mix(1.,.62,spl);
   float out_=-in_,lawn=smoothstep(17.,17.25,out_)*smoothstep(46.,43.,out_+(f-.5)*14.);vec3 gr=mix(vec3(.075,.150,.030),vec3(.125,.215,.050),g*.6+h*.4);
   vec3 dry=mix(sand_*vec3(.92,.86,.80),vec3(.23,.21,.10),smoothstep(.52,.66,g*.6+k*.4)*.7);float rk=smoothstep(.93,.72,n.y+(h-.5)*.1);dry=mix(dry,mix(vec3(.20,.125,.085),vec3(.42,.285,.195),texture2D(cl,vec2(vu.x*.004+vu.y*.002,wp.y*.018)).g),max(rk,smoothstep(60.,150.,wp.y)));
   vec3 c=mix(st,dry,smoothstep(17.,17.4,out_));c=mix(c,gr,lawn);if(vu.y>20.&&abs(vu.x-pool.x)<${F(P.max)})c=mix(sand_,c,smoothstep(52.,54.,vu.y+(g-.5)*3.));
   c=lit(c,normalize(n+(vec3(g,0.,h)-.5)*mix(.05,.5,smoothstep(17.,18.,out_))),1.);if(spl>.02&&out_<4.)c+=fogC*.30*spl*pow(1.-max(dot(n,normalize(cameraPosition-wp)),0.),4.);hz(c);gl_FragColor=vec4(c,1.);}`.replace('void main()','float h1_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n   void main()'))))}
 // ---- the walls: blue tile at the waterline, white stone on top
 const W0=[.80,.79,.75],TL=[.035,.20,.30],zs=P.z0+(P.min-P.w0)/P.k,ze=P.z0+(P.max-P.w0)/P.k;
 for(const s of[-1,1]){const run=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),ry=-Math.atan2(z1-z0,x1-x0),nx=(z1-z0)/L,nz_=-(x1-x0)/L,k=Math.sign(nx*s)||1,ox=nx*k*.25,oz=nz_*k*.25,cx=(x0+x1)/2+ox,cz=(z0+z1)/2+oz;box(cx,-1.35,cz,L,3.5,.5,TL,ry);box(cx,.66,cz,L,.54,.5,W0,ry);box(cx+ox*.5,P.deck+.03,cz+oz*.5,L+.4,.12,.95,[.86,.85,.81],ry)};
  run(CX+s*P.min,P.back,CX+s*P.min,zs);run(CX+s*P.min,zs,CX+s*P.max,ze);run(CX+s*P.max,ze,CX+s*P.max,23)}
 works({...h,spot,ang});
 // ---- along both sides: palms, sunbeds under shades, people, and tall lamps
 const at=(s,z,d,o,sc)=>{const[x,zz]=spot(s,z,d);o.position.set(x,P.deck-.1,zz);o.scale.setScalar(sc)};
 for(let v=0;v<4;v++)inst(palm(),plm,22,(i,o)=>{const s=i%2?1:-1,q=Math.floor(i/2);at(s,-222+q*12+v*3+rr(-1,1),rr(9,11),o,rr(.72,1.02));o.rotation.y=rr(0,6)});
 for(let v=0;v<2;v++)inst(palm(),plm,40,(i,o)=>{o.position.set(CX+rr(-240,240),P.deck-.1,rr(58,130));o.scale.setScalar(rr(.8,1.25));o.rotation.y=rr(0,6)});
 for(const c of[[.055,.115,.030],[.085,.120,.045]]){inst(leafy(11,.7,c),plm,170,(i,o)=>{const s=i%2?1:-1;at(s,rr(-222,-30),rr(17.4,19),o,rr(.7,1.5));o.rotation.y=rr(0,6)});inst(leafy(16,1.1,c),plm,120,(i,o)=>{const s=i%2?1:-1;at(s,rr(-240,-20),rr(48,150),o,rr(2.4,5.4));o.rotation.y=rr(0,6)})}
 const white=[.84,.83,.79],teal=[.05,.30,.34],coral=[.62,.16,.09];
 for(const s of[-1,1])for(let i=0;i<20;i++){const z=-196+i*8.4,ry=ang(s);if(i%5===4)continue;const[x,zz]=spot(s,z,5.6);add(cap,mm(x,P.deck+1.1,zz,.03,.95,.03),[.75,.75,.72]);add(cone,mm(x,P.deck+2.35,zz,1.35,1.1,1.35),i%2?white:i%4?teal:coral);
  for(const k of[-1,1]){const[a,b]=spot(s,z+k*.95,5.2);box(a,P.deck+.32,b,1.9,.10,.66,white,ry+Math.PI/2);box(a,P.deck+.16,b,1.7,.26,.1,[.4,.3,.2],ry+Math.PI/2)}}
 for(const s of[-1,1])for(let i=0;i<7;i++){const[x,z]=spot(s,-216+i*31,13.5);box(x,8.4,z,.22,15,.22,[.62,.63,.64]);box(x-s*.9,15.9,z,2.6,.22,.9,[.72,.73,.74]);box(x-s*1.1,15.72,z,2.0,.16,.7,[1,.98,.94])}
 block(CX-95,96,64,16,3,[.78,.75,.69],0,P.deck);block(CX+70,104,90,18,4,[.70,.62,.52],0,P.deck);block(CX+190,120,44,18,3,[.80,.78,.73],-.2,P.deck);
 for(let i=0;i<16;i++)block(CX+(i%2?1:-1)*rr(300,560),rr(-420,260),rr(18,34),rr(14,20),2+Math.floor(rnd()*4),[[.74,.68,.58],[.66,.54,.42],[.80,.77,.70]][i%3],rr(-.4,.4),P.deck);
 setWl(x=>P.z0+(Math.min(P.max-6,Math.max(P.min+1,Math.abs(x-CX)))-P.w0)/P.k);crowd(46,[CX-60,CX+60,CX-120,CX+130,CX+90],24,-16,-4);
 setWl(()=>0);crowd(34,[CX,CX-70,CX+80],46,8,34);h.shade(12,CX-120,CX+130);h.quiver(10,CX-60,CX+60)}
