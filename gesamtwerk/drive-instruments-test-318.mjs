import assert from 'node:assert/strict';import {odometerStep,meterText} from './drive-instruments-318.mjs';
let s={total:1200,trip:0};for(let i=0;i<6000;i++)s=odometerStep(s,i*.25,(i+1)*.25,true);
assert.deepEqual(meterText(s),{odo:'2.7',trip:'1.50'});const prev=s;for(const [a,b,city] of [[20,0,true],[0,300,true],[0,.5,false],[1,1,true],[NaN,1,true]])s=odometerStep(s,a,b,city);assert.deepEqual(s,prev);assert.deepEqual(meterText({total:NaN,trip:-2}),{odo:'0.0',trip:'0.00'});console.log('DRIVE318 real distance, exclusion of teleport/reset/academy and formatting PASS');
