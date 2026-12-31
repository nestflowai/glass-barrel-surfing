// One board on its own, big, turning in good light. Drag it, or push the right stick, to see any side.
// It is drawn by the engine the sea uses, into a clear picture that lies between the photo and the words.
import * as T from 'three';import {makeBoard,shape} from './boards.js';
const TAU=6.28319,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
export function makeBoardView(r,o={}){
 const s=new T.Scene(),cam=new T.PerspectiveCamera(20,1,.1,40),tilt=new T.Group(),spin=new T.Group();s.add(tilt);tilt.add(spin);
 // a photo studio: a big soft light above, two long tubes that draw one clean line down each rail, a warm one behind, dark all around so the gloss has something to show
 const es=new T.Scene(),lamp=(c,k,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m);return m};
 es.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){float y=normalize(v).y;gl_FragColor=vec4(mix(vec3(.16,.17,.19),vec3(.34,.38,.44),smoothstep(-.5,.9,y)),1.);}'})));
 lamp('#fff4e4',7,-6.2,1.5,5.2,1.2,11);lamp('#dfeeff',5.5,7.2,.5,3.4,.9,12);lamp('#ffffff',2.4,1,9,5,9,4);lamp('#ffd9ae',5,5,2,-7,1.7,10);lamp('#bcd8ff',5,-6.5,1,-5,1.6,10);
 const pm=new T.PMREMGenerator(r),had=r.getRenderTarget(),tm0=r.toneMapping;r.toneMapping=T.NoToneMapping;s.environment=pm.fromScene(es,.012).texture;pm.dispose();r.setRenderTarget(had);r.toneMapping=tm0;s.environmentIntensity=.95;
 const key=new T.DirectionalLight(0xfff0dc,1.9),fill=new T.HemisphereLight(0xffffff,0xc8d4e4,.42),back=new T.DirectionalLight(0xcfe2ff,.9);key.position.set(-2.6,3.6,4.6);back.position.set(3.4,1.6,-3.6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-1.6,right:1.6,top:1.6,bottom:-1.6,near:1,far:12});key.shadow.bias=-.0006;key.shadow.normalBias=.005;key.shadow.radius=4;s.add(key,back,fill);
 const made=new Map();let cur=null,id='',next=null,k_='step',yaw=.45,to=.45,vy=0,pit=0,pto=0,idle=9,t=0,edge=0;
 const REST=o.rest??.42,LEAN=o.lean??-.30,PIT=o.pitch??-.16;
 const get=(k,c)=>{const n=k+'|'+c;let g=made.get(n);if(g){made.delete(n);made.set(n,g);return g}const b=makeBoard(k,c,o.fine||1),S=shape(k);b.children[0].geometry.attributes._rail.array.fill(-1);/* fresh from the shop: no wax yet */b.traverse(m=>{m.frustumCulled=false});b.position.set(-.04*S.L,-S.rock(.5),0);const up=new T.Group();up.add(b);up.rotation.set(0,Math.PI/2,Math.PI/2);up.userData={b,k,L:S.L,W:S.W};made.set(n,up);
  // only the last few stay in memory
  if(made.size>6){const[a,q]=made.entries().next().value;if(q!==cur){made.delete(a);q.userData.b.userData.free()}}return up};
 const put=g=>{if(cur)spin.remove(cur);cur=g;k_=g.userData.k;spin.add(g)};
 const api={s,cam,get id(){return id},
  // a new board comes around on the turn: the old one spins until it stands on edge, and the new one comes out of the turn
  board(k,c,now){const n=k+'|'+c;if(n===id)return;id=n;const g=get(k,c);if(!cur||now){put(g);return}next=g;const base=Math.round((to-REST)/TAU)*TAU+REST;to=base+TAU;edge=yaw;idle=0},
  by(dx,dy=0){to+=dx;pto=pto+dy;vy=dx;idle=0},
  flip(){to=(Math.round((to-REST)/Math.PI)+1)*Math.PI+REST;pto=0;idle=-3},
  rest(){to=yaw=REST;pit=pto=0;idle=9},
  // how wide it is next to its height, leaning
  wide(){const L=shape('long').L*.10+shape(k_).L*.90;return(L*Math.sin(Math.abs(LEAN))+shape(k_).W*1.02)/(L*Math.cos(LEAN)+.14)},
  get L(){return shape(k_).L},
  pose(dt){t+=dt;idle+=dt;if(idle>2.2)to+=dt*.42*Math.min(1,(idle-2.2)/1.2);if(idle>5)pto-=(pto-Math.round(pto/TAU)*TAU)*(1-Math.exp(-1.2*dt));const y0=yaw;yaw+=(to-yaw)*(1-Math.exp(-(next||idle<1&&Math.abs(to-yaw)>2?6.5:10)*dt));pit+=(pto-pit)*(1-Math.exp(-10*dt));if(next&&Math.floor((y0-Math.PI/2)/Math.PI)!==Math.floor((yaw-Math.PI/2)/Math.PI)){put(next);next=null}
   spin.rotation.y=yaw;tilt.rotation.set(PIT+pit,0,LEAN,'XZY');tilt.position.y=Math.sin(t*.9)*.006},
  // aspect of the space it has; fits every length, the longboard too
  look(a,fit=1){const L=shape('long').L*.10+shape(k_).L*.90,h=(L*Math.cos(LEAN)+.14)/fit,w=(L*Math.sin(Math.abs(LEAN))+shape(k_).W*1.02)/fit,f=Math.tan(cam.fov*Math.PI/360),d=Math.max(h/2/f,w/2/f/a);cam.aspect=a;cam.position.set(0,0,d+.2);cam.lookAt(0,0,0);cam.updateProjectionMatrix()},
  free(){for(const g of made.values())g.userData.b.userData.free();made.clear();cur=null;id=''}};
 return api}
