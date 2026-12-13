import {site,isPublic} from './bir-20.mjs';
export const newGateState=()=>({phase:'outside',previous:null,entryPending:false,exitPending:false,entryCrossed:[false,false],exitCrossed:[false,false],entries:0,exits:0});
const inside=q=>isPublic(q.x,q.z);
// Resume a straddling rig without losing which axle has crossed the gate.
export function restoreGateState(saved,car,trailer,coupled=true){const points=[car,coupled?trailer:car],s=newGateState();if(points.some(q=>!q||![q.x,q.z].every(Number.isFinite)))return s;s.previous=points.map(q=>({x:q.x,z:q.z}));const flags=points.map(inside),outside=points.map(q=>q.z>=site.gateZ);if(flags.every(Boolean)){s.phase='inside';return s}if(outside.every(Boolean))return s;const near=points.every(q=>Math.abs(q.x-site.gateX)<site.gateWidth&&Math.abs(q.z-site.gateZ)<18);if(!near||!flags.some(Boolean)||!outside.some(Boolean))return s;const exiting=saved==='exit'||saved==='inside'||(!saved&&car.z>trailer.z);s.phase=exiting?'exit':'approach';s.entryCrossed=exiting?[false,false]:flags;s.exitCrossed=exiting?outside:[false,false];s.entryPending=s.entryCrossed.some(Boolean);s.exitPending=s.exitCrossed.some(Boolean);return s}
function crosses(a,b,inward){
 if(!a||!b)return false;const dz=b.z-a.z;if(inward?!(a.z>=site.gateZ&&b.z<site.gateZ):!(a.z<site.gateZ&&b.z>=site.gateZ))return false;
 const x=a.x+(b.x-a.x)*(site.gateZ-a.z)/dz;return Math.abs(x-site.gateX)<site.gateWidth/2;
}
export function gateStep(state,car,trailer,coupled=true){
 const points=[car,coupled?trailer:car];if(points.some(p=>!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)))return state;
 const prev=state.previous,previous=points.map(p=>({x:p.x,z:p.z})),allInside=points.every(inside),allOutside=points.every(p=>p.z>=site.gateZ);
 if(!prev||points.some((p,i)=>Math.hypot(p.x-prev[i].x,p.z-prev[i].z)>18))return {...newGateState(),entries:state.entries,exits:state.exits,previous,phase:allInside?'inside':'outside'};
 let entryCrossed=(state.entryCrossed??[false,false]).slice(),exitCrossed=(state.exitCrossed??[false,false]).slice();
 for(let i=0;i<2;i++){if(crosses(prev[i],points[i],true)){entryCrossed[i]=true;exitCrossed[i]=false}if(crosses(prev[i],points[i],false)){exitCrossed[i]=true;entryCrossed[i]=false}}
 const near=points.some(p=>Math.hypot(p.x-site.gateX,p.z-site.gateZ)<20);
 let phase=state.phase,entries=state.entries,exits=state.exits;
 if(entryCrossed.every(Boolean)&&allInside&&!['inside','exit'].includes(phase)){phase='inside';entries++;entryCrossed=[false,false];exitCrossed=[false,false]}
 else if(exitCrossed.every(Boolean)&&allOutside&&['inside','exit'].includes(phase)){phase='outside';exits++;entryCrossed=[false,false];exitCrossed=[false,false]}
 else if(exitCrossed.some(Boolean)&&phase==='inside')phase='exit';
 else if(phase==='outside'||phase==='approach'){phase=near?'approach':'outside';if(allOutside&&!near){entryCrossed=[false,false];exitCrossed=[false,false]}}
 if(phase==='exit'&&allInside){phase='inside';exitCrossed=[false,false];entryCrossed=[false,false]}
 return {phase,previous,entryCrossed,exitCrossed,entryPending:entryCrossed.some(Boolean),exitPending:exitCrossed.some(Boolean),entries,exits};
}
