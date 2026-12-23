import {missionZone} from './mission-flow-mf1.mjs?v=gift-explore2';
import {birZone} from './mission-clear-mf2.mjs?v=home-release1';

// A selected job starts within 16 m. Once started, its own arrival rules take over.
export function arrivalField({station,point,radius,step,npc,origin}){
 if(station)return birZone(station);
 if(point)return {x:point.x,z:point.z,shape:'circle',radius};
 if(step)return missionZone(step,npc);
 if(origin&&Number.isFinite(origin.x)&&Number.isFinite(origin.z))return {x:origin.x,z:origin.z,shape:'circle',radius:16};
 return null
}
export function carriedLoad(job,errand,profile){
 if(profile)return null;
 if(job)return job.cargo||null;
 if(!errand||['trine','rolf','mayor'].includes(errand.id))return null;
 return errand.id==='tor'?'wood':'boxes'
}
