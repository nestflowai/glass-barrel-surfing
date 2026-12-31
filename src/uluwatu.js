// Uluwatu, Bali, Indonesia. The waterline, the height and the steepness of the cliff, the roofs and the skyline are where they really are (uluwatudata.js).
// x runs northeast along the ride, compass 35 degrees. -200 is The Peak, off the cave. Racetracks runs from about -50 to 300. z runs in over the reef to the cliff.
// Pale limestone 30 to 60 m high stands right at the back of the reef. A gully cuts through it at -160 to -70: the cave is at its mouth, the cafes climb the corner beside it.
import * as T from 'three';import {UL,UH,UR} from './uluwatudata.js';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const cub=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
const at=(g,H,x,z)=>{const n=g.nx,u=cl((x-g.x0)/g.st,1,n-2.001),v=cl((z-g.z0)/g.st,1,g.nz-2.001),i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j,r=k=>{const o=(j+k)*n+i;return cub(H[o-1],H[o],H[o+1],H[o+2],f)};return cub(r(-1),r(0),r(1),r(2),q)};
let H=null,Q=null,F0=null,F1=null;const X0=UL.x0;let X1=0;
const open=()=>{const b=bytes(UH.h);H=new Float32Array(UH.nx*UH.nz).fill(-3);for(let i=0,k=0;i<b.length;i++)if(b[i])H[k++]=b[i]*b[i]/65025*UH.m-3;else k+=b[++i];
 const w=bytes(UL.w),f=bytes(UL.f),d=(k,s)=>Float32Array.from(bytes(UL[k]),v=>v*s);Q={w:Float32Array.from(w,(v,i)=>v*UL.k+f[i]*.03),t:d('t',.4),b:d('b',.1),c:d('c',.4)};X1=X0+(w.length-1)*UL.st;
 // past both ends of the fine line the shore comes from the heights
 const far=(a,n,s)=>{const o=[];for(let i=0;i<=n;i++){const x=a+s*i*50;let z=-1440;while(z<4600&&at(UH,H,x,z)<.6)z+=10;o.push(z-20)}for(let k=0;k<3;k++)for(let i=1;i<n;i++)o[i]=(o[i-1]+o[i]*2+o[i+1])/4;return o};F0=far(X0,24,-1);F1=far(X1,96,1);F0[0]=Q.w[0];F1[0]=Q.w[w.length-1]};
