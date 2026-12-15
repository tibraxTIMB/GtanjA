import assert from 'node:assert/strict';
import {makeNetwork,destinations,spawn} from './town-plan-11.mjs';
import {makeRouter,nextInstruction} from './navigator-map.mjs';
const net=makeNetwork(),router=makeRouter(net.paths);
let count=0,edges=0;
for(const a of destinations)for(const b of destinations){const q=router.route([a.x,a.z],[b.x,b.z]);assert(q&&Number.isFinite(q.seconds));assert(q.metres>=0);assert(q.line.every(p=>net.isRoad(...p)&&!net.wet(...p)));for(let i=1;i<q.ids.length;i++){assert(router.edges[q.ids[i-1]].some(e=>e.to===q.ids[i]));edges++}count++}
const q=router.route([spawn.x,spawn.z],[-455,-45]);assert(q.metres>300);assert(q.seconds>0);
assert.equal(nextInstruction({line:[[0,0],[0,10],[10,10]]},0).text,'Sving venstre');
assert.equal(nextInstruction({line:[[0,0],[0,10],[-10,10]]},0).text,'Sving høgre');
assert.equal(nextInstruction({line:[[0,0],[0,10]]},Math.PI).text,'Snu når det er trygt');
console.log({destinations:destinations.length,routePairs:count,validatedDirectedEdges:edges,vertices:router.points.length});
