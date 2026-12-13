// Fictional fjord town. Metres, not a real place reconstruction.
export const nodes={west:[-570,0],factory:[-310,0],works:[-120,0],rW:[-24,0],rE:[24,0],rS:[0,-24],rN:[0,24],town:[155,0],quay:[325,0],south:[155,-180],harbour:[325,-180],homes:[-120,-180],hill:[-310,-180],view:[-520,-220],north:[155,135],shore:[325,135],cross:[155,340],high:[300,340],ridge:[300,540],upper:[90,590],lakeEast:[-95,340],lakeSouth:[-95,135],lakeNorth:[-95,535],farm:[-360,590],westLake:[-590,340],westBank:[-570,135],yard:[-310,135],yardEast:[-180,135],park:[-180,65],birGate:[-370,-45],birIn:[-500,-45],birBack:[-500,-145],birOut:[-370,-145],eastSouth:[665,-150],eastNorth:[665,125],driveway:[-95,-215],fallsView:[-95,460],civicNorth:[72,0],civicSouth:[72,-180],birJ:[-370,0]};
export const links=[
 ['west','birJ',[],10],['birJ','factory',[],10],['factory','works',[],10],['works','rW',[],10],['rE','civicNorth',[],10],['civicNorth','town',[],10],['town','quay',[],10],['rS','homes',[[0,-65],[-70,-95],[-120,-130]],8],['rN','lakeSouth',[[0,60],[-65,76],[-95,105]],9],['town','north',[],10],['quay','shore',[],9],['north','shore',[],9],['town','south',[],9],['quay','harbour',[],9],['south','harbour',[],9],['south','civicSouth',[],8],['civicSouth','homes',[],8],['civicNorth','civicSouth',[],8],['homes','hill',[],8],['hill','view',[[-380,-200],[-450,-218]],10,'tunnel'],['view','west',[[-610,-180],[-630,-70]],8],['hill','factory',[[-335,-90]],8],['factory','yard',[],10],['yard','yardEast',[],10],['yardEast','lakeSouth',[],10],['yardEast','park',[],8],['park','works',[],8],['west','westBank',[],9],['westBank','yard',[],9],['lakeSouth','north',[],9],['north','cross',[],10,'bridge'],['lakeSouth','lakeEast',[],9,'bridge'],['cross','lakeEast',[],9],['cross','high',[],9],['shore','high',[[325,175],[325,285]],9,'bridge'],['high','ridge',[[365,380],[365,450]],8],['ridge','upper',[[235,580],[170,555]],8],['upper','cross',[[80,520],[100,420]],8],['upper','lakeNorth',[],8],['lakeEast','fallsView',[],7],['fallsView','lakeNorth',[],7],['lakeNorth','farm',[[-180,570],[-265,580]],8],['farm','westLake',[[-520,580],[-590,480]],8],['westLake','westBank',[[-645,265],[-640,180]],8],['birJ','birGate',[],8],['birGate','birIn',[],9],['birIn','birBack',[],9],['birBack','birOut',[],9],['birOut','birGate',[],9],['homes','driveway',[],4.8,'private'],['harbour','eastSouth',[[420,-210],[550,-205]],10,'bridge'],['eastSouth','eastNorth',[[690,-40],[690,55]],9],['eastNorth','shore',[[555,150],[435,150]],10,'bridge']];
