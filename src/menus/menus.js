// The menus: home, where, waves, surfer. One frame for every page: a picture behind, a title, one row of cards, the buttons that go on.
// One rule everywhere: moving only moves the highlight, A picks and stays, and only the buttons at the bottom go to the next page.
// They live in two boxes of their own (shadow roots), one behind the game's picture and one in front of it, so their styles and the game's never meet.
// The pictures, the clips and the globe are files in the folder called menus beside the page. Any of them may be missing: then the beach photos packed in the game stand in
import CSS from './style.css';import {REGIONS as REG_,BEACHES,SAND,DAYS,POOL_DAYS,POOL_VIEWS,AI_PLACES,SIZES,POOL_SIZES,KINDS,WEATHER,POOL_WEATHER,WEATHERS,TIMES,SESSIONS,WHO,OUTFITS,INKS,BOARDS,PAINTS,STANCES,FILMS,LIGHT} from './data.js';import {VIEWS} from './views.js';import {ART} from './art.js';import {makeGlobe} from './globe.js';import {makeStudio} from './studio.js';import {makeDeck} from './deck.js';import {makeAsk} from './ask.js';import {makeBoardView} from '../boardview.js';
const DIR='menus/',esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),low=t=>t[0].toLowerCase()+t.slice(1),mod=(a,b)=>((a%b)+b)%b;
// what each choice is in the game: height, then wind, sky, and how the wave breaks
const SIZE={waist:'small',head:'medium',over:'over',double:'big',triple:'huge',small:'small',medium:'medium',big:'big',huge:'huge'},SKY={glassy:['none','clear'],clear:['light','clear'],windy:['off','clear'],cloudy:['light','cloudy'],choppy:['on','cloudy'],rain:['none','rain'],storm:['off','storm'],snow:['light','snow']},DAY_KIND={rollers:['roll','far','roll'],long:['','far']};
const I=(d,x='')=>`<svg viewBox="0 0 24 24">${d}${x}</svg>`;
const BACK=`<div id="box"><div id="app"><div id="films" class="layer"></div><canvas id="globe" class="layer" aria-hidden="true"></canvas><div id="pics" class="layer"><i></i><i></i></div></div></div>`;
const FRONT=`<div id="box"><div id="app"><div id="shade" class="layer"></div><div id="stage" class="layer"></div><div id="deck" class="layer" role="group" aria-roledescription="carousel"></div><div id="ask" class="layer"><div class="q"><p></p><h1></h1></div><div id="sl"></div></div><div id="pins" class="layer"></div>
 <header><button id="back" aria-label="Back">${I('<path d="M15 4 7 12l8 8"/>')}<span class="sy" data-k="Esc" data-p="B"></span></button><nav id="steps" aria-label="Steps"></nav><span class="gap"></span>
 <button id="how" class="hm" aria-label="How to surf">${I('<circle cx="12" cy="12" r="9"/><path d="M9.4 9.4a2.7 2.7 0 1 1 3.9 2.4c-.9.5-1.3 1-1.3 2"/><path d="M12 16.9v.1"/>')}<span>How to surf</span></button>
 <button id="scores" class="hm" aria-label="High scores">${I('<path d="M7 4h10v5a5 5 0 0 1-10 0ZM7 5H4c0 3 1 5 3.4 5M17 5h3c0 3-1 5-3.4 5M12 14v5M8 20h8"/>')}<span>High scores</span></button>
 <button id="full" class="hm" hidden aria-label="Full screen">${I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>')}<span></span></button>
 <button id="music" aria-label="Music and volume">${I('<path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3ZM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3Z"/>')}<span></span><span class="sy k2" data-k="M" data-p="X"></span></button>
 <button id="settings" aria-label="Settings">${I('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>')}<span>Settings</span><span class="sy k2" data-k="O" data-p="V"></span></button></header>
 <section id="copy" aria-live="polite"></section><div id="film-label"></div><div id="by"></div><div id="foot" hidden></div>
 <footer><div id="tabs" role="tablist"></div><div id="rail"></div><div id="bar"><div id="keys" aria-hidden="true"></div><p id="said"></p><p id="cap"></p><div id="go"></div></div><p id="ver"></p></footer></div></div>`;
export const CREDITS=(()=>{const by=[...new Set(Object.values(VIEWS).map(v=>v[1]).filter(b=>b.startsWith('Photo by')&&!b.includes('CC BY')).map(b=>b.slice(9)))].sort();
 return `<b>Pictures in the menus.</b> Teahupo&#39;o photo by Olivier Dugornay (Ifremer), CC BY 4.0, cropped. Other photos by ${by.slice(0,-1).join(', ')} and ${by.at(-1)}, via Unsplash and Pexels, cropped. The wave photos show real waves from around the world, not always the beach you picked. The pictures of ${AI_PLACES}, and every picture of The Glass House, were made with AI. The Glass House is made up. References for them include modified Copernicus Sentinel data. Home clips by Luke Cromwell, Sean Johnston and Lukas Rodriguez, via Pexels. Earth and city lights by NASA.`})();

