// A row of photos you swipe through, each as tall as the window. The one in the middle is the one you have, and the edge of the next one shows on both sides.
// It follows the finger or the mouse, and settles on a photo when you let go
const mod=(a,b)=>((a%b)+b)%b,px=x=>{const r=self.devicePixelRatio||1;return Math.round(x*r)/r};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// where the best part of a photo is, from left (0) to right (1), and how much closer to show it. Anything not listed: the middle, as it is
export const AT={'day/barrels':.6,'day/clean':[.76,1.55],'day/long':.48,'day/rollers':.62,'day/storm':.6,'kind/barrel':.52,'kind/roll':.42,'pool/blue':.4,'pool/chest':.42,'pool/cloudy':.4,'pool/glass':.45,'pool/gold':.55,'pool/snow':.4,'r/caribbean':.4,'size/double':[.42,1.2],'size/head':.6,'size/over':.46,'size/triple':.38,'size/waist':.66,'time/dusk':.64,'time/midday':.55,'time/morning':.63,'time/night':.55,'weather/cloudy':.45,'weather/glassy':.62,'weather/storm':.68};
const best=(p,n)=>{const a=[].concat(AT[n]??.5);p.f=a[0];p.z=a[1]||1};
export function makeDeck({el,app,file,spare,views,xy,calm,step}){
let id='',L=[],P=[],i=0,pos=0,run=0,last=0,v=0,W=1,H=1,cw=1,gap=3,grab=null;
function size(){W=app.clientWidth;H=app.clientHeight;if(!W||!H)return;cw=Math.round(W/H<.8?W*.84:Math.min(W*.742,H*1.9));gap=W>1400?5:3;for(const p of P)p.e.style.width=cw+'px';const e=(W-cw)/2;app.style.setProperty('--dl',e+'px');app.style.setProperty('--dw',cw+'px');fit();draw()}
// the name is as big as fits: the longest word of the row on one line, two lines at most
function fit(){const foot=app.querySelector('footer').offsetHeight;app.style.setProperty('--foot',foot+'px');if(!P.length)return;for(const p of P)p.t.style.fontSize='';let k=1;for(const p of P){const w=p.t.clientWidth;if(p.t.scrollWidth>w)k=Math.min(k,w/(p.t.scrollWidth+2))}const max=(H-foot)*.42;for(const p of P){const h=p.t.scrollHeight*k;if(h>max)k*=Math.max(.5,max/h)}if(k<1){const f=parseFloat(getComputedStyle(P[0].t).fontSize)*k;for(const p of P)p.t.style.fontSize=f+'px'}}
const real=k=>mod(k,L.length);
function draw(){const N=P.length;P.forEach((p,n)=>{const d=N>2?mod(n-pos+N/2,N)-N/2:n-pos,far=Math.abs(d);if(far>1.7){if(!p.off){p.off=true;p.e.style.visibility='hidden'}if(far<3)want(p);return}if(p.off!==false){p.off=false;p.e.style.visibility=''}want(p);
 p.e.style.transform=`translate3d(${px((W-cw)/2+d*(cw+gap))}px,0,0)`;
 // the photo slides a little inside its frame, so the edge you see of the next one shows its best part and not an empty corner
 const r=p.r||1.5,iw=Math.ceil(Math.max(cw,H*r*p.z)),sp=iw-cw,f=sp?clamp((iw*p.f-cw/2)/sp,0,1):0,to=d>0?clamp((iw*p.f-W*.06)/Math.max(1,sp),0,1):clamp((iw*p.f-cw+W*.06)/Math.max(1,sp),0,1),u=Math.min(1,far);
 p.i.style.width=iw+'px';if(p.z>1){p.i.style.height=p.z*100+'%';p.i.style.top=(1-p.z)*100+'%'}else p.i.style.height=p.i.style.top='';p.i.style.transform=`translate3d(${px(-sp*(f+(to-f)*u))}px,0,0)`;p.s.style.opacity=.5*u;p.t.style.opacity=clamp(1-far*1.8,0,1);p.b.style.opacity=clamp(far*1.8-.8,0,1)*(W>520?1:0);p.b.className=d>0?'side r':'side l';p.e.classList.toggle('now',far<.5)})}
function want(p){if(p.i.src)return;p.i.onload=()=>{p.r=p.i.naturalWidth/p.i.naturalHeight||1.5;p.i.classList.add('in');draw()};p.i.onerror=()=>{p.i.onerror=null;p.i.src=spare(p.o.img)};p.i.src=file(p.o.img)}
// a spring, so a quick flick and a slow drag both land softly
function go(){if(run)return;last=performance.now();run=requestAnimationFrame(tick)}
function tick(t){let dt=Math.min(.05,(t-last)/1000);last=t;if(grab){run=0;return}if(calm){pos=i;v=0}else for(;dt>0;dt-=.008){const h=Math.min(dt,.008);v+=((i-pos)*210-v*26)*h;pos+=v*h}if(Math.abs(i-pos)<.0008&&Math.abs(v)<.01){pos=i;v=0;run=0}else run=requestAnimationFrame(tick);draw()}
function open(k,items,n){el.setAttribute('aria-label',items[n]?items[n].name:'');if(k!==id||L.length!==items.length){id=k;L=items;el.innerHTML='';P=(items.length===2?[...items,...items]:items).map(o=>{const e=document.createElement('div');e.className='day';e.setAttribute('aria-hidden',true);e.innerHTML='<img alt="" draggable="false"><i></i><u></u><strong></strong><b class="side"></b>';const[a,,s,t,b]=e.children;t.textContent=b.textContent=o.name;a.style.objectPosition=`50% ${views[o.img]?views[o.img][0]:50}%`;el.append(e);const p={o,e,i:a,s,t,b};best(p,o.img);return p});i=pos=n;v=0;size();el.classList.remove('new');void el.offsetWidth;el.classList.add('new')}
 else{L=items;P.forEach((p,q)=>{const o=items[q%items.length];if(o.img!==P[q].o.img){P[q].i.removeAttribute('src');best(P[q],o.img)}P[q].o=o});const m=L.length;i+=mod(n-i+Math.floor(m/2),m)-Math.floor(m/2);fit();calm?(pos=n,draw()):go()}}
el.addEventListener('pointerdown',e=>{if(e.button)return;const[x]=xy(e);grab={x,p:pos,t:performance.now(),lx:x,lt:performance.now(),vx:0,far:0};try{el.setPointerCapture(e.pointerId)}catch{}});
el.addEventListener('pointermove',e=>{const[x]=xy(e);if(!grab){el.style.cursor=L.length>1&&(x<(W-cw)/2||x>(W+cw)/2)?'pointer':P.length>1?'grab':'';return}const t=performance.now(),dx=x-grab.x;grab.far=Math.max(grab.far,Math.abs(dx));if(t>grab.lt){grab.vx=.6*grab.vx+.4*(x-grab.lx)/(t-grab.lt);grab.lx=x;grab.lt=t}if(grab.far<5)return;const q=dx/(cw+gap);pos=grab.p-(L.length>1?q:q*.3);el.style.cursor='grabbing';draw()});
// n counts on past the end. The menus only hear which photo it is
const turn=n=>{if(n===i)return;i=n;step(real(n))};
const drop=e=>{if(!grab)return;const g=grab,[x]=xy(e);grab=null;el.style.cursor='';let n=i;if(e.type==='pointercancel'){go();return}
 if(g.far<5)n=x<(W-cw)/2?i-1:x>(W+cw)/2?i+1:i;else{const s=performance.now()-g.lt>90?0:g.vx;n=Math.round(pos);if(n===Math.round(g.p)&&Math.abs(s)>.25)n-=Math.sign(s);v=-s*1000/(cw+gap)}
 if(L.length<2)n=i;turn(n);go()};
el.addEventListener('pointerup',drop);el.addEventListener('pointercancel',drop);
// the browser makes no gesture of its own out of a swipe. Without this, a tap right after quick swipes could get lost
el.addEventListener('touchstart',e=>e.cancelable&&e.preventDefault(),{passive:false});
let wheel=0;el.addEventListener('wheel',e=>{const t=performance.now(),d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(d)<12||t-wheel<420)return;wheel=t;if(L.length>1)turn(i+Math.sign(d))},{passive:true});
return{open,size,by:d=>{if(L.length>1)turn(i+d)},step:n=>turn(i+n-real(i)),get i(){return real(i)},get pos(){return pos},get P(){return P}}}
