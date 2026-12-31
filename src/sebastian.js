// Sebastian Inlet, Florida. The curved jetty, the bridge, the dunes, the plants and the houses are where a laser scan saw them (sebastiandata.js, US Geological Survey, public domain).
// x runs along the ride, compass 333, away from the jetty. z runs in to the land. The game shows a right as the mirror image of a left, so everything here is built as seen in that mirror.
import * as T from 'three';import {G,F,L,P,M,V} from './sebastiandata.js';import {bytes,cl,ss,mix,hash,heights,liner,colors,sheetG,VSC,roadM,roads} from './realland.js';
const H=heights(G,F),ln=liner(L);
// the waterline. South of the jetty the inlet begins: there the land's edge is the jetty itself (sebBack: x for every z)
export const sebCoast=x=>ln(L.w,Math.max(x,-196));
const B=[[-20,-197],[14,-193],[60,-186],[140,-184],[190,-190],[215,-200],[235,-212],[260,-232],[285,-226]];
export const sebBack=z=>{if(z<=B[0][0])return B[0][1];let i=0;while(i<B.length-2&&B[i+1][0]<z)i++;const a=B[i],b=B[i+1];return mix(a[1],b[1],cl((z-a[0])/(b[0]-a[0])))};
export const sebHeight=(x,z,nz)=>{let d=H(x,z);if(x<-352&&x>-880&&z>100&&z<440)d=Math.max(d,Math.min((z-104)*.07,1.25)*ss(-352,-362,x)*ss(440,400,z));if(d<.5&&x>-196&&x<1290&&z<60){const s=z-sebCoast(x);return s<0?Math.max(-3.2,s*.045):Math.max(d,Math.min(s*.07,1.2))}return d+(d>1.6?(nz(x*.09,z*.09)-.5)*.35:0)};
// the jetty's middle line, meters
const J=[[-309,-172],[-301,-155],[-286.5,-140],[-272.6,-126],[-261,-112],[-249.5,-98],[-239.8,-84],[-230.8,-70],[-222.8,-56],[-213.4,-42],[-203.4,-28],[-199.2,-14],[-196.8,0],[-194.5,14],[-190,28],[-187.5,46],[-187,70]];
// the bridge: x, z, height of the road
const BR=[[-520,234,6.2],[-490,231,7.4],[-460,231,8.9],[-430,228,10.3],[-400,227,11.5],[-370,226,12.7],[-340,225,13.6],[-310,224,14.1],[-280,222,14.5],[-250,221,14.4],[-220,219,14.0],[-190,217,13.5],[-160,217,12.6],[-130,216,10.9],[-100,213,9.7],[-70,213,8.4],[-46,212,6.9]];
export function sebastian(K){const{inst,put,mat,rockM,rockG,box,crowd,GL,rnd,rr,ground,nz,fb,leafy,plm,palm}=K;
 const ID=new T.Matrix4(),add=(g,c)=>K.add(g,ID,c);
 const paint=colors(P,[1.12,1.16,1.10]),SAND=[.47,.395,.29];
 const plant=(()=>{const b=bytes(V.h),h=new Uint8Array(V.nx*V.nz);for(let i=0,k=0;i<b.length;i++)if(b[i])h[k++]=b[i];else k+=b[++i];return(x,z)=>{const i=Math.round((x-V.x0)/V.st),j=Math.round((z-V.z0)/V.st);return i<0||j<0||i>=V.nx||j>=V.nz?0:h[j*V.nx+i]/20}})();
 // ---- ground: pale shell sand, darker where the sea wets it, sandy soil under the plants
 const LM=mat(VSC,`varying float fl;void main(){vec3 n=normalize(nn);float d=length(cameraPosition-wp),g=texture2D(cl,vu*.06).g,h=texture2D(cl,vu*.31).a,k=texture2D(cl,vu*.0041).r,far=smoothstep(300.,40.,d);vec3 dq=texture2D(dtl,vu*.29).rgb-.5,dw=texture2D(dtl,vu.yx*.071+.3).rgb-.5;
  float sd=clamp(fl,0.,1.);vec3 c=vc*(.84+.20*g+.12*h)*(.93+.14*k);c*=1.+(dq.r*.55*far+dw.r*.35)*mix(1.4,.6,sd);
  float wl=wp.y+(g-.5)*.5+.22*sin(vu.x*.07+t*.5),wet=smoothstep(1.05,.05,wl)*sd;float wr=smoothstep(.60,.72,texture2D(cl,vec2(vu.x*.05,vu.y*.42)).b)*exp(-pow((wp.y-1.25-(k-.5)*.8)*2.6,2.))*sd;c=mix(c,vec3(.10,.070,.035),wr*.5);/* a thin line of weed */
  c=mix(c,vec3(.215,.178,.128)*(.9+.2*h),wet);
  n=normalize(n+vec3(dq.g+dw.g,0.,dq.b+dw.b)*mix(.45,.06,wet));c=lit(c,n,1.);if(wet>.05)c+=fogC*.5*smoothstep(.4,.95,wet)*pow(1.-max(dot(normalize(nn),normalize(cameraPosition-wp)),0.),4.);hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide});
 // sand keeps its photographed color near the water; behind the dune the satellite's own colors, a little greener where they are dark, and dark leaf litter under the plants
 const tone=(x,z)=>{const y=ground(x,z),v=Math.max(plant(x,z),(plant(x+9,z)+plant(x-9,z)+plant(x,z+9)+plant(x,z-9))*.25),k=ss(.12,.7,v)*(y>1.2?1:.4),s=x>-196?z-sebCoast(x):x<-352?z-100:60,q=paint(x,z),dk=ss(.16,.05,q[1]),far=Math.max(ss(36,62,s),ss(20,40,s)*dk),n=1+(nz(x*.03,z*.05)-.5)*.34*dk+(nz(x*.03,z*.05)-.5)*.10,g=[q[0]*mix(1.15,1.35,dk),q[1]*mix(1.12,1.55,dk),q[2]*mix(1.02,.95,dk)],c=[0,1,2].map(i=>mix(SAND[i],g[i],far*.94)*n),u=k*.75*(1-dk*far*.6);return[mix(c[0],.066,u),mix(c[1],.080,u),mix(c[2],.032,u),(1-k)*(1-far*.75)]};
 // the free height map counts treetops as ground: Florida's real ground here is flat, so far land is held low
 const lowF=(x,z)=>{const y=H(x,z);return y<.5?y:1.2+3.2*(1-Math.exp(-y/6))};
 const cut=(g,lo)=>{const q=g.attributes.position,I=g.index.array,k=[];for(let i=0;i<I.length;i+=3)if(Math.max(q.getY(I[i]),q.getY(I[i+1]),q.getY(I[i+2]))>lo)k.push(I[i],I[i+1],I[i+2]);g.setIndex(k);return g};
 inst(cut(sheetG(430,120,(s,f)=>{const x=-206+Math.pow(s,1.2)*1500,q=-16+130*f+Math.pow(f,2.6)*340,z=sebCoast(x)+q,y=ground(x,z);return[x,y,z,x,z,...tone(x,z)]}),-2.6),LM,1,()=>{});
 inst(cut(sheetG(170,110,(s,f)=>{const x=-900+s*560,z=70+f*400,y=ground(x,z);return[x,y,z,x,z,...tone(x,z)]}),-2.6),LM,1,()=>{});
 inst(cut(sheetG(190,120,(s,f)=>{const x=-4000+s*9000,z=-300+f*3800,i=x>-905&&x<1300&&z<500,y=lowF(x,z);return[x,y<.5?-60:i?y-9:y-.25,z,x,z,...tone(x,z)]}),-50),LM,1,()=>{});
 // ---- the jetty: a rock wall under water, and above it a concrete deck on round piles with a rail
 {let len=0;const Q=[J[0].concat(0)];for(let i=1;i<J.length;i++){len+=Math.hypot(J[i][0]-J[i-1][0],J[i][1]-J[i-1][1]);Q.push(J[i].concat(len))}
  const at=s=>{let i=0;while(i<Q.length-2&&Q[i+1][2]<s)i++;const a=Q[i],b=Q[i+1],k=(s-a[2])/(b[2]-a[2]),x=mix(a[0],b[0],k),z=mix(a[1],b[1],k);return[x,z,Math.atan2(b[0]-a[0],b[1]-a[1])]},C=[.46,.44,.40],D=[.36,.345,.315],R=[.40,.41,.41];
  const top=s=>mix(3.85,3.3,ss(len-90,len,s));const n=Math.floor(len/3);
  for(let i=0;i<n;i++){const s=(i+.5)*3,[x,z,a]=at(s),y=top(s),w=4.6;box(x,y-.22,z,w,.44,3.06,i%2?C:[.44,.42,.385],a);if(i%2===0){box(x,y-.72,z,w-.3,.6,.7,D,a);for(const k of[-1.7,1.7]){const g=new T.CylinderGeometry(.32,.32,7,9);add(g.translate(x+Math.cos(a)*k,y-4.2,z-Math.sin(a)*k),D)}}
   for(const k of[-1,1]){const px=x+Math.cos(a)*k*(w/2-.08),pz=z-Math.sin(a)*k*(w/2-.08);box(px,y+.55,pz,.07,1.1,.07,R,a);for(const h of[.36,.72,1.08])box(px,y+h,pz,.055,.055,3.05,R,a)}}
  {const[x,z,a]=at(0),y=3.95;box(x,y-.25,z-3,10,.5,10,C,a);for(const[u,v]of[[-4,-4],[4,-4],[-4,3],[4,3],[0,-4]]){const g=new T.CylinderGeometry(.35,.35,8,9);add(g.translate(x+Math.cos(a)*u+Math.sin(a)*v,y-4.3,z-3-Math.sin(a)*u+Math.cos(a)*v),D)}for(const h of[.36,.72,1.08]){box(x-Math.sin(a)*4.9,y+h,z-3-Math.cos(a)*4.9,10,.055,.055,R,a);for(const k of[-4.9,4.9])box(x+Math.cos(a)*k,y+h,z-3-Math.sin(a)*k,.055,.055,10,R,a)}}
  const rm=rockM('.050,.046,.040','.205,.185,.150',1.4);
  for(const g of[2,5,7])inst(rockG(g,.55),rm,150,(i,o)=>{const s=Math.pow(rnd(),.9)*(len-8),[x,z,a]=at(s),k=rr(-4.6,4.6),q=rr(1.0,2.3);o.position.set(x+Math.cos(a)*k,(1-Math.abs(k)/4.6)*1.0-.75+rr(-.25,.3),z-Math.sin(a)*k);o.scale.set(q,q*rr(.55,.9),q);o.rotation.set(rr(-.3,.3),rr(0,6),rr(-.3,.3))});
  // the south jetty and the stones along both banks of the inlet
  for(const g of[3,6])inst(rockG(g,.55),rm,170,(i,o)=>{let x,z;if(i<60){z=rr(36,120);x=-378+rr(-4,4)}else if(i<110){z=rr(120,470);x=-374-Math.max(0,z-250)*.52+rr(-3,3)}else{z=rr(60,250);x=sebBack(z)-2+rr(-3,3)}const q=rr(.8,1.9);o.position.set(x,rr(-.2,.9),z);o.scale.set(q,q*rr(.55,.9),q);o.rotation.set(rr(-.3,.3),rr(0,6),rr(-.3,.3))});
  // people fishing from the jetty
 }
 // ---- the bridge
 {const C=[.50,.485,.45],D=[.40,.39,.365];for(let i=1;i<BR.length;i++){const a=BR[i-1],b=BR[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz,b[2]-a[2])+.3,ry=Math.atan2(-dz,dx),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,y=(a[2]+b[2])/2,tl=Math.atan2(b[2]-a[2],Math.hypot(dx,dz));
   const seg=(w,h,o,yy,c)=>{const g=new T.BoxGeometry(l,h,w).translate(0,yy,o).rotateZ(tl).rotateY(ry).translate(x,y,z);add(g,c)};
   seg(10.2,.5,0,-.25,C);for(const o of[-3.6,-1.2,1.2,3.6])seg(.55,1.3,o,-1.1,D);for(const o of[-4.95,4.95])seg(.28,.85,o,.42,C);
   const gy=Math.max(-3,ground(b[0],b[1]));if(b[2]-gy>3&&i<BR.length-1){box(b[0],b[2]-2.2,b[1],1.2,1.1,9.4,D,ry);for(const o of[-3.4,0,3.4]){const h=b[2]-2.6-gy+1;add(new T.CylinderGeometry(.5,.5,h,10).translate(b[0]+Math.sin(ry)*o,b[2]-2.6-h/2,b[1]+Math.cos(ry)*o),D)}}}}
 // ---- roads: A1A on both sides of the bridge, the park's own roads and paths
 inst(roads([[8,[-48,212],[80,205],[300,194],[600,181],[900,167],[1300,150]],[8,[-900,270],[-700,262],[-600,245],[-518,234]],...M.roads],(x,z)=>Math.max(ground(x,z),.4),w=>w>6?[.20,.195,.185]:w>4?[.27,.26,.24]:[.42,.385,.32]),roadM(mat),1,()=>{});
 // ---- the houses of the park (sizes and heights measured, colors a guess)
 const house=(x0,x1,z0,z1,top,wall,c,rf)=>{const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0,y=ground(x,z);box(x,y+(wall-y)/2-.2,z,w*.86,wall-y+.4,d*.86,c);const L=Math.max(w,d),S=Math.min(w,d),e=(L-S)/2,v=[[-L/2,0,-S/2],[L/2,0,-S/2],[L/2,0,S/2],[-L/2,0,S/2],[-e,1,0],[e,1,0]].map(([a,b,q])=>w>=d?[x+a,b?top:wall,z+q]:[x+q,b?top:wall,z+a]),g=new T.BufferGeometry(),I=[0,1,5,0,5,4,2,3,4,2,4,5,1,2,5,3,0,4],p=[];for(const i of I)p.push(...v[i]);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(p.length/3*2).fill(0),2));g.computeVertexNormals();add(g,rf);box(x,y+(wall-y)*.55,z,w*.5,(wall-y)*.3,d*.875,GL);box(x,y+(wall-y)*.55,z,w*.875,(wall-y)*.3,d*.5,GL)};
 const W1=[.62,.56,.46],R1=[.40,.44,.44];
 house(-135,-116,110,132,12.3,9.0,W1,R1);house(-130,-121,115,126,14.7,12.6,W1,R1);house(-110,-90,115,125,8.7,6.8,W1,R1);house(45,65,109,119,8.8,6.9,W1,R1);house(-448,-436,270,282,11.2,8.0,W1,R1);
 {const R=M.roofs;for(let i=0;i<R.length;i+=5){const[x,z,w,d]=R.slice(i,i+4);if([[-125,121],[-100,120],[55,114],[-442,276]].some(q=>Math.hypot(x-q[0],z-q[1])<18)||z<60)continue;const y=ground(x,z);if(y<.6||w<5)continue;house(x-w/2,x+w/2,z-d/2,z+d/2,y+5,y+3,W1,R1)}}
 // ---- plants exactly where and as high as the scan saw them: sea grape, palmetto and oak behind, sea oats on the front of the dune
 const g0=[.058,.088,.028],g1=[.078,.108,.036],g2=[.042,.066,.024],S=[],A=[],Z=[];
 for(let j=0;j<V.nz;j++)for(let i=0;i<V.nx;i++){const x=V.x0+i*V.st,z=V.z0+j*V.st,h=plant(x,z);if(h<.3)continue;const near=z<200&&x>-330&&x<620;const n=near?(h>1.2?3:4):h>1?2:1;for(let k=0;k<n;k++)(h>3.4?A:near?S:Z).push([x+(hash(i*3+k,j)-.5)*13,z+(hash(j*3+k,i+9)-.5)*13,h])}
 const place=(Q,c,b,f,k0)=>{for(let t=0;t<c.length;t++){const q=Q.filter((_,i)=>i%c.length===t);if(!q.length)continue;inst(leafy(b,f,c[t]),plm,q.length,(i,o)=>{const[x,z,h]=q[i],y=ground(x,z);if(y<.9){o.position.y=-400;return}const s=cl(h*k0,.55,6)*(.8+hash(i,t)*.45);o.position.set(x,y-s*.12,z);o.scale.set(s*1.25,s*rr(.75,1),s*1.25);o.rotation.y=rr(0,6)})}};
 place(S,[g0,g1,g2],9,.7,.85);place(Z,[g0,g2],8,.9,1.0);place(A,[g2,g0],12,1.1,.62);
 inst(palm(),plm,11,(i,o)=>{for(let k=0;k<30;k++){const x=rr(-170,560),z=sebCoast(x)+rr(85,190),y=ground(x,z);if(y<1.4||plant(x,z)<1.2||(z>195&&z<222))continue;put(o,x,z,rr(.42,.66));o.rotation.y=rr(0,6);return}o.position.y=-400});
 {const blade=[];for(let i=0;i<9;i++){const a=i*2.4,r=.08+.05*i%.2,l=.8+hash(i,3)*.5,w=.012,x=Math.cos(a)*r,z=Math.sin(a)*r,b=.22+hash(i,5)*.2;blade.push([x,z,Math.cos(a),Math.sin(a),l,w,b])}
  const pos=[],col=[],uv=[],I=[];for(const[x,z,c,s,l,w,b]of blade)for(let k=0;k<4;k++){const f=k/3,e=pos.length/3,ww=k===3?w*3.2:w*(1.3-f*.6);pos.push(x+c*b*f*f-s*ww,l*f,z+s*b*f*f+c*ww,x+c*b*f*f+s*ww,l*f,z+s*b*f*f-c*ww);const q=k===3?[.50,.40,.22]:[.22+.12*f,.24+.06*f,.09+.05*f];col.push(...q,1,...q,1);uv.push(0,f,1,f);if(k)I.push(e-2,e-1,e,e-1,e+1,e)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals();
  const OM=mat(VSC,`varying float fl;void main(){vec3 c=lit(vc*1.15,normalize(vec3(nn.x*.3,1.,nn.z*.3)),1.);hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide});
  inst(g,OM,2600,(i,o)=>{for(let k=0;k<12;k++){const x=rr(-186,520),z=sebCoast(x)+rr(26,62),y=ground(x,z);if(y<2.6||nz(x*.07,z*.07)<.40)continue;const s=rr(.8,1.35);o.position.set(x,y-.05,z);o.scale.set(s,s,s);o.rotation.y=rr(0,6);return}o.position.y=-400})}
 // cars in the lot, people on the sand
 for(let i=0;i<16;i++){const x=-142+i*5.4+rr(-.4,.4),z=182+(i%2)*14,y=ground(x,z)+.1;if(y<1)continue;const c=[[.58,.58,.57],[.07,.08,.10],[.30,.05,.04],[.10,.16,.26],[.50,.50,.48],[.16,.16,.16]][Math.floor(rnd()*6)];box(x,y+.72,z,1.8,.75,4.4,c);box(x,y+1.32,z-.2,1.58,.6,2.2,GL)}
 crowd(26,[-150,-110,-60,20,120,240],22,9,32)}
