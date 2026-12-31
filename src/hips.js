import * as T from 'three';
// How a hip bends. Moving each point of the skin with its nearest bones alone leaves a ledge at the seat and a thin, flat thigh when the knees come up.
// So the bent shape is worked out once at the start: the same muscle and fat, relaxed over the joint. It is mixed in by how far each thigh is raised
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// the build: how much fuller the thigh is under the seat, and the slope from the waist to the hip. J is the hip joint, k the knee, all in the standing pose
export function build(J,k){const L=J.y-k.y;return(x,y,z)=>{const s=x<0?-1:1,X=Math.abs(x);if(X>.26||y>J.y+.26||y<k.y)return[0,0,0];const u=(J.y-y)/L; // 0 at the joint, 1 at the knee
 const cx=mix(J.x,k.x,Math.max(0,u))+.010,cz=mix(.030,k.z,Math.max(0,Math.min(1,u))),dx=X-cx,dz=z-cz,r=Math.hypot(dx,dz)||1,a=dx/r,b=dz/r;
 const th=ss(-.12,.20,u)*(1-ss(.34,.86,u)),bk=Math.max(0,-b),fr=Math.max(0,b),ou=Math.max(0,a),inn=Math.max(0,-a),far=ss(0,.05,r);
 const m=th*far*(.0125*bk+.0085*fr+.0070*ou+.0060*inn*ss(.02,.06,X));
 const h=Math.exp(-(((y-J.y+.030)/.060)**2))*far*.0080*ou,w=-Math.exp(-(((y-J.y-.115)/.045)**2))*.0045*ss(.08,.15,X);
 return[s*(a*(m+h)+w),0,b*m]}}
