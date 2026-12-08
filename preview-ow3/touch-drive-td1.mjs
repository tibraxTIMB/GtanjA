const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Touch starts smoothly; travel relative to initial contact, not a shifting visual wheel.
export function thumbGrip(x,width,gain=1){const w=Math.max(44,width);return {x,width:w,bias:clamp(-(x-w/2)/(w*.5),-1,1)*.28,gain:clamp(gain,.4,2)}}
export function thumbCommand(grip,x){const dx=x-grip.x,d=Math.sign(dx)*Math.max(0,Math.abs(dx)-3);return clamp((grip.bias-d/Math.max(28,grip.width*.34))*grip.gain,-1,1)||0}
// Arcade: hold to drive/brake; slide downward for finer control. Absolute and precision modes are unchanged.
export function holdPedal(origin,y,height){const travel=Math.max(32,height*.62);return clamp(1-Math.max(0,y-origin-3)/travel,0,1)}
export function appliedPedals(raw,controls,p,auto){const g=Math.max(0,Math.min(1,p.driveDemand??controls.gas??0)),b=Math.max(0,Math.min(1,controls.brake??0));if(!auto)return {gas:g,brake:b};return {gas:Math.max(controls.gear===1?g:0,raw.gas>0?b:0),brake:Math.max(controls.gear===-1?g:0,raw.brake>0?b:0)}}

// Progressive hold for small corrections; release removes the command immediately.
export function arrowCommand(dir,ms,precision=false){return clamp(dir,-1,1)*(0.22+0.78*clamp(ms/(precision?520:380),0,1))}
export function touchSteeringDefault(touch,saved,migrated,fallback){const valid=['wheel','arc','arrows','slider','absolute','stick','rotary'].includes(saved);if(touch&&!migrated)return 'arrows';return valid?saved:fallback}
