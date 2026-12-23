// A single ground draw for the workshop, no scenery inside draggable lanes.
const paint={
 hagebonanza:['#245d53','#c2e168'],garden:['#28594b','#bade81'],
 tanjatetris:['#294862','#74d4df'],perfekt750:['#424953','#ffb64c'],
 kaoskontoret:['#534165','#e8b3ec'],kulekunst:['#574738','#f7cd76'],
 langlastduell:['#374659','#fa8e61'],ombruk:['#285657','#8cd9bf']
};
export function workshopFloor(pc,device,root,material){
 const mesh=new pc.Mesh(device);
 mesh.setPositions([6,0,3.5, 6,0,-8.5, -6,0,-8.5, -6,0,3.5]);
 mesh.setNormals([0,1,0,0,1,0,0,1,0,0,1,0]);
 mesh.setUvs(0,[0,1,0,0,1,0,1,1]);mesh.setIndices([0,1,2,0,2,3]);mesh.update();
 const plane=new pc.Entity('Verkstadgolv');root.addChild(plane);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const g=canvas.getContext('2d'),t=new pc.Texture(device,{name:'Verkstad',width:1024,height:1024,
  format:pc.PIXELFORMAT_RGBA8,mipmaps:true,flipY:true,anisotropy:4});
 plane.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,material)]});
 let active=null;
 return mission=>{
  if(active===mission.id)return;
  active=mission.id;
  const [tint,accent]=paint[mission.id]??['#344b59','#f7b758'];
  g.save();g.scale(1024/12,1024/12);g.translate(6,3.5);
  function rect(x,z,w,d,col){g.fillStyle=col;g.fillRect(x,z,w,d)}
  rect(-6,-3.5,12,12,'#49545c');
  rect(-.87,-.55,1.74,6.05,'#343e46');
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   rect(.88,-.55,1.58,6.05,tint);
   rect(.83,-.55,.038,6.05,accent);
   rect(2.46,-.55,.032,6.05,accent);
   for(let i=0;i<=50;i++)rect(2.5,i*.1,i%10===0?.25:i%5===0?.16:.075,.014,'#d3dbd9');
   for(let i=0;i<13;i++)rect(.89,.017+i*.415,.052,.225,accent);
   for(const z of [-.55,5.35]){
    rect(.83,z,1.67,.15,'#26323b');
    g.save();g.translate(.93,z);g.transform(1,0,-.58,1,0,0);
    for(let i=0;i<9;i++)rect(i*.175,0,.091,.15,accent);
    g.restore()
   }
   g.restore()
  }
  for(let i=-5;i<=8;i++){
   rect(i,-3.5,.012,12,'#19263355');
   rect(-6,i,12,.012,'#19263355');
  }
  g.fillStyle='#ffffffa0';g.textAlign='center';g.font='italic 900 0.29px sans-serif';
  g.fillText('TANJA   /   750 XL',0,3.66,1.56);
  for(const side of [-1,1]){
   g.save();g.translate(side*3.18,2.2);g.rotate(side*Math.PI/2);
   g.fillStyle=accent;g.font='900 0.37px sans-serif';g.fillText('LOAD MASTER',0,0,3.9);
   g.restore()
  }
  g.restore();
  t.setSource(canvas);material.diffuse.set(1,1,1);material.diffuseMap=t;material.update();
 }
}
