// The Glassworks: an old brick glass factory right behind the wave. Made up, no real building. A long hall with a saw-toothed roof and
// tall arched windows of sea glass, the bottle-shaped kiln the glass was melted in, and a steel gallery where people stand and watch.
import * as T from 'three';
import {POOL as P,CX} from './pool.js';
const plan=()=>({z:P.back-10,x0:-90,x1:102,h:13.5,kx:52,kz:P.back-15,kh:47,kr:12.5,gy:5.6}); // all measured from the peak
// the factory as the still water mirrors it: the same numbers, drawn simply. o: the spot on the water, d: where the bounced ray goes
const F=x=>'('+x.toFixed(4)+')';
export const worksFn=()=>{const w0=plan();return`
 vec4 mworks(vec3 o,vec3 d,vec3 amb_,vec3 sc_,vec3 sun_,vec3 fog_,float ni,float rough_){if(d.z>-.03)return vec4(0.);float t0=(${F(w0.z)}-o.z)/d.z;if(t0<0.)return vec4(0.);float x=(o.x+d.x*t0-pool.x)*(pool.y<0.?-1.:1.),y=o.y+d.y*t0-${F(P.deck-.1)},w=.10+t0*rough_;
  float u=(x-${F(w0.x0)})/12.,top=${F(w0.h)}+5.2*fract(u),m=smoothstep(w,-w,y-top)*smoothstep(-w,w,min(x-${F(w0.x0)},${F(w0.x1)}-x));
  float lb=max(sun_.z,0.)*.318;vec3 L=sc_*lb+amb_*.62;vec3 c=vec3(.215,.088,.059)*L;float bx=(fract((x-${F((w0.x0+w0.x1)/2)}+96.)/6.)-.5)*6.,r=length(vec2(bx,max(y-9.75,0.))),wn=smoothstep(w,-w,r-1.85)*smoothstep(-w,w,y-1.15);
  vec3 g=vec3(.17,.46,.46)*(amb_*.42+sc_*.035*max(sun_.z,0.))+fog_*.13;g=mix(g,vec3(1.05,.46,.13)*.40*mix(1.1,.5,smoothstep(1.,10.,y)),ni*.92);c=mix(c,g,wn*.80);c=mix(c,vec3(.13,.14,.135)*(amb_+sc_*.25*max(sun_.y,0.)),smoothstep(-w,w,y-${F(w0.h)}));
  float R=mix(${F(w0.kr)},4.6,smoothstep(9.,36.,y)),kx=abs(x-${F(w0.kx)}),k=smoothstep(w,-w,kx-R)*smoothstep(w,-w,y-${F(w0.kh)});vec3 kc=vec3(.215,.088,.059)*(L*mix(1.05,.62,kx/R*.8))*mix(1.,.5,smoothstep(33.,47.,y));kc+=vec3(1.,.36,.07)*.55*mix(.5,1.,ni)*smoothstep(5.5,1.,y)*(.4+.6*smoothstep(.2,.8,.5+.5*cos(x*1.5)));c=mix(c,kc,k);m=max(m,k);
  float sx_=abs(x+56.),s2=smoothstep(w,-w,sx_-1.6)*smoothstep(w,-w,y-37.)*min(1.,2./(w+.01));c=mix(c,vec3(.19,.08,.055)*L,s2*(1.-m));m=max(m,s2);return vec4(c,m*smoothstep(-.4,.4,y+.3));}
`};
export function works(h){const{grp,mat,box,add,cap,sph,mm,rr,rnd,cols,spot,ang}=h,w=plan(),D=P.deck;
 const pos=[],nor=[],uv=[],col=[];
 const quad=(a,b,c,d,t,k)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],L=Math.hypot(...n)||1;for(const i of[0,1,2,0,2,3]){pos.push(...[a,b,c,d][i]);nor.push(n[0]/L,n[1]/L,n[2]/L);uv.push(...t[i]);col.push(...k)}};
 // a brick building. The front looks along +z before it is turned by ry. k 0: brick with arched windows, 1: plain brick, 2: all glass, 3: roof
 const hall=(cx,cz,L,dep,H,ry,saw,seed)=>{const c=Math.cos(ry),s=Math.sin(ry),q=(x,y,z)=>[cx+x*c+z*s,D-.1+y,cz-x*s+z*c],n=Math.max(1,Math.round(L/12)),b=L/n,up=saw?5.2:0;
  for(let i=0;i<n;i++){const x0=-L/2+i*b,x1=x0+b;
   quad(q(x0,0,0),q(x1,0,0),q(x1,H+up,0),q(x0,H,0),[[x0+L/2,0],[x1+L/2,0],[x1+L/2,H+up],[x0+L/2,H]],[0,H,seed]);
   quad(q(x1,0,-dep),q(x0,0,-dep),q(x0,H,-dep),q(x1,H+up,-dep),[[x1,0],[x0,0],[x0,H],[x1,H+up]],[1,H,seed]);
   if(saw){quad(q(x0-.2,H+.12,.35),q(x1,H+up+.12,.35),q(x1,H+up+.12,-dep),q(x0-.2,H+.12,-dep),[[0,0],[b,0],[b,dep],[0,dep]],[3,H,seed]);quad(q(x1,H,0),q(x1,H,-dep),q(x1,H+up,-dep),q(x1,H+up,0),[[0,0],[dep,0],[dep,up],[0,up]],[2,H,seed]);
    quad(q(x0-.2,H-.14,.35),q(x1+.05,H+up-.14,.35),q(x1+.05,H+up+.14,.35),q(x0-.2,H+.14,.35),[[0,0],[b,0],[b,1],[0,1]],[4,H,seed])}}
  for(const e of[-1,1]){const x=e*L/2,t=saw&&e>0?H+up:H;const A=q(x,0,e>0?0:-dep),B=q(x,0,e>0?-dep:0),C=q(x,t,e>0?-dep:0),E=q(x,t,e>0?0:-dep);quad(A,B,C,E,[[0,0],[dep,0],[dep,t],[0,t]],[saw?1:0,H,seed]);
   if(!saw){const r=dep*.30;quad(q(x,H,-e*0-(e>0?0:dep)),q(x,H,e>0?-dep:0),q(x,H+r,-dep/2),q(x,H+r,-dep/2),[[0,H],[dep,H],[dep/2,H+r],[dep/2,H+r]],[1,99,seed])}}
  if(!saw){const r=dep*.30,o=.7,X=L/2+.5;quad(q(-X,H-o*.6,o),q(X,H-o*.6,o),q(X,H+r+.1,-dep/2),q(-X,H+r+.1,-dep/2),[[0,0],[L,0],[L,dep*.58],[0,dep*.58]],[3,H,seed]);quad(q(X,H-o*.6,-dep-o),q(-X,H-o*.6,-dep-o),q(-X,H+r+.1,-dep/2),q(X,H+r+.1,-dep/2),[[0,0],[L,0],[L,dep*.58],[0,dep*.58]],[3,H,seed])}
  // brick piers between the windows, with a stone cap
  const m=Math.round(L/6);for(let i=0;i<=m;i++){const x=-L/2+i*6*(L/6/m),a=q(x,0,.22);if(saw&&Math.hypot(a[0]-CX-w.kx,a[2]-w.kz)<w.kr+1)continue;pier.push([a[0],a[2],H-.9,ry])}};
 const pier=[];
 hall(CX+(w.x0+w.x1)/2,w.z,w.x1-w.x0,46,w.h,0,true,1);
 for(const s of[-1,1])for(let i=0;i<4;i++){const L=[30,24,36,24][i],z=[-214,-176,-134,-92][i],[x,zz]=spot(s,z,25);hall(x,zz,L,13,[7.6,6.4,7.6,6.4][i],s*0+ang(s)-s*Math.PI/2*0+(s>0?-Math.PI/2:Math.PI/2)-0,false,2+i+s*3)}
 // the kiln: straight at the foot, drawn in to a neck, with a lip on top
 {const R=y=>{const t=Math.min(1,Math.max(0,(y-9)/27)),e=t*t*(3-2*t);return w.kr-(w.kr-4.6)*e-.012*y+(y>w.kh-1.6?.55:0)},N=40,M=34;for(let j=0;j<M;j++){const y0=j/M*w.kh,y1=(j+1)/M*w.kh;for(let i=0;i<N;i++){const a=i/N*6.28318,b=(i+1)/N*6.28318,p=(t,y)=>[CX+w.kx+Math.sin(t)*R(y),D+y,w.kz+Math.cos(t)*R(y)];const e=pos.length;quad(p(a,y0),p(b,y0),p(b,y1),p(a,y1),[[a,y0],[b,y0],[b,y1],[a,y1]],[5,w.kr,9]);
   for(let k=0;k<6;k++){const t=[a,b,b,a,b,a][k],y=[y0,y0,y1,y0,y1,y1][k],sl=-(R(Math.min(y+.4,w.kh))-R(Math.max(0,y-.4)))/.8,l=Math.hypot(1,sl);nor.splice(e+k*3,3,Math.sin(t)/l,sl/l,Math.cos(t)/l)}}}
  // a tall thin stack at the other end
  const S=y=>2.1-y*.024+(y>35?.35:0);for(let j=0;j<12;j++)for(let i=0;i<14;i++){const y0=j*3.1,y1=y0+3.1,a=i/14*6.28318,b=(i+1)/14*6.28318,p=(t,y)=>[CX-56+Math.sin(t)*S(y),D+y,w.z-24+Math.cos(t)*S(y)];quad(p(a,y0),p(b,y0),p(b,y1),p(a,y1),[[a*2,y0],[b*2,y0],[b*2,y1],[a*2,y1]],[1,99,7])}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
 grp.add(new T.Mesh(g,mat('attribute vec3 color;void main(){vc=color;vu=uv;nn=normal*vec3(sign(modelMatrix[0][0]),1.,1.);vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',`
  float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec3 n=normalize(nn),V=normalize(cameraPosition-wp);float d=length(cameraPosition-wp),px=d*.0011+.002,k=vc.x;vec2 p=vu;if(k>4.5)p.x*=vc.y;
   // brick: courses close up, then patches of old and new brick, soot under the eaves and salt at the foot
   vec2 b=p/vec2(.25,.085);b.x+=.5*mod(floor(b.y),2.);vec2 e=abs(fract(b)-.5);float jn=max(smoothstep(.45,.49,e.x),smoothstep(.36,.46,e.y))*smoothstep(.045,.012,px),id=mix(.5,hs(floor(b)),smoothstep(.10,.02,px));
   float f=texture2D(cl,p*.045).g,h=texture2D(cl,p*vec2(.21,.13)).a,m=texture2D(cl,p*.013+.3).r;vec3 br=mix(vec3(.150,.054,.038),vec3(.300,.128,.082),smoothstep(.25,.75,f*.55+h*.45));{vec2 bb=floor(p/vec2(1.25,.51));float cr2=hs(bb+3.);br*=.84+.32*mix(.5,cr2,smoothstep(.40,.12,px));br=mix(br,vec3(.23,.165,.125),.38*step(.80,hs(bb*1.7+9.))*smoothstep(.40,.12,px));}br*=.74+.52*id;br=mix(br,vec3(.42,.36,.29),jn*.55);br*=mix(1.,.66,smoothstep(.46,.70,m+.30*(h-.5)));
   br=mix(br,vec3(.50,.44,.37),.30*smoothstep(1.6,.0,p.y+(h-.5)*1.2));float gl=0.,arch=0.;vec3 c=br,em=vec3(0.);float lamp=0.;
   if(k<.5){ // arched windows, one every six meters
    float H=vc.y,bx=fract(p.x/6.)*6.-3.,w=1.85,sp=H-w-1.9,sill=1.15;float ay=max(p.y-sp,0.),r=length(vec2(bx,ay));float in_=min(w-r,p.y-sill);
    float ring=smoothstep(-.46-px,-.46+px,w-r)*step(sill,p.y);c=mix(c,br*1.32+vec3(.03,.012,.006),ring);float st=smoothstep(px+.13,.13,abs(p.y-sill+.12))*smoothstep(w+.35+px,w+.35,abs(bx));c=mix(c,vec3(.56,.52,.45),st);
    gl=smoothstep(-px,px,in_);arch=smoothstep(.34,.0,in_)*gl;float cr=smoothstep(px+.16,.16,abs(p.y-H+.45));c=mix(c,vec3(.56,.52,.45),cr*.9);c*=1.-.45*smoothstep(.9,.0,H-.62-p.y)*step(p.y,H-.6);p.x=bx;}
   else if(k<1.5){}
   else if(k<2.5)gl=1.;
   else if(k<4.5){float rb=.5+.5*cos(p.x*20.);c=mix(vec3(.135,.150,.145),vec3(.20,.13,.085),smoothstep(.5,.72,h*.6+m*.5)*.7)*mix(1.,.72+.4*rb,smoothstep(.08,.02,px));if(k>3.5)c=vec3(.07,.078,.076);}
   else{ // the kiln: iron hoops, and a ring of fire doors round the foot
    float hp=0.;for(int i=0;i<7;i++){float y=6.6+float(i)*5.6;hp=max(hp,smoothstep(.17+px,.17,abs(p.y-y)));}c=mix(c,vec3(.055,.050,.048),hp*.9);c*=mix(1.,.42,smoothstep(33.,47.,p.y+(h-.5)*7.));
    float A=6.28318/10.,q=(fract(vu.x/A)-.5)*A*vc.y,w=1.45,ay=max(p.y-2.6,0.),r=length(vec2(q,ay)),i2=w-r;c=mix(c,br*1.35,smoothstep(-.5-px,-.5+px,i2));float o=smoothstep(-px,px,i2);float fl=.86+.14*sin(t*2.3+floor(vu.x/A)*2.)*sin(t*3.7);
    c=mix(c,vec3(.02),o);em+=vec3(1.,.36,.07)*o*(.22+.78*smoothstep(3.6,.2,p.y))*mix(.75,1.5,night)*fl;em+=br*vec3(2.6,.95,.28)*exp(-max(-i2,0.)*.9)*(1.-o)*smoothstep(6.5,2.,p.y)*mix(.12,1.1,night)*fl;}
   c=lit(c,normalize(n+(vec3(f,h,id)-.5)*.16),1.);
   if(gl>0.){vec2 G=k>1.5&&k<2.5?vec2(1.2,1.3):vec2(.617,.72),q=p/G+vec2(.5,0.),ic=floor(q)+floor(vec2(vu.x/6.,0.))*17.,u=abs(fract(q)-.5)*G;float bar=max(smoothstep(.045+px,.045,G.x*.5-u.x),smoothstep(.045+px,.045,G.y*.5-u.y))*min(1.,.09/px),r1=hs(ic),r2=hs(ic+7.7);
    vec3 tn=r1<.34?vec3(.10,.52,.50):r1<.58?vec3(.16,.46,.33):r1<.80?vec3(.34,.62,.66):r1<.90?vec3(.62,.36,.08):vec3(.05,.22,.40);tn=mix(tn,vec3(.20,.50,.50),smoothstep(.12,.5,px));float fr=.16+.84*pow(1.-abs(dot(V,n)),4.);
    vec3 g_=tn*(amb*.42+sc*.035*max(dot(n,sun),0.))*(.55+.8*r2)+fogC*fr*(.42+.5*r2)*mix(vec3(1.),tn*1.7,.35);g_*=mix(1.,.45,arch);
    // after dark the furnaces light every pane from behind
    float fk=.93+.07*sin(t*1.3+floor(vu.x/6.)*2.1);g_=mix(g_,mix(vec3(1.05,.42,.11),tn*vec3(1.9,1.35,.9)+vec3(.20,.09,.01),.14+.38*step(.62,r2))*(.26+.50*r2)*mix(1.05,.42,smoothstep(1.,10.,p.y))*fk,night*.92);
    c=mix(c,mix(g_,vec3(.028,.034,.033)*(1.+amb),bar*.85),gl);}
   c+=em;if(night>0.&&k<1.5)c+=br*vec3(1.25,.72,.36)*night*(.22*exp(-pow(max(p.y-6.4,0.)*.42,2.))*step(6.4,p.y)*step(9.,vc.y)*step(vc.y,50.)+.30*smoothstep(7.,.0,p.y)+.05);
   hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide})));
 const brick=[.195,.080,.054],stone=[.56,.52,.45],iron=[.048,.054,.053],bulb=[1,.93,.80];
 for(const[x,z,H,ry]of pier){box(x,D+H/2,z,.85,H,.5,brick,ry);box(x,D+H+.1,z,1.05,.22,.66,stone,ry)}
 // ---- where the waves come out: a row of low dark mouths in the wall at the water's edge
 for(let i=0;i<9;i++)box(CX-28+i*7,.05,P.back+.30,4.6,1.05,.2,[.012,.013,.014]);
 // ---- the gallery: a steel balcony along the hall, with bulbs, pennants and people
 const person=(x,y,z,turn=0)=>{const s=rr(.92,1.06),c=cols[Math.floor(rnd()*7)],k=[[.48,.29,.19],[.62,.42,.30],[.30,.18,.11]][Math.floor(rnd()*3)],dn=rnd()<.5;for(const a of[-.09,.09])add(cap,mm(x+a*s,y+.42*s,z,.08*s,.25*s,.085*s),dn?[.05,.055,.06]:k);add(cap,mm(x,y+.9*s,z,.16*s,.13*s,.125*s),dn?[.05,.055,.06]:cols[Math.floor(rnd()*7)]);add(cap,mm(x,y+1.2*s,z,.18*s,.17*s,.12*s),c);const wave=rnd()<.18;for(const a of[-1,1])add(cap,mm(x+a*.23*s,y+(wave&&a>0?1.58:1.13)*s,z+.04,.045*s,.18*s,.05*s,a*(wave&&a>0?-.35:.2)),k);add(sph,mm(x,y+1.62*s,z,.10*s,.125*s,.11*s),k);add(sph,mm(x,y+1.68*s,z-.015,.108*s,.10*s,.115*s),rnd()<.35?c:[.05,.035,.025])};
 const gy=D+w.gy,gz=w.z+1.7,runs=[[w.x0+1,w.kx-w.kr-1],[w.kx+w.kr+1,w.x1-1]];
 for(const[a,b]of runs){const L=b-a,cx=CX+(a+b)/2;box(cx,gy,gz,L,.22,3.2,iron);box(cx,gy+1.08,gz+1.55,L,.07,.09,iron);box(cx,gy+.58,gz+1.55,L,.035,.035,iron);const n=Math.round(L/6);for(let i=0;i<=n;i++){const x=CX+a+i*L/n;box(x,D+w.gy/2,gz+1.45,.20,w.gy,.20,iron);box(x,gy+.55,gz+1.55,.09,1.1,.09,iron);box(x,gy-.75,gz+.7,.12,.12,2.1,iron,0,.62);if(i<n)for(let j=1;j<10;j++)box(x+j*L/n/10,gy+.55,gz+1.55,.028,1.05,.028,iron);
   if(i<n){for(let j=0;j<8;j++){const u=(j+.5)/8,sag=.9*4*u*(1-u);box(x+u*L/n,D+w.gy+3.5-sag*.8,gz+1.55,.13,.17,.13,bulb)}box(x,gy+2.0,gz+1.55,.06,3.0,.06,iron)}}
  for(let i=0;i<L/2.3;i++)if(rnd()<.62)person(CX+a+1+rnd()*(L-2),gy+.1,gz+rr(.7,1.25))}
 // the terrace at the water's edge
 for(let i=0;i<54;i++)person(CX+rr(-33,33),D+.05,P.back-rr(1.1,3.2));
 for(let i=0;i<=22;i++)box(CX-33+i*3,D+.55,P.back-.55,.07,1.1,.07,iron);box(CX,D+1.1,P.back-.55,66,.07,.08,iron);box(CX,D+.6,P.back-.55,66,.035,.035,iron);
 // two old gantry cranes' worth of steel over the water, holding the lights
 for(const s of[-1,1]){const x=CX+s*(P.min+1.4);for(const dz of[-1.1,1.1]){box(x-.9,D+6.5,P.back-2+dz,.24,13,.24,iron);box(x+.9,D+6.5,P.back-2+dz,.24,13,.24,iron)}for(let j=0;j<6;j++){box(x,D+1+j*2.4,P.back-.9,1.9,.12,.12,iron);box(x,D+1+j*2.4,P.back-3.1,1.9,.12,.12,iron)}box(x,D+13.1,P.back-2,3,.3,3,iron);for(let j=0;j<3;j++)box(x-.9+j*.9,D+13.7,P.back-.7,.7,.7,.3,[1,.98,.94])}}
