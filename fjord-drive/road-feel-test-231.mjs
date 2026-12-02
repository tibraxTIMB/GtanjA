import assert from 'node:assert/strict';import {roadFeel,chaseComposition,electricDriveMix} from './road-feel-231.mjs';let p=0,last=63;for(let i=0;i<180;i++){const q=roadFeel(p,20,1/60);assert(q.fov>=last&&q.fov<=80);p=q.pace;last=q.fov}assert(last>75);for(let i=0;i<180;i++){const q=roadFeel(p,0,1/60,{precision:true});assert(q.fov<=last+1e-9);p=q.pace;last=q.fov}assert(last<63.01);const asphalt=roadFeel(0,12,1/60),gravel=roadFeel(0,12,1/60,{surface:'gravel'});assert(gravel.roadGain>asphalt.roadGain);assert.equal(roadFeel(0,0,1/60).windGain,0);assert.equal(roadFeel(0,12,1/60,{reverse:true}).pace,0);console.log('DRIVE231 camera bounds, settling and surface gain PASS');
let a=0,b=0;for(let i=0;i<120;i++){a=roadFeel(a,12,1/60).pace;b=roadFeel(b,12,1/60,{expressive:true}).pace}assert(b>a);assert.equal(roadFeel(0,12,1/60,{expressive:true,precision:true}).pace,0);assert.equal(roadFeel(0,12,1/60,{expressive:true,reverse:true}).pace,0);console.log('DRIVE252 low-speed camera response and precision boundary PASS');

for(let pace=0;pace<=1.001;pace+=.1)for(const speed of [0,4,12,25,31])for(const angle of [-.65,0,.65])for(const zone of [0,.5,1]){
 const q=chaseComposition(pace,speed,angle,zone);
 assert(q.side>=1.19&&q.side<=3.4+1e-9);
 assert(Math.abs(q.lateral)<=1.35&&q.lookScale>=.78&&q.lookScale<=1);
 const opposite=chaseComposition(pace,speed,-angle,zone);
 assert(Math.abs(q.lateral+opposite.lateral)<1e-9);assert.equal(q.side,opposite.side);
 if(zone===1)assert.equal(q.lateral,0);
 const reduced=chaseComposition(pace,speed,angle,zone,true);assert.equal(reduced.lateral,0);assert(reduced.fovScale<1);
}
assert(chaseComposition(1,20,0).side<chaseComposition(0,0,0).side);
assert(electricDriveMix(12,1,500).gain>electricDriveMix(12,0,500).gain);
assert(electricDriveMix(12,0,500).frequency<electricDriveMix(12,1,500).frequency);
assert(electricDriveMix(12,1,750).gain>electricDriveMix(12,1,0).gain);
for(const speed of [0,3,9,17,31])for(const demand of [0,.5,1])for(const mass of [0,123,750]){const q=electricDriveMix(speed,demand,mass);assert(q.frequency>=40&&q.frequency<220&&q.gain<=.033&&q.cutoff<800)}
console.log('DRIVE317 bounded symmetric chase, reduced motion, EV achieved-demand sound PASS');
