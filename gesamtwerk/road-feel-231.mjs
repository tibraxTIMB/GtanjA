// Presentation only: never changes simulation speed, braking, steering or pose.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function roadFeel(previous,speed,dt,{reverse=false,precision=false,surface='asphalt',expressive=false}={}){
 const target=precision||reverse?0:clamp(Math.abs(speed)/(expressive?15:20),0,1);
 const blend=1-Math.exp(-clamp(dt,0,.12)*4.5);
 const pace=clamp(previous+(target-previous)*blend,0,1);
 const roughness=surface==='ice'?.12:surface==='packed_snow'?.42:surface==='gravel'?.85:surface==='grass'?.60:.25;
 return {pace,fov:63+17*pace,follow:10.3+(expressive?2.0:1.8)*pace,look:-.75+(expressive?7.2:5.5)*pace,up:4.3-(expressive?1.05:.65)*pace,rolloff:roughness,roadGain:Math.min(.04,Math.abs(speed)*.0018)*(surface==='asphalt'?.55:1),windGain:Math.min(.022,Math.abs(speed)**2*.000025)};
}

// Driving presentation follows achieved motion and torque, never raw throttle or a scripted road path.
// BTAU, coupling and reverse camera retain their existing geometry.
export function chaseComposition(pace,speed,wheelAngle,zone=0,reducedMotion=false){
 const v=clamp(Number.isFinite(pace)?pace:0,0,1),s=clamp(Math.abs(Number(speed)||0),0,31),turn=clamp((Number(wheelAngle)||0)*s/7,-1,1),b=clamp(Number(zone)||0,0,1);
 const motion=reducedMotion?0:1, curve=Math.abs(turn);
 return {side:(3.4-1.45*v-.75*curve*motion)*(1-b)+1.5*b,
  lateral:turn*1.35*v*motion*(1-b)||0,
  lookScale:1-.22*curve*motion,
  fovScale:reducedMotion?.38:1};
}
export function electricDriveMix(speed,demand,loadMass=0){
 const v=clamp(Math.abs(Number(speed)||0),0,31),d=clamp(Number(demand)||0,0,1),mass=clamp(Number(loadMass)||0,0,750)/750;
 // A stylised EV sound; no combustion gear changes or revs.
 const effort=d*(.75+.25*mass);
 return {frequency:40+v*5.2+effort*13,cutoff:135+v*12+effort*225,gain:.006+Math.min(.010,v*.00042)+effort*.017};
}
