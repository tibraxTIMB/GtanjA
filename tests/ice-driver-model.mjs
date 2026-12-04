import assert from 'node:assert/strict';
import {makeNetwork} from '../preview-ow3/town-plan-19.mjs';
import {buildWinter,createWinter} from '../preview-ow3/winter-world-ice1.mjs';
import {Lightning} from '../preview-ow3/drive-21.mjs';
import {playDefs,playState,playTick,playReady} from '../preview-ow3/world-play-gr2.mjs';
import {iceStart,iceCommand} from './ice-driver.mjs';
const winter=createWinter(makeNetwork()),obstacles=[];
const material=()=>({specular:{set(){}},update(){}});
buildWinter({winter,add(){},box(){},mat:material,at(){return 0},stats:{},
 occupy:(x,z,w,d)=>obstacles.push({x,z,hx:w/2,hz:d/2,kind:'solid'})});
const p=new Lightning();p.reset(...iceStart);
const w={height:()=>0,surface:(x,z)=>winter.surface(x,z)??'grass',nearObstacles:(x,z)=>obstacles.filter(o=>Math.abs(x-o.x)<o.hx+5&&Math.abs(z-o.z)<o.hz+5),isRoad:()=>false};
const def=playDefs.find(d=>d.id==='play:byisen'),j={def,i:1,steps:[{kind:'playStart'},{kind:'play'}]};
let i=0,peak=0,last=0;
for(let n=0;n<60*150&&!playReady(j,p);n++){
 const cmd=iceCommand(p,i,playState(j).done);i=cmd.i;
 p.step(1/60,{...cmd,gear:1,flowArcade:true,explorer:true,maneuverAssist:true,coupled:true},w);
 playTick(j,p,1/60);
 peak=Math.max(peak,p.impact);
 const q=playState(j);
 if(q.gate!==last){last=q.gate;console.log('ICE MODEL GATE',last,Math.round(p.x*10)/10,Math.round(p.z*10)/10);}
}
const q=playState(j);
console.log('ICE MODEL',JSON.stringify({gates:q.gate,distance:p.distance,peak,speed:p.speed,x:p.x,z:p.z,elapsed:q.elapsed,i}));
assert(playReady(j,p)&&q.gate===9&&p.distance>140&&peak<.2,'Complete the nine-point model lap without hits');
