import {makeGame,missions,spec,place,setRig,toggleGroup,toggleNet,markLoad,issues,drivingProfile,metrics} from './load-engine-22.mjs';
import {restoreDelivery,remainingCargo,deliveryManifest} from './bir-delivery-304.mjs';
import {validateProfile} from './load-dynamics-17.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const fail=(...issues)=>({ok:false,issues,profile:null});
// options.positions, options.routes, options.group and options.net describe explicit player choices.
// Defaults reconstruct the original positions and original restraint method, recomputed against remaining geometry.
export function recheckRemaining(original,delivery,options={}){
 if(!deliveryManifest(original)||!delivery)return fail('Ugyldig lastemanifest.');
 const replay=restoreDelivery(original,delivery.token,delivery.events);if(!replay)return fail('Ugyldig leveringslogg.');
 const cargo=remainingCargo(original,replay),def=missions.find(v=>v.id===original.mission);
 if(!def||def.free)return fail('Oppdraget må ha eit kjent lastemanifest.');
 const remainingIds=new Set(cargo.map(o=>o.id)),positions=options.positions??{},routes=options.routes??{};
 if([...Object.keys(positions),...Object.keys(routes)].some(id=>!remainingIds.has(id)))return fail('Berre attverande objekt kan sikrast.');
 const s=makeGame('free','practice');s.gate=clone(original.equipment.gate);s.extensions=clone(original.equipment.extensions??s.extensions);
 // Closing/re-locking is an explicit choice before departure.
 if(options.closeGate===true&&s.gate.position!=='removed')s.gate={position:'closed',left:true,right:true};
 if(options.closeGate!==true&&replay.gateOpen&&s.gate.position!=='removed')s.gate={position:'open',left:false,right:false};
 s.items=cargo.map(o=>{
  const d=def.items.find(v=>v.id===o.id&&v.kg===o.kg);
  if(!d)return null;
  return {...d,w:o.w,l:o.l,h:o.baseH??o.h,pose:o.pose??'upright',shapeW:o.shapeW??o.w,shapeH:o.shapeH??o.h,shapeL:o.shapeL??o.l,sort:o.sort??null,x:0,z:0,y:0,rot:0,loaded:false,secured:false,long:false,support:null,supports:[],supportShares:[],compression:0,settledCompression:0};
 });
 if(s.items.some(o=>!o))return fail('Attverande objekt stemmer ikkje med oppdraget.');
 for(const o of [...cargo].sort((a,b)=>a.y-b.y)){
  const q=positions[o.id]??{x:o.x,z:o.z-spec.front,rot:o.rot};
  if(!place(s,o.id,q.x,q.z,q.rot))return fail(o.name+': '+s.message);
 }
 const group=options.group??!!original.equipment.groupRig?.length;
 if(group&&cargo.length>1){if(!toggleGroup(s))return fail(s.message)}
 else for(const o of cargo){const rr=routes[o.id]??o.routes??[];if(!Array.isArray(rr)||rr.length>8)return fail('Ugyldig stroppemønster.');for(const r of rr){if(!['cross','direct'].includes(r.type)||!setRig(s,o.id,r.type,r.a,r.b))return fail(o.name+': '+s.message)}}
 if(cargo.length&&(options.net??!!original.equipment.net)&&!toggleNet(s))return fail(s.message);
 if(cargo.length&&(options.marked??!!original.equipment.marked))markLoad(s);
 const errors=issues(s);if(errors.length)return {ok:false,issues:errors,profile:null,metrics:metrics(s)};
 s.done=true;const profile=drivingProfile(s);if(!profile)return fail('Last Master godkjende ikkje dellasta.');
 profile.mission=original.mission;
 if(!validateProfile(profile)||profile.cargo.length!==cargo.length||cargo.some(o=>!profile.cargo.some(q=>q.id===o.id&&q.kg===o.kg)))return fail('Lastemanifest endra seg under kontrollen.');
 return {ok:true,issues:[],profile,metrics:metrics(s)};
}
