import assert from 'node:assert/strict';import {arrivalStatus,focusMode,gradeOK,meaningfulRelease} from './quality-flow-q1.mjs';assert.equal(focusMode({active:true,city:true,bir:true,station:true}),'bir');assert.equal(focusMode({active:true,city:true,fee:true}),'fee');assert.equal(arrivalStatus({inside:true,ready:false,stopped:false}).text,'Stopp i feltet');assert.equal(arrivalStatus({ready:true}).symbol,'✓');const p={x:0,z:0,yaw:0,tx:0,tz:-4.8,tyaw:0};assert(!meaningfulRelease(p,p));assert(!gradeOK((x,z)=>2*z,p));console.log('Q1 quality flow PASS');
const stoppedAtBriefing={active:true,city:true,fee:true,cityAction:true};
assert.equal(focusMode(stoppedAtBriefing),'city','An optional gate chat cannot hide the ready campaign action');
assert.equal(focusMode({...stoppedAtBriefing,cityAction:false}),'fee','The gate chat remains available without a ready action');
assert.equal(focusMode({...stoppedAtBriefing,bir:true,station:true,fee:false}),'bir','An active sorting station still owns the delivery UI');
assert.equal(focusMode({...stoppedAtBriefing,bir:true,station:true}),'fee','Preserve the existing fee and sorting priority');
assert.equal(focusMode({...stoppedAtBriefing,active:false}),'none');
console.log('Q1 BIR focus regression PASS');
