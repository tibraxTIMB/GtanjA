// B02/B03: object-specific workshop models. Dimensions and mass remain in the load engine.
import {modelKey} from './load-models-09.mjs';
export function craftModel(o,e,{mat,part,beam,black,steel,tape,pc}){
 const id=modelKey(o),kind=o.kind,{w,l,h}=o;
 const supported=['washer','dryer','dishwasher','fridge','freezer','stove','microwave','chair','sofa','dresser','mattress','tv','metal','tyre','engine','stone','brick','sink','toilet','tree','branches','root','log','logpile','boards','treated','soil','bag','leaves','wood'].includes(kind)||['fence','pallet','roof','gypsum','plywood','door','window','slab','barrel','radiator'].includes(kind);
 if(!supported)return false;
 const white=mat([.83,.85,.82]),cream=mat([.77,.76,.70]),grey=mat([.36,.38,.39]),dark=mat([.10,.12,.13]),glass=mat([.09,.18,.22]),rust=mat([.42,.21,.11]),wood=mat([.59,.39,.21]),bark=mat([.24,.15,.09]),cut=mat([.79,.59,.34]),green=mat([.33,.43,.24]),cloth=mat([.24,.33,.40]),blue=mat([.18,.32,.49]),soil=mat([.24,.17,.09]),clay=mat([.57,.25,.15]),leaf=[mat([.10,.23,.08]),mat([.19,.34,.09]),mat([.30,.43,.12]),mat([.43,.49,.14])],stone=[mat([.46,.46,.44]),mat([.35,.37,.36]),mat([.56,.54,.50])];
 const P=(n,t,x,y,z,a,b,c,m,rx=0,ry=0,rz=0)=>{const q=part(e,n,t,[x*w,y*h,z*l],[a*w,b*h,c*l],m);if(rx||ry||rz)q.setLocalEulerAngles(rx,ry,rz);return q};
 const B=(n,x,y,z,a,b,c,m,rx=0,ry=0,rz=0)=>P(n,'box',x,y,z,a,b,c,m,rx,ry,rz);
 const S=(n,x,y,z,a,b,c,m)=>P(n,'sphere',x,y,z,a,b,c,m);
 const Y=(n,x,y,z,a,b,c,m,rx=0,ry=0,rz=0)=>P(n,'cylinder',x,y,z,a,b,c,m,rx,ry,rz);
 const pos=a=>[a[0]*w,a[1]*h,a[2]*l];
 const K=(a,b,th,m)=>beam(e,pos(a),pos(b),Math.min(w,h,l)*th,m);
 const twig=(name,a,b,diam,m)=>{const A=pos(a),B=pos(b),d=B.map((v,i)=>v-A[i]),len=Math.hypot(...d);if(len<1e-6)return;const q=part(e,name,'cylinder',A.map((v,i)=>(v+B[i])/2),[diam,len,diam],m),axis=new pc.Vec3(d[2],0,-d[0]);if(axis.length()>1e-7){axis.normalize();q.setLocalRotation(new pc.Quat().setFromAxisAngle(axis,Math.acos(Math.max(-1,Math.min(1,d[1]/len)))*180/Math.PI))}else if(d[1]<0)q.setLocalEulerAngles(180,0,0)};
 const ring=(x,y,z,rx,ry,th,m,plane='xz',n=20)=>{for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;const v=t=>plane==='xy'?[x+Math.cos(t)*rx,y+Math.sin(t)*ry,z]:[x+Math.cos(t)*rx,y,z+Math.sin(t)*ry];K(v(a),v(b),th,m)}};
 let seed=Array.from(id).reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),123)>>>0;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 if(['washer','dryer','dishwasher','fridge','freezer','stove','microwave'].includes(kind)){
  const shell=kind==='dryer'?cream:white;B('Enamel cabinet',0,.48,-.015,.96,.94,.93,shell);for(const x of [-.38,.38])for(const z of [-.38,.38])B('Adjustable foot',x,.025,z,.12,.05,.12,dark);
  if(kind==='washer'||kind==='dryer'){
   const diameter=Math.min(w*.70,h*.59),a=diameter/w,b=diameter/h;
   const disc=(n,d,z,m)=>{const q=part(e,n,'cylinder',[0,h*.45,z*l],[diameter*d,.018,diameter*d],m);q.setLocalEulerAngles(90,0,0)};
   disc('Door frame',1,.47,steel);disc('Dark rubber gasket',.89,.49,dark);disc(kind==='washer'?'Glass porthole':'Dryer drum window',.75,.505,glass);disc('Drum interior',.52,.518,grey);
   for(let i=0;i<8;i++){const a=i*Math.PI/4;B('Drum perforation',Math.cos(a)*diameter/w*.21,.45+Math.sin(a)*diameter/h*.21,.53,.018,.012,.012,dark)}
   B('Control fascia',0,.875,.475,.93,.16,.027,shell);B('Display',-.26,.88,.493,.27,.065,.017,dark);S('Program selector',.25,.88,.50,.115,.085,.045,steel);
   if(kind==='washer')B('Detergent drawer',-.29,.81,.49,.32,.075,.025,cream);else for(let i=0;i<5;i++)B('Dryer grille',-.28+i*.09,.115,.49,.07,.025,.025,grey);
  }else if(kind==='dishwasher'){B('Full-width door',0,.47,.47,.92,.79,.045,white);B('Recessed handle',0,.83,.497,.67,.065,.025,dark);B('Toe kick',0,.065,.46,.86,.085,.06,grey);for(let i=0;i<5;i++)S('Program button',-.31+i*.12,.91,.49,.045,.025,.022,grey)}
  else if(kind==='fridge'){const small=id==='minifridge';B('Refrigerator door',0,small?.48:.62,.472,.93,small?.84:.67,.044,shell);if(!small)B('Freezer compartment door',0,.16,.472,.93,.23,.044,shell);for(const y of small?[.57]:[.57,.20])B('Vertical handle',.35,y,.505,.055,small?.23:.15,.04,steel);for(let i=0;i<7;i++)B('Rear condenser vent',0,.12+i*.035,-.484,.74,.014,.014,grey)}
  else if(kind==='freezer'){B('Chest freezer lid',0,.93,0,.99,.13,.99,white);B('Lid gasket',0,.86,0,.95,.022,.95,dark);B('Handle',0,.83,.50,.35,.065,.035,steel);for(let i=0;i<5;i++)B('Compressor vent',.486,.13+i*.045,.18,.016,.025,.38,grey)}
  else if(kind==='stove'){B('Oven door',0,.43,.47,.90,.58,.05,grey);B('Oven window',0,.43,.505,.72,.42,.015,glass);B('Oven handle',0,.73,.512,.80,.045,.035,steel);B('Cooktop',0,.96,0,.96,.035,.96,dark);for(const x of [-.24,.24])for(const z of [-.24,.24]){Y('Cooking ring',x,.982,z,.34,.016,.34,grey);Y('Hot plate',x,.992,z,.29,.015,.29,black)}for(let i=0;i<5;i++)S('Control knob',-.32+i*.16,.84,.493,.082,.055,.038,steel)}
  else{B('Microwave door',-.10,.50,.47,.73,.80,.042,grey);B('Mesh window',-.10,.50,.495,.60,.63,.015,glass);B('Control strip',.36,.50,.48,.19,.77,.035,dark);B('Display',.36,.79,.502,.14,.13,.014,green);for(let i=0;i<6;i++)B('Keypad',.36+(i%2-.5)*.072,.31+Math.floor(i/2)*.12,.502,.057,.07,.015,grey)}
  for(let i=0;i<3;i++){const x=-.39+rand()*.78,y=.12+rand()*.60;B('Small wear mark',x,y,-.486,.04+rand()*.06,.018,.012,cream)}
 }else if(kind==='chair'){
  if(['officechair','meetingchair','stool'].includes(id))return false;
  const upholstered=id==='armchair'||(o.w>.6&&o.h>.65),plastic=id==='plasticchair',m=upholstered?cloth:plastic?white:wood;
  B('Seat frame',0,.36,0,.79,.13,.78,m);S('Seat cushion',0,.43,.025,.79,.13,.75,m);B('Backrest frame',0,.69,-.34,.80,.58,.13,m);
  if(upholstered){S('Padded back',0,.69,-.29,.79,.54,.23,cloth);for(const x of [-.40,.40])S('Padded armrest',x,.54,0,.19,.22,.81,cloth)}
  else for(let i=0;i<3;i++)B('Back slat',-.25+i*.25,.69,-.26,.09,.38,.06,m);
  for(const x of [-.32,.32])for(const z of [-.32,.32]){if(id==='brokenchair'&&x>0&&z>0){K([x,.30,z],[x*.96,.17,z],.12,m)}else K([x,.34,z],[x*1.23,.035,z*1.18],.095,m)}
 }else if(kind==='sofa'){
  const bench=id==='bench',m=bench?wood:cloth;
  B('Seat frame',0,.29,0,.83,.20,.94,m);if(bench){for(let i=0;i<5;i++)B('Seat slat',-.33+i*.165,.41,0,.13,.055,.96,wood);for(let i=0;i<4;i++)B('Back slat',-.38,.52+i*.115,0,.08,.085,.96,wood)}
  else{for(const z of [-.23,.23]){S('Seat cushion',.05,.44,z,.78,.23,.45,m);S('Back cushion',-.34,.68,z,.30,.54,.46,m)}for(const z of [-.43,.43])S('Rounded armrest',0,.54,z,.91,.30,.15,m)}
  for(const x of [-.34,.34])for(const z of [-.38,.38])B('Furniture foot',x,.10,z,.095,.20,.065,bench?dark:wood)
 }else if(kind==='dresser'){
  const cabinet=id==='cabinet',shelf=id==='shelf',m=cabinet?grey:wood;
  B('Back board',0,.48,-.44,.94,.93,.075,m);for(const x of [-.46,.46])B('Side panel',x,.48,0,.07,.93,.92,m);for(const y of [.065,.94])B('Horizontal panel',0,y,0,.96,.07,.94,m);
  if(shelf){for(let i=1;i<5;i++)B('Open shelf',0,i*.18+.06,0,.88,.035,.89,wood)}
  else for(let i=0;i<(cabinet?4:3);i++){const n=cabinet?4:3,y=.10+(i+.5)*.80/n;B('Separate drawer',0,y,.46,.89,.74/n,.05,m);B('Drawer handle',0,y,.49,.31,.035,.03,steel);if(cabinet)B('Label slot',-.27,y+.055,.493,.15,.038,.012,white)}
 }else if(kind==='mattress'){B('Mattress core',0,.50,0,.97,.85,.97,cream);for(let i=0;i<5;i++)for(let j=0;j<9;j++)S('Quilted pad',-.38+i*.19,.92,-.44+j*.11,.19,.15,.115,white);for(const x of [-.48,.48])K([x,.14,-.48],[x,.14,.48],.025,blue);for(const z of [-.48,.48])K([-.48,.14,z],[.48,.14,z],.025,blue)}
 else if(kind==='tv'){
  const crt=id==='crt';B('Television case',0,.54,crt?-.08:0,.96,.85,crt?.80:.36,dark);
  if(crt){S('Bulging CRT screen',0,.55,.36,.86,.72,.18,glass);for(let i=0;i<5;i++)B('Side ventilation',.482,.25+i*.10,-.10,.015,.045,.28,grey)}
  else{B('Flat display',0,.57,.19,.88,.75,.035,glass);B('Stand upright',0,.16,-.03,.10,.25,.12,grey);B('Stand foot',0,.035,.02,.54,.065,.84,black)}
  S('Power indicator',.42,.18,.21,.018,.025,.018,green)
 }else if(kind==='metal'){
  if(id==='hood'){B('Extractor hood',0,.68,-.10,.96,.45,.73,steel);B('Grease filter',0,.36,.04,.90,.05,.78,grey);for(let i=0;i<12;i++)B('Filter mesh',-.43+i*.078,.325,.04,.018,.015,.69,black)}
  else if(id==='steelblock'){B('Solid steel billet',0,.50,0,.98,.98,.98,steel);for(let i=0;i<4;i++)B('Rust streak',-.35+i*.19,.98,0,.045,.012,.78,rust)}
  else{B('Scrap crate bottom',0,.055,0,.96,.10,.96,grey);for(const x of [-.46,.46])B('Metal crate wall',x,.37,0,.06,.64,.95,steel);for(const z of [-.46,.46])B('Metal crate wall',0,.37,z,.95,.64,.06,steel);
   for(let i=0;i<7;i++){const x=(i%3-1)*.25,z=(Math.floor(i/3)-1)*.26;if(id==='cables')ring(x,.62+(i%2)*.13,z,.115,.12,.05,rubber(), 'xz',12);else if(id==='pots'){Y('Cooking pot',x,.55,z,.24,.45,.25,steel);Y('Pot interior',x,.79,z,.19,.02,.20,dark);K([x-.13,.69,z],[x-.19,.69,z],.045,steel)}else B('Bent scrap',x,.62+(i%2)*.08,z,.22,.27,.28,i%2?steel:rust,8,i*29,5)}
  }
 }else if(kind==='tyre'){
  const rim=id==='rim',r= Math.min(w,l);for(let i=0;i<24;i++){const a=i*Math.PI/12;const q=part(e,rim?'Wheel rim segment':'Tyre tread block','box',[Math.sin(a)*w*.37,h*.50,Math.cos(a)*l*.37],[r*.20,h*.88,r*.16],rim?steel:black);q.setLocalEulerAngles(0,a*180/Math.PI,0)}
  for(const y of [.12,.88])ring(0,y,0,.35,.35,.12,rim?steel:dark);
  if(id!=='tyre'){Y('Wheel hub',0,.5,0,.49,.82,.49,steel);for(let i=0;i<5;i++){const a=i*2*Math.PI/5;S('Bolt hole',Math.sin(a)*.12,.94,Math.cos(a)*.12,.055,.03,.055,dark)}}
 }else if(kind==='engine'){
  B(id==='gearbox'?'Gearbox casting':'Engine casting',0,.39,0,.78,.62,.83,grey);B('Sump',0,.08,0,.74,.15,.65,dark);
  for(let i=0;i<5;i++)for(const x of [-.42,.42])B('Casting rib',x,.25+i*.10,0,.10,.028,.77,steel);
  if(id==='gearbox'){Y('Bellhousing',0,.50,.30,.80,.20,.80,steel,90);Y('Output shaft',0,.50,-.46,.19,.18,.19,steel,90)}
  else for(let i=0;i<4;i++){const z=-.30+i*.20;Y('Cylinder head',0,.80,z,.30,.20,.30,grey);Y('Bore',0,.91,z,.20,.025,.20,dark)}
 }else if(kind==='stone'){
  if(['concrete','abstract','granite'].includes(id)){B('Solid mineral block',0,.48,0,.94,.92,.94,stone[0]);for(let i=0;i<12;i++)S('Rough aggregate',(rand()-.5)*.8,.95,(rand()-.5)*.8,.10,.07,.10,stone[i%3]);}
  else{B('Mineral crate',0,.10,0,.98,.18,.98,wood);for(const x of [-.46,.46])B('Crate side',x,.38,0,.075,.60,.98,wood);for(const z of [-.46,.46])B('Crate end',0,.38,z,.98,.60,.075,wood);for(let i=0;i<12;i++){const x=(i%3-1)*.28,z=(Math.floor(i/3)-1.5)*.20;if(id==='tiles')B('Broken tile',x,.69,z,.26,.12,.24,stone[i%3],0,i*19,7);else S('Irregular stone',x,.69+rand()*.07,z,.26+rand()*.06,.35,.22+rand()*.08,stone[i%3])}}
 }else if(kind==='brick'){B('Pallet base',0,.07,0,.98,.14,.98,wood);for(let y=0;y<3;y++)for(let x=0;x<3;x++)for(let z=0;z<2;z++){const X=(x-1)*.31,Y=.26+y*.28,Z=(z-.5)*.48;B(id==='roof'?'Terracotta roof tile':'Clay brick',X,Y,Z,.29,.23,.45,clay,0,0,id==='roof'?9:0);if(id!=='roof')for(const q of [-.07,.07])B('Brick perforation',X+q,Y+.12,Z,.065,.012,.20,dark)}}
 else if(kind==='sink'||kind==='toilet'){
  const m=id==='sink'?steel:white;
  if(kind==='sink'){B('Basin bottom',0,.12,0,.57,.18,.58,m);for(const x of [-.35,.35])B('Sloping basin wall',x,.47,0,.12,.68,.83,m,0,0,x>0?-12:12);for(const z of [-.37,.37])B('Basin end',0,.47,z,.76,.68,.12,m);for(const x of [-.44,.44])B('Rim',x,.91,0,.12,.085,.99,m);for(const z of [-.44,.44])B('Rim',0,.91,z,.99,.085,.12,m);Y('Drain',0,.23,0,.13,.03,.13,dark)}
  else{B('Cistern',0,.75,-.33,.86,.43,.27,white);S('Ceramic bowl',0,.40,.10,.92,.52,.71,white);Y('Dark bowl opening',0,.66,.10,.65,.025,.47,grey);ring(0,.67,.10,.40,.29,.08,white);S('Ceramic pedestal',0,.18,.01,.52,.33,.44,white);S('Flush button',0,.975,-.32,.12,.03,.07,steel)}
 }else if(kind==='tree'){
  const dia=Math.min(w,h)*.065;twig('Spruce trunk',[0,.30,.48],[0,.39,-.47],dia,bark);
  for(let i=0;i<10;i++){const t=i/10,z=.36-t*.76,r=.45*(1-t*.90),y=.30+t*.09;for(let j=0;j<6;j++){const a=j*Math.PI/3+i*.61,x=Math.cos(a)*r,yy=y+Math.sin(a)*r*.68;const tip=[x,Math.max(.035,yy),z+.065];twig('Tapered whorl branch',[0,y,z],tip,dia*.38*(1-t*.60),bark);
    for(let k=1;k<=3;k++){const f=k/3,px=x*f,py=y+(tip[1]-y)*f,pz=z+.065*f;S('Dense needle foliage',px,py,pz,Math.max(.018,r*.65*(1-f*.35)),Math.max(.025,r*.44),.14*(1-t*.45),leaf[(i+j+k)%4]);for(const side of [-1,1])K([px,py,pz],[px+side*r*.15,Math.max(.025,py+.035),pz-.05],.012,leaf[(j+k)%4])}}
  }S('Pointed spruce tip',0,.39,-.45,.10,.12,.10,leaf[0]);Y('Cut trunk end',0,.30,.48,.065,.018,.065,cut,90)
 }else if(kind==='branches'){
  const long=id==='branch350',loose=['branches','branch350'].includes(id),hedge=['hedge','hedge2','bush'].includes(id),n=long?3:hedge?10:9,d=Math.min(w,h)*.045;
  if(id==='twig'){S('Open garden sack',0,.29,0,.94,.57,.94,green);ring(0,.55,0,.43,.43,.07,green)}
  for(let i=0;i<n;i++){const x=(rand()-.5)*.60,y=.17+rand()*.28,z=long?-.47:-.43+rand()*.20;const p=[x,y,z],q=[x*.4+(rand()-.5)*.22,.30+rand()*.20,.05],t=[x*.3,.49+rand()*.24,.45-rand()*.10];twig('Uneven woody stem',p,q,d*(1+rand()),bark);twig('Tapered stem',q,t,d*.75,bark);
   for(let k=0;k<(long?6:3);k++){const f=(k+1)/(long?7:4),a=[p[0]+(t[0]-p[0])*f,p[1]+(t[1]-p[1])*f,p[2]+(t[2]-p[2])*f],b=[(k%2?1:-1)*(.22+rand()*.20),Math.min(.89,a[1]+.12+rand()*.12),Math.min(.47,a[2]+.10)];twig('Forked side branch',a,b,d*.40,bark);if(hedge||(!loose&&i%3===0)){for(let j=0;j<3;j++)S('Small leafy cluster',b[0]+(rand()-.5)*.11,b[1]+(rand()-.5)*.08,b[2]+(rand()-.5)*.12,.12+rand()*.09,.13,.13,leaf[(i+j+k)%4])}}
  }
 }else if(kind==='root'){
  S('Earth-covered root crown',0,.35,0,.72,.63,.72,soil);const d=Math.min(w,h)*.13;
  if(id==='stump'){twig('Broken stump shaft',[0,.26,0],[.04,.90,-.03],d*2.2,bark);Y('Sawn stump end',.04,.91,-.03,.35,.025,.34,cut);for(let i=1;i<=3;i++)ring(.04,.929,-.03,i*.045,i*.043,.012,bark)}
  for(let i=0;i<8;i++){const a=i*2.399,x=Math.cos(a)*.30,z=Math.sin(a)*.30,p=[0,.39,0],q=[x,.22,z],t=[x*1.48,.08,z*1.48];twig('Thick root',p,q,d,bark);twig('Tapering root',q,t,d*.55,bark);twig('Fine fork',q,[x*1.32,.04,z*.80],d*.26,bark)}
  for(let i=0;i<10;i++)S('Clinging earth',(rand()-.5)*.54,.15+rand()*.34,(rand()-.5)*.54,.14,.17,.13,soil)
 }else if(['log','logpile','wood'].includes(kind)){
  const count=kind==='log'?1:5;for(let i=0;i<count;i++){const x=count===1?0:(i%3-1)*.29,y=count===1?.48:.25+Math.floor(i/3)*.44,diam=Math.min(w*(count===1?.91:.28),h*(count===1?.91:.43)),z0=-.46+rand()*.035,z1=.46-rand()*.025;
   twig('Bark covered log',[x,y,z0],[x,y,z1],diam,bark);
   for(const z of [z0,z1]){const q=part(e,'Fresh cut wood','cylinder',[x*w,y*h,z*l],[diam*.90,.008,diam*.90],cut);q.setLocalEulerAngles(90,0,0);for(let j=1;j<=3;j++)ring(x,y,z+(z>0?.006:-.006),diam/w*j*.12,diam/h*j*.12,.013,bark,'xy',12)}
   for(let j=0;j<5;j++){const a=j*2*Math.PI/5;K([x+Math.cos(a)*diam/w*.47,y+Math.sin(a)*diam/h*.47,z0],[x+Math.cos(a)*diam/w*.47,y+Math.sin(a)*diam/h*.47,z1],.018,wood)}
  }
 }else if(kind==='boards'||kind==='treated'){
  const m=kind==='treated'?green:wood;
  if(id==='fence'||id==='woodframe'){for(const x of [-.38,.38])B('Frame rail',x,.22,0,.13,.38,.96,m);for(let i=0;i<7;i++)B('Fence slat',0,.68,-.42+i*.14,.94,.28,.10,m)}
  else if(id==='plywood'){for(let i=0;i<4;i++)B('Layered plywood sheet',0,.13+i*.24,0,.95-i*.025,.20,.96-i*.02,m)}
  else if(id==='rake'){for(const x of [-.2,.2])K([x,.30,-.47],[x,.30,.43],.10,wood);B('Rake head',0,.52,.38,.92,.20,.12,steel);for(let i=0;i<8;i++)K([-.41+i*.117,.52,.39],[-.41+i*.117,.52,.48],.03,steel)}
  else{const count=id==='beam400'?1:9;for(let i=0;i<count;i++){const x=count===1?0:(i%3-1)*.31,y=count===1?.50:(Math.floor(i/3)+.5)/3;B('Sawn timber',x,y,0,count===1?.96:.29,count===1?.96:.29,.97-rand()*.04,m);for(const z of [-.48,.48])B('Cut end',x,y,z,count===1?.90:.26,count===1?.90:.25,.006,cut);for(let k=0;k<2;k++)K([x+(k-.5)*.10,y+(count===1?.48:.148),-.46],[x+(k-.5)*.10,y+(count===1?.48:.148),.46],.012,kind==='treated'?soil:bark)}}
 }else if(['soil','bag','leaves'].includes(kind)){
  const garden=['grass','chips','sawdust','leaves','soil','compost'].includes(id),m=kind==='soil'?cream:kind==='leaves'?leaf[2]:id==='grass'?green:id==='plastic'?blue:grey;
  S('Bulging sack body',0,.45,0,.96,.88,.96,m);for(let i=0;i<6;i++){const a=i*Math.PI/3;S('Wrinkled sack fold',Math.sin(a)*.31,.34+(i%3)*.12,Math.cos(a)*.31,.35,.48,.35,m)}
  if(garden){S('Visible garden contents',0,.80,0,.62,.25,.64,id==='soil'||id==='compost'?soil:leaf[id==='grass'?1:3]);ring(0,.82,0,.33,.33,.045,m);for(let i=0;i<16;i++){const x=(rand()-.5)*.49,z=(rand()-.5)*.49;if(id==='grass'||id==='leaves')K([x,.86,z],[x+.04,.92,z+.04],.018,leaf[i%4]);else S('Loose garden material',x,.89,z,.065,.055,.065,id==='soil'||id==='compost'?soil:cut)}}
  else{S('Gathered sack neck',0,.91,.20,.24,.16,.19,m);B('Sack closure',0,.88,.20,.25,.035,.20,tape);for(let i=0;i<4;i++)K([-.20+i*.13,.72,-.39],[-.19+i*.13,.88,.26],.012,tape)}
 }else return false;
 return true;
 function rubber(){return black}
}
