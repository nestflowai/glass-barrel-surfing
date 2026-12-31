// The two controllers: our own pictures of them, with no maker's marks, and a line from each button to what it does.
// Everything sits on a 1240 by 470 sheet, and the picture fills x 334 to 906 of it.
// at: where the button is on the picture. l: which side its label is on and how high. v: the line goes straight down first.
import xbox from './pic/pad-xbox.webp';import ps from './pic/pad-ps.webp';
const PIC={xbox:[xbox,402],ps:[ps,393]},TOP=66;
const AT={xbox:{L:[462,165],R:[702,258],D:[538,272],M:[663,178],Y:[775,141],X:[735,180],B:[816,181],A:[775,221],LT:[482,71],RT:[758,71],LB:[430,96],RB:[810,96]},
 ps:{L:[528,251],R:[709,251],D:[438,174],M:[756,110],Y:[798,132],X:[758,174],B:[839,174],A:[798,216],LT:[446,72],RT:[794,72],LB:[418,84],RB:[822,84]}};
const SPOT={LT:{l:-1,y:36},LB:{l:-1,y:100},L:{l:-1,y:165},RT:{l:1,y:30},RB:{l:1,y:88},Y:{l:1,y:146},B:{l:1,y:207},A:{l:1,y:268},X:{l:1,y:334,v:1},R:{l:1,y:402,v:1},M:{l:0,y:26},D:{l:-1,y:336,v:1}};
const FACE='YXBA';
export function drawPad(brand,uses,icon){
 const at=AT[brand],[pic,h]=PIC[brand],S={...SPOT};if(brand==='ps'){S.L={l:-1,y:402,v:1};S.D={l:-1,y:174}}
 let ln='',lb='',ring='';for(const k in S){if(!uses[k])continue;const s=S[k],[x,y]=at[k],r=FACE.includes(k)?22:k==='L'||k==='R'?37:0,X=n=>n.toFixed(1);
  if(r)ring+=`<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const dot=r?'':`<circle cx="${x}" cy="${y}" r="5"/>`;
  if(s.l===0){ln+=`<path d="M${x} ${y}V${s.y+22}"/>${dot}`;lb+=`<div class="lb c" style="left:${(x/12.4).toFixed(2)}%;top:${(s.y/4.7).toFixed(2)}%">${icon(k)}<i>${uses[k]}</i></div>`;continue}
  // start on the rim of the button, so the letter stays readable
  const ex=s.l<0?318:922,kx=s.l<0?Math.min(ex+34,x):Math.max(ex-34,x),a=Math.atan2(s.y-y,kx-x),sx=x+r*Math.cos(a),sy=y+r*Math.sin(a);ln+=(s.v?`<path d="M${x} ${y+r}V${s.y}H${ex}"/>`:`<path d="M${X(sx)} ${X(sy)}L${kx} ${s.y}H${ex}"/>`)+dot;
  lb+=`<div class="lb ${s.l<0?'l':'r'}" style="${s.l<0?`right:${((1240-ex+10)/12.4).toFixed(2)}%`:`left:${((ex+10)/12.4).toFixed(2)}%`};top:${(s.y/4.7).toFixed(2)}%">${icon(k)}<i>${uses[k]}</i></div>`}
 return `<img src="${pic}" alt="" style="left:${(334/12.4).toFixed(2)}%;top:${(TOP/4.7).toFixed(2)}%;width:${(572/12.4).toFixed(2)}%"><svg viewBox="0 0 1240 470" aria-hidden="true"><g class="ln und">${ln}${ring}</g><g class="ln">${ln}${ring}</g></svg>${lb}`}
