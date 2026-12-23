import {sortPending,sortTarget,sortDeliver} from './gameplay-revival-gr1.mjs';
import assert from 'node:assert/strict';import {Lightning} from './drive-21.mjs';import {homeStart,onHome,freshHome,roadReady,hitchAction,freshGarage,buy,campingReady} from './living-34.mjs';let h=freshHome(),p=new Lightning();p.reset(homeStart.x,homeStart.z,0);for(const k of ['coupled','wire','plug','ready'])assert.equal(hitchAction(h,p),k);assert(roadReady(h));assert.equal(hitchAction(h,p),'parked');assert(!roadReady(h));let tx=p.tx,tz=p.tz;for(let i=0;i<360;i++)p.step(1/60,{gear:1,gas:1,steer:0,coupled:false,allowPosition:(x,z,tx,tz)=>onHome(x,z)&&onHome(tx,tz)},{isRoad:()=>true});assert.equal(p.tx,tx);assert.equal(p.tz,tz);assert(onHome(p.x,p.z));let g=freshGarage(),xp=350;for(const id of ['mattress','poles','canvas']){const r=buy(g,id,xp,'pimp');assert(r.ok);xp=r.xp}assert(campingReady(g));assert.equal(xp,0);console.log('Living rules OK');
import {makeNetwork} from './town-plan-19.mjs';import {walkingPaths,pathRoute,residentDefs} from './living-34.mjs';const paths=walkingPaths(makeNetwork().paths);for(const [name,h,w,l] of residentDefs)for(const [a,b] of [[h,w],[w,l],[l,h]])assert.notEqual(pathRoute(paths,a,b),null,name+' '+a+' '+b);console.log('Resident routes OK');
import {population,backgroundPopulation,characterRoster} from './living-34.mjs';assert.equal(population,200);assert.equal(characterRoster.length,19);assert.equal(backgroundPopulation,181);assert.equal(new Set(characterRoster.map(n=>n.id)).size,19);assert.equal(characterRoster.filter(n=>n.driver).length,3);
import {campaign,unlocked,awardStory,totalStars,nextStory} from './campaign-35.mjs';const storyProgress={};for(const [i,d] of campaign.entries()){assert(unlocked(storyProgress,i));if(i+1<campaign.length)assert(!unlocked(storyProgress,i+1));assert.equal(awardStory(storyProgress,{def:d,hits:0}),3)}assert.equal(totalStars(storyProgress),60);assert.equal(nextStory(storyProgress),null);assert.equal(campaign[18].npc,'elk');assert.equal(campaign[19].npc,'rolf');
import {nodes} from './town-plan-19.mjs';import {makeLanes} from './junctions-10.mjs';import {makeRivalRoute} from './rival-routes-25.mjs';import {rivals} from './traffic-models-30.mjs';import {addVisits,visits} from './rival-visits-35.mjs';const lanes=makeLanes(makeNetwork(),nodes);for(const r of rivals){const route=addVisits(makeRivalRoute(lanes,[...r.goals,'works','west']));for(const s of visits)assert(route.marks.some(m=>m.parked&&m.name===s.name),r.name+' missing '+s.name)}

import {scenes,newTask,answerTask,taskPassed,taskFor} from './story-play-36.mjs';import {createJob,finish as finishActivity,fresh as freshActivity} from './activities-31.mjs';const storyQA=freshActivity();for(const d of campaign){const scene=scenes[d.npc];assert(scene&&scene.step<d.steps.length);const job=createJob(d,d.steps.map(([label],i)=>({label,x:i*100,z:0})),{});for(let i=0;i<job.steps.length;i++){const s=job.steps[i],p={x:s.target.x,z:s.target.z,tx:s.target.x,tz:s.target.z,speed:0,gear:-1,articulation:0};job.reverse=3;job.spray=5;if(s.kind==='academy'){assert(!finishActivity(job,p,storyQA).ok);job.academyResult={passed:true,stage:4,exam:false};assert(!finishActivity(job,p,storyQA).ok);job.academyResult={passed:true,stage:4,exam:true}}const task=taskFor(job);if(task){assert(!finishActivity(job,p,storyQA).ok);const t=job.storyTasks[i]=newTask();assert(!answerTask(t,task,(task.rounds[0].correct+1)%3));for(const r of task.rounds)assert(answerTask(t,task,r.correct));assert(t.done)}
// The BIR manifest must be empty before the delivery can be approved.
if(sortPending(job).length)assert(!finishActivity(job,p,storyQA).ok);
while(sortPending(job).length){
 const q=sortTarget(job);
 Object.assign(p,{x:q.x,z:q.z,tx:q.x+3,tz:q.z});
 assert(sortDeliver(job,p,'inside'));
}
const result=finishActivity(job,p,storyQA);assert(result.ok);if(result.done)assert.equal(awardStory(storyQA,job),2)}}assert.equal(totalStars(storyQA),40);

await import('./academy-test-37.mjs');

await import('./traffic-test-41.mjs');

await import('./traffic-test-42.mjs');

await import('./traffic-stress-42.mjs');

await import('./traffic-parking-test-44.mjs');

await import('./traffic-corridor-test-45.mjs');

await import('./traffic-detour-test-46.mjs');

await import('./traffic-crossing-test-46.mjs');

await import('./culture-test-47.mjs');

await import('./culture-visibility-test-50.mjs');

await import('./culture-style-test-51.mjs');

await import('./culture-life-test-64.mjs');

await import('./road-review-test-65.mjs');

await import('./road-geometry-test-66.mjs');

await import('./road-traffic-test-71.mjs');

await import('./hitch-guide-test-72.mjs');

await import('./load-bridge-test-75.mjs');

await import('./academy-coach-test-76.mjs');

await import('./pilot-load-test-75.mjs');

await import('./academy-optics-test-77.mjs');

await import('./academy-reference-test-81.mjs');

await import('./academy-rig-test-82.mjs');

await import('./auto-gear-test-84.mjs');

await import('./cargo-transfer-test-85.mjs');

await import('./auto-gear-motor-test-84.mjs');

await import('./cargo-bed-test-85.mjs');

await import('./city-session-test-86.mjs');

await import('./tow-load-test-88.mjs');

await import('./navigation-test-111.mjs');

await import('./btau-speed-test-205.mjs');

await import('./academy-diploma-test-221.mjs');

await import('./academy-experience-test-228.mjs');

await import('./road-feel-test-231.mjs');

await import('./folk-life-test-245.mjs');

await import('./quick-coupling-test-246.mjs');
