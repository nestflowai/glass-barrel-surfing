// Everything the menus show: places, days, clothes, boards.
// The beaches come from the game's own list (PLACES in days.js). One that isn't described here still shows up, with the game's own words and photo.
// To describe a new one fully: REGIONS and BEACHES here, its credit in views.js, and its two pictures in menus/v and menus/c.
export const REGIONS=[
 {k:'europe',name:'Europe',look:[42,-4],beaches:['nazare'],pic:'b/nazare',line:'Nazaré, Portugal. The biggest waves anyone has ever surfed.'},
 {k:'southamerica',name:'South America',look:[-16,-58],beaches:['lobos','chicama','noronha'],pic:'b/noronha',line:'One of the longest lefts in the world, a cold point in Chile and warm barrels in Brazil.'},
 {k:'pacific',name:'Pacific Islands',look:[2,-152],beaches:['cloudbreak','pipeline','teahupoo'],pic:'r/pacific',line:'Hawaii, Tahiti and Fiji. Warm water, shallow reef and the heaviest waves in the game.'},
 {k:'alaska',name:'Alaska',look:[54,-146],beaches:['glassworks'],pic:'b/glassworks',line:'A warm wave under a glass roof, with snow for miles around it.'},
 {k:'namerica',name:'North America',look:[37,-95],beaches:['sebastian','trestles','devereux'],pic:'r/namerica',line:'A long, easy point in California, a wedge in Florida and a cold reef in Massachusetts.'},
 {k:'caribbean',name:'Caribbean',look:[20,-68],beaches:['trespalmas'],soon:{name:'Rincón',at:[18.3497,-67.2684]},pic:'r/caribbean',line:'Rincón, Puerto Rico. A long open right that wakes up when the big swells come.',later:'Rincón in Puerto Rico is next. It is not built yet.'},
 {k:'africa',name:'Africa',look:[-14,22],beaches:['skeletonbay','jbay'],pic:'r/africa',line:'A long, fast right in South Africa and an even longer left in Namibia.'},
 {k:'asia',name:'Asia',look:[6,104],beaches:['silverdragon','riyue','uluwatu','kumari','cloud9','tsurigasaki','gland','macaronis'],pic:'r/asia',line:'Eight spots from India to Japan, with three of Indonesia’s best lefts.'},
 {k:'australia',name:'Australia',look:[-22,143],beaches:['bells','snapper'],pic:'r/australia',line:'A big, powerful right under the cliffs of Victoria, and a quick one over sand on the Gold Coast.'}];
