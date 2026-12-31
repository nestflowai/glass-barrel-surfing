// What kind of wave turns up. Beach, size, wind and a little chance go in; the shape and speed of one wave come out.
// Everything else (the water, the ride, the spray) reads the wave made here, so a new beach or a new wind is only new numbers.
import {PLACES,placeOf} from './days.js';import {POOL} from './pool.js';
// how a wave breaks, when somebody asks for one kind (Build your own in the menus). With nothing asked, the beach, the size and the wind decide
export const KINDS={barrel:{fat:[.02,.12],most:1},peel:{fat:[.46,.58]},open:{fat:[.46,.58],least:1},roll:{soft:1}}; // most: a beach that is hollower by itself stays that way. least: one that is softer stays soft
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
// face height in meters: how big at the start of the ride, and at its biggest
export const SIZES={
 small:{name:'Knee to waist',h:[.72,.95]},
 medium:{name:'Waist to head',h:[1.25,1.65]},
 roll:{name:'Big, soft rollers',h:[1.55,2.15],soft:1}, // tall but gentle: a long smooth slope with a crumbling top, at any beach
 over:{name:'Overhead',h:[1.85,2.45]},
 big:{name:'Overhead to double',h:[2.7,3.5]},
 huge:{name:'Triple overhead',h:[4.7,5.5]}};
// out: blowing from the beach out to sea (+1) or in from the sea (-1). side: along the wave. mps: speed
export const WINDS={
 none:{name:'Calm, no wind',out:.12,side:0,mps:.15},
 light:{name:'Light offshore',out:1,side:0,mps:3.5},
 off:{name:'Strong offshore',out:1,side:0,mps:9},
 left:{name:'Across, from the left',out:.15,side:1,mps:6},
 right:{name:'Across, from the right',out:.15,side:-1,mps:6},
 on:{name:'Onshore',out:-1,side:0,mps:6.5}};
// how long the ride can be. Mixed is what the ocean does: mostly shorter ones, and now and then one from way outside
export const RIDES={
 mix:{name:'Every wave different'},
 near:{name:'Short, close to the beach'},
 far:{name:'Long, breaks far out'}};
