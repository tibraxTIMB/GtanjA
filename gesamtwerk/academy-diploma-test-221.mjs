import assert from 'node:assert/strict';
import {diplomaProgress,cleanName,jpegPdf} from './academy-diploma-221.mjs';
import logo from './tanja-diploma-logo-221.mjs';
const data=new Map(),store={getItem:k=>data.get(k)};
assert.equal(diplomaProgress(store,5).eligible,false);
for(let i=0;i<5;i++)data.set('gtanja.academy37.practice.'+i,'3');
assert.equal(diplomaProgress(store,5).completed,5);assert.equal(diplomaProgress(store,5).eligible,false);
data.set('gtanja.academy37.exam.4','1');assert.equal(diplomaProgress(store,5).eligible,true);
assert.equal(diplomaProgress(store,6).eligible,false);
assert.equal(cleanName('  Åse  Ødegård  '),'Åse Ødegård');assert.equal(cleanName('   '),'');
const jpg=Buffer.from(logo.split(',')[1],'base64');assert.equal(jpg.length,2795);assert.equal(jpg[0],255);assert.equal(jpg[1],216);
const pdf=jpegPdf(jpg,195,78),buf=Buffer.from(await pdf.arrayBuffer()),s=buf.toString('latin1');
assert.equal(pdf.type,'application/pdf');assert(s.startsWith('%PDF-1.4'));assert(s.includes('/MediaBox [0 0 841.89 595.28]'));
const start=Number(s.match(/startxref\n(\d+)/)[1]);assert.equal(s.slice(start,start+4),'xref');
const rows=s.slice(start).split('\n');for(let i=1;i<=5;i++){const offset=Number(rows[i+2].slice(0,10));assert(s.slice(offset).startsWith(i+' 0 obj'))}
console.log('BTAU221 DIPLOMA GATE, NORWEGIAN NAME AND PDF OFFSETS PASS');