export const BEACHES={
 silverdragon:{name:'The Silver Dragon',place:'Hangzhou, China',at:[30.2513,120.2244],home:'rash',best:'long',note:'A tidal wave that runs up a river, right through the middle of a city. The face keeps opening and closing as you cross.',f:['Left or right','River','3 to 11 ft','Sep to Oct']},
 riyue:{name:'Riyue Bay',place:'Hainan, China',at:[18.6310,110.2207],home:'rash',best:'long',note:'A long left that starts off a green headland, breaks over a shelf of boulders and runs into the bay.',f:['Left','Boulders and sand','1 to 10 ft','Oct to Mar']},
 sebastian:{name:'Sebastian Inlet',place:'Florida, USA',at:[27.8615,-80.4475],home:'rash',best:'barrels',note:'Florida\'s famous right. The swell bounces off the curved jetty and doubles up into a steep wedge.',f:['Right','Sand','2 to 10 ft','Aug to Mar']},
 lobos:{name:'Punta de Lobos',place:'Pichilemu, Chile',at:[-34.424,-72.048],home:'suit',best:'long',note:'A long, powerful left off a cliff in Chile. It starts outside two big rocks called Los Morros.',f:['Left','Rock and sand','3 to 30 ft','Apr to Oct']},
 chicama:{name:'Chicama',place:'Puerto Malabrigo, Peru',at:[-7.705,-79.452],home:'suit',best:'long',note:'One of the longest lefts in the world. It peels off a desert headland toward the town and its old pier.',f:['Left','Sand and rock','3 to 13 ft','Mar to Oct']},
 uluwatu:{name:'Uluwatu',place:'Bali, Indonesia',at:[-8.8149,115.0870],home:'rash',best:'long',note:'A left under pale cliffs. You paddle out through a cave, take off at The Peak and race the reef past the cafes.',f:['Left','Coral reef','Best from 6 ft','April to October']},
 kumari:{name:'Kumari Point',place:'Little Andaman, India',at:[10.5461,92.4077],home:'rash',best:'long',note:'A fast right along a reef that earthquakes lifted out of the sea. Forest, no houses, and you get there by boat.',f:['Right','Coral reef','3 to 12 ft','Best around May']},
 cloud9:{name:'Cloud 9',place:'Siargao, Philippines',at:[9.815,126.1654],home:'rash',best:'barrels',note:'A short, hollow right on a shallow reef, right in front of the wooden tower at the end of the boardwalk.',f:['Right','Coral reef','3 to 10 ft','Sep to Mar']},
 cloudbreak:{name:'Cloudbreak',place:'Tavarua, Fiji',at:[-17.885,177.190],home:'rash',best:'long',note:'A long, fast left on a reef in the open sea, with a barrel near the end that breaks in very shallow water.',f:['Left','Coral reef','3 to 20 ft','Apr to Oct']},
 tsurigasaki:{name:'Tsurigasaki',place:'Ichinomiya, Japan',at:[35.336,140.395],home:'suit',best:'barrels',note:'The beach of the first Olympic surfing, with a shrine gate that looks at the sea.',f:['Left and right','Sand','2 to 10 ft','Jun to Oct']},
 nazare:{name:'Nazaré',place:'Praia do Norte, Portugal',at:[39.606,-9.079],home:'suit',best:'barrels',note:'The biggest waves anyone surfs, right in front of an old fort with a red lighthouse.',f:['Left and right','Sand','6 to 80 ft','Nov to Mar']},
 noronha:{name:'Cacimba do Padre',place:'Fernando de Noronha, Brazil',at:[-3.849,-32.441],home:'rash',best:'barrels',note:'A hollow left beside the two rocks called Dois Irmãos, on an island far off the coast of Brazil.',f:['Left','Sand over rock','3 to 12 ft','Nov to Mar']},
 skeletonbay:{name:'Skeleton Bay',place:'Walvis Bay, Namibia',at:[-22.941,14.416],home:'suit',best:'long',note:'A left that peels down two kilometers of empty desert sand, right beside the beach.',f:['Left','Sand point','3 to 15 ft','May to Sep']},
 gland:{name:'G-Land',place:'Java, Indonesia',at:[-8.7324,114.3408],home:'rash',best:'long',note:'A long, fast left on a coral reef at the edge of the jungle, with the barrels at Speedies near the end.',f:['Left','Coral reef','2 to 12 ft','Apr to Oct']},
 pipeline:{name:'Pipeline',place:'Oahu, Hawaii',at:[21.66,-158.05],home:'rash',best:'barrels',note:'Heavy, hollow left over a shallow reef, very close to the sand.',f:['Left','Reef','4 to 15 ft','Oct to Mar']},
 teahupoo:{name:"Teahupo'o",place:'Tahiti, French Polynesia',at:[-17.87,-149.25],home:'rash',best:'barrels',note:'The heaviest wave of them all. The whole ocean folds over the reef.',f:['Left','Reef','4 to 12 ft','Apr to Oct']},
 trestles:{name:'Lower Trestles',place:'San Clemente, California',at:[33.38,-117.59],home:'suit',best:'long',open:1,note:'A clean peak with a long, easy right and a quicker left. Built for turns, not barrels.',f:['Both ways','Cobbles','4 to 10 ft','Jun to Sep']},
 devereux:{name:'Devereux Beach',place:'Marblehead, Massachusetts',at:[42.49,-70.85],home:'suit',best:'clean',max:'double',two:'devsand',note:'The reef off the causeway. The right is the long one.',f:['Both ways','Rock reef','3 to 12 ft','Fall, winter']},
 trespalmas:{name:'Rincón',place:'Puerto Rico',at:[18.3497,-67.2684],home:'shorts',best:'barrels',note:"Tres Palmas is Puerto Rico's big wave. It only wakes up at double overhead, then a long open right runs down the outer reef.",f:['Right','Outer reef','8 to 20 ft','Nov to Mar']},
 jbay:{name:'Jeffreys Bay',place:'Supertubes, South Africa',at:[-34.03,24.93],home:'suit',best:'long',note:'Hold your line and it keeps going.',f:['Right','Rock point','5 to 15 ft','May to Sep']},
 macaronis:{name:'Macaronis',place:'Mentawais, Indonesia',at:[-2.78,99.98],home:'rash',best:'sunset',note:'Barrel off the takeoff, then a clean wall into a calm channel.',f:['Left','Coral reef','3 to 12 ft','Apr to Oct']},
 bells:{name:'Bells Beach',place:'Victoria, Australia',at:[-38.369,144.283],home:'suit',best:'long',note:'Long, powerful walls off the headland, and now and then a barrel. Its Easter contest goes back to 1962.',f:['Right','Rock reef','4 to 15 ft','Mar to Oct']},
 snapper:{name:'Snapper Rocks',place:'Gold Coast, Australia',at:[-28.16,153.55],home:'shorty',best:'long',note:'The start of the Superbank.',f:['Right','Sand','4 to 6 ft','Dec to Aug']},
 glassworks:{name:'The Glass House',place:'Moose Creek, Alaska',at:[64.71,-147.16],home:'shorts',best:'p_glass',pool:1,note:'Palm trees and warm water under glass. The same perfect wave every time.',f:['Same wave','Pool floor','Up to 9 ft','Any day']}};
