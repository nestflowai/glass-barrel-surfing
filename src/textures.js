// Most textures are drawn by the graphics card at start-up. The fine detail of white water and foam comes from photographs (see CREDITS), made to tile.
import * as T from 'three';import lace1 from './pic/lace1.webp';import lace2 from './pic/lace2.webp';import body from './pic/body.webp';import froth from './pic/froth.webp';import burst from './pic/burst.webp';import people from './pic/people.webp';import plants from './pic/plants.webp';import plantsA from './pic/plants-a.webp';import plantsB from './pic/plants-b.webp';import plantsC from './pic/canopy.webp';import plantsD from './pic/ground.webp';import builds from './pic/builds.webp';import buildsA from './pic/builds-a.webp';import buildsB from './pic/builds-b.webp';import rock from './pic/rock.webp';import sand from './pic/sand.webp';import stone from './pic/stone.webp';import green from './pic/green.webp';import greenA from './pic/green-a.webp';import greenB from './pic/green-b.webp';import snapLand from './pic/snap-land.webp';import snapEdge from './pic/snap-edge.webp';import snapRock from './pic/snap-rock.webp';import snapHigh from './pic/snap-high.webp';import snapSea from './pic/snap-sea.webp';import snapTint from './pic/snap-tint.webp';
import {makeChop} from './sea.js';
export async function loadPics(){const L=new T.TextureLoader(),o={};await Promise.all(Object.entries({lace1,lace2,body,froth,burst,people,plants,plantsA,plantsB,plantsC,plantsD,builds,buildsA,buildsB,rock,sand,stone,green,greenA,greenB,snapLand,snapEdge,snapRock,snapHigh,snapSea,snapTint}).map(async([k,v])=>{const t=o[k]=await L.loadAsync(v);t.wrapS=t.wrapT=k==='burst'||k==='people'||k.startsWith('snap')||/^(plants|builds|green)[AB]?$/.test(k)?T.ClampToEdgeWrapping:T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;if(/^(rock|snapLand|snapRock)$/.test(k))t.anisotropy=8;if(k==='sand')t.anisotropy=4;if(k==='snapSea'||k==='snapEdge'){t.generateMipmaps=false;t.minFilter=T.LinearFilter}t.colorSpace=k==='people'||k==='plants'||k==='green'||k==='builds'||k==='rock'||/^snap(Land|Rock|Tint)/.test(k)?T.SRGBColorSpace:T.NoColorSpace;if(k[0]==='p'||k.startsWith('builds'))t.premultiplyAlpha=false}));return o}
const NOISE=`
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 #define G(o) (dot(h2(mod(i+o,w))*2.-1.,fract(p)-o))
 return mix(mix(G(vec2(0,0)),G(vec2(1,0)),f.x),mix(G(vec2(0,1)),G(vec2(1,1)),f.x),f.y);}
float fbm(vec2 p,float w){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p,w);p*=2.;w*=2.;a*=.5;}return s;}
vec2 worley(vec2 p,float w){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),d=o+h2(mod(i+o,w))*.92+.04-f;float l=dot(d,d);if(l<a){b=a;a=l;}else if(l<b)b=l;}return sqrt(vec2(a,b));}
`;
let cam,quad,sc;
export function draw(r,size,frag,opt={}){ // run one fragment shader into a texture
 if(!cam){cam=new T.OrthographicCamera(-1,1,1,-1,0,1);quad=new T.Mesh(new T.PlaneGeometry(2,2));sc=new T.Scene();sc.add(quad)}
 const [w,h]=Array.isArray(size)?size:[size,size];
 const rt=opt.target||new T.WebGLRenderTarget(w,h,{type:opt.half?T.HalfFloatType:T.UnsignedByteType,format:T.RGBAFormat,wrapS:T.RepeatWrapping,wrapT:opt.clampT?T.ClampToEdgeWrapping:T.RepeatWrapping,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,depthBuffer:false,anisotropy:opt.aniso||1});
 quad.material=new T.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;\n'+NOISE+frag,uniforms:opt.uniforms||{},depthTest:false,depthWrite:false});
 const o=r.getRenderTarget(),tm=r.toneMapping;r.toneMapping=T.NoToneMapping;r.setRenderTarget(rt);r.render(sc,cam);r.setRenderTarget(o);r.toneMapping=tm;quad.material.dispose();return rt.texture}
