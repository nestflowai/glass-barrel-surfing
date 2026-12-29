import {SIGN} from './name.js';// The quiver. Sizes are real shapes: the step-up is a published stock size (a Pipeline shaper's 6'6" x 19 1/4 x 2 9/16, 32.2 liters), the others sit in the middle of
// the usual range for their type. n and t are the widths a foot from the nose and a foot from the tail, wp is how far the widest point sits from the tail, rk is nose and tail rocker. All in inches.
import * as T from 'three';
const IN=.0254;
export const BOARDS={
 short:{name:'Shortboard 6\'0"',L:72,W:18.75,D:2.375,vol:27.6,n:11.4,t:14.4,wp:.515,rk:[5.2,2.5],tail:'squash',fins:'thruster',p:1.25,rail:.62,turn:1.08,loose:.24,note:'6\'0" x 18 3/4" x 2 3/8", 28 liters. Quick and loose. At home from waist high to double overhead.'},
 step:{name:'Step-up 6\'6"',L:78,W:19.25,D:2.5625,vol:32.2,n:11.6,t:13.9,wp:.53,rk:[5.4,2.3],tail:'pin',fins:'thruster',p:1.22,rail:.60,turn:.99,loose:.05,note:'6\'6" x 19 1/4" x 2 9/16", 32 liters. Longer, for early drops and holding on in big barrels.'},
 fish:{name:'Fish 5\'8"',L:68,W:21,D:2.5,vol:34.5,n:16.2,t:16.4,wp:.54,rk:[3.4,1.5],tail:'swallow',fins:'keel',p:1.6,rail:.66,turn:.98,loose:.45,note:'5\'8" x 21" x 2 1/2", 35 liters. Flat and wide, so it flies in small waves and slides in big ones.'},
 long:{name:'Longboard 9\'2"',L:110,W:22.75,D:3,vol:70,n:18.2,t:14.8,wp:.51,rk:[4.4,3.2],tail:'square',fins:'single',p:2.1,rail:.72,turn:.60,loose:.30,note:'9\'2" x 22 3/4" x 3", 70 liters. Catches waves early and glides. Slow to turn, and the nose digs in if you stand up late.'}};
// which one a surfer would take down to the beach
export const FIT={small:'long',medium:'fish',big:'step',huge:'step'};
const herm=(P,x)=>{let i=0;while(i<P.length-2&&x>P[i+1][0])i++;const m=j=>j<=0?(P[1][1]-P[0][1])/(P[1][0]-P[0][0]):j>=P.length-1?(P[j][1]-P[j-1][1])/(P[j][0]-P[j-1][0]):(()=>{const a=(P[j][1]-P[j-1][1])/(P[j][0]-P[j-1][0]),b=(P[j+1][1]-P[j][1])/(P[j+1][0]-P[j][0]);return a*b<=0?0:2*a*b/(a+b)})();
 const [x0,y0]=P[i],[x1,y1]=P[i+1],h=x1-x0,t=(x-x0)/h,t2=t*t,t3=t2*t;return y0*(2*t3-3*t2+1)+m(i)*h*(t3-2*t2+t)+y1*(-2*t3+3*t2)+m(i+1)*h*(t3-t2)};
export function shapeOf(k){const B=BOARDS[k],L=B.L*IN,W=B.W*IN,D=B.D*IN,f=12/B.L,p=B.p,q=v=>Math.pow(v/B.W,p),tip={squash:6.2,pin:1.2,swallow:12.2,square:7.5}[B.tail];
 const P=[[0,q(tip)],[f,q(B.t)],[B.wp,1],[1-f,q(B.n)],[1,0]],wid=s=>W/2*Math.pow(Math.max(0,herm(P,Math.min(1,Math.max(0,s)))),1/p); // half width, s from the tail (0) to the nose (1)
 const rock=s=>B.rk[0]*IN*Math.pow(Math.max(0,(s-.46)/.54),2.35)+B.rk[1]*IN*Math.pow(Math.max(0,(.46-s)/.46),1.9),foil=s=>Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,s*.95+.025)))),B.fo||.52);
 // thickness across the board: full in the middle, thinner toward the rails; the dome is solved so the loft holds the stated liters
 let dome=.5;const vol=()=>{let v=0;for(let i=0;i<200;i++){const s=(i+.5)/200;v+=2*wid(s)*D*foil(s)*(1-dome*.62)*L/200}return v*1000};for(let i=0;i<30;i++)dome=Math.min(.95,Math.max(.02,dome+(vol()-B.vol)*.02));
 return{B,L,W,D,wid,rock,thk:s=>D*foil(s),dome,liters:vol(),deck:x=>{const s=x/L+.46;return rock(s)+D*foil(s)*.62}}}
