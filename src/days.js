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
 riyue:{reef:'riyue',near:100,stop:360,point:{turn:45,out:60,x:-190,up:14,top:-330,wash:.5,reef:55,stay:[10,160],floor:[[0,0],[12,1.1],[40,2.6],[80,4.6],[150,7.4]]},clear:.35,see:[.095,.09],fish:[1,0,1],bed:4,reefy:.35,region:'asia',name:'Riyue Bay',place:'Hainan, China',ax:288,right:0,best:'medium',h:[2.1,2.9],fat:.12,break:{from:.8,over:.95,thick:.92,cast:.98,pace:1.0,roll:[2.6,4.8,.32],run:{near:[24,40],far:[50,80],odds:.32}},sec:[[2.8,1.6,8.4,.9],[4.2,1.9,5.8,.9]],other:{sec:[[1.6,1.0,6.4,.8],[2.0,1.2,5.4,.9]],part:.3},par:16,note:'A long left that starts off a green headland, breaks over a shelf of boulders and runs into the bay.',
  sunAt:{morning:[118,9],midday:[184,48],afternoon:[228,30],dusk:[245,3],night:[150,36]},
  deep:C(.007,.044,.046),shallow:C(.090,.260,.180),absorb:V(1,.26,.27).multiplyScalar(1.5),sand:C(.52,.44,.30)},
 sebastian:{reef:'sebastian',near:85,stop:330,clear:.30,see:[.13,.16],murk:1,bed:1,reefy:.12,region:'namerica',name:'Sebastian Inlet',near_:'Florida',place:'First Peak, Florida',ax:333,right:1,best:'medium',most:3.6,h:[1.5,2.5],fat:.10,break:{from:.75,over:1.0,thick:.92,cast:.98,pace:1.02,roll:[1.8,3.4,.22],run:{near:[16,28],far:[34,56],odds:.32}},point:{turn:24,out:38,x:-190,up:16,rocks:[[-315,-182],[-303,-182],[-267,-128],[-234,-86],[-217,-56],[-197,-28],[-192,-2],[-183,50],[-183,90],[-380,90],[-380,-120]],stay:[40,240],floor:[[0,0],[20,.6],[55,.9],[88,1.25],[115,2.1],[135,3.2],[160,4.6],[240,7.0]]},sec:[[2.6,1.6,8.2,.9],[3.4,1.7,5.9,.9]],par:14,note:'Florida\'s famous right. The swell bounces off the curved jetty and doubles up into a steep wedge.',
  sunAt:{morning:[118,9],midday:[184,42],afternoon:[221,30],dusk:[245,3],night:[112,34]},
  deep:C(.007,.058,.070),shallow:C(.150,.420,.350),absorb:V(1,.27,.33).multiplyScalar(1.5),sand:C(.50,.42,.30),
  rough:{deep:C(.030,.070,.066),shallow:C(.24,.34,.26),absorb:V(.85,.45,.60).multiplyScalar(1.9)}},
 lobos:{reef:'lobos',near:70,stop:760,clear:.16,see:[.32,.50],murk:1,bed:0,reefy:.55,region:'southamerica',name:'Punta de Lobos',near_:'Pichilemu, Chile',place:'Pichilemu, Chile',ax:95,suit:2,best:'big',h:[2.0,3.6],fat:.34,break:{from:1.0,over:1.4,thick:1.0,cast:.92,pace:1.05,roll:[3.0,5.6,.32],run:{near:[34,58],far:[72,108],odds:.32}},point:{turn:38,out:50,x:-150,up:20,rocks:[[-208,28],[-196,24],[-180,24],[-150,46],[-100,84],[-90,400],[-225,400],[-225,60]],stay:[300,860],floor:[[0,0],[15,.9],[30,2.0],[50,3.3],[75,4.8],[110,6.5],[180,9.0]]},sec:[[3.0,1.8,8.8,.9],[4.6,2.0,6.0,.9]],par:18,rep:.90,note:'Chile\'s most famous wave. A long left that starts outside two big rocks and runs along the cliff into the bay.',
  sunAt:{morning:[61,9],midday:[356,37.5],afternoon:[326,30],dusk:[294,3],night:[250,34]},
  deep:C(.010,.050,.058),shallow:C(.110,.260,.240),absorb:V(1,.40,.42).multiplyScalar(1.7),sand:C(.22,.205,.185),
  rough:{deep:C(.034,.055,.050),shallow:C(.20,.27,.21),absorb:V(.80,.55,.72).multiplyScalar(2.0)}},
 chicama:{reef:'chicama',near:80,stop:1000,clear:.12,see:[.36,.56],murk:1,bed:0,reefy:.22,region:'southamerica',name:'Chicama',near_:'Puerto Malabrigo, Peru',place:'Puerto Malabrigo, Peru',ax:68,suit:1,best:'medium',h:[1.5,2.5],fat:.46,break:{from:1.4,over:2.0,thick:.80,cast:.86,pace:1.05,roll:[3.4,6.2,.32],run:{near:[52,84],far:[104,148],odds:.40}},point:{turn:40,out:55,x:-190,up:30,stay:[900,1700],floor:[[0,0],[40,.8],[70,1.5],[120,2.6],[170,3.6],[260,5.2],[340,7.1]]},sec:[[2.8,1.8,8.8,.9],[5.0,2.2,6.2,.9]],par:20,rep:.86,note:'One of the longest lefts in the world. It peels off the headland and runs along the desert toward the pier. Set your line and stay with it.',
  sunAt:{morning:[74,9],midday:[352,70],afternoon:[288,30],dusk:[283,3],night:[250,34]},
  deep:C(.020,.052,.046),shallow:C(.205,.310,.225),absorb:V(1,.46,.60).multiplyScalar(1.9),sand:C(.33,.29,.225),
  rough:{deep:C(.044,.058,.044),shallow:C(.26,.29,.19),absorb:V(.75,.60,.95).multiplyScalar(2.2)}},
 uluwatu:{reef:'uluwatu',near:1,stop:1100,lag:2600,edge:[-120,.85,.40,150,12],reef_:[900,1,125],clear:1,see:[.036,0],fish:[3,1,4],bed:1,reefy:.95,region:'asia',name:'Uluwatu',place:'Bali, Indonesia',ax:35,best:'big',h:[2.2,3.4],fat:.12,break:{from:.8,over:1.0,thick:1.0,cast:1.04,pace:1.06,roll:[2.0,4.0,.25],run:{near:[22,36],far:[40,60],odds:.32}},sec:[[3.0,1.7,8.8,1],[3.6,1.7,6.0,.9]],par:18,note:'A left under pale cliffs. You paddle out through a cave, take off at The Peak and race the reef past the cafes.',
  sunAt:{morning:[67,9],midday:[354,60],afternoon:[301,30],dusk:[292,3],night:[262,34]},
  deep:C(.004,.036,.066),shallow:C(.050,.285,.285),absorb:V(1,.25,.22).multiplyScalar(1.22),sand:C(.56,.54,.43)},
 kumari:{reef:'kumari',near:1,stop:1100,edge:[-100,.18,.42,320,12],reef_:[950,1,60],clear:1,see:[.036,0],fish:[3,1,4],bed:1,reefy:.8,region:'asia',name:'Kumari Point',near_:'Andaman Islands',place:'Little Andaman, India',ax:35,right:1,best:'big',h:[2.2,3.4],fat:.12,break:{from:.8,over:1.0,thick:.98,cast:1.02,pace:1.04,roll:[2.0,4.0,.25],run:{near:[22,36],far:[40,60],odds:.30}},sec:[[3.0,1.7,8.8,1],[3.4,1.6,6.0,.9]],par:18,note:'A fast right along a reef that earthquakes lifted out of the sea. Forest, no houses, and you get there by boat.',
  sunAt:{morning:[73,9],midday:[339,82],afternoon:[285,30],dusk:[288,3],night:[255,34]},
  deep:C(.005,.042,.070),shallow:C(.13,.47,.42),absorb:V(1,.25,.22).multiplyScalar(1.22),sand:C(.74,.71,.60)},
 cloud9:{reef:'cloud9',near:1,stop:395,lag:230,edge:[-210,.03,.09,12],reef_:[210,.85,170],off:{small:4,roll:4,medium:14,over:34,big:58,huge:76},clear:1,see:[.040,0],fish:[3,1,2],bed:1,reefy:.8,region:'asia',name:'Cloud 9',place:'Siargao, Philippines',ax:312,right:1,best:'big',h:[2.3,3.4],fat:0,break:{from:.7,over:.72,thick:1.10,cast:1.08,pace:1.08,roll:[1.4,2.8,.2],run:{near:[14,24],far:[26,40],odds:.24}},sec:[[3.0,1.5,9.4,1],[2.8,1.4,5.6,.9]],par:18,note:'A short, thick, hollow right that folds over a shallow reef, right in front of the tower at the end of the boardwalk.',
  sunAt:{morning:[100,9],midday:[190,60],afternoon:[255,30],dusk:[261,3],night:[120,34]},
  deep:C(.005,.038,.060),shallow:C(.088,.345,.285),absorb:V(1,.24,.23).multiplyScalar(1.2),sand:C(.55,.52,.36)},
 cloudbreak:{reef:'cloudbreak',near:1,stop:560,lag:2600,edge:[-210,.55,.62,60,14],clear:1,see:[.034,0],fish:[3,1,2],bed:1,reefy:.8,region:'pacific',name:'Cloudbreak',place:'Tavarua, Fiji',ax:20,best:'huge',h:[3.2,4.5],fat:.03,break:{from:.7,over:.8,thick:1.08,cast:1.05,pace:1.08,roll:[2,4,.25],run:{near:[24,36],far:[38,50],odds:.30}},sec:[[3.4,2.0,9.8,1],[3.6,1.8,6.0,.9]],par:20,note:'A long, fast left on a reef in the open sea. No beach, only the reef, the tower and the boats. It gets hollower the farther in you go.',
  sunAt:{morning:[63,9],midday:[356,50],afternoon:[310,30],dusk:[294,3],night:[262,34]},
  deep:C(.003,.026,.074),shallow:C(.070,.37,.43),absorb:V(1,.25,.205).multiplyScalar(1.15),sand:C(.56,.56,.43)},
 tsurigasaki:{reef:'tsurigasaki',air:.35,near:78,stop:380,bigger:{near:138},clear:.10,see:[.20,.32],murk:1,bed:0,reefy:.02,region:'asia',name:'Tsurigasaki',place:'Ichinomiya, Japan',ax:351,right:1,suit:1,best:'medium',h:[1.5,2.2],most:4.4,fat:.22,break:{from:1.0,over:1.2,thick:.90,cast:.95,pace:1.0,roll:[2.2,4.4,.3],run:{near:[17,27],far:[34,50],odds:.24}},sec:[[2.6,1.5,6.8,.9],[4.0,1.9,5.4,.9]],par:11,note:'Where surfing was in the Olympics for the first time. Short, punchy peaks between rows of concrete blocks, and a shrine gate on the sand.',
  sunAt:{morning:[96,9],midday:[185,54.6],afternoon:[246,30],dusk:[268,3],night:[120,34]},
  deep:C(.028,.046,.038),shallow:C(.160,.192,.148),absorb:V(.90,.52,.86).multiplyScalar(2.0),sand:C(.32,.27,.21)},
 nazare:{reef:'nazare',map:0,air:.55,near:320,stop:620,point:{turn:36,out:40,x:-20,up:0,top:-262,stay:[260,560],floor:[[0,0],[34,1.3],[70,2.6],[215,6],[480,12.5],[700,21]]},tall:{small:{name:'Head high',h:[1.5,2]},medium:{name:'Double overhead',h:[2.8,3.7]},roll:{name:'Big, soft rollers',h:[3,4],soft:1},over:{name:'20 foot faces',h:[5,6.4]},big:{name:'35 foot faces',h:[8.6,10.8]},huge:{name:'55 foot faces',h:[14,17]}},clear:.12,see:[.18,.30],murk:.6,bed:0,reefy:.02,region:'europe',name:'Nazaré',place:'Praia do Norte, Portugal',ax:203,right:1,suit:1,best:'huge',h:[14,17],most:19,fat:.30,break:{from:1.0,over:1.4,thick:1.10,cast:.90,pace:.96,roll:[2.6,4.6,.25],run:{near:[14,20],far:[21,28],odds:.25}},sec:[[3.2,1.8,9.4,1],[4.4,2.0,6.4,.9]],par:14,note:'The biggest waves anyone surfs. An underwater canyon as deep as the Alps are high points straight at this beach, and two swells meet in front of the old fort.',
  sunAt:{morning:[130,9],midday:[183,27.3],afternoon:[221,15],dusk:[237,3],night:[120,34]},
  deep:C(.010,.036,.042),shallow:C(.115,.265,.235),absorb:V(1,.44,.50).multiplyScalar(1.8),sand:C(.56,.43,.28)},
 noronha:{reef:'noronha',near:75,stop:620,clear:.85,see:[.050,.02],fish:[0,1,4],bed:0,reefy:.25,region:'southamerica',name:'Cacimba do Padre',near_:'Fernando de Noronha, Brazil',place:'Fernando de Noronha, Brazil',ax:62,best:'big',h:[1.7,2.7],fat:.03,break:{from:.7,over:.8,thick:.90,cast:1.08,pace:1.02,roll:[1.9,3.7,.28],run:{near:[16,28],far:[34,52],odds:.18}},point:{turn:10,out:22,x:-200,up:0,top:-262,rocks:[[-408,-224],[-333,-268],[-316,-268],[-279,-234],[-250,-166],[-234,-128],[-230,-56],[-252,50],[-300,100],[-530,100],[-530,-10]],stay:[200,620],floor:[[0,0],[22,.8],[45,1.5],[80,2.4],[120,3.4],[200,5.2],[290,7.2]]},sec:[[3.2,1.7,9.2,.95],[4.2,1.9,5.8,.9]],par:15,note:'A hollow left that throws right off the Dois Irmãos rocks and runs down a golden beach.',
  sunAt:{morning:[102,9],midday:[118,60],afternoon:[258,30],dusk:[258,3],night:[250,34]},
  deep:C(.003,.100,.142),shallow:C(.040,.365,.365),absorb:V(1,.24,.17).multiplyScalar(1.05),sand:C(.60,.47,.31),
  rough:{deep:C(.020,.075,.095),shallow:C(.12,.34,.31),absorb:V(.95,.36,.34).multiplyScalar(1.5)}},
 skeletonbay:{reef:'skeletonbay',near:58,stop:1900,air:1.7,clear:.10,see:[.23,.36],murk:1,bed:0,reefy:.02,region:'africa',name:'Skeleton Bay',place:'Walvis Bay, Namibia',ax:45,suit:1,best:'big',h:[2.4,3.4],most:4.6,fat:0,break:{from:.75,over:.6,thick:1.02,cast:1.10,pace:1.16,roll:[1.2,2.6,.15],run:{near:[48,80],far:[110,165],odds:.40}},sec:[[4.8,2.6,9.8,1],[2.6,1.4,6.1,.9]],par:26,note:'A left that peels down two kilometers of empty sand, right beside the beach. One barrel after another, if you can stay with it.',
  bigger:{near:105},
  sunAt:{morning:[64,9],midday:[356,47],afternoon:[312,30],dusk:[293,3],night:[250,34]},
  deep:C(.030,.038,.018),shallow:C(.290,.262,.055),absorb:V(.62,.46,1.05).multiplyScalar(1.9),sand:C(.50,.385,.25)},
 gland:{reef:'gland',near:1,stop:1100,lag:2600,edge:[0,.08,.75,200,12],reef_:[1010,1,260],clear:1,see:[.036,0],fish:[3,1,4],bed:1,reefy:.8,region:'asia',name:'G-Land',place:'Java, Indonesia',ax:55,best:'big',h:[2.6,3.8],fat:0,break:{from:.7,over:.8,thick:1.02,cast:1.08,pace:1.10,roll:[1.8,3.6,.25],run:{near:[22,36],far:[42,64],odds:.34}},sec:[[3.2,1.9,9.6,1],[3.8,1.8,6.0,.9]],par:20,note:'A long, fast left on a coral reef at the edge of the Java jungle. Money Trees first, then Launching Pads and the barrels at Speedies.',
  sunAt:{morning:[67,9],midday:[354,60],afternoon:[300,30],dusk:[292,3],night:[262,34]},
  deep:C(.004,.038,.066),shallow:C(.12,.45,.40),absorb:V(1,.25,.22).multiplyScalar(1.22),sand:C(.66,.60,.44)},
 pipeline:{reef:'pipeline',near:110,clear:0.85,see:[.042,0],fish:[0,1,4],bed:2,reefy:0.75,region:'pacific',name:'Pipeline',place:'Oahu, Hawaii',ax:45,best:'big',h:[3.3,4.25],fat:0,sec:[[3,1.9,9.9,1],[3.9,1.8,5.5,.9]],par:17,note:'Heavy, hollow left over a shallow reef, very close to the sand.',
  sunAt:{morning:[117,8],midday:[176,47],afternoon:[230,29],dusk:[246,3.2],night:[262,34]},
  deep:C(.004,.036,.050),shallow:C(.13,.44,.43),absorb:V(1,.27,.24).multiplyScalar(1.35),sand:C(.62,.50,.34)},
 trestles:{reef:'trestles',near:80,follow:1,clear:0.12,see:[.24,.45],murk:1,bed:3,reefy:0.7,region:'namerica',name:'Lower Trestles',place:'San Clemente, California',ax:107,right:1,suit:1,best:'medium',h:[1.6,2.4],fat:.72,break:{from:1.7,over:2.4,thick:.72,cast:.74,pace:.86,roll:[4,7.5,.35],run:{near:[21,34],far:[44,62],odds:.16}},sec:[[2.4,1.4,7.4,.8],[4.4,2.2,5.6,.9]],par:10,rep:.84,note:'A clean peak with a long, easy right and a quicker left. Built for turns, not barrels.',
  sunAt:{morning:[91,9],midday:[192,60.4],afternoon:[254,30],dusk:[273,3],night:[236,34]},
  deep:C(.010,.048,.048),shallow:C(.18,.40,.29),absorb:V(1,.32,.44).multiplyScalar(1.8),sand:C(.50,.43,.32)},
 jbay:{reef:'jbay',near:130,clear:0.42,see:[.115,.12],fish:[0,0],bed:4,reefy:0.8,region:'africa',name:'Jeffreys Bay',near_:'South Africa',place:'Supertubes, South Africa',ax:340,right:1,suit:1,best:'big',h:[2.2,3.2],fat:.10,break:{pace:1.12,cast:1.02,roll:[2.6,5,.3],run:{near:[42,70],far:[88,128],odds:.36}},sec:[[3.2,2.0,9.6,1],[4.4,1.8,6.4,.9]],par:22,note:'One of the longest, fastest rights on earth. Hold your line and it keeps going.',
  sunAt:{morning:[54,9],midday:[353,32.6],afternoon:[322,22],dusk:[301,3],night:[263,34]},
  deep:C(.006,.044,.042),shallow:C(.13,.36,.29),absorb:V(1,.30,.37).multiplyScalar(1.7),sand:C(.74,.66,.48)},
 macaronis:{reef:'macaronis',near:210,follow:1,clear:1,see:[.040,0],fish:[3,1,4],bed:1,reefy:0.62,region:'asia',name:'Macaronis',near_:'Mentawais, Indonesia',place:'The Mentawais, Indonesia',ax:10,best:'big',h:[1.8,2.6],fat:.06,break:{from:.8,over:.9,thick:.84,cast:1.10,pace:.95,roll:[1.8,3.6,.25],run:{near:[16,26],far:[30,42],odds:.14}},sec:[[3.6,1.8,9.0,.9],[4.0,1.8,5.9,.9]],par:16,note:'A perfect left: barrel off the takeoff, then a clean wall into a calm channel.',
  sunAt:{morning:[66,9],midday:[348,63.4],afternoon:[299,30],dusk:[293,3],night:[244,34]},
  deep:C(.004,.048,.062),shallow:C(.13,.47,.41),absorb:V(1,.25,.25).multiplyScalar(1.32),sand:C(.78,.70,.54)},
 teahupoo:{reef:'teahupoo',air:.24,clear:1,see:[.034,0],fish:[3,2,1],bed:1,reefy:0.8,region:'pacific',name:'Teahupo\'o',place:'Tahiti, French Polynesia',ax:324,best:'huge',lag:2600,h:[3.4,4.8],fat:0,break:{from:.7,over:.7,thick:1.35,cast:1.08,pace:1.04,roll:[1.2,2.4,.15],run:{near:[12,19],far:[22,30],odds:.14}},sec:[[3.0,1.4,9.8,1],[2.4,1.2,5.6,.9]],par:20,note:'The heaviest wave of them all. The reef jumps up out of deep water and the whole ocean folds over.',
  sunAt:{morning:[62,9],midday:[352,48.6],afternoon:[311,30],dusk:[295,3],night:[254,34]},
  deep:C(.004,.038,.066),shallow:C(.10,.46,.50),absorb:V(1,.24,.19).multiplyScalar(1.1),sand:C(.46,.42,.32)},
 snapper:{reef:'snapper',map:1,air:.22,near:60,stop:420,point:{turn:42,out:68,x:-190,up:22,stay:[260,640],floor:[[0,0],[34,.7],[60,1.1],[120,2.15],[180,3.05],[270,4.6]]},clear:1,see:[.052,0],fish:[0,0,2],bed:0,reefy:.12,region:'australia',name:'Snapper Rocks',place:'Gold Coast, Australia',ax:287,right:1,best:'medium',h:[2.5,3.1],fat:0,break:{from:.7,over:.8,thick:.92,cast:1.03,pace:1.04,roll:[2.6,5,.3],run:{near:[34,58],far:[78,120],odds:.32}},sec:[[2.8,1.6,9.2,.9],[4.6,2.0,5.8,.9]],other:{sec:[[1.6,1.0,6.4,.8],[2.0,1.2,5.4,.9]],part:.3},par:17,note:'The start of the Superbank: a quick right over sand that can run toward Kirra.',
  sunAt:{morning:[86,10],midday:[345,63],afternoon:[286,30],dusk:[269,3.2],night:[70,32]},
  deep:C(.006,.062,.068),shallow:C(.19,.53,.45),absorb:V(1,.26,.27).multiplyScalar(1.38),sand:C(.80,.70,.50)},
 glassworks:{pool:1,aurora:2.2,air:.5,same:1,clear:1,see:[.016,0],reefy:0,region:'pool',name:'The Glass House',place:'Moose Creek, Alaska',ax:20,best:'big',fat:0,sizes:{small:{name:'Waist high',h:[.98,1.02]},medium:{name:'Chest high',h:[1.32,1.38]},big:{name:'Head high',h:[1.74,1.82]},huge:{name:'Overhead and a half',h:[2.66,2.78]}},sec:[[4.2,0,8.4,0],[4.2,0,5.7,0]],par:12,note:'Palm trees and warm water under glass, with snow and spruce all around. The same perfect wave every time.',
  sunAt:{morning:[80,12],midday:[172,56],afternoon:[238,32],dusk:[262,3.2],night:[230,36]},
  deep:C(.004,.070,.100),shallow:C(.075,.42,.475),absorb:V(1,.20,.135).multiplyScalar(1.2),sand:C(.085,.33,.40)},
 unstad:{reef:'unstad',clear:0.5,see:[.085,.08],fish:[0],bed:3,reefy:0.6,region:'europe',name:'Unstad',place:'Lofoten, Norway',later:1,ax:225,right:1,suit:2,aurora:1,h:[2.7,3.5],fat:0,sec:[[2.5,1.5,9.4,.9],[4.6,1.8,5.6,.9]],par:17,note:'Inside the Arctic Circle. Water near 41°F, snow on the peaks, and northern lights after dark.',
  sunAt:{morning:[106,4.5],midday:[184,19.6],afternoon:[232,12],dusk:[258,2.6],night:[120,24]},
  deep:C(.008,.040,.046),shallow:C(.14,.38,.31),absorb:V(1,.36,.38).multiplyScalar(1.7),sand:C(.40,.37,.32)},
 bells:{reef:'bells',near:245,stop:330,point:{turn:18,out:32,x:-180,up:32,top:-400,deep:[20,270,.3],wash:.9,stay:[110,320],dry:[-900,64,-690,64,-430,72,-350,60,-210,56,-170,60,-130,35,-90,8,-60,0,295,0,330,31,985,31,1100,31],floor:[[0,0],[62,1.23],[102,2.7],[185,6.2],[300,10]]},clear:.35,see:[.115,.12],bed:4,reefy:.7,region:'australia',name:'Bells Beach',place:'Victoria, Australia',ax:55,right:1,suit:1,best:'big',h:[2.2,3.3],fat:.38,break:{from:1.2,over:1.6,thick:.92,cast:.86,pace:.98,roll:[2.8,5.2,.32],run:{near:[20,29],far:[30,38],odds:.4}},sec:[[2.6,1.6,8.6,.9],[4.6,2.0,5.8,.9]],other:{sec:[[1.8,1.2,6.4,.7],[2.2,1.3,5.4,.8]],part:.3},par:15,rep:.88,note:'A long, powerful right that walls up off the headland and runs in to the beach. Big open turns, and now and then a barrel.',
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
