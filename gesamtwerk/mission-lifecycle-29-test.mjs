import assert from 'node:assert/strict';
import {campaign,nextStory,awardStory,totalStars} from './campaign-35.mjs';
import {jobs,ready,fresh,finish,createJob} from './activities-31.mjs';
import {grandJobs} from './open-world-ow04-10.mjs';
import {destinations} from './town-plan-19.mjs';
import {facilityTargets} from './city-sites-27.mjs';
import {taskFor,newTask,answerTask} from './story-play-36.mjs';
import {sortPlan,sortPending,sortTarget,sortDeliver} from './gameplay-revival-gr1.mjs';
import {approach} from './mission-path-29.mjs';
const targets=[...destinations,...facilityTargets],progress=fresh();
let count=0,steps=0,tasks=0;
for(const d of [...campaign,...jobs,...grandJobs].filter(x=>!x.race&&!x.worldPlay&&x.id!=='elk-sign')){
 if(d.story)assert.equal(nextStory(progress),d);
 const j=createJob(d,targets,{});
 assert(j,d.id);
 for(const [i,s] of j.steps.entries()){
  assert.equal(j.i,i);
  let q=s.target;
  const t=taskFor(j);
  if(t){
   tasks++;
   const task=j.storyTasks[i]=newTask();for(const r of t.rounds)assert(answerTask(task,t,r.correct));
  }
  const yaw=q.parking?.yaw??0,f=s.kind==='reverse'?4.8:q.parking?2.4:0;
  let p={x:q.x+Math.sin(yaw)*f,z:q.z+Math.cos(yaw)*f,tx:q.x+Math.sin(yaw)*(f-4.8),tz:q.z+Math.cos(yaw)*(f-4.8),yaw,tyaw:yaw,speed:0,gear:-1,articulation:0};
  if(s.kind==='reverse')j.reverse=2;
  if(s.kind==='academy')j.academyResult={passed:true,exam:true,stage:4};
  if(s.kind==='wash')j.spray=5;
  if(sortPlan(j).length){
   while(sortPending(j).length){
    const st=sortTarget(j);
    p={x:st.x,z:st.z,tx:st.x+3,tz:st.z,speed:0};
    assert(sortDeliver(j,p,'inside'),d.id+' sort fail '+i)
   }
  }else{
   approach(j,p);assert(ready(j,p),d.id+' step '+i+' not ready');
  }
  const r=finish(j,p,progress,1);assert(r.ok,d.id+' step '+i+' finish failed');
  assert.equal(Boolean(r.done),i===j.steps.length-1);
  steps++
 }
 awardStory(progress,j);
 count++
}
console.log({count,tasks,steps,stars:totalStars(progress)});
assert.equal(totalStars(progress),60);assert.equal(count,58);assert.equal(steps,188);
