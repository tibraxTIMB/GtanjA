import assert from 'node:assert/strict';
import {copyProduction,scope} from '../gesamtwerk/gesamtwerk-save-copy.mjs';
class Storage {
 constructor(initial={},failAfter=Infinity){this.m=new Map(Object.entries(initial));this.failAfter=failAfter;this.writes=0}
 get length(){return this.m.size}key(i){return [...this.m.keys()][i]??null}
 getItem(k){return this.m.get(k)??null}
 setItem(k,v){if(this.writes++>=this.failAfter)throw Error('quota');this.m.set(k,String(v))}
 removeItem(k){this.m.delete(k)}
}
const key='gtanja.citysession.v1',quality='gtanja.visual.quality',raw=JSON.stringify({version:1,progress:{credits:100},npc:{xp:20},active:null});
const tests=[
 ['copy without changing source',()=>{const s=new Storage({[key]:raw});assert.deepEqual(copyProduction(s),{status:'ok',copied:1});assert.equal(s.getItem(key),raw);assert.equal(s.getItem(scope+key),raw)}],
 ['preferences do not block or overwrite',()=>{const s=new Storage({[key]:raw,[quality]:'1',[scope+quality]:'1.5'});assert.deepEqual(copyProduction(s),{status:'ok',copied:1});assert.equal(s.getItem(scope+quality),'1.5')}],
 ['existing progress protected',()=>{const s=new Storage({[key]:raw,[scope+key]:'existing'});assert.equal(copyProduction(s).status,'occupied');assert.equal(s.getItem(scope+key),'existing')}],
 ['malformed session rejected before any writes',()=>{const s=new Storage({[quality]:'1',[key]:'{'});assert.equal(copyProduction(s).status,'invalid');assert.equal(s.getItem(scope+quality),null)}],
 ['invalid schema rejected',()=>{const s=new Storage({[key]:JSON.stringify({version:1,progress:{credits:-1},npc:{xp:0}})});assert.equal(copyProduction(s).status,'invalid')}],
 ['draft and other scopes ignored',()=>{const s=new Storage({[key]:raw,'gtanja.load.draft.v1.temp':'draft','gtanja.preview.ow3:gtanja.citysession.v1':'other'});assert.equal(copyProduction(s).copied,1);assert.equal(s.getItem(scope+'gtanja.load.draft.v1.temp'),null)}],
 ['quota failure rolls back new writes',()=>{const s=new Storage({[key]:raw,'gtanja.cityjobs.v1':'{}',[scope+quality]:'1.5'},1);assert.equal(copyProduction(s).status,'error');assert.equal(s.getItem(scope+key),null);assert.equal(s.getItem(scope+quality),'1.5');assert.equal(s.getItem(key),raw)}]
];
for(const [name,test] of tests){test();console.log('PASS '+name)}
console.log(tests.length+'/'+tests.length+' save guard checks passed');
