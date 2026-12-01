import assert from 'node:assert/strict';
import {conversations} from './dialogue-data-33.mjs';
import {profiles} from './folk-life-238.mjs';
import {begin,choices,choose,statistics} from './dialogue-engine-33.mjs';
let routes=0,contextResponses=0;
for(const [id,topics] of Object.entries(conversations)){
 assert(profiles[id],id);
 for(const [i,t] of topics.entries())for(const [j,branch] of t.branches.entries()){
  const prev={visits:3,topics:Object.fromEntries(topics.map((t,k)=>[t.id,k===i?0:4]))};
  const s=begin({id,name:id},prev,{period:'evening',completed:2,job:'Prøvetur',load:123,news:'Byfest på torget'});
  assert.equal(s.topic,i,id);assert(choose(s,'branch:'+j));assert.equal(s.line,branch.a);assert(choices(s).some(c=>c.id==='follow'));assert(choose(s,'follow'));assert.equal(s.line,branch.reply);assert.equal(s.memory.last,t.id);
  const used=new Set();for(let k=0;k<12;k++){const a=choices(s).find(c=>c.id.startsWith('context:'));if(!a)break;assert(!used.has(a.id));used.add(a.id);assert(choose(s,a.id));assert(s.line.length>0);contextResponses++}
  assert.equal(used.size,6);assert(choose(s,'exit'));assert.equal(choices(s).length,0);assert(!choose(s,'follow'));const next=begin({id,name:id},s.memory,{});assert.equal(next.memory.visits,5);assert(next.line.includes('Sist snakka me om'));routes++;
 }
}
const corrupt=begin({id:'berit',name:'Berit'},{visits:'bad',topics:null,branches:[],bond:Infinity,last:32});assert.equal(corrupt.memory.visits,1);assert.equal(corrupt.memory.bond,0);assert.equal(corrupt.memory.last,null);
assert.equal(statistics().characters,29);assert.equal(routes,261);assert.equal(contextResponses,1566);
console.log('FOLKELIV245',JSON.stringify({...statistics(),routes,contextResponses,status:'PASS'}));
