// LANDSKAP L1: continuous visual biomes; physical terrain and mission geometry stay unchanged.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function landscapeField(x,z){
 return clamp(.5+.22*Math.sin(x/73+Math.sin(z/123))+.17*Math.cos(z/61-x/111)+.11*Math.sin((x+z)/37));
}
export function terrainTint(x,z,height,shore){
 const n=landscapeField(x,z),coast=1-smooth(3,24,shore),hill=smooth(18,53,height),grove=smooth(.44,.76,n)*(.45+.55*hill);
 let rgb=mix([133,170,88],[77,115,62],grove);
 rgb=mix(rgb,[146,155,107],coast*.65);
 rgb=mix(rgb,[119,127,110],smooth(49,75,height)*(.32+.38*n));
 if(shore<0)rgb=mix(rgb,[117,129,113],smooth(0,10,-shore));
 return [...rgb.map(v=>Math.round(clamp(v,0,255))),255];
}
export function openView(x,z){
 // Unmarked landscape openings near existing viewpoints, not new mission targets.
 return [[-520,-220,43],[-95,460,34],[300,540,37],[-360,590,48]].some(([a,b,r])=>Math.hypot(x-a,z-b)<r);
}
export function forestPlan({bounds,at,waterInfo,clear,nearest,limit=1000,attempts=3600,seed=38721}){
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const sites=[],cells=new Map(),key=(x,z)=>Math.floor(x/7)+','+Math.floor(z/7);
 for(let i=0;i<attempts&&sites.length<limit;i++){
 const x=bounds.minX+10+rnd()*(bounds.maxX-bounds.minX-20),z=bounds.minZ+10+rnd()*(bounds.maxZ-bounds.minZ-20),n=landscapeField(x,z),a=rnd(),b=rnd(),c=rnd();
 if(waterInfo(x,z)<7||openView(x,z)||x>140&&x<360&&z>-185&&z<145)continue;
 const road=nearest(x,z),height=at(x,z),dist=road?.d??Infinity;
 if(road&&dist<road.s.w/2+5.5||a>smooth(.25,.80,n)*.82+.10)continue;
 const kind=height>43||n>.65&&b>.36?'pine':b>.42?'birch':'broadleaf',H=(kind==='pine'?5.2:kind==='birch'?3.4:3.7)+c*(kind==='pine'?6:4.2),r=H*(kind==='broadleaf'?.31:kind==='pine'?.21:.24);
 if(!clear(x,z,Math.max(2.5,r+.45)))continue;
 let clash=false;for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const k=(Math.floor(x/7)+u)+','+(Math.floor(z/7)+v);if((cells.get(k)??[]).some(q=>Math.hypot(x-q.x,z-q.z)<Math.max(3.4,(r+q.r)*.80)))clash=true}
 if(clash)continue;const q={x,z,height,H,r,kind,detail:dist<38,phase:b*6.28};sites.push(q);const k=key(x,z);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(q);
 }return sites;
}
