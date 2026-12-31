// Light, sky, water and weather. Each place knows which way its beach faces, so the sun comes up and goes down where it really does.
import * as T from 'three';const mixn=(a,b,t)=>a+(b-a)*t,C=(r,g,b)=>new T.Color(r,g,b),D=Math.PI/180,V=(x,y,z)=>new T.Vector3(x,y,z);
// ax: compass heading of the ride. right: a right-hand wave (the world is built as a left and shown mirrored).
// sunAt: compass direction and height of the sun (the moon at night) there, in the months the wave is best.
// h: wave height in meters, early and at its biggest. fat: 0 throws a barrel, 1 crumbles. sec: [seconds, + up to, speed, + up to] for the fast part and the open part.
// Devereux is one square on the beach page with two breaks in it, and you pick which one to surf (half: its name on the square, of: the square it belongs to): the reef off the causeway, or the sand in front of the long wooden shelter.
// bigger: what changes when the swell is head high or more. fit: how much of the usual face height this place gets on that size
const DEVEREUX={reef:'devereux',near:175,stop:165,bay:[4.4e-4,1.0e-3],clear:.12,see:[.46,.62],murk:1,bed:4,reefy:.7,region:'namerica',name:'Devereux Beach',place:'The reef, Marblehead, Massachusetts',near_:'Marblehead, MA',half:'Reef',ax:90,right:1,suit:2,best:'medium',most:3.7,h:[1.2,1.9],fat:.45,break:{from:1.3,over:1.9,thick:.95,cast:.90,pace:.92,roll:[2.4,4.6,.3],run:{near:[13,21],far:[22,30],odds:.24}},sec:[[2.0,1.2,7.2,.8],[3.6,1.8,5.6,.9]],par:10,rep:.84,other:{sec:[[1.6,1.0,7.0,.8],[2.0,1.2,5.6,.9]],part:.5},note:'The reef off the causeway. The right is the long one.',
  sunAt:{morning:[126,9],midday:[186,28.2],afternoon:[220,18],dusk:[241,3],night:[95,34]},
  deep:C(.008,.036,.036),shallow:C(.15,.32,.25),absorb:V(1,.34,.42).multiplyScalar(2),sand:C(.125,.109,.093),
  rough:{deep:C(.054,.052,.037),shallow:C(.29,.29,.18),absorb:V(.55,.62,1).multiplyScalar(2.2)}};
const DEVSAND={...DEVEREUX,reef:'devsand',sand_:1,place:'The beach break, Marblehead, Massachusetts',half:'Beach break',of:'devereux',near:88,stop:0,at:[-660,-92],turn:24,bay:[2.0e-4,4.0e-4],ax:66,reefy:.05,bed:0,see:[.52,.68],fat:.35,par:7,most:3.5,rep:.7,other:null,h:[1.0,1.35],fit:{medium:.87,roll:.70},lines:{n:3,gap:78,tall:.88,wide:120},
  call:['The beach break','A small one, close to shore. You can go both ways'],note:'The sand in front of the long wooden shelter. Waist to chest most days, and it goes both ways.',
  break:{from:1.2,over:1.7,thick:1.0,cast:.88,pace:1.04,roll:[1.4,2.6,.15],run:{near:[6.5,8.5],far:[8.5,10.5],odds:.3}},sec:[[1.8,1.2,7.6,.8],[1.4,1.0,5.6,.9]],
  bigger:{near:168,at:[-660,-106],par:8,call:['The beach break','Big swell today, so it breaks further out. You can go both ways'],
   break:{from:1.2,over:1.7,thick:1.0,cast:.88,pace:1.04,roll:[1.6,3.0,.15],run:{near:[11,14],far:[14,18],odds:.35}}}};
