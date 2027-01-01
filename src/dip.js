// Hands and feet under the surface. The sea is painted as one solid sheet, so an arm used to end where it met the water. This draws the same hands and feet once more, laid onto the
// sheet where you would see them through it: lifted a little by the bend of the light, greener and fainter the deeper they are, with a thin line of foam where they go in.
import * as T from 'three';
export const DIP={k:{value:0},pl:{value:new T.Vector4(0,1,0,0)},ax:{value:new T.Vector4(0,0,1,0)},t:{value:0}};
export function dip(body,U,skin){const g=body.geometry,A=g.attributes,ix=g.index,bs=body.skeleton.bones,arm=bs.map(b=>/^(lowerarm0|wrist|fing|thum|finger|metacarpal|hand)/.test(b.name)),leg=bs.map(b=>/^(upperleg0|lowerleg0|foot|toe)/.test(b.name)),N=A.position.count,part=new Float32Array(N);
 for(let i=0;i<N;i++){let a=0,l=0;for(let h=0;h<4;h++){const j=A.skinIndex.getComponent(i,h),w=A.skinWeight.getComponent(i,h);if(arm[j])a+=w;if(leg[j])l+=w}part[i]=a>.5?1:l>.5?2:0}
 const L=[];for(let i=0;i<ix.count;i+=3){const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2);if(part[a]&&part[b]&&part[c])L.push(a,b,c)}
 const G=new T.BufferGeometry();for(const n of['position','normal','uv','color','skinIndex','skinWeight'])if(A[n])G.setAttribute(n,A[n]);G.setAttribute('part',new T.BufferAttribute(part,1));G.setIndex(L);
 const m=new T.MeshStandardMaterial({color:skin.color,map:skin.map,vertexColors:!!A.color,roughness:.9,transparent:true,depthWrite:false});m.color=skin.color;m.envMapIntensity=.6;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{pl_:DIP.pl,ax_:DIP.ax,dk_:DIP.k,tm_:DIP.t,su_:U.c0_,fit_:U.fit_,so_:U.so_,wl_:U.wl_});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float part;uniform vec4 pl_,ax_;varying float la_;uniform float tm_;varying float dh_,pt_;varying vec3 rs_;').replace('#include <project_vertex>',`#include <project_vertex>
   {vec3 w_=(modelMatrix*vec4(transformed,1.)).xyz,C_=cameraPosition;float h=dot(pl_.xyz,w_)-pl_.w,c_=dot(pl_.xyz,C_)-pl_.w;dh_=h;pt_=part;la_=1.;rs_=position;
    if(c_<.05)gl_Position=vec4(2.,2.,2.,1.);else if(h<0.){float d=-h;vec3 v_=w_+pl_.xyz*d*.25+vec3(sin(w_.z*31.+tm_*5.),0.,cos(w_.x*27.+tm_*4.3))*min(d,.12)*.045,X=C_+(v_-C_)*(c_/(c_+d*.75));la_=abs(dot(ax_.xyz,X)-ax_.w);vec4 a_=projectionMatrix*viewMatrix*vec4(v_,1.),e_=viewMatrix*vec4(X,1.);e_.xyz*=1.-min(.035/length(e_.xyz),.2);vec4 b_=projectionMatrix*e_;a_.z=b_.z/b_.w*a_.w;gl_Position=a_;}}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying float la_;uniform vec4 pl_;uniform float dk_,tm_;uniform vec3 su_,wl_;uniform vec4 so_;uniform vec2 fit_;varying float dh_,pt_;varying vec3 rs_;float cl_=0.;
   float dn_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float r=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,k>>2),w=mix(1.-f,f,o);r+=w.x*w.y*w.z*fract(sin(dot(i+o,vec3(127.1,311.7,74.7)))*43758.5);}return r;}`)
  .replace('#include <color_fragment>','if(dh_>.004)discard;if(pt_<1.5?fit_.x>3.5||fit_.x>2.5&&abs(rs_.x)<wl_.x-.012:fit_.y>3.5||fit_.y>2.5&&rs_.y>.10||fit_.y>1.5&&rs_.y>.58||fit_.y<.5&&rs_.y>so_.y){diffuseColor.rgb=mix(su_,vec3(dot(su_,vec3(.3,.5,.2))),.6)*.7;cl_=1.;}else diffuseColor.rgb*=vec3(.65,.72,.80);')
  .replace('#include <opaque_fragment>',`{float d=max(-dh_,0.);vec3 V=normalize(vViewPosition),n_=(viewMatrix*vec4(pl_.xyz,0.)).xyz;float c_=clamp(dot(V,n_),.05,1.),pa=d/sqrt(1.-(1.-c_*c_)*.5625)+d*.4,F=.02+.98*pow(1.-c_,5.);
    outgoingLight*=exp(-vec3(6.5,1.7,1.35)*pa*(pt_<1.5?1.:.6))*(pt_<1.5?.92:1.25);float a_=exp(-pa*(pt_<1.5?3.0:1.7))*(1.-F);
    // air pulled under by the fingers, and the line of foam where the skin meets the water
    float b_=smoothstep(.70,.90,dn_(rs_*vec3(170.)+vec3(0.,tm_*3.,0.)))*exp(-d*14.)*.22*(1.-.8*cl_),l_=smoothstep(1.,.0,d/max(fwidth(dh_)*2.4,.005)+.2)*smoothstep(.30,.75,dn_(rs_*70.+tm_*2.));vec3 fo_=vec3(dot(irradiance_,vec3(.3,.5,.2)));
    outgoingLight=mix(outgoingLight,fo_,max(b_,l_*.34));a_=max(a_,l_*.5);diffuseColor.a=a_*dk_*(pt_<1.5?smoothstep(.20,.25,la_):1.);}
   #include <opaque_fragment>`)
  // how bright white foam is in this light
  .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nvec3 irradiance_=reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.02))+reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.02))*.8;');
 };m.customProgramCacheKey=()=>'dip9';
 const q=new T.SkinnedMesh(G,m);q.frustumCulled=false;q.renderOrder=2;q.name='dip';q.receiveShadow=true;q.visible=false;q.bind(body.skeleton,body.bindMatrix);
 return q}
const n_=new T.Vector3(),o_=new T.Vector3();
// every picture: where the surface is, and whether hands or feet are in it
export function dipAt(q,root,k,t,sink=0){q.visible=k>.02;if(!q.visible)return;const e=root.matrixWorld.elements;n_.set(e[4],e[5],e[6]).normalize();o_.set(e[12],e[13],e[14]).addScaledVector(n_,.10);o_.y-=sink;DIP.pl.value.set(n_.x,n_.y,n_.z,n_.dot(o_));n_.set(e[8],e[9],e[10]).normalize();DIP.ax.value.set(n_.x,n_.y,n_.z,n_.x*e[12]+n_.y*e[13]+n_.z*e[14]);DIP.k.value=k;DIP.t.value=t%1000}
