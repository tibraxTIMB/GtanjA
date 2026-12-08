import assert from 'node:assert/strict';
import {makeNetwork,nodes,waterInfo} from './town-plan-19.mjs';
import {makeLanes} from './junctions-10.mjs';
import {roadDesign} from './road-design-19.mjs';
import {buildRoadSurface,bridgeDeck} from './road-surface-rx1.mjs';
const net=makeNetwork({engineering:true,junctionEngineering:true}),lanes=makeLanes(net,nodes),design=roadDesign(net,lanes,nodes),stats={};let checked=0;
for(const s of net.segments){const x=(s.a[0]+s.b[0])/2,z=(s.a[1]+s.b[1])/2;assert(design.pavementDistance(x,z)<=0);if(s.type!=='bridge')continue;const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],l=Math.hypot(dx,dz);if(!l)continue;for(const side of [-1,1]){const u=x+side*dz/l*(s.w/2+1.2),v=z-side*dx/l*(s.w/2+1.2);if(waterInfo(u,v)>=0||net.nearest(u,v)?.s.type!=='bridge')continue;assert(Math.abs(bridgeDeck(net,u,v)-net.roadHeight(u,v,'bridge'))<1e-8);checked++}}
buildRoadSurface({net,lanes,design,h:net.height,road:'road',shoulder:'verge',stats,add:(m,p,ix)=>{assert(p.every(Number.isFinite));for(let i=0;i<ix.length;i+=3){const [a,b,c]=ix.slice(i,i+3).map(k=>k*3);assert([a,b,c].every(k=>k>=0&&k+2<p.length));assert((p[b+2]-p[a+2])*(p[c]-p[a])-(p[b]-p[a])*(p[c+2]-p[a+2])>0)}}});
assert(checked>100);assert(stats.roadVertices<stats.roadRawVertices*.5);console.log('RX2 PASS',checked,stats);
