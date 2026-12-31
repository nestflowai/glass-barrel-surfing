// The surfer page's figure: the game's own surfer, taken out of the water and stood on the ground with the board upright beside them. Drag to turn.
// It is drawn by the same 3D engine as the sea, into a clear picture that lies between the photo and the words. on() borrows the surfer, off() puts everything back.
import * as T from 'three';import {WET} from '../surfer.js';import {LU} from '../caustics.js';import {makeBoard,shape} from '../boards.js';
// standing at ease: weight on the back leg, one hand on the board
export const STAND={stand:1,p:[-.015,.965,.0],py:.10,pp:.02,pr:.03,cy:-.04,cp:-.01,cr:-.03,hf:[.40,1.02,-.10],hb:[-.30,.80,-.06],look:[.10,.02],ff:.12,fb:-.13,tf:-.26,tb:.30,prone:0};
// standing on the board the way they ride: knees soft, both feet easy to see. x runs to the nose
export const RIDE={p:[-.15,.61,.10],py:.70,pp:.46,pr:-.02,cy:.24,cp:.30,cr:-.02,hf:[.34,.52,-.30],hb:[-.62,.88,-.40],look:[1.22,.06],ff:.21,fb:-.47,tf:.62,tb:.26,prone:0,sit:0,kf:0,kb:0};
export function makeStudio(wd){
 const r=wd.r,sf=wd.sf;let exp_=1;
 // the surfer is drawn with soft edges and as light, then turned into a picture with see-through edges: the film look (ACES) and the screen's own brightness curve
 const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}),qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.ShaderMaterial({depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false,uniforms:{a:{value:rt.texture},e:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D a;uniform float e;
  vec3 aces(vec3 c){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*(c*e/.6);c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(B*c,0.,1.);}
  void main(){vec4 c=texture2D(a,v);float k=clamp(c.a,0.,1.);if(k<.002){gl_FragColor=vec4(0.);return;}vec3 q=aces(max(c.rgb,0.)/k);q=mix(1.055*pow(q,vec3(1./2.4))-.055,q*12.92,vec3(lessThan(q,vec3(.0031308))));gl_FragColor=vec4(q*k,k);}`});{const m=new T.Mesh(new T.PlaneGeometry(2,2),qm);m.frustumCulled=false;qs.add(m)}
 const s=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.1,40),turn=new T.Group();s.add(turn);
 // light: a low warm sun from one side, a wide cool sky, a rim from behind
 const es=new T.Scene(),box=(c,k,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,1,0);es.add(m);return m};
 const dome=new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,uniforms:{a:{value:new T.Color(.20,.30,.42)},b:{value:new T.Color(.62,.60,.56)},g:{value:new T.Color(.20,.16,.12)}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;uniform vec3 a,b,g;void main(){float y=normalize(v).y;gl_FragColor=vec4(y>0.?mix(b,a,pow(y,.6)):mix(b*.55,g,min(1.,-y*3.)),1.);}'}));es.add(dome);
 const keyB=box('#ffd9ae',5,-7,5,6,5,5),rimB=box('#bfe0ff',4,6,4,-7,5,7);const pm=new T.PMREMGenerator(r);let env=null;
 const sun=new T.DirectionalLight(0xffe2c0,2.6),rim=new T.DirectionalLight(0xcfe6ff,1.5);sun.position.set(-3.2,4.0,4.2);rim.position.set(3.4,2.8,-4.2);sun.target.position.set(0,.9,0);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-1.9,right:1.9,top:1.9,bottom:-1.9,near:1,far:14});sun.shadow.bias=-.0008;sun.shadow.normalBias=.012;sun.shadow.radius=5;s.add(sun,sun.target,rim,rim.target);
 const light=L=>{if(L){dome.material.uniforms.a.value.set(...L.sky);dome.material.uniforms.b.value.set(...L.low);keyB.material.color.set(L.sun).multiplyScalar(5*L.k);rimB.material.color.set(L.rim).multiplyScalar(4);sun.color.set(L.sun);sun.intensity=2.6*L.k;rim.color.set(L.rim);rim.intensity=L.rk??1.5;exp_=L.exp||1}const t=pm.fromScene(es,.03);s.environment=t.texture;env&&env.dispose();env=t};light();
 // the ground: only a soft shadow
 const blob=new T.Mesh(new T.CircleGeometry(1.5,64),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:.5}},vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float k;void main(){float d=length(v)*2.;gl_FragColor=vec4(.02,.03,.04,k*pow(max(0.,1.-d),1.7));}'}));blob.rotation.x=-Math.PI/2;blob.position.y=.002;s.add(blob);
 const floor=new T.Mesh(new T.PlaneGeometry(6,6),new T.ShadowMaterial({opacity:.42,color:0x05090c}));floor.rotation.x=-Math.PI/2;floor.position.y=.003;floor.receiveShadow=true;s.add(floor);
 const LIFT=.10;
 // the board stands on its tail, deck to the front. Each one is built once
 const stand=new T.Group();turn.add(stand);const mark=new T.Mesh(new T.CircleGeometry(1,48),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float d=length(v),f=fwidth(d);float k=smoothstep(1.,1.-f*2.,d)*(.72+.28*smoothstep(.82-f,.82+f,d));gl_FragColor=vec4(vec3(.86,.14,.01)*k,k);}',blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));mark.rotation.x=-Math.PI/2;mark.scale.set(.125,.185,1);mark.visible=false;mark.renderOrder=3;turn.add(mark);
 const made={};let bk='',way='',marked=false,BK='step',wide_=.48,yaw=0,to=0,t=0,was=null;
 const shadows=()=>sf.root.traverse(m=>{if(!m.isMesh)return;if(!was.sh.has(m))was.sh.set(m,[m.castShadow,m.receiveShadow,m.frustumCulled]);m.castShadow=m.receiveShadow=true;m.frustumCulled=false});
 const api={sf,cam,s,light,turn,sun,rim,stand,get on_(){return!!was},
  // a board straight from the shop: the wax goes on in the game
  // '' beside the board. 'regular' or 'goofy': on the board, the nose toward you, the front foot marked
  stance(m){if(m===way||!was)return;way=m;const R=sf.root;if(m){const s=m==='goofy'?1:-1;R.rotation.set(0,0,0);R.position.set(0,LIFT,0);sf.body.scale.z=s;yaw=to=-Math.PI/2-s*.62}else{R.rotation.set(0,Math.PI,0);R.position.set(0,-shape('step').deck(0),0);sf.body.scale.z=1;yaw=to=.12}api.lay()},
  get way(){return way},
  // the ring under the front foot
  mark(on){marked=on;mark.visible=!!way&&on},
  lay(){const S=shape(BK),g=stand.children[0];mark.visible=!!way&&marked;floor.visible=blob.visible=!way;if(!g)return;const bd=g.children[0];if(way){g.rotation.set(0,0,0);bd.position.set(0,0,0);stand.position.set(0,LIFT,0);stand.rotation.set(0,0,0);mark.position.set(RIDE.ff+.01,LIFT+S.deck(RIDE.ff)+.012,-.02);mark.rotation.set(-Math.PI/2,0,(way==='goofy'?1:-1)*-.45)}
   else{g.rotation.set(0,Math.PI/2,Math.PI/2);bd.position.set(S.L*.5,0,0);stand.position.set(-(.37+S.W*.5),-.012,-.10);stand.rotation.set(-.05,.10,.035);const y=turn.rotation.y;turn.rotation.y=0;turn.updateMatrixWorld(true);stand.position.y-=new T.Box3().setFromObject(stand,true).min.y+.03;turn.rotation.y=y}},
  // where the front foot is on the page, 0 to 1 across the picture
  foot(){const v=mark.getWorldPosition(new T.Vector3()).project(cam);return[(v.x+1)/2,(1-v.y)/2]},
  board(k,c){const id=k+c;if(id===bk)return;bk=id;BK=k;const S=shape(k);wide_=S.W;const g=made[id]||(made[id]=(()=>{const bd=makeBoard(k,c),g=new T.Group();bd.traverse(m=>{if(m.isMesh&&m.geometry.attributes._rail)m.geometry.attributes._rail.array.fill(-1);if(m.isMesh)m.castShadow=m.receiveShadow=true});g.add(bd);return g})());while(stand.children.length)stand.remove(stand.children[0]);stand.add(g);api.lay()},
  on(){if(was)return;const R=sf.root;was={p:R.parent,pos:R.position.clone(),q:R.quaternion.clone(),z:sf.body.scale.z,bv:sf.board.visible,vis:sf.body.visible,bp:sf.body.position.clone(),bq:sf.body.quaternion.clone(),flip:wd.post.fin.uniforms.flip.value>.5,kids:R.children.map(c=>[c,c.visible]),sh:new Map()};
   turn.add(R);R.position.set(0,-shape('step').deck(0),0);R.quaternion.identity();R.rotation.set(0,Math.PI,0);sf.body.scale.z=1;sf.body.visible=true;sf.body.position.set(0,0,0);sf.body.quaternion.identity();if(was.flip)sf.turn(false);shadows()},
  off(){if(!was)return;api.stance('');const R=sf.root,w=was;was=null;w.p.add(R);R.position.copy(w.pos);R.quaternion.copy(w.q);sf.body.scale.z=w.z;sf.body.visible=w.vis;sf.body.position.copy(w.bp);sf.body.quaternion.copy(w.bq);sf.board.visible=w.bv;for(const[c,v]of w.kids)c.visible=v;for(const[m,[a,b,c]]of w.sh){m.castShadow=a;m.receiveShadow=b;m.frustumCulled=c}if(w.flip)sf.turn(true);sf.cur.breath=0},
  // the shaders for this light are made while another page is still open
  async warm(){const had=!!was;api.on();hide();const o=r.getRenderTarget(),tm=r.toneMapping;r.toneMapping=T.NoToneMapping;r.setRenderTarget(rt);const a=r.compileAsync(s,cam);r.setRenderTarget(null);const b=r.compileAsync(qs,qc);r.setRenderTarget(o);r.toneMapping=tm;if(!had)api.off();await Promise.race([Promise.all([a,b]),new Promise(k=>setTimeout(k,8000))])},
  compile(s,cam){const o=r.getRenderTarget(),tm=r.toneMapping;r.toneMapping=T.NoToneMapping;r.setRenderTarget(rt);const a=r.compileAsync(s,cam);r.setRenderTarget(o);r.toneMapping=tm;return a},
  // x y w h: where on the page, from the top left. H: how tall the page is
  frame(dt,V,x,y,w,h,H){if(!was)return;t+=dt;yaw+=(to-yaw)*(1-Math.exp(-9*dt));turn.rotation.y=yaw;const b=Math.sin(t*1.5),P=way?RIDE:STAND;sf.cur.breath=b;const Q={...P,p:[P.p[0]+Math.sin(t*.5)*.006,P.p[1]+b*.0015,P.p[2]],cp:P.cp+b*.008,look:[P.look[0]+Math.sin(t*.37)*.10,P.look[1]+Math.sin(t*.51)*.03]};sf.apply(Q,.12,t);shadows();sf.root.updateMatrixWorld(true);sf.shadeSelf();hide();
   cam.fov=V.fov;cam.aspect=w/h;cam.position.set(V.x||0,V.y,V.d);cam.lookAt(V.tx||0,V.ty,0);cam.updateProjectionMatrix();api.draw(s,cam,x,y,w,h,H,exp_)},
  // any scene into its place on the page, with see-through edges
  draw(s,cam,x,y,w,h,H,e=1){const pr=r.getPixelRatio(),W=Math.max(4,Math.round(w*pr)),G=Math.max(4,Math.round(h*pr));if(rt.width!==W||rt.height!==G)rt.setSize(W,G);
   const cc=r.getClearColor(new T.Color()),ca=r.getClearAlpha(),ac=r.autoClear,tm=r.toneMapping,o=r.getRenderTarget(),wet=WET.value,uw=LU.uwK.value,bn=LU.bnc.value.clone(),vp=r.getViewport(new T.Vector4()),st=r.getScissorTest();
   WET.value=.04;LU.uwK.value=0;LU.bnc.value.setRGB(0,0,0);r.toneMapping=T.NoToneMapping;r.autoClear=true;r.setClearColor(0,0);r.setScissorTest(false);r.setRenderTarget(rt);r.render(s,cam);
   r.setRenderTarget(null);r.clear();r.autoClear=false;r.setViewport(x,H-y-h,w,h);qm.uniforms.e.value=e;r.render(qs,qc);
   r.setViewport(vp);r.setScissorTest(st);r.setRenderTarget(o);r.setClearColor(cc,ca);r.autoClear=ac;r.toneMapping=tm;WET.value=wet;LU.uwK.value=uw;LU.bnc.value.copy(bn)},
  // the middle of the surfer and the board from where the camera stands, however they are turned
  middle(){if(way)return 0;const w=wide_*.5,c=Math.cos(yaw),n=Math.sin(yaw),b=-(.37+w)*c-.10*n,B=w*Math.abs(c)+.06,A=.40*Math.abs(c)+.20*Math.abs(n);return(Math.min(b-B,-A)+Math.max(b+B,A))/2},
 by(d){to+=d},snapYaw(v){yaw=to=v}};
 // the board under the feet and the leash belong to the water
 const hide=()=>{sf.board.visible=false;for(const c of sf.root.children)if(c.isMesh)c.visible=false;sf.root.traverse(m=>{if(m.name==='leash')m.visible=false})};
 return api}