export const PLACES={
 noronha:{reef:'noronha',near:75,stop:620,clear:.85,see:[.050,.02],fish:[0,1,4],bed:0,reefy:.25,region:'southamerica',name:'Cacimba do Padre',near_:'Fernando de Noronha, Brazil',place:'Fernando de Noronha, Brazil',ax:62,best:'big',h:[1.7,2.7],fat:.03,break:{from:.7,over:.8,thick:.90,cast:1.08,pace:1.02,roll:[1.9,3.7,.28],run:{near:[16,28],far:[34,52],odds:.18}},point:{turn:10,out:22,x:-200,up:0,rocks:[[-408,-224],[-333,-268],[-316,-268],[-279,-234],[-250,-166],[-234,-128],[-230,-56],[-252,50],[-300,100],[-530,100],[-530,-10]],stay:[200,620],floor:[[0,0],[22,.8],[45,1.5],[80,2.4],[120,3.4],[200,5.2],[290,7.2]]},sec:[[3.2,1.7,9.2,.95],[4.2,1.9,5.8,.9]],par:15,note:'A hollow left that throws right off the Dois Irmãos rocks and runs down a golden beach.',
  sunAt:{morning:[102,9],midday:[118,60],afternoon:[258,30],dusk:[258,3],night:[250,34]},
  deep:C(.003,.100,.142),shallow:C(.040,.365,.365),absorb:V(1,.24,.17).multiplyScalar(1.05),sand:C(.60,.47,.31),
  rough:{deep:C(.020,.075,.095),shallow:C(.12,.34,.31),absorb:V(.95,.36,.34).multiplyScalar(1.5)}},
 skeletonbay:{reef:'skeletonbay',near:58,stop:1900,air:1.7,clear:.10,see:[.23,.36],murk:1,bed:0,reefy:.02,region:'africa',name:'Skeleton Bay',place:'Walvis Bay, Namibia',ax:45,suit:1,best:'big',h:[2.4,3.4],most:4.6,fat:0,break:{from:.75,over:.6,thick:1.02,cast:1.10,pace:1.16,roll:[1.2,2.6,.15],run:{near:[48,80],far:[110,165],odds:.40}},sec:[[4.8,2.6,9.8,1],[2.6,1.4,6.1,.9]],par:26,note:'A left that peels down two kilometers of empty sand, right beside the beach. One barrel after another, if you can stay with it.',
  bigger:{near:105},
  sunAt:{morning:[64,9],midday:[356,47],afternoon:[312,30],dusk:[293,3],night:[250,34]},
  deep:C(.030,.038,.018),shallow:C(.290,.262,.055),absorb:V(.62,.46,1.05).multiplyScalar(1.9),sand:C(.50,.385,.25)},
 gland:{near:1,stop:1100,lag:2600,edge:[0,.08,.75,200,12],reef_:[1010,1,260],clear:1,see:[.036,0],fish:[3,1,4],bed:1,reefy:.8,region:'asia',name:'G-Land',place:'Java, Indonesia',ax:55,best:'big',h:[2.6,3.8],fat:0,break:{from:.7,over:.8,thick:1.02,cast:1.08,pace:1.10,roll:[1.8,3.6,.25],run:{near:[22,36],far:[42,64],odds:.34}},sec:[[3.2,1.9,9.6,1],[3.8,1.8,6.0,.9]],par:20,note:'A long, fast left on a coral reef at the edge of the Java jungle. Money Trees first, then Launching Pads and the barrels at Speedies.',
  sunAt:{morning:[67,9],midday:[354,60],afternoon:[300,30],dusk:[292,3],night:[262,34]},
  deep:C(.004,.038,.066),shallow:C(.12,.45,.40),absorb:V(1,.25,.22).multiplyScalar(1.22),sand:C(.66,.60,.44)},
 pipeline:{reef:'pipeline',near:110,clear:0.85,see:[.042,0],fish:[0,1,4],bed:2,reefy:0.75,region:'pacific',name:'Pipeline',place:'Oahu, Hawaii',ax:45,best:'big',h:[3.3,4.25],fat:0,sec:[[3,1.9,9.9,1],[3.9,1.8,5.5,.9]],par:17,note:'Heavy, hollow left over a shallow reef, very close to the sand.',
  sunAt:{morning:[117,8],midday:[176,47],afternoon:[230,29],dusk:[246,3.2],night:[262,34]},
  deep:C(.004,.036,.050),shallow:C(.13,.44,.43),absorb:V(1,.27,.24).multiplyScalar(1.35),sand:C(.62,.50,.34)},
 trestles:{reef:'trestles',near:80,clear:0.12,see:[.24,.45],murk:1,bed:3,reefy:0.7,region:'namerica',name:'Lower Trestles',place:'San Clemente, California',ax:107,right:1,suit:1,best:'medium',h:[1.6,2.4],fat:.72,break:{from:1.7,over:2.4,thick:.72,cast:.74,pace:.86,roll:[4,7.5,.35],run:{near:[21,34],far:[44,62],odds:.16}},sec:[[2.4,1.4,7.4,.8],[4.4,2.2,5.6,.9]],par:10,rep:.84,note:'A clean peak with a long, easy right and a quicker left. Built for turns, not barrels.',
  sunAt:{morning:[91,9],midday:[192,60.4],afternoon:[254,30],dusk:[273,3],night:[236,34]},
  deep:C(.010,.048,.048),shallow:C(.18,.40,.29),absorb:V(1,.32,.44).multiplyScalar(1.8),sand:C(.50,.43,.32)},
 jbay:{reef:'jbay',near:130,clear:0.42,see:[.115,.12],fish:[0,0],bed:4,reefy:0.8,region:'africa',name:'Jeffreys Bay',near_:'South Africa',place:'Supertubes, South Africa',ax:340,right:1,suit:1,best:'big',h:[2.2,3.2],fat:.10,break:{pace:1.12,cast:1.02,roll:[2.6,5,.3],run:{near:[42,70],far:[88,128],odds:.36}},sec:[[3.2,2.0,9.6,1],[4.4,1.8,6.4,.9]],par:22,note:'One of the longest, fastest rights on earth. Hold your line and it keeps going.',
  sunAt:{morning:[54,9],midday:[353,32.6],afternoon:[322,22],dusk:[301,3],night:[263,34]},
  deep:C(.006,.044,.042),shallow:C(.13,.36,.29),absorb:V(1,.30,.37).multiplyScalar(1.7),sand:C(.74,.66,.48)},
 macaronis:{reef:'macaronis',near:210,clear:1,see:[.040,0],fish:[3,1,4],bed:1,reefy:0.62,region:'asia',name:'Macaronis',near_:'Mentawais, Indonesia',place:'The Mentawais, Indonesia',ax:10,best:'big',h:[1.8,2.6],fat:.06,break:{from:.8,over:.9,thick:.84,cast:1.10,pace:.95,roll:[1.8,3.6,.25],run:{near:[16,26],far:[30,42],odds:.14}},sec:[[3.6,1.8,9.0,.9],[4.0,1.8,5.9,.9]],par:16,note:'A perfect left: barrel off the takeoff, then a clean wall into a calm channel.',
  sunAt:{morning:[66,9],midday:[348,63.4],afternoon:[299,30],dusk:[293,3],night:[244,34]},
  deep:C(.004,.048,.062),shallow:C(.13,.47,.41),absorb:V(1,.25,.25).multiplyScalar(1.32),sand:C(.78,.70,.54)},
 teahupoo:{reef:'teahupoo',air:.24,clear:1,see:[.034,0],fish:[3,2,1],bed:1,reefy:0.8,region:'pacific',name:'Teahupo\'o',place:'Tahiti, French Polynesia',ax:324,best:'huge',lag:2600,h:[3.4,4.8],fat:0,break:{from:.7,over:.7,thick:1.35,cast:1.08,pace:1.04,roll:[1.2,2.4,.15],run:{near:[12,19],far:[22,30],odds:.14}},sec:[[3.0,1.4,9.8,1],[2.4,1.2,5.6,.9]],par:20,note:'The heaviest wave of them all. The reef jumps up out of deep water and the whole ocean folds over.',
  sunAt:{morning:[62,9],midday:[352,48.6],afternoon:[311,30],dusk:[295,3],night:[254,34]},
  deep:C(.004,.038,.066),shallow:C(.10,.46,.50),absorb:V(1,.24,.19).multiplyScalar(1.1),sand:C(.46,.42,.32)},
 snapper:{reef:'snapper',map:1,air:.22,near:60,stop:420,point:{turn:42,out:68,x:-190,up:22,stay:[260,640],floor:[[0,0],[34,.7],[60,1.1],[120,2.15],[180,3.05],[270,4.6]]},clear:1,see:[.052,0],fish:[0,0,2],bed:0,reefy:.12,region:'australia',name:'Snapper Rocks',place:'Gold Coast, Australia',ax:287,right:1,best:'medium',h:[2.5,3.1],fat:0,break:{from:.7,over:.8,thick:.92,cast:1.03,pace:1.04,roll:[2.6,5,.3],run:{near:[34,58],far:[78,120],odds:.32}},sec:[[2.8,1.6,9.2,.9],[4.6,2.0,5.8,.9]],other:{sec:[[1.6,1.0,6.4,.8],[2.0,1.2,5.4,.9]],part:.3},par:17,note:'The start of the Superbank: a quick right over sand that can run toward Kirra.',
  sunAt:{morning:[86,10],midday:[345,63],afternoon:[286,30],dusk:[269,3.2],night:[70,32]},
  deep:C(.006,.062,.068),shallow:C(.19,.53,.45),absorb:V(1,.26,.27).multiplyScalar(1.38),sand:C(.80,.70,.50)},
 glassworks:{pool:1,aurora:2.2,air:.5,same:1,clear:1,see:[.016,0],reefy:0,region:'pool',name:'The Glass House',place:'Moose Creek, Alaska',ax:20,best:'big',fat:0,sizes:{small:{name:'Waist high',h:[.98,1.02]},medium:{name:'Chest high',h:[1.32,1.38]},big:{name:'Head high',h:[1.74,1.82]}},sec:[[4.2,0,8.4,0],[4.2,0,5.7,0]],par:12,note:'Palm trees and warm water under glass, with snow and spruce all around. The same perfect wave every time.',
  sunAt:{morning:[80,12],midday:[172,56],afternoon:[238,32],dusk:[262,3.2],night:[230,36]},
  deep:C(.004,.070,.100),shallow:C(.075,.42,.475),absorb:V(1,.20,.135).multiplyScalar(1.2),sand:C(.085,.33,.40)},
 unstad:{reef:'unstad',clear:0.5,see:[.085,.08],fish:[0],bed:3,reefy:0.6,region:'europe',name:'Unstad',place:'Lofoten, Norway',later:1,ax:225,right:1,suit:2,aurora:1,h:[2.7,3.5],fat:0,sec:[[2.5,1.5,9.4,.9],[4.6,1.8,5.6,.9]],par:17,note:'Inside the Arctic Circle. Water near 41°F, snow on the peaks, and northern lights after dark.',
  sunAt:{morning:[106,4.5],midday:[184,19.6],afternoon:[232,12],dusk:[258,2.6],night:[120,24]},
  deep:C(.008,.040,.046),shallow:C(.14,.38,.31),absorb:V(1,.36,.38).multiplyScalar(1.7),sand:C(.40,.37,.32)},
 bells:{reef:'bells',near:245,stop:330,clear:.35,see:[.115,.12],bed:4,reefy:.7,region:'australia',name:'Bells Beach',place:'Victoria, Australia',ax:55,right:1,suit:1,best:'big',h:[2.2,3.3],fat:.38,break:{from:1.2,over:1.6,thick:.92,cast:.86,pace:.98,roll:[2.8,5.2,.32],run:{near:[26,42],far:[52,78],odds:.28}},sec:[[2.6,1.6,8.6,.9],[4.6,2.0,5.8,.9]],par:15,rep:.88,note:'A long, powerful right that walls up off the headland and runs in to the beach. Big open turns, and now and then a barrel.',
  sunAt:{morning:[79,9],midday:[2,48],afternoon:[302,30],dusk:[276,3],night:[60,34]},
  deep:C(.005,.040,.046),shallow:C(.10,.36,.33),absorb:V(1,.29,.32).multiplyScalar(1.6),sand:C(.62,.40,.21)},
 trespalmas:{reef:'trespalmas',near:323,stop:420,clear:1,see:[.036,0],fish:[1,3,4],bed:1,reefy:.8,region:'namerica',name:'Rincón',place:'Puerto Rico',ax:140,right:1,best:'huge',h:[3.6,5],fat:.12,break:{from:.9,over:1.1,thick:.98,cast:.96,pace:1.02,roll:[2.4,4.6,.28],run:{near:[20,32],far:[36,52],odds:.24}},sec:[[3.0,1.8,9.4,1],[4.4,2.0,5.9,.9]],par:18,note:'Tres Palmas is Puerto Rico\'s big wave. It only wakes up at double overhead, then a long open right runs down the outer reef.',
  sunAt:{morning:[116,9],midday:[189,49.9],afternoon:[231,30],dusk:[246,3],night:[76,34]},
  deep:C(.004,.036,.066),shallow:C(.095,.36,.33),absorb:V(1,.25,.22).multiplyScalar(1.32),sand:C(.74,.63,.49)},
 devereux:DEVEREUX,devsand:DEVSAND};
