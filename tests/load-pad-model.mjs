import assert from 'node:assert/strict';
import {moveBedCursor} from '../preview-ow3/load-pad-tv.mjs';
import * as E from '../preview-ow3/load-engine-22.mjs';

const s=E.makeGame('tanjatetris','practice');
assert(s.mission.noAssist);
E.start(s);
assert.match(s.message,/utan tidsfrist/);
const timed=E.makeGame('tanjatetris','timed');
assert(E.start(timed));
assert.match(timed.message,/før tida går ut/);
assert(E.tick(timed,timed.mission.seconds));
assert(timed.expired);
let point={x:0,z:E.spec.l/2};
const path=[[-.30,.60],[.45,.60],[-.45,1.60],[.30,1.60],[-.30,.60],[.45,.60],[.30,1.60]];
for(const [i,[x,z]] of path.entries()){
 while(Math.abs(x-point.x)>.001)point=moveBedCursor(point,x<point.x?'left':'right',E.spec);
 while(Math.abs(z-point.z)>.001)point=moveBedCursor(point,z<point.z?'down':'up',E.spec);
 assert(E.place(s,s.items[i].id,point.x,point.z),s.message);
}
assert(E.toggleGroup(s),s.message);
assert.deepEqual(E.issues(s),[]);
assert(E.finish(s),'The no-assist layout selected by 5 cm inputs must pass real load rules');
assert.deepEqual(moveBedCursor({x:E.spec.w/2,z:E.spec.l},'up',E.spec),{x:E.spec.w/2,z:E.spec.l});
console.log('Controller grid can pack, secure and approve all seven TanjaTetris items without placement assist (model)');

// The browser acceptance route visits each stack before crossing the bed again.
const shorter=E.makeGame('tanjatetris','practice');
E.start(shorter);
let compactCursor={x:0,z:E.spec.l/2}, compactMoves=0;
for(const i of [2,3,6,1,5,0,4]){
 const [x,z]=path[i];
 while(Math.abs(x-compactCursor.x)>.001){compactCursor=moveBedCursor(compactCursor,x<compactCursor.x?'left':'right',E.spec);compactMoves++}
 while(Math.abs(z-compactCursor.z)>.001){compactCursor=moveBedCursor(compactCursor,z<compactCursor.z?'down':'up',E.spec);compactMoves++}
 assert(E.place(shorter,shorter.items[i].id,compactCursor.x,compactCursor.z),shorter.message);
}
assert.equal(compactMoves,74);
assert(E.toggleGroup(shorter),shorter.message);
assert.deepEqual(E.issues(shorter),[]);
assert(E.finish(shorter),'The shorter controller route keeps the same approved layout');
console.log('Short browser route: 74 directional inputs, all seven TanjaTetris items secured (model)');


const job=E.makeGame('ombruk','practice');
E.start(job);
for(const [i,x] of [-.5,0,.5].entries())assert(E.place(job,job.items[i].id,x,.35),job.message);
assert(E.toggleGroup(job));
assert(E.toggleNet(job));
assert.deepEqual(E.issues(job),[]);
assert(E.finish(job),'All three real campaign crates must pass with the selected controller coordinates');
assert.equal(E.drivingProfile(job).cargo.reduce((sum,o)=>sum+o.kg,0),75);
console.log('Berit’s three campaign crates approved on 5 cm coordinates (model)');
