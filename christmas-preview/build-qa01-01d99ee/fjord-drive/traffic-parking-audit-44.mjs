import {boxes,penetration,rectangle,trailerState} from './traffic-flow-41.mjs';
// Non-destructive audit. No movement, re-routing or claims of optical validation.
export function auditParking(cars,point,obstaclesAt,onSurface=()=>true){
 const results=[];for(const c of cars){for(const mark of c.route.marks.filter(m=>m.parked)){let samples=0,contacts=0,offSurface=0,peak=0,first=null,vehicle={...c,trailer:c.trailer?{...c.trailer,yaw:NaN,ax:NaN,az:NaN}:null};
 for(let d=mark.d-50;d<=mark.d+50;d+=.5){const q=point(c.route,d),a=point(c.route,d-.35),b=point(c.route,d+.35),next={...vehicle,x:q[0],z:q[1],yaw:Math.atan2(b[0]-a[0],b[1]-a[1])};next.trailer=trailerState(vehicle,next,.2);vehicle=next;if(d<mark.d-40)continue;samples++;let hit=0,bad=false;for(const shape of boxes(vehicle)){for(const o of obstaclesAt(shape.x,shape.z)){hit=Math.max(hit,penetration(shape,rectangle(o.x,o.z,o.yaw??0,2*o.hx,2*o.hz)))}for(const side of [-1,1])for(const end of [-1,1]){const x=shape.x+shape.r[0]*shape.w*.5*side+shape.f[0]*shape.l*.5*end,z=shape.z+shape.r[1]*shape.w*.5*side+shape.f[1]*shape.l*.5*end;if(!onSurface(x,z))bad=true}}
 if(hit>.01){contacts++;peak=Math.max(peak,hit);if(!first)first={x:next.x,z:next.z,relative:d-mark.d}}if(bad)offSurface++}
 results.push({name:c.name,rank:c.rank,site:mark.name,samples,contacts,offSurface,peak,first,clear:contacts===0&&offSurface===0})}}
 return {routes:results.length,clear:results.filter(r=>r.clear).length,contactRoutes:results.filter(r=>r.contacts).length,offSurfaceRoutes:results.filter(r=>r.offSurface).length,results}}
