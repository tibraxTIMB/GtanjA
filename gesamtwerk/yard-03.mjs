import {animalCrossing} from './academy-hazard-226.mjs';
import {stages,courseObstacles,courseStructures} from './parking-academy-37.mjs';
// Dedicated parking yard with visible obstacles and stage-specific markings.
export function buildParkingYard(pc,app){
 const root=new pc.Entity('Back That Ass Up — academy');app.root.addChild(root);
 function mat(rgb){const m=new pc.StandardMaterial();m.diffuse.set(...rgb);m.update();return m}
 const asphalt=mat([.25,.27,.29]),white=mat([.96,.96,.9]),orange=mat([1,.49,.06]),dark=mat([.18,.20,.22]),concrete=mat([.56,.58,.57]),green=mat([.20,.44,.25]),red=mat([.62,.15,.08]),metal=mat([.64,.66,.67]);
 // Repeatable fine-grain asphalt and rough concrete: purely visual, never collision geometry.
 function pavementTexture(material,tileX,tileY,base,spread,seed){
  if(typeof document==='undefined'||!pc.Texture)return;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const image=ctx.createImageData(256,256);let state=seed>>>0;
  for(let i=0;i<image.data.length;i+=4){state=(Math.imul(state,1664525)+1013904223)>>>0;const n=(state/4294967296-.5)*spread;image.data[i]=base[0]+n;image.data[i+1]=base[1]+n;image.data[i+2]=base[2]+n;image.data[i+3]=255}
  ctx.putImageData(image,0,0);
  const tex=new pc.Texture(app.graphicsDevice,{width:256,height:256,mipmaps:true,addressU:pc.ADDRESS_REPEAT,addressV:pc.ADDRESS_REPEAT});tex.setSource(canvas);
  material.diffuse.set(1,1,1);material.diffuseMap=tex;material.diffuseMapTiling.set(tileX,tileY);material.gloss=.10;material.update();
 }
 pavementTexture(asphalt,28,21,[67,70,72],36,314159);
 pavementTexture(concrete,4,2,[146,148,145],20,1847);
 const yellow=mat([.90,.75,.27]),paint=mat([.82,.83,.78]),joint=mat([.12,.14,.15]);
 const obstacles=[];
 function box(name,x,y,z,w,h,d,m,parent=root,type='box'){const e=new pc.Entity(name);parent.addChild(e);e.addComponent('render',{type});e.render.material=m;e.setLocalPosition(x,y,z);e.setLocalScale(w,h,d);return e}
 box('Yard',0,-.08,0,76,.16,56,asphalt);box('Surrounding ground',0,-.25,0,100,.2,90,green);
 // Perimeter paint and drainage outside the manoeuvre envelope; no change to obstacles.
 for(const side of [-1,1]){box('Perimeter edge line',side*35.7,.006,0,.10,.012,53,paint);box('Drainage channel',side*36.8,.004,0,.20,.008,53,joint);for(let z=-24;z<=24;z+=4){box('Drain grate',side*36.8,.012,z,.31,.016,.55,metal);for(let k=0;k<5;k++)box('Drain slot',side*36.8,.022,z-.20+k*.10,.27,.004,.025,joint)}}
 for(const [x,z,w,d] of [[-38,0,.4,56],[38,0,.4,56],[0,28,76,.4],[0,-28,76,.4]]){box('Yard wall',x,.5,z,w,1,d,concrete);obstacles.push({x,z,hx:w/2,hz:d/2})}
 for(const x of [-24,-14,14,24]){box('Storage container',x,1.3,21,7,2.6,8,x<0?red:dark);obstacles.push({x,z:21,hx:3.5,hz:4});for(let i=0;i<8;i++)box('Container ribs',x-3+i*.85,1.3,16.96,.07,2.35,.06,metal)}
 for(let x=-32;x<=32;x+=8){box('Bay marking',x,.016,18,.12,.026,12,white);box('Bay end',x+4,.016,24,8,.026,.12,white)}
 // Technical training yard: realistic details remain outside the vehicle envelope.
 for(const x of [-32,-16,0,16,32]){box('Perimeter post',x,1.8,27.8,.12,3.6,.12,metal);box('Yard lamp housing',x,3.62,27.6,.48,.16,.35,dark);box('Lamp lens',x,3.53,27.6,.39,.025,.28,white)}
 for(const x of [-24,-14,14,24]){for(const side of [-1,1]){box('Container corner casting',x+side*3.43,2.49,17.06,.16,.16,.12,metal);box('Container locking rod',x+side*1.45,1.29,16.91,.075,2.31,.065,metal);box('Latch handle',x+side*1.45,1.18,16.85,.30,.065,.08,metal)}}
 const goal=new pc.Entity('Target bay');root.addChild(goal);const stripes=[box('Left marking',0,.024,0,.13,.03,1,paint,goal),box('Right marking',0,.024,0,.13,.03,1,paint,goal),box('End marking',0,.024,0,1,.03,.13,yellow,goal),box('Entry marking',0,.024,0,1,.03,.13,white,goal)];
 const posts=[-1,1].map(s=>box('Target bollard',s*2,.40,2.6,.22,.8,.22,yellow,goal));const fixedCount=obstacles.length,cones=new pc.Entity('Course obstacles');root.addChild(cones);
 let hazard=null,animal=null,animalLegs=[],animalWalk=0;
 const wool=mat([.88,.86,.76]),animalDark=mat([.28,.27,.24]);
 function buildAnimal(){const e=new pc.Entity('Training sheep');cones.addChild(e);box('Wool',0,.63,0,.52,.54,.95,wool,e,'sphere');box('Head',0,.74,.56,.31,.31,.33,animalDark,e,'sphere');for(const x of [-.14,.14])box('Ear',x,.80,.62,.22,.09,.12,animalDark,e,'sphere');animalLegs=[];for(const x of [-.16,.16])for(const z of [-.29,.29])animalLegs.push(box('Leg',x,.27,z,.10,.48,.11,animalDark,e));e.setLocalEulerAngles(0,90,0);return e}
 function stepHazards(dt,p){if(!hazard)return;const before=hazard.obstacle.x;hazard.step(dt,p);const moved=hazard.obstacle.x-before;animalWalk+=moved*12;animal.setLocalPosition(hazard.obstacle.x,0,hazard.obstacle.z);for(const [i,l] of animalLegs.entries())l.setLocalEulerAngles(moved>0?Math.sin(animalWalk+i*Math.PI/2)*15:0,0,0)}
 function setStage(stage){const [x,z,yaw]=stage.goal;goal.setLocalPosition(x,0,z);goal.setLocalEulerAngles(0,yaw*180/Math.PI,0);for(let i=0;i<2;i++){stripes[i].setLocalPosition((i?1:-1)*stage.width/2,.024,0);stripes[i].setLocalScale(.13,.03,stage.length)}for(let i=2;i<4;i++){stripes[i].setLocalPosition(0,.024,(i===2?-1:1)*stage.length/2);stripes[i].setLocalScale(stage.width,.03,.13)}obstacles.length=fixedCount;for(const child of [...cones.children])child.destroy();for(const o of (Array.isArray(stage.segments)?courseObstacles(stage,Math.max(0,stages.indexOf(stage))):[])){box('Cone base',o.x,.035,o.z,.36,.07,.36,dark,cones);box('Course cone',o.x,.32,o.z,.27,.57,.27,orange,cones,'cone');box('Reflective band',o.x,.30,o.z,.14,.085,.14,white,cones,'cylinder');obstacles.push(o)}for(const o of (Array.isArray(stage.segments)?courseStructures(stage,Math.max(0,stages.indexOf(stage))):[])){const e=box('Practice bay wall',o.x,.55,o.z,o.hx*2,1.10,o.hz*2,concrete,cones);e.setLocalEulerAngles(0,o.yaw*180/Math.PI,0);obstacles.push(o)}posts.forEach((e,i)=>{const px=(i?1:-1)*(stage.width/2+.3),pz=-stage.length/2-.2;e.setLocalPosition(px,.4,pz);obstacles.push({x:x+px*Math.cos(yaw)+pz*Math.sin(yaw),z:z-px*Math.sin(yaw)+pz*Math.cos(yaw),hx:.11,hz:.11})});hazard=animalCrossing(stage.hazard);animal=null;if(hazard){animal=buildAnimal();animal.setLocalPosition(hazard.obstacle.x,0,hazard.obstacle.z);obstacles.push(hazard.obstacle);animalWalk=0}}
 return {root,obstacles,height:()=>0,isRoad:()=>true,surface:()=> 'asphalt',segments:[],setStage,stepHazards,get hazard(){return hazard}};
}
