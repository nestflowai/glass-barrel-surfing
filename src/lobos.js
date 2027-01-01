// Punta de Lobos, Pichilemu, Chile. The headland, its cliffs, the two rocks (Los Morros), the gray beach and the town are where they really are (lobosdata.js).
// x runs along the ride, compass 95, from the two rocks along the point into the bay. z runs in to the land.
import * as T from 'three';import {G,F,L,P,M} from './lobosdata.js';import {cl,ss,mix,hash,heights,liner,colors,sheetG,VSC,roadM,roads} from './realland.js';
const H=heights(G,F),ln=liner(L);
// shore: the headland's own edge. lobosCoast: where the water counts from, which at the tip is the outer side of the two rocks, because the wave starts outside them
const shore=x=>x>-100?ln(L.w,x):mix(75,112,ss(-100,-190,x));
export const lobosCoast=x=>mix(shore(x),44,ss(-92,-150,x));
// the western shore of the headland, x for each z, from the mapped rocks
const W=[[60,-150],[110,-184],[200,-186],[320,-206],[400,-172],[500,-156],[600,-148],[720,-82],[800,0],[900,70],[1400,330],[3000,1100]];
export const lobosBack=z=>{if(z<=W[0][0])return W[0][1];let i=0;while(i<W.length-2&&W[i+1][0]<z)i++;const a=W[i],b=W[i+1];return mix(a[1],b[1],cl((z-a[0])/(b[0]-a[0])))};
const inland=(x,z)=>Math.min(z-shore(x),(x-lobosBack(z))*.9),cliff=(x,z)=>x<150?1:Math.max(1-ss(170,330,x),z>420&&x<220?1:0);
const inPoly=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
export const lobosHeight=(x,z,nz,fb)=>{const s=inland(x,z),d=H(x,z),k=cliff(x,z);if(s<0){const f=ss(-112,-136,x)*ss(-206,-192,x)*ss(40,54,z)*(z<125?1:0);return Math.max(-3.2,s*mix(.05,.22,k),-3.2+f*(3.7+(nz(x*.2,z*.2)-.5)*1.6))}// the slippery rock shelf between the tip and the two rocks

 let y=Math.max(Math.min(3.4,s*.062),d*ss(30,90,s));
 if(k>0){const j=(nz(x*.045,z*.045)-.5)*26+(nz(x*.15,z*.15)-.5)*11,q=ss(13,41,s+j*.8*ss(2,20,s)),st=mix(q,(Math.floor(q*5)+ss(.25,.75,q*5%1))/5,.32),top=Math.max(d,mix(17,24,ss(40,130,s)));
  let c=.8+Math.min(s,16)*.13+(top-2)*st;c+=((nz(x*.14+3,z*.14)-.45)*3.2+(nz(x*.42,z*.42)-.5)*1.9)*ss(-1,8,s)*(1-ss(.92,1,q))*(1-.45*st);y=mix(y,c,k)}
 if(d>5)y+=(fb(x*.04,z*.04)-.5)*1.4*ss(60,120,s);return y};
