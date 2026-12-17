import assert from 'node:assert/strict';import {createRadio} from '../gesamtwerk/fjord-radio-ow11.mjs';
const audio={paused:true,addEventListener(){},pause(){this.paused=true},play(){this.paused=false;return Promise.resolve()}};
const radio=createRadio(null,()=>audio);
const record={id:'test',title:'Local test',station:'auto',source:'owned recording',rights:true,blob:new Blob([new Uint8Array([1,2,3])],{type:'audio/wav'})};
radio.setStudioTracks([record]);const station=radio.stations.find(x=>x.tanjaVersion==='dance');assert.ok(station.tracks.some(t=>t.studioId==='test'));
radio.setThemes([]);assert.ok(station.tracks.some(t=>t.studioId==='test'));
radio.setStudioTracks([]);assert.ok(!station.tracks.some(t=>t.studioId==='test'));console.log('Radio studio local imports available in game and removed safely');
// An obsolete asynchronous play request must not lock out a new station.
let pending=[];const fake={paused:true,addEventListener(){},pause(){this.paused=true},play(){this.paused=false;return new Promise((resolve,reject)=>pending.push({resolve,reject}))}};
const live=createRadio(null,()=>fake);live.unlock();assert.equal(pending.length,1);live.select(1);assert.equal(pending.length,2);pending[1].resolve();await Promise.resolve();pending[0].reject(new Error('obsolete request'));await Promise.resolve();await Promise.resolve();assert.equal(live.state().index,1);assert.equal(live.state().status,'Spelar');console.log('Stale playback request cannot override newer station');
