// Steel ladders in the walls of the pool: two rails that arch over the stone edge, and flat grooved treads between them. Drawn three times:
// the whole of it in the air, the part under the water as you see it from above, bent by the surface, and the whole of it again from below.
// Sizes that the climb (walk.js) reads: rails .50 apart, OUT from the wall, treads with their tops at TREADS above still water
import * as T from 'three';
export const OUT=.17,TREADS=[.76,.48,.20,-.08,-.36,-.64],TOPY=1.84;const R=.0215;
// x along the wall, y up from still water, z from the water's edge toward the deck
const geo=(lite,y1=9)=>{const p=[],n=[],ix=[],q=lite?5:14;
 const tube=(x,L,ax)=>{const b=p.length/3,N=L.length;L.forEach(([z,y,r],i)=>{const a=L[Math.max(0,i-1)],c=L[Math.min(N-1,i+1)];let dz=c[0]-a[0],dy=c[1]-a[1];const l=Math.hypot(dz,dy)||1;dz/=l;dy/=l;for(let j=0;j<=q;j++){const t=j/q*6.28318,u=Math.cos(t),v=Math.sin(t);n.push(u,-dz*v,dy*v);p.push(x+u*r,y-dz*v*r,z+dy*v*r)}});for(let i=0;i<N-1;i++)for(let j=0;j<q;j++){const k=b+i*(q+1)+j;ix.push(k,k+1,k+q+1,k+1,k+q+2,k+q+1)}};
 const top=[],S=lite?7:22,low=[[-.012,-1.06,.034],[-.045,-1.04,.034],[-.046,-1.038,R],[-.10,-1.0,R],[-.14,-.95,R],[-.162,-.89,R],[-OUT,-.82,R]],m=(.55-OUT)/2,h=(.55+OUT)/2;for(let i=0;i<=S;i++){const a=i/S*Math.PI;top.push([m-Math.cos(a)*h,TOPY-h+Math.sin(a)*h,R])}
 const rail=y1<9?[...(lite?low.slice(3):low),[-OUT,y1,R]]:[...(lite?low.slice(3):low),...top,[.55,1.058,R],...(lite?[]:[[.55,1.0575,.030],[.55,1.054,.047],[.55,1.04,.049]])];
 for(const x of[-.25,.25]){tube(x,rail);if(!lite)for(const y of[-.50,.62])if(y<y1)tube(x,[[-OUT,y,.012],[-.012,y,.012],[-.011,y,.032],[.002,y,.034]])}
 // a tread: a flat bar with a round nose at each side
 const P=[],e=lite?1:4;for(const[s,o]of[[1,.031],[-1,-.031]])for(let i=0;i<=e*2;i++){const a=(i/(e*2)-.5)*Math.PI;P.push([o+s*Math.cos(a)*.014,s*Math.sin(a)*.014,s*Math.cos(a),s*Math.sin(a)])}
 for(const y of TREADS)if(y<y1){const b=p.length/3,k=P.length;for(const x of[-.236,.236])for(const[z,v,nz,ny]of P){p.push(x,y-.014+v,z-OUT);n.push(0,ny,nz)}for(let i=0;i<k;i++){const j=(i+1)%k;ix.push(b+i,b+i+k,b+j,b+j,b+i+k,b+j+k)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);return g};
// far away a rail is thinner than a pixel. Then it is drawn one pixel wide and lets that much of the background through, or it would flicker
const WIDE=`float fat(vec3 w){float x=max(length(cameraPosition-w)*.00062-${R},0.);al=${R}/(${R}+x);return x;}`;
const face=(L,f)=>L.forEach(({x,z,nx,nz},i)=>f(i,x,z,Math.atan2(nx,nz)));
const STEEL=`vec3 grv(vec3 n){float k=step(.9,n.y)*smoothstep(3.5,1.5,length(cameraPosition-wp));return normalize(n+k*cos(vu.x*420.)*.45*dn);}`;
export function ladders3D(h,L){const{mat,inst}=h;
 const air=geo(0);air.userData.lite=geo(1);air.userData.near=18*18;
 const m=inst(air,mat('varying float al;varying vec3 dn;'+WIDE+'void main(){mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);nn=normalize(mat3(m)*normal);w.xyz+=nn*fat(w.xyz);wp=w.xyz;vc=position;vu=position.zx;dn=normalize(mat3(m)*vec3(0.,0.,1.));gl_Position=projectionMatrix*viewMatrix*w;}','varying float al;varying vec3 dn;'+STEEL+`
  void main(){vec3 n=grv(normalize(nn)),V=normalize(cameraPosition-wp),R=reflect(-V,n);float br=texture2D(cl,vec2(vc.x*3.,vc.y*1.3)+vc.z).g,nv=max(dot(n,V),0.),fr=.62+.38*pow(1.-nv,5.);
   // what brushed steel shows: the bright roof with its dark arches, green behind the deck, light water below
   float arc=smoothstep(.25,.6,abs(fract(atan(R.x,R.z)*3.5+R.y*1.7)-.5)*2.);vec3 up=mix(fogC,amb*1.7,.4)*(1.-.78*night)*mix(.45,1.1,arc),gr=vec3(.05,.085,.04)*(amb*1.6+sc*.05),wt=vec3(.20,.36,.42)*(amb*.95+sc*.06)+night*vec3(.06,.24,.28);
   vec3 e=mix(gr,up,smoothstep(.02,.5,R.y+(br-.5)*.3));e=mix(e,wt,smoothstep(.06,-.22,R.y));
   vec3 c=e*vec3(.90,.92,.94)*fr*(.84+.3*br)+lit(vec3(.12),n,1.)+sc*pow(max(dot(R,sun),0.),90.)*.55;
   c+=night*(vec3(1.15,.68,.32)*(.10+.55*pow(max(dot(R,normalize(vec3(-.3,.75,.5))),0.),7.))+vec3(.02,.20,.24)*max(-n.y*.5+.5,0.));
   c*=mix(.62,1.,smoothstep(.02,.20,wp.y));hz(c);if(wp.y<-.02)discard;gl_FragColor=vec4(c,al);}`,{transparent:true}),L.length,(i,o)=>{const a=L[i];o.position.set(a.x,0,a.z);o.rotation.y=Math.atan2(a.nx,a.nz)});m.userData.sift=1;m.userData.ro=1;
 // under the water, seen from the air: every point is drawn where its light leaves the water, so waves, boards and surfers in front still hide it
 const w=inst(geo(0,.10),mat('varying float al,dp;varying vec3 dn;'+WIDE+`void main(){mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);nn=normalize(mat3(m)*normal);w.xyz+=nn*fat(w.xyz);dp=w.y;vu=position.zx;dn=normalize(mat3(m)*vec3(0.,0.,1.));float k=smoothstep(0.,-.5,w.y);w.xz+=(vec2(sin(t*1.9+w.y*9.+w.x),cos(t*1.6+w.y*8.+w.z))*.016+vec2(sin(t*3.1+w.y*17.),0.)*.006)*k;
  vec3 a=vec3(w.x,w.y*.74,w.z),c=cameraPosition;float h=max(c.y-.05,.02);w.xyz=c+(a-c)*(h/max(c.y-a.y,.02));wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,'varying float al,dp;varying vec3 dn;'+STEEL+`
  void main(){if(dp>.0||cameraPosition.y<.12)discard;vec3 n=grv(normalize(nn)),V=normalize(cameraPosition-wp);float f=.02+.98*pow(1.-max(V.y,0.),5.),net=texture2D(cl,wp.xz*.7+vec2(t*.05,dp*.6)).g;
   vec3 c=vec3(.50,.66,.70)*(amb*(.55+.45*n.y)+sc*.10*max(n.y*.6+.5,0.)*(.5+net))+night*vec3(.05,.55,.62)*(.5+.4*n.y);float q=exp(dp*1.25/max(V.y,.22));c=mix(vec3(.05,.30,.42)*(amb*.9+sc*.08+night*vec3(.2,.8,.8)),c,q);
   hz(c);gl_FragColor=vec4(c,al*(1.-f)*mix(.25,.92,q));}`,{transparent:true,depthWrite:false}),L.length,(i,o)=>{const a=L[i];o.position.set(a.x,0,a.z);o.rotation.y=Math.atan2(a.nx,a.nz)});w.userData.sift=1;w.userData.ro=1}
// the same ladders for when the camera is under the water (under.js)
export function laddersUnder(U,L,cx,LIT){const m=new T.InstancedMesh(geo(0),new T.ShaderMaterial({uniforms:U,transparent:true,vertexShader:'varying vec3 wp,nn;varying vec2 vu;varying float al;uniform vec4 pool;'+WIDE+'void main(){vec4 w=instanceMatrix*vec4(position,1.);w.x+=pool.x;nn=normalize(mat3(instanceMatrix)*normal);w.xyz+=nn*fat(w.xyz);wp=w.xyz;vu=position.zx;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'varying vec3 wp,nn;varying vec2 vu;varying float al;uniform vec4 pool;uniform sampler2D cl;'+LIT+`void main(){if(wp.y>-.01)discard;vec3 n=normalize(nn),r=wp-cameraPosition;float d=length(r);r/=d;vec3 R=reflect(r,n);float net=texture2D(cl,wp.xz*.8+vec2(wp.y*.7+t*.06,t*.04)).g,gv=step(.9,n.y)*(.5+.5*cos(vu.x*420.))*smoothstep(3.5,1.5,d);
   vec3 c=(vec3(.46,.50,.52)*(amb*(.75+.45*n.y)+sunc*.20*(n.y*.5+.6)*(.35+1.5*net*net))+mix(vec3(.10,.34,.42),vec3(.75,.95,1.),smoothstep(-.1,.8,R.y))*lum()*.55)*(1.-.35*gv)+pool.w*vec3(.10,.75,.80)*(.35+.3*R.y);
   c*=exp(-vec3(.30,.06,.04)*d*.5);gl_FragColor=vec4(mix(blu(r),c,exp(-d*vk*.6)),al);}`}),L.length),o=new T.Object3D();face(L,(i,x,z,a)=>{o.position.set(x-cx,0,z);o.rotation.y=a;o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.frustumCulled=false;m.renderOrder=3;return m}
