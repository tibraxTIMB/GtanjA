import assert from 'node:assert/strict';
import {quickCoupling,homeStart,freshHome,roadReady} from './living-34.mjs';
import {hitchStatus} from './hitch-guide-72.mjs';
const p={x:homeStart.x,z:homeStart.z+1.8,yaw:0,tx:homeStart.x,tz:homeStart.z-4.8,tyaw:0,speed:0},h=freshHome();
const q=quickCoupling(p,h);assert(q&&roadReady(q.home)&&hitchStatus(q.pose).ready);assert.equal(q.pose.tx,p.tx);assert.equal(q.pose.tz,p.tz);assert.equal(h.coupled,false);assert.equal(quickCoupling({...p,speed:1},h),null);assert.equal(quickCoupling(p,h,true),null);assert.equal(quickCoupling({...p,x:500},h),null);assert.equal(quickCoupling(p,q.home),null);console.log('FLOW246 QUICK COUPLING PASS');
