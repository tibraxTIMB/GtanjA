import assert from 'node:assert/strict';
import {stations,site,isPublic,atStation} from './bir-19.mjs';
import {makeNetwork,ground,nodes} from './town-plan-19.mjs';
const net=makeNetwork(),loop=net.paths.filter(p=>p.type==='bir');
assert.equal(stations.length,11);assert.equal(new Set(stations.map(s=>s.id)).size,11);
assert.equal(loop.length,5);assert.equal(loop[0].a,'birGate');assert.equal(loop.at(-1).b,'birGate');
for(let i=1;i<loop.length;i++)assert.equal(loop[i-1].b,loop[i].a);
assert(stations.slice(0,5).every(s=>s.z<-116));
assert(stations.slice(5).every(s=>s.z>-73));
for(let i=1;i<5;i++)assert(stations[i].x<stations[i-1].x);
for(let i=6;i<11;i++)assert(stations[i].x>stations[i-1].x);
for(const s of stations){assert(isPublic(s.x,s.z));assert(atStation({x:s.x,z:s.z,tx:s.x,tz:s.z,speed:0},s));assert(!atStation({x:s.x,z:s.z,tx:s.x,tz:s.z,speed:2},s))}
assert(!isPublic(-450,-42));assert.equal(site.gateWidth,12);
for(const p of loop)for(let i=1;i<p.points.length;i++){const grade=Math.abs(p.elevations[i]-p.elevations[i-1])/(p.chain[i]-p.chain[i-1]);assert(grade<=.095001)}
assert(Math.abs(ground(-450,-100)-ground(-450,-110))<.2);
assert.equal(nodes.birJ[0],nodes.birGate[0]);
console.log('BIR layout, order, station guards and grade checks passed');
