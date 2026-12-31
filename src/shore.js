// The sea and the shore, from real recordings (who made them: CREDITS.md). One small file with all of them in a row, S says where each one starts and ends.
// It sounds complete without music: every wave has its own voice, louder as it comes, with a crash when it breaks, and near the sand you hear what lives there.
// If the recordings can not be read, audio.js still makes a sea out of noise.
import {safe} from './audio.js';import {RAW} from './pack91.js';import file from './sounds/shore-sounds.opus';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.floor(Math.random()*a.length)];
const S={bed:[0.35,12.35], roar:[12.77,20.77], c1:[21.04,26.44], c2:[26.56,32.16], c3:[32.28,36.18], c4:[36.3,40.9], c5:[41.02,45.42],
 g1:[45.54,46.34], g2:[46.46,47.29], g3:[47.41,48.24], g4:[48.36,51.26], g5:[51.38,52.16], g6:[52.28,52.96], g7:[53.08,53.91],
 g8:[54.03,54.85], k1:[54.97,56.62], k2:[56.74,57.29], k3:[57.41,58.8601], k4:[58.9801,59.3301], k5:[59.4501,61.0001], k6:[61.1201,62.4701],
 r1:[62.5901,64.9901], m1:[65.1101,66.7101], m2:[66.8301,69.5801], rig:[69.8501,77.7501], horn:[78.0201,80.4701], kids:[80.7401,89.7401], bugs:[90.1601,95.1601]};
const HIT=['c1','c2','c3','c4','c5'],GULL=['g1','g2','g3','g4','g5','g6','g7','g8'],ISLE=['k1','k2','k3','k4','k5','k6'];
// what you hear on the land at each beach. birds: which calls. often: seconds between them. people, palms, masts (boats in the harbor), horn, bugs at night: how loud, 0 to 1
const LAND={silverdragon:{birds:['m1'],often:40,people:1},riyue:{birds:ISLE,often:10,palms:.4,people:.3,bugs:1},sebastian:{birds:GULL,often:7,people:.5},lobos:{birds:GULL,often:9,people:.3},chicama:{birds:GULL,often:14,people:.2},uluwatu:{birds:ISLE,often:9,palms:.2,bugs:.5},kumari:{birds:ISLE,often:7,palms:.3,bugs:1},cloud9:{birds:ISLE,often:9,palms:.8,bugs:1},cloudbreak:{birds:GULL,often:26},tsurigasaki:{birds:GULL,often:18},nazare:{birds:GULL,often:20},noronha:{birds:GULL,often:11,people:.4,bugs:1},skeletonbay:{birds:GULL,often:14},gland:{birds:ISLE,often:7,palms:.6,bugs:1},pipeline:{birds:ISLE,often:9,people:.8,palms:1,bugs:1},teahupoo:{birds:ISLE,often:8,palms:.8,bugs:1},bells:{birds:['m1','m2','g1','g2','g5'],often:12,people:.3,bugs:1},trespalmas:{birds:GULL,often:12,people:.4,palms:1,bugs:1},macaronis:{birds:[...ISLE,'r1'],often:9,palms:1,bugs:1},snapper:{birds:['m1','m2','g1','g2','g5'],often:10,people:1},trestles:{birds:GULL,often:11,people:.7},jbay:{birds:GULL,often:11,people:.4},
 devereux:{birds:GULL,often:9,masts:1,horn:1},devsand:{birds:GULL,often:9,people:.8,masts:.45,horn:.8}},ELSE={birds:GULL,often:12};
