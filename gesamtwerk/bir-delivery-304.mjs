// BOS DELIVERY — deterministic transactional foundation. Game sorting, not real BIR advice.
// Original approved Load Master manifest remains authoritative; this module does not award city credits or mutate a live job.
import {stations,isPublic,atStation} from './bir-20.mjs?v=birfix1';
import {validateProfile,massProperties,evaluateEnvelope} from './load-dynamics-17.mjs';
import {trailerMassParts,spec} from './load-engine-22.mjs';
const stationIds=new Set(stations.map(s=>s.id));
const aliases=Object.freeze({mineral:'stone',rest:'residual'});
// These legacy missions predate sort metadata. Explicit fictional-game contract, never infer from name/category alone.
const legacy=Object.freeze({ombruk:{'ombruk-a':'reuse','ombruk-b':'reuse','ombruk-c':'reuse'},garden:{soil:'stone',soil2:'stone',twig:'garden',leaves:'garden'},mixed:{stone:'stone',wood:'wood',twig:'garden',box:'paper',soil:'stone'},stone:{stone1:'stone',stone2:'stone',stone3:'stone',sand:'stone'},overload:{stone1:'stone',stone2:'stone',stone3:'stone',sand:'stone'}});
const clone=x=>JSON.parse(JSON.stringify(x));
export function stationFor(profile,o){
 const raw=o.sort??legacy[profile.mission]?.[o.id]??null,canonical=aliases[raw]??raw;
 return stationIds.has(canonical)?canonical:null;
}
export function deliveryManifest(profile){
 if(!validateProfile(profile)||!profile.equipment||!profile.equipment.gate||new Set(profile.cargo.map(o=>o.id)).size!==profile.cargo.length)return null;
 const ids=new Set(profile.cargo.map(o=>o.id));
 if(profile.cargo.some(o=>!Array.isArray(o.supports??[])||(o.supports??[]).some(id=>id===o.id||!ids.has(id))))return null;
 // Reject cycles, including malformed imported manifests.
 const done=new Set(),visiting=new Set(),byId=new Map(profile.cargo.map(o=>[o.id,o]));
 function visit(id){if(visiting.has(id))return false;if(done.has(id))return true;visiting.add(id);if(!(byId.get(id).supports??[]).every(visit))return false;visiting.delete(id);done.add(id);return true}
 if(!profile.cargo.every(o=>visit(o.id)))return null;
 return profile.cargo.map(o=>({id:o.id,name:o.name,kg:o.kg,station:stationFor(profile,o),supports:[...(o.supports??[])]}));
}
export function remainingStops(profile,state=null){const manifest=deliveryManifest(profile);if(!manifest)return [];const delivered=new Set(state?.delivered?.map(e=>e.id)??[]),ids=new Set(manifest.filter(o=>!delivered.has(o.id)).map(o=>o.station));return stations.filter(s=>ids.has(s.id))}
export function createDelivery(profile,token){
 const manifest=deliveryManifest(profile);if(!manifest||!manifest.length||typeof token!=='string'||!token||manifest.some(o=>!o.station))return null;
 return {version:1,token,mission:profile.mission,manifest,delivered:[],faults:[],released:[],netReleased:!profile.equipment.net,groupReleased:!(profile.equipment.groupRig??[]).length,gateOpen:profile.equipment.gate.position!=='closed',events:[],complete:false};
}
export function remainingCargo(profile,state){const removed=new Set(state.delivered.map(e=>e.id));return profile.cargo.filter(o=>!removed.has(o.id))}
export function deliverySummary(state){const total=state.manifest.reduce((n,o)=>n+o.kg,0),kg=state.delivered.reduce((n,o)=>n+o.kg,0),faults=state.faults.length;return {total,kg,remainingKg:total-kg,remaining:state.manifest.length-state.delivered.length,correct:state.delivered.length,errors:faults,kjeft:Math.min(5,faults),score:Math.max(0,state.delivered.length*100-faults*35),complete:state.complete,accuracy:state.delivered.length+faults?Math.round(100*state.delivered.length/(state.delivered.length+faults)):null}}
const failure=(state,reason)=>({ok:false,state,reason});
export function deliveryAction(profile,state,action,context){
 if(!state||state.complete&&action.type!=='close-gate')return failure(state,'Leveringa er avslutta.');
 const station=stations.find(s=>s.id===context?.station),p=context?.player;
 if(!station||!p||![p.x,p.z,p.tx,p.tz,p.speed].every(Number.isFinite)||context.phase!=='inside'||context.roadReady!==true||!isPublic(p.x,p.z)||!isPublic(p.tx,p.tz)||Math.abs(p.speed)>.055||!atStation(p,station))return failure(state,'Parker heile ekvipasjen ved eit mottak.');
 if(state.events.length>=500)return failure(state,'Leveringsloggen er full.');
 const next=clone(state),left=remainingCargo(profile,state),obj=left.find(o=>o.id===action.id);
 const log=(kind,id=null)=>next.events.push({kind,id,station:station.id});
 if(action.type==='open-gate'){if(state.gateOpen)return failure(state,'Karmen er allereie open.');if(profile.equipment.extensions?.rear?.mounted)return failure(state,'Bakre karmforhøging må takast av i Load Master.');if(!state.netReleased)return failure(state,'Løys nettet før bakluka blir opna.');next.gateOpen=true;log('open-gate')}
 else if(action.type==='close-gate'){if(!state.gateOpen||profile.equipment.gate.position==='removed')return failure(state,'Bakluka er i transportstilling.');next.gateOpen=false;log('close-gate')}
 else if(action.type==='release-net'){if(state.netReleased)return failure(state,'Nettet er allereie løyst.');next.netReleased=true;log('release-net')}
 else if(action.type==='release-group'){if(state.groupReleased)return failure(state,'Fellesstroppane er allereie løyste.');next.groupReleased=true;log('release-group')}
 else if(action.type==='release-item'){if(!obj||state.released.includes(obj.id))return failure(state,'Ingen stropp å løysa.');next.released.push(obj.id);log('release-item',obj.id)}
 else if(action.type==='deliver'){
  if(!obj)return failure(state,'Objektet er ikkje att på Tanja.');
  if(!state.gateOpen||!state.netReleased||!state.groupReleased||((obj.secured||(obj.routes??[]).length)&&!state.released.includes(obj.id)))return failure(state,'Opne karmen og løys relevant sikring først.');
  if(left.some(o=>(o.supports??[]).includes(obj.id)))return failure(state,'Ta av det som ligg oppå først.');
  const expected=state.manifest.find(o=>o.id===obj.id)?.station;
  if(expected!==station.id){
   if(state.events.at(-1)?.kind==='wrong-station'&&state.events.at(-1)?.id===obj.id&&state.events.at(-1)?.station===station.id)return failure(state,'Same feil er allereie registrert.');
   next.faults.push({id:obj.id,station:station.id,expected});log('wrong-station',obj.id);return {ok:false,state:next,reason:'Feil mottak. '+stations.find(s=>s.id===expected)?.label+' er rett i spelet.'}
  }
  next.delivered.push({id:obj.id,kg:obj.kg,station:station.id});log('deliver',obj.id);
  next.complete=next.delivered.length===next.manifest.length;
 }else return failure(state,'Ukjend handling.');
 return {ok:true,state:next,reason:null}
}
// For inspection only: partial mass properties are recalculated from the exact chassis model.
// Never label a partial or unsecured cargo as approved or pass it to the road engine before re-safety validation.
export function remainingPhysics(profile,state){
 const equipment=profile.equipment,gate={...equipment.gate,position:state.gateOpen&&equipment.gate.position!=='removed'?'open':equipment.gate.position};
 const base=trailerMassParts({gate,extensions:equipment.extensions??{},items:[]},[]);
 const cargo=remainingCargo(profile,state);
 const parts=cargo.map(o=>({id:o.id,kg:o.kg,x:o.x,y:o.y+o.h/2,z:o.z,w:o.rot===90?o.l:o.w,l:o.rot===90?o.w:o.l,h:o.h}));
 const properties=massProperties([...base,...parts],spec.axle);
 return {properties,envelope:evaluateEnvelope(properties),roadApproved:false,requiresRecheck:!state.complete};
}
// Durable ledger replay. Reconstruct from immutable original, never trust saved weights or score.
// Pose here represents a previously recorded accepted station event, not live positioning.
export function restoreDelivery(profile,token,events){
 let state=createDelivery(profile,token);if(!state||!Array.isArray(events)||events.length>500)return null;
 for(const ev of events){
  const station=stations.find(s=>s.id===ev.station);if(!station)return null;
  const context={station:station.id,phase:'inside',roadReady:true,player:{x:station.x,z:station.z,tx:station.x,tz:station.z,speed:0}};
  const r=deliveryAction(profile,state,{type:ev.kind==='wrong-station'?'deliver':ev.kind,id:ev.id},context);
  if(r.state===state||r.state.events.at(-1)?.kind!==ev.kind)return null;
  state=r.state;
 }
 return state;
}

