import assert from 'node:assert/strict';import {newGateState,gateStep} from './bir-gate-301.mjs';
const q=(x,z)=>({x,z});let s=newGateState();const step=(x,z,tx,tz)=>s=gateStep(s,q(x,z),q(tx,tz));
step(-379,-32,-379,-27);step(-379,-40,-379,-35);assert.notEqual(s.phase,'inside');step(-379,-45,-379,-40);assert.equal(s.phase,'inside');assert.equal(s.entries,1);
step(-379,-41,-379,-46);step(-379,-36,-379,-41);assert.equal(s.phase,'exit');step(-379,-31,-379,-36);assert.equal(s.phase,'outside');assert.equal(s.exits,1);
s=newGateState();step(-390,-32,-390,-27);step(-390,-42,-390,-37);step(-390,-48,-390,-43);assert.equal(s.entries,0);
s=newGateState();step(-379,-20,-379,-15);step(-460,-100,-460,-95);assert.equal(s.entries,0);assert.equal(s.phase,'inside');
console.log('K01 gate foundation: both vehicles, wrong gate, exit, teleport PASS');

s=newGateState();step(-379,-32,-390,-27);step(-379,-40,-390,-35);step(-379,-45,-390,-40);assert.notEqual(s.phase,'inside');assert.equal(s.entries,0);console.log('K01 both references must cross actual portal PASS');
