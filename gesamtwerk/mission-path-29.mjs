// A selection from the board may be a replay. Keep it available even when
// the inbox lists only new jobs. Never revive an expired incident or a locked chapter.
export function withSelection(inbox,id,history,jobs,isUnlocked) {
 if(!id || inbox.some(d=>d.id===id))return inbox;
 const i=history.findIndex(d=>d.id===id);
 const replay=i>=0?(isUnlocked(i)?history[i]:null):jobs.find(d=>d.id===id&&d.id!=='elk-sign'&&!d.unit&&!d.episode);
 return replay?[replay,...inbox]:inbox
}

export function selectedGoal(d,origin,category) {
 return {...origin,mission:true,acceptedRouteId:d.id,missionCategory:category(d)}
}

export function boardOrder(defs,progress,player,start,local,selected) {
 const rank=d=>{
  const q=start(d);
  return [d.id===selected?0:1,d.race?0:1,local(d)?0:1,progress.completed?.[d.id]?1:0,
   q?Math.hypot(q.x-player.x,q.z-player.z):Infinity]
 };
 return defs.map(d=>({d,keys:rank(d)})).sort((a,b)=>{
  for(let i=0;i<a.keys.length;i++)if(a.keys[i]!==b.keys[i])return a.keys[i]-b.keys[i];
  return 0
 }).map(e=>e.d)
}

// Use the same physical reference and tolerances as ready() and tick().
// A car beside the bay is not a valid trailer position for a reverse step.
export function approach(job,p) {
 const s=job.steps[job.i],q=s.target,d=Math.hypot(p.x-q.x,p.z-q.z),td=Math.hypot(p.tx-q.x,p.tz-q.z);
 const spray=s.kind==='fire'||s.kind==='wash'&&job.def.story;
 const distance=s.kind==='reverse'||spray?td:s.position==='car'?d:Math.min(d,td);
 const inside=distance<(s.kind==='reverse'?3:10);
 const stopped=s.kind==='academy'?Math.abs(p.speed)<=.055:Math.abs(p.speed)<=.45;
 let hint='';
 if(s.kind==='chase')hint='Hald 9–42 m · '+Math.min(18,Math.floor(job.follow||0))+'/18 s';
 else if(distance<24){
  if(s.kind==='reverse'){
   if(!inside)hint='Rygg Tanja inn i feltet';
   else if(p.gear!==-1)hint='Set bilen i revers';
   else if(job.reverse<2)hint='Rygg minst 2 m · '+String(Math.floor(job.reverse*10)/10).replace('.',',')+' m køyrt';
   else if(Math.abs(p.articulation??0)>=.28)hint='Rett opp Tanja i feltet';
   else hint='Stopp med reversen inne'
  }else if(spray){
   hint=!inside?'Køyr Tanja inn i feltet':Math.abs(p.speed)>=.45?'Stopp heilt i feltet':
     (s.kind==='fire'?'Sløkk brannen':'Vask Tanja')+' · '+Math.min(100,Math.floor(job.spray*20))+' %'
  }else if(s.position==='car'&&!inside)hint='Køyr bilen inn i feltet';
  else if(inside&&!stopped)hint='Brems og stopp i feltet';
  else if(!inside)hint='Køyr inn i det gule feltet'
 }
 return {distance,inside,stopped,hint}
}

// Keep the phone, job board and the briefing consistent.
const pitches=new Map(Object.entries({
 benzen:'Hent reservedelar, lever dei på verkstaden og køyr tilbake til bensinstasjonen.',
 strap:'Feil pall! Byt stroppene på byggjevarehuset og køyr tilbake til StropShop.',
 pimp:'Hent teltstenger og madrass. Prøv utstyret på campingplassen før returen.',
 homeyard:'Lever hageavfallet på BIR og rygg Tanja på plass heime.',
 'rolf-sign':'Få politiet til å sjekka skiltrapporten før du leverer han på rådhuset.',
 'vaffel-league':'Lever vaffelpremiane på idrettsplassen og hent resultatlista i Vaffelstova.',
 'lost-camping':'Byt det øydelagde teltutstyret og køyr det nye tilbake til campingplassen.',
 berit:'Køyr brukbare ting til Ombruksbutikken. Meld frå til Berit etterpå.',
 mayor:'Flytt kontorstolane frå rådhuset til Ombruksbutikken.',
 fish:'Køyr dagens fangst frå hamna til Vaffelstova.',
 schoolshow:'Hent kulissane på postterminalen og lever dei til skulen.',
 festivalprep:'To lass til idrettsplassen. Først scena, så kassane frå Vaffelstova.',
 ferry:'Hent reisefølgjet på kaien og køyr til campingplassen.',
 pigeon:'Køyr fuglehusa frå rådhuset til Gardane.',
 clowns:'Hent sirkustruppen ved Vaffelstova og køyr til idrettsplassen.',
 bike:'Sykkel-Svein treng reservedelar. Hent dei på bilverkstaden og lever dei ved Fjordbrua.',
 cow:'Hent fôr på Gardane og lok kua heim frå Vaffelstova.',
 vaffel:'Køyr vaflane frå Vaffelstova til idrettsplassen.',
 post:'Tre stopp med post. Rådhuset først, så helsesenteret og til slutt Ombruksbutikken.',
 camp:'Hent utstyr på byggjevarehuset og lever det på campingplassen.',
 talk:'Kom deg ut av småpraten i sentrum og vidare til Vaffelstova.',
 'grand:ombruk':'Køyr møblar til ombruk og trevirke til BIR. Meld frå på rådhuset.',
 'grand:festival':'Planlegg på rådhuset, køyr to lass til idrettsplassen og meld frå i Vaffelstova.'
}));
export function missionPitch(def){
 return pitches.get(def.id)??def.description??def.reason??def.steps?.[0]?.[1]
}
