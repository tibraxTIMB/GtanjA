import assert from 'node:assert/strict';import {freeDriveBudget,driveFrameBudget} from '../gesamtwerk/gameplay-view-250.mjs';assert.equal(freeDriveBudget(1/60,1/60),1/60*1.55);assert.equal(freeDriveBudget(.1,1),.5);assert.equal(freeDriveBudget(.1,Infinity),.15500000000000003);assert.equal(driveFrameBudget(.1,1,true),.1);assert.equal(driveFrameBudget(.1,1,false),.25);console.log('Bounded free drive time recovery; precision budget unchanged');
import {odometerStep} from '../gesamtwerk/drive-instruments-318.mjs';
const start={total:100,trip:20};
assert.deepEqual(odometerStep(start,0,1.02,true,1/30),{total:101.02,trip:21.02});
assert.deepEqual(odometerStep(start,0,1.02,true,1/60),start);
assert.deepEqual(odometerStep(start,0,2,true,1/30),start);
assert.deepEqual(odometerStep(start,0,.5,false,1/30),start);
console.log('Odometer accepts high-speed 30 Hz movement but rejects jumps and non-city movement');
