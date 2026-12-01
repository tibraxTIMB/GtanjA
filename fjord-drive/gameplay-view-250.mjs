// Presentation and bounded frame recovery, not a change to speed limits or precision dynamics.
export function driveFrameBudget(dt,wall,precision){
 const nominal=Math.max(0,Number.isFinite(dt)?dt:0);
 return precision?Math.min(nominal,.1):Math.min(.25,Math.max(nominal,Number.isFinite(wall)?wall:0));
}
export function miniMapView(size,speed,active){
 const speedKmh=Math.abs(speed)*3.6;
 const scale=active?Math.max(.60,1.35-speedKmh*.012):.72;
 return {scale,cx:size/2,cy:size*(active?.66:.54)};
}
