import assert from 'node:assert/strict';import {approachingPortal,zoneBlend,birExitGoal,normalizeExitReport,exitReportText,resumeCityWaypoint,birPortalWaypoint} from './bir-portal-flow-309.mjs';import {snapshot} from './city-session-86.mjs';
const p={x:-379,z:-25,yaw:Math.PI,speed:1};assert(approachingPortal(p,'approach'));assert(!approachingPortal({...p,yaw:0},'approach'));assert(!approachingPortal({...p,x:-390},'approach'));assert(!approachingPortal(p,'exit'));assert.equal(birExitGoal.z,-29);
let blend=0;for(let i=0;i<60;i++)blend=zoneBlend(blend,true,1/60);assert(blend>.97&&blend<1);for(let i=0;i<60;i++)blend=zoneBlend(blend,false,1/60);assert(blend<.03&&blend>0);
const report=normalizeExitReport({token:'test',title:'Bos',kg:75,correct:3,errors:1,kjeft:1,score:265,reward:100,stars:2});assert.equal(report.accuracy,75);assert(exitReportText(report).includes('75 kg'));assert.equal(normalizeExitReport({...report,kjeft:9}),null);const progress={credits:123};const saved=snapshot({progress,birExitReport:report,npcXP:0});assert.deepEqual(saved.birExitReport,report);assert.equal(saved.progress.credits,123);console.log('BIR PORTAL 309: directional welcome, blend, cosmetic saved exit report PASS');

const camping={label:'Campingplassen',x:210,z:150},station={id:'garden',label:'Hageavfall',x:-405,z:-71},mainGate={label:'BIR',x:-379,z:-29};
assert.equal(birPortalWaypoint(camping),birExitGoal);
assert.equal(resumeCityWaypoint(camping),camping);
assert.equal(birPortalWaypoint(station),station);
for(const local of [station,mainGate,birExitGoal,null,{x:Infinity,z:0}])assert.equal(resumeCityWaypoint(local),null);
console.log('BIR detour keeps exterior city goal and drops local selectors PASS');