export function availableCargo(profile,state){
 const left=remainingCargo(profile,state);return left.filter(o=>!left.some(q=>(q.supports??[]).includes(o.id)));
}
export function nextDeliveryStation(profile,state){
 const ids=new Set(availableCargo(profile,state).map(o=>stationFor(profile,o)));return stations.find(s=>ids.has(s.id))??null;
}
// One deliberate delivery click. All intermediate steps remain replayable.
// Wrong station does not release/lose cargo; actual faults remain in the ledger.
export function quickDeliver(profile,state,id,context){
 if(!state||state.complete)return failure(state,'Leveringa er avslutta.');
 const o=remainingCargo(profile,state).find(q=>q.id===id);
 if(!o||!availableCargo(profile,state).includes(o))return failure(state,'Ta av det som ligg oppå først.');
 let next=state;
 const apply=type=>{const r=deliveryAction(profile,next,{type,id},context);if(r.ok)next=r.state;return r};
 for(const [needed,type] of [[!next.netReleased,'release-net'],[!next.groupReleased,'release-group'],[!next.gateOpen,'open-gate'],[!next.released.includes(id),'release-item']]){
  if(needed){const r=apply(type);if(!r.ok)return failure(state,r.reason)}
 }
 const r=deliveryAction(profile,next,{type:'deliver',id},context);
 if(r.state===next)return failure(state,r.reason);
 next=r.state;
 if(next.gateOpen&&profile.equipment.gate.position!=='removed'){const closed=apply('close-gate');if(!closed.ok)return failure(state,closed.reason)}
 return {ok:r.ok,state:next,reason:r.reason};
}
export function deliveryVisualProfile(profile,state){
 const cargo=remainingCargo(profile,state).map(o=>state.released.includes(o.id)?{...o,secured:false,long:false,routes:[]}:o);
 return {...profile,approved:false,cargo,equipment:{...profile.equipment,net:!state.netReleased&&profile.equipment.net,groupRig:state.groupReleased?[]:profile.equipment.groupRig,gate:{...profile.equipment.gate,position:profile.equipment.gate.position==='removed'?'removed':state.gateOpen?'open':'closed'},markers:[]}};
}
export function completedAtStation(profile,state,job,p){
 if(!state?.complete||state.token!==job?.runId||job.steps[job.i]?.kind!=='unload'||job.steps[job.i]?.target?.label!=='BIR')return false;
 const replay=restoreDelivery(profile,state.token,state.events),last=replay?.delivered.at(-1),station=stations.find(s=>s.id===last?.station);
 return !!(replay?.complete&&station&&isPublic(p.x,p.z)&&isPublic(p.tx,p.tz)&&Math.abs(p.speed)<.45&&atStation(p,station));
}
