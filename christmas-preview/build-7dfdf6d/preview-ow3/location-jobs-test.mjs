import assert from 'node:assert/strict';
import {jobs,incidents,canStartJob,jobOrigin,createJob} from './activities-31.mjs';
for(const j of jobs){const targets=j.steps.map(([label],i)=>({label,x:i*100,z:0}));assert(canStartJob(j,targets,{x:0,z:0,speed:0}));assert(!canStartJob(j,targets,{x:30,z:0,speed:0}));assert(!canStartJob(j,targets,{x:0,z:0,speed:2}));}assert(canStartJob(incidents[0],[],{x:999,z:999,speed:0}));console.log('Location job rules passed');

// The phone and parked/resumed offer lead to the same first stop as the actual job.
const garage={label:'Bilverkstaden',x:10,z:20},truck={label:'Brannbil – havari',x:240,z:70};
const firehouse={label:'Brannstasjonen',x:20,z:40},camp={label:'Campingplassen',x:60,z:120};
const places=[garage,firehouse,camp],traffic={incidentTarget:()=>truck};
for(const id of ['tow','fire']){
 const def=incidents.find(x=>x.id===id),job=createJob(def,places,traffic);
 const destination=id==='tow'?garage:truck;
 assert.equal(job.steps[0].target,destination);
 assert.equal(jobOrigin(def,places,null,truck),destination);
}
assert.equal(jobOrigin(incidents.find(x=>x.id==='fire'),places),null);
console.log('Dispatch offers use the first mission stop, not always the broken vehicle');
