import assert from 'node:assert/strict';import {shoreCount,shoreBlocked,qualityDecision} from './shore-guard-rx3.mjs';
const wet=(x,z)=>z>0;const pose=z=>({x:0,z,yaw:0,tx:0,tz:z-4.8,tyaw:0});
assert.equal(shoreCount(wet,pose(-3)),0);assert(shoreBlocked(wet,pose(-3),pose(-2)));assert(!shoreBlocked(wet,pose(-2),pose(-3)));
const bridge=(x,z)=>z>0&&Math.abs(x)>2;assert(!shoreBlocked(bridge,pose(-3),pose(3)));
let s={};for(let i=0;i<10;i++)s=qualityDecision(s,20,1,1,i*3000,false);assert(s.next>=.85);let q={};for(let i=0;i<30;i++)q=qualityDecision(q,60,.9,1,i*3000,false);assert.equal(q.next,.9);
console.log('RX3 shore footprint, bridge corridor and quality hysteresis PASS');
