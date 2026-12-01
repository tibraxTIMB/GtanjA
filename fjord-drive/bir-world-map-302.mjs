import {site,stations,isPublic} from './bir-20.mjs';
export function birSiteMap(width,height){
 const pad=Math.max(8,Math.min(width,height)*.08),scale=Math.min((width-2*pad)/(site.maxX-site.minX),(height-2*pad)/(site.maxZ-site.minZ));
 const ox=(width-(site.maxX-site.minX)*scale)/2,oy=(height-(site.maxZ-site.minZ)*scale)/2;
 const point=(x,z)=>({x:ox+(x-site.minX)*scale,y:oy+(z-site.minZ)*scale});
 return {scale,point,gate:point(site.gateX,site.gateZ),stations:stations.map((s,i)=>({...s,number:i+1,...{screen:point(s.x,s.z)}}))};
}
export function nextBirStops(cargo){
 const ids=new Set(cargo.map(o=>o.sort).filter(Boolean));return stations.filter(s=>ids.has(s.id));
}
export function paintBirMap(ctx,width,height,player,targetId){
 const map=birSiteMap(width,height),p=map.point;ctx.clearRect(0,0,width,height);ctx.fillStyle='#132820';ctx.fillRect(0,0,width,height);
 const a=p(site.minX,site.minZ),b=p(site.maxX,site.maxZ);ctx.strokeStyle='#a7c3ab';ctx.lineWidth=1;ctx.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y);
 // Public lanes only: raster derived from existing isPublic, not guessed road connectivity.
 ctx.fillStyle='#44534d';const step=3;for(let x=site.minX;x<site.maxX;x+=step)for(let z=site.minZ;z<site.maxZ;z+=step){if(isPublic(x+step/2,z+step/2)){const q=p(x,z);ctx.fillRect(q.x,q.y,step*map.scale,step*map.scale)}}
 for(const s of map.stations){const q=s.screen;ctx.beginPath();ctx.arc(q.x,q.y,s.id===targetId?8:6,0,Math.PI*2);ctx.fillStyle=s.id===targetId?'#ffd16a':s.free?'#8ebda2':'#dbe3dc';ctx.fill();ctx.fillStyle='#11251c';ctx.font='bold 9px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(s.number),q.x,q.y)}
 ctx.fillStyle='#ffd16a';ctx.fillRect(map.gate.x-5,map.gate.y-3,10,6);
 if(player&&Number.isFinite(player.x)&&Number.isFinite(player.z)){const q=p(player.x,player.z);ctx.save();ctx.translate(q.x,q.y);ctx.rotate(Math.PI-player.yaw);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,5);ctx.lineTo(0,3);ctx.lineTo(-5,5);ctx.closePath();ctx.fill();ctx.restore()}
 return map;
}
