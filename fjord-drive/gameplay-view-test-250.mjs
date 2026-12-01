import assert from 'node:assert/strict';import {driveFrameBudget,miniMapView} from './gameplay-view-250.mjs';
assert.equal(driveFrameBudget(.1,.2,false),.2);assert.equal(driveFrameBudget(.1,2,false),.25);
assert.equal(driveFrameBudget(.1,.2,true),.1);assert.equal(driveFrameBudget(1/60,1/60,false),1/60);
assert.equal(driveFrameBudget(NaN,NaN,false),0);
let steps=0,acc=0;for(let i=0;i<5;i++){acc+=driveFrameBudget(.1,.2,false);while(acc>=1/60){steps++;acc-=1/60}}assert(Math.abs(steps-60)<=1);
assert(miniMapView(280,0,true).cy>140);assert(miniMapView(280,0,true).scale>miniMapView(280,20,true).scale);
console.log('GAMEPLAY 250: bounded time recovery, protected precision, route lookahead, adaptive zoom PASS');
