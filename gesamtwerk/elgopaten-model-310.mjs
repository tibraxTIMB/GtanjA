import {elkInitial,elkReaction,elkPatrol,findElkSpot,moveElk} from './elgopaten-310.mjs';
export function createElk(pc,root,net,height,clear=()=>true,farm={x:-360,z:590}){
 const e=new pc.Entity('Elgopaten');root.addChild(e);
 const material=rgb=>{const m=new pc.StandardMaterial();m.diffuse.set(...rgb);m.update();return m};
 const coat=material([.29,.15,.075]),shoulder=material([.22,.105,.047]),belly=material([.36,.22,.13]),muzzle=material([.12,.085,.06]),horn=material([.73,.60,.40]),ear=material([.48,.30,.21]),eye=material([.035,.025,.02]),hoof=material([.08,.07,.065]);
 function pivot(parent,name,pos){const q=new pc.Entity(name);parent.addChild(q);q.setLocalPosition(...pos);return q}
 function part(parent,n,pos,scale,mat=coat,type='sphere',angles=[0,0,0]){const q=pivot(parent,n,pos);q.addComponent('render',{type});q.render.material=mat;q.setLocalScale(...scale);q.setLocalEulerAngles(...angles);return q}
 part(e,'Deep torso',[0,1.65,-.05],[.88,.99,1.75]);part(e,'Shoulder hump',[0,1.91,.43],[.94,1.08,.93],shoulder);part(e,'Rump',[0,1.61,-.69],[.74,.8,.76]);part(e,'Belly',[0,1.38,-.1],[.68,.55,1.28],belly);part(e,'Short tail',[0,1.71,-1.04],[.18,.2,.32],coat,'sphere',[24,0,0]);
 const neck=pivot(e,'Neck pivot',[0,1.83,.48]);part(neck,'Muscular neck',[0,.33,.23],[.58,1.01,.64],shoulder,'sphere',[32,0,0]);part(neck,'Dewlap',[0,-.03,.63],[.2,.55,.21],shoulder,'sphere',[18,0,0]);
 const head=pivot(neck,'Head pivot',[0,.72,.48]);part(head,'Elongated skull',[0,.02,.24],[.44,.53,.81]);part(head,'Muzzle',[0,-.14,.64],[.48,.39,.62],muzzle);part(head,'Nose',[0,-.095,.87],[.39,.21,.24],eye);
 const ears=[],antlers=[];for(const side of [-1,1]){
  part(head,'Eye',[side*.22,.12,.31],[.075,.085,.085],eye);part(head,'Eye glint',[side*.253,.135,.34],[.018,.022,.018],horn);
  const ep=pivot(head,'Ear pivot',[side*.18,.26,.03]);part(ep,'Outer ear',[side*.14,.13,-.03],[.37,.16,.20],coat,'sphere',[0,0,side*24]);part(ep,'Inner ear',[side*.14,.145,.05],[.27,.10,.07],ear,'sphere',[0,0,side*24]);ears.push(ep);
  const ap=pivot(head,'Antler root',[side*.15,.30,.03]);part(ap,'Antler beam',[side*.19,.11,0],[.42,.11,.12],horn,'sphere',[0,0,side*27]);part(ap,'Antler palm',[side*.48,.25,-.02],[.58,.10,.36],horn,'sphere',[0,0,side*23]);
  for(let i=0;i<4;i++)part(ap,'Antler tine '+i,[side*(.34+i*.15),.37+i*.045,-.08+Math.sin(i)*.13],[.085,.28+i*.045,.09],horn,'sphere',[0,0,-side*(16+i*5)]);antlers.push(ap)
 }
 const legs=[];for(const side of [-1,1])for(const z of [-.61,.51]){const hip=pivot(e,'Hip',[side*.31,1.55,z]);part(hip,'Upper leg',[0,-.34,0],[.22,.72,.24],coat);const knee=pivot(hip,'Knee',[0,-.66,0]);part(knee,'Lower leg',[0,-.37,.025],[.13,.75,.14],belly);part(knee,'Cloven hoof',[0,-.76,.04],[.21,.17,.27],hoof,'box');legs.push({hip,knee})}
 // A visible fictional story prop. The sign only appears after the existing chapter's installation step.
 const sign=new pc.Entity('Elgopaten warning sign');root.addChild(sign);part(sign,'Post',[0,.95,0],[.09,1.9,.09],hoof,'box');
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#f0eee2';ctx.fillRect(0,0,128,128);ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(64,10);ctx.lineTo(118,110);ctx.lineTo(10,110);ctx.closePath();ctx.strokeStyle='#bb2925';ctx.lineWidth=12;ctx.stroke();ctx.fillStyle='#24231f';ctx.fillRect(38,69,42,16);ctx.fillRect(46,82,5,18);ctx.fillRect(71,82,5,18);ctx.fillRect(76,55,12,23);ctx.fillRect(82,49,14,12);ctx.lineWidth=5;ctx.strokeStyle='#24231f';ctx.beginPath();ctx.moveTo(84,52);ctx.lineTo(74,38);ctx.lineTo(67,31);ctx.moveTo(79,43);ctx.lineTo(84,29);ctx.moveTo(89,50);ctx.lineTo(99,33);ctx.stroke();
 // Tiny formal bow tie: the warning silhouette doubles as his beloved confirmation portrait.
 ctx.fillStyle='#a1202c';ctx.beginPath();ctx.moveTo(78,65);ctx.lineTo(70,60);ctx.lineTo(70,70);ctx.lineTo(78,65);ctx.lineTo(86,60);ctx.lineTo(86,70);ctx.closePath();ctx.fill();
 const sm=material([1,1,1]),tex=new pc.Texture(pc.Application.getApplication().graphicsDevice,{width:128,height:128,format:pc.PIXELFORMAT_RGBA8,mipmaps:true});tex.setSource(canvas);sm.diffuseMap=tex;sm.update();part(sign,'Elgopaten confirmation portrait',[0,1.99,0],[.82,.82,.035],sm,'box');const plaque=document.createElement('canvas');plaque.width=256;plaque.height=96;const pg=plaque.getContext('2d');pg.fillStyle='#e8dfc4';pg.fillRect(0,0,256,96);pg.textAlign='center';pg.fillStyle='#4b3822';pg.font='bold 27px serif';pg.fillText('ELGOPATEN',128,36);pg.font='20px serif';pg.fillText('Konfirmasjonsbiletet',128,67);const pm=material([1,1,1]),pt=new pc.Texture(pc.Application.getApplication().graphicsDevice,{width:256,height:96,format:pc.PIXELFORMAT_RGBA8,mipmaps:true});pt.setSource(plaque);pm.diffuseMap=pt;pm.update();part(sign,'Portrait name plaque',[0,1.43,.025],[.87,.30,.035],pm,'box');
 const signSpot=findElkSpot(farm,clear,7,27);if(signSpot){sign.setPosition(signSpot.x,height(signSpot.x,signSpot.z),signSpot.z);sign.setEulerAngles(0,32,0)}sign.enabled=false;
 const route=elkPatrol(net.paths,clear),initial=route[0]??findElkSpot(farm,clear);
 let t=0,index=0,yaw=0,storyKey=null,storySpot=null,walk=false,reaction=elkInitial(),lastMood='';
 const elk={riding:false,rideStart:null,x:initial?.x??farm.x,z:initial?.z??farm.z,friend:false,visible:false,signInstalled:false,storyTarget:null,mood:'vandrar',calm:0,encounters:0,entity:e,modelParts:e.findComponents('render').length,signVisible:false,
 board(parent,bed){if(!elk.friend||elk.riding||!elk.visible||!parent||!Number.isFinite(bed?.floor))return false;elk.rideStart={x:elk.x,z:elk.z};e.parent.removeChild(e);parent.addChild(e);e.setLocalPosition(0,bed.floor-.92,-.22);e.setLocalScale(.8,.8,.8);e.setLocalEulerAngles(0,0,0);e.enabled=true;elk.riding=true;elk.mood='på tur';neck.setLocalEulerAngles(-4,0,0);head.setLocalEulerAngles(0,0,0);legs.forEach(({hip,knee},j)=>{hip.setLocalEulerAngles(j%2===0?-73:72,0,0);knee.setLocalEulerAngles(j%2===0?120:-120,0,0)});return true},
 leave(origin){if(!elk.riding)return false;const spot=findElkSpot(origin,clear,10,34)??elk.rideStart??initial;if(!spot)return false;e.parent.removeChild(e);root.addChild(e);e.setLocalScale(1,1,1);elk.riding=false;elk.rideStart=null;elk.x=spot.x;elk.z=spot.z;elk.mood='ven';reaction=elkInitial();e.setPosition(elk.x,height(elk.x,elk.z),elk.z);e.setEulerAngles(0,0,0);legs.forEach(({hip,knee})=>{hip.setLocalEulerAngles(0,0,0);knee.setLocalEulerAngles(0,0,0)});return true},
 step(dt,player,minute){
  dt=Math.max(0,Math.min(.15,dt));t+=dt;sign.enabled=!!(signSpot&&elk.signInstalled);elk.signVisible=sign.enabled;
  if(elk.riding){elk.visible=true;elk.x=player.tx;elk.z=player.tz;elk.mood='på tur';head.setLocalEulerAngles(Math.sin(t*1.8)*4,Math.sin(t*.65)*9,0);ears.forEach((v,i)=>v.setLocalEulerAngles(0,Math.sin(t*2+i)*9,0));return}
  const key=elk.storyTarget?elk.storyTarget.x+','+elk.storyTarget.z:null;
  if(key!==storyKey){storyKey=key;storySpot=key?findElkSpot(elk.storyTarget,clear,12,32):null;if(storySpot&&Math.hypot(player.x-elk.x,player.z-elk.z)>90){elk.x=storySpot.x;elk.z=storySpot.z}reaction=elkInitial()}
  const car={x:player.x,z:player.z},distance=Math.min(Math.hypot(player.x-elk.x,player.z-elk.z),Math.hypot(player.tx-elk.x,player.tz-elk.z));
  reaction=elkReaction(reaction,{distance,speed:player.speed,friend:elk.friend,story:!!key,dt});elk.mood=reaction.mood;elk.calm=reaction.calm;elk.encounters=reaction.encounters;
  const retreat=elk.mood==='trekkjer unna';let target=storySpot??route[index];if(retreat){target=[...route,...(storySpot?[storySpot]:[])].sort((a,b)=>Math.hypot(b.x-player.x,b.z-player.z)-Math.hypot(a.x-player.x,a.z-player.z))[0]}
  const wantsMove=retreat||!reaction.near||!!storySpot&&Math.hypot(elk.x-storySpot.x,elk.z-storySpot.z)>2;
  if(wantsMove&&target){const q=moveElk(elk,target,dt,retreat?2.4:elk.friend?1.05:1.65,clear,car);elk.x=q.x;elk.z=q.z;walk=q.moving;if(walk)yaw=q.yaw;else if(!key&&route.length>1&&Math.hypot(elk.x-target.x,elk.z-target.z)<.15)index=(index+1)%route.length}else walk=false;
  if(reaction.near&&!walk){const a=Math.atan2(player.x-elk.x,player.z-elk.z);yaw+=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw))*(1-Math.exp(-dt*3))}
  elk.visible=!!(initial||storySpot)&& (!!key||elk.friend||minute>=360&&minute<1260)&&Math.hypot(player.x-elk.x,player.z-elk.z)<160;
  e.enabled=elk.visible;e.setPosition(elk.x,height(elk.x,elk.z),elk.z);e.setEulerAngles(0,yaw*180/Math.PI,0);
  const angry=elk.mood==='hissig'||(!elk.friend&&(retreat||elk.mood==='vaktar'&&reaction.near)),friendly=elk.mood==='ven',nod=friendly?Math.sin(t*2.2)*8:elk.mood==='roleg'?Math.sin(t*1.3)*3:0;
  neck.setLocalEulerAngles((angry?21+Math.sin(t*5)*4:0)+nod,0,0);head.setLocalEulerAngles(angry?-12:Math.sin(t*1.4)*2,angry?Math.sin(t*5)*9:0,angry?Math.sin(t*9)*8:0);ears.forEach((v,i)=>v.setLocalEulerAngles(angry?-28:0,Math.sin(t*2+i)*8,0));
  legs.forEach(({hip,knee},j)=>{const phase=t*(retreat?10:6)+(j===0||j===3?0:Math.PI);hip.setLocalEulerAngles(walk?Math.sin(phase)*29:angry&&j===1?Math.max(0,Math.sin(t*7))*32:0,0,0);knee.setLocalEulerAngles(walk?Math.max(0,-Math.sin(phase))*22:0,0,0)});
  if(elk.mood!==lastMood){lastMood=elk.mood;elk.changed=true}else elk.changed=false
 }};e.enabled=false;return elk;
}
