import assert from 'node:assert/strict';
import {advanceDirector,episodeJob,episodes,makeDirector} from '../preview-ow3/town-life-31.mjs';
import {destinations} from '../preview-ow3/town-plan-19.mjs';
import {facilityTargets} from '../preview-ow3/city-sites-27.mjs';

const known=new Set([...destinations,...facilityTargets].map(t=>t.label));
assert.equal(episodes.length,18);
assert.equal(new Set(episodes.map(e=>e.id)).size,18);
for(const event of episodes){
  const def=episodeJob(event);
  assert.equal(def.id,'episode:'+event.id);
  assert.equal(def.steps.length,2);
  assert(known.has(event.place),event.id+' has a place');
  assert(def.steps.every(([label])=>label==='@event'||known.has(label)),event.id+' has located stops');
}
const d=makeDirector();
const tick=n=>{for(let i=0;i<n;i++)advanceDirector(d,1);};
tick(11);assert.equal(d.active,null);
tick(1);assert.equal(d.active,episodes[0]);
const remaining=d.remaining;
d.held=true;tick(remaining+1);
assert.equal(d.active,episodes[0]);assert.equal(d.remaining,remaining);
d.held=false;tick(remaining);
assert.equal(d.active,null);
tick(11);assert.equal(d.active,null);
tick(1);assert.equal(d.active,episodes[1]);
console.log('18 town episode definitions and scheduled hold, expiry and rotation PASS');
