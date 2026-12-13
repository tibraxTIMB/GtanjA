import assert from 'node:assert/strict';import {driveFrameBudget,miniMapView,shouldRefreshMap} from './gameplay-view-250.mjs';
assert.equal(driveFrameBudget(.1,.2,false),.2);assert.equal(driveFrameBudget(.1,2,false),.25);
assert.equal(driveFrameBudget(.1,.2,true),.1);assert.equal(driveFrameBudget(1/60,1/60,false),1/60);
assert.equal(driveFrameBudget(NaN,NaN,false),0);
let steps=0,acc=0;for(let i=0;i<5;i++){acc+=driveFrameBudget(.1,.2,false);while(acc>=1/60){steps++;acc-=1/60}}assert(Math.abs(steps-60)<=1);
assert(miniMapView(280,0,true).cy>140);assert(miniMapView(280,0,true).scale>miniMapView(280,20,true).scale);
console.log('GAMEPLAY 250: bounded time recovery, protected precision, route lookahead, adaptive zoom PASS');

const still={x:0,z:0,yaw:0,goal:null,speed:0};assert(!shouldRefreshMap(still,{...still},.2));assert(shouldRefreshMap(still,{...still},.6));assert(shouldRefreshMap(still,{...still,x:1},.12));assert(shouldRefreshMap(still,{...still,yaw:.03},.12));assert(shouldRefreshMap(still,{...still,goal:{}},.12));console.log('GAMEPLAY 251: redraw budget and goal-change responsiveness PASS');