export const civicSites=[{id:'health',label:'Helsesenter',x:112,z:-37,w:38,d:34,access:[72,-37]},{id:'church',label:'Kyrkje',x:36,z:-65,w:28,d:36,access:[72,-65]},{id:'school',label:'Skule',x:24,z:-137,w:42,d:32,access:[72,-137]},{id:'club',label:'Klubbhus',x:115,z:-77,w:26,d:14,access:[72,-77]},{id:'sport',label:'Idrettsplass',x:114,z:-128,w:50,d:76,access:[72,-128]}];
export const destinations=[...civicSites.map(s=>({x:s.access[0],z:s.access[1],label:s.label})),{x:155,z:0,label:'Sentrum'},{x:325,z:-180,label:'Hamna'},{x:-310,z:135,label:'Industriparken'},{x:-455,z:-45,label:'BIR'},{x:-520,z:-220,label:'Utsikta'},{x:300,z:540,label:'Høgda'},{x:-360,z:590,label:'Gardane'},{x:665,z:-150,label:'Fjordbrua'},{x:-95,z:460,label:'Fossen'}];
export const spawn={x:-100,z:0,yaw:Math.PI/2};
export const bounds={minX:-710,maxX:750,minZ:-320,maxZ:700};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function waterInfo(x,z){const shore=405+20*Math.sin(z/105)+15*Math.sin(z/43),lake=(Math.hypot((x+345)/200,(z-355)/150)-1)*150,channel=Math.max(Math.abs(z-(230+5*Math.sin(x/75)))-18,-(x+260),x-440);const east=615+12*Math.sin(z/88);return Math.min(Math.max(shore-x,x-east),lake,channel)}
export function ground(x,z){const d=waterInfo(x,z);if(d<0)return Math.max(-12,d*.45);const inland=clamp(d/35,0,1),bell=(x,z,a,b,u,v)=>Math.exp(-(((x-a)/u)**2+((z-b)/v)**2));return (2.4+60*bell(x,z,260,570,175,200)+48*bell(x,z,-550,-220,220,165)+27*bell(x,z,-320,-230,260,150)+2.3*Math.sin(x/110)**2+1.5*Math.sin(z/95)**2)*inland}
export function samplePath(points){const out=[];for(let i=0;i<points.length-1;i++){const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)],n=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/3));for(let j=0;j<n;j++){const t=j/n;out.push([0,1].map(k=>.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t)))}}out.push(points.at(-1));return out}
export function makeNetwork(){
 const paths=links.map(([a,b,via,w,type])=>({a,b,w:type==='private'?4.8:type==='bridge'||type==='tunnel'?10:w>=9?9.2:6.8,type,points:samplePath([nodes[a],...via,nodes[b]])}));
 paths.push({a:'rW',b:'rE',w:9,type:'ring',points:Array.from({length:97},(_,i)=>[24*Math.cos(i*Math.PI/48),24*Math.sin(i*Math.PI/48)])});
 // Shared node elevations and grade-limited road engineering.
 const elevations=Object.fromEntries(Object.entries(nodes).map(([n,[x,z]])=>[n,ground(x,z)]));
 const roundY=ground(0,0);for(const n of ['rW','rE','rS','rN'])elevations[n]=roundY;
 for(const p of paths){p.chain=[0];for(let i=1;i<p.points.length;i++)p.chain.push(p.chain.at(-1)+Math.hypot(p.points[i][0]-p.points[i-1][0],p.points[i][1]-p.points[i-1][1]));}
 const grade=.12;
 for(let j=0;j<20;j++)for(const p of paths){const cap=p.chain.at(-1)*grade;if(elevations[p.a]>elevations[p.b]+cap)elevations[p.a]=elevations[p.b]+cap;if(elevations[p.b]>elevations[p.a]+cap)elevations[p.b]=elevations[p.a]+cap}
 const segments=[];for(const p of paths){const len=p.chain.at(-1),y0=elevations[p.a],y1=elevations[p.b];
 const y=p.points.map(([x,z],i)=>{const d=p.chain[i],base=ground(x,z),raw=p.type==='ring'?roundY:p.type==='bridge'?Math.max(8,base):p.type==='tunnel'?y0+(y1-y0)*d/len:base;return clamp(raw,Math.max(y0-grade*d,y1-grade*(len-d)),Math.min(y0+grade*d,y1+grade*(len-d)))});
 y[0]=y0;y[y.length-1]=y1;
 for(let i=1;i<y.length;i++){const d=(p.chain[i]-p.chain[i-1])*grade;y[i]=clamp(y[i],y[i-1]-d,y[i-1]+d)}
 y[y.length-1]=y1;for(let i=y.length-2;i>=0;i--){const d=(p.chain[i+1]-p.chain[i])*grade;y[i]=clamp(y[i],y[i+1]-d,y[i+1]+d)}
 p.elevations=y;
 for(let i=1;i<p.points.length;i++)segments.push({a:p.points[i-1],b:p.points[i],ya:y[i-1],yb:y[i],w:p.w,width:p.w,s:'asphalt',type:p.type});}
 const bins=new Map(),cell=40,key=(a,b)=>a+','+b;
 for(const s of segments)for(let i=Math.floor((Math.min(s.a[0],s.b[0])-35)/cell);i<=Math.floor((Math.max(s.a[0],s.b[0])+35)/cell);i++)for(let j=Math.floor((Math.min(s.a[1],s.b[1])-35)/cell);j<=Math.floor((Math.max(s.a[1],s.b[1])+35)/cell);j++){const k=key(i,j);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(s)}
 function nearest(x,z,type=null){let best=null;for(const s of bins.get(key(Math.floor(x/cell),Math.floor(z/cell)))??[]){if(type!==null&&s.type!==type)continue;const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=clamp(((x-s.a[0])*dx+(z-s.a[1])*dz)/(dx*dx+dz*dz||1),0,1),a=s.a[0]+t*dx,b=s.a[1]+t*dz,d=Math.hypot(x-a,z-b);if(!best||d<best.d-1e-8||Math.abs(d-best.d)<1e-8&&s.w>best.s.w)best={s,d,x:a,z:b,y:s.ya+(s.yb-s.ya)*t}}return best}
 function roadHeight(x,z,type){return nearest(x,z,type??null)?.y??ground(x,z)}
 function terrain(x,z){const g=ground(x,z),n=nearest(x,z);if(!n||n.s.type==='bridge'&&waterInfo(x,z)<1)return g;const blend=clamp((n.s.w/2+18-n.d)/16,0,1);return g+(n.y-g)*blend}
 function tunnelAt(x,z){const n=nearest(x,z,'tunnel');return !!n&&n.d<n.s.w/2+1}
 function speedLimit(x,z){const n=nearest(x,z);if(x>-515&&x<-355&&z>-160&&z<-35)return 20/3.6;if(!n||n.d>n.s.w/2+.3)return 10;return (n.s.type==='ring'?28:n.s.type==='private'?25:n.s.w>=9?65:40)/3.6}
 function height(x,z){const n=nearest(x,z);return n&&n.d<n.s.w/2+1?n.y:terrain(x,z)}
 function isRoad(x,z){const n=nearest(x,z);return !!n&&n.d<=n.s.w/2+.3}
 function wet(x,z){return waterInfo(x,z)<-.7&&!(isRoad(x,z)&&nearest(x,z)?.s.type==='bridge')}
 return {paths,segments,nearest,height,terrain,isRoad,wet,roadHeight,tunnelAt,speedLimit,nearSegments:(x,z)=>bins.get(key(Math.floor(x/cell),Math.floor(z/cell)))??[]};
}
