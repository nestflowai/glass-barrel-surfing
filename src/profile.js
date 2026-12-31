// The shape of a plunging wave, cut across the crest.
// Units: heights of the wave (H = 1), time in sqrt(H/g). +z points to shore, y is up, z = 0 is the crest line.
// a  = how long ago this slice of the wave broke (negative: it hasn't yet)
// The lip is a jet: water leaves the crest at LIPV and falls under gravity, so its curve is a real parabola.
const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// the lip does not appear in one moment: the crest leans forward a little before it lets go, slowly at first
const EASE=1;export const lean=a=>a<=-EASE?0:a>=EASE?a:(a+EASE)*(a+EASE)/(4*EASE);
export const LIPV=1.0,LIPVY=.16,TLAND=LIPVY+Math.sqrt(LIPVY*LIPVY+2*1.02);
export const AMIN=-7,AMAX=13,NA=256,NU=200;
// u rows: 0..R1 flat water in front, ..R2 face, ..R3 ceiling, ..R4 tip, ..R5 top of the lip, ..1 back
export const R=[0,.17,.50,.65,.68,.82,1];
const bez=(p,t)=>{const s=1-t,a=s*s*s,b=3*s*s*t,c=3*s*t*t,d=t*t*t;return[a*p[0][0]+b*p[1][0]+c*p[2][0]+d*p[3][0],a*p[0][1]+b*p[1][1]+c*p[2][1]+d*p[3][1]]};
export const FRONT=60,BACK=60;
let WALL=0; // 1 = a machine's wave: the swell line stands up long before it breaks, and stays up
let FAT=0,THICK=1,CAST=1; // 0 = throws a hollow barrel, 1 = the top crumbles down a long soft wall
export function slice(a,o){ // -> arrays z,y for NU rows
 const w=WALL,h=mix(mix(.30,.88,w),1,ss(mix(-6.5,-7,w),mix(-.25,-2.6,w),a)),br=ss(-1.6,.1,a),t=mix(cl(lean(a),0,TLAND),cl(a,0,TLAND),w),open=ss(mix(-.9,0,w),mix(.8,.5,w),a);
 const col=ss(TLAND+1.0,TLAND+3.4,a),bore_=ss(mix(TLAND+.8,mix(.15,.25,w),FAT),mix(TLAND+3.6,mix(3.4,2.7,w),FAT),a),decay=mix(1,.55,ss(TLAND+2,AMAX,a));
 const crest=[0,h];
 const zt=mix(2.9,mix(1.62,2.0,FAT),ss(mix(-3.5,-6.5,w),mix(.6,.2,w),a)),yt=mix(-.02,-.10-.17*ss(1.22,1.62,THICK),br); // a very heavy wave sucks the water in front of it below sea level
 // lip root and thickness
 const th0=mix(.0,.20*THICK,open)*(1-.35*FAT),len=t*(1-.80*FAT);
 const top=s=>[LIPV*CAST*s,h+LIPVY*s-.5*s*s];           // jet centre-top, s = seconds since that water left the crest
 const thick=f=>th0*(1-mix(.80,.52,w)*Math.pow(f,.8))*(1-.0*f)+.002+.010*open;
 const nrm=s=>{const x=LIPV*CAST,y=LIPVY-s,l=Math.hypot(x,y);return[-y/l,x/l]};
 const under=f=>{const s=f*len,p=top(s),n=nrm(s),k=thick(f);return[p[0]-n[0]*k,p[1]-n[1]*k]};
 const Rr=under(0);
 // direction at the root: before breaking the face runs into a rounded crest, after it curls over
 const steep=ss(mix(-4,-7,w),mix(0,-.5,w),a);
 const P0=[zt,yt],P1=[mix(1.75,mix(.28,.80,FAT),steep),mix(-.02,-.20,br)],P2=[mix(.75,mix(-.52,.06,FAT),ss(mix(-2.2,-4.2,w),mix(.55,.45,w),a)),mix(h*.98,h*mix(.70,.80,FAT),ss(mix(-1.2,-2.2,w),.5,a))],P3=Rr;
 for(let i=0;i<NU;i++){const u=i/(NU-1);let p;
  if(u<R[1]){const f=1-u/R[1];p=[zt+FRONT*Math.pow(f,2.6)+f*1.1,mix(yt,0,ss(0,.16,f))];p[1]=yt*Math.exp(-Math.pow((p[0]-zt)/1.6,2))}
  else if(u<R[2]){const f=(u-R[1])/(R[2]-R[1]);p=bez([P0,P1,P2,P3],f)}
  else if(u<R[3]){const f=(u-R[2])/(R[3]-R[2]);p=under(f)}
  else if(u<R[4]){const f=(u-R[3])/(R[4]-R[3]),s=len,q=top(s),n=nrm(s),k=thick(1),b=under(1),an=f*Math.PI,m=[(q[0]+b[0])/2,(q[1]+b[1])/2],fw=[n[1],-n[0]];p=[m[0]-n[0]*k/2*Math.cos(an)+fw[0]*k*.8*Math.sin(an),m[1]-n[1]*k/2*Math.cos(an)+fw[1]*k*.8*Math.sin(an)]}
  else if(u<R[5]){const f=1-(u-R[4])/(R[5]-R[4]);p=top(f*len)}
  else{const f=(u-R[5])/(1-R[5]),z=-BACK*Math.pow(f,2.2)-f*.6,w=mix(1.9,1.25,br);p=[z,h/Math.pow(1+Math.pow(-z/w,2.1),1.05)]}
  // collapse: everything in front of the crest sinks into a rolling pile of whitewater
  // a soft wave does not fold up all at once: the white water starts at the top and slides down the face
  const bore=FAT>0&&!w&&u>R[1]&&u<R[2]?ss(mix(TLAND+.8,.15,FAT),mix(TLAND+3.6,3.4,FAT),a-FAT*1.5*(R[2]-u)/(R[2]-R[1])):u<=R[1]&&FAT>0&&!w?ss(mix(TLAND+.8,.15,FAT),mix(TLAND+3.6,3.4,FAT),a-FAT*1.5):bore_;
  if(bore>0){let zz,yy;const H=.72*decay;
   const pile=z=>{const f=1.85+.5*bore;return z>0?H*Math.pow(cl(1-Math.pow(cl(z/f),2.6)),.55):0};
   if(u>=R[4]&&u<R[5]){const f=1-(u-R[4])/(R[5]-R[4]);zz=f*(1.85+.5*bore);yy=Math.max(pile(zz),-.02);yy=mix(h*decay*.86,yy,ss(0,.35,f))}
   else if(u>=R[5]){zz=p[0];yy=p[1]*decay*.86}
   else if(u>=R[1]){const f=(u-R[1])/(R[4]-R[1]);zz=mix(zt,1.85+.5*bore,ss(0,1,f));yy=mix(yt,-.04,f)}
   else{zz=p[0];yy=p[1]}
   p=[mix(p[0],zz,bore),mix(p[1],yy,bore)]}
  o[i*2]=p[0];o[i*2+1]=p[1]}
 return o}