// Regions, in the order they are listed. One shows up as soon as a place in it is ready to surf.
// To add a surf spot: one entry in PLACES with its region (the wave itself), one in SPOTS in spots.js (photo, clip, map, facts) and its land in beach.js
export const REGIONS={pacific:'Pacific Islands',namerica:'North America',asia:'Asia',australia:'Australia',africa:'Africa',europe:'Europe',pool:'Wave pool'};
export const TIMES={
 morning:{name:'Early morning',sunC:C(5.6,3.7,2.1),zen:C(.075,.19,.47),hor:C(.80,.68,.64),warm:C(1.75,1.02,.55),clouds:.62,amb:C(.40,.40,.46),fog:C(.72,.62,.58),fogK:.00075,exp:1.22,glow:1.3},
 midday:{name:'Midday',sunC:C(8.2,7.6,6.7),zen:C(.040,.20,.66),hor:C(.55,.85,1.10),warm:C(.80,.98,1.08),clouds:.64,amb:C(.27,.34,.42),fog:C(.62,.82,.96),fogK:.00036,exp:.94,glow:.5},
 afternoon:{name:'Afternoon',sunC:C(7.6,6.5,5.0),zen:C(.045,.22,.70),hor:C(.56,.84,1.10),warm:C(1.15,1.02,.84),clouds:.70,amb:C(.26,.33,.41),fog:C(.66,.82,.94),fogK:.00042,exp:1,glow:1},
 dusk:{name:'Dusk',sunC:C(4.3,1.75,.62),zen:C(.070,.105,.30),hor:C(.86,.46,.36),warm:C(2.5,.95,.32),clouds:.74,amb:C(.40,.31,.35),fog:C(.62,.36,.32),fogK:.00060,exp:1.24,glow:2.2},
 night:{name:'Moonlight',sunC:C(.62,.74,.95),zen:C(.0085,.0155,.040),hor:C(.030,.048,.082),warm:C(.055,.066,.090),clouds:.58,amb:C(.018,.026,.044),fog:C(.022,.034,.058),fogK:.0006,exp:3.3,glow:.45,night:1}};
