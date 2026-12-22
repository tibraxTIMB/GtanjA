import assert from 'node:assert/strict';
import {stages} from './parking-academy-37.mjs';
import {order,advance,course,courseName} from './btau-course.mjs';
import {diplomaProgress} from './academy-diploma-221.mjs';
const data=new Map(),store={getItem:k=>data.get(k)};
let i=0;
assert.equal(new Set(order).size,stages.length);
for(let n=0;n<11;n++){
 assert.equal(i,order[n]);assert.equal(course(store).left[0],i);
 assert.equal(Number(courseName(i,stages).slice(0,2)),n+1);
 data.set('gtanja.academy37.'+(i===4?'exam':'practice')+'.'+i,'2');
 i=advance(i,course(store),i===4);
}
assert.equal(i,null);assert(course(store).complete);assert(diplomaProgress(store,11,4).eligible);
data.delete('gtanja.academy37.exam.4');data.set('gtanja.academy37.practice.4','3');
assert.deepEqual(course(store).left,[4]);assert.equal(advance(10,course(store),false),4);
assert.equal(advance(4,course(store),true),null);assert(!diplomaProgress(store,11,4).eligible);
console.log('PASS 11 unique steps, existing saves, exam, diploma, terminal transition');
