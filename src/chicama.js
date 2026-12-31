// Chicama (Puerto Malabrigo), Peru. The desert, the bluff, the streets, the roofs and the pier are where they really are (chicamadata.js).
// x runs along the ride, compass 68, from the headland they call El Point past the town. z runs in to the land. The takeoff is at -200, -80, off the headland, where satellite pictures show the swell starting to break.
import * as T from 'three';import {G,F,L,P,M} from './chicamadata.js';import {cl,ss,mix,hash,heights,liner,colors,sheetG,path,VSC,groundM,roadM,roads} from './realland.js';
const H=heights(G,F),ln=liner(L);
export const chicamaCoast=x=>ln(L.w,x);
const foot=x=>ln(L.a,x),top=x=>ln(L.c,x),high=x=>ln(L.h,x),bl=x=>ss(-1480,-1400,x)*ss(1500,1380,x);// where the bluff is a sheet of its own
export const chicamaHeight=(x,z,nz,fb)=>{const w=chicamaCoast(x),a=foot(x),c=top(x),h=high(x),s=z-w,k=bl(x);
 let b=s<0?Math.max(-3.2,s*.035):3.0*Math.pow(cl(s/Math.max(8,a-w)),.85);const d=H(x,z);let y;
 if(z<=a)y=b;else{const back=mix(h,Math.max(d,2.5),ss(4,60,z-c)),slope=3+(back-3)*ss(a,Math.max(c,a+4),z);y=mix(Math.max(3,d*ss(a,a+40,z)+3*(1-ss(a,a+40,z))),slope,k)}
 if(s>0)y+=(nz(x*.35,z*.35)-.5)*.12*ss(0,8,s)+(fb(x*.05,z*.05)-.5)*.8*ss(20,60,z-c);
 if(k>0&&z>a-1&&z<c+4)y=Math.min(y,mix(y,Math.max(1.5,3+(h-3)*cl((z-a)/(c-a))-5),k*ss(a-1,a+3,z)*(1-ss(c,c+4,z))));
 return y};
