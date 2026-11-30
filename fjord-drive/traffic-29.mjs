import {types,rivals,makeVehicleFactory,trailerPose} from './traffic-models-25.mjs';
import {makeRivalRoute,advanceStop} from './rival-routes-25.mjs';
import {createEmergency} from './emergency-29.mjs';
// Deterministic local traffic on directed road lanes. No external assets.
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createTraffic(pc,root,net,lanes,height){
 const factory=makeVehicleFactory(pc,root),palette=[[.17,.32,.55],[.68,.2,.15],[.78,.78,.73],[.22,.25,.27],[.52,.39,.23]],classes=['car','van','scooter','atv','bus','tractor','truck','tow','car','van','car','scooter','car','atv','car','tractor'];
 const circuits=[['west','birJ','factory','hill','view'],['factory','yard','yardEast','park','works'],['town','north','shore','quay'],['town','south','harbour','quay'],['lakeSouth','lakeEast','cross','north'],['high','ridge','upper','cross'],['lakeNorth','farm','westLake','westBank','yard','yardEast','lakeSouth','lakeEast','fallsView'],['town','civicNorth','civicSouth','south']];
 const cars=[],rivalCars=[],length=r=>r.lengths.at(-1);
 function point(r,d){const L=length(r);return lanes.target(r,(d%L+L)%L)}
 function pose(c){const q=point(c.route,c.d),a=point(c.route,c.d-1),b=point(c.route,c.d+1);c.x=q[0];c.z=q[1];c.yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);c.entity.setPosition(c.x,height(c.x,c.z)+.19,c.z);c.entity.setEulerAngles(-Math.atan2(height(...b)-height(...a),Math.max(.01,Math.hypot(b[0]-a[0],b[1]-a[1])))*180/Math.PI,c.yaw*180/Math.PI,0)}
 for(let i=0;i<classes.length;i++){const type=classes[i],v=factory.vehicle(type,palette[i%palette.length],type+' '+i),nodes=circuits[type==='truck'?2:type==='bus'?3:i%circuits.length],route=makeRivalRoute(lanes,i%2?nodes.slice().reverse():nodes,true),c={...v,type,name:type,temperament:[.78,.90,.96,.84][i%4],gap:v.spec.gap,route,d:length(route)*(.12+(i%5)*.16),speed:0,x:0,z:0,yaw:0,rank:i};if(type==='truck'||type==='tow')c.trailer=factory.trailer(type==='truck'?'semi':'standard');pose(c);trailerPose(c,height,1);cars.push(c)}
 for(const [i,r] of rivals.entries()){const route=makeRivalRoute(lanes,r.goals),v=factory.vehicle(r.type,r.color,r.name),c={...r,...v,route,trailer:factory.trailer(r.trailer),d:length(route)*(.12+i*.31),speed:0,stopIndex:0,wait:0,x:0,z:0,yaw:0,gap:11,rank:classes.length+i,visits:0};c.stopIndex=Math.max(0,route.marks.findIndex(s=>s.d>c.d));advanceStop(c,length(route));pose(c);trailerPose(c,height,1);rivalCars.push(c)}
 const rescue=createEmergency(pc,root,factory,lanes,makeRivalRoute),all=[...cars,...rivalCars,...rescue.units,rescue.suspect];for(const c of [...rescue.units,rescue.suspect])pose(c);let clock=0,incident=null;
 function step(dt,player,people=[]){if(!player)return;dt=clamp(dt,0,.1);
 clock+=dt;for(const c of all){if(c.unit){c.lights[0].enabled=Math.floor(clock*5)%2===0;c.lights[1].enabled=!c.lights[0].enabled;if(c.broken){c.speed=0;continue}}const L=length(c.route);if(c.wait>0){c.wait-=dt;c.speed=0;continue}const remaining=c.id?(c.stopD-c.d+L)%L:Infinity;
 if(c.id&&remaining<.35){c.d=(c.d+remaining)%L;c.wait=2.5;c.speed=0;c.visits++;c.stopIndex=(c.stopIndex+1)%c.route.marks.length;advanceStop(c,L);pose(c);trailerPose(c,height,dt);continue}
 const a=point(c.route,c.d),b=point(c.route,c.d+4),q=point(c.route,c.d+8),ang1=Math.atan2(b[0]-a[0],b[1]-a[1]),ang2=Math.atan2(q[0]-b[0],q[1]-b[1]),turn=Math.abs(Math.atan2(Math.sin(ang2-ang1),Math.cos(ang2-ang1)));let desired=Math.min(c.spec.cap,net.speedLimit(c.x,c.z)*c.temperament,Math.sqrt(2.4*remaining),Math.max(2.2,Math.sqrt(4.5/Math.max(.015,turn/4))));
 const look=Math.min(25,Math.max(9,c.speed*2+c.spec.l/2)),obstacles=[...all.filter(v=>v!==c),...people,player,{x:player.tx,z:player.tz}];
 for(const o of obstacles){if(Math.hypot(o.x-c.x,o.z-c.z)>look+8)continue;const other=Number.isFinite(o.rank),same=other&&Math.cos(o.yaw-c.yaw)>.45;
 if(other&&!same&&c.rank<o.rank)continue;
 for(let d=1;d<=look;d+=1.5){const p=point(c.route,c.d+d),width=(c.spec.w+(o.spec?.w??.8))*.5+.25;let hit=Math.hypot(o.x-p[0],o.z-p[1])<width;
 if(!hit&&o.trailer)hit=Math.hypot(o.trailer.x-p[0],o.trailer.z-p[1])<width+1.2;
 if(hit){const clearance=c.spec.l/2+(o.spec?.l??1)*.30+1;desired=Math.min(desired,Math.max(0,(d-clearance)*.85));break}}}
 c.speed+=clamp(desired-c.speed,-6*dt,c.spec.acc*dt);const travel=Math.min(remaining,Math.max(0,c.speed*dt));c.d=(c.d+travel)%L;pose(c);trailerPose(c,height,dt)}}
 return {step,cars:all,rivals:rivalCars,units:rescue.units,suspect:rescue.suspect,startIncident(unit){if(incident)return null;incident=rescue.units.find(c=>c.unit===unit);if(!incident)return null;incident.broken=true;incident.speed=0;return incident},incidentTarget(){return incident?{x:incident.x,z:incident.z,label:incident.name+' – havari'}:null},endIncident(){if(incident)incident.broken=false;incident=null},obstacles:(x,z)=>{const out=[];function add(v,w,l,yaw){if(Math.hypot(x-v.x,z-v.z)>17)return;out.push({x:v.x,z:v.z,hx:w/2*Math.abs(Math.cos(yaw))+l/2*Math.abs(Math.sin(yaw)),hz:l/2*Math.abs(Math.cos(yaw))+w/2*Math.abs(Math.sin(yaw))})}for(const c of all){add(c,c.spec.w,c.spec.l,c.yaw);if(c.trailer)add(c.trailer,c.trailer.width,c.trailer.spec.l,c.trailer.yaw)}return out}};
}
