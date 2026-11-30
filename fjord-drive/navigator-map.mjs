// Navigation follows the actual sampled road graph, never a straight line across water.
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function makeRouter(paths){
 const points=[],edges=[],keys=new Map();
 function vertex(p){const k=Math.round(p[0]*1000)+','+Math.round(p[1]*1000);if(!keys.has(k)){keys.set(k,points.length);points.push(p);edges.push([])}return keys.get(k)}
 function edge(a,b,speed,type){const length=dist(points[a],points[b]);if(length>.0001)edges[a].push({to:b,length,sec:length/(speed/3.6),type})}
 for(const path of paths){const ids=path.points.map(vertex),speed=path.type==='ring'?25:path.type==='private'?18:path.w>=9?49:30;for(let i=1;i<ids.length;i++){const a=ids[i-1],b=ids[i];if(path.type!=='ring')edge(a,b,speed,path.type);edge(b,a,speed,path.type)}}
 function nearest(p){let best=0,d=Infinity;for(let i=0;i<points.length;i++){const n=dist(p,points[i]);if(n<d){best=i;d=n}}return {id:best,d}}
 function route(from,to){
 const start=nearest(from),end=nearest(to),n=points.length,cost=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),heap=[];
 function push(id,c){let i=heap.length;heap.push([id,c]);while(i){const p=(i-1)>>1;if(heap[p][1]<=c)break;heap[i]=heap[p];i=p}heap[i]=[id,c]}
 function pop(){const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1][1]<heap[j][1])j++;if(heap[j][1]>=last[1])break;heap[i]=heap[j];i=j}heap[i]=last}return first}
 cost[start.id]=0;push(start.id,0);while(heap.length){const [id,c]=pop();if(c!==cost[id])continue;if(id===end.id)break;for(const e of edges[id]){const v=c+e.sec;if(v<cost[e.to]){cost[e.to]=v;prev[e.to]=id;push(e.to,v)}}}
 if(!Number.isFinite(cost[end.id]))return null;
 const ids=[];for(let i=end.id;i!==-1;i=prev[i])ids.push(i);ids.reverse();const line=ids.map(i=>points[i]);let metres=0;for(let i=1;i<line.length;i++)metres+=dist(line[i-1],line[i]);return {line,ids,metres,seconds:cost[end.id],snap:start.d};
 }
 return {points,edges,nearest,route};
}
export function nextInstruction(route,yaw){
 if(!route||route.line.length<2)return {text:'Ved målet',distance:0};
 const p=route.line;let distance=0,base=null,prev=p[0];
 for(let i=1;i<p.length;i++){const q=p[i],d=dist(prev,q);if(d<.01)continue;const heading=Math.atan2(q[0]-prev[0],q[1]-prev[1]);if(base===null){base=heading;if(Math.abs(wrap(heading-yaw))>2.1)return {text:'Snu når det er trygt',distance:0}}if(distance>5&&Math.abs(wrap(heading-base))>.55)return {text:wrap(heading-base)>0?'Sving venstre':'Sving høgre',distance:Math.round(distance)};distance+=d;prev=q;if(distance>115)break}
 return {text:'Følg vegen',distance:Math.round(Math.min(distance,100))};
}
export function createNavigation(world,waterInfo,ground,{onOpen,onClose,getPlayer,getDelivery}){
 const $=id=>document.getElementById(id),router=makeRouter(world.paths),bounds=world.bounds,mini=$('minimap'),full=$('cityMap'),overlay=$('mapPanel'),select=$('mapTarget');
 const W=bounds.maxX-bounds.minX,H=bounds.maxZ-bounds.minZ,base=document.createElement('canvas');base.width=730;base.height=Math.round(730*H/W);
 const b=base.getContext('2d'),sx=base.width/W,sy=base.height/H,xy=(x,z)=>[(x-bounds.minX)*sx,(z-bounds.minZ)*sy];
 const im=b.createImageData(base.width,base.height);for(let j=0;j<base.height;j++)for(let i=0;i<base.width;i++){const x=bounds.minX+i/sx,z=bounds.minZ+j/sy,d=waterInfo(x,z),h=ground(x,z),rgb=d<0?[47,100,120]:d<7?[120,145,119]:[85-h*.25,117-h*.32,79-h*.18];const k=(j*base.width+i)*4;for(let c=0;c<3;c++)im.data[k+c]=Math.max(0,Math.min(255,rgb[c]));im.data[k+3]=255}b.putImageData(im,0,0);
 const areas=[[-435,-95,130,100,'#b2a48d'],[-355,72,145,85,'#a5a69b'],[242,-15,140,235,'#b7afa1'],[72,-92,110,150,'#9fae8c'],[-220,-115,110,115,'#a9b697'],[255,450,140,150,'#a9b697']];
 for(const [x,z,w,d,c] of areas){const [a,y]=xy(x-w/2,z-d/2);b.fillStyle=c;b.fillRect(a,y,w*sx,d*sy)}
 for(const p of world.paths){b.beginPath();p.points.forEach(([x,z],i)=>{const [a,y]=xy(x,z);if(i)b.lineTo(a,y);else b.moveTo(a,y)});b.lineJoin='round';b.lineCap='round';b.strokeStyle='#38454b';b.lineWidth=p.w*sx+3;b.stroke();b.strokeStyle=p.type==='bridge'?'#d3c0a0':p.type==='tunnel'?'#a6b3bb':p.w>=9?'#f3e7cb':'#d2d9d5';b.lineWidth=Math.max(2,p.w*sx);b.setLineDash(p.type==='tunnel'?[5,3]:[]);b.stroke();b.setLineDash([])}
 const labels=[{x:-345,z:355,label:'INNSJØ'},{x:510,z:5,label:'FJORD'},{x:-220,z:-114,label:'BUSTAD VEST'},{x:285,z:460,label:'BUSTAD AUST'},{x:350,z:-72,label:'LEILEGHEITER'}];
 const destinations=world.destinations.map((q,i)=>({...q,index:i}));for(const d of destinations){const e=document.createElement('option');e.value=String(d.index);e.textContent=d.label;select.appendChild(e)}
 let chosen=null,current=null,last=null,lastTime=0,view=null,opened=false;
 function updateRoute(p,force=false){const delivery=getDelivery?.(),dest=chosen??delivery;if(!dest){current=null;last=null;return}const now=performance.now();if(!force&&last&&last.dest===dest.label&&dist([p.x,p.z],last.p)<10&&now-lastTime<1800)return;current=router.route([p.x,p.z],[dest.x,dest.z]);last={p:[p.x,p.z],dest:dest.label};lastTime=now}
 function draw(c,p,large){const r=c.getBoundingClientRect();if(!r.width||!r.height)return;const dpi=Math.min(2,window.devicePixelRatio||1),w=Math.round(r.width*dpi),h=Math.round(r.height*dpi);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const ctx=c.getContext('2d');ctx.setTransform(dpi,0,0,dpi,0,0);const cw=r.width,ch=r.height;ctx.fillStyle='#203440';ctx.fillRect(0,0,cw,ch);
 const scale=large?Math.min((cw-20)/W,(ch-20)/H):Math.min(cw,ch)/270,ox=large?cw/2-(bounds.minX+bounds.maxX)/2*scale:cw/2-p.x*scale,oy=large?ch/2-(bounds.minZ+bounds.maxZ)/2*scale:ch*.52-p.z*scale,project=(x,z)=>[ox+x*scale,oy+z*scale];if(large)view={ox,oy,scale};
 const [bx,by]=project(bounds.minX,bounds.minZ);ctx.drawImage(base,bx,by,W*scale,H*scale);
 if(current?.line.length>1){ctx.beginPath();current.line.forEach(([x,z],i)=>{const [a,b]=project(x,z);i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#193342';ctx.lineWidth=large?6:5;ctx.stroke();ctx.strokeStyle='#ffab48';ctx.lineWidth=large?3.6:3;ctx.stroke()}
 const dest=chosen??getDelivery?.();ctx.font=large?'600 11px system-ui':'600 9px system-ui';ctx.textBaseline='middle';
 const shown=large?[...destinations.filter(d=>d.label===dest?.label),...destinations.filter(d=>d.label!==dest?.label),...labels]:destinations.filter(d=>dist([d.x,d.z],[p.x,p.z])<125);const placed=[];
 for(const d of shown){const [x,y]=project(d.x,d.z);if(x<7||x>cw-7||y<7||y>ch-7)continue;const isDest=d.label===dest?.label;ctx.fillStyle=isDest?'#ffad48':d.index===undefined?'#e2e8de':'#f4f0e6';if(d.index!==undefined){ctx.beginPath();ctx.arc(x,y,isDest?5:3,0,Math.PI*2);ctx.fill()}const tw=ctx.measureText(d.label).width;let pos=null;for(const [xx,yy] of [[x+6,y-7],[x-tw-6,y-7],[x+6,y+11],[x-tw-6,y+11]]){if(xx<3||xx+tw>cw-3||yy<10||yy>ch-8||placed.some(p=>xx<p.x+p.w+3&&xx+tw>p.x-3&&Math.abs(yy-p.y)<13))continue;pos=[xx,yy];break}if(pos){placed.push({x:pos[0],y:pos[1],w:tw});ctx.lineWidth=3;ctx.strokeStyle='#23373de8';ctx.strokeText(d.label,...pos);ctx.fillText(d.label,...pos)}}
 if(Number.isFinite(p.tx)&&Number.isFinite(p.tz)){const [tx,tz]=project(p.tx,p.tz),[cx,cz]=project(p.x,p.z);ctx.strokeStyle='#a9e0e5';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cx,cz);ctx.lineTo(tx,tz);ctx.stroke();ctx.fillStyle='#80bcd4';ctx.fillRect(tx-3,tz-3,6,6)}const [px,py]=project(p.x,p.z);ctx.save();ctx.translate(px,py);ctx.rotate(Math.PI-p.yaw);ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(-6,7);ctx.lineTo(0,4);ctx.lineTo(6,7);ctx.closePath();ctx.fillStyle='#65e5f4';ctx.strokeStyle='#13242e';ctx.lineWidth=2;ctx.stroke();ctx.fill();ctx.restore();
 ctx.font='bold 11px system-ui';ctx.fillStyle='#fff';ctx.fillText('N ↑',9,12);if(large){const bar=100*scale;ctx.fillRect(12,ch-15,bar,2);ctx.fillText('100 m',12,ch-24)}
 }
 function tick(p){updateRoute(p);draw(mini,p,false);if(opened)draw(full,p,true);const dest=chosen??getDelivery?.(),ins=nextInstruction(current,p.yaw);$('navCue').textContent=dest&&current?(current.metres<8?'Framme: '+dest.label:ins.text+(ins.distance?' · '+ins.distance+' m':'')+' · '+Math.round(current.metres)+' m'):'Trykk for bykart';$('navCue').title=dest?.label??'';$('mapSummary').textContent=dest&&current?dest.label+' · '+Math.round(current.metres)+' m · ca. '+Math.max(1,Math.ceil(current.seconds/60))+' min':'Vel eit mål for å få køyrelinje';}
 function open(){if(opened||$('mapButton').disabled)return;opened=true;overlay.hidden=false;onOpen();tick(getPlayer());$('closeMap').focus()}
 function close(){if(!opened)return;opened=false;overlay.hidden=true;onClose();$('mapButton').focus()}
 function choose(i){chosen=destinations.find(d=>d.index===Number(i))??null;select.value=chosen?String(chosen.index):'';updateRoute(getPlayer(),true);tick(getPlayer())}
 $('mapButton').onclick=open;$('closeMap').onclick=close;$('clearRoute').onclick=()=>choose(-1);select.onchange=()=>choose(select.value===''?-1:select.value);
 full.addEventListener('click',e=>{if(!view)return;const r=full.getBoundingClientRect(),x=(e.clientX-r.left-view.ox)/view.scale,z=(e.clientY-r.top-view.oy)/view.scale;let d=null,best=45;for(const q of destinations){const n=dist([x,z],[q.x,q.z]);if(n<best){d=q;best=n}}if(d)choose(d.index)});
 addEventListener('resize',()=>{if(opened)tick(getPlayer())});addEventListener('keydown',e=>{if(opened&&e.code==='Escape'){e.stopImmediatePropagation();close()}},true);
 return {tick,open,close,choose,router,get opened(){return opened},get target(){return chosen?.label??null},get route(){return current}};
}
