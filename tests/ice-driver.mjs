// A rounded route around the OUTSIDE of the Byisen hockey boards.
// This test driver emits player steering/pedals only. It never teleports mid-round.
export const iceStart=[201,-109,Math.PI];
export const iceLine=[[201,-123],[201,-129],[203,-132],[207,-134],[261,-134],[270,-134],[273,-132],[275,-128],
 [275,-96],[273,-92],[269,-90],[207,-90],[203,-92],[201,-95],[201,-112]];
export function iceCommand(p,i,done){
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  while(i<iceLine.length-1&&Math.hypot(iceLine[i][0]-p.x,iceLine[i][1]-p.z)<2.6)i++;
  const [x,z]=iceLine[i],h=Math.atan2(x-p.x,z-p.z)-p.yaw,angle=Math.atan2(Math.sin(h),Math.cos(h));
  const desired=done?0:Math.max(1.45,3.6-3*Math.abs(angle));
  const gas=done?0:clamp((desired-p.speed)*.45,0,.7);
  const brake=done?(.7):(p.speed>desired+.35?.45:0);
  return {i,steer:done?0:clamp(angle*2.5,-1,1),gas,brake,angle};
}
