import assert from 'node:assert/strict';
import {makeNetwork,nodes,destinations} from './town-plan-19.mjs';
import {makeLanes} from './junctions-10.mjs';
import {createTraffic} from './traffic-30.mjs';
import {raceRoutes} from './trailer-race-ow03.mjs';
// Headless test of the actual traffic integrator (render entities stubbed).
class Color{set(){}copy(){}}
class StandardMaterial{constructor(){this.diffuse=new Color();this.emissive=new Color()}update(){}}
class Entity{constructor(){this.enabled=true;this.children=[]}addChild(c){this.children.push(c)}addComponent(){this.render={}}setLocalPosition(){}setLocalScale(){}setLocalEulerAngles(){}setPosition(){}setEulerAngles(){}}
const pc={Entity,StandardMaterial},net=makeNetwork({engineering:true,junctionEngineering:true}),lanes=makeLanes(net,nodes);
for(const def of raceRoutes){
 const t=createTraffic(pc,new Entity(),net,lanes,net.height),origin=destinations.find(o=>o.label===def.origin),course=t.raceCourse(def,origin);assert(course,def.id);
 const oldRoutes=t.rivals.map(c=>c.route);
 let player=null;
 for(const offset of [0,3,6,9,-3,-6,-9]){
  const d=course.startD+offset,[x,z]=lanes.target(course.route,d),[nx,nz]=lanes.target(course.route,d+.5),yaw=Math.atan2(nx-x,nz-z);
  const p={x,z,yaw,tx:x-4.8*Math.sin(yaw),tz:z-4.8*Math.cos(yaw),tyaw:yaw,speed:0};
  if(t.startRace(course,p)){player=p;break}
 }
 assert(player,'No start grid: '+def.id);assert.equal(t.raceStatus(player).entries.length,4);assert.equal(t.raceCountdown(),3);assert(t.rivals.every(c=>c.route===course.route));
 // Isolate NPC sprint measurement from player obstruction after staging.
 const spectator={x:9999,z:9999,yaw:0,tx:9999,tz:9994,tyaw:0,speed:0};
 let elapsed=0;
 while(elapsed<180){t.step(.1,spectator,[],720);elapsed+=.1;const result=t.raceStatus(spectator);if(result.entries.filter(e=>e.id!=='player').every(e=>e.finished!==null))break}
 const result=t.raceStatus(spectator),times=result.entries.filter(e=>e.id!=='player').map(e=>({name:e.name,seconds:e.finished}));
 console.log('RIVAL SPRINT',def.id,JSON.stringify({metres:course.distance,times,diagnostics:t.raceDiagnostics()}));
 assert(times.every(e=>Number.isFinite(e.seconds)),'Unfinished rivals: '+def.id);
 t.stopRace();for(let k=0;k<10;k++)t.step(.1,spectator,[],720);
 assert.equal(t.raceStatus(spectator),null);assert(t.rivals.every((c,i)=>c.route===oldRoutes[i]),'Normal routes not restored');assert.equal(t.raceDiagnostics().closed,0,'Ambient traffic not restored');
}
console.log('OW03 real traffic sprint integration PASS');
