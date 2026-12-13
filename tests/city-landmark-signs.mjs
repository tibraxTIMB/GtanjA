import assert from 'node:assert/strict';
import {buildCityFacilities} from '../preview-ow3/city-build-28.mjs';
import {facilities} from '../preview-ow3/city-sites-27.mjs';

const titles=[], plaques=[], canvas={};
canvas.getContext=()=>({
  fillRect(){},strokeRect(){},measureText(s){return {width:s.length*31}},
  fillText(text,x,y){titles.push({text,x,y});}
});
// A minimal scene adapter checks generated plaque mesh coordinates and UVs, not visual rendering.
globalThis.document={createElement(){return canvas}};
const nop=()=>{};
const stats={};
buildCityFacilities({
  pc:{Texture:class{setSource(){}},PIXELFORMAT_RGBA8:1}, app:{},
  net:{paths:[],nearest:()=>null}, design:{}, box:nop,cone:nop,
  mat(name){return {name,update(){}}}, at:()=>0,h:()=>0,occupy:nop,clear:()=>false,
  add(material,points,indices,uv){
    if(material?.name==='City signs 27')plaques.push({points,indices,uv});
  },
  stats,buildings:[],waterInfo:()=>-4,parking:{intersects:()=>false},materials:{},
});
assert.equal(stats.facilities,facilities.length);
assert(titles.some(({text})=>text==='PIMPMYTRAILER'));
assert(titles.every(({x,y})=>x>=0&&x<canvas.width&&y>=0&&y<canvas.height),'all labels must fit the atlas');
assert(plaques.every(({uv})=>uv.every(v=>v>=0&&v<=1)),'sign UVs must never wrap to a different label');
const large=plaques.filter(({points:p})=>Math.abs(Math.hypot(p[3]-p[0],p[5]-p[2])-8)<1e-5&&Math.abs(p[7]-p[4]-1.38)<1e-5);
assert.equal(large.length,14,'seven landmarks each get two 8 m entrance faces');
for (let n=0;n<large.length;n+=2){
  const a=large[n],b=large[n+1];
  assert.deepEqual(a.uv,b.uv,'face and back show the same label');
  assert(Math.hypot((a.points[3]-a.points[0])+(b.points[3]-b.points[0]),(a.points[5]-a.points[2])+(b.points[5]-b.points[2]))<1e-5,'reverse face must have opposite winding');
}
console.log('City landmark meshes: 7 two-sided entrances, all label textures in bounds');
