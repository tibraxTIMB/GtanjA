import {site,stations,isPublic} from './bir-20.mjs?v=birfix1';
export function birSiteMap(width,height){
 const pad=Math.max(8,Math.min(width,height)*.08),scale=Math.min((width-2*pad)/(site.maxX-site.minX),(height-2*pad)/(site.maxZ-site.minZ));
 const ox=(width-(site.maxX-site.minX)*scale)/2,oy=(height-(site.maxZ-site.minZ)*scale)/2;
 const point=(x,z)=>({x:ox+(x-site.minX)*scale,y:oy+(z-site.minZ)*scale});
 return {scale,point,gate:point(site.gateX,site.gateZ),stations:stations.map((s,i)=>({...s,number:i+1,...{screen:point(s.x,s.z)}}))};
}
export function nextBirStops(cargo){
 const ids=new Set(cargo.map(o=>o.sort).filter(Boolean));return stations.filter(s=>ids.has(s.id));
}
export function paintBirMap(ctx,width,height,player,targetId,paths=[],route=null){
 const map=birSiteMap(width,height),p=map.point;ctx.clearRect(0,0,width,height);ctx.fillStyle='#132820';ctx.fillRect(0,0,width,height);
 const a=p(site.minX,site.minZ),b=p(site.maxX,site.maxZ);ctx.strokeStyle='#a7c3ab';ctx.lineWidth=1;ctx.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y);
 const rect=(x,z,w,h,color)=>{const q=p(x,z);ctx.fillStyle=color;ctx.fillRect(q.x,q.y,w*map.scale,h*map.scale)};
 rect(-503,-148,136,108,'#33413b');rect(-478,-115.5,76,27,'#718078');rect(-503,-48,111,8,'#6d453a');
 for(const s of stations.slice(5))rect(s.x-5.25,-59,10.5,8,'#718078');
 for(const path of paths.filter(v=>v.type==='bir'||v.a==='birJ'&&v.b==='birGate')){
  ctx.beginPath();for(const [i,v] of path.points.entries()){const q=p(...v);if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y)}ctx.strokeStyle='#9bada3';ctx.lineWidth=Math.max(2,(path.w??9)*map.scale);ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
  if(path.type==='bir')for(let i=5;i<path.points.length-2;i+=10){const v=path.points[i],u=path.points[i+1],q=p(...v);ctx.save();ctx.translate(q.x,q.y);ctx.rotate(Math.atan2(u[1]-v[1],u[0]-v[0]));ctx.fillStyle='#f4f6ee';ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-3,-2.5);ctx.lineTo(-3,2.5);ctx.closePath();ctx.fill();ctx.restore()}
 }
 if(route?.points?.length>1){ctx.strokeStyle='#ffd16a';ctx.lineWidth=3;ctx.beginPath();for(const [i,v] of route.points.entries()){const q=p(v.x,v.z);if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y)}ctx.stroke()}
 for(const s of map.stations){if(s.id===targetId){const a=p(s.x-6.9,s.z<-100?-139:-81),b=p(s.x+6.9,s.z<-100?-119:-61);ctx.fillStyle='#ffd16a32';ctx.fillRect(a.x,a.y,b.x-a.x,b.y-a.y);ctx.strokeStyle='#ffd16a';ctx.lineWidth=1;ctx.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y)}const q=s.screen;ctx.beginPath();ctx.arc(q.x,q.y,s.id===targetId?Math.max(8,width/36):Math.max(6,width/46),0,Math.PI*2);ctx.fillStyle=s.id===targetId?'#ffd16a':s.free?'#8ebda2':'#dbe3dc';ctx.fill();ctx.fillStyle='#11251c';ctx.font='bold '+Math.max(9,Math.round(width/24))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(s.number),q.x,q.y)}
 ctx.fillStyle='#ffd16a';ctx.fillRect(map.gate.x-5,map.gate.y-3,10,6);if(targetId==='bir-exit'){ctx.beginPath();ctx.arc(map.gate.x,map.gate.y,9,0,Math.PI*2);ctx.strokeStyle='#fff0a9';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff0a9';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillText('UT',map.gate.x,map.gate.y-12)}
 if(player&&Number.isFinite(player.x)&&Number.isFinite(player.z)){const q=p(player.x,player.z);ctx.save();ctx.translate(q.x,q.y);ctx.rotate(Math.PI-player.yaw);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,5);ctx.lineTo(0,3);ctx.lineTo(-5,5);ctx.closePath();ctx.fill();ctx.restore()}
 return map;
}
