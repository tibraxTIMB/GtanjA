import assert from 'node:assert/strict';
import {createRadio} from './fjord-radio-ow11.mjs';
import {themeVersions} from './tanja-theme-ow11.mjs';
class AudioStub{constructor(){this.paused=true;this.events={};this.currentTime=0}addEventListener(n,f){this.events[n]=f}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}}
const r=createRadio(null,()=>new AudioStub());
assert.equal(themeVersions.length,6);assert(r.themeStatus().every(v=>!v.ready));
const original=r.stations[0].tracks.length;r.setThemes([{id:'country',blob:new Blob(['test'],{type:'audio/mpeg'})}]);
assert(r.themeStatus().find(v=>v.id==='country').ready);assert.equal(r.stations[0].tracks.length,original+1);assert.equal(r.stations[0].tracks[0].themeId,'country');
assert(r.playTheme('country'));assert(r.state().track.title.includes('Dronninga av vegen'));
assert(!r.playTheme('rock'));r.setThemes([]);assert.equal(r.stations[0].tracks.length,original);assert.deepEqual(r.themeStatus().filter(v=>v.ready).map(v=>v.id),['dance']);
assert(r.playTheme('dance'));const url=r.state().track.url;assert(url.endsWith('/dronninga.mp3'));
r.setThemes([{id:'dance',blob:new Blob(['private'],{type:'audio/mpeg'})}]);assert(r.playTheme('dance'));assert(r.state().track.url.startsWith('blob:'));
r.setThemes([]);assert(r.playTheme('dance'));assert.equal(r.state().track.url,url);
console.log('Theme library: 6 slots, priority track, selection and removal PASS');
// A failed remote stream must not displace the local song from the Back button.
const player=new AudioStub(),evening=createRadio(null,()=>player);
evening.setThemes([]);
for(const id of ['dance','godnatt']){
 assert(evening.playTheme(id));evening.unlock();
 const local=evening.state().track.url;
 evening.next();player.events.error();player.events.error();
 evening.previous();assert.equal(evening.state().track.url,local);
}
console.log('Both Tanja recordings recover after skipped radio streams');