export const WEATHER={
 clear:{name:'Clear'},
 cloudy:{name:'Cloudy',over:.80,sun:.34,fogK:1.7},
 rain:{name:'Rain, calmer water',over:1,sun:.12,dark:.62,fogK:3.6,rain:1,chop:.85},
 storm:{name:'Storm',over:1,sun:.10,dark:.46,fogK:3.2,rain:.7,chop:1.1,storm:1},
 snow:{name:'Snow',over:1,sun:.2,dark:.92,fogK:4.5,snow:1,cool:1}};
// Real skies, photographed (Poly Haven, public domain). el and u: where the sun stands in the picture. avg, hz: its average and horizon color.
export const SKIES={
 midday:{el:47.9,u:.5951,avg:[.1622,.1928,.2844],hz:[.1605,.1658,.2033],sat:1.55,tint:[.88,1.02,1.06]},
 afternoon:{el:43.0,u:.6005,avg:[.165,.1811,.179],hz:[.1497,.1669,.1569],sat:1.5,tint:[.93,1.0,1.17]},
 morning:{el:4.6,u:.6119,avg:[.1428,.169,.2102],hz:[.1533,.147,.1338],sat:1.3,tint:[1.05,1,.97]},
 dusk:{el:2.1,u:.6049,avg:[.1932,.1806,.2281],hz:[.1018,.0917,.1065],sat:1.35,tint:[1.10,.98,.95]},
 overcast:{el:34.7,u:.4667,avg:[.1499,.1479,.1476],hz:[.0851,.0805,.0768],sat:1,tint:[.96,1,1.05]}};
