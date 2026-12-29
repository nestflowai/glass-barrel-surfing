// A patch of open sea worked out the way ocean scientists do it: thousands of waves of every length, most of them running with the wind,
// added together with a fast Fourier transform. Then every crest is pulled together, which is what makes real chop peaked on top and round below.
import * as T from 'three';import {draw} from './textures.js';
function fft(re,im,n,off,st){for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){const a=off+i*st,c=off+j*st;let t=re[a];re[a]=re[c];re[c]=t;t=im[a];im[a]=im[c];im[c]=t}}
 for(let L=2;L<=n;L<<=1){const an=2*Math.PI/L,wr=Math.cos(an),wi=Math.sin(an),h=L>>1;for(let i=0;i<n;i+=L){let cr=1,ci=0;for(let j=0;j<h;j++){const a=off+(i+j)*st,b=a+h*st,xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}}
export function makeChop(r,n=512){let sd=20261;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,gs=()=>Math.sqrt(-2*Math.log(rn()+1e-9))*Math.cos(6.28318*rn());
 const A=[0,1].map(()=>[new Float32Array(n*n),new Float32Array(n*n)]); // height + i*0, and the pull toward the crests (x + i*y)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const kx=x<n/2?x:x-n,ky=y<n/2?y:y-n,k=Math.hypot(kx,ky);if(k<2.5||k>n*.40)continue;
  const c=ky/k,sp=.10+Math.pow(Math.abs(c),mix(3.4,1.6,Math.min(1,k/80)))*(c>0?1:.18),am=Math.exp(-Math.pow(5.5/k,2))*Math.pow(k,-1.92)*Math.sqrt(sp)*Math.exp(-Math.pow(k/(n*.30),2)),a=gs()*am,b=gs()*am,i=y*n+x;
  A[0][0][i]=a;A[0][1][i]=b;}
 // the height is the real part, so both halves of the pull come from the same numbers
 const H=A[0],D=A[1];const Hr=H[0],Hi=H[1];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,j=((n-y)%n)*n+(n-x)%n;if(j<i)continue;const a=(Hr[i]+Hr[j])/2,b=(Hi[i]-Hi[j])/2;Hr[i]=a;Hr[j]=a;Hi[i]=b;Hi[j]=-b;}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const kx=x<n/2?x:x-n,ky=y<n/2?y:y-n,k=Math.hypot(kx,ky)||1,i=y*n+x,a=Hr[i],b=Hi[i],ux=kx/k,uy=ky/k; // -i*u*h, x in the real half and y in the imaginary half
  D[0][i]=ux*b+uy*a;D[1][i]=-ux*a+uy*b;}
 for(const [re,im] of A){for(let y=0;y<n;y++)fft(re,im,n,y*n,1);for(let x=0;x<n;x++)fft(re,im,n,x,n)}
 let s=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,dx=(Hr[y*n+(x+1)%n]-Hr[i])*n,dy=(Hr[((y+1)%n)*n+x]-Hr[i])*n;s+=dx*dx+dy*dy}const g=1/Math.sqrt(s/n/n);
 const px=new Float32Array(n*n*4);for(let i=0;i<n*n;i++){px[i*4]=Hr[i]*g;px[i*4+1]=D[0][i]*g;px[i*4+2]=D[1][i]*g;px[i*4+3]=1}
 const h=new Uint16Array(px.length);for(let i=0;i<px.length;i++)h[i]=T.DataUtils.toHalfFloat(px[i]);
 const t=new T.DataTexture(h,n,n,T.RGBAFormat,T.HalfFloatType);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
 const o=draw(r,1024,`uniform sampler2D s;vec3 at(vec2 p){vec2 q=p;for(int i=0;i<5;i++)q=p+texture2D(s,q).yz*PULL;return texture2D(s,q).xyz;}
  void main(){float e=1./1024.;float h=at(v).x,x=at(v+vec2(e,0.)).x-at(v-vec2(e,0.)).x,y=at(v+vec2(0.,e)).x-at(v-vec2(0.,e)).x;float gust=.90+.55*fbm(v*3.+4.,3.);gl_FragColor=vec4(vec2(x,y)/(2.*e)*AMP*gust,1.02+h*11.,1.);}`.replace('PULL','(-.40)').replace('AMP','.32'),{aniso:16,half:true,uniforms:{s:{value:t}}});t.dispose();return o}
const mix=(a,b,t)=>a+(b-a)*t;