export const REF=3.8; // the wave every number in the ride was first tuned on
// Waves come in sets: three or four bigger ones, one behind the other, then a lull. The first is rarely the best one, the third usually is.
// One swell keeps its character from wave to wave, how big it is, how thick and how far it throws. Every wave in it is still its own
export const setOf=seed=>{const q=((seed%7)+7)%7,n=q<3?3:4;return{n,pos:q<3?q:q-3,id:Math.floor(seed/7)}};
const SET=[.93,1.03,1.08,.99];
export function makeSwell({at='pipeline',size='big',wind='light',len='mix',seed=1,storm=0,rain=0,flip=false,kind=''}={}){
 const p=placeOf(at,size),same=p.same;if(same)seed=typeof same==='number'?same:1; // a machine makes the same wave every time
 let s=(seed*7919+13)%2147483647;const r=()=>(s=(s*16807)%2147483647)/2147483647;r();r();
 const z_=p.pool?p.sizes[size]||p.sizes.big:p.tall&&p.tall[size]||SIZES[size]||SIZES.big,f_=p.fit&&p.fit[size]||1,m_=Math.min(f_,(p.most||9)/z_.h[1]),z=m_<1?{...z_,h:z_.h.map(h=>h*m_)}:z_,b=p.break||{};let w=WINDS[wind]||WINDS.light;
 if(storm)w={...(wind==='none'||wind==='light'?WINDS.on:w),mps:Math.max(w.mps*1.5,13)}; // in a storm the wind is never light
 const st=same?{n:1,pos:0,id:0,same:1}:setOf(seed);let e_=(st.id*104729+4177)%2147483647;const y=()=>(e_=(e_*16807)%2147483647)/2147483647;y();y();const y0=y(),y1=y(),y2=y(),y3=y();
 const big=mix(.95,1.05,y0)*(same?1:SET[st.pos])*mix(.985,1.015,r()),h0=z.h[0]*big,h1=z.h[1]*big*mix(.96,1.06,r()),blow=Math.min(1.45,w.mps/9),off=w.out*blow,
  // how torn up the sea is: under .3 is a mirror, 1 is a windy day, 2 is a gale. Offshore wind smooths the face even when it is strong
  rough=Math.max(/*tall*/p.tall?cl((h1-5)/4)*1.2:0,cl(.10+w.mps*(w.out>.5?.068:.150)*(rain&&!storm?.45:1)+storm*.35,.1,2.2)); // steady rain beats the small chop flat
 // small waves crumble almost everywhere; each beach says from what height it starts to throw, and how hard
 const throws=cl((h1-(b.from??1.1))/(b.over??1.0)),base=mix(.95,p.fat||0,throws);
 const K=!p.pool&&KINDS[kind]||{},soft=z.soft||K.soft,ask=K.fat?mix(...K.fat,y3):0,own=soft?mix(.93,1,y3):cl(base-(off>0?off*.12:off*.75)+(Math.abs(w.side)*blow*.18)+(y3-.5)*.09+(r()-.5)*.04,0,1),fat=K.most?Math.min(own,ask):K.least?Math.max(own,ask):K.fat?ask:own;
 const thick=(b.thick??1)*mix(.91,1.11,y1)*mix(.96,1.04,r())*mix(.85,1.12,cl((h1-1)/4)),cast=(b.cast??1)*mix(.955,1.055,y2)*mix(.985,1.015,r())*(1+off*.05),pace=(b.pace??1)*(soft?.86:1)*mix(.94,1.07,r());
 // where it starts to break. Pipeline has three reefs, each one farther out and deeper: a bigger swell feels the outer ones first.
 // run: seconds from standing up to the sand. The bigger the wave, the likelier it breaks outside
 // roll: seconds the swell runs on green, with a rider already on it, before it feels the bottom and stands up. A beach that drops off fast has almost none
 const L=b.run||{near:[13,22],far:[25,36],odds:.18},odds=len==='far'?1:len==='near'?0:cl(L.odds+(h1-2.6)*.13,.08,.62),a_=r(),b_=r(),far=a_<odds,run=mix(...(far?L.far:L.near),b_),G=b.roll||[1.6,3.4],slow_=r()<(G[2]??.25),roll=mix(G[0],G[1],r())+(slow_?mix(3.5,6.5,r()):0)+(far?1.5:0);
 const reef=!far?'':at==='silverdragon'?'All the way through the city':at==='riyue'?'The boulder shelf':at==='sebastian'?'Outside, past the end of the jetty':at==='lobos'?'Outside, past the two rocks':at==='chicama'?'Outside, by the cape':at==='uluwatu'?'The outside corner':at==='kumari'?'The outside ledge':at==='cloud9'?'The outside ledge':at==='cloudbreak'?'The outside ledge':at==='tsurigasaki'?'Out past the blocks':at==='nazare'?'From way outside':at==='noronha'?'Outside':at==='skeletonbay'?'All the way from the top':at==='gland'?'The outside ledge':at==='trespalmas'?'The outer reef':at==='bells'?'The outside reef':at!=='pipeline'?'An outside wave':h1>4.4&&b_>.66?'Third Reef':h1>2.9?'Second Reef':'An outside wave';
 const S={at,tall:p.tall?1:0/*tall*/,sand:p.sand_||0,lines:p.lines,size,kind:K.soft?'roll':K.fat?kind:'',wind,seed,wall:0,set:st,h:[h0,h1],fat,run,far,reef,roll,slow:slow_,
  thick,       // how heavy the lip is
  cast,                          // how far it throws: wide or almond-shaped barrel
  hold:off,                                                                 // offshore holds the face up, onshore knocks it down early
  pace,                                       // how fast it peels
  chop:(b.chop??1)*mix(.06,1.45,Math.pow(cl((rough-.1)/1.4),.75)),rough,storm,
  bump:Math.max(0,-off)*.9+Math.abs(w.side)*blow*.5+Math.max(0,off-.6)*.35, // how rough it feels under the board
  air:{x:w.side*w.mps*(flip?-1:1),z:-w.out*w.mps},plume:Math.max(/*tall*/p.tall?cl((h1-5)/4)*1.35:0,cl(.12+w.mps*.05+off*1.35,.08,1.6)),
  k:Math.sqrt(h1/REF),c:4.55*Math.sqrt(h1),Vp:4.31*Math.sqrt(h1)};
 if(p.pool){const f=cl(mix(.34,0,cl((z.h[1]-1)/.35)));Object.assign(S,{h:[...z.h],k:Math.sqrt(z.h[1]/REF),c:4.55*Math.sqrt(z.h[1]),Vp:4.31*Math.sqrt(z.h[1]),fat:f,far:false,reef:'',roll:1.1,slow:false,thick:z.h[1]>2.2?1.3:1.18,cast:z.h[1]>2.2?1.12:1.0,pace:1,wall:1,chop:.045,rough:.10,plume:Math.max(S.plume,.9)});S.run=(POOL.run-(z.h[1]>2.2?8:0))/S.c} /* the big wave needs more run up: it starts 8 meters further in, so the camera is not behind the wall */
 return S}
