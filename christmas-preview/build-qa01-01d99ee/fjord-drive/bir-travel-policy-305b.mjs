// BIR WORLD game-only travel policy. Not advice for real-life load restraint.
// Internal transfers are intentionally distinct from the approved road profile.
import {isPublic,site} from './bir-20.mjs';
export const BIR_TRANSFER_LIMIT=15/3.6;
const poseOK=p=>p&&[p.x,p.z,p.tx,p.tz].every(Number.isFinite);
export function birTravelPolicy({pose,phase,roadReady,unloading,gateClosed,remaining,roadRechecked=false}){
 if(!poseOK(pose)||!roadReady||unloading||!gateClosed||!Number.isInteger(remaining)||remaining<0)return {allowed:false,mode:'hold',speedLimit:0};
 const internal=phase==='inside'&&isPublic(pose.x,pose.z)&&isPublic(pose.tx,pose.tz);
 if(internal)return {allowed:true,mode:'bir-transfer',speedLimit:BIR_TRANSFER_LIMIT};
 if(remaining===0||roadRechecked===true)return {allowed:true,mode:'road',speedLimit:null};
 return {allowed:false,mode:'departure-check',speedLimit:0};
}
