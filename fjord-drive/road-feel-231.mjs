// Presentation only: never changes simulation speed, braking, steering or pose.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function roadFeel(previous,speed,dt,{reverse=false,precision=false,surface='asphalt',expressive=false}={}){
 const target=precision||reverse?0:clamp(Math.abs(speed)/(expressive?17:23),0,1);
 const blend=1-Math.exp(-clamp(dt,0,.12)*4.5);
 const pace=clamp(previous+(target-previous)*blend,0,1);
 const roughness=surface==='gravel'?.85:surface==='grass'?.60:.25;
 return {pace,fov:63+17*pace,follow:10.3+(expressive?2.4:1.8)*pace,look:-.75+(expressive?6.3:5)*pace,up:4.3-(expressive?.85:.65)*pace,rolloff:roughness,roadGain:Math.min(.04,Math.abs(speed)*.0018)*(surface==='asphalt'?.55:1),windGain:Math.min(.022,Math.abs(speed)**2*.000025)};
}