const mix=(a,b,t)=>a+(b-a)*t;
export function reshape(g,f){const p=g.attributes.position,q=p.clone();for(let i=0;i<p.count;i++){const d=f(p.getX(i),p.getY(i),p.getZ(i));q.setXYZ(i,p.getX(i)+d[0],p.getY(i)+d[1],p.getZ(i)+d[2])}g.setAttribute('position',q);return q}
// returns, for every point, where it belongs with the thigh raised to a right angle, as a step from where the bones alone would leave it
export function bent(g,skel,J,{lo,hi,deg=92,out=16,n=46,even=36,most=.05,add=false}){const p=g.attributes.position,I=g.attributes.skinIndex,S=g.attributes.skinWeight,ix=g.index.array,id=new Map(),of=new Int32Array(p.count).fill(-1),src=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y<lo-.12||y>hi+.10||Math.abs(x)>.27)continue;const k=Math.round(x*2e4)+'_'+Math.round(y*2e4)+'_'+Math.round(z*2e4);let v=id.get(k);if(v===undefined){v=src.length;id.set(k,v);src.push(i)}of[i]=v}
 const N=src.length,F=[],nb=Array.from({length:N},()=>new Set());for(let f=0;f<ix.length;f+=3){const a=of[ix[f]],b=of[ix[f+1]],c=of[ix[f+2]];if(a<0||b<0||c<0||a===b||b===c||a===c)continue;F.push(a,b,c);nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b)}
 const nbs=nb.map(s=>[...s]),leg=skel.bones.map(b=>/leg|foot|toe/.test(b.name)?/_L/.test(b.name)?1:2:0),sg=skel.bones.map((b,i)=>0),R=[1,2].map(q=>{const s=Math.sign(J[q-1].x),m=new T.Matrix4().makeRotationZ(s*out/57.3).multiply(new T.Matrix4().makeRotationX(-deg/57.3)),c=J[q-1];return new T.Matrix4().makeTranslation(c.x,c.y,c.z).multiply(m).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z)).elements});
 const A=new Float64Array(N*3),P=new Float64Array(N*3),M=new Float64Array(N*9),mk=new Float64Array(N);
 for(let v=0;v<N;v++){const i=src[v],x=p.getX(i),y=p.getY(i),z=p.getZ(i);A.set([x,y,z],v*3);mk[v]=ss(lo,lo+.10,y)*(1-ss(hi-.09,hi,y))*(1-ss(.22,.25,Math.abs(x)));let o=[0,0,0],m=new Array(9).fill(0);for(let h=0;h<4;h++){const w=S.getComponent(i,h);if(!w)continue;const l=leg[I.getComponent(i,h)];if(!l){o[0]+=w*x;o[1]+=w*y;o[2]+=w*z;m[0]+=w;m[4]+=w;m[8]+=w;continue}const e=R[l-1];o[0]+=w*(e[0]*x+e[4]*y+e[8]*z+e[12]);o[1]+=w*(e[1]*x+e[5]*y+e[9]*z+e[13]);o[2]+=w*(e[2]*x+e[6]*y+e[10]*z+e[14]);for(let r=0;r<3;r++)for(let c=0;c<3;c++)m[r*3+c]+=w*e[c*4+r]}P.set(o,v*3);M.set(m,v*9)}
 const smooth=Q=>{let a=Q.slice(),b=new Float64Array(a.length);for(let t=0;t<n;t++){for(let v=0;v<N;v++){const l=nbs[v];if(!l.length){for(let c=0;c<3;c++)b[v*3+c]=a[v*3+c];continue}for(let c=0;c<3;c++){let s=0;for(const q of l)s+=a[q*3+c];b[v*3+c]=a[v*3+c]+(s/l.length-a[v*3+c])*.75*mk[v]}}[a,b]=[b,a]}return a};
 const frame=Q=>{const n_=new Float64Array(N*3);for(let f=0;f<F.length;f+=3){const a=F[f]*3,b=F[f+1]*3,c=F[f+2]*3,u=[Q[b]-Q[a],Q[b+1]-Q[a+1],Q[b+2]-Q[a+2]],w=[Q[c]-Q[a],Q[c+1]-Q[a+1],Q[c+2]-Q[a+2]],k=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const q of[a,b,c])for(let h=0;h<3;h++)n_[q+h]+=k[h]}
  return v=>{const q=nbs[v][0]??v;let x=n_[v*3],y=n_[v*3+1],z=n_[v*3+2],l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;let a=Q[q*3]-Q[v*3],b=Q[q*3+1]-Q[v*3+1],c=Q[q*3+2]-Q[v*3+2];const d=a*x+b*y+c*z;a-=d*x;b-=d*y;c-=d*z;l=Math.hypot(a,b,c)||1;a/=l;b/=l;c/=l;return[a,b,c,x,y,z,b*z-c*y,c*x-a*z,a*y-b*x]}};
 const s0=smooth(A),s1=smooth(P),f0=frame(s0),f1=frame(s1),D=new Float32Array(N*3),Q=P.slice();
 const inv=(m,d)=>{const[a,b,c,e,f,g_,h,i,j]=m,A_=f*j-g_*i,B_=-(e*j-g_*h),C_=e*i-f*h,t=a*A_+b*B_+c*C_;if(Math.abs(t)<.08)return[0,0,0];return[(A_*d[0]-(b*j-c*i)*d[1]+(b*g_-c*f)*d[2])/t,(B_*d[0]+(a*j-c*h)*d[1]-(a*g_-c*e)*d[2])/t,(C_*d[0]-(a*i-b*h)*d[1]+(a*f-b*e)*d[2])/t]};
 for(let v=0;v<N;v++){if(mk[v]<=.001)continue;const a=f0(v),b=f1(v),d=[0,1,2].map(c=>A[v*3+c]-s0[v*3+c]),l=[0,1,2].map(r=>a[r*3]*d[0]+a[r*3+1]*d[1]+a[r*3+2]*d[2]);for(let c=0;c<3;c++)Q[v*3+c]=s1[v*3+c]+b[c]*l[0]+b[3+c]*l[1]+b[6+c]*l[2]}
 // the step is a slow change over the skin, never a bump of its own
 let big=0,a_=new Float64Array(N*3);for(let v=0;v<N;v++)a_.set(inv(M.subarray(v*9,v*9+9),[Q[v*3]-P[v*3],Q[v*3+1]-P[v*3+1],Q[v*3+2]-P[v*3+2]]).map(x=>Math.max(-most,Math.min(most,x))),v*3);
 const calm=(a,n)=>{let b=new Float64Array(N*3);for(let t=0;t<n;t++){for(let v=0;v<N;v++){const l=nbs[v];for(let c=0;c<3;c++){let q=0;for(const w of l)q+=a[w*3+c];b[v*3+c]=l.length?a[v*3+c]*.3+.7*q/l.length:a[v*3+c]}}[a,b]=[b,a]}return a};a_=calm(a_,even);
 // the seam down the middle is never pulled in between the two sides
 {const nA=frame(A);for(let v=0;v<N;v++){if(A[v*3+2]>.03)continue;const k=1-ss(.02,.085,Math.abs(A[v*3]));if(k<=0)continue;const q=nA(v),d=a_[v*3]*q[3]+a_[v*3+1]*q[4]+a_[v*3+2]*q[5];if(d<0)for(let c=0;c<3;c++)a_[v*3+c]-=q[3+c]*d*k}a_=calm(a_,8)}
 for(let v=0;v<N;v++){const m=M.subarray(v*9,v*9+9),e=[0,1,2].map(c=>a_[v*3+c]*mk[v]);D.set(e,v*3);big=Math.max(big,Math.hypot(...e));for(let r=0;r<3;r++)Q[v*3+r]=P[v*3+r]+m[r*3]*e[0]+m[r*3+1]*e[1]+m[r*3+2]*e[2]}
 const nP=frame(P),nQ=frame(Q),DN_=new Float64Array(N*3);
 for(let v=0;v<N;v++){const a=nP(v),b=nQ(v),w=inv(M.subarray(v*9,v*9+9),[b[3]-a[3],b[4]-a[4],b[5]-a[5]]);DN_.set(w.map(x=>Math.max(-1,Math.min(1,x))),v*3)}const DN=calm(DN_,10);for(let v=0;v<N;v++){const k=A[v*3+2]<.03?ss(.0,.055,Math.abs(A[v*3])):1;for(let c=0;c<3;c++)DN[v*3+c]*=k}
 if(window.TK)console.log('bent',N,'largest step',big.toFixed(4));
 const X=new Float32Array(p.count*3),Y=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)if(of[i]>=0)for(let c=0;c<3;c++){X[i*3+c]=D[of[i]*3+c];Y[i*3+c]=DN[of[i]*3+c]}
 for(const[k,a]of[['_bend',X],['_bendn',Y]]){const o=add&&g.attributes[k];if(!o){g.setAttribute(k,new T.BufferAttribute(a,3));continue}const s=o.itemSize,r=new Float32Array(p.count*(s+3));for(let i=0;i<p.count;i++){for(let c=0;c<s;c++)r[i*(s+3)+c]=o.array[i*s+c];for(let c=0;c<3;c++)r[i*(s+3)+s+c]=a[i*3+c]}g.setAttribute(k,new T.BufferAttribute(r,s+3))}}
// a knee can come up past a right angle, so the shape is worked out for two heights of the thigh
export const DEEP=136;export function bentBoth(g,skel,J,o){bent(g,skel,J,o);bent(g,skel,J,{...o,deg:DEEP,most:.10,add:true})}
// one shape for each thigh, so one knee can be up while the other leg is straight
export function split(g,P,X,Y,left){const n=g.attributes.position.count,q=X.length/n/3,a=[],b=[];for(let h=0;h<q*2;h++){a.push(new Float32Array(n*3));b.push(new Float32Array(n*3))}for(let i=0;i<n;i++){const l=ss(-.035,.035,P(i)*left);for(let h=0;h<q;h++)for(let c=0;c<3;c++){const x=X[(i*q+h)*3+c],y=Y[(i*q+h)*3+c];a[h*2][i*3+c]=x*l;a[h*2+1][i*3+c]=x*(1-l);b[h*2][i*3+c]=y*l;b[h*2+1][i*3+c]=y*(1-l)}}
 g.morphAttributes.position=a.map(q=>new T.BufferAttribute(q,3));g.morphAttributes.normal=b.map(q=>new T.BufferAttribute(q,3));g.morphTargetsRelative=true}
