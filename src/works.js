// The spa rooms behind the wave and along the sides of the Glass House: stone and cedar arcades with tall warm windows, and a cedar gallery
// where people can stand and watch. Made up, no real building.
import * as T from 'three';
import {POOL as P,CX} from './pool.js';import {EX} from './size.js';
const plan=()=>({z:P.back-10,x0:-90,x1:102,h:13.5,kx:52,kz:P.back-15,kh:24,kr:12.5,gy:5.6}); // all measured from the peak
// the factory as the still water mirrors it: the same numbers, drawn simply. o: the spot on the water, d: where the bounced ray goes
const F=x=>'('+x.toFixed(4)+')';
export const worksFn=()=>{const w0=plan();return`
 vec4 mworks(vec3 o,vec3 d,vec3 amb_,vec3 sc_,vec3 sun_,vec3 fog_,float ni,float rough_){if(d.z>-.03)return vec4(0.);float t0=(${F(w0.z)}-o.z)/d.z;if(t0<0.)return vec4(0.);float x=(o.x+d.x*t0-pool.x)*(pool.y<0.?-1.:1.),y=o.y+d.y*t0-${F(P.deck-.1)},w=.10+t0*rough_;
  float u=(x-${F(w0.x0)})/12.,top=${F(w0.h)},m=smoothstep(w,-w,y-top)*smoothstep(-w,w,min(x-${F(w0.x0)},${F(w0.x1)}-x));
  float lb=max(sun_.z,0.)*.318;vec3 L=sc_*lb+amb_*.62;vec3 c=vec3(.40,.33,.25)*L;float bx=(fract((x-${F((w0.x0+w0.x1)/2)}+96.)/6.)-.5)*6.,r=length(vec2(bx,max(y-9.75,0.))),wn=smoothstep(w,-w,r-1.85)*smoothstep(-w,w,y-1.15);
  vec3 g=vec3(.17,.46,.46)*(amb_*.42+sc_*.035*max(sun_.z,0.))+fog_*.13;g=mix(g,vec3(1.05,.46,.13)*.40*mix(1.1,.5,smoothstep(1.,10.,y)),ni*.92);c=mix(c,g,wn*.80);c=mix(c,vec3(.13,.14,.135)*(amb_+sc_*.25*max(sun_.y,0.)),smoothstep(-w,w,y-${F(w0.h)}));
  return vec4(c,m*smoothstep(-.4,.4,y+.3));}
`};
const late=(q,o)=>{q.userData.ro=o;return q};
export function works(h){const{grp,mat,box,add,cap,sph,mm,rr,rnd,cols,spot,ang}=h,w=plan(),D=P.deck;
 const pos=[],nor=[],uv=[],col=[];
 const quad=(a,b,c,d,t,k)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],L=Math.hypot(...n)||1;for(const i of[0,1,2,0,2,3]){pos.push(...[a,b,c,d][i]);nor.push(n[0]/L,n[1]/L,n[2]/L);uv.push(...t[i]);col.push(...k)}};
 // a brick building. The front looks along +z before it is turned by ry. k 0: brick with arched windows, 1: plain brick, 2: all glass, 3: roof
 const hall=(cx,cz,L,dep,H,ry,saw,seed)=>{const c=Math.cos(ry),s=Math.sin(ry),q=(x,y,z)=>[cx+x*c+z*s,D-.1+y,cz-x*s+z*c],n=Math.max(1,Math.round(L/12)),b=L/n,up=0;
  for(let i=0;i<n;i++){const x0=-L/2+i*b,x1=x0+b;
   quad(q(x0,0,0),q(x1,0,0),q(x1,H+up,0),q(x0,H,0),[[x0+L/2,0],[x1+L/2,0],[x1+L/2,H+up],[x0+L/2,H]],[0,H,seed]);
   quad(q(x1,0,-dep),q(x0,0,-dep),q(x0,H,-dep),q(x1,H+up,-dep),[[x1,0],[x0,0],[x0,H],[x1,H+up]],[1,H,seed]);
   if(saw){quad(q(x0-.2,H+.12,.35),q(x1,H+up+.12,.35),q(x1,H+up+.12,-dep),q(x0-.2,H+.12,-dep),[[0,0],[b,0],[b,dep],[0,dep]],[3,H,seed]);quad(q(x1,H,0),q(x1,H,-dep),q(x1,H+up,-dep),q(x1,H+up,0),[[0,0],[dep,0],[dep,up],[0,up]],[2,H,seed]);
    quad(q(x0-.2,H-.14,.35),q(x1+.05,H+up-.14,.35),q(x1+.05,H+up+.14,.35),q(x0-.2,H+.14,.35),[[0,0],[b,0],[b,1],[0,1]],[4,H,seed])}}
  for(const e of[-1,1]){const x=e*L/2,t=saw&&e>0?H+up:H;const A=q(x,0,e>0?0:-dep),B=q(x,0,e>0?-dep:0),C=q(x,t,e>0?-dep:0),E=q(x,t,e>0?0:-dep);quad(A,B,C,E,[[0,0],[dep,0],[dep,t],[0,t]],[saw?1:0,H,seed]);
   if(!saw){const r=dep*.30;quad(q(x,H,-e*0-(e>0?0:dep)),q(x,H,e>0?-dep:0),q(x,H+r,-dep/2),q(x,H+r,-dep/2),[[0,H],[dep,H],[dep/2,H+r],[dep/2,H+r]],[1,99,seed])}}
  if(!saw){const r=dep*.30,o=.7,X=L/2+.5;quad(q(-X,H-o*.6,o),q(X,H-o*.6,o),q(X,H+r+.1,-dep/2),q(-X,H+r+.1,-dep/2),[[0,0],[L,0],[L,dep*.58],[0,dep*.58]],[3,H,seed]);quad(q(X,H-o*.6,-dep-o),q(-X,H-o*.6,-dep-o),q(-X,H+r+.1,-dep/2),q(X,H+r+.1,-dep/2),[[0,0],[L,0],[L,dep*.58],[0,dep*.58]],[3,H,seed])}
  // brick piers between the windows, with a stone cap
  const m=Math.round(L/6);for(let i=0;i<=m;i++){const x=-L/2+i*6*(L/6/m),a=q(x,0,.22);pier.push([a[0],a[2],H-.9,ry])}};
 const pier=[];
 hall(CX+(w.x0+w.x1)/2,w.z,w.x1-w.x0,46,w.h,0,true,1);
 // low rooms of stone and cedar behind the plants on both sides: saunas, showers, a bar
 for(const s of[-1,1])for(let i=0;i<5+Math.round(EX/36);i++){const[x,z]=spot(s,-208-EX+i*36,32.5);hall(x,z,24,8.5,i%2?7.4:8.2,s>0?ang(s):ang(s),true,2+i+s*8)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
 grp.add(late(new T.Mesh(g,mat('attribute vec3 color;void main(){vc=color;vu=uv;nn=normal*vec3(sign(modelMatrix[0][0]),1.,1.);vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',`
  float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec3 n=normalize(nn),V=normalize(cameraPosition-wp);float d=length(cameraPosition-wp),px=d*.0011+.002,k=vc.x;vec2 p=vu;if(k>4.5)p.x*=vc.y;
   // walls of warm layered stone, and above the gallery upright slats of cedar. The round fireplace is dark stone
   float kil=step(4.5,k);vec2 bs=mix(vec2(1.25,.42),vec2(.62,.24),kil),b=p/bs;b.x+=.5*mod(floor(b.y),2.)+.21*hs(vec2(floor(b.y),2.));vec2 e=abs(fract(b)-.5)*bs;float lod=smoothstep(.14,.03,px),jn=max(smoothstep(.022+px,.008,bs.x*.5-e.x),smoothstep(.022+px,.008,bs.y*.5-e.y))*min(1.,.02/(px+.005)),id=mix(.5,hs(floor(b)),lod);
   float f=texture2D(cl,p*vec2(.025,.11)).g,h=texture2D(cl,p*vec2(.13,.47)).a,m=texture2D(cl,p*.013+.3).r;vec3 br=mix(vec3(.335,.270,.195),vec3(.555,.475,.365),clamp(f*.55+h*.45+(id-.5)*.34,0.,1.));br=mix(br,mix(vec3(.050,.050,.052),vec3(.150,.146,.140),clamp(f*.5+h*.5+(id-.5)*.7,0.,1.)),kil);br*=1.-.55*jn;
   if(k<.5&&p.y>mix(3.4,6.1,step(9.,vc.y))){float sl=p.x/.19,si=floor(sl),sf=abs(fract(sl)-.5)*.19,gp=smoothstep(.030+px,.014,.095-sf)*min(1.,.03/(px+.006));float sr=mix(.5,hs(vec2(si,5.)),smoothstep(.10,.03,px)),sg=texture2D(cl,vec2(p.x*1.7+si*.37,p.y*.06+sr*5.)).g;br=mix(vec3(.225,.108,.045),vec3(.44,.245,.115),clamp(sr*.45+sg*.65,0.,1.))*(1.-.80*gp);}
   float gl=0.,arch=0.;vec3 c=br,em=vec3(0.);float lamp=0.;
   if(k<.5){ // arched windows, one every six meters
    float H=vc.y,bx=fract(p.x/6.)*6.-3.,w=1.85,sp=H-w-1.9,sill=1.15;float ay=max(p.y-sp,0.),r=length(vec2(bx,ay));float in_=min(w-r,p.y-sill);
    float ring=smoothstep(-.46-px,-.46+px,w-r)*step(sill,p.y);c=mix(c,vec3(.50,.43,.335)*(.8+.4*h),ring);float st=smoothstep(px+.13,.13,abs(p.y-sill+.12))*smoothstep(w+.35+px,w+.35,abs(bx));c=mix(c,vec3(.56,.52,.45),st);
    gl=smoothstep(-px,px,in_);arch=smoothstep(.34,.0,in_)*gl;float cr=smoothstep(px+.16,.16,abs(p.y-H+.45));c=mix(c,vec3(.56,.52,.45),cr*.9);c*=1.-.45*smoothstep(.9,.0,H-.62-p.y)*step(p.y,H-.6);p.x=bx;}
   else if(k<1.5){}
   else if(k<2.5)gl=1.;
   else if(k<4.5){float rb=.5+.5*cos(p.x*20.);c=mix(vec3(.135,.150,.145),vec3(.20,.13,.085),smoothstep(.5,.72,h*.6+m*.5)*.7)*mix(1.,.72+.4*rb,smoothstep(.08,.02,px));if(k>3.5)c=vec3(.07,.078,.076);}
   else{ // the kiln: iron hoops, and a ring of fire doors round the foot
    c=mix(c,vec3(.24,.105,.045)*(.8+.4*h),smoothstep(21.6-px,21.6+px,p.y));
    float A=6.28318/10.,q=(fract(vu.x/A)-.5)*A*vc.y,w=1.45,ay=max(p.y-2.6,0.),r=length(vec2(q,ay)),i2=w-r;c=mix(c,br*1.35,smoothstep(-.5-px,-.5+px,i2));float o=smoothstep(-px,px,i2);float fl=.86+.14*sin(t*2.3+floor(vu.x/A)*2.)*sin(t*3.7);
    c=mix(c,vec3(.02),o);em+=vec3(1.,.36,.07)*o*(.22+.78*smoothstep(3.6,.2,p.y))*mix(.75,1.5,night)*fl;em+=br*vec3(2.6,.95,.28)*exp(-max(-i2,0.)*.9)*(1.-o)*smoothstep(6.5,2.,p.y)*mix(.12,1.1,night)*fl;}
   c=lit(c,normalize(n+(vec3(f,h,id)-.5)*.16),1.);
   if(gl>0.){ // tall panes of clear glass with bronze bars. Behind them a warm room with plants and lamps
    vec2 G=vec2(.925,1.55),q=p/G+vec2(.5,.26),u=abs(fract(q)-.5)*G;float bar=max(smoothstep(.030+px,.030,G.x*.5-u.x),smoothstep(.030+px,.030,G.y*.5-u.y))*min(1.,.06/px),wi=floor(vu.x/6.),fr=.05+.95*pow(1.-abs(dot(V,n)),5.);
    vec2 pr=vec2(vu.x,p.y)-V.xy/max(abs(V.z),.25)*2.6*vec2(1.,.6);float lf=smoothstep(.42,.62,texture2D(cl,pr*vec2(.10,.085)).g*.6+texture2D(cl,pr*vec2(.31,.26)).a*.4+.20*smoothstep(4.2,.8,pr.y)-.10*smoothstep(3.,8.,pr.y));vec2 lg=vec2(fract(pr.x/3.1)-.5,fract((pr.y+hs(vec2(floor(pr.x/3.1),3.))*2.)/4.)-.5)*vec2(3.1,4.);float lp=smoothstep(.34,.20,length(lg))*step(4.2,pr.y);
    vec3 room=mix(vec3(.62,.36,.16),vec3(.95,.66,.36),smoothstep(6.5,1.,pr.y))*(.55+.35*hs(vec2(wi,9.)));room=mix(room,vec3(.05,.075,.02),lf*.62);room+=vec3(1.4,.95,.5)*lp;room+=vec3(.55,.33,.14)*exp(-dot(lg,lg)*1.6)*step(3.6,pr.y);
    {float cu=smoothstep(1.02,1.38,abs(p.x)+.06*sin(p.y*.9+wi)),fo=.5+.5*sin(p.x*38.+sin(p.y*.8+wi*3.)*1.2);room=mix(room,vec3(.60,.53,.43)*(.50+.42*fo)*(1.05-.03*p.y),cu*.86*step(k,.5));} // linen curtains, drawn back
    // and in the glass the hall itself: bright roof above, palms, the ribs of the arches
    vec3 Rw=reflect(-V,n);float pa_=texture2D(cl,vec2(Rw.x*1.1+wp.x*.012,Rw.y*1.5+.2)).g*.6+texture2D(cl,vec2(Rw.x*3.7+wp.x*.03,Rw.y*4.1)).a*.4,sky_=smoothstep(.02,.22,Rw.y+(pa_-.5)*.55);vec3 mir=mix(vec3(.035,.055,.028)*(amb*1.5+sc*.06),mix(fogC,amb*1.6,.35),sky_)*(1.-.8*night);room+=mir*(.10+.9*fr)*.9;
    vec3 g_=room*mix(.34,.70,night)*(.5+.5*mix(1.,.5,arch))+mix(fogC,amb*1.3,.5)*fr*mix(.95,.4,night)+(amb*.10+sc*.01);c=mix(c,mix(g_,vec3(.060,.050,.040)*(amb+.3+night*.5)*(.75+1.5*smoothstep(.030,.012,min(G.x*.5-u.x,G.y*.5-u.y))*smoothstep(.02,.006,px)),bar*.92),gl);}
   if(k>2.5&&k<3.5&&vc.z>.5&&vc.z<1.5){float sn=smoothstep(1.1,1.5,vu.y+(h-.5)*.4);c=mix(c,vec3(.80,.84,.90)*(sc*.318*max(sun.y,0.)+amb)+night*vec3(.03,.05,.05),sn);}
   c+=em;if(night>0.&&k>4.5)c+=br*vec3(1.30,.70,.32)*night*(1.5*exp(-p.y*.22)+.10);if(night>0.&&k<1.5)c+=br*vec3(1.30,.74,.35)*night*(1.05*exp(-max(p.y-6.2,0.)*.30)*step(6.2,p.y)*(.55+.45*cos(vu.x*1.0472+3.1416))+.95*exp(-p.y*.42)*step(p.y,6.2)+.12)*mix(.62,1.,step(9.,vc.y))*(1.-gl);
   hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide})),.3));
 const brick=[.42,.35,.265],stone=[.50,.43,.34],iron=[.075,.060,.048],cedar=[.30,.165,.075],bulb=[1,.93,.80];
 for(const[x,z,H,ry]of pier){box(x,D+H/2,z,.85,H,.5,brick,ry);box(x,D+H+.1,z,1.05,.22,.66,stone,ry)}
 // ---- the gallery: a cedar balcony along the hall, with a string of lights
 const gy=D+w.gy,gz=w.z+1.7,runs=[[w.x0+1,w.x1-1]];
 for(const[a,b]of runs){const L=b-a,cx=CX+(a+b)/2;box(cx,gy,gz,L,.22,3.2,cedar);box(cx,gy+1.08,gz+1.55,L,.08,.13,cedar);box(cx,gy+.58,gz+1.55,L,.035,.035,iron);const n=Math.round(L/6);for(let i=0;i<=n;i++){const x=CX+a+i*L/n;box(x,D+w.gy/2,gz+1.45,.20,w.gy,.20,iron);box(x,gy+.55,gz+1.55,.09,1.1,.09,iron);box(x,gy-.75,gz+.7,.12,.12,2.1,iron,0,.62);if(i<n)for(let j=1;j<10;j++)box(x+j*L/n/10,gy+.55,gz+1.55,.028,1.05,.028,iron);
   if(i<n){for(let j=0;j<8;j++){const u=(j+.5)/8,sag=.9*4*u*(1-u);box(x+u*L/n,D+w.gy+3.5-sag*.8,gz+1.55,.13,.17,.13,bulb)}box(x,gy+2.0,gz+1.55,.06,3.0,.06,iron)}}
  box(cx,gy-.05,gz+1.62,L,.42,.10,cedar)}}
