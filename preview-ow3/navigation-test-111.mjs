import assert from 'node:assert/strict';
import {buildRouteGraph,directions,approachDirections,offroadBearing,distanceText,timeText,poiKind} from './navigation-111.mjs';
import {makeNetwork,destinations,spawn} from './town-plan-19.mjs';
import {facilityTargets} from './city-sites-27.mjs';
const road=(points,type='road')=>({points,type});
const a=buildRouteGraph([road([[0,0],[0,40],[40,40]])],()=>10);
const r=a.route({x:0,z:10},{x:30,z:40});assert(r);assert.equal(r.distance,60);assert.equal(r.seconds,7.5);assert.deepEqual(r.points[0],{x:0,z:10});assert.deepEqual(r.points.at(-1),{x:30,z:40});assert.equal(directions(r,0).symbol,'↰');assert.equal(directions(r,Math.PI).symbol,'↶');
const right=a.route({x:30,z:40},{x:0,z:10});assert.equal(directions(right,-Math.PI/2).symbol,'↱');
const one=buildRouteGraph([road([[0,0],[0,20]],'bir')],()=>10);assert(one.route({x:0,z:2},{x:0,z:18}));assert.equal(one.route({x:0,z:18},{x:0,z:2}),null);
const ring=buildRouteGraph([road([[0,0],[10,0],[10,10],[0,10],[0,0]],'ring')],()=>10);assert.equal(ring.route({x:2,z:0},{x:8,z:0}).distance,34);
assert.equal(distanceText(1250),'1,3 km');assert.equal(timeText(61),'2 min');assert.equal(poiKind({label:'StropShop'}),'service');
const net=makeNetwork({engineering:true,junctionEngineering:true}),g=buildRouteGraph(net.paths,net.speedLimit);
for(const label of ['Sentrum','Hamna','BIR','Industriparken','Fjordbrua','Fossen']){const goal=destinations.find(d=>d.label===label),result=g.route(spawn,goal);assert(result,'Missing real-network route to '+label);assert(result.distance+1e-6>=Math.hypot(spawn.x-goal.x,spawn.z-goal.z));assert(result.seconds>0);console.log('NAV REAL ROUTE',label,Math.round(result.distance),Math.round(result.seconds))}
console.log('NAVIGATION TEST PASS');

const closeTurn=a.route({x:0,z:36},{x:30,z:40});assert.equal(directions(closeTurn,0).symbol,'↰');assert.equal(directions(closeTurn,0).distance,4);console.log('NAV near-turn regression PASS');

const pos={x:0,z:0};
assert.equal(offroadBearing(pos,{x:1,z:0},0),'↰');
assert.equal(offroadBearing(pos,{x:-1,z:0},0),'↱');
assert.equal(offroadBearing(pos,{x:0,z:1},0),'↑');
assert.equal(offroadBearing(pos,{x:0,z:-1},0),'↶');
console.log('NAV offroad direction uses the same handedness as road guidance PASS');

const camp=facilityTargets.find(t=>t.facilityId==='camp');
const bir=destinations.find(t=>t.label==='BIR');
const campRoute=g.route(bir,camp), roadEnd=campRoute?.points.at(-1);
assert(roadEnd,'BIR must connect to the Campingplassen road entrance');
assert(net.isRoad(roadEnd.x,roadEnd.z));
assert(Math.hypot(roadEnd.x-camp.x,roadEnd.z-camp.z)>6);
const atEntrance={...roadEnd,yaw:Math.PI/2};
assert.deepEqual(approachDirections(campRoute,atEntrance,camp),
 {symbol:'↱',text:'Ta av frå vegen mot målet',distance:0});
const before={x:roadEnd.x-20,z:roadEnd.z,yaw:Math.PI/2};
const beforeRoute=g.route(before,camp);
assert.deepEqual(approachDirections(beforeRoute,before,camp),directions(beforeRoute,before.yaw));
assert.deepEqual(approachDirections(beforeRoute,before,roadEnd),directions(beforeRoute,before.yaw));
console.log('NAV campsite gives a driveway cue only near the road end PASS');

// The first leg, not a chord across subsequent bends, decides whether to turn around.
const hairpin=buildRouteGraph([road([[0,0],[0,8],[-12,8],[-12,-28]])],()=>10);
const approaching=hairpin.route({x:0,z:6},{x:-12,z:-24});
assert(approaching);
assert.equal(directions(approaching,0).symbol,'↱','Approaching a tight bend in the correct direction must not ask for a U-turn');
assert.equal(directions(approaching,0).distance,2,'A tight bend must still appear at its proper distance');
assert.equal(directions(approaching,Math.PI).symbol,'↶','Driving the opposite way must still ask for a safe U-turn');
const repeated={points:[{x:0,z:6},{x:0,z:6},{x:0,z:8}],distance:2};
assert.equal(directions(repeated,0).symbol,'↑');
assert.equal(directions(repeated,Math.PI).symbol,'↶');
console.log('NAV heading follows the first usable leg, including a tight bend and a genuine wrong-way approach PASS');

// A sharp first bend must take priority over the chord across a close switchback.
const switchback=buildRouteGraph([road([[0,0],[0,40],[4,40],[4,42],[-35,42]])],()=>10);
const firstBend=switchback.route({x:0,z:36},{x:-30,z:42});
assert(firstBend);
assert.equal(directions(firstBend,0).symbol,'↰','First turn must be left, not the later switchback direction');
assert.equal(directions(firstBend,0).distance,4);
const gentle=buildRouteGraph([road([[0,0],[0,15],[4,29],[12,42],[25,52],[40,56]])],()=>10);
assert.equal(directions(gentle.route({x:0,z:5},{x:39,z:56}),0).symbol,'↰','Gradual bends still receive preview guidance');
console.log('NAV first-corner direction and gradual bend warning PASS');