const cache={};export const shape=k=>cache[k]||(cache[k]=shapeOf(k));
const ART={sunset:{base:'#f4efe2',ink:'rgba(40,30,32,.82)'},lagoon:{base:'#2f97a0',ink:'rgba(246,242,228,.92)'},classic:{base:'#f1ead6',c:['#16324c','#c4452c'],ink:'rgba(22,50,76,.9)'},night:{base:'#14161a',c:['#e9e4d6','#0f7f86'],ink:'rgba(236,232,220,.92)'}};
export function makeBoard(k,paint='sunset'){const S=shape(k),{B,L,W}=S,g=new T.BufferGeometry(),P=[],U=[],I=[],N=72,K=32,pw=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p);
 for(let i=0;i<=N;i++){const s=Math.min(.9992,i/N),w=Math.max(.0015,S.wid(s)),t=S.thk(s)+.003,y=S.rock(s);for(let j=0;j<K;j++){const a=j/K*6.2832,c=Math.cos(a),n=Math.sin(a),z=pw(c,B.rail)*w,e=Math.abs(z)/w;let x=(s-.46)*L;
   if(B.tail==='swallow'&&s<.10)x+=(1-s/.10)*.10*Math.max(0,1-e*1.7);
   const h=n>0?pw(n,.85)*t*.62*(1-S.dome*.62*c*c):pw(n,.7)*t*.38+.004*Math.cos(e*3.1);P.push(x,y+h,z);U.push(s,n>0?.5+z/W*.92:-1)}}
 for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*K+j,b=i*K+(j+1)%K;I.push(a,a+K,b,b,a+K,b+K)}
 const c0=P.length/3;P.push(-.46*L+(B.tail==='swallow'?.10:0),S.rock(0)+.006,0);U.push(0,.5);for(let j=0;j<K;j++)I.push(c0,j,(j+1)%K);
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 const cw=2048,ch=600,c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d'),A=ART[paint]||ART.sunset,X=s=>s*cw,Y=z=>ch*(.5+z/W*.92);let sd=k.length*7+3;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 x.fillStyle=A.base;x.fillRect(0,0,cw,ch);
 // a line that follows the outline, d meters in from the rail
 const inset=(d,a,b)=>{x.beginPath();for(const g of[1,-1])for(let i=0;i<=80;i++){const s=a+(b-a)*(g>0?i/80:1-i/80),z=g*Math.max(0,S.wid(s)-d);i||g<0?x.lineTo(X(s),Y(z)):x.moveTo(X(s),Y(z))}x.closePath()},fade=(a,b,...q)=>{const g=x.createLinearGradient(X(a),0,X(b),0);q.forEach(([p,c])=>g.addColorStop(p,c));return g};
 const fog=(a,n,col,al)=>{for(let i=0;i<n;i++){x.fillStyle=col;x.globalAlpha=al*rn();x.beginPath();x.arc(X(a+(rn()+rn()-1)*.10),rn()*ch,1+rn()*3,0,7);x.fill()}x.globalAlpha=1};
 if(paint==='lagoon'){ // resin poured by hand: darker where it pools, with lighter smoke pulled through it
  for(let i=0;i<150;i++){const a=rn()*cw,b=rn()*ch,r=60+rn()*220,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,rn()<.55?'rgba(8,74,92,.17)':'rgba(130,214,206,.15)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r)}
  x.lineCap='round';for(let i=0;i<34;i++){let a=rn()*cw,b=rn()*ch,h=rn()*.8-.4;x.strokeStyle=rn()<.6?'rgba(196,240,232,.10)':'rgba(4,50,66,.12)';x.lineWidth=5+rn()*20;x.beginPath();x.moveTo(a,b);for(let q=0;q<16;q++){h+=(rn()-.5)*.9;h*=.9;a+=34*Math.cos(h);b+=34*Math.sin(h);x.lineTo(a,b)}x.stroke()}
  inset(.030,.004,.985);x.strokeStyle='rgba(244,240,226,.95)';x.lineWidth=5;x.stroke()}
 else if(paint==='classic'){inset(.026,.004,.985);x.strokeStyle=A.c[0];x.lineWidth=9;x.stroke();inset(.036,.004,.985);x.strokeStyle=A.c[1];x.lineWidth=3;x.stroke();x.fillStyle=A.c[0];x.fillRect(X(.715),0,X(.016),ch);x.fillStyle=A.c[1];x.fillRect(X(.737),0,X(.005),ch)}
 else if(paint==='night'){x.fillStyle='#1c1f23';for(let i=0;i<cw;i+=12)for(let q=(i/12%2)*6;q<ch;q+=12)x.fillRect(i,q,6,6);x.fillStyle=A.c[0];x.beginPath();x.moveTo(X(.60),ch);x.lineTo(X(.70),0);x.lineTo(X(.712),0);x.lineTo(X(.612),ch);x.fill();x.fillStyle=A.c[1];x.beginPath();x.moveTo(X(.62),ch);x.lineTo(X(.72),0);x.lineTo(X(.80),0);x.lineTo(X(.70),ch);x.fill()}
 else{x.fillStyle=fade(.50,1,[0,'rgba(248,196,84,0)'],[.16,'#f8c454'],[.46,'#f08a30'],[.78,'#df4526'],[1,'#a81f2c']);x.fillRect(X(.5),0,X(.5),ch);fog(.555,900,'#f8c454',.8);x.fillStyle=fade(0,.16,[0,'#a81f2c'],[.55,'#e8742c'],[1,'rgba(248,196,84,0)']);x.fillRect(0,0,X(.16),ch);inset(.022,.004,.985);x.strokeStyle='rgba(38,30,34,.85)';x.lineWidth=2.5;x.stroke()}
 // the wooden stringer, and the name of the game where a shaper signs
 x.fillStyle=paint==='night'?'rgba(170,40,36,.9)':'rgba(120,88,52,.70)';x.fillRect(0,ch/2-3,cw,6);x.fillStyle=paint==='night'?'rgba(255,240,205,.35)':'rgba(255,240,205,.30)';x.fillRect(0,ch/2-1,cw,1.5);
 x.save();x.translate(X(k==='long'?.62:.66),ch/2);x.scale(1,-1);x.rotate(Math.PI/2);x.font='italic 700 74px Georgia,"Times New Roman",serif';x.textAlign='center';x.fillStyle=A.ink;x.fillText(SIGN,0,-26);x.restore();
 // the grip pad: grooved foam in three pieces with a kick at the tail
 if(k!=='long'){const a=X(.045),w=X(.155),kick=X(.030);for(const[z,h]of[[ch*.215,ch*.175],[ch*.410,ch*.180],[ch*.610,ch*.175]]){x.fillStyle='#15171a';x.beginPath();x.roundRect(a,z,w,h,14);x.fill();for(let i=0;i<w/11;i++){x.fillStyle=i%2?'rgba(255,255,255,.075)':'rgba(0,0,0,.35)';x.fillRect(a+4+i*11,z+5,6,h-10)}x.fillStyle='rgba(120,126,134,.45)';x.fillRect(a+3,z+6,kick,h-12)}}
 // wax: small bumps, thick where the feet and chest go, rubbed gray
 for(let i=0;i<7600;i++){const s=(k==='long'?.16:.22)+rn()*(k==='long'?.66:.46),z=(rn()+rn()-1)*.82*S.wid(s),al=.07+rn()*.20;x.fillStyle=rn()<.18?`rgba(176,168,150,${al*.8})`:`rgba(255,253,246,${al})`;x.beginPath();x.arc(X(s),Y(z),1.2+rn()*3.4,0,7);x.fill()}
 const tx=new T.CanvasTexture(c);tx.wrapT=T.RepeatWrapping;tx.repeat.y=-1;tx.offset.y=1;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const G=new T.Group();G.add(new T.Mesh(g,new T.MeshPhysicalMaterial({map:tx,roughness:.46,specularIntensity:.40,clearcoat:.42,clearcoatRoughness:.12,side:T.DoubleSide})));
 const fm=new T.MeshPhysicalMaterial({color:0x14343c,roughness:.25,side:T.DoubleSide}),sh=new T.Shape();
 if(B.fins==='keel'){sh.moveTo(.06,0);sh.quadraticCurveTo(-.02,-.10,-.17,-.125);sh.quadraticCurveTo(-.13,-.05,-.15,0)}else{sh.moveTo(0,0);sh.quadraticCurveTo(-.04,-.09,-.115,-.115);sh.quadraticCurveTo(-.085,-.05,-.10,0)}
 const tl=-.46*L,F={thruster:[[tl+.29,1,1],[tl+.29,-1,1],[tl+.11,0,.95]],keel:[[tl+.25,1,1],[tl+.25,-1,1]],single:[[tl+.36,0,2.05]]}[B.fins];
 for(const[fx,sd,sc]of F){const s=fx/L+.46,f=new T.Mesh(new T.ShapeGeometry(sh,8),fm);f.position.set(fx,S.rock(s),sd*(S.wid(s)-.032));f.scale.setScalar(sc);f.rotation.x=-sd*.12;G.add(f)}
 G.traverse(o=>{o.castShadow=o.receiveShadow=true});G.userData.tx=tx;return G}
