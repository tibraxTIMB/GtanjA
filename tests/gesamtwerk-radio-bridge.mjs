import assert from 'node:assert/strict';import {createRadio} from '../preview-ow3/fjord-radio-ow11.mjs';
const audio={paused:true,addEventListener(){},pause(){this.paused=true},play(){this.paused=false;return Promise.resolve()}};
const radio=createRadio(null,()=>audio);
const record={id:'test',title:'Local test',station:'auto',source:'owned recording',rights:true,blob:new Blob([new Uint8Array([1,2,3])],{type:'audio/wav'})};
radio.setStudioTracks([record]);const station=radio.stations.find(x=>x.tanjaVersion==='dance');assert.ok(station.tracks.some(t=>t.studioId==='test'));
radio.setThemes([]);assert.ok(station.tracks.some(t=>t.studioId==='test'));
radio.setStudioTracks([]);assert.ok(!station.tracks.some(t=>t.studioId==='test'));console.log('Radio studio local imports available in game and removed safely');