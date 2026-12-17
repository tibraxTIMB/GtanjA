// Forward dry-surface grip allocation; never applied to winter, reverse or precision.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function cornerBudget(speed,curvature,grip,loadCap,limit,gas){
 const lateral=Math.max(.1,Math.min(grip,loadCap??Infinity));
 const use=clamp(speed*speed*Math.abs(curvature)/lateral,0,1);
 const reserve=Math.sqrt(Math.max(0,1-use*use));
 const approach=clamp((limit-speed)/Math.max(1.8,limit*.18),0,1);
 return {lateral,reserve,gas:gas*Math.min(1,approach*1.15)*(.25+.75*reserve)};
}
export function gripCurvature(curvature,speed,lateral){
 const max=lateral/Math.max(1,speed*speed);
 return clamp(curvature,-max,max);
}
export function progressivePedal(value,gas=true){
 return Math.pow(clamp(value,0,1),gas?1.35:1);
}
