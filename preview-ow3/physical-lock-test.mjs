import assert from 'node:assert/strict';
import * as E from './hitch-engine-14.mjs';
const s=E.newGame();assert.equal(E.confirmCoupling(s),false);E.move(s,0,210);E.attachWire(s,1);E.crank(s,14400);E.move(s,-s.x,-s.z);E.crank(s,-14400);assert.equal(E.stage(s),'lift');assert.equal(E.confirmCoupling(s),true);assert.equal(E.stage(s),'retract');assert.equal(E.confirmCoupling(s),false);assert.equal(E.ready(s),false);assert.equal(s.errors,0);console.log('Assisted lock check preserves stage gates');