// Devereux has two breaks. This is the second one
export const SAND={name:'Devereux Beach',note:'Sand in front of the long wooden shelter. It goes both ways.',f:['Both ways','Sand','2 to 6 ft','Fall, winter']};
// name, height, wave type, weather, time, note
export const DAYS={
 clean:['Clean morning','head','peel','clear','morning','Smooth and friendly. A good first one.'],
 barrels:['Big barrels','triple','barrel','windy','midday','The heavy one. Take off late and hold your line.'],
 rollers:['Gentle rollers','over','roll','cloudy','morning','Tall, soft and slow. Bring the longboard.'],
 long:['Long rides','head','peel','clear','afternoon','It breaks way outside and keeps going.'],
 sunset:['Sunset','double','barrel','clear','dusk','The last good ones before dark.'],
 storm:['Storm','double','barrel','storm','midday','Rain and a torn up sea. Hang on.'],
 moon:['Moonlight','double','barrel','glassy','night','Nobody out but you.']};
export const POOL_DAYS={
 p_glass:['Perfect ten','big','barrel','clear','afternoon','Head high. It barrels, and the next one is exactly the same.'],
 p_big:['Barrel day','huge','barrel','clear','midday','Overhead and a half. The biggest wave in the house, with the most room in the barrel.'],
 p_blue:['Midday blue','medium','barrel','clear','midday','Chest high, and you can see every line on the floor.'],
 p_first:['First wave','small','peel','clear','morning','Waist high and slow. The place to learn.'],
 p_gold:['Golden hour','medium','barrel','clear','dusk','Chest high, with the sun going down behind the mountains.'],
 p_lights:['Northern lights','big','barrel','clear','night','Lit from below, with the northern lights over the glass.'],
 p_snow:['Snow day','big','barrel','snow','midday','Snow on the roof, warm water inside. All the waves are yours.']};
