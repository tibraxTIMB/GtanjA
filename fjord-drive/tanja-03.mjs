import {cargoBed,bedHooks} from './cargo-bed-85.mjs';
// TANJA 750XL — original procedural model based on approved concept art.
// +Z toward tow vehicle; origin at axle; hitch at z=2.60 m.
// Approximate visual dimensions, not certified manufacturer geometry.
export function buildTanja(pc,app,{exactBed=false}={}){const half=exactBed?cargoBed.length/2:1.4,stretch=half/1.4,sz=v=>v*stretch,sideX=exactBed?cargoBed.width/2+.0225:.80,wallH=exactBed?cargoBed.wall:.68,wallMid=exactBed?cargoBed.floor+wallH/2:.90,top=exactBed?cargoBed.floor+wallH:1.24;
 const root=new pc.Entity('TANJA 750XL');app.root.addChild(root);
 function material(name,rgb,metal=0,gloss=.35){const m=new pc.StandardMaterial();m.name=name;m.diffuse.set(...rgb);m.useMetalness=true;m.metalness=metal;m.gloss=gloss;m.update();return m}
 const zinc=material('Galvanized steel',[.72,.74,.76],.6,.42),rail=material('Rolled steel edge',[.55,.59,.63],.55,.55),black=material('Moulded black plastic',[.075,.083,.09],0,.38),rubber=material('Tyre rubber',[.035,.038,.04],0,.2),floor=material('Phenolic plywood',[.28,.23,.18],0,.25),rim=material('Pressed steel',[.68,.71,.74],.5,.58),red=material('Red lens',[.75,.025,.015],0,.65),amber=material('Amber lens',[1,.48,.03],0,.65),white=material('White reflector',[.95,.94,.88],0,.6),dark=material('Fasteners',[.13,.14,.15],.15,.3);
 function node(name,p,parent=root){const e=new pc.Entity(name);parent.addChild(e);e.setLocalPosition(...p);return e}
 function part(name,type,p,s,m,parent=root){const e=node(name,p,parent);e.addComponent('render',{type});e.render.material=m;e.setLocalScale(...s);return e}
 function beam(name,a,b,w,h,m,parent=root){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz),e=part(name,'box',a.map((v,i)=>(v+b[i])/2),[w,h,l],m,parent);e.setLocalEulerAngles(-Math.atan2(dy,Math.hypot(dx,dz))*180/Math.PI,Math.atan2(dx,dz)*180/Math.PI,0);return e}
 function texture(canvas,name){const t=new pc.Texture(app.graphicsDevice,{name,width:canvas.width,height:canvas.height,format:pc.PIXELFORMAT_RGBA8,mipmaps:true,flipY:true,anisotropy:4});t.setSource(canvas);return t}
 // Repeatable original zinc texture; no external assets.
 let seed=750;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const steel=document.createElement('canvas');steel.width=steel.height=256;const sc=steel.getContext('2d');sc.fillStyle='#b5bdc3';sc.fillRect(0,0,256,256);
 for(let i=0;i<1800;i++){const x=rand()*256,y=rand()*256,r=1+rand()*8,v=145+Math.floor(rand()*70);sc.fillStyle='rgba('+v+','+(v+4)+','+(v+8)+',.24)';sc.beginPath();sc.moveTo(x,y-r);sc.lineTo(x+r,y);sc.lineTo(x+r*.25,y+r);sc.lineTo(x-r,y+r*.1);sc.closePath();sc.fill()}
 zinc.diffuseMap=texture(steel,'zinc grain');zinc.diffuse.set(1,1,1);zinc.update();
 function decal(rear=false){const c=document.createElement('canvas');c.width=rear?1024:2048;c.height=512;const g=c.getContext('2d');g.scale(2,2);g.drawImage(steel,0,0,c.width/2,c.height/2);
 if(rear){g.fillStyle='#17191c';g.fillRect(14,26,484,158);g.fillStyle='#c41c19';g.fillRect(14,26,484,8);g.fillStyle='#ffcc36';g.fillRect(14,176,484,8);g.textAlign='center';g.font='italic 900 106px sans-serif';g.fillStyle='#ffffff';g.fillText('TANJA',256,129,454);g.font='bold 36px sans-serif';g.fillText('TILHENGER',256,167);g.fillStyle='#17191c';g.font='bold italic 35px sans-serif';g.fillText('Brenderup 750XL',256,231);}
 else{
  g.fillStyle='#161719';g.fillRect(0,181,1024,55);for(let j=0;j<2;j++)for(let i=0;i<32;i++)if((i+j)%2===0){g.fillStyle='#f4f3e8';g.fillRect(i*32,181+j*27,32,27)}
  function flame(color,y,s){g.fillStyle=color;g.beginPath();g.moveTo(10,150);g.bezierCurveTo(125,146,105,78,240,93);g.bezierCurveTo(208,72,288,38,357,51);g.bezierCurveTo(312,20,446,33,500,68);g.bezierCurveTo(615,3,633,78,735,57);g.bezierCurveTo(701,95,870,54,1000,32);g.bezierCurveTo(904,105,911,137,1024,117);g.bezierCurveTo(964,201,755,195,620,190);g.lineTo(18,183);g.closePath();g.save();g.translate(0,y);g.scale(1,s);g.fill();g.restore()}
  flame('#691211',0,1);flame('#e52b13',10,.87);flame('#ff8c08',21,.72);flame('#ffdb36',31,.53);
  g.fillStyle='#12151a';g.beginPath();g.moveTo(174,30);g.lineTo(843,30);g.lineTo(792,222);g.lineTo(128,222);g.closePath();g.fill();g.textAlign='center';g.font='italic 900 158px sans-serif';g.lineJoin='round';g.strokeStyle='#17191a';g.lineWidth=10;g.strokeText('TANJA',493,151,655);g.fillStyle='#ffffff';g.fillText('TANJA',493,151,655);g.font='italic 900 62px sans-serif';g.fillText('TILHENGER',473,209,580);
  function heart(x,y,r){g.save();g.translate(x,y);g.rotate(.22);g.beginPath();g.moveTo(0,r);g.bezierCurveTo(-r*2,-r*.1,-r,-r*1.45,0,-r*.55);g.bezierCurveTo(r,-r*1.45,r*2,-r*.1,0,r);g.fillStyle='#e71b26';g.strokeStyle='#22090b';g.lineWidth=5;g.stroke();g.fill();g.restore()}
  heart(864,92,42);heart(914,151,30);
 }
 const m=material(rear?'Rear identity':'Tanja flame livery',[1,1,1],0,.24);m.diffuseMap=texture(c,rear?'tailgate livery':'side livery');m.emissiveMap=m.diffuseMap;m.emissive.set(.16,.16,.16);m.update();return m}
 const livery=decal(),rearLivery=decal(true);
 // Thin textured mesh panels with explicitly oriented UVs, rather than box texture wrapping.
 function panel(name,points,normal,m,parent=root){const mesh=new pc.Mesh(app.graphicsDevice);mesh.setPositions(points.flat());mesh.setNormals([...normal,...normal,...normal,...normal]);mesh.setUvs(0,[0,0,1,0,1,1,0,1]);mesh.setIndices([0,1,2,0,2,3]);mesh.update();const e=node(name,[0,0,0],parent);e.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,m)]});return e}
 part('Longitudinal chassis','box',[0,.43,0],[1.57,.14,2*half+.02],rail);part('Open load bed','box',[0,.535,0],[exactBed?cargoBed.width:1.51,.055,exactBed?cargoBed.length:2.72],floor);
 const floorLine=material('Bed joint',[.16,.13,.10],0,.2),rubberRib=material('Tyre tread',[.065,.067,.07],0,.2);
 for(let i=0;i<7;i++)part('Bed seam','box',[0,.565,sz(-1.20+i*.4)],[1.48,.005,.012],floorLine);
 const hookPositions=exactBed?bedHooks.map(h=>h.point):[-1,1].flatMap(side=>[-1.15,1.15].map(z=>[side*.743,.66,z]));for(const pos of hookPositions){part('Inner tie-down plate','box',[pos[0],pos[1]-.018,pos[2]],[.065,.018,.065],rail);part('Inner tie-down eye','box',pos,[.04,.038,.048],dark)}for(const side of [-1,1])for(const y of [.77,1.02])part('Interior stiffening rib','box',[side*(sideX-.035),y,0],[.028,.035,sz(2.66)],rail);
 for(let i=0;i<3;i++)part('Rear hinge','box',[-.56+i*.56,.58,sz(-1.45)],[.13,.09,.045],rail);
 for(const z of [-sz(1.12),0,sz(1.12)])part('Underfloor crossmember','box',[0,.37,z],[1.7,.08,.11],rail);
 const wheels=[];const lamps=[];const brakeMat=material('Active brake lamps',[.95,.04,.02],0,.55);brakeMat.emissive.set(1,.025,.01);brakeMat.update();const reverseMat=material('Active reverse lamps',[.95,.95,.88],0,.55);reverseMat.emissive.set(.65,.65,.55);reverseMat.update();
 for(const sign of [-1,1]){
  const x=sign*sideX;part('High galvanized side','box',[x,wallMid,0],[.045,wallH,2*half],zinc);
  // Both outside faces read from aft to forward from their own side.
  const p=x+sign*.030;const q=sign>0?1:-1;
  panel('Flame and heart livery',[[p,.61,q*sz(1.33)],[p,.61,-q*sz(1.33)],[p,top-.05,-q*sz(1.33)],[p,top-.05,q*sz(1.33)]],[sign,0,0],livery);
  for(const y of [.58,top])part('Folded side rail','box',[x,y,0],[.078,.058,2*half+.05],rail);
  for(const z of [-sz(1.36),sz(1.36)])part('Corner post','box',[x,wallMid,z],[.075,wallH+.06,.075],rail);
  for(const z of [-1.18,-.8,-.4,0,.4,.8,1.18]){part('Black fastener','sphere',[x+sign*.032,top-.065,sz(z)],[.035,.035,.035],dark)}
  const w=node('Axle wheel',[sign*.975,.34,0]);wheels.push(w);
  for(const [name,r,width,m,off] of [['Tyre',.68,.225,rubber,0],['Rim',.415,.235,rim,0],['Hub',.13,.04,rail,sign*.13]]){const e=part(name,'cylinder',[off,0,0],[r,width,r],m,w);e.setLocalEulerAngles(0,0,90)}
  for(let i=0;i<16;i++){const a=i*Math.PI/8;const e=part('Tread groove','box',[0,Math.cos(a)*.337,Math.sin(a)*.337],[.19,.012,.04],rubberRib,w);e.setLocalEulerAngles(a*180/Math.PI,0,0)}
  for(let i=0;i<10;i++){const a=i*Math.PI/5;const e=part('Rim vent','cylinder',[sign*.123,Math.cos(a)*.145,Math.sin(a)*.145],[.043,.013,.043],dark,w);e.setLocalEulerAngles(0,0,90)}
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;part('Wheel lug','sphere',[sign*.155,Math.cos(a)*.085,Math.sin(a)*.085],[.027,.027,.027],rail,w)}
  // Smooth segmented arch, with flared edges.
  for(let i=0;i<12;i++){const a=(i+.5)*Math.PI/12;const e=part('Black wheel arch','box',[sign*.975,.34+Math.sin(a)*.405,Math.cos(a)*.405],[.34,.055,.115],black);e.setLocalEulerAngles(a*180/Math.PI-90,0,0)}
  beam('A-frame drawbar',[sign*.68,.40,sz(1.22)],[0,.43,2.43],.105,.115,rail);
  part('Rear light housing','box',[sign*.62,.43,sz(-1.46)],[.34,.18,.075],black);lamps.push({red:part('Rear red lens','box',[sign*.59,.45,sz(-1.505)],[.23,.125,.025],red),reverse:part('Reverse lens','box',[sign*.43,.45,sz(-1.505)],[.064,.10,.025],white)});part('Amber indicator','box',[sign*.75,.45,sz(-1.505)],[.065,.125,.025],amber);
  part('Side amber marker','box',[sign*(sideX+.044),.65,sz(.97)],[.022,.085,.145],amber);
  const tri=new pc.Mesh(app.graphicsDevice);tri.setPositions([sign*.57-.085,.70,sz(-1.445),sign*.57,.85,sz(-1.445),sign*.57+.085,.70,sz(-1.445)]);tri.setNormals([0,0,-1,0,0,-1,0,0,-1]);tri.setIndices([0,1,2]);tri.update();const e=node('Triangular rear reflector',[0,0,0]);e.addComponent('render',{meshInstances:[new pc.MeshInstance(tri,red)]});
 }
 part('Front wall','box',[0,wallMid,half],[2*sideX+.045,wallH,.045],zinc);
 part('Front top rail','box',[0,top,half],[2*sideX+.09,.06,.07],rail);
 const gate=node('Tailgate hinge',[0,exactBed?cargoBed.floor:.58,-half]);part('Tailgate','box',[0,wallH/2,0],[2*sideX+.045,wallH,.05],zinc,gate);panel('Rear brand',[[.73,.10,-.037],[-.73,.10,-.037],[-.73,wallH-.09,-.037],[.73,wallH-.09,-.037]],[0,0,-1],rearLivery,gate);
 for(const y of [.03,wallH-.03])part('Tailgate rail','box',[0,y,0],[2*sideX+.09,.06,.075],rail,gate);
 const locks=[-1,1].map(s=>{const e=node('Latch',[s*.75,top-.09,sz(-1.455)]);part('Latch plate','box',[0,0,0],[.09,.15,.035],rail,e);part('Lever','box',[0,-.03,-.03],[.05,.13,.045],dark,e);return e});
 part('Number plate','box',[0,.43,sz(-1.51)],[.34,.095,.025],white);
 part('Coupler body','box',[0,.44,2.47],[.23,.17,.30],rail);part('Tow socket','sphere',[0,.43,2.60],[.15,.13,.17],rail);
 const lever=node('Coupler handle',[0,.53,2.50]);part('Handle','box',[0,.03,-.10],[.085,.055,.25],dark,lever);
 const jack=node('Jockey wheel',[.27,.55,1.99]);part('Jack clamp','box',[0,-.01,0],[.13,.13,.12],rail,jack);part('Outer tube','cylinder',[0,.12,0],[.07,.48,.07],zinc,jack);const slide=node('Inner tube',[0,0,0],jack);part('Inner tube','cylinder',[0,-.18,0],[.045,.38,.045],rail,slide);const jw=part('Jockey tyre','cylinder',[0,-.38,0],[.21,.075,.21],rubber,slide);jw.setLocalEulerAngles(0,0,90);
 const crank=node('Crank',[0,.38,0],jack);part('Crank arm','box',[.10,0,0],[.23,.035,.035],rail,crank);part('Grip','cylinder',[.20,.06,0],[.045,.12,.045],black,crank);
 function apply(s){gate.setLocalEulerAngles(-Math.max(0,Math.min(Math.PI/2,s.gate??0))*180/Math.PI,0,0);locks.forEach((e,i)=>e.setLocalEulerAngles(0,0,s.locks?.[i]===false?90:0));lever.setLocalEulerAngles(s.latched?0:-30,0,0);slide.setLocalPosition(0,((s.height??470)-470)/1000+(s.stowed?.23:0),0);crank.setLocalEulerAngles(0,(s.turns??0)*360,0);jack.setLocalPosition(.27,s.stowed?.72:.55,1.99)}
 const camp=node('Camping module',[0,0,0]);const canvas=material('Tent canvas',[.28,.42,.24]),bed=material('Mattress',[.84,.81,.70]);part('Mattress','box',[0,.70,0],[1.4,.24,sz(2.5)],bed,camp);for(const z of [-sz(1.15),sz(1.15)]){beam('Tent pole',[-.72,1.18,z],[0,2.25,z],.04,.04,rail,camp);beam('Tent pole',[.72,1.18,z],[0,2.25,z],.04,.04,rail,camp)}for(const side of [-1,1]){const e=part('Tent canvas','box',[side*.36,1.73,0],[1.30,.035,sz(2.55)],canvas,camp);e.setLocalEulerAngles(0,0,side*-56)}camp.enabled=false;
 function customize(g){const rgb=g.paint==='paint-red'?[1,.35,.3]:g.paint==='paint-blue'?[.38,.62,1]:[1,1,1];livery.diffuse.set(...rgb);livery.update();rearLivery.diffuse.set(...rgb);rearLivery.update();zinc.diffuse.set(...rgb);zinc.update();camp.enabled=!!g.camping}
 let lastBrake=null,lastReverse=null;function lights(brake,reverse){if(lastBrake===brake&&lastReverse===reverse)return;lastBrake=brake;lastReverse=reverse;for(const l of lamps){l.red.render.material=brake?brakeMat:red;l.reverse.render.material=reverse?reverseMat:white}}return {root,wheels,gate,locks,lever,jack,crank,apply,lights,customize,bed:{width:exactBed?cargoBed.width:1.51,length:exactBed?cargoBed.length:2.72,floor:cargoBed.floor,hooks:hookPositions}};
}
