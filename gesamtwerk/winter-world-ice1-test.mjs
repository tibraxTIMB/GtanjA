import assert from 'node:assert/strict';
import {makeNetwork,waterInfo} from './town-plan-19.mjs';
import {createWinter,iceMotion} from './winter-world-ice1.mjs';
import {buildRouteGraph} from './navigation-111.mjs';
const net=makeNetwork({engineering:true,junctionEngineering:true}),w=createWinter(net),graph=buildRouteGraph([...net.paths,...w.paths],()=>10);
for(const s of w.areas){assert.equal(w.surface(s.x,s.z),'ice');assert(w.reserved(s.x,s.z));assert(waterInfo(s.x,s.z)>0);assert.equal(w.grade(s.x,s.z,0),s.y);assert(graph.route({x:-100,z:0},{x:s.points.at(-1)[0],z:s.points.at(-1)[1]}));for(const p of s.points)assert(waterInfo(...p)>0)}
assert.equal(w.surface(-100,0),null);
let slip=0;for(let i=0;i<120;i++)slip=iceMotion({speed:12,curvature:.035,steer:.6,slip,handbrake:true,surface:'ice',dt:1/60}).slip;assert(Math.abs(slip)>2&&Math.abs(slip)<9);
console.log('ICE1 route, land, surface, grading and drift checks pass');
