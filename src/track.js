import * as T from 'three';
// the board's track, painted onto the water itself. The picture is a map of the water as it lay before the wave picked it up, so whatever is
// painted there is drawn up the face, over the roof and into the lip along with that water, whichever way the board was pointing
export const TS=41,TN=512; // metres each way, and points each way
const Q=420,MOD=64;
export function makeTrack(){
 const rt=new T.WebGLRenderTarget(TN,TN,{type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,generateMipmaps:false});
 const n=Q*2,p=new Float32Array(n*12),d=new Float32Array(n*16),g=new T.BufferGeometry(),ap=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage),ad=new T.BufferAttribute(d,4).setUsage(T.DynamicDrawUsage),ix=[];
 for(let i=0;i<n;i++)ix.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3);g.setIndex(ix);g.setAttribute('position',ap);g.setAttribute('d',ad);
 const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:'attribute vec4 d;varying vec4 k;void main(){k=d;gl_Position=vec4(position.xy*2.-1.,0.,1.);}',fragmentShader:'varying vec4 k;void main(){float e=abs(k.x)/(.45+1.35*abs(k.z));if(k.z!=0.&&e>.97)discard;gl_FragColor=vec4(k.xy,k.z*(1.-smoothstep(.66,.95,e)),k.w);}',side:T.DoubleSide,depthTest:false,depthWrite:false,blending:T.NoBlending}));m.frustumCulled=false;
 const s=new T.Scene(),cam=new T.Camera();s.add(m);
 let q=[],h=[],l=null,win=null,wipe=true;const at=new T.Vector4(0,0,0,0);
 let i=0;const quad=(c,k)=>{let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const v of c){a=Math.min(a,v[0]);e=Math.max(e,v[0]);b=Math.min(b,v[1]);f=Math.max(f,v[1])} // it wraps round at the edges, so what sticks out on one side is painted again on the other
  for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){if(e+x*TS<=0||a+x*TS>=TS||f+y*TS<=0||b+y*TS>=TS||i>=n)continue;for(let j=0;j<4;j++){p.set([c[j][0]/TS+x,c[j][1]/TS+y,0],(i*4+j)*3);d.set(k?k[j]:[0,0,0,0],(i*4+j)*4)}i++}};
 const box=(x0,m0,x1,m1)=>{const bx=Math.floor(x0/TS)*TS,bm=Math.floor(m0/TS)*TS;quad([[x0-bx,m0-bm],[x1-bx,m0-bm],[x0-bx,m1-bm],[x1-bx,m1-bm]])};
 return{map:rt.texture,at,
  clear(){q=[];h=[];l=null;wipe=true;at.w=0},lift(){if(l)h.push(null);l=null}, // off the water: the line stops and a new one starts where it lands
  // x along the wave, M in the water, t now, k how hard the board is working the water (0 to 1)
  put(x,M,t,k){if(l&&Math.hypot(x-l.x,M-l.M)>3)l=null;if(!l){l={x,M,t,k};return}const a=x-l.x,b=M-l.M,L=Math.hypot(a,b);if(L<.10)return;while(h.length&&(!h[0]||t-h[0].t>6))h.shift();h.push({x,M,t,k});let nx=-b/L,nm=a/L;const e={x,M,t,k,nx,nm,A:Math.max(-1,Math.min(1,a/L*2.2))};if(k<0){if(l.k>=0){l={x,M,t,k};return}e.A=Math.atan2(nm,nx)/3.14159265;const q0=l.A??e.A;e.A+=2*Math.round((q0-e.A)/2)}else if(l.k<0){l={x,M,t,k};return}if(l.nx===undefined){l.nx=nx;l.nm=nm;l.A=e.A}q.push([l,e]);if(q.length>Q)q.shift();l=e},
  // the ride is turned over left for right: the last few seconds of marks are painted again on the other side
  mirror(x0){const o=h;this.clear();for(const v of o){if(v)this.put(2*x0-v.x,v.M,v.t,v.k);else this.lift()}},
  flush(r,x,M){const c=TS/TN,X=Math.round((x-TS*.80)/c)*c,Y=Math.round((M-TS*.72)/c)*c;i=0;
   if(wipe||!win||Math.abs(X-win[0])>TS*.5||Math.abs(Y-win[1])>TS*.5)box(0,0,TS,TS);else{const[a,b]=win;if(X!==a)X>a?box(a+TS,0,X+TS,TS):box(X,0,a,TS);if(Y!==b)Y>b?box(0,b+TS,TS,Y+TS):box(0,Y,TS,b)}
   wipe=false;win=[X,Y];at.set(X,Y,0,1);const W=2.0;
   for(const[a,b]of q){const bx=Math.floor(a.x/TS)*TS,bm=Math.floor(a.M/TS)*TS,P=(o,s)=>[o.x+o.nx*s*W-bx,o.M+o.nm*s*W-bm],K=(o,s)=>[s*W,o.t%MOD,o.k<0?o.k:Math.max(.02,o.k),o.A];quad([P(a,-1),P(a,1),P(b,-1),P(b,1)],[K(a,-1),K(a,1),K(b,-1),K(b,1)])}
   q=[];if(!i)return;g.setDrawRange(0,i*6);ap.clearUpdateRanges();ad.clearUpdateRanges();ap.addUpdateRange(0,i*12);ad.addUpdateRange(0,i*16);ap.needsUpdate=ad.needsUpdate=true;const ac=r.autoClear,o=r.getRenderTarget();r.autoClear=false;r.setRenderTarget(rt);r.render(s,cam);r.setRenderTarget(o);r.autoClear=ac},
  mesh:m,rt}}
