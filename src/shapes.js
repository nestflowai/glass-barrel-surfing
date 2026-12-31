// Stones, weed and table coral for the sea floors, built here from a few numbers, so they add nothing to the size of the game.
// at.x is how open a spot is to the light, at.y how far along it is (the tip of a blade, the rim of a coral)
import * as T from 'three';
const rnd=s=>()=>{s=(s*1664525+1013904223)|0;return(s>>>0)/4294967296};
const geo=(p,at,ix)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('at',new T.BufferAttribute(new Uint8Array(at.map(v=>Math.max(0,Math.min(255,v*255)))),2,true));g.setIndex(ix);g.computeVertexNormals();return g};
// a stone: a ball pressed flat, with a few broken faces. Its underside sits in the ground
function stone(P,A,I,R,c,r,seg,rough){const[na,nb]=seg,b=P.length/3,ph=[R(),R(),R()].map(v=>v*6.28),ya=R()*6.28,cs=Math.cos(ya),sn=Math.sin(ya),cut=[0,1,2,3].map(()=>{const a=R()*6.28,y=R()*.9-.1,q=Math.sqrt(1-y*y);return[Math.cos(a)*q,y,Math.sin(a)*q,1-rough*(.25+.5*R())]});
 for(let j=0;j<=nb;j++){const v=j/nb*Math.PI,m=j===0||j===nb?1:na;for(let i=0;i<m;i++){const u=i/na*6.28318,s=Math.sin(v);let x=Math.cos(u)*s,y=Math.cos(v),z=Math.sin(u)*s;let k=1+rough*.22*(Math.sin(x*2.3+ph[0])+Math.sin(y*2.7+ph[1]+x)+Math.sin(z*2.5+ph[2]+y));for(const q of cut){const d=(x*q[0]+y*q[1]+z*q[2])*k;if(d>q[3])k*=q[3]/d}
  x*=r[0]*k;y*=r[1]*k;z*=r[2]*k;P.push(c[0]+x*cs-z*sn,c[1]+y,c[2]+x*sn+z*cs);A.push(.22+.78*Math.min(1,Math.max(0,(c[1]+y)/(r[1]*1.1)+.25)),R())}}
 const at=(j,i)=>j===0?b:j===nb?b+1+(nb-1)*na:b+1+(j-1)*na+(i%na);for(let j=0;j<nb;j++)for(let i=0;i<na;i++){const a=at(j,i),e=at(j,i+1),f=at(j+1,i),g=at(j+1,i+1);if(j)I.push(a,e,f);if(j<nb-1)I.push(e,g,f)}}
// one tone for each stone, not for each corner
const tone=(A,n0,t)=>{for(let i=n0;i<A.length;i+=2)A[i+1]=t};
const cobbles=l=>{const P=[],A=[],I=[],R=rnd(31),n=l?9:17;for(let i=0;i<n;i++){const a=i*2.39996,q=.105*Math.sqrt(i),s=.075+.085*R()*R()+(l?.02:0),n0=A.length;stone(P,A,I,R,[Math.cos(a)*q+.04*R(),s*.28,Math.sin(a)*q+.04*R()],[s*1.25,s*.72,s],l?[6,3]:[9,6],.35);tone(A,n0,R())}return geo(P,A,I)};
const boulder=l=>{const P=[],A=[],I=[],R=rnd(57);stone(P,A,I,R,[0,.16,0],[.52,.34,.42],l?[10,6]:[22,14],.75);tone(A,0,.3);if(!l)for(const[x,z,s]of[[.5,.2,.13],[-.42,.33,.16],[.1,-.47,.12]]){const n0=A.length;stone(P,A,I,R,[x,s*.3,z],[s*1.2,s*.75,s],[9,6],.5);tone(A,n0,R())}return geo(P,A,I)};
const slab=l=>{const P=[],A=[],I=[],R=rnd(91);for(const[x,y,z,a,b,h]of[[0,.05,0,.62,.40,.13],[.10,.17,-.05,.46,.30,.10],[-.34,.02,.26,.3,.22,.10]]){if(l&&x<0)break;const n0=A.length;stone(P,A,I,R,[x,y,z],[a,h,b],l?[9,4]:[18,8],.95);tone(A,n0,R())}return geo(P,A,I)};
// a blade: a strip that leaves the holdfast at a slant and bends over. ruf: how much its edges wave
function blade(P,A,I,R,o,az,el,L,w,n,bend,ruf,tone){const b=P.length/3,ph=R()*6.28,c=Math.cos(az),s=Math.sin(az),tw=(R()-.5)*1.2;let x=o[0],y=o[1],z=o[2],e=el;const k=ruf?3:2;for(let i=0;i<=n;i++){const t=i/n,wd=w*Math.pow(Math.sin(Math.PI*Math.min(.97,.10+.86*t)),.6)*(i===n?.35:1),h=az+1.5708+tw*t,hx=Math.cos(h),hz=Math.sin(h);
  for(let j=0;j<k;j++){const q=j/(k-1)*2-1,f=ruf*w*(q*q)*Math.sin(t*9+ph+q);P.push(x+hx*wd*q+c*-Math.sin(e)*f,y+Math.cos(e)*f,z+hz*wd*q+s*-Math.sin(e)*f);A.push(.25+.75*Math.min(1,t*1.3),tone*.35+.65*t)}
  if(i<n)for(let j=0;j<k-1;j++){const a=b+i*k+j;I.push(a,a+1,a+k,a+1,a+k+1,a+k)}x+=c*Math.cos(e)*L/n;z+=s*Math.cos(e)*L/n;y+=Math.sin(e)*L/n;e-=bend/n}}
