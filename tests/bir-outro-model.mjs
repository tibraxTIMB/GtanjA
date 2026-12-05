import assert from 'node:assert/strict';
import {normalizeExitReport,exitReportText} from '../preview-ow3/bir-portal-flow-309.mjs';
import {sceneFor} from '../preview-ow3/story-play-36.mjs';
import {snapshot,readSession,writeSession} from '../preview-ow3/city-session-86.mjs';
const base={token:'normal-delivery',title:'Sorteringsdebut',kg:75,correct:3,errors:0,kjeft:0,score:300,reward:160,stars:2};
assert(!Object.hasOwn(normalizeExitReport(base),'closingLine'),'An old or generic delivery stays compatible');
for (const closingLine of ['', '  ', 12, 'x'.repeat(241)]) assert(!Object.hasOwn(normalizeExitReport({...base,closingLine}),'closingLine'));
const lines=['berit','kvist'].map(npc=>sceneFor({def:{npc,story:true}}).outro);
assert.match(lines[0],/^Berit:/);assert.match(lines[1],/^Kari:/);
for (const closingLine of lines) {
  const report=normalizeExitReport({...base,closingLine});
  assert.equal(report.closingLine,closingLine);
  assert.equal(exitReportText(report),exitReportText(base),'The gate notification stays unchanged');
  const data=new Map(),storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
  const city=snapshot({birExitReport:report,progress:{},npcXP:0,npcDone:{},freeAllowed:false});
  assert.equal(city.birExitReport.closingLine,closingLine);
  assert(writeSession(storage,city));
  assert.equal(normalizeExitReport(readSession(storage).birExitReport).closingLine,closingLine);
}
console.log('BIR outro model: named outros, old saves, invalid fields and save/restore passed');
