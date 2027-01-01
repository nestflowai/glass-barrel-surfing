// The buttons on the glass, for phones and tablets. The left thumb steers anywhere on the picture, the right thumb has up to four buttons.
// They sit in the same places all the time and change with the moment, the way the buttons of a controller do: the big one stands you up, dives, jumps and, once you fly, grabs.
export const PHONE=(()=>{try{return /iPhone|iPod|Android.*Mobile/i.test(navigator.userAgent)||matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches}catch(_){return false}})();
// what each place does right now: [control, words, is this the moment for it]
export function roles(r,land,edge){const o=r.o;if(land)return land.do!=='walk'?[]:[['jump',land.gate==='lie'||land.fl>.5?'Hop on':'Dive in',!!land.gate],['pump','Jog'],['spinR','Look right'],['spinL','Look left']];
 if(r.state==='out')return o.ph==='over'?[['jump','Duck dive']]:[['jump',edge?(edge.kind==='wall'?'Climb out':'Walk out'):r.rounds?'Stand up':'Duck dive',edge||r.rounds||o.ph==='go'&&o.kind===1&&!o.pass&&!o.top_&&o.near<1.6],['pump','Paddle'],['behind','Look back'],['snap',r.place_&&r.place_.pool?'New wave':'Skip']];
 if(r.state==='paddle')return[['jump','Stand up',r.f>.40],['pump','Paddle',r.f<.3],['behind','Look back']];
 if(r.state!=='ride'||r.sw)return[];
 if(r.air)return[['grab','Grab',1],['spinL','Spin left'],['spinR','Spin right']];
 if(r.mid)return[null,['pump','Speed']];
 return[['jump','Jump',r.v/r.k>9&&r.inTube<.2&&r.a<.2],['pump','Speed',r.flow<.2&&!r.inTube],r.inTube>.25||r.a>.3?['grab','Hold rail']:['snap',r.a<-2.1&&!(r.f>.6&&r.psi>.3)?'Cutback':'Slash'],['stall','Slow']]}
export class Glass{
 constructor(root,inp,onpause){this.inp=inp;this.leap=0;this.leapT=0;this.stk=root.querySelector('#stk');this.b=[...root.querySelectorAll('.tb')].map(e=>({e,id:null,n:'',role:null}));
  for(const b of this.b){b.e.addEventListener('pointerdown',v=>{if(b.id!==null||!b.role)return;v.preventDefault();v.stopPropagation();b.id=v.pointerId;try{b.e.setPointerCapture(v.pointerId)}catch(_){}inp.kind='touch';this.on(b,b.role[0])});
   const up=v=>{if(b.id!==v.pointerId)return;b.id=null;this.off(b)};b.e.addEventListener('pointerup',up);b.e.addEventListener('pointercancel',up);b.e.addEventListener('lostpointercapture',up)}
  root.querySelector('.tp').addEventListener('click',onpause);root.addEventListener('contextmenu',e=>e.preventDefault())}
 on(b,n){b.n=n;this.inp.tb[n]=1;this.inp.press(n);b.e.classList.add('hit')}
 off(b,quiet){const n=b.n;b.n='';b.e.classList.remove('hit');if(!n)return;this.inp.tb[n]=0;if(!quiet)this.inp.rel[n]=1}
 clear(){for(const b of this.b){b.id=null;this.off(b,true)}this.leap=0}
 show(r,land,edge){const L=roles(r,land,edge);this.b.forEach((b,i)=>{const n=L[i]||null;b.role=n;const key=n?n[1]:'';if(b.k!==key){b.k=key;b.e.classList.toggle('no',!n);if(n)b.e.firstChild.textContent=key;
    // the button changed under your thumb. A jump you are still holding becomes the grab, anything else lets go
    if(b.n&&(!n||b.n!==n[0])){const was=b.n;this.off(b,true);if(was==='jump'&&n&&n[0]==='grab')this.on(b,'grab')}}
   b.e.classList.toggle('now',!!(n&&n[2]))});
  const t=this.inp.touch,s=this.stk;s.classList.toggle('on',!!t);if(t){s.style.left=t.x+'px';s.style.top=t.y+'px';s.firstChild.style.transform=`translate(${Math.max(-46,Math.min(46,t.dx*.6))}px,${Math.max(-46,Math.min(46,t.dy*.6))}px)`}else if(s.style.left){s.style.left=s.style.top='';s.firstChild.style.transform=''}}
 // One press is a whole jump: the surfer folds down, drives up the face and springs off the lip. Your thumb can still aim it or call it off by pulling down.
 // Under a falling lip it stays an ordinary crouch, because a jump there is a fall
 steer(r,I,dt){const inp=this.inp;if(r.state!=='ride'||r.air||r.mid||r.sw||inp.mute){this.leap=0;return}
  const held=!!inp.tb.jump;if(held&&!this.leap&&!this.was){this.leap=1;this.leapT=0}this.was=held;if(!this.leap)return;this.leapT+=dt;
  if(inp.y<-.6||r.a>.3||r.inTube>.35){if(!held)this.leap=0;return}
  const c=r.v*Math.sin(r.psi)/r.k;I.jump=0;I.crouch=true;I.snap=false;I.stall=0;I.y=1;I.x*=.3;
  if(r.f>.86&&c>-.4||r.f>.55&&c>1&&c<1.5&&this.leapT>.5||this.leapT>2.4&&!held){I.jump=1;this.leap=0}}
}
