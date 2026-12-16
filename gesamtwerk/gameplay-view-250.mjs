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

export function shouldRefreshMap(last,next,elapsed){if(!last||elapsed>=.6||last.goal!==next.goal)return true;const rotation=Math.abs(Math.atan2(Math.sin(next.yaw-last.yaw),Math.cos(next.yaw-last.yaw)));return Math.hypot(next.x-last.x,next.z-last.z)>=.7||rotation>=.025||Math.abs(next.speed-last.speed)>=.7;}

// Only the unladen free-road forward arcade path uses this bounded recovery.
export function freeDriveBudget(dt,wall,factor=1.55){const nominal=Number.isFinite(dt)?Math.max(0,dt):0,real=Number.isFinite(wall)?Math.max(0,wall):0;return Math.min(.50,Math.min(.34,Math.max(nominal,real))*Math.max(1,Math.min(1.55,factor)))}

// Race traffic and player use the same bounded simulation time. Never recover extra
// wall-clock time for only one participant after a slow render or tab interruption.
export function raceFrameBudget(dt){return Math.min(.1,Math.max(0,Number.isFinite(dt)?dt:0));}