// table over (a,u): z, y, arc length from the trough, thickness of water behind the surface
export function table(fat,thick,cast,wall=0){const j=tableJob(fat,thick,cast,wall);let r;while(!(r=j.next()).done);return r.value}
export function*tableJob(fat=0,thick=1,cast=1,wall=0){FAT=fat;THICK=thick;CAST=cast;const pos=new Float32Array(NA*NU*4),o=new Float32Array(NU*2),rows=[];
 for(let j=0;j<NA;j++){const a=AMIN+(AMAX-AMIN)*j/(NA-1);FAT=fat;THICK=thick;CAST=cast;WALL=wall;rows.push(slice(a,new Float32Array(NU*2)));if(j%4===3)yield}
 // a little smoothing along u rounds the joins
 for(let j=0;j<NA;j++){const r=rows[j];for(let k=0;k<(wall?3:6);k++){o.set(r);for(let i=1;i<NU-1;i++)for(let c=0;c<2;c++)r[i*2+c]=o[i*2+c]*.5+.25*(o[i*2-2+c]+o[i*2+2+c])}}
 const iT=Math.round(R[1]*(NU-1));
 for(let j=0;j<NA;j++){const r=rows[j],s=new Float32Array(NU);for(let i=1;i<NU;i++)s[i]=s[i-1]+Math.hypot(r[i*2]-r[i*2-2],r[i*2+1]-r[i*2-1]);
  // measure from the far front so that water in front keeps its place
  const s0=s[iT]-(0);
  for(let i=0;i<NU;i++){const k=(j*NU+i)*4;pos[k]=r[i*2];pos[k+1]=r[i*2+1];pos[k+2]=i/(NU-1)<(R[3]+R[4])/2?s[i]-s0-r[iT*2]:s[i]-s[NU-1]-r[(NU-1)*2];
   // thickness: distance to the other side of the sheet, looking from the surface into the water
   let d=9;const z=r[i*2],y=r[i*2+1],u=i/(NU-1);if(u>R[1]*.9){for(let q=0;q<NU;q+=1){const v=q/(NU-1);const other=u<R[4]-.015?v>R[4]+.01:v<R[3]-.02&&v>R[1];if(!other)continue;const e=Math.hypot(r[q*2]-z,r[q*2+1]-y);if(e<d)d=e}}
   pos[k+3]=Math.min(d,3)}
  // front and back are measured from their own ends, so they do not meet at the crest. Over the back that difference is let out little by little:
  // otherwise the water skips under a surfer the moment a crest passes
  let c=0;while(c/(NU-1)<(R[3]+R[4])/2)c++;const a_=AMIN+(AMAX-AMIN)*j/(NA-1),q=Math.min(1,Math.max(0,(a_+.3)/1.5)),w=1-q*q*(3-2*q),e=w*Math.min(.9,pos[(j*NU+c-1)*4+2]-pos[(j*NU+c)*4+2]);
  for(let i=c;i<NU;i++){const k=(j*NU+i)*4,b=Math.min(1,Math.max(0,-pos[k]/12));pos[k+2]+=e*(1-b*b*(3-2*b))}yield}
 const v=yield*vis(rows);if(wall)soften(v);return{pos,vis:v}}
