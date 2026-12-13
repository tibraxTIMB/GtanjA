import {campaign,unlocked,nextStory,awardStory,totalStars} from './campaign-35.mjs';
import {createJob,canStartJob,ready,finish,fresh} from './activities-31.mjs';
import {taskFor,newTask,answerTask} from './story-play-36.mjs';
import {loadMission} from './load-bridge-75.mjs';
import {makeGame,start,place,toggleGroup,toggleNet,secure,longitudinal,finish as approve,drivingProfile,missions} from './load-engine-22.mjs';
import {validateProfile} from './load-dynamics-17.mjs';
import {snapshot,restoreActive,writeSession,readSession} from './city-session-86.mjs';
import {createDelivery,availableCargo,nextDeliveryStation,quickDeliver,deliverySummary} from './bir-delivery-304.mjs';
import {buildRouteGraph} from './navigation-111.mjs';
import {sortPlan,sortPending,sortTarget,sortDeliver} from './gameplay-revival-gr1.mjs';
import {handbookUnlocked} from './tanja-spa-312.mjs';
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const fixtures={ombruk:{positions:[[-.5,.325,0],[0,.325,0],[.5,.325,0]],modes:[0,0,0]},garden:{positions:[[-.3,.55,0],[.3,1.25,0],[-.3,1.25,0],[.3,.55,0]],modes:[2,1,1,2]}};
function loadFixture(id){
 const q=fixtures[id],s=makeGame(id,'practice');check(q&&start(s),'Cannot start '+id);
 for(let i=0;i<s.items.length;i++)check(place(s,s.items[i].id,...q.positions[i]),'Placement '+id);
 // Match pilot-load-test-75: group rig is an optional attempt, not a requirement for the garden fixture.
 toggleGroup(s);check(toggleNet(s),'Net '+id);
 for(let i=0;i<s.items.length;i++){if(q.modes[i]&1)secure(s,s.items[i].id);if(q.modes[i]&2)longitudinal(s,s.items[i].id)}
 check(approve(s),'Load approval '+id);const profile=drivingProfile(s);check(validateProfile(profile),'Invalid profile '+id);return profile;
}
const pose=(q)=>({x:q.x,z:q.z,yaw:0,tx:q.x,tz:q.z-4.8,tyaw:0,speed:0,gear:-1,articulation:0});
export function auditCampaign({targets,paths,speedAt,origin}){
 const graph=buildRouteGraph(paths,speedAt),progress=fresh(),home={coupled:true,wire:true,plug:true,jack:true};
 let previous=origin,steps=0,routeCount=0,reloads=0,deliveryObjects=0,sortedObjects=0,storyTasks=0,routeMeters=0;
 const chapters=[],missingRoutes=[],data=new Map(),storage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null};
 const env={defs:campaign,create:d=>createJob(d,targets,{}),validate:validateProfile,missionFor:loadMission,expectedFor:id=>missions.find(m=>m.id===id)?.items};
 const route=(q,tag)=>{const r=previous&&graph.route(previous,q);if(!r||!Number.isFinite(r.distance)){missingRoutes.push({tag,from:previous?.label??'spawn',to:q.label});}else{routeCount++;routeMeters+=r.distance}previous=q};
 for(const [i,def] of campaign.entries()){
  check(unlocked(progress,i)&&nextStory(progress)?.id===def.id,'Unlock '+def.id);check(i===19||!unlocked(progress,i+1),'Premature unlock '+def.id);
  let j=createJob(def,targets,{}),profile=null,delivery=null;check(j,'Missing real target '+def.id);j.runId='campaign-audit-'+i;
  const first=j.steps[0].target;route(first,def.id+':origin');check(canStartJob(def,targets,pose(first)),'Origin '+def.id);
  const saveReload=(p)=>{const snap=snapshot({job:j,player:p,home,profile,delivery,progress,npcXP:0});check(snap.active,'No active snapshot '+def.id+':'+j.i);check(writeSession(storage,snap),'Save failed');const restored=restoreActive(readSession(storage),env);check(restored,'Resume failed '+def.id+':'+j.i);check(restored.job.i===j.i&&restored.job.runId===j.runId&&restored.job.cargo===j.cargo,'State mismatch '+def.id+':'+j.i);check(JSON.stringify(restored.profile)===JSON.stringify(profile),'Profile mismatch '+def.id);check(JSON.stringify(restored.delivery??null)===JSON.stringify(delivery),'Ledger mismatch '+def.id);check(JSON.stringify(restored.job.birSorted??[])===JSON.stringify(j.birSorted??[]),'Sorting mismatch '+def.id);j=restored.job;profile=restored.profile;delivery=restored.delivery??null;reloads++};
  let lastResult=null;
  while(j.i<j.steps.length){
   const n=j.i,step=j.steps[n],p=pose(step.target);if(step.kind==='reverse'){p.z=step.target.z+4.8;p.tz=step.target.z}route(step.target,def.id+':'+n);saveReload(p);j.reverse=3;j.spray=5;check(ready(j,p),'Invalid arrival fixture '+def.id+':'+n+' '+step.kind);
   // Task completion is verified through the real reducer, not by directly setting the done flag.
   const task=taskFor(j);if(task){check(!finish(j,p,progress).ok,'Task bypass '+def.id);const state=j.storyTasks[n]=newTask();for(const r of task.rounds)check(answerTask(state,task,r.correct),'Task answer '+def.id);storyTasks++}
   if(step.kind==='academy'){check(!finish(j,p,progress).ok,'Academy bypass');j.academyResult={passed:true,stage:4,exam:true}}
   const lm=loadMission(j);if(lm){profile=loadFixture(lm);j.loadApproved??={};j.loadApproved[n]=true}
   let at=p;
   if(step.kind==='unload'&&profile&&step.target.label==='BIR'){
    delivery=createDelivery(profile,j.runId);check(delivery,'Manifest '+def.id);
    while(!delivery.complete){
     const station=nextDeliveryStation(profile,delivery),obj=availableCargo(profile,delivery).find(o=>delivery.manifest.find(v=>v.id===o.id)?.station===station?.id);check(station&&obj,'No next BIR stop '+def.id);
     at={...pose(station),tx:station.x+3,tz:station.z};route(station,def.id+':'+obj.id);
     const r=quickDeliver(profile,delivery,obj.id,{station:station.id,phase:'inside',roadReady:true,player:at});check(r.ok,'BIR delivery '+def.id+': '+r.reason);delivery=r.state;deliveryObjects++;saveReload(at);
    }
    check(deliverySummary(delivery).remaining===0,'Remaining cargo '+def.id)
   }else if(sortPlan(j).length){
    check(!finish(j,p,progress).ok,'Sorting bypass '+def.id);
    while(sortPending(j).length){
     const station=sortTarget(j),pending=sortPending(j).length;
     check(station,'No sorting stop '+def.id);
     at={...pose(station),tx:station.x+3,tz:station.z};route(station,def.id+':sort:'+station.id);
     check(!sortDeliver(j,at,'outside'),'Sorting gate bypass '+def.id);
     check(sortDeliver(j,at,'inside'),'Sorting delivery '+def.id+':'+station.id);
     sortedObjects+=pending-sortPending(j).length;
     saveReload(at);
    }
   }
   lastResult=finish(j,at,progress,step.kind==='talk'?1:undefined,delivery?{profile,state:delivery}:null);check(lastResult.ok,'Finish failed '+def.id+':'+n+' '+step.kind);
   if(step.kind==='unload'){profile=null;delivery=null}
   steps++;if(lastResult.done)break;
  }
  check(lastResult?.done,'Chapter incomplete '+def.id);check(awardStory(progress,j)===3,'Stars '+def.id);check(progress.completed[def.id]===1,'Duplicate completion '+def.id);
  const saved=snapshot({player:pose(previous),home,progress,npcXP:0});check(saved.active===null&&saved.progress.stars[def.id]===3,'Final commit '+def.id);
  chapters.push({id:def.id,steps:def.steps.length,reward:lastResult.reward});
 }
 check(totalStars(progress)===60&&nextStory(progress)===null&&handbookUnlocked(progress),'Finale / handbook not unlocked');
 return {chapters,steps,routeCount,routeMeters:Math.round(routeMeters),reloads,deliveryObjects,sortedObjects,storyTasks,stars:totalStars(progress),handbook:handbookUnlocked(progress),missingRoutes,scope:'actual world target/graph audit; synthetic arrivals, academy certificate and approved load fixtures; no continuous driven journey'};
}
