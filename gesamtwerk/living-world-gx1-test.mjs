import assert from 'node:assert/strict';
import {freedom,scenicDrag,scenicPose,canLook} from './living-world-gx1.mjs';
assert.equal(freedom(0,'asphalt'),1);assert.equal(freedom(.8,'asphalt'),0);assert.equal(freedom(0,'grass'),0);assert.equal(freedom(0,'asphalt',true),0);assert.ok(freedom(.5,'asphalt')>0&&freedom(.5,'asphalt')<1);
const cfg={city:true,challenge:false,hitch:false,paused:false,reverse:false,speed:0,mode:1};assert.equal(canLook(cfg),true);
for(const k of ['challenge','hitch','paused','reverse'])assert.equal(canLook({...cfg,[k]:true}),false);
assert.equal(canLook({...cfg,speed:1}),false);assert.equal(canLook({...cfg,mode:6}),false);
const state=scenicDrag({yaw:0,pitch:0},200,99999);assert.equal(state.pitch,.65);const p=scenicPose({x:5,z:3,yaw:1},state,()=>4);assert.ok(Object.values(p).every(Number.isFinite));assert.ok(p.y>=6);
console.log('GX1 freedom and scenic camera OK');
