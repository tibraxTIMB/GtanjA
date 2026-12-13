import assert from 'node:assert/strict';
import {startChoices,clearPendingOffer,titleWelcome} from './startup-flow-s1.mjs';
const fresh=startChoices({fast:true});
assert.equal(fresh.primary,'Fri køyring');
assert.equal(fresh.action,'free');
assert.equal(fresh.secondaryAction,'guide');
assert.equal(startChoices({seen:true}).secondaryAction,'none');
const pending=startChoices({acceptedTitle:'Sorteringsdebut',origin:'BIR',ready:true});
assert.equal(pending.action,'free');
assert.equal(pending.secondaryAction,'offer');
assert.ok(pending.secondaryDetail.includes('BIR'));
const active=startChoices({activeTitle:'Sorteringsdebut',acceptedTitle:'Anna oppdrag'});
assert.equal(active.action,'resume');
assert.equal(active.secondaryAction,'discard');
const p={accepted:'story:berit',read:['story:berit'],declined:['x']};
assert.deepEqual(clearPendingOffer(p),{accepted:null,read:['story:berit'],declined:['x']});
assert.equal(p.accepted,'story:berit');

assert.match(titleWelcome({ready:true,seen:true}),/Godt å sjå deg att/);assert.match(titleWelcome({activeTitle:'Oppdrag'}),/held fram/);assert.match(titleWelcome({}),/kopla til/);
