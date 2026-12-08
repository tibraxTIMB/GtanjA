// B01: recognisable procedural silhouettes, using unchanged cargo bounds.
// Normalised dimensions: x,z -0.5..0.5, y 0..1. No physics here.
export function modelKey(o){return o.id.split('#')[0].replace(/-\d+$/,'')}
export function detailedModel(o,e,{mat,part,beam,black,steel,tape}){
 const {w,l,h}=o,id=modelKey(o),kind=o.kind;
 const white=mat([.84,.85,.81]),grey=mat([.29,.32,.34]),dark=mat([.10,.13,.15]),wood=mat([.54,.34,.18]),green=mat([.21,.39,.18]),red=mat([.67,.16,.11]),blue=mat([.16,.36,.56]),gold=mat([.85,.59,.14],true),rubber=mat([.06,.07,.08]),glass=mat([.25,.49,.58]),clay=mat([.63,.29,.16]);
 const P=(n,t,x,y,z,a,b,c,m,rx=0,ry=0,rz=0)=>{const q=part(e,n,t,[x*w,y*h,z*l],[a*w,b*h,c*l],m);if(rx||ry||rz)q.setLocalEulerAngles(rx,ry,rz);return q};
 const B=(n,x,y,z,a,b,c,m,rx=0,ry=0,rz=0)=>P(n,'box',x,y,z,a,b,c,m,rx,ry,rz);
 const S=(n,x,y,z,a,b,c,m)=>P(n,'sphere',x,y,z,a,b,c,m);
 const Y=(n,x,y,z,a,b,c,m,rx=0,ry=0,rz=0)=>P(n,'cylinder',x,y,z,a,b,c,m,rx,ry,rz);
 const K=(a,b,th,m)=>beam(e,[a[0]*w,a[1]*h,a[2]*l],[b[0]*w,b[1]*h,b[2]*l],Math.min(w,h,l)*th,m);
 const ring=(x,y,z,rx,rz,th,m,vertical=false)=>{for(let i=0;i<24;i++){const a=i*Math.PI/12,b=(i+1)*Math.PI/12;const v=t=>vertical?[x+Math.cos(t)*rx,y+Math.sin(t)*rz,z]:[x+Math.cos(t)*rx,y,z+Math.sin(t)*rz];K(v(a),v(b),th,m)}};
 if(id==='coffee'||id==='waffle'){
  if(id==='coffee'){B('Espresso machine body',0,.52,-.17,.90,.86,.57,steel);B('Drip tray',0,.11,.16,.9,.18,.60,black);B('Group head',0,.68,.18,.38,.14,.22,steel);Y('Portafilter',0,.59,.23,.32,.10,.23,grey);K([.11,.60,.25],[.43,.60,.35],.07,black);for(const x of [-.29,.29])Y('Control dial',x,.85,.15,.10,.08,.10,black,90);K([.30,.67,.24],[.30,.28,.34],.045,steel)}
  else{B('Waffle iron bottom',0,.26,0,.88,.36,.82,grey);B('Hinged upper plate',0,.60,-.04,.88,.30,.75,black);B('Heatproof handle',0,.62,.42,.50,.12,.14,black);for(let i=0;i<4;i++)B('Vent',(i-1.5)*.16,.77,-.12,.09,.015,.23,steel)}
 }else if(id==='vacuum'){
  S('Vacuum body',0,.44,-.10,.88,.75,.70,blue);for(const x of [-.39,.39])Y('Wheel',x,.26,-.08,.35,.18,.42,black,0,0,90);for(let i=0;i<16;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;K([.31*Math.cos(a),.48+.37*Math.sin(a),.25],[.31*Math.cos(b),.48+.37*Math.sin(b),.25],.075,rubber)}B('Floor nozzle',0,.12,.41,.78,.18,.16,black)
 }else if(id==='computer'||id==='printer'||id==='dehumidifier'){
  B(id==='computer'?'PC tower':id==='printer'?'Printer housing':'Dehumidifier body',0,.48,0,.94,.92,.94,id==='computer'?dark:white);
  if(id==='computer'){for(let i=0;i<3;i++)B('Drive bay',0,.74+i*.065,.478,.75,.042,.02,grey);for(let i=0;i<8;i++)B('Vent slot',0,.14+i*.045,.48,.63,.015,.025,black);S('Power button',.3,.64,.486,.1,.05,.025,blue)}
  if(id==='printer'){B('Paper output recess',0,.34,.48,.74,.18,.022,black);B('Paper tray',0,.16,.38,.79,.05,.23,grey);B('Scanner lid',0,.94,0,.91,.09,.89,dark);B('Control strip',.3,.84,.48,.23,.14,.022,grey)}
  if(id==='dehumidifier'){for(let i=0;i<10;i++)B('Air intake grille',0,.22+i*.045,.478,.76,.02,.025,black);B('Water tank',0,.14,.47,.79,.18,.04,glass);B('Display',0,.91,.40,.39,.08,.05,dark)}
 }else if(id==='gutter'||id==='gutter350'){
  for(let j=0;j<2;j++)for(let i=0;i<12;i++){const a=Math.PI+i*Math.PI/12,b=Math.PI+(i+1)*Math.PI/12,x=(j-.5)*.46;const p=t=>[x+.21*Math.cos(t),.68+.50*Math.sin(t),0];const m=p((a+b)/2);B('Open curved gutter wall',m[0],m[1],0,.12,.035,.98,steel,0,0,Math.atan2((Math.sin(b)-Math.sin(a))*h*.50,(Math.cos(b)-Math.cos(a))*w*.21)*180/Math.PI)}
 }else if(id==='antenna'||id==='usablelamp'||id==='rocket'||id==='cableduct'||id==='exhaust'||id==='copper'){
  if(id==='antenna'){K([0,.50,-.49],[0,.50,.49],.08,steel);for(let i=0;i<9;i++){const z=-.43+i*.105,q=.44-i*.026;K([-q,.50,z],[q,.50,z],.045,steel)}K([0,.12,-.32],[0,.50,-.32],.08,grey)}
  else if(id==='usablelamp'){K([0,.30,-.38],[0,.30,.38],.09,steel);Y('Lamp base',0,.27,.38,.85,.11,.23,dark);P('Lampshade','cone',0,.52,-.35,.90,.80,.25,white,90)}
  else if(id==='rocket'){Y('Rocket shell',0,.50,-.04,.64,.66,.80,white,90);P('Nose cone','cone',0,.50,-.38,.64,.37,.80,red,-90);for(const x of [-.35,.35])B('Tail fin',x,.50,.30,.24,.62,.27,red)}
  else if(id==='exhaust'){K([-.25,.40,-.46],[-.25,.40,-.18],.15,steel);K([-.25,.40,-.18],[.16,.40,0],.15,steel);B('Silencer',.15,.44,.12,.56,.65,.37,grey);K([.15,.40,.30],[.15,.40,.48],.13,steel)}
  else if(id==='copper'){const cu=mat([.72,.39,.18],true);for(let i=0;i<5;i++)K([(i-2)*.16,.38,-.48],[(i-2)*.16,.38,.48],.13,cu)}
  else{B('Cable channel base',0,.10,0,.86,.16,.98,white);for(const x of [-.40,.40])B('Channel side',x,.45,0,.10,.72,.98,white);B('Detached cover',-.1,.83,0,.72,.11,.98,grey)}
 }else if(kind==='pot'){
  const m=id==='bucket'?blue:clay;Y('Base',0,.055,0,.63,.10,.63,m);
  for(let i=0;i<24;i++){const a=i*Math.PI/12;K([.30*Math.cos(a),.08,.30*Math.sin(a)],[.44*Math.cos(a),.92,.44*Math.sin(a)],.13,m)}ring(0,.92,0,.44,.44,.105,m);
  if(id==='bucket'){for(let i=0;i<16;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;K([.43*Math.cos(a),.85+.13*Math.sin(a),0],[.43*Math.cos(b),.85+.13*Math.sin(b),0],.035,steel)}}
 }else if(kind==='roll'){
  if(id==='hose'){for(let i=0;i<6;i++)ring(0,.14+i*.115,0,.38,.38,.14,green);for(const x of [-.4,.4])K([x,.06,-.36],[x,.90,.36],.07,steel);K([.37,.89,.36],[-.37,.89,.36],.07,steel)}
  else if(id==='umbrella'){K([0,.48,-.48],[0,.48,.48],.07,steel);for(let i=0;i<6;i++){const a=i*Math.PI/3;K([.24*Math.cos(a),.45+.3*Math.sin(a),-.32],[.06*Math.cos(a),.45+.10*Math.sin(a),.36],.12,blue)}B('Tie',0,.48,.06,.64,.62,.045,tape)}
  else{Y('Rolled textile',0,.50,0,.94,.96,.94,wood,90);for(const z of [-.48,.48])for(let i=1;i<=4;i++)ring(0,.50,z,.10*i,.10*i,.025,i%2?grey:tape,true)}
 }else if(kind==='dino'){
  S('Dinosaur torso',0,.48,-.04,.74,.52,.55,green);S('Head',0,.82,.30,.57,.30,.31,green);S('Snout',0,.72,.41,.58,.16,.15,green);K([0,.48,.11],[0,.74,.28],.26,green);for(const x of [-.25,.25]){S('Hind leg',x,.22,-.03,.27,.42,.24,green);S('Foot',x,.07,.07,.29,.13,.25,green);K([x,.63,.21],[x,.47,.35],.12,green);S('Eye',x*.8,.85,.40,.05,.04,.04,black)}for(let i=0;i<5;i++){const z=-.22-i*.052;S('Tapering tail',0,.42-i*.035,z,.34-i*.047,.22-i*.028,.18,green)}
 }else if(kind==='trophy'){
  B('Plinth',0,.10,0,.72,.20,.72,dark);Y('Stem',0,.35,0,.19,.38,.19,gold);S('Cup bowl',0,.65,0,.59,.49,.59,gold);Y('Cup mouth',0,.86,0,.58,.035,.58,dark);ring(0,.88,0,.30,.30,.06,gold);for(const x of [-1,1])for(let i=0;i<12;i++){const a=-Math.PI/2+i*Math.PI/12,b=a+Math.PI/12;K([x*(.27+.17*Math.cos(a)),.69+.20*Math.sin(a),0],[x*(.27+.17*Math.cos(b)),.69+.20*Math.sin(b),0],.065,gold)}
 }else if(kind==='gnome'){
  S('Coat',0,.33,0,.77,.49,.70,blue);S('Face',0,.64,.03,.58,.30,.54,mat([.88,.64,.46]));P('Red pointed hat','cone',0,.83,0,.76,.34,.76,red);S('White beard',0,.50,.27,.54,.28,.26,white);S('Nose',0,.64,.34,.18,.10,.13,clay);for(const x of [-.15,.15]){S('Eye',x,.68,.29,.06,.04,.04,black);S('Boot',x,.07,.13,.32,.14,.48,dark)}
 }else if(id==='styro'||id==='crate'||id==='glass'||id==='paper'||id==='manus'||id==='minutes'||id==='fakeboss'){
  if(id==='styro'){for(let i=0;i<4;i++)B('White foam block',0,.12+i*.25,0,.96,.21,.95,white);for(const x of [-.3,.3])B('Foam recess',x,.97,0,.19,.025,.55,grey)}
  else if(id==='crate'||id==='glass'){B('Crate base',0,.06,0,.96,.12,.96,id==='glass'?green:blue);for(const x of [-.46,.46])for(let i=0;i<6;i++)B('Side rib',x,.51,(i-2.5)*.15,.075,.90,.067,blue);for(const z of [-.46,.46])for(let i=0;i<6;i++)B('End rib',(i-2.5)*.15,.51,z,.067,.90,.075,blue);if(id==='glass')for(let i=0;i<6;i++){const x=(i%3-1)*.27,z=(Math.floor(i/3)-.5)*.4;Y('Glass bottle',x,.45,z,.19,.60,.24,glass);Y('Bottle neck',x,.79,z,.09,.15,.12,glass)}for(const x of [-.45,.45])B('Top rim',x,.94,0,.11,.08,.96,blue)}
  else{for(let i=0;i<8;i++){const j=i%2;B('Paper or book stack',0,.06+i*.12,(j-.5)*.04,.9-j*.05,.105,.88,i%3===0&&id==='manus'?blue:white);B('Paper edges',0,.06+i*.12,.44,.86,.065,.015,tape)}}
 }else if(id==='goldfish'){
  B('Aquarium base',0,.055,0,.96,.10,.96,dark);for(const x of [-.47,.47])B('Glass side',x,.53,0,.028,.91,.96,glass);for(const z of [-.47,.47])B('Glass end',0,.53,z,.96,.91,.028,glass);for(const x of [-.47,.47])B('Top frame',x,.97,0,.055,.06,.98,dark)
 }else if(id==='sign'){
  B('Sign plate',0,.50,0,.92,.91,.91,blue);B('Reflective border',0,.94,0,.91,.05,.91,white);B('White symbol shaft',0,.98,-.07,.09,.025,.48,white);for(const x of [-1,1])B('Arrow head',x*.12,.98,-.28,.09,.025,.31,white,0,x*38,0)
 }else if(id==='officechair'||id==='meetingchair'||id==='stool'){
  if(id==='stool'){B('Seat',0,.91,0,.90,.15,.90,wood);for(const x of [-.33,.33])for(const z of [-.33,.33])K([x,.05,z],[x*.80,.85,z*.80],.12,wood)}
  else{S('Seat cushion',0,.48,.04,.85,.15,.72,dark);S('Backrest',0,.77,-.33,.79,.40,.23,dark);Y('Gas lift',0,.27,0,.10,.38,.10,steel);for(let i=0;i<5;i++){const a=i*Math.PI*2/5,x=.43*Math.cos(a),z=.43*Math.sin(a);K([0,.12,0],[x,.08,z],.07,grey);S('Caster',x,.055,z,.12,.10,.12,black)}}
 }else return false;
 return true
}
