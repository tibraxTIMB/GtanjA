import {campaign as oldCampaign} from '../fjord-drive/campaign-35.mjs';
import {campaign as candidateCampaign} from '../preview-ow3/campaign-35.mjs';
import {Lightning} from '../preview-ow3/drive-21.mjs';
import {makeNetwork,nodes} from '../preview-ow3/town-plan-19.mjs';
import {makeLanes} from '../preview-ow3/junctions-10.mjs';
import {roadDesign} from '../preview-ow3/road-design-19.mjs';
import {buildRoadSurface,bridgeDeck} from '../preview-ow3/road-surface-rx1.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {journeyReleaseAllowed} from '../preview-ow3/journey-release-320.mjs';
import {ready} from '../preview-ow3/activities-31.mjs';
import {flowFactor} from '../preview-ow3/flow-world-rx5.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
assert.ok(read('gesamtwerk-test.html').includes('preview-ow3/weltbau.html?entry=menu'));
const html=read('preview-ow3/weltbau.html'),main=read('preview-ow3/main-33.mjs'),world=read('preview-ow3/town-world-32.mjs');
assert.ok(html.includes('GESAMTWERK 01')&&html.includes('id="journeyRelease"'));
assert.ok(world.includes('buildRoadSurface(')&&world.includes('blendedRoadHeight('));
for(const feature of ['drawPhone','drawBoard','pollGamepad','releaseJourney','localRelease','flowFactor','qualityDecision','recordReverseTravel'])assert.ok(main.includes(feature),feature);
assert.equal(flowFactor({free:true,gear:1}),1.55);assert.equal(flowFactor({free:true,gear:-1}),1);
assert.equal(journeyReleaseAllowed({city:true,stopped:true,coupled:true,restricted:false}),true);
assert.equal(journeyReleaseAllowed({city:true,stopped:true,coupled:true,restricted:true}),false);
console.log('GESAMTWERK integration entry and core feature contracts passed');

assert.equal(candidateCampaign.length,20);
assert.deepEqual(candidateCampaign.map(d=>d.id),oldCampaign.map(d=>d.id),'preserve campaign IDs and order');
const net=makeNetwork({engineering:true,junctionEngineering:true}),lanes=makeLanes(net,nodes),design=roadDesign(net,lanes,nodes);
let batches=0;const stats={};
buildRoadSurface({net,lanes,design,h:(x,z)=>bridgeDeck(net,x,z)??net.height(x,z),road:{},shoulder:{},stats,add:(_m,p,ix)=>{batches++;assert.ok(p.every(Number.isFinite));assert.ok(ix.every(i=>i>=0&&i<p.length/3));}});
assert.ok(batches>0&&stats.roadSurfaceTriangles>0&&stats.vergeTriangles>0);
const worldMock={surface:()=> 'asphalt',height:()=>0,speedLimit:()=>10,obstacles:[],bounds:{minX:-1000,maxX:1000,minZ:-1000,maxZ:1000}};
function drive(boost,gear){const p=new Lightning();p.reset(0,-80,0);for(let n=0;n<900;n++)p.step(1/60,{gas:1,gear,steer:0,coupled:true,freeDriveBoost:boost,flowArcade:boost},worldMock);return p;}
assert.ok(drive(true,1).speed>drive(false,1).speed*1.15);
assert.ok(Math.abs(drive(true,-1).speed-drive(false,-1).speed)<1e-8);
console.log('Candidate road mesh and drive metrics',JSON.stringify({road:stats,standard:drive(false,1).speed,free:drive(true,1).speed,reverse:drive(true,-1).speed}));

import {jobs as sideJobs,createJob} from '../preview-ow3/activities-31.mjs';
import {loadMission} from '../preview-ow3/load-bridge-75.mjs';
const kvist=sideJobs.find(d=>d.id==='kvist-garden');assert.ok(kvist&&!kvist.story);const garden=createJob(kvist,[{label:'Hagesenteret',x:1,z:1},{label:'BIR',x:2,z:2}],{});assert.ok(garden);assert.equal(loadMission(garden),'garden');assert.equal(garden.steps.length,2);assert.equal(garden.steps[1].kind,'unload');
