// BIR WORLD K01 foundation. Pure state; no control, cargo, reward or position mutation.
import {site,isPublic} from './bir-20.mjs';
export const newGateState=()=>({phase:'outside',previous:null,entryPending:false,exitPending:false,entries:0,exits:0});
const inside=q=>isPublic(q.x,q.z);
function crosses(a,b,inward){
 if(!a||!b)return false;const dz=b.z-a.z;if(inward?!(a.z>=site.gateZ&&b.z<site.gateZ):!(a.z<site.gateZ&&b.z>=site.gateZ))return false;
 if(!dz)return false;const x=a.x+(b.x-a.x)*(site.gateZ-a.z)/dz;
 return Math.abs(x-site.gateX)<site.gateWidth/2;
}
export function gateStep(state,car,trailer,coupled=true){
 const points=[car,coupled?trailer:car];if(points.some(p=>!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)))return state;
 const prev=state.previous;const previous=points.map(p=>({x:p.x,z:p.z}));
 if(!prev)return {...state,previous,phase:points.every(inside)?'inside':'outside'};
 // Reject resets/teleports; restore location without recording an entrance or exit.
 if(points.some((p,i)=>Math.hypot(p.x-prev[i].x,p.z-prev[i].z)>18))return {...state,previous,phase:points.every(inside)?'inside':'outside',entryPending:false,exitPending:false};
 let entryPending=state.entryPending||points.some((p,i)=>crosses(prev[i],p,true)),exitPending=state.exitPending||points.some((p,i)=>crosses(prev[i],p,false));
 const allInside=points.every(inside),allOutside=points.every(p=>p.z>=site.gateZ),near=points.some(p=>Math.hypot(p.x-site.gateX,p.z-site.gateZ)<20);
 let phase=state.phase,entries=state.entries,exits=state.exits;
 if(entryPending&&allInside&&phase!=='inside'){phase='inside';entries++;entryPending=false;exitPending=false}
 else if(exitPending&&allOutside&&['inside','exit'].includes(phase)){phase='outside';exits++;entryPending=false;exitPending=false}
 else if(exitPending&&phase==='inside')phase='exit';
 else if(phase==='outside'||phase==='approach'){phase=near?'approach':'outside';if(!near){entryPending=false;exitPending=false}}
 if(phase==='exit'&&allInside){phase='inside';exitPending=false;entryPending=false}
 return {phase,previous,entryPending,exitPending,entries,exits};
}