// G is what the game lends the menus: its input, its sounds, its saved choices, its own pages, and the way into the water
export function makeMenus(G){
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,{inp,snd,save,LOGO}=G,roots=[[G.back,BACK],[G.front,FRONT]].map(([h,t])=>{const s=h.attachShadow({mode:'open'});s.innerHTML=`<style>${CSS}</style>${t}`;return s});
const $=s=>roots[1].querySelector(s)||roots[0].querySelector(s),$$=s=>roots.flatMap(e=>[...e.querySelectorAll(s)]),app=$('#app'),apps=roots.map(e=>e.querySelector('#app'));
const data=(k,v)=>apps.forEach(a=>{a.dataset[k]=v}),cls=(k,on)=>apps.forEach(a=>a.classList.toggle(k,on));data('page','home');data('brand',inp.brand);data('kind',inp.kind==='touch'?'touch':'mouse');
// a beach the game has and these pages don't describe yet: the game's own words, the middle of its region, its own photo
for(const k of G.open){const p=G.place(k);if(BEACHES[k]||p.of)continue;const m=p.menu||{},r=REG_.find(r=>r.k===(m.region||p.region))||REG_[0];BEACHES[k]={name:p.name,place:p.place,at:m.at||r.look,home:p.pool?'shorts':'rash',best:p.pool?'p_glass':'barrels',note:p.note||'',f:[p.right?'Right':'Left'],...(p.pool?{pool:1}:{}),...m};if(!r.beaches.includes(k))r.beaches.push(k)}
const REGIONS=REG_.map(r=>({...r,beaches:r.beaches.filter(k=>G.open.includes(k))})).map(r=>r.beaches.length?{...r,soon:null}:{...r,line:r.later||r.line}).filter(r=>r.beaches.length||r.soon);
let on=false; // on: these pages are what the buttons work on right now
const xy=e=>inp.at?inp.at(e.clientX,e.clientY):[e.clientX,e.clientY];
const S={page:'home',region:'pacific',stage:'globe',beach:'pipeline',half:0,mode:'day',day:'barrels',seaTab:'size',way:'',part:'',done:0,own:null,lookTab:'who',size:'triple',kind:'barrel',weather:'windy',time:'midday',session:'off',said:'',who:'man',set:'rash',ink:'reef',board:'step',paint:'sunset',stance:'goofy',mine:false,mineBoard:false};
const KEEP=['beach','half','mode','day','size','kind','weather','time','session','who','set','ink','board','paint','stance','mine','mineBoard'];
const region=()=>REGIONS.find(r=>r.k===S.region)||REGIONS[0],regionOf=b=>REGIONS.find(r=>r.beaches.includes(b)).k,isPool=b=>!!BEACHES[b].pool,pool=()=>isPool(S.beach),weathers=()=>pool()?POOL_WEATHER:WEATHER;
const place=()=>{const b=BEACHES[S.beach];return b.two&&S.half?{...b,...SAND}:b},spot=()=>BEACHES[S.beach].two&&S.half?BEACHES[S.beach].two:S.beach;
const sizesAt=b=>{const L={...(isPool(b)?POOL_SIZES:SIZES)};const own=(G.place(b)||{}).tall;if(own&&!isPool(b))for(const k in L){const t=own[SIZE[k]];if(t)L[k]=[t.name,t.h[1],/foot/.test(t.name)?'From the bottom of the wave to the top.':'']}if(BEACHES[b].max)delete L.triple;return L},sizes=()=>sizesAt(S.beach);
// a ready-made day: name, height, wave type, weather, time, note. A beach that can't do one part of it gets the closest it can
const daysAt=b=>{if(isPool(b))return POOL_DAYS;const o={};for(const k in DAYS){const d=[...DAYS[k]];if(BEACHES[b].max&&d[1]==='triple')d[1]='double';if(BEACHES[b].open&&d[2]==='barrel'){d[2]='peel';if(k==='barrels'){d[0]='The biggest day';d[5]='As tall as it gets here. Long open walls, no barrels.'}}o[k]=d}return o},days=()=>daysAt(S.beach);
const noBarrel=()=>BEACHES[S.beach].open?'Never at this beach':S.size==='waist'?'From head high up':'';
const FIT=()=>S.kind==='roll'?'long':{waist:'long',head:'fish',over:'short',double:'step',triple:'step',small:'long',medium:'fish',big:'step',huge:'step'}[S.size];
const fitBoard=()=>{if(!S.mineBoard)S.board=FIT()};
// what is being surfed, in these pages' words: how big, what kind, which board
const says=c=>{const b=BEACHES[c.at]?c.at:Object.keys(BEACHES).find(k=>BEACHES[k].two===c.at),L=sizesAt(b),z=Object.keys(L).find(k=>SIZE[k]===c.size),k=KINDS[c.kind==='open'?'peel':c.kind];return[(z?L[z][0]:'Big, soft rollers')+(k&&z?', '+k[1]:''),BOARDS[c.board][0]].join('. ')};
// the beach you are at: the last one you were in the water at, dealt or picked
const youAre=()=>{const c=S.back;return c&&G.open.includes(c.at)?c:null},homeOf=c=>BEACHES[c.at]?c.at:Object.keys(BEACHES).find(k=>BEACHES[k].two===c.at);
// everything picked, in the game's own words
const picked=()=>{const d=S.mode==='day'&&DAY_KIND[S.day]||[],[wind,sky]=SKY[S.weather]||SKY.clear,P=pool();return{at:spot(),size:S.mode==='day'&&d[2]||SIZE[S.size],kind:P?'':S.mode==='day'?d[0]||(S.kind==='peel'?'open':S.kind):S.kind,len:d[1]||'mix',wind:P?'light':wind,wx:sky,hour:S.time,who:S.who,set:S.set,ink:S.ink,board:S.board,paint:S.paint,foot:S.stance,contest:S.session,mine:S.mine}};

function setDay(k){const D=days();if(!D[k])k=BEACHES[S.beach].best;S.mode='day';S.day=k;S.said='';[,S.size,S.kind,S.weather,S.time]=D[k];fitBoard()}
// a change of one choice leaves the others alone, unless the sea can't do both
function set(k,v){S[k]=v;S.said='';if(S.kind==='barrel'&&!pool()&&noBarrel()){S.kind='peel';S.said=k==='size'?"Waist high waves don't barrel, so these peel.":"These waves don't barrel, so they peel."}if(S.mode==='build')S.own=own();fitBoard()}
const own=()=>({size:S.size,kind:S.kind,weather:S.weather,time:S.time,seaTab:S.seaTab});
// your own waves again, after a look at the ready-made days. At a new beach they get the closest that beach can do
function setOwn(){const o={...S.own};S.mode='build';S.said='';if(!sizes()[o.size])o.size='double';Object.assign(S,o);if(S.kind==='barrel'&&!pool()&&noBarrel())S.kind='peel';if(pool()&&S.seaTab==='kind')S.seaTab='size';S.own=own();fitBoard()}
function setBeach(k){if(S.beach===k)return;const was=pool();S.beach=k;S.way=S.part='';if(was!==pool()){S.own=null;S.done=0}S.half=0;if(!S.mine)S.set=OUTFITS[S.who][BEACHES[k].home]?BEACHES[k].home:Object.keys(OUTFITS[S.who])[0];
 if(S.mode==='build'&&was===pool()){S.own=own();setOwn()}else setDay(BEACHES[k].best)}
const mix=()=>`${sizes()[S.size][0]}${pool()?'':', '+KINDS[S.kind][1]}`;

// the picture for what is picked: the day, or the choice you are on when you build your own. Real photos for the sea, made pictures for The Glass House
const look=()=>WEATHERS[S.weather][2];
const dayView=k=>pool()?POOL_VIEWS.day[k]:k==='sunset'?'time/dusk':BEACHES[S.beach].open&&k==='barrels'?'size/triple':'day/'+k,partView=(t,k)=>pool()?POOL_VIEWS[t][k]:t==='time'&&k==='dusk'?'r/caribbean':t+'/'+k;
const waveView=()=>S.way==='build'&&S.part?partView(S.part,S[S.part]):S.mode==='day'?dayView(S.day):partView(S.seaTab,S[S.seaTab]),beachView=()=>'b/'+S.beach;
// a picture that is not there: the photo of the beach that is packed in the game stands in
const spare=n=>G.photo(n&&n.startsWith('b/')&&n.slice(2)||S.beach);
// pictures behind the page, one fading into the next
let front=0,shown='';const kept={};
const file=n=>`${DIR}v/${n.replace('/','-')}.webp`,load=n=>kept[n]||(kept[n]=new Promise(r=>{const i=new Image();i.onload=()=>r(i.src);i.onerror=()=>r(spare(n));i.src=file(n)}));
async function behind(n){if(n===shown)return;shown=n;if(!n){$$('#pics i').forEach(e=>e.classList.remove('on'));return}
 const u=await load(n);if(shown!==n)return;const L=$$('#pics i'),on=L[front^=1];on.style.backgroundImage=`url(${u})`;on.style.backgroundPosition=`50% ${VIEWS[n]?VIEWS[n][0]:50}%`;on.classList.add('on');L[front^1].classList.remove('on')}

// home: real surf clips that fade from one to the next
const films={i:0,timer:0,ready:false,el:[],sec:7,
 start(){$('#films').style.backgroundImage=`url(${G.cover})`;$('#films').innerHTML=FILMS.map((f,i)=>`<img src="${DIR}film-${i+1}.webp" alt=""${i?' loading="lazy"':''}><video muted playsinline loop preload="${i?'none':'auto'}" src="${DIR}film-${i+1}.mp4"></video>`).join('');this.el=FILMS.map((f,i)=>$('#films').children[i*2+1]);$('#films').querySelectorAll('img').forEach(e=>{e.onerror=()=>{e.style.visibility='hidden'}});this.el.forEach((v,i)=>v.addEventListener('playing',()=>{if(this.i===i)this.see()}));
  this.el[0].addEventListener('playing',()=>{this.el.slice(1).forEach(v=>v.preload='auto')},{once:true});this.go(0);this.stop()},
 see(){[...$('#films').children].forEach((e,k)=>{const i=k>>1,v=k&1;e.classList.toggle('on',i===this.i&&(!v||(!e.paused&&e.readyState>2)))})},
 go(i){this.i=mod(i,FILMS.length);const v=this.el[this.i],f=FILMS[this.i];clearTimeout(this.timer);if(S.page==='home'&&on){if(!calm){try{v.currentTime=0}catch{}v.play().catch(()=>{})}this.see();setTimeout(()=>this.el.forEach((x,k)=>k!==this.i&&x.pause()),1400);
   $('#film-label').innerHTML=`<b>Filmed ${/^Pipe/.test(f.place)?'at':'in'} ${f.place.replace('The ','the ')}</b><span>Real footage by ${f.by}</span><div>${FILMS.map((_,k)=>`<button aria-label="Clip ${k+1}" class="${k<this.i?'done':k===this.i?'on':''}"><i></i></button>`).join('')}</div>`;$('#film-label').style.setProperty('--sec',this.sec+'s');$('#film-label').querySelectorAll('button').forEach((b,k)=>b.onclick=()=>this.go(k));
   if(!calm)this.timer=setTimeout(()=>on&&this.go(this.i+1),this.sec*1000)}},
 stop(){clearTimeout(this.timer);this.el.forEach(v=>v.pause())}};

// the world
const globe={V:{lat:4,lon:-154,x:0,y:0,r:1},g:null,dirty:true,fly:null,drag:null,
 home(){const w=app.clientWidth,h=app.clientHeight,tall=w/h<.8;return tall?{x:w*.5,y:h*.46,r:Math.min(w*.52,h*.30)}:{x:w*.655,y:h*.43,r:h*(h<520?.52:.50)}},
 async wake(){if(this.g||this.loading)return;this.loading=1;try{await script(DIR+'earth.js');this.g=makeGlobe($('#globe'),self.EARTH,()=>{this.dirty=true;this.frame()});if(!this.g)throw 0}catch(e){/* no globe: the photo of the part of the world stands in for it */this.bad=true;if(S.page==='where'&&S.stage==='globe')behind(region().pic)}},
 pins(){$('#pins').innerHTML='';this.P=[];for(const r of REGIONS)for(const p of r.soon?[{...r.soon,soon:1}]:r.beaches.map(k=>({k,...BEACHES[k]}))){const b=document.createElement('button');b.innerHTML=`<i></i><span>${esc(p.name)}</span>`;b.setAttribute('aria-label',p.name);b.onclick=()=>{if(!p.soon)setBeach(p.k);pickRegion(r.k);put('go')};$('#pins').append(b);this.P.push({b,r:r.k,p})}},
 to(lat,lon,ms=900,more={}){const a={...this.V},b={...this.home(),lat,lon,...more};b.lon=a.lon+mod(b.lon-a.lon+180,360)-180;const t0=performance.now();if(calm)ms=1;return new Promise(done=>{this.fly=t=>{const u=Math.min(1,(t-t0)/ms),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;for(const k of ['lat','lon','x','y'])this.V[k]=a[k]+(b[k]-a[k])*e;this.V.r=a.r*Math.pow(b.r/a.r,more.r?e*e:e);this.dirty=true;if(u===1){this.fly=null;done()}}})},
 frame(t=performance.now()){if(this.fly)this.fly(t);if(this.bad)cls('flat',true);if(!this.dirty||!this.g)return;this.dirty=false;this.g.draw(this.V,app.clientWidth,app.clientHeight,Math.min(devicePixelRatio||1,1.6));
  for(const o of this.P||[]){const q=this.g.spot(this.V,...o.p.at),on=o.r===S.region;o.b.className=(on?'on ':'')+(o.p.soon?'soon ':'')+(on&&!o.side?'mute':'');o.b.style.transform=`translate(${q.x}px,${q.y}px)`;o.b.style.opacity=Math.max(0,Math.min(1,q.front*5-.4));o.b.style.visibility=q.front>.1?'':'hidden';o.q=q}this.names()},
 // each name takes the first free side of its dot: right, left, under, over. The beach you have goes first, and a name keeps its side while that side is free
 names(){const W=app.clientWidth,H=app.clientHeight,k=W+'x'+H,L=(this.P||[]).filter(o=>o.r===S.region&&o.q.front>.1).sort((a,b)=>(b.p.k===S.beach)-(a.p.k===S.beach)),c=$('#copy'),T=c.lastElementChild,full=[...L.map(o=>[o.q.x-15,o.q.y-15,o.q.x+15,o.q.y+15])],low=Math.min(...['#rail','#go'].map(q=>$(q).offsetHeight?$(q).getBoundingClientRect().top-app.getBoundingClientRect().top:H));if(T){const a=app.getBoundingClientRect();for(const e of c.children){const g=document.createRange();g.selectNodeContents(e);const b=g.getBoundingClientRect();full.push([b.left-a.left,b.top-a.top,b.right-a.left+6,b.bottom-a.top])}}
  for(const o of L){const e=o.b.lastElementChild;if(o.k!==k||!o.w){o.k=k;o.w=e.offsetWidth}const w=o.w,{x,y}=o.q,at={r:[20,-13],l:[-20-w,-13],d:[-w/2,17],u:[-w/2,-43]},own=['trestles','pipeline','teahupoo','gland'].includes(o.p.k)?'lrdu':'rldu';let got='';for(const d of (o.side||'')+own){const [dx,dy]=at[d],a=[x+dx,y+dy,x+dx+w,y+dy+26];if(a[0]<8||a[2]>W-8||a[1]<$('header').offsetHeight||a[3]>low-4)continue;if(full.some((f,i)=>!(L[i]===o)&&a[0]<f[2]+3&&a[2]>f[0]-3&&a[1]<f[3]-3&&a[3]>f[1]+3))continue;got=d;full.push(a);break}
   o.side=got;o.b.classList.toggle('mute',!got);if(got)e.style.transform=`translate(${at[got][0]}px,${at[got][1]}px)`}}};

// the surfer: the very same one that rides, lit like the day you picked, in the game's own picture between the two boxes
const figure={api:null,state:'',at:false,
 wake(){return this.loading||(this.loading=(async()=>{this.api=makeStudio(G.world());this.api.board(S.board,S.paint);await this.api.warm();const v=makeBoardView(G.world().r);v.board(S.board,S.paint,1);v.look(1);await Promise.race([this.api.compile(v.s,v.cam),new Promise(k=>setTimeout(k,8000))]);this.bv=v})().catch(e=>{console.warn('surfer',e)}))},
 // takes the surfer off the beach for as long as this page is open, and puts them back exactly as they were
 enter(){this.wake();if(!this.api||this.at)return;this.at=true;this.state='';this.lit='';this.v=null;this.id='';this.api.on();this.api.snapYaw(.12);this.dress()},
 leave(){$('#foot').hidden=true;if(!this.at)return;this.at=false;G.show3d(false);this.api.off()},
 async dress(){if(!this.at)return;const id=[S.who,S.set,S.ink].join();if(id!==this.state){this.state=id;await G.dress(S.who,S.set,S.ink)}if(!this.at)return;this.api.board(S.board,S.paint);if(S.stance!==this.api.way){this.api.stance(S.stance);this.id=''}this.api.mark(S.lookTab==='stance');const L=look()==='clear'?S.time:'gray';if(L!==this.lit){this.lit=L;this.api.light(LIGHT[L])}G.show3d(true)},
 // Board and Paint: the board on its own, in the space the words, the tabs and the button leave free
 get solo(){return this.at&&!!this.bv&&(S.lookTab==='board'||S.lookTab==='paint')},
 turn(dx,dy=0){if(this.at)this.solo?this.bv.by(dx,dy):this.api.by(dx)},
 plot(){const W=app.clientWidth,H=app.clientHeight,pad=parseFloat(getComputedStyle($('#tabs')).paddingLeft)||16,head=$('header').offsetHeight,foot=$('footer').offsetHeight;if(W/H<.8){app.style.removeProperty('--fig');const c=$('#copy'),t=Math.max(head,c.offsetTop+c.offsetHeight),b=H-foot;return{x:0,y:t,w:W,h:Math.max(120,b-t)}}
  const h=H-head-(H<520?96:78),need=Math.min(W*.42,h*this.bv.wide()),g=$('#tabs .grp'),left=Math.max(W-pad-need,Math.min(g?pad+g.scrollWidth+18:0,W-pad-need*.8));app.style.setProperty('--fig',Math.floor(left)+'px');return{x:left,y:head,w:W-pad-left,h}},
 alone(dt){const id=['b',app.clientWidth,app.clientHeight,S.board,app.dataset.kind].join();if(id!==this.id){this.id=id;this.pl=this.plot()}const p=this.pl,v=this.bv,m=.12,w=p.w*(1+2*m),h=p.h*(1+2*m);v.board(S.board,S.paint);v.pose(dt);v.look(w/h,1/(1+2*m));$('#foot').hidden=true;this.api.draw(v.s,v.cam,p.x-p.w*m,p.y-p.h*m,w,h,app.clientHeight)},
 // the right two thirds of the page. On an upright phone the whole width
 box(){const w=app.clientWidth,h=app.clientHeight;return w/h<.8?[0,h*.10,w,h*.68]:[w*(h<=520?.31:.34),0,w*.66,h]},
 // the camera: close and wide, so the nose of the board comes toward you
 far(){const short=app.clientHeight<520,feet=S.lookTab==='stance';return{d:S.board==='long'?3.9:3.45,ty:short?.62:.60,up:feet?2.3:1.55,fov:40}},
 // where they stand: never behind the tabs or the cards. The surfer and the board move right first, then get a little smaller, and only then the tabs and the cards give way.
 // wide: how wide the two are together, in metres. Gives the middle of the free space, how much further back to go, and where the figure starts
 room(wide=S.board==='long'?1.5:1.3){const[x,,w,h]=this.box(),W=app.clientWidth,up=W/app.clientHeight<.8,pad=parseFloat(getComputedStyle($('#tabs')).paddingLeft)||16,g=$('#tabs .grp'),need=wide*h/(2*this.far().d*Math.tan(Math.PI/9));if(up)return{c:x+w/2,k:Math.max(1,need/(W-2*pad)),left:W};
  app.style.removeProperty('--fig');const end=W-pad*.6,to=g?pad+g.scrollWidth+18:x,left=Math.min(to,end-need*.8),k=Math.max(1,need/(end-left)),half=need/k/2,c=Math.min(end-half,Math.max(x+w/2,left+half));app.style.setProperty('--fig',Math.floor(c-half)+'px');return{c,k,left:c-half}},
 frame(dt){if(!this.at)return;if(this.solo)return this.alone(dt);const[x,y,w,h]=this.box(),id=[app.clientWidth,app.clientHeight,S.board,app.dataset.kind].join();if(id!==this.id){if(this.id&&this.id[0]==='b')this.v=null;this.id=id;this.rm=this.room()}const f=this.far(),R=this.rm,want={d:f.d*R.k,ty:f.ty,c:R.c,up:f.up*R.k},v=this.v||(this.v={...want}),k=1-Math.exp(-5*dt);for(const q in want)v[q]+=(want[q]-v[q])*k;
  const m=this.api.middle();this.api.frame(dt,{x:m,tx:m,y:v.ty+v.up,ty:v.ty,d:v.d,fov:f.fov},x+v.c-(x+w/2),y,w,h,app.clientHeight);const F=$('#foot'),way=this.api.way;F.hidden=S.lookTab!=='stance';if(!F.hidden){const[a,b]=this.api.foot();F.innerHTML=`<b>${way==='goofy'?'Right':'Left'} foot</b>`;F.style.transform=`translate(${Math.round(v.c-w/2+a*w)}px,${Math.round(y+b*h)}px)`;F.className=way}}};
const scripts={};function script(src){return scripts[src]||(scripts[src]=new Promise((r,x)=>{const s=document.createElement('script');s.src=src;s.onload=r;s.onerror=x;document.head.append(s)}))}

// names always fit: the title shrinks until the longest one has room
function fit(){const h=$('#copy h1');if(!h)return;h.style.fontSize='';const w=h.offsetWidth,room=$('#copy').clientWidth;if(w>room)h.style.fontSize=parseFloat(getComputedStyle(h).fontSize)*room/(w+1)+'px'}
// the same for the names on the cards: the whole row takes the size its longest word needs
function fitCards(){const L=[...$('#rail').querySelectorAll('b')];if(!L.length)return;L.forEach(b=>b.style.fontSize='');let k=1;for(const b of L){if(b.scrollWidth>b.clientWidth)k=Math.min(k,b.clientWidth/(b.scrollWidth+1))}if(k<1)for(const b of L)b.style.fontSize=Math.max(11,parseFloat(getComputedStyle(b).fontSize)*k)+'px'}
document.fonts.ready.then(()=>{fit();fitCards()});

// the row of cards, and on two pages a line of groups above it. "on" is what is picked
let cards=null,tabs=null;const key=(k,p)=>`<span class="sy" data-k="${k}" data-p="${p}"></span>`;
// the buttons, named the way they are on what you hold: the game's own drawings of them
const sym=()=>{const d=app.dataset.kind;for(const e of $$('.sy[data-k]'))e.innerHTML=d==='pad'?G.pb(e.dataset.p):d==='keys'?`<kbd>${e.dataset.k}</kbd>`:''};
function drawCards(o){cards=o;const rail=$('#rail'),keep=o.same&&rail.childElementCount===o.items.length;
 if(!keep){rail.innerHTML='';o.items.forEach((c,i)=>{const b=document.createElement('button');b.className='card '+(c.cls||'');b.style.setProperty('--n',i);b.innerHTML=`${c.img?`<img src="${DIR}${c.img.startsWith('t/')?c.img:'c/'+c.img.replace('/','-')}.webp" alt="" draggable="false">`:c.svg||''}<b>${c.name}${c.sub?`<small>${c.sub}</small>`:''}</b>`;
  if(c.img)b.querySelector('img').onerror=e=>{const t=e.target;t.onerror=null;if(c.img.startsWith('t/'))t.style.visibility='hidden';else t.src=spare(c.img)};if(c.off)b.setAttribute('aria-disabled',true);b.onclick=()=>{put('cards',i,1);if(c.off){b.classList.remove('no');void b.offsetWidth;b.classList.add('no');return}o.set(i);mark()};rail.append(b)});rail.scrollLeft=0;fitCards()}
 mark(!keep)}
function mark(jump){const i=cards.i();$$('#rail>.card').forEach((b,k)=>{b.classList.toggle('on',k===i);if(!cards.doors)b.setAttribute('aria-pressed',k===i)});if(jump)bring($('#rail'),$$('#rail>.card')[i],1);paint()}
// slide a row so that this one is in full view, with a bit of the next one showing
function bring(row,b,jump){if(!b||row.scrollWidth<=row.clientWidth)return;const x=b.offsetLeft-row.offsetLeft-(row.clientWidth-b.offsetWidth)/2;row.scrollTo({left:x,behavior:jump||calm?'instant':'smooth'})}
function drawTabs(o){tabs=o;const T=$('#tabs');T.innerHTML='';if(!o)return;const b=([k,n,v,ic])=>`<button role="tab" data-k="${k}" aria-selected="${k===o.on}" class="${k===o.on?'on':''}">${ic||''}<span>${n}${v?`<small>${v}</small>`:''}</span></button>`;
 T.innerHTML=(o.ways?`<div id="ways">${o.ways.map(b).join('')}</div>`:'')+(o.items.length?`<div class="grp">${o.items.map(b).join('')}</div>`:'');
 if(o.ways){const w=$$('#ways button');w.forEach((e,i)=>{e.classList.toggle('on',o.ways[i][0]===o.way);e.setAttribute('aria-selected',o.ways[i][0]===o.way)})}
 $$('#tabs button').forEach((e,i)=>e.onclick=()=>{put('tabs',i,1);o.set(e.dataset.k)});const s=$('#tabs .grp');if(s)bring(s,s.querySelector('.on'),1)}
// LB and RB go round every group and put the highlight on what is picked there
const turnTab=d=>{if(!tabs)return;const L=tabs.round,i=L.indexOf(tabs.on);if(S.page==='waves'&&!L[i+d])return;tabs.set(L[mod(i+d,L.length)]);put('cards')};
const choose=(L,k,f)=>({i:()=>L.indexOf(S[k]),set:i=>{f(L[i])}});
const words=h=>{$('#copy').innerHTML=h;fit()};
const buttons=(...L)=>{$('#go').innerHTML='';for(const [t,f,main,off] of L){const b=document.createElement('button');b.className='go'+(main?'':' quiet');b.innerHTML=t+(t==='Paddle out'?key('P','M'):'');b.disabled=!!off;b.onclick=f;$('#go').append(b)}sym()};
const facts=L=>`<p class="facts">${L.map(x=>`<span>${x}</span>`).join('')}</p>`;

// the highlight. It moves through the rows you see, top to bottom, and nothing changes until you press A
let at={row:'cards',i:0};const vis=e=>e.offsetWidth>0&&!e.disabled;
const rows=()=>[['top',$$('header button')],['half',$$('#copy .half button')],['films',S.page==='home'?$$('#film-label button'):[]],['deck',S.page==='waves'&&S.way==='day'?[$('#deck')]:[]],['slices',S.page==='waves'&&S.way!=='day'?$$('#sl>button'):[]],['tabs',$$('#tabs button')],['cards',$$('#rail>.card')],['go',[...$$('#cap button'),...$$('#go button')]]].map(([k,L])=>[k,L.filter(vis)]).filter(r=>r[1].length);
const home={top:L=>Math.max(0,L.findIndex(e=>e.matches('#steps .on'))),half:L=>L.findIndex(e=>e.classList.contains('on')),films:L=>L.findIndex(e=>e.classList.contains('on')),tabs:L=>Math.max(0,L.findIndex(e=>e.dataset.k===tabs.on)),cards:L=>Math.max(0,cards.doors?at.door||0:cards.i()),go:L=>S.page==='waves'?L.findIndex(e=>e.matches('.go')):L.length-1,deck:()=>0,slices:()=>S.way?cards.i():at.fork||0};
function put(row,i,quiet){if(row==='cards'&&S.page==='waves')row=S.way==='day'?'deck':'slices';const R=rows().find(r=>r[0]===row);if(!R)return;at={...at,row,i:Math.max(0,Math.min(R[1].length-1,i??home[row](R[1])))};if(row==='cards'&&cards.doors)at.door=at.i;if(row==='slices'&&!S.way)at.fork=at.i;paint();if(!quiet&&row==='cards')bring($('#rail'),R[1][at.i]);if(!quiet&&row==='tabs'){const s=$('#tabs .grp');if(s&&s.contains(R[1][at.i]))bring(s,R[1][at.i])}}
const here=()=>{const R=rows();return(R.find(r=>r[0]===at.row)||R.find(r=>r[0]==='cards')||R[0]||[0,[]])[1][at.i]};
function paint(){$$('.at').forEach(e=>e.classList.remove('at'));const e=here();if(e)e.classList.add('at');legend(e)}
function move(dx,dy){if(busy)return;snd.ev('ui');const R=rows(),r=Math.max(0,R.findIndex(x=>x[0]===at.row)),n=R[r][1].length;
 if(at.row==='slices'){const d=dx||(ask.tall?dy:0),i=at.i+d;if(d&&i>=0&&i<n){if(S.way)answer(i);return put('slices',i)}if(dx)return}
 if(dy){const q=R[r+dy];if(q)put(q[0]);return}if(at.row==='deck')return step(dx);if(at.row==='cards'&&at.i+dx>=n&&app.clientHeight<=520&&R[r+1])return put('go');if(at.row==='go'&&dx<0&&at.i===0&&app.clientHeight<=520&&S.page!=='waves')return put('cards',99);put(at.row,at.i+dx)}
// one quiet line that says what the button under your thumb does right now
function legend(e){const K=$('#keys');if(!e)return K.innerHTML='';const c=e.classList,on=c.contains('on'),A=key('Enter','A'),row=at.row,L=[];
 if(row==='deck')L.push(key('← →','swipe')+'Swipe',A+'This day');else if(row==='slices')S.way?L.push(key('← →','swipe')+'Choose',A+'This one'):L.push(A+'Open');else if(row==='cards')cards.doors?L.push(A+'Open'):e.getAttribute('aria-disabled')?L.push(e.querySelector('small').textContent):on?L.push(key('↓','down')+'Down to go on'):L.push(A+'Pick this');else if(row==='tabs'||row==='half'||row==='films')L.push(on?key('↓','down')+'Down to the cards':A+'Show this');else L.push(A+(e.getAttribute('aria-label')||[...e.childNodes].filter(n=>n.nodeType===3||!n.classList?.contains('sy')).map(n=>n.textContent).join('')).trim());
 if(tabs&&S.page!=='waves')L.push(key('Q','LB')+key('E','RB')+'Next group');K.innerHTML=L.map(x=>`<span>${x}</span>`).join('');sym()}

// pages
const ICON={day:'<svg viewBox="0 0 24 24"><rect x="3" y="7" width="13" height="13" rx="2"/><path d="M8 4h11a2 2 0 0 1 2 2v10"/></svg>',build:'<svg viewBox="0 0 24 24"><path d="M4 6h8M18 6h2M4 12h2M12 12h8M4 18h9M19 18h1"/><circle cx="15" cy="6" r="2.4"/><circle cx="9" cy="12" r="2.4"/><circle cx="16" cy="18" r="2.4"/></svg>'};
// the four things you can choose: the question, its short name, and the answers with a few words about each
const ASK={size:['How big are the waves?','Size'],kind:['How do they break?','Wave type'],weather:["What's the weather like?",'Weather'],time:['What time of day?','Time']};
const answers=t=>t==='size'?Object.entries(sizes()).map(([k,v])=>[k,v[0],v[2]||`About ${Math.round(v[1]*3.28)} feet tall`]):t==='kind'?Object.entries(KINDS).filter(([k])=>k!=='barrel'||!noBarrel()).map(([k,v])=>[k,v[0],v[2]]):t==='weather'?Object.entries(weathers()).map(([k,v])=>[k,v[0],v[1]]):Object.entries(TIMES).map(([k,v])=>[k,v,'']);
const asked=()=>Object.keys(ASK).filter(k=>!pool()||k!=='kind'),chosen=k=>answers(k).find(a=>a[0]===S[k])?.[1]||'';
const ask=makeAsk({el:$('#ask'),app,file,spare:n=>spare(n),xy,pick:(i,by)=>{if(busy||S.page!=='waves')return;if(!S.way){put('slices',i,1);return openWay(i?'build':'day')}if(by==='tap')snd.ev('ok');else snd.ev('ui');answer(i);put('slices')}});
const answer=i=>{const L=answers(S.part);if(!L[i]||L[i][0]===S[S.part])return;set(S.part,L[i][0]);PAGES.waves();steps()};
function openWay(w){if(w==='day'){if(S.mode!=='day')setDay(S.day)}else if(S.mode!=='build'){if(S.own)setOwn();else{S.mode='build';S.own=own();S.done=0}}S.way=w;S.part=w==='build'?'size':'';PAGES.waves();steps();put('cards')}
function question(k){S.part=k;S.said='';PAGES.waves();steps();put('cards')}
const WAYS={
 fork(){const P=pool(),n=Object.keys(days()).length,o=S.own||S;cards=null;buttons();
  ask.draw({id:'fork'+S.beach,doors:1,head:esc(place().name),title:'Choose your waves',i:-1,items:[{name:'Pick a day',sub:`${n} ready-made days. The size, the weather and the light are already set.`,imgs:[dayView(S.mode==='day'?S.day:BEACHES[S.beach].best)]},{name:'Build your own',sub:`Choose the size, ${P?'':'the wave, '}the weather and the time of day yourself.`,imgs:asked().map(k=>partView(k,P?{size:'medium',weather:'cloudy',time:'dusk'}[k]:{size:'head',kind:'roll',weather:'rain',time:'night'}[k]))}]})},
 // a ready-made day is a photo. What is in the middle is what you get, and there is nothing on it to change
 day(){const D=days(),L=Object.keys(D),items=L.map(k=>({name:D[k][0],img:dayView(k)}));cards={id:'deck',items,i:()=>L.indexOf(S.day),set:i=>{if(L[i]===S.day)return;setDay(L[i]);PAGES.waves();steps()}};
  ask.title(`${esc(place().name)}<span>${L.length} ready-made days</span>`,'Pick a day');$('#cap').textContent=[sizes()[S.size][0],...(pool()?[]:[KINDS[S.kind][0]]),weathers()[S.weather][0],TIMES[S.time]].map((t,i)=>i?low(t):t).join(', ');
  buttons(['Paddle out',ride,1],['Choose the surfer',next]);deck.open([S.beach,L.join()].join('|'),items,cards.i())},
 // one question, every answer side by side as a photo. The one that is open is the one you have. The line at the bottom fills in as you go
 build(){const Q=asked();if(!Q.includes(S.part))S.part=Q[0];const t=S.part,n=Q.indexOf(t),L=answers(t),last=n===Q.length-1;S.done=Math.max(S.done,n+1);
  cards={id:'ask',items:L,i:()=>L.findIndex(a=>a[0]===S[t]),set:answer};tabs={on:t,round:Q,set:question};
  ask.draw({id:[S.beach,t,L.map(a=>a[0])].join('|'),head:`Build your own<span>${n+1} of ${Q.length}</span>`,title:ASK[t][0],i:cards.i(),items:L.map(([k,name,sub])=>({name,sub,imgs:[partView(t,k)]}))});
  $('#said').textContent=S.said||(t==='kind'&&noBarrel()?(BEACHES[S.beach].open?'The waves here never barrel.':"Waist high waves don't barrel."):'');
  $('#cap').innerHTML=Q.map((k,i)=>i<S.done?`<button data-k="${k}" class="${k===t?'on':''}" aria-label="${ASK[k][1]}: ${esc(chosen(k))}">${esc(chosen(k))}</button>`:`<span>${ASK[k][1]}</span>`).join('');$$('#cap button').forEach(e=>e.onclick=()=>question(e.dataset.k));
  last?buttons(['Paddle out',ride,1],['Choose the surfer',next]):buttons(['Next',()=>question(Q[n+1]),1],...(S.done>=Q.length?[['Paddle out',ride]]:[]));ask.size()}};
const deck=makeDeck({el:$('#deck'),app,file,spare:n=>spare(n),views:VIEWS,xy,calm,step:i=>{if(!busy&&S.page==='waves'&&i!==cards.i()){snd.ev('ui');cards.set(i);put('deck')}}});
const PAGES={
 home(){behind('');const l=youAre();words(LOGO+(l?`<p class="here">You’re at <b>${G.place(l.at).name}</b><span>${G.where(l.at)}</span></p>`:''));drawTabs(null);buttons();drawCards({doors:1,items:[{name:'Play now',sub:'3 minutes at a surprise beach',cls:'play main'},{name:'Free surf',sub:'Pick the beach, the waves and the board',cls:'play'},...(l?[{name:'Go back out',sub:'At '+G.place(l.at).name,cls:'play pic',img:'b/'+homeOf(l)}]:[])],i:()=>-1,set:i=>{at.door=i;[playNow,()=>{S.stage='globe';show('where')},playLast][i]()}});films.go(films.i)},
 where(){const r=region();globe.wake();if(S.stage==='globe'){
   behind(globe.bad?r.pic:'');words(`<h1>${r.name}</h1><p>${r.line}</p>`);drawTabs(null);buttons([r.soon?'Coming later':r.beaches.length>1?'See the beaches':'Go to '+BEACHES[r.beaches[0]].name,next,1,r.soon]);
   drawCards({same:cards&&cards.id==='regions',id:'regions',items:REGIONS.map(x=>({name:x.name,sub:x.soon?'Coming next':x.beaches.length>1?x.beaches.length+' beaches':BEACHES[x.beaches[0]].name,img:x.pic,cls:x.soon?'soon':''})),i:()=>REGIONS.indexOf(region()),set:i=>pickRegion(REGIONS[i].k)})}
  else{const p=place();behind(beachView());words(`<h1>${esc(p.name)}</h1><p class="place">${p.place}</p><p class="note">${p.note}</p>${facts(p.f)}${best()}${p.two?`<div class="half"><button class="${S.half?'':'on'}">Reef</button><button class="${S.half?'on':''}">Beach break</button></div>`:''}`);
   $$('#copy .half button').forEach((b,i)=>b.onclick=()=>{S.half=i;PAGES.where();steps();put('half',i,1)});drawTabs(null);buttons(['Paddle out',ride],['Choose the waves',next,1]);
   drawCards({same:cards&&cards.id==='b-'+r.k,id:'b-'+r.k,items:r.beaches.map(k=>({name:esc(BEACHES[k].name),sub:BEACHES[k].place,img:'b/'+k})),i:()=>r.beaches.indexOf(S.beach),set:i=>{setBeach(r.beaches[i]);PAGES.where()}})}
  credit()},
 // first the two ways in, side by side. Then one of them, and only that one: its name stays at the top of the page the whole time
 waves(){const W=S.way;$('#copy').innerHTML='';drawTabs(null);$('#rail').innerHTML='';$('#cap').innerHTML='';$('#said').textContent='';data('way',W||'fork');behind(waveView());WAYS[W||'fork']();credit();setTimeout(()=>on&&S.page==='waves'&&figure.wake(),500)},
 surfer(){behind(waveView());if(figure.at)figure.dress();else figure.wake().then(()=>{if(S.page==='surfer'&&on)figure.enter()});const T=S.lookTab,again=()=>PAGES.surfer(),O=OUTFITS[S.who],swim=k=>k==='swim'||k==='mix',tone=k=>swim(k)?swim(S.set)?S.ink:'white':S.ink==='white'?'reef':S.ink,pick=(k,f)=>v=>{if(k==='set')S.ink=tone(v);S[k]=v;if(f)S[f]=true;again()}; // white is for swimwear
  const head={who:[WHO[S.who],'The same two surfers you see on the water. Drag to turn them.'],set:[O[S.set],'Any outfit, at every beach, in any weather.'],ink:[INKS[S.ink],O[S.set]+'.'],board:[BOARDS[S.board][0],BOARDS[S.board][1]],paint:[PAINTS[S.paint],`${BOARDS[S.board][0]}. ${app.dataset.kind==='pad'?'The right stick spins it, press it to flip.':app.dataset.kind==='touch'?'Drag to spin it, tap it to flip.':'Drag to spin it, click it to flip.'}`],stance:[STANCES[S.stance][0],STANCES[S.stance][1]],session:[SESSIONS[S.session][0],SESSIONS[S.session][1]]}[T];
  const G=[['who','Surfer'],['set','Outfit'],['ink','Color'],['board','Board'],['paint','Paint'],['stance','Stance'],['session','Session']];
  words(`<h1>${head[0]}</h1><p>${head[1]}</p>`);drawTabs({items:G,on:T,round:G.map(g=>g[0]),set:k=>{S.lookTab=k;cards=null;PAGES.surfer()}});buttons(['Paddle out',ride,1]);
  const id=['l',T,S.who,T==='ink'&&S.set,T==='set'&&S.ink,T==='paint'&&S.board,T==='board'&&S.paint].join(),R={
   who:()=>{const L=Object.keys(WHO);return{items:L.map(k=>({name:WHO[k],img:`t/face-${k}`,cls:'tall person'})),i:()=>L.indexOf(S.who),set:i=>{S.who=L[i];if(!OUTFITS[S.who][S.set]){const k=Object.keys(OUTFITS[S.who])[0];S.ink=tone(k);S.set=k}cards.id=['l','who',S.who,false,false,false,false].join();again()}}},
   set:()=>{const L=Object.keys(O);return{...choose(L,'set',pick('set','mine')),items:L.map(k=>({name:O[k],img:`t/${S.who}-${k}-${tone(k)}`,cls:'tall'}))}},
   ink:()=>{const L=Object.keys(INKS).filter(k=>k!=='white'||swim(S.set));return{...choose(L,'ink',pick('ink')),items:L.map(k=>({name:INKS[k],img:`t/${S.who}-${S.set}-${k}`,cls:'tall'}))}},
   board:()=>{const L=Object.keys(BOARDS);return{...choose(L,'board',pick('board','mineBoard')),items:L.map(k=>({name:BOARDS[k][0],img:`t/board-${k}-${S.paint}`,cls:'tall board'}))}},
   paint:()=>{const L=Object.keys(PAINTS);return{...choose(L,'paint',pick('paint')),items:L.map(k=>({name:PAINTS[k],img:`t/board-${S.board}-${k}`,cls:'tall board'}))}},
   stance:()=>{const L=Object.keys(STANCES);return{...choose(L,'stance',pick('stance')),items:L.map(k=>({name:STANCES[k][0],sub:k==='goofy'?'Right foot in front':'Left foot in front',img:`t/stance-${k}`,cls:'stance'}))}},
   session:()=>{const L=Object.keys(SESSIONS);return{...choose(L,'session',pick('session')),items:L.map(k=>({name:SESSIONS[k][0],svg:ART.session(k)}))}}};
  drawCards({...R[T](),same:cards&&cards.id===id,id});$('#rail').dataset.t='';},
};
// your score here, when there is one
const best=()=>{const t=G.best(spot());return t?`<p class="best">${t}</p>`:''};
const credit=()=>{const v=S.page==='where'?S.stage==='beaches'&&beachView():S.page==='waves'&&S.way&&waveView();$('#by').textContent=v?VIEWS[v]?VIEWS[v][1]:v.startsWith('b/')?G.by(v.slice(2)):'':'';cls('beaches',S.page==='where'&&S.stage==='beaches')};

const fork=()=>{at.fork=S.way==='build'?1:0;S.way=S.part='';PAGES.waves();steps();put('slices')};
function show(page){const from=S.page;if(from!==page&&from!=='surfer'&&page!=='surfer'){S.way=S.part='';at.fork=0}if(page!=='waves'){$('#cap').innerHTML=$('#said').textContent='';data('way','')}S.page=page;data('page',page);cards=null;if(page!=='surfer')figure.leave();if(page!=='home')films.stop();$('#by').textContent='';cls('beaches',false);PAGES[page]();steps();sign();put('cards');if(page==='where'&&S.stage==='globe'){if(from!=='where'){Object.assign(globe.V,globe.home());const r=region();if(from==='home'){globe.V.lat=r.look[0]+14;globe.V.lon=r.look[1]-70}globe.to(...r.look,from==='home'?1500:900)}globe.dirty=true}}
function steps(){const here_={where:0,waves:1,surfer:2}[S.page],L=[['Where','where'],['Waves','waves'],['Surfer','surfer']];
 $('#steps').innerHTML='';if(here_===undefined)return;L.forEach(([n,p],i)=>{const b=document.createElement('button');b.innerHTML=i<here_?(p==='waves'?(S.mode==='day'?days()[S.day][0]:'Your own'):esc(place().name)):n;b.className=i===here_?'on':'';b.disabled=i>here_&&S.page==='where'&&S.stage==='globe';b.onclick=()=>{if(i===here_){if(p==='waves'&&S.way)fork();return}if(p==='where')S.stage='beaches';show(p)};$('#steps').append(b)})}
function pickRegion(k){S.region=k;const r=region();if(r.beaches.length&&!r.beaches.includes(S.beach))setBeach(r.beaches[0]);PAGES.where();globe.to(...r.look)}

// down from the globe to the beach: the world grows under you and the picture opens where the pin was
let busy=false;
async function flyDown(then){busy=true;cls('fly',true);const at=BEACHES[S.beach].at,w=app.clientWidth,h=app.clientHeight,src=beachView();$('#copy').innerHTML='';if(globe.bad){S.stage='beaches';cards=null;cls('fly',false);busy=false;PAGES.where();steps();return put('cards')}load(src);
 const f=globe.to(...at,calm?1:1250,{x:w/2,y:h*.5,r:Math.max(w,h)*2.6});await wait(calm?0:760);await load(src);
 $('#pics').animate([{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(75% at 50% 50%)'}],{duration:calm?1:700,easing:'cubic-bezier(.5,0,.2,1)'});
 if(then==='waves')show('waves');else{S.stage='beaches';cards=null;PAGES.where();steps()}await f;await wait(200);cls('fly',false);busy=false}
const wait=t=>new Promise(r=>setTimeout(r,t));
function ride(){if(busy||(S.page==='where'&&S.stage==='globe'&&region().soon))return;const c=picked();S.last={};for(const k of KEEP)S.last[k]=S[k];save.set('menu',S.last);G.go(c)}
const playNow=()=>{if(!busy)G.now()};
// what you had last time, beach, waves, surfer and all
function recall(l){for(const k of KEEP)if(l[k]!==undefined)S[k]=l[k];if(!BEACHES[S.beach]||!G.open.includes(S.beach)){S.beach='pipeline';S.half=0;S.mode='day';S.day='barrels'}if(!OUTFITS[S.who])S.who='man';if(!OUTFITS[S.who][S.set])S.set=Object.keys(OUTFITS[S.who])[0];if(S.set!=='swim'&&S.set!=='mix'){if(!INKS[S.ink]||S.ink==='white')S.ink='reef'}else if(!INKS[S.ink]||!save.get('white',0))S.ink='white';save.set('white',1);if(!PAINTS[S.paint])S.paint='sunset';if(!BOARDS[S.board]){S.board='step';S.mineBoard=false}if(!SESSIONS[S.session])S.session='off';S.region=regionOf(S.beach);const b=S.board;if(S.mode==='day'||!sizes()[S.size]||!weathers()[S.weather]||!TIMES[S.time])setDay(S.day);else{set('kind',KINDS[S.kind]?S.kind:'peel');S.mode='build';S.own=own();S.done=4}S.said='';if(S.mineBoard)S.board=b}
function playLast(){const l=youAre();if(!l||busy)return;G.go(l)}
// only the main button goes on
function next(){if(busy)return;const r=region();if(S.page==='where'){if(S.stage==='globe'){if(!r.soon)flyDown('beaches')}else show('waves')}else if(S.page==='waves')show('surfer')}
function back(){if(busy)return;snd.ev('ui');if(S.page==='where'){if(S.stage==='beaches'){S.stage='globe';cards=null;Object.assign(globe.V,globe.home());if(region().beaches.includes(S.beach)){globe.V.lat=BEACHES[S.beach].at[0];globe.V.lon=BEACHES[S.beach].at[1]}globe.V.r*=2.4;PAGES.where();steps();put('cards');globe.to(...region().look,1000)}else show('home')}
 else if(S.page==='waves'){const Q=asked(),n=Q.indexOf(S.part);if(S.way==='build'&&n>0)return question(Q[n-1]);if(S.way)return fork();S.stage='beaches';show('where')}else if(S.page==='surfer')show('waves')}

// every way in ends in the same few moves
const group=d=>{if(busy)return;S.page==='home'?films.go(films.i+d):S.page==='where'&&S.stage==='beaches'&&place().two?half():turnTab(d)};
// the game's own pages open on top of these ones
const open=f=>()=>{if(!busy){snd.ev('ok');f()}};
const act={left:()=>move(-1,0),right:()=>move(1,0),up:()=>move(0,-1),down:()=>move(0,1),ok(){if(busy)return;const e=here();if(at.row==='deck'||at.row==='slices'&&S.way){snd.ev('ok');return put('go')}if(at.row==='slices'){snd.ev('ok');return openWay(at.i?'build':'day')}if(e)e.click()},back,prev:()=>group(-1),next:()=>group(1),
 go(){if(busy)return;if(S.page==='home'){const e=here();e&&e.click()}else ride()},music:open(G.songs),settings:open(G.settings),how:open(G.how),scores:open(G.scores)};
const half=()=>{S.half^=1;PAGES.where();steps()};
// a swipe on the picture picks the next one along
function step(d){if(S.page==='waves'){if(busy||!S.way)return;if(S.way==='day')return deck.by(d);answer(cards.i()+d);return put('slices')}if(busy||!cards||cards.doors||!cards.items.length)return;let i=cards.i();const n=cards.items.length;do i=S.page==='where'&&S.stage==='globe'?mod(i+d,n):i+d;while(cards.items[i]?.off);if(i<0||i>=n)return;cards.set(i);mark();put('cards')}
const kind=k=>{if(app.dataset.kind!==k){data('kind',k);if(k==='touch')inp.kind='touch';else if(k==='mouse'&&inp.kind==='touch')inp.kind='keys';sym();ver()}};
addEventListener('keydown',e=>{if(!on)return;if((e.key==='f'||e.key==='F')&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&S.page==='surfer'&&figure.solo){figure.bv.flip();e.preventDefault();inp.clear();return}if(e.key==='Tab')kind('keys');if(e.metaKey||e.ctrlKey||e.altKey)return;const k={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'ok',' ':'ok',Escape:'back',Backspace:'back',q:'prev',e:'next',p:'go',m:'music',o:'settings',h:'how',l:'scores',a:'left',d:'right',w:'up',s:'down'}[e.key.length===1?e.key.toLowerCase():e.key];if(!k)return;kind('keys');e.preventDefault();if(!e.repeat||['left','right','up','down'].includes(k))act[k]();inp.clear()});
addEventListener('keyup',e=>{if(on&&e.key===' ')e.preventDefault()});
// Tab walks the same buttons, so the highlight goes with it
roots[1].addEventListener('focusin',e=>{if(app.dataset.kind!=='keys'||!e.target.matches(':focus-visible'))return;for(const [r,L] of rows()){const i=L.indexOf(e.target);if(i>=0)return put(r,i)}});
$('#back').onclick=back;$('#music').onclick=act.music;$('#settings').onclick=act.settings;$('#how').onclick=act.how;$('#scores').onclick=act.scores;$('#full').onclick=e=>{e.currentTarget.blur();G.full()};
roots[1].addEventListener('pointerdown',e=>kind(e.pointerType==='touch'?'touch':'mouse'),true);
roots[1].addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.card,.go,#cap button,#tabs button,.half button,#steps button,#pins button'))snd.ev('ok')},true);
// the full screen button says what it does now, and is not there when the browser has no such thing
const sign=()=>{const t=G.fullSign();$('#full').hidden=!t;if(t){$('#full span').textContent=t;$('#full').setAttribute('aria-label',t)}};
const ver=()=>{$('#ver').innerHTML=`<span>A production by Nestflow AI</span><span>Version ${esc(G.version)}</span>${G.padSay()?`<span class="pd">${G.padSay()}</span>`:''}`};
let song_='';const song=()=>{const t=G.song();if(t!==song_){song_=t;$('#music>span').textContent=t}};

// swipe or drag on the picture: next card, turn the world, or turn the surfer
let grab=null;const stage=$('#stage');
stage.addEventListener('pointerdown',e=>{if(busy)return;const[x,y]=xy(e);grab={x,y,x0:x,t:performance.now(),lat:globe.V.lat,lon:globe.V.lon};try{stage.setPointerCapture(e.pointerId)}catch(_){}});
stage.addEventListener('pointermove',e=>{if(!grab)return;const[x,y]=xy(e),dx=x-grab.x,dy=y-grab.y;if(S.page==='where'&&S.stage==='globe'){const k=57/globe.V.r;globe.fly=null;globe.V.lon-=dx*k;globe.V.lat=Math.max(-70,Math.min(75,globe.V.lat+dy*k));globe.dirty=true}else if(S.page==='surfer'&&figure.api)figure.turn(dx*.009,dy*.009);grab.x=x;grab.y=y});
const drop=e=>{if(!grab)return;const g=grab,dx=xy(e)[0]-g.x0;grab=null;if(figure.solo&&e.type==='pointerup'&&S.page==='surfer'&&Math.abs(dx)<6&&performance.now()-g.t<300){figure.bv.flip();return}if(S.page==='where'&&S.stage==='globe'){if(Math.abs(dx)<6){globe.to(...region().look);return}let best=null,far=1e9;const fast=performance.now()-g.t<350,aim=globe.V.lon+(fast?-Math.sign(dx)*22:0);for(const r of REGIONS){const d=Math.abs(mod(r.look[1]-aim+180,360)-180)+Math.abs(r.look[0]-globe.V.lat)*.35;if(d<far){far=d;best=r}}if(fast&&best===region()){const i=REGIONS.indexOf(best);best=REGIONS[mod(i-Math.sign(dx),REGIONS.length)]}pickRegion(best.k);put('cards')}
 else if(S.page==='home'){if(Math.abs(dx)>40)films.go(films.i-Math.sign(dx))}else if(S.page!=='surfer'&&S.page!=='ride'&&Math.abs(dx)>40)step(-Math.sign(dx))};
stage.addEventListener('pointerup',drop);stage.addEventListener('pointercancel',()=>{grab=null});
let wheel=0;$('#rail').addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){$('#rail').scrollLeft+=e.deltaY}},{passive:true});
stage.addEventListener('wheel',e=>{const t=performance.now(),d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(d)<12||t-wheel<420)return;wheel=t;S.page==='home'?films.go(films.i+Math.sign(d)):S.page==='surfer'?figure.turn(d*.004):step(Math.sign(d))},{passive:true});

