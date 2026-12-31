// Music and volume, from the home screen and in the water. One song at a time, each on a photo of its own, and it plays as you land on it.
// The two volume bars lie under it, over the whole width, so left and right can only mean one thing on each line
import CSS from './style.css';import {makeDeck} from './deck.js';import {VIEWS} from './views.js';
// the photo behind each song. A new song gets one of the others
const LOOK={'':'day/moon','Rock Theme':'kind/roll','Welcome To Zombie Coast':'weather/storm','Alt Rock Song':'size/over','No.02':'weather/clear','Surf Shimmy':'size/waist','Upbeat Forever':'time/afternoon','Rewind':'time/dusk','More Than Life':'r/caribbean','Piston':'kind/barrel','Savior':'time/morning'},MORE=['size/double','day/rollers','weather/glassy','day/clean','kind/peel','weather/windy','size/head','day/long'];
export function makeSongs({host,tracks,inp,snd,photo,now,choose,quiet}){
const root=host.attachShadow({mode:'open'});root.innerHTML=`<style>${CSS}</style><div id="box"><div id="app" class="tunes" data-page="waves" data-way="day"><div id="deck" class="layer" role="slider" aria-label="Song" aria-valuemin="0" aria-valuemax="${tracks.length}"></div><div id="ask" class="layer"><div class="q"><p></p><h1>Music</h1></div></div>
<header><button id="back" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg></button></header><div id="by"></div>
<footer><div id="bar"><p id="cap" aria-live="polite"></p><div class="vol" tabindex="0"><b>Music</b><span></span></div><div class="vol" tabindex="0"><b>Waves</b><span></span></div><div id="go"><button class="go">Done</button></div></div></footer></div></div>`;
const $=s=>root.querySelector(s),app=$('#app'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let free=0;const items=[{name:'No music',by:'Just the waves',img:LOOK['']},...tracks.map(t=>({name:t.title,by:t.artist,img:LOOK[t.title]||MORE[free++%MORE.length]}))];
const xy=e=>inp.at?inp.at(e.clientX,e.clientY):[e.clientX,e.clientY];let i=0,wait=0,on=false;
const deck=makeDeck({el:$('#deck'),app,file:n=>`menus/v/${n.replace('/','-')}.webp`,spare:photo,views:VIEWS,xy,calm,step:k=>{snd.start();snd.ev('ui');i=k;deck.open('songs',items,i);words();
 // a quick swipe past three songs starts only the last one
 clearTimeout(wait);wait=setTimeout(land,260)}});
const land=()=>{clearTimeout(wait);wait=0;if(now()!==i-1)choose(i-1);words()};
function words(){const t=items[i],n=now(),off=n===-2&&!wait;$('#ask p').textContent=i?`Song ${i} of ${tracks.length}`:`${tracks.length} songs`;$('#cap').innerHTML=off?'<span>The sound is off</span>':'<i class="eq" aria-hidden="true"><i></i><i></i><i></i></i><span></span>';if(!off)$('#cap span').textContent=t.by;app.classList.toggle('mute',!i||off);$('#by').textContent=(VIEWS[t.img]||[])[1]||'';const d=$('#deck');d.setAttribute('aria-valuenow',i);d.setAttribute('aria-valuetext',`${t.name}, ${t.by}`)}
const note=quiet();if(note){const p=document.createElement('p');p.id='few';p.textContent=note;$('#bar').prepend(p)}
const D=$('#deck'),done=$('.go'),bars=[...root.querySelectorAll('.vol')];let hand='';
root.addEventListener('pointermove',()=>{hand='mouse'},true);root.addEventListener('pointerdown',e=>{hand=e.pointerType==='touch'?'touch':'mouse'},true);addEventListener('keydown',()=>{hand='keys'},true);
D.step=d=>{deck.by(d);return true};done.step=()=>true;const ro=new ResizeObserver(()=>on&&deck.size());ro.observe(app);ro.observe($('footer'));
return{D,bars,done,back:$('#back'),
 open(){on=true;i=Math.max(0,now()+1);words();app.dataset.kind=hand||'mouse';deck.open('songs',items,i)},
 // the song was changed with a key of its own
 follow(){if(wait)return;const k=Math.max(0,now()+1);if(k!==i){i=k;deck.open('songs',items,i)}words()},
 close(){if(wait)land();on=false},
 tick(){const k=inp.kind==='pad'?'pad':hand||'keys';if(app.dataset.kind!==k)app.dataset.kind=k}}}
