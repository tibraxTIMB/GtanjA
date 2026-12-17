// Actual accepted city motion only. Do not count teleports, replay, academy or stationary wheel spin.
const meters=v=>Number.isFinite(v)&&v>=0?v:0;
export function odometerStep(state,before,after,city=true,step=1/60){
 const d=city&&Number.isFinite(before)&&Number.isFinite(after)?after-before:0;
 // Allow a genuine 30 Hz arcade step without counting teleports; default keeps legacy guard.
 const maxStep=Math.max(1,Math.min(1/30,Math.max(0,Number(step)||0))*33);
 const inc=d>0&&d<=maxStep?d:0;
 return {total:meters(state?.total)+inc,trip:meters(state?.trip)+inc};
}
export function meterText(state){
 return {odo:(meters(state?.total)/1000).toFixed(1),trip:(meters(state?.trip)/1000).toFixed(2)};
}
