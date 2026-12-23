import assert from 'node:assert/strict';
import {arrivalField,carriedLoad} from './field-28.mjs';
import {campaign} from './campaign-35.mjs';
import {jobs,incidents} from './activities-31.mjs';
import {zoneSegments} from './mission-flow-mf1.mjs';
import {destinations} from './town-plan-19.mjs';
import {facilityTargets} from './city-sites-27.mjs';
const targets=[...destinations,...facilityTargets],origin={x:3,z:4};
assert.equal(arrivalField({origin}).radius,16);
assert.equal(arrivalField({step:{target:origin},npc:true}).radius,9);
assert.equal(arrivalField({station:{id:'a',x:-415,z:-119}}).shape,'rect');
let fields=0;
for(const d of [...campaign,...jobs,...incidents])for(const [name,text,kind='stop'] of d.steps??[]){
 const target=targets.find(t=>t.label===name)??origin;
 const field=arrivalField({step:{kind,target}});
 if(['race','play','chase'].includes(kind)){assert.equal(field,null);continue}
 assert(field);assert.equal(zoneSegments(field).length,32);assert(zoneSegments(field).flat(2).every(Number.isFinite));fields++
}
assert.equal(carriedLoad(null,{id:'bjarte'}),'boxes');
assert.equal(carriedLoad(null,{id:'per'}),'boxes');
assert.equal(carriedLoad(null,null),null);
for(const cargo of ['boxes','wood','crowd','goat','patient','water','tracker']){
 assert.equal(carriedLoad({cargo}),cargo);assert.equal(carriedLoad({cargo},null,{cargo:[]}),null)
}
console.log(fields,'stop field definitions and mission cargo selection passed')
