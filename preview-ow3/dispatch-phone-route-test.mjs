import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {incidents,jobs,createJob,finish,current,fresh,jobOrigin,canStartJob} from './activities-31.mjs';
import {facilityTargets} from './city-sites-27.mjs';
import {category,chooseOffer} from './tanja-phone-ow02.mjs';

// Exercise the actual phone and HUD functions without loading the renderer.
const src=readFileSync(new URL('./main-33.mjs',import.meta.url),'utf8');
const section=(start,end)=>{
 const a=src.indexOf(start),b=src.indexOf(end,a+start.length);
 assert(a>=0&&b>a,'production entry functions not found');
 return src.slice(a,b);
};
const mechanics=section('function phoneRoute(d){','const phoneApps=');
const hud=section('function activeNavigationGoal(){','function goalName(');
const targets=facilityTargets;
const shop=targets.find(t=>t.label==='Bilverkstaden');
const breakdown={x:shop.x+232,z:shop.z,label:'Brannbil – havari'};
const traffic={incidentTarget:()=>breakdown};
const hardanger={traffic,life:{current:()=>null}};
const tow=incidents.find(j=>j.id==='tow');
const fire=incidents.find(j=>j.id==='fire');
const staticJob=jobs.find(j=>j.steps[0][0]==='Bilverkstaden');
assert(shop&&tow&&fire&&staticJob);
const starts=[];
let shownBoard=false,availableEntry=false,currentOffer=tow,liveJob=null;
const p={x:breakdown.x,z:breakdown.z,speed:0};
const boardButton={click(){shownBoard=true}};
const els={activityOpen:boardButton,activityList:{querySelectorAll(){
 return availableEntry?[{dataset:{missionId:currentOffer.id},disabled:false,click(){liveJob=createJob(currentOffer,targets,traffic);starts.push(current(liveJob).target);}}]:[];
}},freeRoam:{checked:true}};
const env={hardanger,targets,p,jobOrigin,canStartJob,chooseOffer,category,current,
 notice:()=>{},storePhone:()=>{},closePhone:()=>{},closeBoard:()=>{shownBoard=false},openNavigation:()=>{},
 $:k=>els[k],playState:()=>null,playTarget:()=>null,birTarget:()=>null,sortPlan:()=>[],birPortalWaypoint:x=>x};
const api=Function(...Object.keys(env),`
 let cityJob=null,npcJob=null,birRun=null,missionTab='',phoneState={read:[],accepted:null,declined:[]},
 world=hardanger,birWorld=false,birDelivery=null,birExitReport=null,mapGoal=null;
 function chooseNavigation(q){mapGoal=q;}
 ${mechanics}
 ${hud}
 return {phoneRoute,navigationGoal,selected:()=>phoneState.accepted,setJob:j=>{cityJob=j;}};
`)(...Object.values(env));

api.phoneRoute(tow); // Phone route when no matching activity-button can open.
assert.equal(api.selected(),tow.id);assert.equal(api.navigationGoal().label,shop.label);
assert.equal(api.navigationGoal().x,shop.x);assert(shownBoard===false);

availableEntry=true;api.phoneRoute(tow); // Phone's one-tap dispatch to board.
assert.deepEqual(starts,[shop]);assert.equal(current(liveJob).kind,'boxes');
api.setJob(liveJob);
assert.equal(api.navigationGoal(),shop); // An active mission uses its current step.
assert.equal(finish(liveJob,{x:breakdown.x,z:breakdown.z,tx:breakdown.x,tz:breakdown.z,speed:0},fresh()).ok,false);
assert.equal(finish(liveJob,{x:shop.x,z:shop.z,tx:shop.x,tz:shop.z,speed:0},fresh()).ok,true);
assert.equal(liveJob.cargo,'boxes');assert.equal(api.navigationGoal(),breakdown);
api.phoneRoute(fire);assert.equal(api.selected(),tow.id); // Cannot replace an active job.

api.setJob(null);availableEntry=false;
api.phoneRoute(fire);assert.equal(api.navigationGoal().label,breakdown.label);
api.phoneRoute(staticJob);assert.equal(api.navigationGoal().label,shop.label);
console.log('Dispatch phone/model PASS: tow preview and active first stop Bilverkstaden; breakdown only after pickup; unit-first and static unaffected.');
