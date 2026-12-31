// Real songs. Three short loops are packed inside the page, so there is always music. If a folder called music sits next to
// the page with more songs in it (see SONGS in build.mjs), those are played instead, whole, one after the other.
// Who made them and what you may do with them: CREDITS.md
import {safe} from './audio.js';
// each loop is here twice, the same sound in two wrappers: .opus is a little smaller (the one-file game), .webm opens in more browsers (the website, see build.mjs)
import {RAW} from './pack91.js';import f0 from './music/rock-theme.opus';import f1 from './music/alt-rock-song.opus';import f2 from './music/welcome-to-zombie-coast.opus';
// from and to are the exact points of the loop, in seconds
const PACKED=[
 {title:'Rock Theme',artist:'Alexandr Zhelanov',lic:'CC BY 4.0',use:'home',src:f0,from:.16679,to:62.32629},
 {title:'Alt Rock Song',artist:'Joe Reynolds',lic:'CC BY 3.0',use:'riding',src:f1,from:.25,to:59.836},
 {title:'Welcome To Zombie Coast',artist:'The Zombie Dandies',lic:'CC BY 4.0',use:'home',src:f2,from:.14775,to:72.18325}].filter(t=>t.src); // the test copy may carry fewer of them, see SONGS in build.mjs
const more=typeof MUSIC_FOLDER==='undefined'?[]:MUSIC_FOLDER; // written in by build.mjs
export const TRACKS=more.length?more.map(m=>({...m,back:PACKED.find(p=>p.title===m.title)||PACKED[1]||PACKED[0]})):PACKED;
// a copy without the music folder says how many of the songs it has
export const FEW=more.length?0:PACKED.length,ALL=typeof SONG_COUNT==='undefined'?10:SONG_COUNT; // SONG_COUNT: written in by build.mjs
// the choice before the first song
export const NONE='No music, just the waves';
export const firstOf=use=>Math.max(0,TRACKS.findIndex(t=>t.use===use)),songBy=t=>`${t.title}${t.artist?' by '+t.artist:''}${t.lic?', '+t.lic:''}`;
// a blink of silence, only used to open a player
const HUSH='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
export class Band{constructor(snd,onsong,onend){safe(this,['play','start','level','kick','hush']);this.snd=snd;this.onsong=onsong;this.onend=onend;this.k=-1;this.want=-1;this.mem={};this.two=[]}
 // load a loop once, then keep it. If this browser can not read it, the game simply goes on without
 load(t){if(this.mem[t.title]!==undefined)return;this.mem[t.title]=null;const s=t.src;let d;if(RAW.has(s))d=Promise.resolve(RAW.get(s).slice().buffer);else if(s.startsWith('data:')){const b=atob(s.slice(s.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);d=Promise.resolve(a.buffer)}else d=fetch(s).then(r=>r.arrayBuffer());d.then(a=>this.snd.c.decodeAudioData(a)).then(x=>{this.mem[t.title]=x},()=>{})}
 play(k){const c=this.snd.c;this.want=k;if(!c||c.state!=='running')return;if(k<0){if(this.k>=0)this.stop();return}const t=TRACKS[k];if(this.k===k)return;
  if(t.file&&!t.bad){if(this.k!==k)this.stream(k);return}const p=t.back||t;this.load(p);if(this.mem[p.title])this.start(k,p)}
 room(){const c=this.snd.c;if(!this.out){this.out=c.createGain();this.out.gain.value=0;this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=18000;this.out.connect(this.lp);this.lp.connect(this.snd.tap||c.destination)}this.stop();const g=this.g=c.createGain(),t=c.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.4);g.connect(this.out);this.v=-1;return g}
 start(k,p=TRACKS[k]){const g=this.room(),c=this.snd.c,s=this.s=c.createBufferSource();s.buffer=this.mem[p.title];s.loop=true;s.loopStart=p.from;s.loopEnd=p.to;s.connect(g);s.start(c.currentTime,p.from);this.k=k;this.onsong&&this.onsong(p)}
 // a whole song from the folder. Opened straight from the disk a browser keeps the sound apart from the rest of the game, so then only its volume is set
 stream(k){const t=TRACKS[k],g=this.room(),e=this.deck(),a=e.a;this.k=k;this.a=a;this.e=e;a.told=0;const gone=()=>{if(this.a!==a)return;t.bad=1;this.stop()};a.onerror=gone;a.onended=()=>{if(this.a===a){this.stop();this.onend&&this.onend(k)}};
  a.oncanplay=()=>{if(this.a!==a||a.told)return;a.told=1;this.onsong&&this.onsong(t)};if(e.n)e.n.connect(g);else a.volume=0;a.src='music/'+encodeURIComponent(t.file);this.go(a,gone)}
 go(a,gone){const p=a.play();p&&p.catch(e=>{if(e&&e.name==='NotSupportedError')gone&&gone()})}
 // Two players take turns, and the first click or tap opens both of them. A phone, or a strict browser, will not start a new one later on its own
 deck(){if(!this.two.length)for(let i=0;i<2;i++){const a=new Audio(),e={a,n:null,t:0};a.preload='auto';if(location.protocol!=='file:')try{e.n=this.snd.c.createMediaElementSource(a)}catch(_){}a.solo=!e.n;this.two.push(e)}const e=this.two.find(e=>e!==this.last)||this.two[0];this.last=e;clearTimeout(e.t);if(e.n)e.n.disconnect();return e}
 // on every click, tap and key: open the players once, and start a song that was not allowed to start before
 kick(){if(!this.snd.c||!TRACKS[0].file)return;if(!this.open){this.open=1;if(!this.two.length){this.deck();this.last=null}for(const e of this.two)if(e.a!==this.a){e.a.src=HUSH;const p=e.a.play();p&&p.catch(()=>{})}}const a=this.a;if(a&&a.paused&&!a.ended&&!this.off)this.go(a)}
 // the page was put away, or is back
 hush(off){this.off=off;const a=this.a;if(!a)return;if(off)a.pause();else if(!a.ended)this.go(a)}
 stop(){const c=this.snd.c;if(this.g&&c){const t=c.currentTime;this.g.gain.cancelScheduledValues(t);this.g.gain.setTargetAtTime(0,t,.12);if(this.s)this.s.stop(t+.8)}if(this.a){const a=this.a;a.onended=a.onerror=a.oncanplay=null;if(a.solo)a.pause();else this.e.t=setTimeout(()=>a.pause(),600)}this.s=this.a=this.g=null;this.k=-1}
 // muffled under water, like the rest of the world
 level(v,under,tube=0,mixing=false){if(window.DETAILS&&window.DETAILS.music===0)tube=0;if(!this.out)return;const t=this.snd.c.currentTime;if(this.a&&this.a.solo){const w=Math.min(1,v*(under?.35:1));this.a.volume+=(w-this.a.volume)*.12}if(v!==this.v){this.v=v;this.out.gain.setTargetAtTime(v,t,mixing?.06:.35)}const k=Math.round(20*Math.min(1,Math.max(0,(tube-.25)/.6)))/20,f=under?420:18000*Math.pow(750/18000,k);if(f!==this.f){const up=f>(this.f||0);this.f=f;this.lp.frequency.setTargetAtTime(f,t,up?.12:.22)}}
}