const mix=(a,b,t)=>a+(b-a)*t;
export function makeTextures(r,pic){const pu={pa:{value:pic.lace1},pb:{value:pic.lace2},pc:{value:pic.body},pd:{value:pic.froth}},PU='uniform sampler2D pa,pb,pc,pd;';
 // foam: r = net of bubbles (large), g = net (small), b = soft clumps, a = height for lighting
 const foam=draw(r,1024,PU+`
 float net(vec2 p,float w,float k){vec2 q=worley(p,w);return 1.-smoothstep(0.,k,q.y-q.x);}
 void main(){vec2 w=vec2(fbm(v*6.,6.),fbm(v*6.+19.,6.))*.11,p=v+w+.012*vec2(vn(v*48.,48.),vn(v*48.+7.,48.));
  float big=net(p*9.,9.,.55),mid=net(p*21.+3.,21.,.6),small=net(p*47.+5.,47.,.75),tiny=net(v*110.,110.,.9);
  float c=fbm(v*5.+2.,5.)*1.6+.5,c2=fbm(v*14.+8.,14.)*1.5+.5;
  float R=clamp(big*.62+mid*.42*c2+small*.16+(c-.5)*.5,0.,1.);
  float G=clamp(mid*.45+small*.5+tiny*.18+(c2-.5)*.5,0.,1.);
  R=mix(R,texture2D(pa,v).r,.88);G=mix(G,texture2D(pb,v).r*.92,.90);gl_FragColor=vec4(R,G,clamp(c,0.,1.),clamp(.5*R+.35*G+.15*c2,0.,1.));}`,{aniso:8,uniforms:pu});
 // ripples: many small waves of different length and direction, stored as slopes
 const waves=[];let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let i=0;i<64;i++){const k=Math.pow(rnd(),1.3)*26+2,an=(rnd()-.5)*2.5+(rnd()<.3?1.6:0),x=Math.round(Math.cos(an)*k),y=Math.round(Math.sin(an)*k),m=Math.hypot(x,y)||1;waves.push(`W(vec2(${x}.,${y}.),${(.55/Math.pow(m,1.02)).toFixed(4)},${(rnd()*6.28).toFixed(3)});`)}
 const ripple=draw(r,512,`void main(){vec2 s=vec2(0);float h=0.;vec2 p=v+.012*vec2(vn(v*5.,5.),vn(v*5.+9.,5.));
  #define W(k,a,o) {float q=6.28318*dot(k,p)+o,c=cos(q),e=exp(sin(q)-1.);h+=a*e;s+=k*a*e*c;}
  ${waves.join('\n  ')}
  s+=.3*vec2(vn(v*40.,40.),vn(v*40.+3.,40.));gl_FragColor=vec4(s*.085,h*.35,1.);}`,{aniso:8,half:true});
 const cloud=draw(r,512,`void main(){gl_FragColor=vec4(fbm(v*4.,4.)+.5,fbm(v*9.+3.,9.)+.5,worley(v*7.,7.).x,fbm(v*24.,24.)+.5);}`);
 // splash sprites: four bursts of torn water, drops and mist
 const splash=draw(r,1024,`void main(){vec2 c=floor(v*2.),p=fract(v*2.)*2.-1.;float s=c.x*7.+c.y*13.;
  float an=atan(p.y,p.x),l=length(p);vec2 q=p*3.+s;float n=fbm(q*1.7,512.)*1.4,m=fbm(q*6.+4.,512.);
  float tear=fbm(q*2.4+7.,512.);float body=smoothstep(.46+n*.95,.02,l+m*.55)*smoothstep(-.12,.30,tear+m*.35);vec2 w=worley(p*vec2(17.,15.)+s,512.);float drops=smoothstep(.24,.06,w.x)*step(.55,h1(floor(p*17.+s)))*smoothstep(1.,.30,l+n*.5);
  vec2 w2=worley(p*38.+s*3.,512.);float fine=smoothstep(.36,.05,w2.x)*smoothstep(1.,.15,l+n*.6);
  float a=clamp(body*(.20+1.1*m+.2)+drops*.8+fine*.55,0.,1.)*smoothstep(1.,.82,l);
  gl_FragColor=vec4(clamp(.62+m*1.1+n*.25,0.,1.),body,l,a);}`);
 const mist=draw(r,256,`void main(){vec2 p=v*2.-1.;float l=length(p),n=fbm(p*2.6+3.,512.),m=fbm(p*7.,512.);gl_FragColor=vec4(1.,1.,1.,clamp(smoothstep(1.,.0,l+n*.7)*(.75+m*1.2),0.,1.)*smoothstep(1.,.7,l));}`);
 // puffs of whitewater: rg = which way each lump faces, b = light reaching into the folds, a = shape, frayed to fine spray at the edge
 const puff=draw(r,1024,`float bl(vec2 q){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*(abs(vn(q,512.))*2.2-.45);q=q*2.13+vec2(3.7,9.1);a*=.52;}return s;}
  float hgt(vec2 p,float s){vec2 q=p*1.35+s;q+=.30*vec2(fbm(q*1.3+3.,512.),fbm(q*1.3+9.,512.));return (1.-dot(p,p))*.62+fbm(q*1.15+5.,512.)*.80+bl(q*1.7+20.)*.20;}
  void main(){vec2 c=floor(v*2.),p=(fract(v*2.)*2.-1.)*1.04;float s=c.x*7.3+c.y*13.7;float h=hgt(p,s);vec2 n=vec2(0.);for(int i=0;i<2;i++){float e=i==0?.06:.016;n+=vec2(hgt(p-vec2(e,0.),s)-hgt(p+vec2(e,0.),s),hgt(p-vec2(0.,e),s)-hgt(p+vec2(0.,e),s))/(2.*e)*(i==0?.30:.12);}
  float l=length(p),fr=vn(p*34.+s,512.)*.5+vn(p*71.+s,512.)*.45+vn(p*15.+s,512.)*.35;gl_FragColor=vec4(clamp(n,-1.,1.)*.5+.5,clamp(.42+h*.62,0.,1.),clamp(h*.92+fr*.62*(1.-h*.75),0.,1.)*smoothstep(1.,.66,l));}`,{aniso:4});
 // the body of the whitewater: lumps on lumps with sharp folds between them. rg = slope, b = height, a = fine froth
 const mass=draw(r,1024,PU+`float lump(vec2 p,float w){vec2 q=worley(p,w);return 1.-smoothstep(0.,1.02,q.x)*1.12;}
  float hg(vec2 p){vec2 w=vec2(fbm(p*4.+3.,4.),fbm(p*4.+11.,4.));vec2 q=p+w*.17;float s=lump(q*5.,5.)*.50;q+=w.yx*.03;s+=lump(q*11.+2.3,11.)*.27*(.45+s);s+=lump(q*25.+5.1,25.)*.17*(.35+s);s+=lump(q*56.+1.7,56.)*.10*(.3+s);return clamp(s*1.12+.22*fbm(p*7.,7.)+.06,0.,1.);}
  float hb(vec2 p){return mix(hg(p),texture2D(pc,p).r,.72);}
  void main(){float e=1./900.,h=hb(v),hx=hb(v+vec2(e,0.)),hy=hb(v+vec2(0.,e));vec2 s=vec2(hx-h,hy-h)/e*.030;
   float fr=.5+fbm(v*90.,90.)*1.1;fr=mix(mix(fr,1.-worley(v*150.,150.).x,.55),texture2D(pd,v).r,.75);gl_FragColor=vec4(clamp(s,-1.,1.)*.5+.5,h,clamp(fr,0.,1.));}`,{aniso:8,uniforms:pu});for(const k of ['lace1','lace2','froth','body'])pic[k].dispose();
 // the big shapes of an explosion of whitewater: billows heaped on billows, each round on top and undercut below. rg = slope, b = height
 const heap=draw(r,512,`float dome(vec2 p,float w){vec2 i=floor(p),f=fract(p);float m=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),h=h2(mod(i+o,w)),d=o+h*.8+.1-f;d.y*=d.y>0.?1.35:.85;float R=.62+.42*fract(h.x*7.3+h.y*3.1);m=max(m,sqrt(max(0.,1.-dot(d,d)/(R*R)))*(.55+.45*fract(h.y*9.7)));}return m;}
  float hp(vec2 p){vec2 w=vec2(fbm(p*4.+3.,4.),fbm(p*4.+11.,4.)),q=p+w*.13;float a=dome(q*3.,3.);q+=w.yx*.05;float b=dome(q*7.+vec2(3.),7.),c=dome(q*16.+vec2(5.),16.);return a*.58+b*.27*(.35+a)+c*.12*(.3+b);}
  void main(){float e=1./400.,h=hp(v);gl_FragColor=vec4(clamp(vec2(hp(v+vec2(e,0.))-h,hp(v+vec2(0.,e))-h)/e*.075,-1.,1.)*.5+.5,h,1.);}`,{aniso:4});
 return{heap,foam,ripple,cloud,splash,mist,puff,mass,chop:makeChop(r),burst:pic.burst,plants:pic.plants,plantsA:pic.plantsA,plantsB:pic.plantsB,plantsC:pic.plantsC,plantsD:pic.plantsD,builds:pic.builds,buildsA:pic.buildsA,buildsB:pic.buildsB,rock:pic.rock,sand:pic.sand,stone:pic.stone,green:pic.green,greenA:pic.greenA,greenB:pic.greenB,snap:pic}}
