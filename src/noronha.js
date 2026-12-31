// Cacimba do Padre, Fernando de Noronha, Brazil. The beach, the headland, the two rocks (Dois Irmaos) and the peak are where they really are (noronhadata.js).
// x runs along the ride, compass 62, from the rocks along the beach. z runs in to the land. The takeoff is at -200, -75, off the second rock, where satellite pictures show the big days breaking.
import * as T from 'three';import {G,F,L,P,M} from './noronhadata.js';import {cl,ss,mix,hash,heights,liner,colors,sheetG,VSC,groundM,roadM,roads} from './realland.js';
const H=heights(G,F),ln=liner(L);
// the small bay west of the headland and the lava headland itself, from the mapped rock and sand outlines
const BAY=[[-520,14],[-495,47],[-470,66],[-440,86],[-405,92],[-382,84],[-364,46],[-350,4],[-338,-14],[-318,-13],[-298,0],[-275,12],[-240,19]];
export const noronhaCoast=x=>{if(x<=-520||x>=-240)return ln(L.w,x);let i=0;while(BAY[i+1][0]<x)i++;const a=BAY[i],b=BAY[i+1],t=(x-a[0])/(b[0]-a[0]),k=Math.min(ss(-520,-500,x),1-ss(-262,-240,x));return mix(ln(L.w,x),mix(a[1],b[1],t*t*(3-2*t)*.5+t*.5),k)};
// how much of a place is bare black lava: the headland and the foot of the cliff round the bay
const lava=(x,z)=>{const s=z-noronhaCoast(x);return s<-6?0:Math.max(ss(-372,-352,x)*(1-ss(-282,-262,x))*(1-ss(40,58,s)),ss(-640,-610,x)*(1-ss(-460,-440,x))*(1-ss(10,20,s)))};
const inPoly=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
const beachy=(x,z)=>M.sand.some(p=>inPoly(p,x,z));
export const noronhaHeight=(x,z,nz,fb)=>{const s=z-noronhaCoast(x),d=H(x,z);let y=s<0&&x>-640&&x<-250?Math.max(-3.2,s*.35):s<0?Math.max(-3.2,Math.min(d,.4)>.3?d:s*.06):Math.max(d,Math.min(3.2,s*.085));
 if(x<-250&&x>-640&&s>=0){const c=.96*ss(12,82,s)*(1-ss(-330,-300,x)),h=ss(-372,-352,x)*(1-ss(-285,-255,x)),e=ss(-640,-600,x)*(1-ss(-300,-250,x));let q=1.2+Math.min(s,20)*.05+Math.max(d,0)*c;q=mix(q,1.4+s*.07+9.5*ss(24,37,s+(nz(x*.09,z*.09)-.5)*16)*(1-ss(70,110,s))+Math.max(d,0)*ss(60,110,s),h);y=mix(y,q,e);const l=lava(x,z);if(l>0)y+=l*((nz(x*.16+3,z*.16)-.45)*3.4+(nz(x*.45,z*.45)-.5)*2.2+(hash(Math.floor(x*.4),Math.floor(z*.4))-.5)*.8)*ss(-1,7,s)}
 if(d>4)y+=(nz(x*.11,z*.11)-.5)*1.5+(fb(x*.04,z*.04)-.5)*2.2*ss(4,14,d);return y};