const tuft=(seed,N,f)=>[0,1].map(l=>{const P=[],A=[],I=[],R=rnd(seed),n=N[l];for(let i=0;i<n;i++)f(P,A,I,R,i/n,l);return geo(P,A,I)});
export const shapes=()=>({cob:[0,1].map(cobbles),boulder:[0,1].map(boulder),slab:[0,1].map(slab),
 // kelp of the kind that grows low on the rock: one short stalk, broad straps that fall over
 kelp:tuft(5,[13,6],(P,A,I,R,u,l)=>blade(P,A,I,R,[0,.05+.22*R(),0],u*6.283*3+R(),1.35-.9*R(),.55+.4*R(),(.052+.03*R())*(l?1.35:1),l?6:9,2.0+R(),l?0:.55,R())),
 // surf grass: long, thin and combed over by the swell
 grass:tuft(6,[46,15],(P,A,I,R,u,l)=>blade(P,A,I,R,[(R()-.5)*.42,0,(R()-.5)*.34],-.4+(R()-.5)*1.7,1.45-.4*R(),.30+.30*R(),(.007+.004*R())*(l?2.6:1),l?3:5,1.3+.8*R(),0,R())),
 // bushy weed: many short forked fronds in a round tuft
 bush:tuft(7,[34,11],(P,A,I,R,u,l)=>{const az=u*6.283*5+R(),el=1.45-1.25*Math.sqrt(R()),L=.15+.12*R(),o=[Math.cos(az)*.05,0,Math.sin(az)*.05];blade(P,A,I,R,o,az,el,L,(.020+.014*R())*(l?2.3:1),l?2:3,.5,0,R());if(!l)for(const d of[-.5,.45])blade(P,A,I,R,[o[0]+Math.cos(az)*Math.cos(el)*L*.55,Math.sin(el)*L*.55,o[2]+Math.sin(az)*Math.cos(el)*L*.55],az+d,el+.15,L*.6,.017,2,.4,0,R())}),
 // table coral: a flat plate on a short foot, its rim growing outward
 table:[0,1].map(l=>{const P=[],A=[],I=[],R=rnd(9),n=l?12:30,ph=R()*6.28,rim=[...Array(n)].map((_,i)=>{const a=i/n*6.283;return .50*(1+.10*Math.sin(a*2+ph)+.07*Math.sin(a*3+1)+(l?0:.05*Math.sin(a*7+2)+.05*(R()-.5)))});
  const rings=[[0,.300,1,.2],[.45,.305,1,.35],[.82,.330,1,.6],[1,.345,1,1],[1.0,.322,.6,.9],[.6,.265,.25,.3],[.20,.16,.12,.1],[.17,-.05,.12,0]];
  rings.forEach(([q,y,ao,t],j)=>{for(let i=0;i<n;i++){const a=i/n*6.283,r=rim[i]*q;P.push(Math.cos(a)*r,y+(q>.3&&j<5?.018*Math.sin(a*2+ph)*q:0),Math.sin(a)*r);A.push(ao,t)}if(j)for(let i=0;i<n;i++){const p=(j-1)*n+i,k=(j-1)*n+(i+1)%n;I.push(p,k,p+n,k,k+n,p+n)}});
  // the short branches that stand up all over it
  const N=l?34:190,w=l?.030:.014;for(let i=0;i<N;i++){const a=i*2.39996,q=Math.sqrt((i+.5)/N)*.97,k=Math.floor((a%6.28318)/6.28318*n)%n,r=rim[k]*q,x=Math.cos(a)*r,z=Math.sin(a)*r,y=.298+.045*q*q+.018*Math.sin(a*2+ph)*q,h=(l?.030:.026)+.022*R(),b=P.length/3,o=.55*q;for(let j=0;j<3;j++){const u=j*2.0944+a;P.push(x+Math.cos(u)*w,y-.006,z+Math.sin(u)*w);A.push(.35,.05)}P.push(x+Math.cos(a)*h*o,y+h,z+Math.sin(a)*h*o);A.push(1,.95);for(let j=0;j<3;j++)I.push(b+j,b+3,b+(j+1)%3)}return geo(P,A,I)})});