export function chicama(K){const{inst,put,mat,rockM,rockG,box,add,crowd,GL,rnd,rr,ground,nz,fb,mm,cap,leafy,plm,marina}=K;
 const paint=colors(P,[1.42,1.38,1.32]);
 // ---- the ground: rows follow the real waterline, fine by the water and coarse out in the desert
 {const nx=560,ny=150;inst(sheetG(nx,ny,(s,f)=>{const q=-30+60*f+Math.pow(f,2.7)*3300,t=s,x=-1250+t*2900-Math.pow(cl(.14-t)/.14,2.2)*1600+Math.pow(cl(t-.80)/.20,2)*1500,z=chicamaCoast(x)*(1-ss(500,2600,q))+q,y=ground(x,z),a=foot(x),c=paint(x,Math.max(z,Math.min(top(x)+26,a+60))),b=1-ss(a-6,a+8,z);
   const n=(nz(x*.03,z*.05)-.5)*.10,sand=[.215,.190,.152];return[x,y,z,x,z,mix(c[0],sand[0],b)*(1+n),mix(c[1],sand[1],b)*(1+n),mix(c[2],sand[2],b)*(1+n),b]}),groundM(mat,{wet:[.105,.094,.076],hi:1.7}),1,()=>{})}
 // ---- the bluff: soft tan earth, cut by gullies every few meters, with harder rock showing at the headland
 const BM=mat(VSC,`varying float fl;void main(){vec3 n=normalize(nn);float d=length(cameraPosition-wp),y=vu.y,u=vu.x;float a=texture2D(cl,vec2(u*.012,y*.05)).g,b=texture2D(cl,vec2(u*.05,y*.10)).a,st=texture2D(cl,vec2(u*.075,y*.010)).b;vec3 dq=texture2D(dtl,vec2(u*.11,y*.16)).rgb-.5,dw=texture2D(dtl,vec2(u*.031,y*.05)+.4).rgb-.5;
  float ly=y+(a-.5)*2.2,l1=texture2D(cl,vec2(.37+u*.0011,ly*.085)).g,l2=texture2D(cl,vec2(.11+u*.003,ly*.27)).b;vec3 c=vc*(.86+.22*b)*mix(.80,1.14,smoothstep(.32,.7,l1*.7+a*.3));c=mix(c,c*vec3(.72,.66,.60),smoothstep(.52,.68,l2)*.6);/* the layers */
  c*=mix(1.,.76+.42*st,.85);c*=1.+dq.r*1.15+dw.r*1.0;c*=1.-.50*fl;/* dark down in the gullies */
  c=mix(c,vec3(.17,.135,.10)*(1.+dq.g),smoothstep(3.6,1.2,wp.y+(a-.5)*2.5)*.7);n=normalize(n+vec3(dq.g+dw.g,dq.b*.5,dq.b+dw.b)*1.15);c=lit(c,n,1.-.45*fl);hz(c);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide});
 {const X=path(foot,-1470,1470),CO=Math.round(X.L/2.3),RW=46;inst(sheetG(CO,RW,(s,t)=>{const x=X(s),a=foot(x)-1.5,c=top(x)+5,h=Math.max(ground(x,c+3),3.2),e=(foot(x+6)-foot(x-6))/12,l=Math.hypot(1,e),nx=e/l,nz_=-1/l,k=bl(x);
   // the shape from the side: loose earth at the foot, steeper above, a soft edge on top
   const hd=ss(-420,-330,x)*ss(60,-20,x),q=mix(t,Math.pow(t,1.25),.5+.4*hd);let y=mix(1.9,h,mix(q,ss(0,1,q),.35)),z=mix(a,c,mix(t,ss(0,1,t),.15));
   const r1=1-Math.abs(2*nz(x*.052+y*.012,4)-1),r2=1-Math.abs(2*nz(x*.135+y*.03,9)-1),r3=1-Math.abs(2*nz(x*.31+y*.05,17)-1),m=Math.sin(Math.PI*cl(t*1.02,0,1)),am=Math.min(1,(h-2)/18);
   const gu=(ss(.45,.98,r1)*4.6+ss(.4,.98,r2)*2.2+ss(.4,.98,r3)*.8)*am,out=-gu*Math.pow(m,.7)+(nz(x*.09,y*.22)-.5)*2.2*am*m+hd*(nz(x*.21,y*.35)-.5)*2.4*m;y-=gu*.30*m;
   const p=paint(x,top(x)+22),p2=paint(x,mix(foot(x)+10,top(x)+10,t)),w=.55,sh=1+(nz(x*.02,7)-.5)*.2;
   return[x+nx*out,t<.02?1.2:t>.985?y-.8:y,z+nz_*out,s*X.L,y,mix(p[0],p2[0],w)*sh,mix(p[1],p2[1],w)*sh,mix(p[2],p2[2],w)*sh,cl(ss(.55,.98,r1)*.7+ss(.6,.98,r2)*.45)*m*am]}),BM,1,()=>{})}
 // ---- rocks: the rough brown shore under the headland, and loose stones along the foot of the bluff
 const rm=rockM('.115,.090,.066','.34,.27,.195',1.5);for(let v=0;v<3;v++)inst(rockG(3+v*2,.55),rm,v?520:90,(i,o)=>{const hd=i%5<3,x=hd?rr(-420,60):i%2?rr(-1300,-420):rr(60,640),w=chicamaCoast(x),a=foot(x),s=v?rr(.25,1.0):rr(1.1,2.7)*(hd?1:.6),z=hd?mix(w-6,a+1,Math.pow(rnd(),.8)):a-Math.pow(rnd(),2)*16;put(o,x,z,s);o.position.y+=s*.12;o.rotation.set(rr(-.5,.5),rr(0,6),rr(-.4,.4))});
 // ---- streets of sand and concrete, and the track along the bluff to the headland
 inst(roads(M.roads,ground,w=>w>7?[.20,.19,.175]:w>4?[.42,.375,.30]:[.50,.43,.325]),roadM(mat),1,()=>{});
 // ---- the town: flat roofs, brick and painted walls, one to three floors, water tanks and bare columns waiting for the next floor
 {const W=[[.66,.62,.54],[.72,.70,.66],[.40,.215,.135],[.44,.25,.16],[.20,.42,.52],[.62,.50,.24],[.52,.50,.46],[.30,.47,.36],[.60,.33,.24],[.50,.56,.60]],R=M.roofs;for(let i=0;i<R.length;i+=5){const[x,z,w,d,r]=R.slice(i,i+5),y=ground(x,z);if(y<1.5||Math.abs(x-1900)<60&&z<-300)continue;const q=hash(x,z),q2=hash(z,x),front=z-top(x)<130,big=w*d>420,n=big?1:q<.42?1:q<.86?2:3,h=n*2.75+(big?1.6:.3),ry=r*Math.PI/180,c=W[Math.floor(q2*10)],cs=Math.cos(ry),sn=Math.sin(ry),at=(a,b)=>[x+a*cs+b*sn,z-a*sn+b*cs];
   box(x,y+h/2-.8,z,w,h+1.6,d,c,ry);box(x,y+h+.06,z,w-.4,.1,d-.4,[.44,.40,.34],ry);if(!front)continue;
   for(const[a,b,ww,dd]of[[0,-d/2+.1,w,.2],[0,d/2-.1,w,.2],[-w/2+.1,0,.2,d],[w/2-.1,0,.2,d]]){const[X,Z]=at(a,b);box(X,y+h+.45,Z,ww,.9,dd,c.map(v=>v*.93),ry)}
   for(let f=0;f<n;f++)for(const sd of[-1,1]){for(let a=-w/2+1.6;a<w/2-1;a+=3.1){if(hash(a+x,f+z)<.25)continue;const[X,Z]=at(a,sd*(d/2+.02));box(X,y+f*2.75+(f?1.55:1.35),Z,f?1.3:1.1,f?1.15:1.0,.08,GL,ry)}for(let b=-d/2+1.8;b<d/2-1;b+=3.6){if(hash(b+z,f+x)<.45)continue;const[X,Z]=at(sd*(w/2+.02),b);box(X,y+f*2.75+1.5,Z,.08,1.1,1.2,GL,ry)}}
   if(q2<.5&&!big){const[X,Z]=at(w*.25,d*.2);add(cap,mm(X,y+h+1.3,Z,.62,.55,.62),q<.5?[.05,.05,.055]:[.08,.20,.38])}
   if(q>.35&&!big)for(const a of[-1,1])for(const b of[-1,1]){const[X,Z]=at(a*(w/2-.3),b*(d/2-.3));box(X,y+h+1.2,Z,.22,1.5,.22,[.46,.43,.39],ry)}}
  // power poles along the road on the edge
  for(let x=700;x<1420;x+=38){const z=top(x)+14,y=ground(x,z);box(x,y+4,z,.24,9,.24,[.45,.43,.40]);box(x,y+8,z,.12,.12,1.6,[.30,.28,.25])}}
 // the few trees in town
 for(const c of[[.050,.070,.026],[.085,.100,.040]])inst(leafy(12,1.1,c),plm,60,(i,o)=>{const x=rr(900,1750),z=top(x)+rr(18,150),s=rr(1.3,2.8);put(o,x,z,s);o.rotation.y=rr(0,6)});
 // ---- the pier: 720 m of deck on thin legs, and the working platform at its far end
 {const C=[.30,.275,.245],D=[.21,.185,.16],leg=(ax,az,bx,bz,w,st)=>{const l=Math.hypot(bx-ax,bz-az),ry=Math.atan2(-(bz-az),bx-ax),tx=(bx-ax)/l,tz=(bz-az)/l;box((ax+bx)/2,6.4,(az+bz)/2,l,.55,w,C,ry);box((ax+bx)/2,5.7,(az+bz)/2,l,.6,w*.18,D,ry);for(let s=2;s<l;s+=st){for(const o of[-w*.38,w*.38])box(ax+tx*s-tz*o,1.4,az+tz*s+tx*o,.42,9.6,.42,D,ry);box(ax+tx*s,5.6,az+tz*s,.4,.4,w,D,ry)}for(const o of[-w/2,w/2]){box((ax+bx)/2-tz*o,7.7,(az+bz)/2+tx*o,l,.07,.07,D,ry);for(let s=1;s<l;s+=6)box(ax+tx*s-tz*o,7.2,az+tz*s+tx*o,.08,1.1,.08,D,ry)}};
  leg(1969,-355,1793,-506,6,9);leg(1791,-505,1759,-533,2.4,9);leg(1757,-531,1675,-595,6,9);leg(1673,-596,1414,-810,9,9);
  const ry=Math.atan2(-214,-259)+Math.PI;for(const[x,z,w,h,d,c]of[[1470,-764,16,4,6,[.50,.50,.48]],[1545,-702,9,3.4,5,[.34,.42,.46]],[1432,-797,5,5,4,[.55,.50,.40]]])box(x,6.6+h/2,z,w,h,d,c,-ry)}
 // ---- the fishing boats at anchor in the bay, where the satellite keeps seeing them
 {const{boat,hull}=marina(),seiner=(c,s)=>()=>{hull(26,7,3.0,1.5,c,[.42,.40,.36]);box(-6.5,4.2,0,6.5,3.6,5,[.78,.78,.75]);box(-6,7.0,0,4.4,2.2,4.2,[.74,.74,.72]);box(-3.7,7.2,0,.1,1.0,3.6,GL);box(-3.2,4.6,0,.1,.9,4,GL);box(-5,11,0,.28,7,.28,[.7,.7,.66]);box(1.5,6.5,0,.3,9,.3,[.62,.60,.55]);box(5,9.2,0,8,.22,.22,[.62,.60,.55]);box(6,2.4,0,9,1.0,4.6,s)};
  const S=[[[.05,.13,.30],[.10,.11,.12]],[[.30,.06,.05],[.13,.10,.07]],[[.06,.24,.22],[.10,.11,.12]],[[.55,.55,.52],[.12,.10,.08]]];[[1675,-1654],[1824,-1496],[1702,-1465],[1426,-1535],[1603,-1413],[1426,-1416],[1214,-1417],[1500,-1258],[1284,-1251],[1317,-1143],[1919,-1644],[2340,-1226]].forEach(([x,z],i)=>boat(x,z,2.2+(hash(i,3)-.5)*.5,seiner(...S[i%4])))}
 // ---- the old wind turbine that stands on the bluff
 {const x=318,z=240,y=ground(x,z),w=[.80,.80,.78];for(let i=0;i<10;i++)box(x,y+1.5+i*3,z,1.7-i*.09,3.1,1.7-i*.09,w,.5);box(x-.6,y+31.4,z,4.2,1.7,1.7,w);add(cap,mm(x-2.9,y+31.4,z,.7,.5,.7),w);const m=new T.BoxGeometry(1,1,1);for(let i=0;i<3;i++){const a=.35+i*2.0944,q=new T.Matrix4().compose(new T.Vector3(x-3.2,y+31.4+Math.cos(a)*6.8,z+Math.sin(a)*6.8),new T.Quaternion().setFromEuler(new T.Euler(a,0,0)),new T.Vector3(.16,13.4,.75));add(m,q,w)}
  box(x+7,y+1.4,z+6,4,2.8,3.4,[.62,.58,.50])}
 // a few pickups and three-wheeled taxis up on the bluff, people watching
 for(const[x,o,r,c]of[[-150,20,.2,[.60,.60,.58]],[-138,24,.4,[.32,.05,.04]],[-118,20,-.2,[.06,.10,.22]],[330,24,.1,[.66,.64,.58]],[560,20,.1,[.30,.30,.31]]]){const z=top(x)+o,y=ground(x,z)+.1;box(x,y+.72,z,4.4,.7,1.75,c,r);box(x-.3,y+1.35,z,2.0,.62,1.55,GL,r)}
 crowd(5,[-60,60,300],50,16,40);crowd(12,[900,1080,1300],120,30,70)}
