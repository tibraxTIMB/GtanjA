// Stop the whole vehicle combination at the waterline, not only its centre.
const carPoints=[[-1.02,-2.28],[1.02,-2.28],[-1.02,2.28],[1.02,2.28],[0,2.28],[0,-2.28],[-1.02,0],[1.02,0],[0,0]];
const trailerPoints=[[-1.05,-1.58],[1.05,-1.58],[-1.05,1.45],[1.05,1.45],[0,-1.58],[-1.05,0],[1.05,0],[0,0],[0,2.6]];
function footprint(wet,x,z,yaw,points){let n=0;const c=Math.cos(yaw),s=Math.sin(yaw);for(const [u,v] of points)if(wet(x+u*c+v*s,z-u*s+v*c))n++;return n}
export function shoreCount(wet,pose,coupled=true){if(typeof wet!=='function')return 0;return footprint(wet,pose.x,pose.z,pose.yaw,carPoints)+(coupled?footprint(wet,pose.tx,pose.tz,pose.tyaw,trailerPoints):0)}
export function shoreBlocked(wet,before,after,coupled=true){const n=shoreCount(wet,after,coupled);return n>0&&n>=shoreCount(wet,before,coupled)}
export const shoreLines=[
 'Tanja: Eg er ein tilhengar, ikkje ei ferje. Me held oss på land, du.',
 'Tanja: Fin badeplass! Men eg har gløymt badedrakta.',
 'Tanja: Me kan godt sjå på fjorden. Frå denne sida av vasskanten.',
 'Tanja: Eg likar sjøutsikt, men ikkje sjø under hjula.',
 'Tanja: Båtslepp? Nei takk. Eg har nasehjul, ikkje propell.'
];
// At most one resolution change after sustained poor performance; no repeated upward jumps while driving.
export function qualityDecision(state,fps,scale,cap,now,stopped){let low=fps<27?(state.low??0)+1:0,high=fps>55&&stopped?(state.high??0)+1:0;let next=scale,last=state.last??-Infinity;
 if(now-last>=12000&&low>=3&&scale>Math.min(.85,cap)+.001){next=Math.max(Math.min(.85,cap),scale-.1);low=0;high=0;last=now}
 else if(now-last>=18000&&high>=5&&scale<cap-.001){next=Math.min(cap,scale+.1);low=0;high=0;last=now}
 return {low,high,last,next};
}
