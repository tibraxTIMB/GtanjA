import assert from 'node:assert/strict';
import {conversations} from './dialogue-data-33.mjs';
import {profiles} from './folk-life-238.mjs';
import {begin,choices,choose,statistics,conversationView} from './dialogue-engine-33.mjs';
let routes=0,contextResponses=0;
for(const [id,topics] of Object.entries(conversations)){
 assert(profiles[id],id);
 for(const [i,t] of topics.entries())for(const [j,branch] of t.branches.entries()){
  const prev={visits:3,topics:Object.fromEntries(topics.map((t,k)=>[t.id,k===i?0:4]))};
  const s=begin({id,name:id},prev,{period:'evening',completed:2,job:'Prøvetur',load:123,news:'Byfest på torget'});
  assert.equal(s.topic,i,id);assert.equal(conversationView(s).primary.length,3);assert(!conversationView(s).primary.some(c=>c.id.startsWith('context:')));assert(choose(s,'branch:'+j));assert.equal(s.line,branch.a);assert(choices(s).some(c=>c.id==='follow'));assert(choose(s,'follow'));assert.equal(s.line,branch.reply);assert.equal(s.memory.last,t.id);
  const used=new Set();for(let k=0;k<12;k++){const a=choices(s).find(c=>c.id.startsWith('context:'));if(!a)break;assert(!used.has(a.id));used.add(a.id);assert(choose(s,a.id));assert(s.line.length>0);assert.equal(s.phase,'context');assert(!conversationView(s).primary.some(c=>c.id.startsWith('branch:')));assert(conversationView(s).primary.some(c=>c.id==='contextFollow'));contextResponses++}
  assert.equal(used.size,6);assert(choose(s,'exit'));assert.equal(choices(s).length,0);assert(!choose(s,'follow'));const next=begin({id,name:id},s.memory,{});assert.equal(next.memory.visits,5);assert(next.line.includes('Sist snakka me om'));routes++;
 }
}
const corrupt=begin({id:'berit',name:'Berit'},{visits:'bad',topics:null,branches:[],bond:Infinity,last:32});assert.equal(corrupt.memory.visits,1);assert.equal(corrupt.memory.bond,0);assert.equal(corrupt.memory.last,null);
assert.equal(statistics().characters,29);assert.equal(routes,261);assert.equal(contextResponses,1566);
console.log('FOLKELIV245',JSON.stringify({...statistics(),routes,contextResponses,status:'PASS'}));

let variants=0;
for(const [id,topics] of Object.entries(conversations))for(const [i,topic] of topics.entries())for(const [j,branch] of topic.branches.entries())if(branch.alternate){const s=begin({id,name:id},{topics:Object.fromEntries(topics.map((t,k)=>[t.id,k===i?0:5]))});assert(choose(s,'branch:'+j));assert(conversationView(s).primary.some(v=>v.id==='alternate'));assert(choose(s,'alternate'));assert.equal(s.line,branch.alternateReply);assert.equal(s.phase,'followed');assert(!conversationView(s).primary.some(v=>v.id==='follow'));variants++}
assert(variants>=31);
for(const friend of [false,true]){const s=begin({id:'rolf',name:'Rolf'},null,{elkMet:true,elkFriend:friend,spa:friend});assert(choose(s,'story:elk'));assert(s.line.includes('konfirmasjonsbiletet')||s.line.includes('Konfirmasjonsbiletet'));assert(choose(s,'contextFollow'));assert(!choices(s).some(c=>c.id==='story:elk'));if(friend){assert(choose(s,'story:spa'));assert(s.line.includes('mjuke kostar'));assert(choose(s,'contextFollow'));assert(s.line.includes('ikkje etablert'))}}
const freshRolf=begin({id:'rolf',name:'Rolf'},null,{});assert(!choices(freshRolf).some(c=>c.id.startsWith('story:')));
console.log('CONVERSATION319 alternatives',variants,'PASS; explicit context follow, no stale choices, story gating');
