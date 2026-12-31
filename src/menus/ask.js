// A question with every answer side by side, each one a tall slice of its own photo. The one you have is open and the others are narrow, so you always see all of them.
// On an upright phone the slices lie on top of each other. With doors it is two big photos to choose from
import {AT} from './deck.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function makeAsk({el,app,file,spare,xy,pick}){
const row=el.querySelector('#sl'),q=el.querySelector('.q');let id='',o=null,tall=false;
const title=(head,t)=>{q.children[0].innerHTML=head;q.children[1].textContent=t};
function draw(n){title(n.head,n.title);const same=n.id===id;o=n;id=n.id;
 if(!same){row.innerHTML='';n.items.forEach(c=>{const b=document.createElement('button');b.setAttribute('aria-label',c.name);b.innerHTML=`<span class="ph">${c.imgs.map(()=>'<img alt="" draggable="false">').join('')}</span><i></i><span class="big"><strong></strong><em></em></span><b class="tag"></b>`;b.querySelector('strong').textContent=b.querySelector('.tag').textContent=c.name;b.querySelector('em').textContent=c.sub||'';
  b.querySelectorAll('img').forEach((m,k)=>{const a=[].concat(AT[c.imgs[k]]??.5);m.style.objectPosition=`${a[0]*100}% 50%`;m.onload=()=>m.classList.add('in');m.onerror=()=>{m.onerror=null;m.src=spare(c.imgs[k])};m.src=file(c.imgs[k])});row.append(b)});row.classList.add('still');size();void row.offsetWidth;row.classList.remove('still')}
 else size()}
function size(){const W=app.clientWidth,H=app.clientHeight;if(!W||!H)return;tall=W/H<.8;app.style.setProperty('--head',app.querySelector('header').offsetHeight+'px');app.style.setProperty('--foot',app.querySelector('footer').offsetHeight+'px');if(!o||!row.clientWidth)return;
 const n=o.items.length,gap=W>1400?5:3,all=(tall?row.clientHeight:row.clientWidth)-gap*(n-1),thin=o.doors?all/n:tall?clamp(all*.5/(n-1),H<600?29:36,all/n):clamp(all*.46/(n-1),44,all/n*.8),open=o.doors?thin:all-thin*(n-1);row.classList.toggle('tall',tall);row.classList.toggle('doors',!!o.doors);row.classList.toggle('slim',!tall&&thin<150);
 [...row.children].forEach((b,i)=>{const on=i===o.i;b.classList.toggle('on',on);if(!o.doors)b.setAttribute('aria-pressed',on);b.style[tall?'height':'width']=(on?open:thin)+'px';b.style[tall?'width':'height']='';const w=b.querySelector('.ph');w.style[tall?'height':'width']=open+'px';w.style[tall?'width':'height']='';
  // the name is as big as its photo allows, and never cut
  const t=b.querySelector('strong'),room=(tall?row.clientWidth:open)-2*parseFloat(getComputedStyle(b.querySelector('.big')).left);b.querySelector('.big').style.width=room+'px';t.style.fontSize='100px';const need=t.scrollWidth/100,box=tall?open:row.clientHeight;t.style.fontSize=clamp(Math.min(room/need*.985,box*(o.doors?.15:tall?.3:.2)),20,o.doors?92:118)+'px'})}
let grab=null,moved=false;
row.addEventListener('pointerdown',e=>{if(e.button)return;const[x,y]=xy(e);grab={x,y};moved=false});
const drop=e=>{if(!grab||!o)return;const[x,y]=xy(e),dx=x-grab.x,dy=y-grab.y,d=Math.abs(dx)>Math.abs(dy)?dx:tall?dy:0;grab=null;if(Math.abs(d)<40||o.doors)return;moved=true;setTimeout(()=>{moved=false},60);const i=o.i-Math.sign(d);if(o.items[i])pick(i,'swipe')};
app.addEventListener('pointerup',drop);app.addEventListener('pointercancel',()=>{grab=null});
row.addEventListener('click',e=>{const b=e.target.closest('#sl>button');if(!b||moved)return;pick([...row.children].indexOf(b),'tap')});
let wheel=0;row.addEventListener('wheel',e=>{const t=performance.now(),d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(!o||o.doors||Math.abs(d)<12||t-wheel<420)return;wheel=t;const i=o.i+Math.sign(d);if(o.items[i])pick(i,'swipe')},{passive:true});
return{draw,size,title:(h,t)=>{title(h,t);id='';o=null;row.innerHTML='';size()},get tall(){return tall}}}
