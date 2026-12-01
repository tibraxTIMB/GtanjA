import {stages,courseObstacles,courseStructures} from './parking-academy-37.mjs';
// Dedicated parking yard with visible obstacles and stage-specific markings.
export function buildParkingYard(pc,app){
 const root=new pc.Entity('Back That Ass Up — academy');app.root.addChild(root);
 function mat(rgb){const m=new pc.StandardMaterial();m.diffuse.set(...rgb);m.update();return m}
 const asphalt=mat([.25,.27,.29]),white=mat([.96,.96,.9]),orange=mat([1,.49,.06]),dark=mat([.18,.20,.22]),concrete=mat([.56,.58,.57]),green=mat([.20,.44,.25]),red=mat([.62,.15,.08]),metal=mat([.64,.66,.67]);
 const obstacles=[];
 function box(name,x,y,z,w,h,d,m,parent=root,type='box'){const e=new pc.Entity(name);parent.addChild(e);e.addComponent('render',{type});e.render.material=m;e.setLocalPosition(x,y,z);e.setLocalScale(w,h,d);return e}
 box('Yard',0,-.08,0,76,.16,56,asphalt);box('Surrounding ground',0,-.25,0,100,.2,90,green);
 for(const [x,z,w,d] of [[-38,0,.4,56],[38,0,.4,56],[0,28,76,.4],[0,-28,76,.4]]){box('Yard wall',x,.5,z,w,1,d,concrete);obstacles.push({x,z,hx:w/2,hz:d/2})}
 for(const x of [-24,-14,14,24]){box('Storage container',x,1.3,21,7,2.6,8,x<0?red:dark);obstacles.push({x,z:21,hx:3.5,hz:4});for(let i=0;i<8;i++)box('Container ribs',x-3+i*.85,1.3,16.96,.07,2.35,.06,metal)}
 for(let x=-32;x<=32;x+=8){box('Bay marking',x,.016,18,.12,.026,12,white);box('Bay end',x+4,.016,24,8,.026,.12,white)}
 const goal=new pc.Entity('Target bay');root.addChild(goal);const stripes=[box('Left marking',0,.024,0,.13,.03,1,orange,goal),box('Right marking',0,.024,0,.13,.03,1,orange,goal),box('End marking',0,.024,0,1,.03,.13,orange,goal),box('Entry marking',0,.024,0,1,.03,.13,white,goal)];
 const posts=[-1,1].map(s=>box('Target bollard',s*2,.40,2.6,.22,.8,.22,orange,goal));const fixedCount=obstacles.length,cones=new pc.Entity('Course obstacles');root.addChild(cones);
 function setStage(stage){const [x,z,yaw]=stage.goal;goal.setLocalPosition(x,0,z);goal.setLocalEulerAngles(0,yaw*180/Math.PI,0);for(let i=0;i<2;i++){stripes[i].setLocalPosition((i?1:-1)*stage.width/2,.024,0);stripes[i].setLocalScale(.13,.03,stage.length)}for(let i=2;i<4;i++){stripes[i].setLocalPosition(0,.024,(i===2?-1:1)*stage.length/2);stripes[i].setLocalScale(stage.width,.03,.13)}obstacles.length=fixedCount;for(const child of [...cones.children])child.destroy();for(const o of (Array.isArray(stage.segments)?courseObstacles(stage,Math.max(0,stages.indexOf(stage))):[])){box('Course cone',o.x,.3,o.z,.36,.6,.36,orange,cones);obstacles.push(o)}for(const o of (Array.isArray(stage.segments)?courseStructures(stage,Math.max(0,stages.indexOf(stage))):[])){const e=box('Practice bay wall',o.x,.55,o.z,o.hx*2,1.10,o.hz*2,concrete,cones);e.setLocalEulerAngles(0,o.yaw*180/Math.PI,0);obstacles.push(o)}posts.forEach((e,i)=>{const px=(i?1:-1)*(stage.width/2+.3),pz=-stage.length/2-.2;e.setLocalPosition(px,.4,pz);obstacles.push({x:x+px*Math.cos(yaw)+pz*Math.sin(yaw),z:z-px*Math.sin(yaw)+pz*Math.cos(yaw),hx:.11,hz:.11})})}
 return {root,obstacles,height:()=>0,isRoad:()=>true,surface:()=> 'asphalt',segments:[],setStage};
}
