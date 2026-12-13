import assert from 'node:assert/strict';
import * as E from './load-engine-22.mjs';
import {cargoBed} from './cargo-bed-85.mjs';
assert.equal(E.anchors.length,4);assert.equal(cargoBed.hookInset,.25);assert.deepEqual([...new Set(E.anchors.map(a=>a.z))],[.25,1.75]);
const s=E.makeGame();E.addItem(s,'dryer');const o=s.items[0];assert(o);assert(E.place(s,o.id,0,1));
const a=E.anchorById('L0'),b=E.anchorById('R1'),r=E.routeFor(o,'diagonal',a.id,b.id);assert(r);assert.deepEqual(r.points[0],a);assert.deepEqual(r.points.at(-1),b);
const c=E.contactBounds(o);for(const p of r.points.slice(1,-1)){assert(p.x>=c.left-1e-8&&p.x<=c.right+1e-8&&p.z>=c.front-1e-8&&p.z<=c.rear+1e-8);assert.equal(p.y,c.y)}
assert.notEqual(r.points[1].z,r.points[2].z);assert.equal(E.routeFor(o,'diagonal','L0','R0'),null);assert.equal(E.routeFor(o,'diagonal','L0','L1'),null);assert.equal(E.routeFor(o,'cross','L0','R0'),null);
const before=E.restraint(s,o);assert(E.setRig(s,o.id,'diagonal','L0','R1'));const f=E.forceFromRoutes(o);assert(f.down>0);assert.equal(f.forward,0);assert.equal(f.back,0);assert(E.restraint(s,o).forward>before.forward);assert(E.setRig(s,o.id,'diagonal','L0','R1'));assert.equal(E.routesFor(o).length,0);
assert(E.setRig(s,o.id,'diagonal','L0','R1'));assert(E.place(s,o.id,.1,1));assert.equal(E.routesFor(o).length,0);
console.log('LM40: 4 inset hooks, actual cargo contact, diagonal geometry, friction and invalidation PASS');
