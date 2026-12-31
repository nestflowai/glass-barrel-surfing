import {FEEL} from './sim.js';
// The surfer, the board, the tricks and a sea made from noise. The recorded sea and shore come on top, from shore.js.
import {Shore} from './shore.js';
// A sound is never worth a stopped game: a number that is not a number is left out, and anything that goes wrong in here stays in here (safe, below)
const num=(...v)=>v.every(Number.isFinite);
const ss_=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const safe=(o,names)=>{for(const n of names){const f=o[n].bind(o);o[n]=(...a)=>{try{return f(...a)}catch(e){if(!o.err){o.err=String(e&&e.message||e);console.warn('sound:',o.err)}}}}};
export class Sound{constructor(){this.on=true;this.vol=1;this.land=new Shore(this);safe(this,['start','wake','watch','frame','ev'])}
 start(ctx){if(this.c){if(!ctx)this.wake();return}try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){}
  // (that line is for an iPhone with its ring switch on silent: a game is meant to be heard, like a video)
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.c=ctx||new C();c.onstatechange=()=>this.onstate&&this.onstate();const n=(s,brown)=>{const b=c.createBuffer(2,c.sampleRate*s,c.sampleRate);for(let h=0;h<2;h++){const d=b.getChannelData(h);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;if(brown){l=(l+.02*w)/1.02;d[i]=l*3.4}else d[i]=w}const f=Math.floor(c.sampleRate*.25);for(let i=0;i<f;i++){const k=i/f;d[d.length-f+i]=d[d.length-f+i]*(1-k)+d[i]*k}}return b};
  this.white=n(5,false);this.brown=n(7,true);this.out=c.createGain();this.out.gain.value=.8*this.vol;const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;this.lid=c.createBiquadFilter();this.lid.type='lowpass';this.lid.frequency.value=20000;this.out.connect(this.lid);this.lid.connect(cp);this.tap=cp;
  // with both volumes all the way up a crash could go past what a speaker can play. The very top is rounded off instead of cut, everything below 80% is left alone
  const hf=c.createGain(),cap=c.createWaveShaper(),cv=new Float32Array(4097);hf.gain.value=.5;for(let i=0;i<4097;i++){const x=(i/2048-1)*2,a=Math.abs(x);cv[i]=Math.sign(x)*(a<.8?a:.8+.19*Math.tanh((a-.8)/.19))}cap.curve=cv;cp.connect(hf);hf.connect(cap);cap.connect(c.destination);
  const loop=(b,type,f,q,g=0,off=0)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const a=c.createGain();a.gain.value=g;s.connect(fl);fl.connect(a);a.connect(this.out);s.start(0,off);return{f:fl.frequency,g:a.gain,q:fl.Q}};
  this.roar=loop(this.brown,'lowpass',420,.4,.0);this.crash=loop(this.white,'lowpass',900,.3,0,1);this.hiss=loop(this.white,'bandpass',4200,.5,0,2);this.tube=loop(this.brown,'bandpass',190,1.6,0,3);this.wind=loop(this.white,'bandpass',700,.9,0,.5);this.shore=loop(this.brown,'bandpass',620,.5,0,1.5)}
 // Browsers keep a page silent until it is clicked, tapped or a key is pressed, and a controller does not count. So every one of those tries again until the sound is really running
 wake(){const c=this.c;if(!c||!c.resume||c.state==='closed')return;const go=()=>Promise.resolve(c.resume()).catch(()=>{});if(c.state!=='running')go();else if(this.stuck&&c.suspend){this.stuck=0;c.suspend().then(go,go)}}
 // on, but the clock stands still: the speaker or headset it was playing to is gone. The next click starts it again
 watch(dt){const c=this.c;if(!c||c.state!=='running'||c.currentTime!==this.was){this.was=c?c.currentTime:0;this.still=0;return}if((this.still=(this.still||0)+dt)>2)this.stuck=1}
 quiet(){return !!this.c&&(this.c.state!=='running'||!!this.stuck)}
 // how loud the player wants the waves and effects: 1 is how it was mixed
 volume(v){if(!num(v))return;this.vol=v;if(this.out)this.set(this.out.gain,.8*v,.04)}
 set(p,v,k=.12){if(this.c&&num(v,k))p.setTargetAtTime(v,this.c.currentTime,k)}
 frame(r,zc,on=1,e){if(!this.c)return;if(this.c.state==='closed'){this.c=null;return}const uw=r.state==='out'&&(r.o.dv>.42||r.o.pass==='hit'&&r.o.pt<.85);this.set(this.lid.frequency,uw?320:20000,.05);if(e){e.zc=zc;this.land.frame(r,this.on?on:0,e)}const real=e&&this.land.buf,m=(this.on?on:0),w=m*(real?(r.state==='ride'?.45:.12):1),a=r.a||0,tb=e&&e.home?0:r.inTube,near=e&&e.home?0:cl(1-Math.abs(a-1.8)/6),t=this.c.currentTime,sw=.8+.2*Math.sin(t*2.1)+.12*Math.sin(t*5.3);
  this.set(this.roar.g,w*(.34+.42*near)*sw);this.set(this.roar.f,320+520*near-160*tb);this.set(this.crash.g,w*(.035+.11*near*near+.10*r.danger)*sw);this.set(this.crash.f,700+1700*near-700*tb);
  const still=e&&e.home,wet=still||r.air||r.state==='wipe'?0:1;this.set(this.hiss.g,m*wet*cl((r.v-3)/11)*(.05+.13*cl(Math.abs(r.psiV)/3)),.05);this.set(this.hiss.f,2600+r.v*230+Math.abs(r.psiV)*500);
  this.set(this.tube.g,m*tb*(.9+.7*r.danger));this.set(this.tube.f,150+60*Math.sin(t*1.7)+80*r.danger);if(FEEL.rush){const s=still?0:ss_(3.5,13,r.v/Math.sqrt(r.k||1)),q=r.air?.12:.010+.034*s*s*(1-.45*ss_(1.2,3.2,Math.abs(r.psiV||0)));this.set(this.wind.g,m*q,.08);this.set(this.wind.f,r.air?900:430+620*s,.10)} /* the wind in your ears: louder and higher with speed, quiet for a moment in the turn */ else{this.set(this.wind.g,m*(r.air?.12:.012+r.v*.0013),.08);this.set(this.wind.f,r.air?900:620)}this.set(this.shore.g,(real?0:m)*cl((zc+170)/130)*.22*(.6+.4*Math.sin(t*.9)))}
 hit(type,f0,f1,d,g,buf='white',q=.7){if(!this.c||!this.on||!num(f0,f1,d,g,q)||g<=0||f0<=0||f1<=0||d<=0)return;const c=this.c,t=c.currentTime,s=c.createBufferSource();s.buffer=this[buf];s.loop=true;const f=c.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);const a=c.createGain();a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(g,t+.02);a.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(a);a.connect(this.out);s.start(t,Math.random()*3);s.stop(t+d+.05)}
 tone(f,d,g,at=0,type='sine'){if(!this.c||!this.on||!num(f,d,g,at)||g<=0||d<=0)return;const c=this.c,t=c.currentTime+at,o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.value=f;a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(g,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(this.out);o.start(t);o.stop(t+d+.05)}
 // a struck note, like a small steel drum: soft body, bright tap, and an echo off the water
 pluck(f,g=.08,at=0,d=.55){this.tone(f,d,g,at);this.tone(f*2.01,d*.5,g*.42,at);this.tone(f*4.03,.09,g*.30,at);this.tone(f,d*.8,g*.22,at+.19);this.tone(f*2.01,d*.4,g*.09,at+.38)}
 // every trick has its own sound, all in one key, and each trick linked to the last one starts a step higher
 trick(d){const S=[0,2,4,7,9,12,14,16,19,21,24],N=(i,at,g=.075,l)=>this.pluck(293.66*Math.pow(2,S[Math.min(S.length-1,Math.max(0,i))]/12),g,at,l),c=Math.min(6,Math.max(0,(d.combo||1)-1)),n=d.n;
  if(/air/i.test(n)){const m=/\d/.test(n)?6:/big|huge/i.test(n)?5:4;for(let i=0;i<m;i++)N(c+i,i*.065,.085,.7);this.hit('highpass',5200,8200,.7,.10)}
  else if(/arrel|Cover/.test(n)){[0,2,4,6].forEach((i,j)=>N(c+i,j*.045,.085,1.3));this.hit('bandpass',700,3800,.9,.22);this.tone(73.4,1.1,.20)}
  else if(/lip|Top|Re-entry|Fins/.test(n)){this.hit('bandpass',5200,1900,.30,.42,'white',1.1);N(c+2,.02);N(c+4,.09)}
  else if(/Cutback/.test(n)){this.hit('bandpass',1500,4600,.55,.34,'white',.9);N(c,.03);N(c+2,.12);N(c+3,.21)}
  else if(/Carve/.test(n)){this.hit('bandpass',1200,3300,.42,.28,'white',.9);N(c,.03);N(c+2,.12)}
  else if(/Bottom/.test(n)){this.hit('lowpass',900,240,.38,.34,'brown');N(c,.02,.05)}
  else if(/takeoff|drop/i.test(n)){N(0,0,.05);N(2,.08,.05)}
  else N(c,0,.05)}
 ev(k,d){if(k==='bump'){this.hit('lowpass',420,110,.16,.35+.35*d,'brown');this.hit('bandpass',1500,700,.10,.05+.08*d);return}if(k==='wipe'){this.hit('lowpass',2400,120,1.7,.95);this.hit('lowpass',200,60,1.5,1.2,'brown')}
  if(k==='pump')this.hit('bandpass',900,2600,.28,.16+.10*d);if(k==='down')this.hit('lowpass',1500,260,.45,.5);if(k==='under')this.hit('lowpass',260,70,1.5,1.3,'brown');if(k==='washed'){this.hit('lowpass',2200,140,1.6,.9);this.hit('lowpass',220,60,1.4,1.2,'brown')}if(k==='stroke')this.hit('bandpass',1100,500,.22,.07);if(k==='land'){this.hit('lowpass',3200,300,.5,.55);this.hit('lowpass',160,60,.3,1,'brown')}if(k==='launch')this.hit('bandpass',1400,4200,.5,.35);if(k==='lip')this.hit('bandpass',2600,900,.55,.5);
  if(k==='grab'){this.hit('lowpass',900,300,.09,.35,'brown');this.pluck(440,.05,0,.3)}
  if(k==='smack'){const q=.6+.4*d.q;this.hit('highpass',2600,1400,.07,.75*q,'white',.8);this.hit('lowpass',420,90,.24,.95*q,'brown');this.hit('bandpass',3400,1500,.85,.52*q,'white',.6);this.hit('highpass',5200,7600,1.25,.13*q)}
  if(k==='spit')this.hit('bandpass',500,2600,.9,.6);if(k==='move')this.trick(d);if(k==='tick')this.pluck(293.66*Math.pow(2,[0,2,4,7,9,12,14,16,19,21,24][Math.max(0,Math.min(10,Math.round(d/.36)-1))]/12),.045,0,.3);if(k==='mile')[587,740,880,1175].forEach((f,i)=>this.pluck(f,.07,i*.07,.8));if(k==='open'){this.pluck(440,.07);this.pluck(587,.07,.12);this.pluck(880,.06,.24,.9)}if(k==='breaks')this.hit('lowpass',160,480,1.1,.7,'brown')
  if(k==='ui')this.tone(880,.07,.05,0,'triangle');if(k==='ok'){this.tone(660,.09,.06,0,'triangle');this.tone(990,.14,.06,.06,'triangle')}
  if(k==='win')[523,659,784,1047].forEach((f,i)=>this.tone(f,.5,.07,i*.11,'triangle'));if(k==='count')this.tone(1200,.03,.03,0,'square');if(k==='horn'){this.tone(311,.9,.10,0,'sawtooth');this.tone(233,.9,.08,0,'sawtooth')}}
}
