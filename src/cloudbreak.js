// Cloudbreak, Fiji: a reef in open sea, 3.5 km off a small palm island. There is no beach. Measured from Copernicus Sentinel-2 pictures and heights (see CREDITS).
// x runs along the wave line, compass 20 degrees. z runs onto the reef. The corner of the reef, where you take off, is at -210, 0.
import * as T from 'three';
// how far in the reef's edge is. The same line is in water.js (edgeF), which draws the reef flat behind it
export const cloudEdge=x=>{const d=(x+210)*(x>-210?.55:.62);return Math.sqrt(d*d+3600)-60};
export const cloudCoast=()=>2600;
export const cloudHeight=()=>-3;
export function cloudbreak(K){const{box,add,mm,marina,GL,rr}=K,W=[.30,.265,.215],W2=[.42,.385,.32],Y=[.66,.66,.62];
 // ---- the judging tower, on piles in the reef flat
 {const x=128,z=300,ry=.5,c=Math.cos(ry),s=Math.sin(ry),at=(a,b)=>[x+a*c+b*s,z-a*s+b*c],b=(lx,y,lz,w,h,d,col,o=0,p=0)=>{const[X,Z]=at(lx,lz);box(X,y,Z,w,h,d,col,ry+o,p)};
  for(const a of[-3.4,0,3.4])for(const k of[-2.6,2.6]){b(a,1.6,k,.26,8,.26,W)}
  for(const k of[-2.6,2.6]){b(0,1.1,k,7.2,.14,.12,W);b(0,3.6,k,7.2,.14,.12,W)}for(const a of[-3.4,3.4]){b(a,1.1,0,.12,.14,5.4,W);b(a,3.6,0,.12,.14,5.4,W)}
  b(0,5.35,0,8.4,.22,6.8,W2);b(0,5.62,0,8.0,.12,6.4,W);// the deck, then a rail round it
  for(const k of[-3.2,3.2]){b(0,6.7,k,8.2,.09,.09,W2);b(0,6.2,k,8.2,.07,.07,W2)}for(const a of[-4.1,4.1]){b(a,6.7,0,.09,.09,6.4,W2);b(a,6.2,0,.07,.07,6.4,W2);for(const k of[-3.2,0,3.2])b(a,6.2,k,.1,1.1,.1,W2)}
  b(.4,7.0,.5,5.6,2.6,4.0,W2);b(.4,7.45,-1.55,5.0,1.1,.08,GL);b(-2.45,7.45,.5,.08,1.1,3.2,GL);b(.4,8.45,.4,7.2,.16,5.8,Y);// the cabin, open toward the wave, under a tin roof
  for(let i=0;i<7;i++)b(4.45,.6+i*.8,1.6,.05,.07,.8,W2);for(const k of[1.2,2.0])b(4.45,2.6,k,.08,6.2,.08,W2)}
 // ---- the boats that wait where the reef ends: long open boats with an engine and a sun cover, and a bigger one behind them
 const{boat,cruiser,tender,hull}=marina(),WH=[.86,.86,.82],DK=[.55,.56,.55];
 // somebody sitting, facing the bow: knees up, elbows on them
 const SK=[.27,.15,.09],man=(x,y,k,c,hat)=>{box(x,y+.12,k,.34,.24,.34,[.09,.10,.13]);for(const s of[-.11,.11]){box(x+.26,y+.22,k+s,.44,.15,.14,[.09,.10,.13]);box(x+.45,y+.0,k+s,.12,.42,.11,SK);box(x+.10,y+.50,k+s*2.05,.10,.30,.10,c);box(x+.24,y+.36,k+s*1.8,.30,.08,.08,SK)}
  box(x+.02,y+.42,k,.22,.40,.32,c);box(x+.05,y+.62,k,.20,.14,.42,c);box(x+.07,y+.73,k,.10,.10,.10,SK);box(x+.09,y+.87,k,.18,.21,.155,SK);hat?(box(x+.10,y+.97,k,.36,.025,.34,hat),box(x+.08,y+1.02,k,.20,.09,.18,hat)):box(x+.065,y+.95,k,.19,.10,.17,[.03,.025,.02])};
 /* from 51.0 on the game has modelled boats and no hull(): use those */const longboat=(cover,stripe)=>!hull?(cover?'skiff':'speed'):()=>{hull(8.6,2.2,.95,.62,WH,DK);box(-.2,.62,1.05,6.6,.10,.06,stripe);box(-.2,.62,-1.05,6.6,.10,.06,stripe);box(-4.35,1.05,0,.55,1.0,.5,[.06,.06,.07]);box(-4.3,.25,0,.25,1.2,.2,[.06,.06,.07]);
  if(cover){for(const a of[-2.2,1.4])for(const k of[-.85,.85])box(a,1.75,k,.05,2.0,.05,[.75,.75,.75]);box(-.4,2.78,0,4.3,.08,2.1,cover)}
  man(-3.3,.95,.25,[.08,.16,.32],[.80,.78,.70]);man(.5,.78,-.45,[.62,.13,.10]);man(1.2,.78,.4,[.86,.86,.84],[.10,.12,.16]);box(-1.3,.72,0,.7,.42,.45,[.82,.84,.86])};
 boat(452,42,-1.9,longboat([.80,.80,.76],[.08,.25,.50]));boat(476,8,-2.3,longboat(null,[.70,.12,.08]));boat(505,64,-1.6,longboat([.12,.30,.52],[.08,.08,.09]));boat(540,18,-2.0,longboat([.78,.78,.74],[.10,.42,.40]));boat(492,-48,-2.6,tender);boat(598,-20,-2.2,cruiser)}
