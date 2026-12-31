// The picture gives up a little sharpness before it lets the motion stutter, and takes it back as soon as it can.
// Three things it must not fall for: a hiccup while a beach loads, a screen that never shows more than 60 pictures a second (so "plenty of time left" can't be seen, only tried),
// and a browser that holds everything at 30 to save the battery, where drawing less gains nothing
export const LOW=.45;
export function Pace(start,top,set){let ms=16,bad=0,good=0,calm=1.5,wait=5,up=null,down=null,hold=0,rest=90,s=start;
 const to=v=>{s=v;bad=good=0;calm=.6;ms=16;set(v)};
 return{get scale(){return s},reset(v,t){top=t;up=down=null;wait=5;hold=0;to(v)},
  step(dt,on){if(!on||!(dt<.25)){bad=good=0;calm=1.5;ms=16;return}hold-=dt;if(calm>0){calm-=dt;return}
   ms+=(dt*1000-ms)*.05;bad+=ms>21?dt:-bad*.02;good=ms<20.4?good+dt:0;if(up)up.t+=dt;
   if(bad>1.6){
    // the step up was too much: back, and wait longer before the next try
    if(up&&up.t<12){const f=up.from;up=null;wait=Math.min(300,wait*3);to(f);return}
    if(hold>0){bad=0;return}
    if(down&&ms>down.ms*.93){if(++down.n>=3){const f=down.from;down=null;hold=rest;rest*=2.5;to(f);return}}else down={from:s,ms,n:0};
    if(s>LOW){const m=down;to(Math.max(LOW,s*.86));down=m}else bad=0;return}
   if(good>3)down=null;
   if(good>wait&&s<top){up={from:s,t:0};to(Math.min(top,s*1.16))}
   else if(up&&up.t>12){up=null;wait=5}}}}