// a peak can be ridden both ways. Going the other way you look the other way down the beach, so the sun stands on the other side
// Sunset is the one time of day that isn't true to the compass: you ride toward it the way you chose to go, just seaward of the shoulder
const SUNSET=-25,SUNH=4.2;
// see: how much one metre of water hides, and how green-brown it is on a good day. murk: 1 where it stays cloudy in good weather too. bed: what the bottom is made of (under.js)
export function makeDay(place,time,weather,right,other){const p=PLACES[place],t=TIMES[time],w=WEATHER[weather],[az,el]=p.sunAt[time],R=right===undefined?!!p.right:!!right,a=time==='dusk'?(other?180-SUNSET:SUNSET)*D:(az-p.ax-(R!==!!p.right?180:0))*(R?-1:1)*D,e=time==='dusk'?SUNH*D:el*D;
 const sun=V(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)),o=w.over||0,dk=w.dark||1;
 const lum=c=>.25*c.r+.65*c.g+.10*c.b,grey=(c,k)=>{const l=lum(c)*dk;return c.clone().multiplyScalar(dk).lerp(C(l*.95,l*1.0,l*(w.cool?1.12:1.06)),k*.85)};
 // cloud spreads the sun's light over the whole sky: less from the sun, more from everywhere
 const hor=grey(t.hor.clone().lerp(t.warm,o*.12),o),zen=grey(t.zen.clone().lerp(t.hor,o*.62),o);
 const out={reefy:p.reefy??.6,clear:p.pool?1-o*.25:(p.clear??.5)*(1-o)*(t.night?0:Math.min(1,Math.max(0,(sun.y-.06)/.40))),place:p,time:t,weather:w,sun,sunColor:t.sunC.clone().multiplyScalar((w.sun||1)*(p.pool&&t.night?2.6:1)).lerp(C(1,1,1).multiplyScalar(lum(t.sunC)*(w.sun||1)),o*.5),zenith:zen,horizon:hor,warm:grey(t.warm,o),clouds:t.clouds,over:o,glow:t.glow*(1-o*.8),night:t.night||0,
  amb:grey(t.amb.clone().multiplyScalar(1+o*.7),o).add(p.pool&&t.night?C(.070,.098,.110):C(0,0,0)),fog:grey(t.fog,o),fogK:t.fogK*(w.fogK||1),photo:null,exp:t.exp*(1+o*(t.night&&!p.pool?1.25:.16))*(p.pool&&t.night?.50:1),aurora:(p.aurora||0)*(t.night||0)*(1-o*.75),rain:w.rain||0,snow:w.snow||0,chop:w.chop||1,storm:w.storm||0,deep:grey(p.deep.clone(),o*.50).multiplyScalar(dk**-.35),shallow:grey(p.shallow.clone(),o*.58).multiplyScalar((1-o*.10)*dk**-.35),absorb:p.absorb.clone().lerp(V(.62,.40,.44).multiplyScalar(p.absorb.x),o*.34),sand:p.sand.clone()};
 // a beach whose water turns brown and gray when a storm stirs up the bottom
 if(p.rough){const k=w.storm?1:w.rain?.55:o*.30;out.deep.lerp(p.rough.deep,k);out.shallow.lerp(p.rough.shallow,k);out.absorb.lerp(p.rough.absorb,k)}
 if(!t.night){const k=o>.5?'overcast':time,s=SKIES[k],L=a=>.25*a[0]+.65*a[1]+.10*a[2],G=(lum(hor)*.5+lum(zen)*.5)*(o>.5?1.05:time==='dusk'?.66:1)/L(s.avg),tc=o>.5?[hor.r,hor.g,hor.b].map(x=>mixn(1,x/lum(hor),.55)):[1,1,1];
  const g=s.tint.map((x,i)=>x*G*tc[i]),grade=a=>{const c=a.map((x,i)=>x*g[i]),l=L(c);return C(...c.map(x=>Math.max(0,l+(x-l)*s.sat)))};
  out.photo={k,el:s.el,u:s.u,sat:s.sat,gain:V(...g),h:e/D,a};const hz=grade(s.hz);out.fog.lerp(hz,.8);out.horizon.lerp(hz,.6)}
 return out}
// one live set of values that every shader points at
export function liveDay(d){return Object.assign({},d)}
export function setDay(live,d){for(const k in d){const v=d[k];if(live[k]&&live[k].copy&&v.copy)live[k].copy(v);else live[k]=v}}
// a place can have a second set of numbers for the days when the swell is head high or more
export const placeOf=(at,size)=>{const p=PLACES[at]||PLACES.pipeline,q=p.bigger;return q&&(size==='over'||size==='big'||size==='huge')?q.all||(q.all={...p,...q}):p};