// game controller. The right stick turns the surfer
const held={};const now_=()=>{const p=inp.pad;if(!p||!p.buttons)return null;const B=i=>!!p.buttons[i]?.pressed,X=p.axes[0]||0,Y=p.axes[1]||0,side=Math.abs(X)>Math.abs(Y);return{left:B(14)||(side&&X<-.55),right:B(15)||(side&&X>.55),up:B(12)||(!side&&Y<-.55),down:B(13)||(!side&&Y>.55),ok:B(0),back:B(1),music:B(2),go:B(3)||B(9),prev:B(4),next:B(5),settings:B(8)}};
// a button that was already down when this page opened has done its work on the page before
const grip=()=>{const n=now_();if(n)for(const k in n)held[k]=n[k]?-1e9:0};
function pad(dt){const now=now_();if(!now)return;
 for(const k in now){if(!on)return;if(!now[k]){held[k]=0;continue}if(held[k]<0)continue;if(app.dataset.brand!==inp.brand){data('brand',inp.brand);sym()}kind('pad');const first=!held[k];held[k]=(held[k]||0)+dt;if(first)act[k]();else if(['left','right','up','down'].includes(k)&&held[k]>.42){held[k]-=.14;act[k]()}}
 if(!on||S.page!=='surfer'||!figure.at)return;const R=i=>{const v=inp.pad.axes[i]||0;return Math.abs(v)>.2?v:0},x=R(2),y=R(3),c=!!inp.pad.buttons[11]?.pressed;if(x||y&&figure.solo){kind('pad');figure.turn(x*dt*3,y*dt*3)}if(c&&!held.flip&&figure.solo){kind('pad');figure.bv.flip()}held.flip=c}

