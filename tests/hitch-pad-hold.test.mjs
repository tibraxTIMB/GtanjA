import assert from 'node:assert/strict';
import {hitchPadHold} from '../fjord-drive/hitch-pad-hold.mjs';
import * as E from '../fjord-drive/hitch-engine-14.mjs';
const pad=direction=>({direction,nav:direction});

function atRetraction(){
 const s=E.newGame();
 E.move(s,0,210);E.attachWire(s,1);E.crank(s,360*40);E.move(s,-s.x,-s.z);
 E.crank(s,-360*40);E.crank(s,360);
 assert.equal(E.stage(s),'retract');assert.equal(s.retract,0);
 return s;
}
const state=atRetraction(),old=atRetraction(),calls=[];
const action=()=>E.stage(state)==='jack'?'clamp':'crank';
const apply=degrees=>{calls.push(degrees);return action()==='crank'?E.crank(state,degrees):E.rotateClamp(state,degrees)};
const hold=hitchPadHold({stage:()=>E.stage(state),mode:action,
 adjust:dir=>apply(action()==='crank'?(dir==='down'?-30:30):(dir==='down'?-45:45)),
 turn:apply,rate:(a,t)=>E.holdRate(state,a,t)});
hold.step(pad('down'),0);hold.step(pad('down'),100);hold.step(pad('down'),200);
assert.deepEqual(calls,[-30],'A short tap stays precise and cannot double-trigger');
hold.step(pad(null),250);hold.step(pad('down'),300);
assert.deepEqual(calls,[-30,-30],'New press nudges again');
const pulse=145;
let elapsed=300;
while(E.stage(state)!=='jack'&&elapsed<15000){elapsed+=pulse;hold.step(pad('down'),elapsed)}
assert.equal(E.stage(state),'jack','Real engine should finish the simulated retract inside 15 s');
for(let t=0;t<=15000;t+=pulse)E.crank(old,-30);
assert.equal(E.stage(old),'retract','Old repeat-only control cannot finish this within 15 s');
for(let i=1;i<=8;i++)hold.step(pad('down'),elapsed+i*pulse);
assert.equal(state.clamp,1,'Held retract input must not fall through into clamp');
hold.step(pad(null),elapsed+1300);hold.step(pad('down'),elapsed+1350);
assert(state.clamp<1,'Fresh press intentionally opens clamp');
hold.cancel();const paused=state.clamp;
hold.step(pad('down'),elapsed+3000);hold.step(pad('left'),elapsed+3500);
assert.equal(state.clamp,paused,'Cancel requires neutral before motion');
hold.step(pad(null),elapsed+3600);hold.step(pad('down'),elapsed+3650);
assert(state.clamp<paused,'Neutral and fresh input restore control');
const degrees=[];
let m='crank';
const guard=hitchPadHold({stage:()=>String(m==='crank'?1:2),mode:()=>m,rate:()=>1080,
 adjust:()=>{},turn:n=>degrees.push(n)});
guard.step(pad('up'),0);guard.step(pad('up'),5000);
assert.deepEqual(degrees,[270],'A delayed frame can never apply more than 250 ms of carry');
m='clamp';guard.step(pad('up'),5100);
assert.deepEqual(degrees,[270],'Mode changes stop the held direction');
console.log('HITCH PAD HOLD PASS: precision taps, real engine retract vs baseline, stage fence, neutral reconnect, delayed frame; retract '+(elapsed-300)+' ms simulated');

const align=E.newGame();
E.move(align,0,210);E.attachWire(align,1);E.crank(align,360*40);
assert.equal(align.z,-90);
const moveAlign=(dir,mm)=>E.move(align,dir==='left'?-mm:dir==='right'?mm:0,dir==='down'?-mm:dir==='up'?mm:0);
const positionPad=hitchPadHold({stage:()=>E.stage(align),mode:()=>'align',
 adjust:dir=>moveAlign(dir,1),translate:moveAlign,turn:()=>{},rate:()=>0});
positionPad.step(pad('up'),0);
positionPad.step({direction:'up',nav:null},140);
assert.equal(align.z,-89,'Short position taps must stay at one millimetre');
for(let t=250;t<=5000;t+=250)positionPad.step(pad('up'),t);
assert(align.z>=0,'A held position input must cover the remaining alignment gap within five seconds');
positionPad.cancel();
const stopped=align.z;positionPad.step(pad('up'),8000);
assert.equal(align.z,stopped,'Disconnect must not replay a held position input');
