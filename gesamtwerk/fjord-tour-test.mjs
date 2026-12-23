import assert from 'node:assert/strict';
import {placesNear,rejoinRoad,townThrottle,firstControls} from './fjord-tour.mjs';
import {offroadBearing} from './navigation-111.mjs';
const p={x:0,z:0,yaw:0},targets=[{label:'Øystese kai',x:40,z:0},{label:'BIR',x:15,z:0},{label:'Bjarte · Verkstad',x:5,z:1}];
assert.equal(placesNear(targets,p,'')[0].t,targets[2]);
assert.equal(placesNear(targets,p,'kai oyst')[0].t,targets[0]);
assert.equal(placesNear(targets,p,'BIR')[0].d,15);
assert.equal(placesNear(targets,p,'ingen').length,0);
assert.equal(rejoinRoad({points:[{x:-13,z:0}]},p,targets[0],offroadBearing).symbol,'↱');
assert.equal(rejoinRoad({points:[{x:-1,z:0}]},p,targets[0],offroadBearing),null);
assert.equal(rejoinRoad(null,p,targets[0],offroadBearing),null);
for(const hz of [30,60]){
 let v=0;for(let i=0;i<hz;i++){v=townThrottle(v,1,1/hz,0,0,false);if(!i)assert(v<.15)}
 assert.equal(v,1);assert.equal(townThrottle(v,0,1/hz,3,1,true),0);
 assert.equal(townThrottle(v,.2,1/hz,3,1,true),.2);
 assert(townThrottle(1,1,1/hz,3,1,true)<townThrottle(1,1,1/hz,3,0,true))
}
assert.match(firstControls(true,true,true),/R2/);
assert.match(firstControls(false,false,true),/W/);
assert.match(firstControls(false,true,true,false,true),/spaken/);
console.log('Fjordbyen guidance, search and arcade control tests passed')
import {makeNetwork,destinations,spawn} from './town-plan-19.mjs';
import {facilityTargets} from './city-sites-27.mjs';
import {buildRouteGraph} from './navigation-111.mjs';
const network=makeNetwork({engineering:true,junctionEngineering:true});
const graph=buildRouteGraph(network.paths,network.speedLimit);
for(const t of [...destinations,...facilityTargets]){
 assert(graph.route(spawn,t),'Missing outbound route '+t.label);
 assert(graph.route(t,spawn),'Missing return route '+t.label)
}