// on a face this clean the edge of the lip's shade has to be soft, or its steps show
function soften(v){const o=new Float32Array(v.length);for(let k=0;k<2;k++){for(const[st,n,lim,ot]of[[NU*4,7,NA,NU],[4,6,NU,NA]]){o.set(v);const os=st===4?NU*4:4;for(let q=0;q<ot;q++)for(let i=0;i<lim;i++)for(let c=0;c<2;c++){let s=0,w=0;for(let d=-n;d<=n;d++){const i2=i+d;if(i2<0||i2>=lim)continue;const g=n+1-Math.abs(d);s+=o[q*os+i2*st+c]*g;w+=g}v[q*os+i*st+c]=s/w}}}}
// how much sky each point sees (x), and the angle above the horizon toward shore where the lip starts to cover it (y)
function*vis(rows){const v=new Float32Array(NA*NU*4),K=20;
 for(let j=0;j<NA;j++){const r=rows[j];for(let i=0;i<NU;i++){const k=(j*NU+i)*4,u=i/(NU-1);v[k]=1;v[k+1]=3.2;if(u<R[1]*.7||u>R[5])continue;
  const z=r[i*2],y=r[i*2+1],i0=Math.max(1,i-1),i1=Math.min(NU-1,i+1);let tz=r[i1*2]-r[i0*2],ty=r[i1*2+1]-r[i0*2+1];const l=Math.hypot(tz,ty)||1;tz/=l;ty/=l;const nz=-ty*-1,ny=-tz; // outward normal
  let open=0,tot=0,first=3.2;for(let q=0;q<K;q++){const an=(q+.5)/K*Math.PI,dz=Math.cos(an),dy=Math.sin(an),nd=Math.max(0,dz*nz+dy*ny)+.15;tot+=nd;let hit=false;
   for(let e=Math.round(R[1]*NU);e<Math.round(R[5]*NU);e+=2){if(Math.abs(e-i)<4)continue;const az=r[e*2]-z,ay=r[e*2+1]-y,bz=r[e*2+4]-r[e*2],by=r[e*2+5]-r[e*2+1],D=dz*-by+dy*bz;if(Math.abs(D)<1e-9)continue;const t=(az*-by+ay*bz)/D,s=(dz*ay-dy*az)/D;if(t>.03&&s>=0&&s<=1){hit=true;break}}
   if(hit){if(first>3.1)first=an}else open+=nd}
  v[k]=open/tot;v[k+1]=first}yield}
 return v}