export function lobos(K){const{inst,put,mat,rockM,rockG,box,add,crowd,GL,rnd,rr,ground,nz,fb,mm,cap,leafy,plm}=K;
 const paint=colors(P,[1.40,1.38,1.34]),SAND=[.150,.140,.128];
 const LM=mat(VSC,`varying float fl;void main(){vec3 n=normalize(nn);if(n.y<0.)n=-n;/* the west side's sheet is wound the other way: where it showed through, it was black */float d=length(cameraPosition-wp),g=texture2D(cl,vu*.06).g,h=texture2D(cl,vu*.31).a,k=texture2D(cl,vu*.0041).r,far=smoothstep(400.,50.,d);vec3 dq=texture2D(dtl,vu*.29).rgb-.5,dw=texture2D(dtl,vu.yx*.071+.3).rgb-.5,an=abs(n);
  float sd=max(fl,0.),rock=max((1.-sd)*smoothstep(.88,.74,n.y+(g-.5)*.20),smoothstep(.25,.6,clamp(-fl,0.,1.)+(g-.5)*.4)),l3=0.;vec3 c=vc*(.74+.38*g+.22*h)*(.88+.24*k);c*=1.+(dq.r*.7*far+dw.r*.8);
  if(rock>.003){vec2 q=an.x>an.z?wp.zy:wp.xy;float ti=q.y+q.x*.35,l1=texture2D(cl,vec2(q.x*.010,ti*.075)).g,l2=texture2D(cl,vec2(q.x*.03,ti*.23)).b;l3=texture2D(dtl,vec2(q.x*.06,ti*.20)).g-.5;/* tilted layers of old gray rock, read only where there is rock */
  vec3 b=mix(vec3(.034,.030,.026),vec3(.205,.165,.120),smoothstep(.32,.74,l1*.5+l2*.4+h*.15+l3*.5));b=mix(b,vec3(.25,.165,.090),smoothstep(.5,.75,k*.5+g*.5)*smoothstep(8.,18.,wp.y)*.6);b*=1.+dq.r*.8;b*=mix(.36,1.,smoothstep(1.,5.,wp.y+g*2.));c=mix(c,b,rock);}
  float wl=wp.y+(g-.5)*.8+.25*sin(vu.x*.09+t*.5),wet=smoothstep(1.35,-.1,wl)*sd;c=mix(c,vec3(.066,.062,.058)*(.9+.2*h+dq.r*.2),wet);
  n=normalize(n+vec3(dq.g+dw.g,0.,dq.b+dw.b)*mix(.6,.10,max(wet,sd*.6))+vec3(l3,l3*.6,l3)*rock);c=lit(c,n,1.);if(wet>.05)c+=fogC*.5*smoothstep(.4,.95,wet)*pow(1.-max(dot(normalize(nn),normalize(cameraPosition-wp)),0.),4.);hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide});
 const foot=(x,z)=>{const s=inland(x,z);return cliff(x,z)*(1-ss(20,34,s))},sandy=(x,z)=>{const s=z-lobosCoast(x);return x>150&&s<mix(20,95,ss(200,520,x))+(nz(x*.05,z*.05)-.5)*20?1-cliff(x,z)*ss(.5,.8,cliff(x,z)):0};
 const tone=(x,z)=>{const b=sandy(x,z),c=paint(x,z),n=1+(nz(x*.03,z*.05)-.5)*.14;return b>.5?[SAND[0]*n,SAND[1]*n,SAND[2]*n,1]:[c[0]*1.02,c[1]*.98,c[2]*.80,-foot(x,z)]};
 inst(sheetG(520,150,(s,f)=>{const q=-14+110*f+Math.pow(f,2.5)*620,x=-190+Math.pow(s,1.25)*1690,z=shore(x)*(1-ss(260,640,q))+q+ss(260,640,q)*60,y=ground(x,z);return[x,y,z,x,z,...tone(x,z)]}),LM,1,()=>{});
 inst(sheetG(60,50,(s,f)=>{const x=-212+s*104,z=36+f*84,y=ground(x,z);return[x,inland(x,z)>0?y-.5:y,z,x,z,.12,.10,.08,-1]}),LM,1,()=>{});
 // the west side of the headland
 inst(sheetG(200,70,(s,f)=>{const z=70+s*900,x=lobosBack(z)-8+100*f,y=ground(x,z);return[x,y-(f>.93?.8:.25),z,x,z,...tone(x,z)]}),LM,1,()=>{});
 {const far=sheetG(220,130,(s,f)=>{const x=-900+s*7600,z=-3500+f*6400,i=x>-190&&x<1440&&z>lobosCoast(x)-60&&z<700+lobosCoast(x)*.0,w=x<lobosBack(z)+20||z<lobosCoast(x)+4,y=H(x,z);return[x,w?-60:i?y-14:Math.max(y,1.5)-.6,z,x,z,...tone(x,z)]}),q=far.attributes.position,I=far.index.array,k=[];for(let i=0;i<I.length;i+=3)if(Math.max(q.getY(I[i]),q.getY(I[i+1]),q.getY(I[i+2]))>-50)k.push(I[i],I[i+1],I[i+2]);far.setIndex(k);inst(far,LM,1,()=>{})}
 // ---- Los Morros, the two rocks off the tip: dark and broken, white on top where the birds sit
 const SM=mat(VSC,`varying float fl;void main(){vec3 n=normalize(nn);float y=wp.y,u=vu.x,d=length(cameraPosition-wp);vec3 dq=texture2D(dtl,wp.xz*.23+y*.07).rgb-.5,dw=texture2D(dtl,vec2(u*.040,y*.021)).rgb-.5;
  float c1=texture2D(cl,vec2(u*.021+y*.013,y*.034-u*.008)).g,c2=texture2D(cl,vec2(u*.075,y*.085)).b,c3=texture2D(dtl,vec2(u*.17,y*.19)).g-.5,g=texture2D(cl,wp.xz*.05+y*.02).g,h=texture2D(cl,vec2(u,y)*.05).a;
  vec3 sp=abs(n),sv=sp.y>max(sp.x,sp.z)?wp.xzy:sp.x>sp.z?wp.zyx:wp.xyz,s1=texture2D(stoneT,sv.xy*.085).rgb-.5,s2=texture2D(stoneT,sv.yx*.31).rgb-.5,s3=texture2D(stoneT,sv.xy*1.1).rgb-.5;float sd=s1.b+s2.b*.8+s3.b*.45*smoothstep(120.,30.,d);
  vec3 c=mix(vec3(.052,.046,.040),vec3(.185,.158,.124),smoothstep(.30,.80,c1*.55+c2*.45+c3*.30+sd*.35))*(1.+sd*1.5);c=mix(c,vec3(.170,.110,.062),smoothstep(.52,.78,h)*.55*smoothstep(3.,12.,y));c=mix(c,vec3(.46,.44,.39)*(.75+.5*h),smoothstep(.40,.66,texture2D(cl,vec2(u*.03,y*.05)+.4).b*.6+n.y*.35+g*.2)*.85*smoothstep(9.,19.,y));c*=1.+dq.r*.9;
  float wy=y+(g-.5)*1.6+(h-.5)*.8,we=smoothstep(3.3,2.2,wy);c*=mix(1.,.42,we);c=mix(c,vec3(.026,.036,.013)*(1.+sd*2.),smoothstep(1.7,.7,wy)*.8);
  float gr=smoothstep(.42,.62,fl+(g-.5)*.5+(n.y-.6)*.35);vec3 q=mix(vec3(.022,.052,.009),vec3(.088,.128,.020),smoothstep(.3,.75,g*.5+h*.5))*(1.+dq.g*1.3+dw.r*.6);c=mix(c,q,gr);
  vec2 sg=s1.rg*1.1+s2.gr*.8+s3.rg*.5;n=normalize(n+vec3(c3*.6+dq.g*.4,dq.b*.3,c3*.6+dq.b*.4)*mix(1.,.8,gr)+(sp.y>max(sp.x,sp.z)?vec3(sg.x,0.,sg.y):sp.x>sp.z?vec3(0.,sg.y,sg.x):vec3(sg.x,sg.y,0.))*(1.-gr));c=lit(c,n,clamp(1.-.35*(1.-smoothstep(.25,.6,c1))*(1.-gr)+sd*.7,.3,1.));{vec3 e=normalize(cameraPosition-wp);c+=(fogC*.18*pow(1.-max(dot(n,e),0.),3.)+sc*.03*pow(max(dot(n,normalize(sun+e)),0.),40.))*we;}
  /* the sea breaking on its foot */float sw=.35+.45*sin(t*.55+wp.x*.11+wp.z*.07)+.25*sin(wp.x*.37+wp.z*.29+t*.8)+(g-.5)*.8;if(wp.y<sw+.1){float fo=smoothstep(sw+.1,sw-.15,wp.y)*smoothstep(.40,.72,texture2D(foamT,wp.xz*.16+wp.y*vec2(.5,.3)+t*.01).r*.8+.34*smoothstep(sw-.7,sw-.05,wp.y));c=mix(c,(sc*.318*max(sun.y,0.)+amb)*.74,fo*.9);}hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide});
 const stack=(o,top,prof,wall,green,rough=1,n=300,m=92)=>{const Q=[],c=top;let P0=o.slice();if(P0[0][0]===P0[P0.length-1][0]&&P0[0][1]===P0[P0.length-1][1])P0.pop();
  // the outline by angle around the peak, evened out
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,dx=Math.cos(a),dz=Math.sin(a);let best=0;for(let k=0;k<P0.length;k++){const A=P0[k],B=P0[(k+1)%P0.length],ex=B[0]-A[0],ez=B[1]-A[1],D=dx*ez-dz*ex;if(Math.abs(D)<1e-6)continue;const t=((A[0]-c[0])*ez-(A[1]-c[1])*ex)/D,u=((A[0]-c[0])*dz-(A[1]-c[1])*dx)/D;if(t>0&&u>=-.001&&u<=1.001)best=Math.max(best,t)}Q.push(best)}
  const R=Q.map((_,i)=>{let s=0;for(let k=-3;k<=3;k++)s+=Q[(i+k+n)%n];return s/7});
  const at=(i,t)=>{const a=i/n*Math.PI*2,r=R[((i%n)+n)%n],ca=Math.cos(a),sa=Math.sin(a),w=wall(a)*(.62+.75*nz(ca*r*.16+21,sa*r*.16+5)),top=.88-.20*nz(ca*r*.13+31,sa*r*.13+7);/* the foot leans in and its shoulder is broken and worn, never a level shelf with a square edge */let f,y;if(t<.42){const q=t/.42;const b0=nz(ca*r*.23+11,sa*r*.23+3),b1=nz(ca*r*.9+2,sa*r*.9+8),h0=.9+3.4*b0+1.5*(b1-.5),f0=1.0+.16*(b1-.35)+.10*(b0-.5);y=q<.2?mix(-4,h0,q/.2):mix(h0,w,(q-.2)/.8);f=q<.2?mix(1.17,f0,q/.2):mix(f0,top,Math.pow((q-.2)/.8,.8))}else{const q=(t-.42)/.58;const e=prof(q,a,w);f=e[0]*mix(top,.90,ss(0,.35,q));y=e[1]}
   const u=i/n*2*Math.PI*r,rdg=v=>1-Math.abs(2*v-1),big=nz(ca*3.1+7,sa*3.1+y*.012+c[0])-.5,col=.5-Math.pow(rdg(nz(ca*r*.17+3,sa*r*.17+y*.010)),2.2),fin=nz(ca*r*.55+9,sa*r*.55+y*.05)-.5+.5*(hash(Math.floor(u*.34+nz(u*.1,y*.1)),Math.floor(y*.16))-.5),wl=t<.42?1:1-ss(.42,.56,t)*.88,k=rough*Math.min(1,f*2.2);
   const off=(big*9*f+col*4.6*wl+fin*2.6*wl)*k;return[c[0]+ca*(r*f+off),y+(t>.42?((nz(ca*r*f*.16+4,sa*r*f*.16)-.5)*6+(nz(ca*r*f*.42+4,sa*r*f*.42)-.5)*3.4)*Math.min(1,f*3)*rough*ss(.42,.54,t):0),c[1]+sa*(r*f+off),u,a]};
  inst(sheetG(n,m,(s,t)=>{const i=Math.round(s*n),p=at(i,t),g=green(p[4],t,p);return[p[0],p[1],p[2],p[3],p[1],.1,.1,.08,g]}),SM,1,()=>{});return at};
 const deg=v=>v*Math.PI/180,near=(a,b,w)=>{const d=Math.abs(((a-b+Math.PI*3)%(Math.PI*2))-Math.PI);return Math.max(0,1-d/w)};
 const pr=(K,q,a,add=0)=>{let i=0;while(i<K.length-2&&K[i+1][0]<q)i++;const A=K[i],B=K[i+1],t=(q-A[0])/(B[0]-A[0]);return[mix(A[1],B[1],t),mix(A[2],B[2],t)+add]};

 const ring=(x,z,a,b,r)=>Array.from({length:22},(_,i)=>{const t=i/22*6.2832,c=Math.cos(t)*a*(1+.18*Math.sin(t*3+x)),d=Math.sin(t)*b*(1+.15*Math.cos(t*2+z));return[x+c*Math.cos(r)-d*Math.sin(r),z+c*Math.sin(r)+d*Math.cos(r)]});
 stack(ring(-172,64,19,14,.4),[-170,63],(q,a,w)=>pr([[0,1,w],[.10,.95,w+1.2],[.35,.76,w*.35+10.5],[.60,.50,18],[.80,.28,22.5],[1,0,24]],q,a,(nz(Math.cos(a)*2+5,Math.sin(a)*2+q*2)-.5)*7*ss(.2,.6,q)*(1-ss(.94,1,q)*.7)),a=>5+5*near(a,deg(200),1.4),()=>0,1.1,170,64);
 stack(ring(-190,39,15,12,-.3),[-192,38],(q,a,w)=>pr([[0,1,w],[.10,.94,w+1.2],[.35,.72,w*.35+8],[.65,.42,14],[.85,.22,17],[1,0,18]],q,a,(nz(Math.cos(a)*2+1,Math.sin(a)*2+q*2)-.5)*6*ss(.2,.6,q)*(1-ss(.94,1,q)*.7)),a=>4+4*near(a,deg(230),1.3),()=>0,1.1,150,60);
 // ---- loose rock along the foot of the cliffs and in the channel by the two rocks
 const rm=rockM('.034,.030,.026','.150,.124,.092',1.6);
 for(const g of[2,5,7])inst(rockG(g,.62,4),rm,190,(i,o)=>{let x,z;if(i<130){x=-165+Math.pow(rnd(),.8)*430;z=shore(x)+rr(-7,15)}else if(i<175){z=rr(90,520);x=lobosBack(z)+rr(-8,12)}else{x=rr(-190,-140);z=rr(52,95)}const s=rr(.9,3.1),y=ground(x,z);o.position.set(x,Math.max(y,-.7)+s*.05,z);o.scale.set(s*rr(.8,1.6),s*rr(.5,1),s*rr(.8,1.4));o.rotation.set(rr(-.35,.35),rr(0,6),rr(-.35,.35))});
 // ---- the tall cactus of the headland
 {const col=(x,z,h,r,t)=>sheetG(14,9,(s,q)=>{const a=s*6.2832,k=r*(.86+.14*Math.cos(a*7))*(q>.9?Math.sqrt(Math.max(0,1-Math.pow((q-.9)/.1,2)))*.98+.02:1);return[x+Math.cos(a)*k+t*q*q,h*q,z+Math.sin(a)*k,s*4,h*q,.058+.03*q,.078+.03*q,.040,.2]}),join=L=>{const p=[],n=[],u=[],c=[],I=[];for(const g of L){const o=p.length/3;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);u.push(...g.attributes.uv.array);c.push(...g.attributes.color.array);for(const i of g.index.array)I.push(i+o)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,4));g.setIndex(I);return g};
  const CM=mat(VSC,`varying float fl;void main(){vec3 n=normalize(nn);float r=.5+.5*cos(vu.x*11.);vec3 c=vc*(.62+.7*r);c=lit(c,n,.9);hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide});
  for(let v=0;v<2;v++)inst(join(Array.from({length:6+v*2},(_,i)=>{const a=i*2.4+v,q=.18+.16*i*.6;return col(Math.cos(a)*q,Math.sin(a)*q,1.3+hash(i,v)*1.5,.10+.04*hash(v,i),(hash(i,v+4)-.5)*.3)})),CM,32,(i,o)=>{for(let k=0;k<30;k++){const x=rr(-165,190),z=shore(x)+rr(46,96),s=inland(x,z),y=ground(x,z);if(s<44||y<13)continue;o.position.set(x,y-.15,z);const q=rr(.8,1.35);o.scale.set(q,q,q);o.rotation.y=rr(0,6);return}o.position.y=-400})}
 // ---- low dry scrub on the headland, bushes behind the beach, pines and gums round the town
 const spot=(o,s0,s1,xz,lo=5)=>{for(let k=0;k<24;k++){const[x,z]=xz(),y=ground(x,z);if(y<lo||inland(x,z)<34||sandy(x,z)>.5)continue;const s=rr(s0,s1);o.position.set(x,y-s*.15,z);o.scale.set(s,s*rr(.6,1),s);o.rotation.y=rr(0,6);return}o.position.y=-400};
 const d1=[.115,.098,.052],d2=[.088,.092,.044],g1=[.040,.062,.024],g2=[.056,.080,.030];
 for(const[c,n]of[[d1,900],[d2,900]])inst(leafy(8,.5,c),plm,n,(i,o)=>spot(o,.5,1.5,()=>{const x=rr(-190,420);return[x,shore(x)+rr(40,260)]},9));
 for(const[c,n]of[[g1,700],[g2,700]])inst(leafy(10,.8,c),plm,n,(i,o)=>spot(o,1.4,3.6,()=>{const x=rr(240,1500);return[x,lobosCoast(x)+rr(60,420)]}));
 for(const[c,n]of[[g1,900],[g2,500]])inst(leafy(12,1.2,c),plm,n,(i,o)=>{for(let k=0;k<16;k++){const x=rr(300,2600),z=rr(-1400,1300),q=paint(x,z);if(z<lobosCoast(x)+110||q[1]<q[0]*.98||ground(x,z)<5)continue;const s=rr(4,9);o.position.set(x,ground(x,z)-1,z);o.scale.set(s,s*rr(.9,1.5),s);return}o.position.y=-400});
 // ---- roads, the car park on the headland, the town
 inst(roads(M.roads,ground,w=>w>6?[.15,.145,.14]:[.30,.245,.175]),roadM(mat),1,()=>{});
 {const R=M.roofs,C=[[.50,.46,.40],[.30,.21,.14],[.36,.34,.32],[.20,.14,.10],[.60,.58,.54]],D=[[.16,.15,.15],[.24,.10,.06],[.30,.29,.28]];for(let i=0;i<R.length;i+=5){const[x,z,w,d,r]=R.slice(i,i+5),y=Math.max(ground(x,z),2);if(z<lobosCoast(x)+40)continue;const q=hash(x,z),h=q>.8?5.4:3,ry=r*Math.PI/180,c=C[Math.floor(hash(z,x)*5)];box(x,y+h/2-.3,z,w*.95,h+.6,d*.95,c,ry);box(x,y+h+.15,z,w*1.04,.3,d*1.04,D[Math.floor(q*3)],ry);if(w*d<260&&Math.hypot(x,z)<1500)box(x,y+h*.55,z,w*.6,h*.32,d*.965,GL,ry)}}
 for(const[x,o,r,c]of[[-60,112,.2,[.60,.60,.58]],[-54,113,.25,[.32,.05,.04]],[-47,114,.2,[.05,.08,.18]],[-30,112,.1,[.50,.50,.48]],[-6,110,.3,[.07,.07,.07]],[70,104,-.1,[.58,.56,.50]],[80,104,-.1,[.16,.22,.17]]]){const z=lobosCoast(x)+o,y=ground(x,z)+.1;box(x,y+.72,z,1.75,.7,4.3,c,r);box(x,y+1.32,z-.2,1.55,.6,2.1,GL,r)}
 // people: a few watching from the edge, more on the beach
 crowd(8,[-120,-60,10,90],62,9,60);crowd(16,[360,440,540,660],40,18,60)}
