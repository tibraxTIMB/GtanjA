import assert from 'node:assert/strict';
import * as E from './load-engine-22.mjs';
import {autoLoad} from './load-auto-30.mjs';
import {validateProfile} from './load-dynamics-17.mjs';
import {loadMission,makeTicket,acceptResult,cargoWorldPlan} from './load-bridge-75.mjs';
import {campaign} from './campaign-35.mjs';
import {jobs} from './activities-31.mjs';

function approved(source){
 const before=JSON.stringify(source),result=autoLoad(source);
 assert.equal(JSON.stringify(source),before,'input was changed');
 assert(result.ok,source.mission.id+' '+result.message);
 const {game}=result;
 assert.notEqual(game,source);
 assert(E.active(game));
 assert.equal(game.mission.id,source.mission.id);
 assert.equal(game.playMode,source.playMode);
 assert.equal(game.elapsed,source.elapsed);
 assert.equal(game.attempts,source.attempts);
 assert.deepEqual(E.issues(game),[]);
 const copy=structuredClone(game);
 assert(E.finish(copy));
 const profile=E.drivingProfile(copy);
 assert(validateProfile(profile));
 assert.equal(profile.cargo.length,source.mission.id==='overload'?3:source.items.length);
 return {...result,profile}
}
let workshops=0,linked=0;
for(const mission of E.missions.filter(m=>!m.free)){
 const game=E.makeGame(mission.id,'practice');
 const result=approved(game);
 assert.equal(result.rearranged,false);
 assert(result.game.items.every((o,i)=>o.id===game.items[i].id&&o.kg===game.items[i].kg));
 workshops++
}
for(const def of [...campaign,...jobs])for(const [i] of def.steps.entries()){
 const job={def,i,steps:def.steps.map(([,text,kind])=>({text,kind}))},id=loadMission(job);
 if(!id)continue;
 const source=E.makeGame(id,'practice');E.start(source);
 const initial=approved(source);
 const first=initial.game.items[0];
 assert(E.place(source,first.id,first.x,first.z,first.rot));
 assert.equal(approved(source).rearranged,false);
 const completed=approved(initial.game);
 assert.equal(completed.rearranged,false);
 assert.deepEqual(completed.game.items,initial.game.items);
 // Resume a draft with an obstructing placement, open gate and prior attempts.
 E.tick(source,36.5);
 assert(E.place(source,first.id,.16,.41,90));
 assert.equal(E.finish(source),false);
 for(const action of ['left','right','lower','remove'])assert(E.gateAction(source,action));
 const r=approved(source);
 const ticket=makeTicket(id,'job','fixture',job);
 assert(acceptResult(ticket,{type:'gtanja.load.complete',mission:id,nonce:'fixture',profile:r.profile},job,validateProfile,source.mission.items));
 assert.equal(cargoWorldPlan(r.profile).objects.length,source.items.length);
 linked++
}
assert.equal(linked,3);
const empty=E.makeGame(),expired=E.makeGame('garden','timed');
E.start(expired);E.tick(expired,500);
const noSpace=E.makeGame();
for(let i=0;i<5;i++)assert(E.addItem(noSpace,'board400'));
for(const game of [empty,expired,noSpace]){
 const before=JSON.stringify(game);
 assert.equal(autoLoad(game).ok,false);
 assert.equal(JSON.stringify(game),before)
}
console.log('Auto-load validation passed for',workshops,'workshops and',linked,'linked jobs, including resumed drafts, bridge, no-space and timeout.');