// which picture stands for each choice at The Glass House
export const POOL_VIEWS={day:{p_glass:'pool/chest',p_big:'pool/glass',p_blue:'pool/blue',p_first:'pool/first',p_gold:'pool/gold',p_lights:'pool/lights',p_snow:'pool/snow'},size:{small:'pool/first',medium:'pool/blue',big:'pool/chest',huge:'pool/glass'},weather:{clear:'pool/blue',cloudy:'pool/cloudy',snow:'pool/snow'},time:{morning:'pool/first',midday:'pool/blue',afternoon:'pool/glass',dusk:'pool/gold',night:'pool/lights'}};
export const AI_PLACES='Pipeline, Lower Trestles, Jeffreys Bay, Macaronis and Snapper Rocks';
// only the height of the wave, in meters for the drawing
export const SIZES={waist:['Waist high',.95],head:['Head high',1.65],over:['Overhead',2.35],double:['Double overhead',3.5],triple:['Triple overhead',5.5]};
export const POOL_SIZES={small:['Waist high',1],medium:['Chest high',1.35],big:['Head high',1.78],huge:['Overhead and a half',2.72]};
// how it breaks
export const KINDS={barrel:['Barreling','barreling','Hollow. You can ride inside it'],peel:['Long and peeling','peeling','A long open wall for turns'],roll:['Rolling','rolling','Soft and slow, easy to catch']};
// sky and wind in one: name, sentence, which pictures, the short line on the card
export const WEATHER={glassy:['Glassy','Clear sky, no wind, water like a mirror','clear','No wind'],clear:['Clear','Clear sky, a light breeze off the land','clear','Light breeze'],windy:['Windy','Clear sky, strong wind off the land that holds the wave up','clear','Strong, off the land'],cloudy:['Cloudy','Gray sky, a light breeze','gray','Light breeze'],choppy:['Choppy','Gray sky, wind off the sea, a bumpy surface','gray','Wind off the sea'],rain:['Rain','Steady rain that calms the water down','gray','No wind'],storm:['Storm','Hard rain, strong wind and a torn up sea','storm','Hard rain and wind']};
export const POOL_WEATHER={clear:['Clear','Clear sky over the glass roof','clear',''],cloudy:['Cloudy','Clouds over the mountains','gray',''],snow:['Snow','Snow on the roof, warm water inside','snow','']};export const WEATHERS={...WEATHER,snow:POOL_WEATHER.snow};
export const TIMES={morning:'Early morning',midday:'Midday',afternoon:'Afternoon',dusk:'Sunset',night:'Night'};
export const SESSIONS={off:['Just surf','No clock. Surf as long as you like.'],timed:['3 minutes','As many waves as you can. Beat your high score.'],on:['Contest heats','Three waves a heat, best two count.']};
export const WHO={man:'Man',woman:'Woman'};
export const OUTFITS={man:{shorts:'Boardshorts',rash:'Rash guard',shorty:'Shorty wetsuit',suit:'Full wetsuit',hood:'Hooded wetsuit'},woman:{swim:'Bikini',mix:'Bikini top and boardshorts',rash:'Rash guard',shorty:'Shorty wetsuit',suit:'Full wetsuit',hood:'Hooded wetsuit'}};
export const INKS={white:'White',black:'Black',reef:'Reef red',lagoon:'Lagoon',sun:'Sunburst',ink:'Midnight',palm:'Palm'};
export const BOARDS={short:["Shortboard 6'0\"",'Quick and loose. At home from waist high to double overhead.'],step:["Step-up 6'6\"",'Longer, for early drops and holding on in big barrels.'],fish:["Fish 5'8\"",'Flat and wide, so it flies in small waves and slides in big ones.'],long:["Longboard 9'2\"",'Catches waves early and glides. Slow to turn.']};
import {DESIGNS} from '../boardart.js';export const PAINTS=Object.fromEntries(Object.entries(DESIGNS).map(([k,d])=>[k,d.name]));
export const STANCES={regular:['Regular','Your left foot is in front. You face the wave on rights.'],goofy:['Goofy','Your right foot is in front. You face the wave on lefts.']};
export const FILMS=[
 {place:'The Mentawais, Indonesia',by:'Luke Cromwell'},
 {place:'Tahiti, French Polynesia',by:'Sean Johnston'},
 {place:'Pipeline, Hawaii',by:'Lukas Rodriguez'},
 {place:'Indonesia',by:'Luke Cromwell'}];
// how the light falls on the surfer on each kind of day
export const LIGHT={
 morning:{sky:[.22,.32,.46],low:[.80,.66,.52],sun:'#ffd3a0',rim:'#cfe4ff',k:1,exp:1},
 midday:{sky:[.16,.36,.62],low:[.60,.74,.82],sun:'#fff3e0',rim:'#bfe6ff',k:1.1,exp:1},
 afternoon:{sky:[.18,.36,.58],low:[.72,.72,.68],sun:'#ffe9c8',rim:'#c8e8ff',k:1.05,exp:1},
 dusk:{sky:[.26,.22,.38],low:[.95,.50,.30],sun:'#ffa35c',rim:'#ffb0a0',k:1,exp:1},
 night:{sky:[.07,.12,.24],low:[.16,.26,.38],sun:'#bcd2ff',rim:'#7fd0ff',k:.8,exp:1.25},
 gray:{sky:[.34,.38,.42],low:[.50,.52,.53],sun:'#e8edf0',rim:'#dfe8ee',k:.55,exp:1}};
