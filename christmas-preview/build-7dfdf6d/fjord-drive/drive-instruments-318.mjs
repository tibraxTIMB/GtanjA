// Actual accepted city motion only. Do not count teleports, replay, academy or stationary wheel spin.
const meters=v=>Number.isFinite(v)&&v>=0?v:0;
export function odometerStep(state,before,after,city=true){
 const d=city&&Number.isFinite(before)&&Number.isFinite(after)?after-before:0;
 // Fixed physics step: a genuine displacement cannot exceed 1 m at the game's top speed.
 const inc=d>0&&d<=1?d:0;
 return {total:meters(state?.total)+inc,trip:meters(state?.trip)+inc};
}
export function meterText(state){
 return {odo:(meters(state?.total)/1000).toFixed(1),trip:(meters(state?.trip)/1000).toFixed(2)};
}
