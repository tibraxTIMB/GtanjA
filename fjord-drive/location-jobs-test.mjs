import assert from 'node:assert/strict';
import {jobs,incidents,canStartJob} from './activities-31.mjs';
for(const j of jobs){const targets=j.steps.map(([label],i)=>({label,x:i*100,z:0}));assert(canStartJob(j,targets,{x:0,z:0,speed:0}));assert(!canStartJob(j,targets,{x:30,z:0,speed:0}));assert(!canStartJob(j,targets,{x:0,z:0,speed:2}));}assert(canStartJob(incidents[0],[],{x:999,z:999,speed:0}));console.log('Location job rules passed');
