import assert from 'node:assert/strict';import {clip,drivingCamera,arcadeClock,buildRoadSurface} from './road-surface-rx1.mjs';
const tri=[{x:0,z:0,d:-1},{x:0,z:2,d:1},{x:2,z:0,d:1}];assert(clip(tri,0).every(v=>v.d<=0));assert(clip(tri,0,false).every(v=>v.d>=0));
assert(drivingCamera(1).height<drivingCamera(0).height);assert(drivingCamera(1,0,true).height===drivingCamera(0).height);
assert(Math.abs(arcadeClock(1/60,1/60,true)*60-1.28)<1e-9);assert(arcadeClock(.1,2,true)<=.32);
const stats={},meshes=[];buildRoadSurface({net:{segments:[{a:[0,-12],b:[0,12],w:8}]},lanes:{turns:[]},design:{junctions:[],pavementDistance:(x,z)=>Math.max(Math.abs(x)-4,Math.abs(z)-12)},h:()=>0,add:(m,p,ix)=>meshes.push({m,p,ix}),road:'road',shoulder:'verge',stats});
assert(stats.roadSurfaceTriangles>0&&stats.vergeTriangles>0);for(const {p,ix} of meshes){assert(p.every(Number.isFinite));assert(ix.every(i=>i>=0&&i<p.length/3))}console.log('RX1 camera, arcade time and continuous mesh PASS');