new ResizeObserver(()=>{if(!app.clientWidth||!app.clientHeight)return;fit();fitCards();if(!busy){Object.assign(globe.V,globe.home());globe.fly=null;const r=region();globe.V.lat=r.look[0];globe.V.lon=r.look[1];globe.dirty=true}if(S.page==='waves'){deck.size();ask.size();return}if(cards&&cards.items.length)mark(1)}).observe(app);
document.addEventListener('visibilitychange',()=>{if(on&&S.page==='home')document.hidden?films.stop():films.go(films.i)});
{const l=save.get('menu',null);if(l&&BEACHES[l.beach]&&G.open.includes(l.beach)){S.last=l;recall({...l})}else{/* the choices from before these menus */const g=G.first();recall({beach:g.at==='devsand'?'devereux':g.at,half:g.at==='devsand'?1:0,who:g.who,set:g.set,ink:g.ink,paint:g.paint,stance:g.foot,session:g.contest,mine:!!g.mine,day:BEACHES[g.at]&&BEACHES[g.at].best||'barrels'})}}
globe.pins();ver();films.start();
films.el[0].addEventListener('playing',()=>setTimeout(()=>globe.wake(),1500),{once:true});
return{
 // from the start, or back from one of the game's own pages to where you were
 open(){on=true;S.last=save.get('menu',null)||S.last;S.back=save.get('back',null);if(!S.back&&S.last)S.back=picked();busy=false;cls('fly',false);grip();kindNow();song();show('home')},
 again(){on=true;S.stance=G.foot();grip();kindNow();song();sign();ver();if(S.page==='home')films.go(films.i);else if(S.page==='surfer'){figure.enter();PAGES.surfer()}paint()},
 // one of the game's own pages is in front: hold still. close: into the water, nothing here may cost anything any more
 hold(){if(!on)return;on=false;films.stop();cls('held',true)},close(){on=false;films.stop();figure.leave();behind('');cls('held',false)},
 sign(){sign();ver()},get on(){return on},
 frame(dt){cls('held',!on);if(on)pad(dt);if(!on)return;if(S.page==='where'||app.classList.contains('fly'))globe.frame(performance.now());if(S.page==='surfer')figure.frame(dt);song()},
 // for the tests
 says,S,show,act,deck,ask,asked,answers,openWay,setOwn,films,globe,figure,next,setBeach,setDay,PAGES,rows,at:()=>at,put,busy:()=>busy,waveView,beachView,picked,roots,$,$$,data:{REGIONS,BEACHES,VIEWS,KINDS,SIZES,WEATHER,TIMES,OUTFITS,daysAt,sizesAt,set}};
function kindNow(){data('brand',inp.brand);if(inp.kind==='pad')kind('pad');else if(inp.kind==='touch')kind('touch');sym()}}
