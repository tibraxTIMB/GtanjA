// City assistance is applied to forward arcade driving only. Never delay a lift or a brake.
export function townThrottle(previous,requested,dt,speed,steer,near){
 if(requested<=0||speed<0)return requested;
 const turn=Math.min(1,Math.abs(steer));
 const ramp=near?2.8:speed<3?4:7;
 const response=Math.min(requested,Math.max(0,previous)+dt*ramp);
 // Make room for low-speed adjustments while keeping full straight-line power.
 return Math.min(response,1-turn*turn*(near?.38:speed<5?.18:0))
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function rejoinRoad(route,car,goal,bearing){
 const entry=route?.points?.[0];
 if(!entry||!goal||distance(car,entry)<9||distance(car,goal)<24)return null;
 return {symbol:bearing(car,entry,car.yaw),text:'Tilbake til vegen',distance:0}
}
const fold=s=>String(s??'').toLowerCase().replaceAll('ø','o').replaceAll('æ','ae').normalize('NFD').replace(/\p{M}/gu,'').trim();
export function placesNear(items,car,query){
 const words=fold(query).split(/\s+/).filter(Boolean),seen=new Set();
 return items.filter(t=>{
  if(!t?.label||!Number.isFinite(t.x)||!Number.isFinite(t.z))return false;
  const key=fold(t.label);
  if(seen.has(key)||!words.every(w=>key.includes(w)))return false;
  seen.add(key);return true
 }).map(t=>({t,d:distance(t,car),rank:words.length&&!fold(t.label).startsWith(words[0])?1:0}))
 .sort((a,b)=>a.rank-b.rank||a.d-b.d).slice(0,words.length?6:3)
}
export function firstControls(pad,touch,automatic,analog,stick){
 if(pad)return 'R2 gir gass. L2 bremsar. Styr med venstre spak.';
 if(!touch)return 'Styr med A og D. W gir gass, S bremsar.';
 if(stick)return 'Dra spaken fram for å køyra og til sida for å svinga.';
 if(analog)return 'Trykk høgt på pedalen for meir gass, lågt for mindre.';
 return automatic?'Hald FRAM inne. Dra fingeren ned for mindre gass.':'Vel D for framover. Hald gassen inne og styr med rattet.'
}
