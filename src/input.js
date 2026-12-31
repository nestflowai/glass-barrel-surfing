// One set of controls, whatever the player holds: an Xbox, PlayStation or any standard controller, a keyboard, or a finger on the glass.
import {PHONE} from './touch.js';
const KEYS={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'U',KeyW:'U',ArrowDown:'D',KeyS:'D',KeyF:'pump',ShiftLeft:'pump',ShiftRight:'pump',KeyC:'stall',Space:'jump',KeyJ:'snap',KeyK:'grab',KeyQ:'spinL',KeyE:'spinR',Escape:'pause',KeyP:'pause',Enter:'ok',KeyH:'help',KeyL:'scores',KeyO:'opt',KeyR:'again',KeyV:'cam',KeyB:'behind',KeyM:'mute',KeyN:'songK',Period:'songK',Comma:'songJ',KeyT:'replay'};
// the standard layout: 0 bottom, 1 right, 2 left, 3 top. Same places the classic surf games used: bottom crouches and jumps, left carves, right grabs
const PAD=['jump','grab','snap','cam',0,0,0,0,'help','pause',0,'replay'];
// whose symbols: Sony's only when it is surely Sony's. Plenty of Xbox style controllers have "Wireless Controller" somewhere in their name, only Sony's older one is called just that
export const brandOf=(id,pad)=>{id=id||'';if(/xbox|x-?input|045e|\b45e-/i.test(id))return'xbox';if(/054c|\b54c-|sony|playstation|dualsense|dualshock/i.test(id))return'ps';try{if([...(pad&&pad.vibrationActuator&&pad.vibrationActuator.effects||[])].includes('trigger-rumble'))return'xbox'}catch(e){}return/^\s*wireless controller\s*(\(standard gamepad\)|extended gamepad)?\s*$/i.test(id)?'ps':'xbox'};
export class Input{constructor(el){this.k={};this.x=0;this.y=0;this.pump=0;this.stall=0;this.lx=0;this.ly=0;this.hit={};this.rel={};this.prev={};this.held={};this.kind=PHONE?'touch':'keys';this.pad=null;this.touch=null;this.tb={};this.playing=false;this.name='';this.brand='xbox';this.want='auto';this.act={};this.shake=1;this.rs=0;this.rw=0;this.rt=0;this.menu=true; // in a menu the cross moves the choice. In the water, left and right on it change the song
 addEventListener('keydown',e=>{const m=KEYS[e.code];if(!m||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code.startsWith('Arrow')||e.code==='Space'||e.code==='Enter'&&this.menu&&e.target.tagName!=='INPUT')e.preventDefault();if(!e.repeat)this.press(m);this.k[m]=1;this.kind='keys'});
 addEventListener('keyup',e=>{const m=KEYS[e.code];if(m){if(this.k[m])this.rel[m]=1;this.k[m]=0}});addEventListener('blur',()=>{this.k={};this.tb={}});
 addEventListener('gamepadconnected',e=>{if(!this.used)this.see(e.gamepad);this.kind='pad';this.onpad&&this.onpad(true,e.gamepad.id)});addEventListener('gamepaddisconnected',e=>{if(this.used&&e.gamepad&&e.gamepad.index!==this.used-1)return; /* another one is still in your hands */this.used=0;this.name='';this.pad=null;this.kind=PHONE?'touch':'keys';this.held={};this.onpad&&this.onpad(false)});
 // touch: drag to steer. Everything else is on the buttons of touch.js. A quick tap skips the opening of a beach, and in the water it is one stroke
 el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;this.kind='touch';if(this.touch)return;const[x,y]=this.at?this.at(e.clientX,e.clientY):[e.clientX,e.clientY];this.touch={id:e.pointerId,x,y,dx:0,dy:0,t:performance.now()};try{el.setPointerCapture(e.pointerId)}catch(_){}});
 el.addEventListener('pointermove',e=>{const t=this.touch;if(t&&t.id===e.pointerId){const[x,y]=this.at?this.at(e.clientX,e.clientY):[e.clientX,e.clientY];t.dx=x-t.x;t.dy=y-t.y;const l=Math.hypot(t.dx,t.dy);if(l>80){t.x+=t.dx*(1-80/l);t.y+=t.dy*(1-80/l);t.dx*=80/l;t.dy*=80/l}}});
 const up=e=>{const t=this.touch;if(t&&t.id===e.pointerId){if((!this.playing||performance.now()-t.t<230)&&Math.hypot(t.dx,t.dy)<12){if(!this.playing)this.press('jump');this.press('tap')}this.touch=null}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
 // the symbols on screen: your own choice in Settings, or the controller you press buttons on
 see(p){this.name=p.id;this.seen=brandOf(p.id,p);this.brand=this.want==='auto'?this.seen:this.want}
 choose(w){this.want=w==='xbox'||w==='ps'?w:'auto';this.brand=this.want==='auto'?this.seen||'xbox':this.want}
 press(n){this.hit[n]=1;if(n==='pump'||n==='U'||n==='tap')this.strokes=(this.strokes||0)+1}
 take(n){const v=this.hit[n];this.hit[n]=0;return!!v}
 clear(){this.hit={};this.rel={}}
 down(n){return!!(this.k[n]||this.held[n]||this.tb[n])}
 read(dt){const k=this.k;let x=(k.R||0)-(k.L||0),y=(k.U||0)-(k.D||0),pump=k.pump||0,stall=k.stall||0,grab=k.grab||0,spin=(k.spinR||0)-(k.spinL||0);this.lx=0;this.ly=0;
  if(this.touch){x=this.touch.dx/64;y=-this.touch.dy/64}{const t=this.tb;if(t.pump)pump=1;if(t.stall)stall=1;if(t.grab)grab=1;spin+=(t.spinR||0)-(t.spinL||0)}
  let pads=[];if(!this.noPads)try{pads=navigator.getGamepads?navigator.getGamepads():[]}catch(e){this.noPads=true}const L=[];for(const q of pads)if(q&&q.connected)L.push(q);
  // more than one connected: the one whose button or stick you just moved is the one you hold. A sleeping one, or one with a stuck button, never takes over
  let p=L.find(q=>q.index===this.used-1)||null,quiet=!p||!this.act[p.index];for(const q of L){const a=q.buttons.some(b=>b.pressed||b.value>.5)||Math.hypot(q.axes[0]||0,q.axes[1]||0)>.6,was=this.act[q.index];this.act[q.index]=a;if(a&&was===false&&quiet&&q!==p){p=q;quiet=false;this.used=q.index+1}}
  if(!p)p=L.find(q=>q.mapping==='standard'&&brandOf(q.id,q)==='xbox')||L.find(q=>q.mapping==='standard')||L[0]||null;this.pad=p;if(p&&!this.used&&p.id!==this.name)this.see(p);
  if(p){// a round dead zone, then a soft curve: small pushes make small turns, the last bit of travel lays it right over
   const dz=(a,b)=>{const l=Math.hypot(a,b);if(l<.13)return[0,0];const m=Math.min(1,(l-.13)/.82),c=(.55*m+.45*m*m)/l;return[a*c,b*c]},b=i=>p.buttons[i]?p.buttons[i].value||+p.buttons[i].pressed:0;const[ax,ay]=dz(p.axes[0]||0,p.axes[1]||0),[bx,by]=dz(p.axes[2]||0,p.axes[3]||0),dl=b(14)>.5,dr=b(15)>.5,px=ax+(this.menu?b(15)-b(14):0),py=-ay+(b(12)-b(13));
   if(Math.abs(px)+Math.abs(py)>.05||p.buttons.some(q=>q.pressed)){this.kind='pad';if(p.id!==this.name)this.see(p)}if(this.kind==='pad'){x+=px;y+=py;pump=Math.max(pump,b(7));stall=Math.max(stall,b(6));grab=Math.max(grab,b(1));spin+=b(5)-b(4);this.lx=bx;this.ly=-by}
   const rt=b(7)>.35;if(rt&&!this.prev.rt)this.press('pump');this.prev.rt=rt;const du=b(12)>.5;if(du&&!this.prev.du)this.strokes=(this.strokes||0)+1;this.prev.du=du;if(dl&&!this.prev.dl)this.press('songP');if(dr&&!this.prev.dr)this.press('songN');this.prev.dl=dl;this.prev.dr=dr;
   PAD.forEach((n,i)=>{const d=b(i)>.5;if(n){if(d&&!this.prev[i]){this.press(n);if(i===0)this.press('ok');if(i===1)this.press('back')}if(!d&&this.prev[i])this.rel[n]=1;this.held[n]=d}this.prev[i]=d})}else this.held={};
  const c=v=>Math.max(-1,Math.min(1,v)),q=1-Math.exp(-dt*(this.kind==='keys'?10:26));this.x+=(c(x)-this.x)*q;this.y+=(c(y)-this.y)*q;this.pump=pump;this.stall=stall;this.grab=grab;this.spin=spin;this.feel(dt);return this}
 // ---- vibration. A hit is one strong knock; the ride itself is a steady hum that follows the rail and the barrel
 play(ms,s,w,lt=0,rt=0){const p=this.pad,a=p&&(p.vibrationActuator||(p.hapticActuators&&p.hapticActuators[0]));if(!a||!this.shake||this.kind!=='pad')return;{const k=this.shake===true?1:+this.shake;s=Math.min(1,s)*k;w=Math.min(1,w)*k;lt*=k;rt*=k}try{if(a.playEffect){const o={duration:ms,strongMagnitude:s,weakMagnitude:w};if((lt||rt)&&a.effects&&a.effects.includes&&a.effects.includes('trigger-rumble'))a.playEffect('trigger-rumble',{...o,leftTrigger:Math.min(1,lt),rightTrigger:Math.min(1,rt)}).catch(()=>{});else a.playEffect('dual-rumble',o).catch(()=>{})}else if(a.pulse)a.pulse(Math.max(s,w),ms)}catch(e){}}
 rumble(strong,weak,ms){this.busy=ms/1000;this.play(ms,strong,weak);if(this.kind==='touch'&&this.shake&&navigator.vibrate)navigator.vibrate(ms>60?25:10)}
 hum(s,w,lt,rt){this.rs=s;this.rw=w;this.rlt=lt||0;this.rrt=rt||0}
 feel(dt){this.busy=Math.max(0,(this.busy||0)-dt);this.rt-=dt;if(this.busy<=0&&this.rt<=0&&this.rs+this.rw>.03){this.play(120,this.rs,this.rw,this.rlt,this.rrt);this.rt=.08}this.rs=this.rw=0}
}
