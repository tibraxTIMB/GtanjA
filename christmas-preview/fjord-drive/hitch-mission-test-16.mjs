import * as E from './hitch-engine-14.mjs';
import * as M from './hitch-missions-16.mjs';
import * as P from './hitch-physics-09.mjs';
let checks=0;const ck=(v,m)=>{if(!v)throw Error(m);checks++};
function solve(run){const {m,s}=run;ck(P.safe(s),'safe start '+m.id);if(m.kind!=='release'){if(m.kind!=='electric'){E.move(s,-s.x,210);ck(E.stage(s)==='wire','wire '+m.id);E.attachWire(s,1);E.crank(s,14400);E.move(s,-s.x,-s.z);E.crank(s,-14400);ck(s.latched,'latch');E.crank(s,360);E.crank(s,-7200);E.clampJack(s,0);E.raiseWheel(s,1);E.clampJack(s,1)}ck(E.stage(s)==='plug','plug');E.openLid(s,1);E.twist(s,-s.angle);E.push(s,1);E.twist(s,90);for(const [id] of E.required(s)){E.startLight(s,id,0);for(let k=0;k<14;k++)E.inspectLight(s,.1);E.test(s,id,E.circuitOK(s,id))}if(s.fault){E.repair(s,['tailL','tailR'].includes(s.fault)?'tail':s.fault);for(const [id] of E.required(s)){E.startLight(s,id,0);for(let k=0;k<14;k++)E.inspectLight(s,.1);E.test(s,id,E.circuitOK(s,id))}}ck(E.complete(s),'complete '+m.id)}
if(m.kind==='roundtrip'){ck(M.outcome(m,s)===null,'no early medal');E.beginRelease(s)}
if(m.kind==='release'||m.kind==='roundtrip'){E.twist(s,-90);E.push(s,0);E.clampJack(s,0);E.raiseWheel(s,0);E.clampJack(s,1);E.crank(s,7200);E.lever(s,1);E.crank(s,10800);E.attachWire(s,0);E.move(s,0,-300);ck(s.parked&&s.done,'parked')}
ck(!!M.outcome(m,s),'outcome '+m.id)}
for(const m of M.missions)solve(M.makeMission(m.id,123));
for(let i=1;i<=300;i++)solve(M.makeMission('surprise',Math.imul(i,7919)));
const a=M.makeMission('coffee');ck(!M.outcome(a.m,a.s),'no premature medal');Object.assign(a.s,{done:true,time:90,errors:0,blockedCount:0});ck(M.outcome(a.m,a.s).medal==='Gull','gold');a.s.time=135;ck(M.outcome(a.m,a.s).medal==='Sølv','silver');a.s.errors=4;ck(M.outcome(a.m,a.s).medal==='Bronse','bronze');const bronze=M.outcome(a.m,a.s);a.s.errors=0;a.s.time=90;const gold=M.outcome(a.m,a.s);ck(M.bestOf(bronze,gold)===gold&&M.bestOf(gold,bronze)===gold,'record medal priority');ck(M.bestOf(null,gold)===gold,'first record');console.log('A09 mission QA:',checks);
