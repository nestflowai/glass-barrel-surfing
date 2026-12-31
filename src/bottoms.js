// What the sea floor is made of at each beach, and what lives on it. Sources are in tools/reef/BOTTOMS.md.
// map: a measured reef (reefmap.js). Without one, share: how much is rock, deep: metres under the wave, slope: metres deeper for each metre out.
// near: how far out the wave breaks, as in days.js. edge: the same, but as a line of points [x, how far out]. at: how far in the made up map goes, for a reef with a lagoon. shape: [lowest rock, how much its lumps add, ledges in that height, how sharp the ledges are], grain: which way ledges and cracks run (2 by 2), more: less or more rock than the map says, dunes: height of the sand, cap: no deeper than this where you dive, tint: how strongly the water colors the floor
// rock: hollows, worn tops, two turf colors, crust. mix: [turf, crust, yellow growth, stones drawn into the ground]
// top, side, sand: [kind, share, 1 likes one half of the patches, -1 the other]. fill: how many spots have something on them. look: colors for a kind here [dark side, light side, how strong], size: from, to
const CORAL={shape:[.16,.93,3,0],grain:[1,0,0,1],more:0,dunes:.22,rock:[[.085,.070,.045],[.50,.42,.30],[.10,.09,.025],[.33,.29,.10],[.46,.20,.27]],mix:[0,.80,.60,0],fill:[.74,.42,.028]};
export const BOTTOM={
 silverdragon:{...CORAL,share:0,deep:3.2,slope:0,shape:[.02,.1,3,0],dunes:.30,rock:[[.09,.07,.045],[.26,.20,.13],[.09,.07,.045],[.20,.16,.10],[.20,.16,.10]],mix:[0,0,0,0],fill:[0,0,0],top:[['cob',1]],side:[['cob',1]],sand:[['cob',1]],look:{cob:[[.13,.105,.07],[.28,.22,.15]]},size:{cob:[.3,.5]},fish:[]},
 trespalmas:{...CORAL,map:1},
 // old limestone, flat as a table, cut by cracks and channels full of sand. A dark brown fuzz of turf on it, pink crust, and only a few heads of cauliflower coral
 pipeline:{...CORAL,map:1,cap:3.9,shape:[.34,.52,4,.90],grain:[.8,.25,-.3,.55],more:.31,dunes:.16,rock:[[.050,.030,.018],[.42,.29,.17],[.075,.040,.014],[.300,.165,.060],[.56,.21,.26]],mix:[.26,.75,.15,.55],fill:[.30,.26,.012],
  top:[['caul',.50],['bush',.24,1],['star',.12,-1],['plate',.14,-1]],side:[['rock',.45],['caul',.25],['slab',.30]],sand:[['rock',.6],['slab',.4]],
  look:{caul:[[.66,.29,.22],[.60,.36,.13],1],star:[[.50,.36,.10],[.56,.31,.12],.9],plate:[[.40,.24,.08],[.54,.26,.16],.9],bush:[[.17,.115,.035],[.25,.17,.05]],slab:[[.15,.115,.075],[.36,.29,.19]]},size:{caul:[.38,.80],bush:[.5,1.0],star:[.5,1.1],slab:[.6,1.6]},
  fish:[['surg',14,.17,.42,.24,.30,'brown'],['surg',22,.16,.36,.30,.34,'convict'],['chromis',44,.12,.32,.48,.14,'dusk'],['parrot',8,.17,.70,.36,.44,'wrasse'],['serg',9,.17,.45,.62,.42,'serg']],turtle:.55},
 // the outer reef: low, tough corals packed on hard rock, knobs of cauliflower coral, small tables, mounds, with turf and rubble between
 teahupoo:{...CORAL,map:1,cap:3.7,shape:[.14,1.15,3,.35],grain:[1,.1,-.1,.6],more:.36,rock:[[.085,.055,.038],[.58,.42,.28],[.105,.066,.022],[.36,.22,.08],[.62,.24,.30]],mix:[.10,.95,.35,0],fill:[.86,.44,.02],
  top:[['caul',.38],['table',.19,1],['star',.17,-1],['plate',.16,-1],['finger',.10,1]],side:[['rock',.36],['star',.30],['caul',.22],['plate',.12]],sand:[['rock',.5],['star',.5]],
  look:{caul:[[.82,.36,.34],[.68,.42,.15],1],table:[[.66,.38,.14],[.50,.36,.20],1],star:[[.56,.36,.11],[.60,.30,.12],.85],plate:[[.50,.23,.11],[.58,.28,.30],.9],finger:[[.72,.44,.20],[.46,.36,.54],.9]},size:{caul:[.36,.85],table:[.55,1.4],star:[.45,1.2],finger:[.45,.85]},
  fish:[['surg',20,.16,.38,.32,.34,'convict'],['chromis',64,.09,.27,.46,.14,'green'],['serg',14,.17,.42,.62,.42,'serg'],['parrot',5,.34,.95,.32,.38,'teal'],['tang',5,.20,.70,.40,.32,'butter'],['chromis',44,.085,.26,.54,.13,'green']],turtle:.30},
 // a lagoon edge in the Mentawais: mounds and crusts of Porites and Pavona, tables and staghorn above them, white sand and broken coral between
 macaronis:{...CORAL,near:210,share:.60,more:.09,deep:3.5,slope:.012,shape:[.16,.90,3,.15],rock:[[.10,.07,.045],[.64,.48,.32],[.12,.085,.028],[.40,.29,.11],[.54,.23,.29]],mix:[-.05,.60,.45,0],fill:[.86,.42,.030],
  top:[['table',.13,1],['finger',.27,1],['star',.24,-1],['plate',.18,-1],['caul',.18]],side:[['star',.38],['plate',.20],['rock',.24],['finger',.18]],sand:[['star',.45],['rock',.35],['table',.2]],
  look:{caul:[[.80,.38,.30],[.66,.44,.17],1],table:[[.72,.42,.15],[.42,.42,.28],1],star:[[.60,.38,.12],[.50,.29,.30],.85],plate:[[.64,.33,.11],[.46,.36,.15],.9],finger:[[.72,.42,.15],[.40,.36,.50],1]},size:{table:[.6,1.6],finger:[.5,1.0],star:[.45,1.35],caul:[.4,.8]},
  fish:[['chromis',70,.085,.26,.44,.14,'green'],['serg',18,.17,.40,.62,.42,'serg'],['tang',6,.19,.62,.38,.32,'butter'],['parrot',6,.33,.95,.30,.38,'teal'],['surg',8,.24,.70,.28,.30,'brown'],['chromis',50,.08,.25,.54,.13,'green']],turtle:.30},
 // flat beds of slate that step down to sea, sand in the gutters, and weed on every edge
 jbay:{...CORAL,near:130,share:.72,more:.17,deep:3.7,slope:.016,shape:[.10,1.05,4,.92],grain:[.35,.85,-.75,.22],dunes:.14,rock:[[.050,.046,.042],[.27,.245,.215],[.055,.050,.018],[.20,.165,.055],[.40,.17,.20]],mix:[.12,.55,.10,0],fill:[.84,.50,.03],
  top:[['kelp',.30,1],['bush',.52],['slab',.18,-1]],side:[['slab',.45],['bush',.35],['kelp',.20]],sand:[['slab',.6],['boulder',.4]],
  look:{kelp:[[.20,.125,.030],[.33,.23,.055]],bush:[[.26,.070,.055],[.21,.155,.040]],slab:[[.075,.068,.062],[.27,.24,.21]],boulder:[[.09,.08,.07],[.30,.27,.23]]},size:{kelp:[.6,1.15],bush:[.7,1.5],slab:[.6,1.8]},
  fish:[['slim',34,.20,.34,.46,.62,'strepie'],['serg',9,.27,.62,.30,.34,'blacktail'],['slim',26,.17,.32,.60,.66,'strepie']],turtle:0},
 // the Superbank: clean pumped sand in long ripples, with a low rock here and there that has kelp on it
 snapper:{...CORAL,near:60,share:.22,deep:4.1,slope:.012,cap:4.6,shape:[.10,.80,3,.3],dunes:.34,rock:[[.055,.050,.042],[.30,.265,.21],[.075,.065,.022],[.24,.19,.065],[.42,.20,.22]],mix:[.10,.55,.15,0],fill:[.86,.50,.0015],
  top:[['kelp',.52],['bush',.28],['slab',.20]],side:[['slab',.5],['kelp',.3],['bush',.2]],sand:[['slab',1]],tint:2.6,
  look:{kelp:[[.22,.150,.035],[.36,.26,.065]],bush:[[.30,.17,.045],[.24,.22,.06]],slab:[[.09,.08,.07],[.32,.28,.23]]},size:{kelp:[.55,1.0],bush:[.7,1.3],slab:[.7,1.7]},
  fish:[['slim',40,.18,.32,.50,.62,'yellowtail'],['slim',12,.24,.46,.12,.30,'whiting'],['serg',12,.16,.42,.42,.40,'serg']],turtle:.45,ray:1},
 // round stones as far as you can see, laid down by the creek, with sand between and surf grass and low kelp holding on
 trestles:{...CORAL,near:80,share:.66,more:.15,deep:3.1,slope:.014,shape:[.06,.42,3,0],dunes:.12,rock:[[.12,.115,.105],[.40,.365,.31],[.075,.070,.025],[.25,.205,.075],[.42,.26,.24]],mix:[-.10,.25,.10,1],fill:[.90,.66,.10],
  top:[['cob',.56],['boulder',.12],['grass',.18,1],['kelp',.14,-1]],side:[['cob',.75],['boulder',.15],['grass',.10]],sand:[['cob',1]],
  look:{cob:[[.15,.145,.135],[.43,.39,.33]],boulder:[[.13,.12,.105],[.38,.34,.28]],grass:[[.10,.17,.035],[.17,.26,.055]],kelp:[[.20,.135,.030],[.34,.24,.055]]},size:{cob:[.8,1.5],boulder:[.6,1.3],grass:[.9,1.5],kelp:[.6,1.1]},
  fish:[['serg',4,.24,.85,.24,.28,'garibaldi'],['slim',16,.18,.44,.40,.44,'senorita'],['surg',7,.28,.70,.42,.40,'perch']],turtle:0},
 // New England: boulders rounded by the ice, kelp and dark red weed all over them, stones and gray sand between
 devereux:{...CORAL,near:175,share:.74,more:.14,deep:2.9,slope:.012,shape:[.10,.85,3,0],dunes:.10,rock:[[.080,.075,.070],[.32,.29,.26],[.055,.050,.018],[.19,.150,.045],[.48,.24,.28]],mix:[.10,.55,.05,.6],fill:[.90,.62,.08],
  top:[['kelp',.36,1],['bush',.30,-1],['boulder',.20],['cob',.14]],side:[['boulder',.34],['cob',.36],['bush',.18],['kelp',.12]],sand:[['cob',.8],['boulder',.2]],
  look:{kelp:[[.23,.135,.028],[.36,.24,.05]],bush:[[.20,.045,.055],[.15,.135,.035]],boulder:[[.10,.095,.09],[.34,.31,.28]],cob:[[.13,.125,.12],[.38,.35,.32]]},size:{kelp:[.7,1.4],bush:[.7,1.3],boulder:[.7,1.9],cob:[.8,1.4]},
  fish:[['slim',9,.18,.60,.26,.26,'cunner'],['slim',5,.62,1.1,.46,.55,'striper']],turtle:0},
 // the beach break next to it: gray sand and pebbles, almost no rock
 devsand:{...CORAL,near:88,share:.04,deep:2.9,slope:.012,shape:[.06,.5,3,0],dunes:.26,rock:[[.080,.075,.070],[.32,.29,.26],[.055,.050,.018],[.19,.150,.045],[.48,.24,.28]],mix:[.10,.3,.05,.6],fill:[.85,.55,.045],
  top:[['boulder',.4],['bush',.3],['cob',.3]],side:[['cob',.8],['boulder',.2]],sand:[['cob',1]],look:{bush:[[.20,.045,.055],[.15,.135,.035]],boulder:[[.10,.095,.09],[.34,.31,.28]],cob:[[.13,.125,.12],[.38,.35,.32]]},size:{cob:[.6,1.1]},
  fish:[['slim',5,.62,1.1,.46,.55,'striper']],turtle:0},
 // the foot of the headland: a worn brown limestone reef that steps down in ledges, thick with kelp and red and olive weed, and sea grass where sand lies between
 bells:{...CORAL,edge:[[-430,245],[-130,260],[20,55]],share:.72,more:.15,deep:3.5,slope:.014,shape:[.12,.92,4,.65],grain:[.7,.45,-.4,.6],dunes:.14,rock:[[.062,.044,.028],[.33,.255,.165],[.060,.046,.016],[.23,.165,.050],[.44,.17,.19]],mix:[.10,.70,.10,0],fill:[.90,.56,.05],
  top:[['kelp',.42,1],['bush',.44],['slab',.14,-1]],side:[['slab',.40],['bush',.36],['kelp',.24]],sand:[['grass',.7],['slab',.3]],
  look:{kelp:[[.21,.125,.028],[.35,.235,.052]],bush:[[.25,.060,.050],[.20,.150,.036]],slab:[[.095,.074,.052],[.32,.26,.18]],grass:[[.09,.13,.030],[.16,.21,.050]]},size:{kelp:[.7,1.35],bush:[.7,1.5],slab:[.6,1.8],grass:[.8,1.3]},
  fish:[['surg',14,.20,.50,.42,.38,'perch'],['slim',8,.20,.60,.28,.28,'cunner'],['slim',22,.16,.32,.60,.60,'strepie']],turtle:0},
 // the edge of a barrier reef in the open sea: tables and staghorn low against the swell, pink crust on everything, gutters of white sand running out to the deep
 cloudbreak:{...CORAL,edge:[[-900,-372],[-600,-189],[-450,-100],[-330,-36],[-210,0],[-90,-29],[30,-85],[180,-163],[330,-243],[500,-335],[900,-553]],at:450,share:.74,more:.13,deep:3.1,slope:.05,cap:4.0,shape:[.14,1.10,3,.30],grain:[1.15,.1,-.05,.42],dunes:.18,rock:[[.085,.055,.042],[.60,.44,.32],[.105,.070,.026],[.35,.24,.09],[.64,.25,.32]],mix:[-.05,1.15,.30,0],fill:[.88,.42,.022],
  top:[['table',.22,1],['finger',.32,1],['caul',.21],['star',.12,-1],['plate',.13,-1]],side:[['rock',.34],['caul',.28],['star',.22],['plate',.16]],sand:[['rock',.6],['star',.4]],
  look:{caul:[[.78,.34,.36],[.62,.40,.17],1],table:[[.62,.40,.17],[.40,.38,.44],1],star:[[.52,.37,.12],[.44,.33,.22],.85],plate:[[.56,.28,.14],[.48,.36,.20],.9],finger:[[.70,.46,.20],[.34,.38,.60],1]},size:{caul:[.36,.8],table:[.6,1.55],star:[.45,1.2],finger:[.45,.9],plate:[.5,1.1]},
  fish:[['chromis',64,.09,.27,.46,.14,'green'],['slim',30,.18,.40,.55,.55,'yellowtail'],['surg',18,.16,.38,.30,.34,'convict'],['tang',5,.20,.68,.38,.32,'butter'],['parrot',5,.34,.95,.32,.38,'teal'],['serg',10,.17,.42,.62,.42,'serg']],turtle:.40},
 // the foot of a desert headland: gray brown sand in ripples, blown in from the bluff, with dark volcanic stones half buried in it, and red and green weed on every stone
 chicama:{...CORAL,near:80,share:.26,more:.04,deep:2.6,slope:.016,cap:2.9,shape:[.07,.62,3,.15],grain:[.8,.2,-.3,.7],dunes:.26,rock:[[.050,.044,.040],[.24,.205,.17],[.060,.052,.018],[.20,.165,.055],[.36,.15,.17]],mix:[.10,.45,.03,.5],fill:[.80,.50,.035],
  top:[['bush',.52,1],['cob',.26],['boulder',.06],['grass',.16,-1]],side:[['cob',.60],['bush',.32],['boulder',.08]],sand:[['cob',.92],['boulder',.08]],
  look:{bush:[[.24,.050,.048],[.30,.095,.060]],grass:[[.11,.18,.035],[.20,.29,.060]],cob:[[.075,.066,.060],[.27,.235,.20]],boulder:[[.060,.055,.052],[.21,.185,.165]]},size:{bush:[.55,1.15],grass:[.6,1.0],cob:[.7,1.4],boulder:[.5,1.1]},
  fish:[['slim',30,.18,.34,.46,.60,'whiting'],['serg',8,.24,.60,.28,.32,'blacktail'],['slim',14,.22,.44,.16,.30,'whiting']],turtle:0},
 // under the Dois Irmaos: golden sand in long ripples over flat black lava, brown and olive weed and pink crust on the rock, a low head of coral here and there
 noronha:{...CORAL,near:75,share:.34,more:.06,deep:3.3,slope:.020,cap:4.4,shape:[.09,.72,3,.75],grain:[.7,.35,-.3,.5],dunes:.26,rock:[[.026,.023,.021],[.170,.150,.120],[.080,.074,.034],[.25,.215,.095],[.50,.21,.25]],mix:[.16,.62,.12,0],fill:[.72,.46,.006],
  top:[['bush',.46,1],['slab',.16],['star',.16,-1],['caul',.05],['brain',.07,-1]],side:[['slab',.50],['bush',.30],['star',.20]],sand:[['slab',.7],['rock',.3]],
  look:{bush:[[.21,.135,.035],[.26,.215,.060]],slab:[[.030,.027,.025],[.165,.140,.115]],star:[[.48,.32,.12],[.38,.31,.12],.9],caul:[[.62,.40,.12],[.60,.46,.16],1],brain:[[.36,.28,.12],[.40,.36,.16],.9],rock:[[.030,.027,.025],[.17,.145,.12]]},size:{bush:[.5,1.1],slab:[.6,1.7],star:[.5,1.35],caul:[.35,.6],brain:[.4,.9]},
  fish:[['serg',22,.15,.40,.60,.42,'serg'],['chromis',46,.10,.28,.46,.14,'dusk'],['parrot',12,.13,.60,.34,.44,'wrasse'],['surg',14,.22,.62,.28,.32,'brown'],['parrot',4,.34,.95,.30,.38,'teal']],turtle:.55,ray:1},
 // under the cliff in cold green water: old dark layered rock with low brown kelp, weed and pink crust, urchin-bare patches, then gray sand between
 lobos:{...CORAL,near:70,share:.58,more:.12,deep:2.6,slope:.016,cap:2.9,shape:[.10,.80,3,.55],grain:[.7,.45,-.4,.6],dunes:.22,rock:[[.036,.032,.028],[.215,.18,.14],[.060,.048,.017],[.21,.150,.045],[.50,.22,.25]],mix:[.10,.66,.16,0],fill:[.86,.54,.035],
  top:[['kelp',.44,1],['bush',.30],['slab',.14,-1],['boulder',.12,-1]],side:[['slab',.42],['kelp',.24],['bush',.22],['boulder',.12]],sand:[['cob',.6],['boulder',.4]],
  look:{kelp:[[.215,.125,.028],[.34,.22,.050]],bush:[[.22,.055,.050],[.19,.135,.034]],slab:[[.042,.037,.032],[.23,.195,.155]],boulder:[[.042,.038,.034],[.22,.19,.155]],cob:[[.060,.055,.050],[.24,.215,.185]]},size:{kelp:[.8,1.5],bush:[.6,1.2],slab:[.6,1.7],boulder:[.5,1.3],cob:[.7,1.3]},
  fish:[['chromis',20,.14,.30,.46,.18,'dusk'],['surg',7,.24,.60,.40,.38,'perch'],['slim',7,.20,.55,.22,.24,'cunner']],turtle:0},
 // Skeleton Bay: nothing but sand, raked into ripples by the current that runs along the spit. No rock, no weed
 skeletonbay:{...CORAL,near:58,share:0,deep:3.0,slope:.030,shape:[.02,.1,3,0],dunes:.36,rock:[[.10,.08,.05],[.40,.30,.19],[.10,.08,.05],[.30,.22,.13],[.30,.22,.13]],mix:[0,0,0,0],fill:[0,0,0],top:[['cob',1]],side:[['cob',1]],sand:[['cob',1]],look:{cob:[[.20,.16,.11],[.44,.35,.24]]},size:{cob:[.4,.7]},
  fish:[['slim',6,.40,.75,.26,.30,'steenbras']],turtle:0},
 // beside the north jetty: open pale sand in ripples, and along the jetty a bank of granite and coquina rock with short green and brown weed
 sebastian:{...CORAL,near:85,rocky:[[-303,-182],[-267,-128],[-234,-86],[-217,-56],[-197,-28],[-192,-2],[-183,50]],share:-.60,more:-.14,deep:3.3,slope:.018,cap:4.0,shape:[.05,1.30,3,.10],grain:[.6,.3,-.3,.6],dunes:.24,rock:[[.075,.066,.052],[.33,.285,.215],[.066,.074,.024],[.20,.205,.070],[.36,.24,.20]],mix:[.20,.60,.04,0],fill:[.92,.66,.0],
  top:[['boulder',.46,1],['bush',.24],['grass',.18,-1],['slab',.12]],side:[['boulder',.70],['slab',.18],['bush',.12]],sand:[['boulder',1]],
  look:{boulder:[[.085,.076,.062],[.34,.295,.225]],slab:[[.090,.078,.060],[.36,.30,.22]],bush:[[.20,.150,.045],[.17,.165,.045]],grass:[[.11,.18,.035],[.20,.27,.060]]},size:{boulder:[.8,2.1],slab:[.7,1.7],bush:[.45,.9],grass:[.5,.9]},
  fish:[['serg',14,.15,.40,.60,.42,'serg'],['surg',16,.18,.50,.30,.32,'strepie'],['slim',26,.16,.34,.55,.60,'whiting'],['slim',9,.60,1.0,.44,.34,'whiting']],turtle:.30},
 // the edge of a long reef at the foot of a jungle: planed flat by the swell, low tables and short staghorn, pink crust, gutters of pale sand running out to sea
 gland:{...CORAL,near:1,at:200,share:.68,more:.10,deep:3.4,slope:.022,cap:4.2,shape:[.14,.95,3,.35],grain:[.12,1.1,-.45,.05],dunes:.18,rock:[[.090,.062,.042],[.62,.47,.32],[.110,.078,.026],[.36,.26,.10],[.62,.26,.32]],mix:[-.02,1.0,.35,0],fill:[.86,.42,.025],
  top:[['table',.24,1],['finger',.24,1],['caul',.20],['star',.18,-1],['plate',.14,-1]],side:[['rock',.32],['star',.28],['caul',.24],['plate',.16]],sand:[['rock',.65],['star',.35]],
  look:{caul:[[.76,.40,.28],[.64,.44,.18],1],table:[[.60,.42,.16],[.38,.44,.24],1],star:[[.56,.40,.13],[.46,.32,.24],.85],plate:[[.58,.32,.13],[.44,.38,.17],.9],finger:[[.68,.46,.18],[.40,.38,.55],1]},size:{caul:[.36,.8],table:[.6,1.5],star:[.45,1.25],finger:[.45,.9],plate:[.5,1.1]},
  fish:[['chromis',60,.085,.26,.45,.14,'green'],['surg',18,.16,.40,.30,.34,'convict'],['serg',12,.17,.42,.62,.42,'serg'],['tang',5,.20,.66,.38,.32,'butter'],['parrot',6,.33,.95,.32,.38,'teal']],turtle:.35},
 // old coral rock that died and was planed off, thick with brown and green seaweed; on the sea side live round heads and finger coral in patches, broken coral and white sand between
 kumari:{...CORAL,near:1,at:200,share:.66,more:.10,deep:3.5,slope:.020,cap:4.3,shape:[.15,.95,3,.35],grain:[1.0,.15,.05,.6],dunes:.20,rock:[[.085,.066,.040],[.50,.41,.28],[.105,.080,.026],[.31,.25,.090],[.50,.27,.28]],mix:[.16,.55,.18,0],fill:[.86,.48,.035],
  top:[['bush',.36,-1],['star',.20,1],['finger',.17,1],['brain',.10,1],['grass',.13],['table',.04,1]],side:[['rock',.44],['star',.24],['bush',.22],['finger',.10]],sand:[['rock',.72],['star',.18],['grass',.10]],
  look:{bush:[[.30,.200,.055],[.20,.23,.065]],finger:[[.64,.48,.21],[.42,.34,.19],1],star:[[.52,.42,.18],[.33,.27,.16],.85],brain:[[.46,.41,.18],[.33,.27,.15],.9],table:[[.56,.41,.18],[.36,.31,.19],1],grass:[[.13,.25,.055],[.23,.35,.080]],rock:[[.095,.075,.048],[.40,.33,.23]]},size:{bush:[.45,1.0],finger:[.45,1.0],star:[.6,1.7],brain:[.5,1.2],table:[.5,1.1],grass:[.4,.75],rock:[.5,1.1]},
  fish:[['chromis',44,.085,.26,.45,.14,'green'],['surg',22,.18,.55,.30,.34,'brown'],['serg',16,.17,.42,.62,.42,'serg'],['parrot',9,.33,1.0,.30,.38,'teal'],['tang',4,.20,.64,.38,.32,'butter']],turtle:.35},
 // under the cliff: the wide flat shelf surfers walk across at low tide, packed with low brown and tan heads of coral, brown weed between them, slabs fallen from the cliff
 uluwatu:{...CORAL,near:1,at:200,share:.78,more:.14,deep:3.5,slope:.020,cap:4.1,shape:[.13,.90,3,.55],grain:[.8,.35,-.1,.55],dunes:.16,rock:[[.120,.096,.064],[.64,.52,.36],[.122,.088,.036],[.37,.27,.115],[.56,.29,.29]],mix:[.12,.70,.20,0],fill:[.88,.50,.025],
  top:[['finger',.32,1],['star',.26,1],['caul',.16],['bush',.12,-1],['plate',.10],['table',.08,1]],side:[['slab',.40],['star',.28],['bush',.20],['caul',.12]],sand:[['slab',.6],['rock',.4]],
  look:{bush:[[.33,.215,.070],[.27,.225,.075]],table:[[.58,.40,.17],[.46,.36,.20],1],caul:[[.66,.40,.24],[.58,.42,.18],1],star:[[.56,.40,.16],[.42,.32,.18],.85],plate:[[.54,.33,.15],[.46,.35,.18],.9],finger:[[.68,.47,.21],[.48,.34,.22],1],slab:[[.13,.11,.080],[.60,.51,.37]]},size:{bush:[.35,.75],table:[.5,1.1],caul:[.35,.7],star:[.4,1.0],plate:[.45,.95],finger:[.4,.8],slab:[.6,1.7]},
  fish:[['surg',26,.16,.40,.30,.36,'convict'],['chromis',40,.085,.26,.45,.14,'green'],['parrot',8,.15,.55,.34,.42,'wrasse'],['serg',14,.17,.42,.62,.42,'serg'],['parrot',4,.33,.95,.32,.38,'teal']],turtle:.45},
 // Tsurigasaki: a gently sloping floor of dark fine sand, rippled by the waves. No rock, no weed
 tsurigasaki:{...CORAL,near:78,share:0,deep:2.8,slope:.014,shape:[.05,.1,3,0],dunes:.34,rock:[[.08,.075,.07],[.30,.28,.25],[.08,.075,.07],[.24,.22,.19],[.24,.22,.19]],mix:[0,0,0,0],fill:[0,0,0],top:[['cob',1]],side:[['cob',1]],sand:[['cob',1]],look:{cob:[[.13,.125,.12],[.34,.31,.28]]},size:{cob:[.4,.7]},
  fish:[['slim',18,.16,.32,.42,.60,'whiting'],['slim',4,.45,.75,.26,.30,'whiting']],turtle:0},
 // Nazaré: a steep sandy bottom, stirred up. No rock, no weed
 nazare:{...CORAL,near:320,share:0,deep:7.0,slope:.030,shape:[.02,.1,3,0],dunes:.40,rock:[[.10,.08,.05],[.40,.30,.19],[.10,.08,.05],[.30,.22,.13],[.30,.22,.13]],mix:[0,0,0,0],fill:[0,0,0],top:[['cob',1]],side:[['cob',1]],sand:[['cob',1]],look:{cob:[[.20,.16,.11],[.44,.35,.24]]},size:{cob:[.4,.7]},
  fish:[['slim',6,.40,.75,.26,.30,'whiting']],turtle:0},
 // the open ocean side of the island: a shelf of old brown reef under a hard swell, covered by low crusts and round heads of coral, little that stands up, broken coral and pale sand in the grooves
 cloud9:{...CORAL,near:1,at:200,share:.74,more:.12,deep:3.0,slope:.030,cap:3.8,shape:[.14,.95,3,.30],grain:[1.1,.15,-.05,.5],dunes:.17,rock:[[.105,.078,.048],[.60,.47,.32],[.110,.084,.028],[.34,.27,.10],[.62,.28,.34]],mix:[.04,.75,.36,0],fill:[.88,.46,.030],
  top:[['star',.34,1],['plate',.18],['caul',.18],['finger',.12,1],['brain',.08,-1],['bush',.07,-1],['table',.05,1]],side:[['rock',.36],['star',.30],['plate',.18],['caul',.16]],sand:[['rock',.74],['star',.18],['grass',.08]],
  look:{caul:[[.74,.36,.33],[.58,.46,.18],1],table:[[.58,.43,.17],[.38,.40,.26],1],star:[[.60,.45,.15],[.40,.36,.30],.9],brain:[[.48,.44,.18],[.42,.32,.20],.9],plate:[[.56,.33,.14],[.42,.38,.19],.9],finger:[[.68,.50,.20],[.46,.36,.50],1],grass:[[.13,.24,.055],[.22,.34,.090]],bush:[[.30,.215,.065],[.22,.24,.075]]},size:{caul:[.36,.75],table:[.5,1.1],star:[.5,1.6],brain:[.5,1.1],finger:[.4,.8],plate:[.5,1.1],grass:[.4,.7],bush:[.35,.7]},
  fish:[['chromis',72,.085,.26,.45,.14,'green'],['serg',18,.17,.42,.62,.42,'serg'],['surg',14,.16,.40,.30,.34,'convict'],['parrot',9,.15,.55,.34,.42,'wrasse'],['tang',5,.20,.64,.38,.32,'butter']],turtle:.30},
 // the shelf off the headland: rounded gray granite boulders with olive and brown weed, tan sand between, a low crust of coral here and there
 riyue:{...CORAL,near:100,share:.52,more:.08,deep:3.0,slope:.016,cap:3.6,shape:[.12,1.00,3,0],grain:[.7,.3,-.3,.5],dunes:.20,rock:[[.095,.085,.072],[.44,.39,.32],[.088,.078,.028],[.28,.24,.085],[.46,.27,.26]],mix:[.10,.50,.10,.45],fill:[.86,.56,.05],
  top:[['boulder',.30],['bush',.36,1],['caul',.10],['star',.08,-1],['cob',.16]],side:[['boulder',.50],['cob',.30],['bush',.20]],sand:[['cob',.72],['boulder',.28]],
  look:{bush:[[.27,.205,.060],[.21,.22,.070]],boulder:[[.125,.112,.096],[.43,.385,.32]],cob:[[.12,.105,.088],[.42,.37,.30]],caul:[[.52,.40,.17],[.46,.32,.24],1],star:[[.44,.37,.15],[.36,.32,.18],.85]},size:{bush:[.4,.9],boulder:[.8,2.1],cob:[.7,1.4],caul:[.3,.6],star:[.35,.8]},
  fish:[['serg',12,.17,.42,.62,.42,'serg'],['slim',18,.16,.40,.46,.50,'whiting'],['surg',6,.20,.55,.30,.32,'brown']],turtle:0},
 // north of the Arctic Circle: big smooth stones under a forest of low kelp
 unstad:{...CORAL,near:150,share:.76,more:.14,deep:3.8,slope:.016,shape:[.10,.80,3,0],dunes:.12,rock:[[.075,.072,.070],[.33,.31,.29],[.055,.050,.018],[.19,.150,.045],[.55,.27,.33]],mix:[-.05,.95,.05,.6],fill:[.88,.6,.06],
  top:[['kelp',.55],['boulder',.25],['cob',.20]],side:[['boulder',.5],['cob',.35],['kelp',.15]],sand:[['cob',.6],['boulder',.4]],look:{kelp:[[.24,.145,.030],[.38,.25,.055]],boulder:[[.11,.105,.10],[.36,.34,.32]],cob:[[.14,.135,.13],[.40,.38,.36]]},size:{kelp:[.8,1.5],boulder:[.7,2.0],cob:[.8,1.5]},
  fish:[['slim',26,.30,.52,.50,.60,'saithe']],turtle:0}};
