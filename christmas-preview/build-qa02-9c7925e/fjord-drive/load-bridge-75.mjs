import {cargoBed,bedPoint} from './cargo-bed-85.mjs';
// In-game Load Master session contract. No global saved-profile handoff.
export const arcadeMissions=['hagebonanza','tanjatetris','perfekt750','kaoskontoret','kulekunst','langlastduell'];
export function loadMission(job){const step=job?.steps?.[job.i];if(job?.def?.id==='story:kvist'&&step?.kind==='wood')return 'garden';if(job?.def?.id==='story:berit'&&step?.kind==='boxes')return 'ombruk';return null}
export function makeTicket(mission,kind,nonce,job=null){return {mission,kind,nonce,jobId:job?.def?.id??null,step:job?.i??null}}
export function acceptResult(ticket,message,current,validate,expected){if(!ticket||message?.type!=='gtanja.load.complete'||message.nonce!==ticket.nonce||message.mission!==ticket.mission||!validate(message.profile)||message.profile.mission!==ticket.mission)return false;if(ticket.kind==='job'&&(current?.def?.id!==ticket.jobId||current?.i!==ticket.step||loadMission(current)!==ticket.mission))return false;const cargo=message.profile.cargo;if(expected&&expected.length!==cargo.length)return false;if(expected){const ids=new Set(cargo.map(o=>o.id));if(ids.size!==cargo.length||expected.some(o=>!cargo.some(c=>c.id===o.id&&c.kg===o.kg)))return false}return true}
export function cargoPose(o){return {x:o.x,y:o.y,z:cargoBed.axleFromBall-o.z,w:o.rot===90?o.l:o.w,l:o.rot===90?o.w:o.l,h:o.h}}
export function cargoMass(p){return p?.cargo?.reduce((n,o)=>n+o.kg,0)??0}

export function routePoints(route){return (route?.points??[]).filter(p=>[p.x,p.y,p.z].every(Number.isFinite)).map(bedPoint)}
export function cargoWorldPlan(profile){return {objects:profile.cargo.map(o=>({id:o.id,base:[o.x,o.y,cargoBed.axleFromBall-o.z],yaw:o.rot,pose:o.pose??'upright',w:o.shapeW??o.w,h:o.shapeH??o.h,l:o.shapeL??o.l,compression:o.h/(o.baseH??o.h),routes:(o.routes??[]).map(routePoints)})),group:(profile.equipment?.groupRig??[]).map(routePoints),net:!!profile.equipment?.net,markers:(profile.equipment?.markers??[]).filter(p=>[p.x,p.y,p.z].every(Number.isFinite)).map(bedPoint),gate:profile.equipment?.gate?.position??'closed',extensions:Object.entries(profile.equipment?.extensions??{}).filter(([,v])=>v.mounted).map(([k])=>k)}}