export function noronha(K){const{inst,put,mat,rockM,rockG,box,add,crowd,rnd,rr,ground,nz,fb,mm,cap,leafy,plm,marina}=K;
 const paint=colors(P,[1.45,1.42,1.38]),SAND=[.56,.415,.265];
 // ---- the ground: golden sand, green slopes, and dark rock wherever it is steep
 const LM=mat(VSC,`varying float fl;void main(){vec3 n=normalize(nn);float d=length(cameraPosition-wp),g=texture2D(cl,vu*.06).g,h=texture2D(cl,vu*.31).a,k=texture2D(cl,vu*.0041).r,far=smoothstep(400.,50.,d);vec3 dq=texture2D(dtl,vu*.29).rgb-.5,dw=texture2D(dtl,vu.yx*.071+.3).rgb-.5,an=abs(n);
  float col=texture2D(cl,vec2((an.x>an.z?wp.z:wp.x)*.13,wp.y*.018)).g,c2=texture2D(dtl,an.x>an.z?wp.zy*vec2(.33,.05):wp.xy*vec2(.33,.05)).g-.5;
  float lv=clamp(-fl,0.,1.),sd=max(fl,0.),rock=max((1.-sd)*smoothstep(.84,.70,n.y+(g-.5)*.22),smoothstep(.25,.6,lv+(g-.5)*.4));vec3 c=vc*(.72+.40*g+.24*h)*(.88+.24*k);c*=1.+(dq.r*.7*far+dw.r*.8);
  vec3 b=mix(vec3(.030,.026,.023),vec3(.135,.108,.082),smoothstep(.3,.72,col*.75+h*.25+c2*.4));b=mix(b,vec3(.17,.098,.052),smoothstep(.55,.8,k*.5+g*.5)*.45);b*=mix(1.,.34+.5*h,lv);b=mix(b,vec3(.17,.105,.030)*(.6+.8*h),lv*smoothstep(2.6,1.2,wp.y+g)*smoothstep(.42,.6,k*.4+g*.6)*.75);b*=mix(.42,1.,smoothstep(.6,3.2,wp.y+g));c=mix(c,b,rock);
  float wl=wp.y+(g-.5)*.8+.25*sin(vu.x*.09+t*.5),wet=smoothstep(1.35,-.1,wl)*sd;c=mix(c,vec3(.235,.170,.105)*(.9+.2*h+dq.r*.2),wet);
  n=normalize(n+vec3(dq.g+dw.g,0.,dq.b+dw.b)*mix(.6,.10,max(wet,sd*.6))+vec3(c2,0.,c2)*rock);c=lit(c,n,1.);if(wet>.05)c+=fogC*.45*smoothstep(.4,.95,wet)*pow(1.-max(dot(normalize(nn),normalize(cameraPosition-wp)),0.),4.);hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide});
 const tone=(x,z,y)=>{const c=paint(x,z),b=beachy(x,z)&&lava(x,z)<.4?1:0,n=1+(nz(x*.03,z*.05)-.5)*.12;return b?[SAND[0]*n,SAND[1]*n,SAND[2]*n,1]:[c[0]*.78,c[1]*1.0,c[2]*.60,-lava(x,z)]};
 {const nx=430,ny=120;inst(sheetG(nx,ny,(s,f)=>{const q=-14+70*f+Math.pow(f,2.3)*560,x=-760+s*1860,z=noronhaCoast(x)*(1-ss(200,560,q))+q,y=ground(x,z);return[x,y,z,x,z,...tone(x,z,y)]}),LM,1,()=>{});
  const far=sheetG(200,90,(s,f)=>{const x=-3500+s*10600,z=-1400+f*4600,inn=x>-740&&x<1080&&z<420,y=H(x,z);return[x,inn||y<.3?-60:y-.6,z,x,z,...tone(x,z,y)]});{const q=far.attributes.position,I=far.index.array,k=[];for(let i=0;i<I.length;i+=3)if(Math.max(q.getY(I[i]),q.getY(I[i+1]),q.getY(I[i+2]))>-50)k.push(I[i],I[i+1],I[i+2]);far.setIndex(k)}inst(far,LM,1,()=>{})}
 // ---- the big rocks: walls of dark columns out of the sea, green on top. o: outline, top: where the peak is, wall(a): height of the wall, prof: [share of the way in, height]
 const SM=mat(VSC,`varying float fl;void main(){vec3 n=normalize(nn);float y=wp.y,u=vu.x,d=length(cameraPosition-wp);vec3 dq=texture2D(dtl,wp.xz*.23+y*.07).rgb-.5,dw=texture2D(dtl,vec2(u*.040,y*.021)).rgb-.5;
  float c1=texture2D(cl,vec2(u*.085,y*.0075)).g,c2=texture2D(cl,vec2(u*.23,y*.016)).b,c3=texture2D(dtl,vec2(u*.42,y*.040)).g-.5,g=texture2D(cl,wp.xz*.05+y*.02).g,h=texture2D(cl,vec2(u,y)*.05).a;
  vec3 c=mix(vec3(.008,.008,.008),vec3(.118,.096,.070),smoothstep(.36,.80,c1*.55+c2*.45+c3*.45));c=mix(c,vec3(.150,.072,.028),smoothstep(.52,.78,h)*.55*smoothstep(3.,12.,y));c=mix(c,vec3(.175,.170,.085),smoothstep(.70,.84,texture2D(cl,vec2(u*.02,y*.05)+.4).b)*.35*smoothstep(8.,20.,y));c*=1.+dq.r*.9;
  c*=mix(.36,1.,smoothstep(.8,4.2,y+g*1.5));c=mix(c,vec3(.075,.060,.022),smoothstep(3.4,1.2,y)*smoothstep(.2,1.4,y)*.5);
  float gr=smoothstep(.42,.62,fl+(g-.5)*.5+(n.y-.6)*.35);vec3 q=mix(vec3(.022,.052,.009),vec3(.088,.128,.020),smoothstep(.3,.75,g*.5+h*.5))*(1.+dq.g*1.3+dw.r*.6);c=mix(c,q,gr);
  n=normalize(n+vec3(c3+dq.g*.6,dq.b*.4,c3+dq.b*.6)*mix(1.15,.8,gr));c=lit(c,n,1.-.35*(1.-smoothstep(.25,.6,c1))*(1.-gr));hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide});
 const stack=(o,top,prof,wall,green,rough=1,n=300,m=92)=>{const Q=[],c=top;let P0=o.slice();if(P0[0][0]===P0[P0.length-1][0]&&P0[0][1]===P0[P0.length-1][1])P0.pop();
  // the outline by angle around the peak, evened out
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,dx=Math.cos(a),dz=Math.sin(a);let best=0;for(let k=0;k<P0.length;k++){const A=P0[k],B=P0[(k+1)%P0.length],ex=B[0]-A[0],ez=B[1]-A[1],D=dx*ez-dz*ex;if(Math.abs(D)<1e-6)continue;const t=((A[0]-c[0])*ez-(A[1]-c[1])*ex)/D,u=((A[0]-c[0])*dz-(A[1]-c[1])*dx)/D;if(t>0&&u>=-.001&&u<=1.001)best=Math.max(best,t)}Q.push(best)}
  const R=Q.map((_,i)=>{let s=0;for(let k=-3;k<=3;k++)s+=Q[(i+k+n)%n];return s/7});
  const at=(i,t)=>{const a=i/n*Math.PI*2,r=R[((i%n)+n)%n],w=wall(a),ca=Math.cos(a),sa=Math.sin(a);let f,y;if(t<.42){const q=t/.42;y=q<.2?mix(-4,2.2,q/.2):mix(2.2,w,(q-.2)/.8);f=q<.2?mix(1.14,1.07,q/.2):mix(1.0,.90,(q-.2)/.8)}else{const q=(t-.42)/.58;const e=prof(q,a,w);f=e[0]*.90;y=e[1]}
   const u=i/n*2*Math.PI*r,rdg=v=>1-Math.abs(2*v-1),big=nz(ca*3.1+7,sa*3.1+y*.012+c[0])-.5,col=.5-Math.pow(rdg(nz(ca*r*.17+3,sa*r*.17+y*.010)),2.2),fin=nz(ca*r*.55+9,sa*r*.55+y*.05)-.5+.5*(hash(Math.floor(u*.34+nz(u*.1,y*.1)),Math.floor(y*.16))-.5),wl=t<.42?1:1-ss(.42,.56,t)*.88,k=rough*Math.min(1,f*2.2);
   const off=(big*9*f+col*4.6*wl+fin*2.6*wl)*k;return[c[0]+ca*(r*f+off),y+(t>.42?((nz(ca*r*f*.16+4,sa*r*f*.16)-.5)*6+(nz(ca*r*f*.42+4,sa*r*f*.42)-.5)*3.4)*Math.min(1,f*3)*rough:0),c[1]+sa*(r*f+off),u,a]};
  inst(sheetG(n,m,(s,t)=>{const i=Math.round(s*n),p=at(i,t),g=green(p[4],t,p);return[p[0],p[1],p[2],p[3],p[1],.1,.1,.08,g]}),SM,1,()=>{});return at};
 const deg=v=>v*Math.PI/180,near=(a,b,w)=>{const d=Math.abs(((a-b+Math.PI*3)%(Math.PI*2))-Math.PI);return Math.max(0,1-d/w)};
 const big=M.isl.map(p=>({p,x:p.reduce((s,q)=>s+q[0],0)/p.length,z:p.reduce((s,q)=>s+q[1],0)/p.length})),find=(x,z)=>big.reduce((a,b)=>Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)?b:a).p;
 // the outer rock: a green dome with a knob, on a ring of columns
 const pr=(K,q,a,add=0)=>{let i=0;while(i<K.length-2&&K[i+1][0]<q)i++;const A=K[i],B=K[i+1],t=(q-A[0])/(B[0]-A[0]);return[mix(A[1],B[1],t),mix(A[2],B[2],t)+add]};
 const A=stack(find(-337,-208),[-338,-214],(q,a,w)=>pr([[0,1,w],[.30,.77,30],[.60,.47,46],[.80,.28,56],[.92,.15,60],[1,0,60.6]],q),a=>8+14*near(a,deg(15),1.3)+4*(nz(Math.cos(a)*2,Math.sin(a)*2)-.5),(a,t)=>ss(.40,.50,t)*.9-.5*ss(.80,.86,t)*ss(.97,.90,t)*(nz(a*3,t*9)<.5?1:0));
 // the inner rock: bare walls up to a broken tower, green only on its western shoulder
 const B=stack(find(-269,-113),[-264,-118],(q,a,w)=>pr([[0,1,w],[.30,.86,29],[.55,.56,40],[.66,.33,45],[.80,.27,54],[.86,.24,55.5],[1,0,55]],q,a,((nz(Math.cos(a)*1.7+5,Math.sin(a)*1.7+q*2)-.5)*13-2)*ss(.74,.84,q)*(1-ss(.94,1,q)*.6)),a=>18+8*near(a,deg(20),1.6)-6*near(a,deg(200),1.2),(a,t)=>ss(.42,.52,t)*ss(.80,.72,t)*(.12+.85*near(a,deg(195),1.5)+.35*near(a,deg(60),.9)),1.25);
 // Morro do Pico, 323 m, the bare finger behind the beach
 {const o=[];for(let i=0;i<24;i++){const a=i/24*6.2832;o.push([1765+Math.cos(a)*(118+22*Math.cos(a*2+1)),452+Math.sin(a)*(96+12*Math.sin(a*3))])}const y0=H(1765,452)-60;stack(o,[1778,446],(q,a,w)=>[q<.35?mix(1,.56,q/.35):q<.8?mix(.56,.26,(q-.35)/.45):mix(.26,0,(q-.8)/.2),q<.35?mix(y0+w,y0+w+42,q/.35):q<.8?mix(y0+w+42,304,(q-.35)/.45):mix(304,323,1-Math.pow(1-(q-.8)/.2,2))],a=>52+26*(nz(Math.cos(a)*2,Math.sin(a)*2)-.5),(a,t)=>ss(.50,.38,t)*.8,2.6,160,50)}
 // ---- bushes on the two rocks
 const g1=[.050,.088,.020],g2=[.085,.120,.030],on=(at,n,fn)=>{for(const c of[g1,g2])inst(leafy(9,.6,c),plm,n,(i,o)=>{let p,k=0;do{p=fn(rnd(),rnd());k++}while(!p&&k<30);if(!p){o.position.y=-400;return}const q=at(Math.round(p[0]*300),p[1]),s=rr(2.4,5.6);o.position.set(q[0],q[1]-s*.35,q[2]);o.scale.set(s,s*rr(.55,.9),s);o.rotation.y=rr(0,6)})};
 on(A,760,(a,b)=>{const t=.45+b*.55;return nz(a*9,t*9)<(t>.72?.30:.50)||t>.99?0:[a,t]});on(B,170,(a,b)=>{const t=.44+b*.34;return near(a*6.2832,deg(195),1.4)>rnd()*.8?[a,t]:0});
 // ---- black rocks in the shallows by the headland and along its foot
 const rm=rockM('.022,.020,.019','.105,.088,.070',1.7);
 for(const p of M.rocks){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[a,b]of p){x0=Math.min(x0,a);x1=Math.max(x1,a);z0=Math.min(z0,b);z1=Math.max(z1,b)}if(x1<-760||x0>760||z0>240)continue;const n=Math.min(150,Math.round((x1-x0)*(z1-z0)/55)+14);
  inst(rockG(Math.round(Math.abs(x0))%7+2,.62),rm,n,(i,o)=>{let x,z;if(i<n*.6){const k=Math.floor(rnd()*(p.length-1)),t=rnd();x=mix(p[k][0],p[k+1][0],t)+rr(-3,3);z=mix(p[k][1],p[k+1][1],t)+rr(-3,3)}else{let k=0;do{x=rr(x0,x1);z=rr(z0,z1)}while(!inPoly(p,x,z)&&k++<20)}const s=rr(1.1,3.6),y=ground(x,z);if(y>9){o.position.set(x,-400,z);return}o.position.set(x,Math.max(y,-.6)+s*.05,z);o.scale.set(s*rr(.8,1.5),s*rr(.6,1),s*rr(.8,1.4));o.rotation.set(rr(-.3,.3),rr(0,6),rr(-.3,.3))})}
 // the pile of big black boulders where the sand ends against the headland
 for(const g of[3,6])inst(rockG(g,.55),rm,26,(i,o)=>{const t=rnd(),x=-272+rr(-9,11)*(1-t*.4),z=30+t*52,s=rr(2.2,6.2);o.position.set(x,Math.max(0,ground(x,z))+s*rr(-.15,.45),z);o.scale.set(s*rr(.9,1.3),s*rr(.8,1.35),s*rr(.9,1.2));o.rotation.set(rr(-.4,.4),rr(0,6),rr(-.4,.4))});
 // the lava islet in the bay, and the bush on top of the headland
 inst(rockG(4,.7),rm,46,(i,o)=>{const a=rr(0,6.283),q=Math.sqrt(rnd()),x=-386+Math.cos(a)*q*13+Math.sin(a)*q*2,z=18+Math.sin(a)*q*6,s=rr(1.4,3.2);o.position.set(x,-.9+(1-q)*3.0,z);o.scale.set(s*1.3,s*.8,s);o.rotation.set(rr(-.3,.3),rr(0,6),rr(-.3,.3))});
 // ---- the green: low trees and bushes behind the sand and over the slopes
 const spot=(o,s0,s1,xz)=>{for(let k=0;k<24;k++){const[x,z]=xz(),y=ground(x,z);if(y<2.6||lava(x,z)>.3&&y<8||Math.hypot(x+490,z-108)<42||Math.hypot(x+262,z-58)<34||beachy(x,z)||z<noronhaCoast(x)+6)continue;const c=paint(x,z);if(c[1]<c[0]*.86&&rnd()<.6)continue;const s=rr(s0,s1),e=Math.abs(ground(x+4,z)-y)+Math.abs(ground(x,z+4)-y);if(e>7.5)continue;o.position.set(x,y-s*.18,z);o.scale.set(s,s*rr(.7,1.15),s);o.rotation.y=rr(0,6);return}o.position.y=-400};
 const t1=[.040,.074,.018],t2=[.070,.105,.026],t3=[.105,.115,.040];
 for(const[c,n]of[[t1,2100],[t2,1900],[t3,700]]){inst(leafy(12,.95,c),plm,n,(i,o)=>spot(o,2.4,5.4,()=>{const x=rr(-600,900);return[x,noronhaCoast(x)+rr(8,290)]}));inst(leafy(9,.5,c),plm,n*.6|0,(i,o)=>spot(o,1.3,3.0,()=>{const x=rr(-560,700);return[x,noronhaCoast(x)+4+Math.pow(rnd(),1.5)*150]}))}
 for(const c of[t1,t2])inst(leafy(11,.9,c),plm,150,(i,o)=>{for(let k=0;k<20;k++){const x=rr(-350,-255),z=noronhaCoast(x)+rr(26,85),y=ground(x,z);if(y<7)continue;const s=rr(2,4.2);o.position.set(x,y-s*.2,z);o.scale.set(s,s*rr(.6,.9),s);o.rotation.y=rr(0,6);return}o.position.y=-400});
 for(const c of[t1,t2])inst(leafy(11,.9,c),plm,420,(i,o)=>spot(o,1.8,4.4,()=>{const x=rr(-640,-300);return[x,noronhaCoast(x)+rr(22,150)]}));
 inst(leafy(8,.95,t1),plm,1100,(i,o)=>spot(o,5,10,()=>[rr(-700,1700),rr(300,900)]));
 // ---- paths, the few huts behind the beach, the village houses on the hill
 inst(roads(M.roads,ground,w=>w>5?[.20,.17,.14]:[.34,.225,.140]),roadM(mat),1,()=>{});
 {const R=M.roofs;for(let i=0;i<R.length;i+=5){const[x,z,w,d,r]=R.slice(i,i+5),y=ground(x,z);if(y<2.4)continue;const q=hash(x,z),ry=r*Math.PI/180,c=q<.5?[.62,.58,.50]:q<.8?[.40,.28,.18]:[.55,.40,.22];box(x,y+1.1,z,w*.94,3.6,d*.94,c,ry);box(x,y+3.1,z,w*1.05,.25,d*1.05,[.30,.135,.080],ry);box(x,y+3.5,z,w*.8,.6,d*.5,[.33,.150,.090],ry)}}
 // people on the sand
 crowd(16,[-120,40,180,330],70,18,55);crowd(6,[620,800],60,20,50)}
