// Reuse the parking-clearance search. The city menu limits recovery to a
// drivable road patch for the whole rig, outside the depot and home gates.
import {releasePose,rigInRecoveryArea} from '../preview-ow3/mission-clear-mf2.mjs?v=home-release1';

export function journeyReleaseAllowed({city,stopped,coupled,restricted}){
 return city&&stopped&&coupled&&!restricted;
}

export function journeyReleasePose(world,rig,restrictedAt){
 const onStreet=(x,z)=>world.isRoad(x,z)&&!restrictedAt(x,z);
 return releasePose(world,rig,()=>false,pose=>rigInRecoveryArea(pose,onStreet),false,24);
}
