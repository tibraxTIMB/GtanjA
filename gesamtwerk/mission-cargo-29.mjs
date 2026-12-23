// Keep the authoritative pickup and unloading rules in activities and Load Master.
// These are display variants for approved cargo, in trailer-bed coordinates.
const variants = new Map([
 ['story:vigdis','waffles'],['vaffel','waffles'],['vaffel-league','waffles'],['golf-waffle','waffles'],
 ['story:frode','fish'],['fish','fish'],['homeyard','branches'],['recycle','sofa'],
 ['campbreak','mattress'],['story:elk','sign'],['detour','sign'],['golf-flags','poles'],
 ['lost-camping','poles'],['cow','hay'],['cone','cones']
]);
const errandVariants = new Map([['frode','fish'],['vigdis','waffles']]);
export function cargoVariant(kind,job,errand){
 if(!kind)return null;
 if(!job)return errandVariants.get(errand?.id)??kind;
 const id=job.def.id;
 if(id==='bos'){
  // The three indices are the pickup order and BIR manifest IDs, not dropoff order.
  const mask=((1<<Math.min(job.i,3))-1)&~(job.birSorted??[]).reduce((m,i)=>m|(1<<i),0);
  return mask?'recycling'+mask:null;
 }
 if(id==='story:trine'){
  const done=job.birSorted??[];
  return done.includes(0)?(done.includes(1)?null:'carton'):done.includes(1)?'toolbox':'equipment';
 }
 if(job.birSorted?.length)return null; // Other simple BIR manifests have a single item.
 if(id==='post')return 'post'+Math.max(1,4-job.i);
 if(id==='pimp'||id==='story:camilla')return kind==='wood'?'poles':'camping';
 if(id==='story:mayor'&&kind==='boxes')return 'waffles';
 if(id==='elk-sign'&&kind==='wood')return 'sign';
 return variants.get(id)??kind;
}

// Reuse materials and primitives. Only build the current special load on a change.
export function buildMissionCargo(key,parent,part,material){
 const orange=[1,.38,.035],gold=[1,.71,.18],red=[.88,.13,.08],blue=[.055,.37,.67],
  ice=[.83,.95,1],green=[.13,.46,.16],kraft=[.73,.45,.23],wood=[.55,.32,.12],grey=[.39,.43,.48];
 const box=(name,x,y,z,w,h,d,rgb,type='box')=>part(parent,name,type,[x,y,z],[w,h,d],material(rgb));
 function parcel(x,z,w,d,h,color=kraft){
  box('Pakke',x,h/2,z,w,h,d,color);
  box('Teip',x,h+.01,z,.08,.018,d,gold);
  box('Adresselapp',x+.14,h+.01,z-.09,.16,.02,.18,ice);
 }
 function brush(x,w){
  box('Greiner',x,.35,0,w,.70,1.54,wood);
  for(let i=0;i<4;i++)box('Kvist',x,.71+.09*(i%2),-.63+.42*i,w,.52,.59,i%2?green:[.34,.58,.16],'sphere');
  for(const z of [-.48,.48])box('Nettband',x,1.02,z,w,.025,.054,orange);
 }
 if(key.startsWith('recycling')){
  const mask=Number(key.slice(-1));
  if(mask&1)brush(-.49,.41);
  if(mask&2){
   for(let i=0;i<5;i++)box('Trevirke',0,.1+.2*i,0,.44,.19,1.84,wood);
   for(const z of [-.58,.58])box('Stropp',0,1,z,.46,.035,.07,orange);
  }
  if(mask&4)for(let i=0;i<6;i++)box('Stein',.49,.19+.39*Math.floor(i/2),i%2?.37:-.37,.41,.38,.70,grey);
 }else if(key.startsWith('post')){
  for(let i=0;i<Number(key.slice(-1));i++)parcel(0,.59-i*.59,1.07,.54,.81+.06*i);
 }else if(key==='carton'||key==='toolbox'||key==='equipment'){
  if(key!=='toolbox')parcel(.32,0,.59,1.2,.8);
  if(key!=='carton'){
   box('Utstyrskasse',-.32,.45,0,.6,.9,1.32,blue);
   box('Lok',-.32,.93,0,.62,.06,1.34,ice);
   box('Handtak',-.32,1,0,.13,.10,.38,grey);
  }
 }else if(key==='branches')brush(0,1.24);
 else if(key==='fish'||key==='waffles'){
  const fish=key==='fish';
  for(const z of [-.43,.43]){
   for(let i=0;i<3;i++){
    box(fish?'Fiskekasse':'Vaffelkasse',0,.148+.29*i,z,1.2,.275,.79,fish?blue:red);
    box('Kant',0,.282+.29*i,z,1.24,.04,.82,fish?ice:gold);
   }
   box('Lok',0,.89,z,1.18,.03,.77,fish?ice:gold);
   if(fish)for(let i=-1;i<=1;i++){
    box('Fisk',i*.32,.94,z,.22,.14,.53,[.39,.64,.72],'sphere');
    box('Hale',i*.32,.94,z-.27,.19,.045,.1,blue);
   }
   else for(const s of [-1,1])box('Band',s*.37,.92,z,.08,.03,.79,red);
  }
 }else if(key==='sofa'){
  const cloth=[.08,.46,.47],cushion=[.18,.62,.59];
  box('Sofa',0,.23,0,1.03,.46,1.79,cloth);
  box('Rygg',-.43,.78,0,.18,.64,1.79,cloth);
  for(const s of [-1,1]){
   box('Pute',.08,.57,s*.374,.81,.22,.73,cushion);
   box('Armlene',.08,.64,s*.823,.85,.36,.15,cloth);
  }
 }else if(key==='sign'){
  for(const x of [-.33,.33])box('Skiltstolpe',x,.05,0,.1,.1,1.87,grey);
  box('Skiltstativ',0,.44,.08,1.14,.68,.82,wood);
  box('Varselskilt',0,.81,.08,1.21,.075,1.21,red);
  box('Refleks',0,.86,.08,1.04,.035,1.04,gold);
  box('Varsel',0,.89,.17,.12,.035,.48,grey);
  box('Punkt',0,.89,-.23,.12,.035,.12,grey);
 }else if(key==='poles'||key==='camping'||key==='mattress'){
  if(key!=='mattress'){
   for(let i=0;i<6;i++)box('Stenger',-.37,.074+i*.15,0,.45,.143,1.84,i%2?ice:blue);
   for(const z of [-.58,.58])box('Stropp',-.37,.907,z,.48,.03,.075,orange);
  }
  if(key!=='poles'){
   const x=key==='camping'?.32:0;
   box('Samanrulla madrass',x,.44,0,.82,1.83,.82,ice,'cylinder').setLocalEulerAngles(90,0,0);
   for(const z of [-.59,.59])box('Band',x,.44,z,.84,.09,.84,blue,'cylinder').setLocalEulerAngles(90,0,0);
  }
 }else if(key==='hay'){
  for(const z of [-.45,.45]){
   box('Høyballe',0,.5,z,1.22,1,.85,gold);
   for(const x of [-.4,.4])box('Snor',x,.51,z,.035,1.02,.87,green);
  }
 }else if(key==='cones'){
  for(const x of [-.33,.33])for(const z of [-.39,.39]){
   box('Fot',x,.055,z,.58,.11,.58,grey);
   box('Kjegle',x,.59,z,.51,1,.51,orange,'cone');
   box('Refleks',x,.70,z,.23,.105,.23,ice,'cylinder');
  }
 }else throw new Error('Unknown cargo model '+key);
}
