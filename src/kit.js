import {DESIGNS} from './boardart.js';
// Who is surfing and what they wear. top: 1 swim top, 2 short sleeves, 3 long sleeves, 4 with hood and gloves. low: 0 boardshorts, 1 swim bottom, 2 short legs, 3 long legs, 4 with boots.
export const WHO={man:{name:'Man'},woman:{name:'Woman'}};
const SETS={shorts:{name:'Boardshorts',top:0,low:0,men:1},swim:{name:'Bikini',top:1,low:1,women:1},mix:{name:'Bikini top and boardshorts',top:1,low:0,women:1},rash:{name:'Rash guard',top:3,low:0,cloth:1},shorty:{name:'Shorty wetsuit',top:2,low:2},suit:{name:'Full wetsuit',top:3,low:3},hood:{name:'Hooded wetsuit',top:4,low:4}};
export const outfits=who=>Object.fromEntries(Object.entries(SETS).filter(([,s])=>who==='woman'?!s.men:!s.women));
// main, second and trim color, in linear light
export const INKS={white:{name:'White',c:[[.60,.60,.585],[.030,.045,.070],[.30,.32,.34]]},black:{name:'Black',c:[[.015,.0165,.019],[.020,.023,.028],[.30,.31,.32]]},reef:{name:'Reef red',c:[[.235,.028,.020],[.010,.024,.042],[.50,.46,.40]]},lagoon:{name:'Lagoon',c:[[.008,.075,.098],[.006,.022,.042],[.48,.25,.06]]},sun:{name:'Sunburst',c:[[.64,.34,.018],[.030,.060,.105],[.55,.50,.42]]},ink:{name:'Midnight',c:[[.011,.016,.034],[.040,.052,.075],[.010,.30,.34]]},palm:{name:'Palm',c:[[.035,.110,.055],[.010,.030,.022],[.66,.52,.24]]}};
export const PAINTS=DESIGNS;
export const HOME={silverdragon:'rash',riyue:'rash',sebastian:'rash',lobos:'suit',chicama:'suit',uluwatu:'rash',kumari:'rash',cloud9:'rash',cloudbreak:'rash',tsurigasaki:'suit',nazare:'suit',noronha:'rash',skeletonbay:'suit',gland:'rash',bells:'suit',trespalmas:'shorts',devereux:'suit',devsand:'suit',glassworks:'shorts',pipeline:'rash',teahupoo:'rash',macaronis:'rash',snapper:'shorty',trestles:'suit',jbay:'suit',unstad:'hood'};
export const dress=(who,set)=>{const o=outfits(who);return o[set]?set:who==='woman'?'swim':'shorts'};
export const setOf=k=>SETS[k];