const line=(A,x)=>{const u=cl((x-X0)/UL.st,0,A.length-1.001),i=Math.floor(u);return mix(A[i],A[i+1],u-i)};
export const uluwatuCoast=x=>{H||open();const A=x<X0?F0:x>X1?F1:null;if(!A)return line(Q.w,x);const u=cl(Math.abs(x-(x<X0?X0:X1))/50,0,A.length-1.001),i=Math.floor(u);return mix(A[i],A[i+1],u-i)};
// the gully with the cave at its mouth
const gully=x=>ss(-172,-146,x)*ss(-62,-96,x);
// f: foot of the cliff, h: its height, w: how far back its top is, v: how upright (1 a wall, 0 a slope with plants on it), t: line of the top
const cliff=x=>{H||open();x=cl(x,X0,X1);const wall=Math.max(ss(-800,-880,x),ss(-62,-30,x)*ss(150,60,x)*.75,gully(x)*.8),side=ss(480,560,x)*ss(1100,1040,x),h=Math.max(6,line(Q.t,x)-2)*(1-.25*gully(x)),w0=line(Q.c,x),w=mix(Math.max(w0,h*.80),h*.24+3,wall),f=line(Q.w,x)+line(Q.b,x);return{f,h,w:mix(w,Math.max(w,58),side),v:wall,side,t:f+mix(w,Math.max(w,58),side)}};
// how far back the cliff is at a share k of its height: a wall at the foot, a green slope, a low wall again under the edge
const back=(k,v)=>mix(k<.34?.13*k/.34:k<.80?.13+.72*Math.pow((k-.34)/.46,1.15):.85+.15*(k-.80)/.20,Math.pow(k,1.1),v);
export const uluwatuHeight=(x,z,nz,fb)=>{H||open();const h=at(UH,H,x,z),far=h>.6?h:-3,in_=ss(X0,X0+40,x)*ss(X1,X1-40,x);if(z>1700)return far;
 const e=z-uluwatuCoast(x),low=e<0?Math.max(-3,-.45+e*.012+(nz(x*.09,z*.09)-.5)*.5):0,out=e<0?low:mix(Math.min(2,-.3+e*.1),Math.max(far,2),ss(10,70,e));if(in_<=0)return out;
 const c=cliff(x),s=z-c.f;let y=e<0?low:-.35+Math.min(e,20)*.13+(nz(x*.3,z*.3)-.5)*.2;
 if(s>0){const top=c.h-1,b=s-c.w*1.2-12;/* it rises well behind the face, whose cracks go in up to 10 m */y=mix(y,top,ss(c.w*.6+9,c.w*1.2+12,s));if(b>0)y=mix(top,Math.max(top*.8,far-4),ss(0,70,b))+(fb(x*.03,z*.03)-.5)*3*ss(0,30,b)}
 return mix(out,y,in_)};
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
export function uluwatu(K){const{terrain,inst,put,leafy,palm,plm,mat,rockM,rockG,box,add,GL,rnd,rr,ground,nz,fb,wl,mm,marina,cone,sph}=K;
 const fan=(g,mask,nx=620,ny=130)=>{const pos=[],col=[],uv=[],ix=[];for(let j=0;j<=ny;j++){const f=j/ny,q=-170+400*f*(1-.35*(1-f))+Math.pow(f,3.4)*4200;for(let i=0;i<=nx;i++){const t=i/nx,x=-1780+Math.pow(t,.72)*2650+Math.pow(cl(t-.70)/.30,2.2)*4300,z=uluwatuCoast(x)*(1-ss(400,3000,q)*.5)+q;pos.push(x,g(x,z),z);uv.push(x,z);col.push(...mask(x,z))}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if(Math.max(pos[a*3+1],pos[b*3+1],pos[a*3+4],pos[b*3+4])<-2.2)continue;ix.push(a,b,a+1,b,b+1,a+1)}return{pos,col,uv,ix}};
 terrain({sand:[[.78,.70,.54],[.90,.84,.70],[.50,.44,.33]],grass:[[.105,.115,.040],[.21,.19,.085]],hill:[[.020,.040,.012],[.060,.078,.024]],earth:[.42,.34,.22],bush:[.08,1.3,5.0,8.0,1e5],leaf:[[.024,.045,.012],[.072,.092,.028]],fan,
  mask:(x,z)=>{const c=cliff(x),s=z-c.f,v=x<X0||x>X1?ss(5,25,z-wl(x)):ss(2,8,s);return[v,v*ss(.34,.54,nz(x*.013,z*.013)*.6+nz(x*.05,z*.05)*.4+.12),0]}});
 // ---- the cliff: pale limestone in level beds, gray where it has weathered, streaked where water runs down, green where anything can hold on
 const CM=mat('attribute vec4 color;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);wp=w.xyz;nn=normalize(mat3(modelMatrix)*normal);vc=color.rgb;vu=uv;gl_Position=projectionMatrix*viewMatrix*w;}',`void main(){vec3 n=normalize(nn);float y=vu.y,u=vu.x;
  float a=texture2D(cl,vec2(u*.012,y*.03)).g,b=texture2D(cl,vec2(u*.05,y*.13)).a,g=texture2D(dtl,vec2(u*.06,y*.13)).g-.5,h=texture2D(dtl,vec2(u*.19,y*.29)+.4).g-.5,st=texture2D(cl,vec2(u*.055,y*.006)).b;
  float ly=y+(a-.5)*2.4,l1=texture2D(cl,vec2(.37+u*.0009,ly*.043)).g,l2=texture2D(cl,vec2(.11+u*.002,ly*.17)).b;
  vec3 c=mix(vec3(.47,.375,.245),vec3(.74,.655,.50),smoothstep(.3,.70,l1*.55+a*.25+b*.25));c=mix(c,vec3(.36,.27,.165),smoothstep(.55,.70,l2)*.55);
  c=mix(c,vec3(.205,.195,.175),smoothstep(.50,.72,a*.55+st*.45+.10*smoothstep(12.,0.,y))*.72);/* weathered gray */
  c=mix(c,vec3(.56,.36,.17),smoothstep(.60,.76,texture2D(cl,vec2(u*.02+.6,y*.05)).r)*.35);
  c*=1.-.42*smoothstep(.56,.78,st);
  if(vc.b>.01){vec3 cn=texture2D(cano,vec2(u*.9,y*1.3+u*.2)/12.).rgb;float bu=smoothstep(.44,.56,texture2D(cl,vec2(u*.016,y*.03)).r*.55+cn.b*.28+.30*vc.b)*smoothstep(.0,.25,vc.b);c=mix(c,mix(vec3(.026,.045,.012),vec3(.095,.118,.034),b)*(.4+1.4*cn.r),bu);}
  c*=(1.+g*1.4+h*1.0)*mix(1.,.34,vc.r);
  float wet=smoothstep(2.4,.5,wp.y+(a-.5)*2.);c=mix(c,c*vec3(.40,.38,.34),wet);
  n=normalize(n+vec3(g,h*.6,g-h)*1.2);c=lit(c,n,mix(1.,.40,vc.r));hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide});
 const sheet=(M,cols,rows,fn)=>{const pos=[],C=[],uv=[],I=[];for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const r=fn(i/cols,j/rows);pos.push(r[0],r[1],r[2]);uv.push(r[3],r[4]);C.push(r[5],r[6],r[7],0)}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+cols+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(C,4));g.setIndex(I);g.computeVertexNormals();return inst(g,M,1,()=>{})};
 const path=(f,x0,x1)=>{const P=[[x0,f(x0),0]];for(let x=x0+2;x<=x1;x+=2){const z=f(x),q=P[P.length-1];P.push([x,z,q[2]+Math.hypot(2,z-q[1])*(x>-750&&x<620?2:1)])}const L=P[P.length-1][2];return t=>{const s=t*L;let a=0,b=P.length-1;while(b-a>1){const m=a+b>>1;P[m][2]<=s?a=m:b=m}return mix(P[a][0],P[b][0],(s-P[a][2])/(P[b][2]-P[a][2]||1))}};
 const fz=x=>cliff(x).f,S=path(fz,X0+20,X1-20),green=(x,k,c)=>cl(mix(ss(.24,.42,k)*(1-.8*ss(.80,.88,k))*ss(.24,.52,nz(x*.022,k*3.1+4)*.62+nz(x*.075,k*7+1)*.38)*1.05,ss(.52,.72,nz(x*.03,k*2.4+8)+.18*k)*.9,c.v)+ss(.93,1,k)+c.side*.7);
 const face=(x0,k)=>{const c=cliff(x0),e=fz(x0+5),q=fz(x0-5),l=Math.hypot(10,e-q);return[x0,.2+(c.h-.2)*k,c.f+c.w*back(k,c.v),(e-q)/l,-10/l,c]};
 sheet(CM,860,46,(s,t)=>{const x0=S(s),k=Math.min(1,t/.95),[x,y0,z,ox,oz,c]=face(x0,k);
  if(t>.95){const f=(t-.95)/.05,z1=z+f*(c.w*.3+15);return[x0,mix(y0,ground(x0,z1)-.2,ss(0,1,f)),z1,s*3900,y0,0,0,1]}
  const la=y0*.30+nz(x0*.012,3)*1.6,i=Math.floor(la),f=la-i,bed=mix(hash(i,3),hash(i+1,3),ss(.76,1,f)),g1=1-Math.abs(2*nz(x0*.05,y0*.02+4)-1),g2=1-Math.abs(2*nz(x0*.16,y0*.05+9)-1),gr=green(x0,k,c),r=1-.75*gr*(1-c.v),cave=ss(15,5,Math.abs(x0+128))*ss(11,6,y0);
  const out=((nz(x0*.021,2)-.5)*13+(nz(x0*.075,5)-.5)*6)*(1-.5*k)*ss(0,.06,k+.03)+((bed-.45)*2.6+(nz(x0*.4,y0*.7)-.5)*1.2-ss(.74,.98,g1)*4.5-ss(.78,.99,g2)*1.8+1.6*ss(.90,.95,k)*(1-ss(.985,1,k)))*r-ss(4.2,1.4,y0)*2.4-cave*11;
  return[x0+ox*out,y0+(nz(x0*.06,31)-.5)*3.5*ss(.6,1,k),z+oz*out,s*3900,y0,cl(ss(.76,.98,g1)*.75*r+ss(.8,.99,g2)*.4*r+ss(.42,.10,bed)*.40*r+ss(3.8,1.6,y0)*.55+cave),0,gr]});
 // ---- blocks that broke off the cliff, as big as houses at the corner by the cave
 const lm=rockM('.20,.185,.155','.68,.61,.48',1.7),lg=rockM('.13,.125,.11','.47,.43,.35',1.7);
 const blockG=k=>{const g=new T.IcosahedronGeometry(1,6),p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const q=Math.pow(Math.pow(Math.abs(x),4.4)+Math.pow(Math.abs(y),4.4)+Math.pow(Math.abs(z),4.4),-1/4.4),n=q*(.66+.52*fb(x*.9+k*7+5,y*1.0+z*1.3+9)+.12*nz(x*4+k,z*4+y*3)-.10*ss(.62,.95,1-Math.abs(2*nz(x*1.7+k*3,y*.5+z*1.9)-1)));p.setXYZ(i,x*n*(1+.10*y),y*n,z*n*(1+.08*y));C.push(.5,.5,.5,0)}g.computeVertexNormals();/* one normal for each point, or every small face shows */const M=new Map(),n=g.attributes.normal,ky=i=>`${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;for(let i=0;i<p.count;i++){const k=ky(i),a=M.get(k)||[0,0,0];a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);M.set(k,a)}for(let i=0;i<p.count;i++){const a=M.get(ky(i)),l=Math.hypot(...a)||1;n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}g.setAttribute('color',new T.Float32BufferAttribute(C,4));return g};
 const BIG=[[-116,152,10,14],[-100,163,6,7],[-88,152,4.5,4],[-146,184,8,10.6],[-163,191,8.5,11.2],[-178,198,7,11.4],[-191,204,7.5,11.4],[-203,209,7,11.2],[-60,144,5,5],[-26,147,4,3.6],[-228,206,6,6],[-134,184,5,6],[-171,184,6.5,6.4],[-186,190,6,5.6],[-156,180,4.5,4.6],[-199,196,5.5,5.2],[-212,204,4.5,4.2],[-110,140,4,3.4]];
 BIG.forEach(([x,z,s,h],i)=>inst(blockG(3+i*3),i%3?lm:lg,1,(_,o)=>{o.position.set(x,h*.34,z);const k=[1,.82,1.12,.9][i%4];o.scale.set(s*k,h*.72,s*(1.75-k));o.rotation.set((i%2-.5)*.18,.45+(i%5-2)*.28,(i%3-1)*.15)}));
 for(let v=0;v<4;v++)inst(v%2?rockG(5+v*3,.62):blockG(20+v),v%2?lm:lg,v?250:70,(i,o)=>{let x,k=0;do x=rr(-1500,700);while(x>505&&k++<9);const s=v?rr(.4,1.7):rr(1.6,3.8),z=fz(x)-Math.pow(rnd(),1.6)*(v?15:8)+1;put(o,x,z,s);o.position.y=Math.max(-.2,o.position.y)+s*.2;o.rotation.set(rr(-.4,.4),rr(0,6),rr(-.4,.4))});
 // ---- plants. Bushes sit on top of the blocks, too. They hang on every ledge and over the edge, trees with flat round heads stand on top
 const g1=[.030,.052,.014],g2=[.056,.078,.021],g3=[.098,.108,.036],g4=[.024,.042,.013];
 const hold=(o,s)=>{let x,k,n=0,c;do{x=rnd()<.75?rr(-760,520):rr(-1500,1150);k=.10+.88*rnd();c=cliff(x)}while(green(x,k,c)<.55&&++n<40);const p=face(x,k);o.position.set(x+p[3]*.6,p[1]-s*.12,p[2]+p[4]*.6);o.scale.set(s,s*rr(.7,1.1),s);o.rotation.set(-.2,rr(0,6),0)};
 for(const c of[g1,g2])inst(leafy(9,.5,c),plm,26,(i,o)=>{const[x,z,s,h]=BIG[i%8],a=i*2.4,d=s*.55*rnd(),k=rr(.9,2.2);if(i%8>1){o.position.y=-400;return}o.position.set(x+Math.cos(a)*d,h*.98-k*.15,z+Math.sin(a)*d);o.scale.set(k,k*.7,k);o.rotation.y=a});
 for(const[c,n]of[[g1,900],[g2,900],[g3,420]])inst(leafy(9,.5,c),plm,n,(i,o)=>hold(o,rr(1.0,3.0)));
 const free=(x,z)=>{for(let i=0;i<UR.length;i+=5)if(Math.abs(UR[i]-x)<UR[i+2]*.5+3&&Math.abs(UR[i+1]-z)<UR[i+2]*.5+3)return false;return true};
 const top=(o,s,b0,b1,x0,x1)=>{let x,z,n=0;do{x=rr(x0,x1);z=cliff(x).t+rr(b0,b1)}while(!free(x,z)&&++n<12);put(o,x,z,s);o.position.y-=s*.15;o.rotation.y=rr(0,6)};
 for(const[c,n]of[[g1,480],[g2,420],[g3,240]])inst(leafy(9,.5,c),plm,n,(i,o)=>{const s=rr(1.2,3.2);top(o,s,-3,16,-1500,1200);o.scale.y=s*rr(.6,1)});
 for(const[c,n]of[[g4,330],[g1,360],[g2,240]])inst(leafy(18,1.3,c),plm,n,(i,o)=>{const s=rr(2.8,6.2);top(o,s,i%3?12:2,i%3?150:26,i%4?-820:-1400,i%4?700:1250);o.position.y+=s*.1});
 inst(palm(),plm,40,(i,o)=>top(o,rr(.75,1.1),4,120,-700,1100));
 // ---- roofs of orange tiles: four slopes and a short ridge
 const hip=(()=>{const a=[-.5,0,-.5],b=[.5,0,-.5],c=[.5,0,.5],d=[-.5,0,.5],e=[-.24,1,0],f=[.24,1,0],P=[a,e,b,b,e,f,b,f,c,c,f,e,c,e,d,d,e,a].flat(),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g})();
 const TL=[[.36,.135,.075],[.42,.160,.085],[.27,.115,.072],[.20,.105,.075]],TC=[[.36,.135,.075],[.19,.12,.085],[.42,.160,.085],[.26,.23,.19],[.15,.105,.08],[.29,.12,.075]],WH=[.80,.77,.70],CR=[.70,.62,.48],WO=[.27,.17,.095],DK=[.15,.10,.065],roof=(x,y,z,w,h,d,ry,c)=>add(hip,new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(w,h,d)),c);
 const um=(x,y,z,c)=>{box(x,y+1.1,z,.07,2.2,.07,[.6,.58,.52]);add(cone,mm(x,y+2.35,z,1.15,1.3,1.15),c)},UC=[[.86,.84,.78],[.86,.84,.78],[.80,.66,.42],[.10,.24,.46],[.86,.84,.78]];
 // a cafe: open floors one over the other, a deck with a rail and umbrellas in front of each. It looks out over the water
 const cafe=(x,y,z,w,d,n,ry,rf,white)=>{const cs=Math.cos(ry),sn=Math.sin(ry),p=(a,b)=>[x+a*cs+b*sn,z-a*sn+b*cs];let q=p(0,1);box(q[0],y-2.4,q[1],w*.92,5,d*.9,[.50,.44,.34],ry);
  for(let i=0;i<n;i++){const Y=y+i*3.1,in_=i*.9;q=p(0,1.7+in_);box(q[0],Y+1.5,q[1],w-.4,2.9,d-2.6,[WH,CR,[.42,.38,.31]][Math.abs(i+Math.floor(x))%3],ry);q=p(0,-1.6+in_);box(q[0],Y,q[1],w+1.2,.28,d+2.6,i%2?WO:[.55,.50,.42],ry);q=p(0,1+in_);for(let a=-w/2+1.6;a<w/2-1;a+=3.3){const u=p(a,1.05+in_);box(u[0],Y+1.35,u[1],2.0,2.1,d-1.5,rnd()<.4?GL:DK,ry)};for(let a=-w/2+.4;a<=w/2-.3;a+=Math.max(2.6,w/5)){q=p(a,-d/2-1+in_);box(q[0],Y+1.5,q[1],.22,3,.22,white?WH:WO,ry)}
   q=p(0,-d/2-2.75+in_);box(q[0],Y+.95,q[1],w+1.1,.09,.09,white?WH:WO,ry);box(q[0],Y+.5,q[1],w+1.1,.07,.07,white?WH:WO,ry);if(i<n-1&&rnd()<.8)for(let a=-w/2+1.6;a<w/2-1;a+=3.1)if(rnd()<.62){q=p(a,-d/2-1.7+in_);um(q[0],Y+.1,q[1],UC[Math.floor(rnd()*5)])}}
  const Y=y+n*3.1,in_=n*.9;q=p(0,in_-.6);if(rf<0){box(q[0],Y+.1,q[1],w+1.6,.3,d+2.4,WH,ry);for(let a=-w/2+1.6;a<w/2-1;a+=3){const u=p(a,-d/3+in_);um(u[0],Y+.2,u[1],UC[Math.floor(rnd()*5)])}}else roof(q[0],Y,q[1],w+2.2,Math.min(w,d)*.30+.5,d+3,ry,TC[(rf*2+Math.floor(Math.abs(x)*1.7))%6])};
 // the houses stand on the slope where the map has their roofs
 const slopeY=(x,z)=>{const c=cliff(x),q=(z-c.f)/c.w;if(q>=1)return ground(x,z);let a=0,b=1;for(let i=0;i<12;i++){const m=(a+b)/2;back(m,c.v)<q?a=m:b=m}return Math.max(4,c.h*a)};
 const RUN=()=>{const P=[];let L=0,x=-150,p=null;for(;x<=-62;x+=.5){const c=cliff(x),z=c.f;if(p)L+=Math.hypot(.5,z-p);p=z;P.push([x,L])}return P};
 {const P=RUN(),L=P[P.length-1][1];[[.30,3.0,1,-1],[.47,2.9,1,1],[.64,3.0,1,-1],[.80,3.0,2,0],[.98,3.0,2,-1]].forEach(([k,,n,rf],row)=>{let s=row*3+2;while(s<L-6){const w=rr(9,15),q=P.find(p=>p[1]>=s+w/2)||P[P.length-1],c=cliff(q[0]),z0=fz(q[0]-5),z1=fz(q[0]+5),ry=Math.atan2(-(z1-z0),10),f=face(q[0],k),y=Math.max(9.5,c.h*k);cafe(q[0]+f[3]*(3-row*.6),y,f[2]+f[4]*(3-row*.6),w,7.5,n+(rnd()<.25?1:0),ry,rnd()<.72?rf<0?-1:Math.floor(rr(0,2.9)):rf<0?1:-1,row%2===0);s+=w+rr(.4,2.2)}})}
 for(let i=0;i<UR.length;i+=5){const[x,z,w,d,r]=UR.slice(i,i+5),e=z-wl(x),ry=r*Math.PI/180,corner=x>-122&&x<70&&e<105,j=i/5;
  if(x>-155&&x<-58&&z-cliff(x).f<cliff(x).w+4)continue;if(corner&&w>=6){const y=Math.max(slopeY(x,z),7+e*.27),f=y>12?Math.round(rr(1.6,3.2)):2;/* the long side to the sea */const s=((ry%Math.PI)+Math.PI)%Math.PI;cafe(x,y,z,Math.min(w,17),Math.min(d,12),f,s>Math.PI*.75?s-Math.PI:s>Math.PI*.25?s-Math.PI/2:s,rnd()<.36?Math.floor(rr(0,3.9)):-1,rnd()<.5);continue}
  if(z<cliff(x).f+3)continue;const y=slopeY(x,z),two=w>10&&w<=25&&rnd()<.5,h=two?6.2:3.4,m=w>25;
  box(x,y+h/2-1,z,w-1,h+2,d-1,j%3?WH:CR,ry);box(x,y+1.5,z,w-.94,1.7,d-.94,GL,ry);for(let a=-w/2+.8;a<w/2;a+=3.2)box(x+a*Math.cos(ry),y+h/2,z-a*Math.sin(ry),1.1,h,d-.8,j%3?WH:CR,ry);if(two)box(x,y+4.8,z,w-.93,1.6,d-.93,GL,ry);
  if(m||j%7===0){box(x,y+h+.2,z,w+.6,.5,d+.6,WH,ry)}else roof(x,y+h,z,w+1.6,Math.min(w,d)*.34+.5,d+1.6,ry,j%5===4?[.30,.27,.22]:j%5===1?[.21,.19,.17]:TL[j%4])}
 // the deck with the pool and the long white awning, on top of the big blocks beside the cave
 {const ry=.30,b=(x,y,z,w,h,d,c)=>box(x,y,z+15,w,h,d,c,ry);b(-150,10.6,165,14,.35,10,WO);b(-150,10.85,165,8,.25,5,[.05,.34,.36]);for(const a of[-6,-2,2,6]){b(-150+a,6.5,161,.25,8.5,.25,DK);b(-150+a,11.5,160.4-a*.3,.09,1.6,.09,WO)}b(-150,11.9,160.3,14,.09,.09,WO);um(-155,10.8,183,UC[2]);um(-146,10.8,181,UC[0]);um(-151,10.8,185,UC[2]);
  b(-180,11.4,181,30,.35,9,WO);b(-178,13,183,26,3,6,DK);b(-178,15.1,181,28,.3,10,[.82,.81,.77]);for(let a=-13;a<=13;a+=3.2)b(-178+a,13.2,177.5-a*.3,.18,3.6,.18,WH);b(-180,12.4,176.4,30,.09,.09,WO);for(let a=0;a<3;a++)um(-197-a*3.4,11.6,198+a,[.34,.29,.20])}
 // ---- the temple on the far headland: dark thatched roofs one over the other
 {const x=-1562,z=705,y=ground(x,z);box(x,y+1,z,10,3,10,[.40,.36,.30]);box(x,y+4,z,4,4,4,DK);for(let i=0;i<3;i++)roof(x,y+6+i*2.1,z,7.6-i*1.7,2,7.6-i*1.7,0,[.055,.048,.042]);roof(x+14,y+4,z+6,8,2.6,6,0,[.07,.06,.05])}
 // ---- small outriggers that bring surfers round from the next bay
 const{boat,hull}=marina(),BB=[.50,.40,.22],jukung=c=>()=>{hull(8.2,.95,.85,.75,c,[.45,.36,.24]);for(const a of[-1.9,1.7])box(a,1.05,0,.10,.10,5.6,BB);for(const k of[-2.7,2.7])box(-.1,.12,k,6.6,.17,.17,[.74,.70,.58]);box(-3.9,1.0,0,.5,.75,.36,[.08,.08,.09])};
 boat(720,150,-2.4,jukung([.80,.80,.76]));boat(790,210,-2.1,jukung([.10,.34,.46]));boat(900,330,-2.6,jukung([.62,.14,.08]));
}
