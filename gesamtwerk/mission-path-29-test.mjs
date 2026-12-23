import assert from 'node:assert/strict';
import {withSelection,selectedGoal,boardOrder,approach} from './mission-path-29.mjs';
import {campaign,nextStory,unlocked} from './campaign-35.mjs';
import {jobs,ready,fresh,jobOrigin,createJob} from './activities-31.mjs';
import {grandJobs} from './open-world-ow04-10.mjs';
import {offers,category} from './tanja-phone-ow02.mjs';
import {destinations} from './town-plan-19.mjs';
import {facilityTargets} from './city-sites-27.mjs';

const side=[...jobs,...grandJobs],progress=fresh(),targets=[...destinations,...facilityTargets];
progress.stars={};
const available=id=>withSelection(offers({next:nextStory(progress),jobs:side,progress}),id,campaign,side,i=>unlocked(progress,i));
for(const d of campaign){
 assert.equal(nextStory(progress),d);
 assert(available(d.id).includes(d));
 const locked=campaign[d.level];
 if(locked)assert(!available(locked.id).includes(locked));
 progress.stars[d.id]=2;
 progress.completed[d.id]=1;
 assert.equal(available(d.id)[0],d);
}
assert.equal(nextStory(progress),null);
for(const d of side.filter(d=>!d.race&&!d.worldPlay&&d.id!=='elk-sign')){
 progress.completed[d.id]=1;
 assert.equal(available(d.id)[0],d);
 const origin=jobOrigin(d,targets);
 assert(origin,d.id);
 assert.equal(selectedGoal(d,origin,category).acceptedRouteId,d.id);
}
for(const id of ['episode:storm','elk-sign','fire','unknown'])assert(!available(id).some(d=>d.id===id));
const defs=[{id:'a',x:27},{id:'b',x:22},{id:'c',x:18}];
const ordered=id=>boardOrder(defs,{completed:{c:1}},{x:0,z:0},d=>({...d,z:0}),()=>false,id).map(d=>d.id);
assert.deepEqual(ordered(null),['b','a','c']);assert.deepEqual(ordered('a'),['a','b','c']);
const j={steps:[{kind:'reverse',target:{x:0,z:0}}],def:{story:true},i:0,reverse:0,follow:4,spray:2};
const p={x:4,z:0,tx:0,tz:0,speed:0,gear:1,articulation:0};
assert.match(approach(j,p).hint,/revers/);
p.gear=-1;assert.match(approach(j,p).hint,/2 m/);
j.reverse=2;p.articulation=.3;assert.match(approach(j,p).hint,/Rett opp/);
p.articulation=0;assert(ready(j,p));
for(const kind of ['fire','wash','chase','academy','boxes','unload']){
 j.steps[0].kind=kind;
 if(kind==='chase'){assert.match(approach(j,p).hint,/4\/18/);continue}
 for(const speed of [0,.055,.12,.45,.75])for(const tx of [3,10,12]){
  const pos={...p,speed,tx},a=approach(j,pos);
  j.spray=5;
  assert.equal(ready(j,pos),a.inside&&a.stopped,kind);
 }
}
const bike=createJob(side.find(d=>d.id==='bike'),targets,{});
bike.i=1;
const q=bike.steps[1].target;
assert.equal(approach(bike,{...p,x:q.x+12,z:q.z,tx:q.x+8,tz:q.z}).inside,false);
console.log('Mission routes PASS:',campaign.length,'chapters,',side.length,'side jobs and activities, replay/expiry, order, rig position, step guidance');
import {missionPitch} from './mission-path-29.mjs';
for(const d of side.filter(d=>!d.race&&!d.worldPlay))assert(missionPitch(d)?.trim(),d.id);
