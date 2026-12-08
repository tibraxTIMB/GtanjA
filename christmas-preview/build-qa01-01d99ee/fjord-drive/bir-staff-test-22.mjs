import assert from 'node:assert/strict';import {staff,nearestStaff,staffMessage} from './bir-staff-22.mjs';
assert.equal(staff.length,6);assert.equal(new Set(staff.map(n=>n.id)).size,6);
for(const n of staff){assert(n.lines.length>=2);for(const [x,z] of n.route){assert(x>-506&&x<-364&&z>-151&&z<-39)}}
assert.equal(nearestStaff([{x:0,z:0},{x:9,z:9}],{x:1,z:1}).x,0);
assert.equal(nearestStaff([{x:0,z:0}],{x:30,z:30}),null);
const n={lines:['A','B'],dialog:0};assert.equal(staffMessage(n,null),'A');assert.equal(staffMessage(n,null),'B');assert.equal(staffMessage(n,{label:'Stein'}),'Neste mottak: Stein. Følg pilene rundt hallen.');console.log('BIR staff data and dialogue tests passed');
