// The controller, drawn here from scratch: two plain shapes with no maker's marks, and a line from each button to what it does.
// Everything sits on a 1240 by 470 sheet. b: where the button is. l: which side its label is on and how high. v: the line goes straight down first.
const FACE={Y:[800,168],X:[758,210],B:[842,210],A:[800,252]};
const LAY={xbox:{L:[440,206],R:[706,296],D:[534,296],M:[660,206],W:[580,206]},ps:{L:[534,296],R:[706,296],D:[440,210],M:[716,160],W:[524,160]}};
const SPOT={LT:{l:-1,y:44},LB:{l:-1,y:110},L:{l:-1,y:206},RT:{l:1,y:30},RB:{l:1,y:88},Y:{l:1,y:148},B:{l:1,y:210},A:{l:1,y:272},X:{l:1,y:336,v:1},R:{l:1,y:402,v:1},M:{l:0,y:40},D:{l:-1,y:336,v:1}};
const BODY='M450 128C410 128 382 150 368 190C345 255 325 340 334 392C340 430 382 438 410 406C438 374 456 356 492 356L748 356C784 356 802 374 830 406C858 438 900 430 906 392C915 340 895 255 872 190C858 150 830 128 790 128L730 128C710 128 705 138 685 138L555 138C535 138 530 128 510 128Z';
export function drawPad(brand,uses,icon){
 const P=LAY[brand],at={LT:[455,78],LB:[455,115],RT:[785,78],RB:[785,115],...FACE,L:brand==='ps'?[P.L[0],P.L[1]+38]:[P.L[0]-38,P.L[1]],R:[P.R[0],P.R[1]+38],M:P.M,D:brand==='ps'?[P.D[0]-24,P.D[1]]:[P.D[0],P.D[1]+24]},on=k=>uses[k]?'on':'';
 const S={...SPOT};if(brand==='ps'){S.L={l:-1,y:402,v:1};S.D={l:-1,y:210}}
 let g=`<path class="trg ${on('LT')}" d="M404 108C402 82 412 64 440 60C474 56 500 62 503 84L505 108Z"/><path class="trg ${on('RT')}" d="M836 108C838 82 828 64 800 60C766 56 740 62 737 84L735 108Z"/>
 <rect class="trg ${on('LB')}" x="398" y="106" width="114" height="22" rx="11"/><rect class="trg ${on('RB')}" x="728" y="106" width="114" height="22" rx="11"/><path class="bod" d="${BODY}"/>`;
 const [dx,dy]=P.D;g+=`<path class="prt ${on('D')}" d="M${dx-10} ${dy-32}h20v22h22v20h-22v22h-20v-22h-22v-20h22Z"/>`;
 if(brand==='ps')g+='<rect class="prt" x="552" y="146" width="136" height="74" rx="10"/>';
 for(const k of['L','R']){const[x,y]=P[k];g+=`<circle class="prt" cx="${x}" cy="${y}" r="38"/><circle class="stk ${on(k)}" cx="${x}" cy="${y}" r="25"/><text x="${x}" y="${y+7}" class="${on(k)}">${k}</text>`}
 g+=`<rect class="btn ${on('M')}" x="${P.M[0]-14}" y="${P.M[1]-7}" width="28" height="14" rx="7"/><rect class="btn" x="${P.W[0]-14}" y="${P.W[1]-7}" width="28" height="14" rx="7"/>`;
 for(const k in FACE)g+=`<circle class="btn ${on(k)}" cx="${FACE[k][0]}" cy="${FACE[k][1]}" r="21"/>`;
 let ln='',lb='';for(const k in S){if(!uses[k])continue;const s=S[k],[x,y]=at[k];
  if(s.l===0){ln+=`<path d="M${x} ${y}V${s.y+22}"/><circle cx="${x}" cy="${y}" r="5"/>`;lb+=`<div class="lb c" style="left:${(x/12.4).toFixed(2)}%;top:${(s.y/4.7).toFixed(2)}%">${icon(k)}<i>${uses[k]}</i></div>`;continue}
  const ex=s.l<0?318:922,kx=s.l<0?Math.min(ex+46,x):Math.max(ex-46,x);ln+=s.v?`<path d="M${x} ${y}V${s.y}H${ex}"/>`:`<path d="M${x} ${y}L${kx} ${s.y}H${ex}"/>`;ln+=`<circle cx="${x}" cy="${y}" r="5"/>`;
  lb+=`<div class="lb ${s.l<0?'l':'r'}" style="${s.l<0?`right:${((1240-ex+10)/12.4).toFixed(2)}%`:`left:${((ex+10)/12.4).toFixed(2)}%`};top:${(s.y/4.7).toFixed(2)}%">${icon(k)}<i>${uses[k]}</i></div>`}
 const fc=Object.keys(FACE).map(k=>`<div class="fc ${on(k)}" style="left:${(FACE[k][0]/12.4).toFixed(2)}%;top:${(FACE[k][1]/4.7).toFixed(2)}%">${icon(k)}</div>`).join('');
 return `<svg viewBox="0 0 1240 470" aria-hidden="true">${g}<g class="ln">${ln}</g></svg>${fc}${lb}`}