export class Shore{constructor(snd){this.snd=snd;this.w=new Map();this.at='';this.t0=0;this.cN=1.5;this.bN=4;this.hN=20;safe(this,['load','frame'])}
 load(){if(this.c===this.snd.c)return;const c=this.c=this.snd.c;this.buf=null;this.w.clear();let d;const s=file;if(RAW.has(s))d=Promise.resolve(RAW.get(s).slice().buffer);else d=fetch(s).then(r=>r.arrayBuffer());return this.ready=d.then(a=>c.decodeAudioData(a)).then(b=>{if(c===this.c){this.make(c);this.buf=b;this.loops()}},()=>{})}
 make(c){this.bus=c.createGain();this.bus.gain.value=0;this.bus.connect(this.snd.out);
  // the echo of a big hall, made from noise that dies away. Only The Glass House uses it
  const n=Math.floor(c.sampleRate*2.6),b=c.createBuffer(2,n,c.sampleRate);for(let h=0;h<2;h++){const d=b.getChannelData(h);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=(Math.random()*2-1-l)*mix(.55,.12,t);d[i]=l*Math.exp(-5.2*t)*(i<900?i/900:1)}}
  this.hall=c.createConvolver();this.hall.buffer=b;this.send=c.createGain();this.send.gain.value=0;this.bus.connect(this.send);this.send.connect(this.hall);this.hall.connect(this.snd.out)}
 // one endless sound: a stretch of the recording, a filter, a place between left and right
 loop(k,pan=0,rate=1,type='lowpass',f=12000){const c=this.c,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner(),[a,b]=S[k];s.buffer=this.buf;s.loop=true;s.loopStart=a;s.loopEnd=b;s.playbackRate.value=rate;fl.type=type;fl.frequency.value=f;fl.Q.value=.5;g.gain.value=0;p.pan.value=pan;s.connect(fl);fl.connect(g);g.connect(p);p.connect(this.bus);s.start(c.currentTime,rnd(a,b));return{s,f:fl.frequency,g:g.gain,p:p.pan,end:t=>{g.gain.setTargetAtTime(0,t,.5);s.stop(t+3)}}}
 loops(){this.L={l:this.loop('bed',-.75),r:this.loop('bed',.75,.94),own:this.loop('roar',-.35,.9),own2:this.loop('roar',.35,1.04),people:this.loop('kids',-.4),people2:this.loop('kids',.5,.93),masts:this.loop('rig',.45,1),bugs:this.loop('bugs',-.5),bugs2:this.loop('bugs',.55,.96)};
  const c=this.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.snd.white;s.loop=true;f.type='bandpass';f.frequency.value=3400;f.Q.value=.6;g.gain.value=0;s.connect(f);f.connect(g);g.connect(this.bus);s.start();this.L.palms={g:g.gain,f:f.frequency}}
 // one sound, once
 one(k,g,{pan=0,rate=1,f=14000,hp=0,at=0}={}){if(g<.002)return;const c=this.c,t=c.currentTime+at,[a,b]=S[k],s=c.createBufferSource(),fl=c.createBiquadFilter(),v=c.createGain(),p=c.createStereoPanner();s.buffer=this.buf;s.playbackRate.value=rate;fl.type=hp?'bandpass':'lowpass';fl.frequency.value=hp||f;fl.Q.value=hp?.35:.3;v.gain.value=g;p.pan.value=pan;s.connect(fl);fl.connect(v);v.connect(p);p.connect(this.bus);s.start(t,a,b-a)}
 // r: the surfer. e: where and when, and if you are on the home screen
 frame(r,on,e){this.load();if(!this.buf)return;const c=this.c,t=c.currentTime,dt=cl(t-this.t0,0,.25),L=this.L,set=(p,v,k=.25)=>this.snd.set(p,v,k);this.t0=t;
  const home=e.home,z=r.state==='out'?r.o.z:r.pos.z,near=home?.8:cl((z+175)/130),land=e.pool?0:mix(.5,1,near),day=e.hour!=='night',calm=e.storm?0:e.rain?.3:1,H=r.swell?r.swell.h[0]:2,big=cl(Math.sqrt(H/2.2),.6,1.5),riding=!home&&(r.state==='ride'||r.state==='wipe'||r.state==='done');
  set(this.bus.gain,on*(e.solo&&!riding?1.3:1),.15);set(this.send.gain,e.pool?.55:0,.4);
  // the sea far and wide, breathing slowly, never the same twice
  const br=1+.28*Math.sin(t*.61+1)+.18*Math.sin(t*.37)+.10*Math.sin(t*1.13),sea=(e.pool?.16:home?.62:.42+.12*near)*big;set(L.l.g,sea*br);set(L.r.g,sea*(2-br)*.95);set(L.l.f,home?7000:5200);set(L.r.f,home?7000:5200);
  // the wave you are on, or paddling for: it comes up behind you
  const a=r.a||0,by=riding?cl(1-Math.abs(a-1.8)/6):0,tb=r.inTube||0,go=!home&&r.state==='paddle',dz=Math.abs((e.zc??z)-z),up=go?1/(1+dz*dz/900):0,own=riding?(.55+1.0*by)*big*(1-.25*tb):up*(.45+.7*cl(1-Math.abs(a-1.2)/4))*big,ow=riding?mix(1700+5200*by,620,tb):700+1800*up;set(L.own.g,own,.15);set(L.own2.g,own*.9,.15);set(L.own.f,ow,.12);set(L.own2.f,ow*1.1,.12);
  // every other wave you can see: a low hum while it is green, a roar once it breaks, and one crash the moment it does
  const W=home||!r.train?[]:[...r.train.w.values()].filter(w=>r.state==='out'||w.i!==r.train.i);for(const [i,v] of this.w)if(!W.some(w=>w.i===i)){v.end(t);this.w.delete(i)}
  for(const w of W){let v=this.w.get(w.i);if(!v){if(this.w.size>4)continue;v=this.loop('roar',rnd(-.4,.4),rnd(.86,1.06),'lowpass',500);v.a=w.a;this.w.set(w.i,v)}
   const d=Math.abs(w.z-z),h=cl(Math.sqrt(Math.max(.05,w.H)/2.2),.15,1.5),k=1/(1+(d/20)*(d/20)*.6+d/38),bk=ss(-.35,.9,w.a),loud=h*k*(.16*ss(-3,0,w.a)+1.55*bk*mix(1,.62,ss(3,11,w.a)));set(v.g,loud,.3);set(v.f,mix(420,mix(1500,8200,k),bk),.3);
   if(v.a<-.12&&w.a>=-.12&&!riding){const x=v.p.value;this.one(any(HIT),1.05*h*Math.pow(k,.75),{pan:x*.7,rate:rnd(.86,1.02)/Math.pow(cl(h,.6,1.4),.35),f:mix(2200,13000,k)})}v.a=w.a}
  // the small waves on the sand: a thump, then the water running up and back
  if((this.cN-=dt)<0){this.cN=home?rnd(6.5,10.5):rnd(7,11);const g=(e.pool?.10:home?.62*big:.34*near*near),p=rnd(-.6,.6);if(!(e.pool&&near<.2)){this.one(any(HIT),g,{pan:p,rate:rnd(.88,1.08),f:home?9000:mix(1500,7000,near)});this.one(any(HIT),g*.55,{pan:-p,rate:rnd(1.12,1.3),hp:2600,at:rnd(1.8,2.6)})}}
  // the land
  const P=LAND[e.at]||ELSE,gust=cl(.55+.35*Math.sin(t*.43)+.25*Math.sin(t*.97+2)+.15*Math.sin(t*2.3)),pe=(P.people||0)*(day&&e.hour!=='dusk'?1:.25)*calm*land*near*(e.pool?0:1)*(e.hour==='night'?0:1);
  set(L.people.g,pe*.30*(.6+.4*Math.sin(t*.21)),1);set(L.people2.g,pe*.26*(.6-.4*Math.sin(t*.21)),1);set(L.palms.g,(P.palms||0)*land*near*(.010+.030*gust)*(e.storm?1.8:1),.5);set(L.palms.f,2900+1300*gust,.5);
  set(L.masts.g,e.pool?0:(P.masts||0)*land*mix(.35,1,near)*(.10+.14*gust),.6);const bg=!day&&!e.pool?(P.bugs||0)*calm*mix(.25,1,near)*.30:0;set(L.bugs.g,bg,1);set(L.bugs2.g,bg*.8,1);
  if((this.bN-=dt)<0){this.bN=P.often*rnd(.5,1.7)*(e.storm?3:1);if(day&&!e.pool&&!(e.storm&&Math.random()<.5)){const k=any(P.birds),g=(k==='r1'?.10:.20)*land*rnd(.45,1),p=rnd(-.85,.85),n=k==='g4'||k[0]==='m'||k==='r1'?1:1+Math.floor(Math.random()*3),q=rnd(.93,1.05);let at=0;for(let i=0;i<n;i++){this.one(i?any(P.birds.filter(b=>b[0]===k[0])):k,g*rnd(.7,1),{pan:cl(p+i*rnd(-.12,.12),-1,1),rate:q*rnd(.98,1.02),f:mix(5200,12000,near*rnd(.5,1)),at});at+=rnd(.9,2.2)}}}
  if((this.hN-=dt)<0){this.hN=rnd(38,70);if(P.horn&&!e.pool&&(e.gray||!day))this.one('horn',.10*P.horn*land,{pan:rnd(.2,.7),f:700})}}
}
