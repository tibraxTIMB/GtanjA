import {routeChevrons} from './player-first-pf.mjs';
import {cueMode} from './quality-pass-q10.mjs';
// Single unobtrusive screen-space mission cue; actual world-space parking bay.
// Game metres. No marker over the vehicle or camera controls.
export function createWorldCue(pc,root,cam,canvas,mat,node,part,height){
 const m=mat([.12,.68,1]);m.emissive.set(.08,.35,.62);m.update();
 const ok=mat([.18,.88,.40]);ok.emissive.set(.08,.48,.15);ok.update();
 const base=node('Destination bay',root,[0,0,0]),pieces=[];
 for(let i=0;i<4;i++){const e=part(base,'Parking boundary '+i,'box',[0,0,0],[.15,.035,1],m);e.render.castShadows=false;pieces.push(e)}
 const post=node('Destination beacon',base,[0,0,0]);part(post,'Beacon post','box',[0,1.45,0],[.10,2.9,.10],m);part(post,'Beacon top','box',[0,2.95,0],[.54,.30,.12],m);
 base.enabled=false;const routeRoot=node('Route chevrons',root,[0,0,0]),routeMarks=[];for(let i=0;i<6;i++){const e=node('Route cue '+i,routeRoot,[0,0,0]);for(const side of [-1,1]){const arm=part(e,'Direction stripe','box',[side*.36,0,0],[.17,.025,1.04],m);arm.setLocalEulerAngles(0,-side*40,0);arm.render.castShadows=false}e.enabled=false;routeMarks.push(e)}routeRoot.enabled=false;
 const el=document.createElement('div');el.id='worldGoalCue';el.hidden=true;el.setAttribute('aria-hidden','true');const icon=document.createElement('span'),label=document.createElement('strong'),distance=document.createElement('small');el.append(icon,label,distance);document.body.append(el);
 const v=new pc.Vec3();let key='',lastReady=false;
 let routeKey=null,routeTick=0;function update(q,p,show,ready=false,route=null,isRoad=()=>false,mission=false){routeRoot.enabled=!!(show&&route&&q&&Math.hypot(p.x-q.x,p.z-q.z)>(q.playPoint?9:24));if(routeRoot.enabled&&(route!==routeKey||++routeTick>=30)){routeKey=route;routeTick=0;const points=routeChevrons(route,q.playPoint?4:8);for(const [i,e] of routeMarks.entries()){const r=points[i];e.enabled=!!r&&(isRoad(r.x,r.z)||route.offroad&&q.playPoint)&&Math.hypot(p.x-r.x,p.z-r.z)>4;if(e.enabled){e.setPosition(r.x,height(r.x,r.z)+.19,r.z);e.setEulerAngles(0,r.yaw*180/Math.PI,0)}}}if(!show||!q||!Number.isFinite(q.x)||!Number.isFinite(q.z)){el.hidden=true;base.enabled=false;return}
 const d=Math.hypot(p.x-q.x,p.z-q.z),bay=q.parking,w=bay?.width??5,l=bay?.length??5,yaw=bay?.yaw??0,c=Math.cos(yaw),s=Math.sin(yaw),Y=height(q.x,q.z),k=[q.x,q.z,w,l,yaw].join(':');
 if(k!==key){key=k;base.setPosition(q.x,Y,q.z);base.setEulerAngles(0,yaw*180/Math.PI,0);for(let i=0;i<4;i++){const along=i<2,u=along?(i===0?-w/2:w/2):0,z=along?0:(i===2?-l/2:l/2),e=pieces[i];e.setLocalPosition(u,height(q.x+c*u+s*z,q.z-s*u+c*z)-Y+.15,z);e.setLocalScale(along?.13:w,.055,along?l:.13)}post.setLocalPosition(w/2+.5,height(q.x+c*(w/2+.5),q.z-s*(w/2+.5))-Y,0)}
 const mode=cueMode({mission,discovery:!!q.discover,parking:!!bay});base.enabled=mode.parking&&d<180;if(lastReady!==ready){lastReady=ready;for(const e of pieces)e.render.material=ready?ok:m}
 if(!mode.marker||d>500||d<2){el.hidden=true;return}
 const rect=canvas.getBoundingClientRect(),W=rect.width,H=rect.height;
 v.set(q.x,Y+3.25,q.z);const screen=cam.camera.worldToScreen(v),eye=cam.getPosition(),forward=cam.forward,front=(v.x-eye.x)*forward.x+(v.y-eye.y)*forward.y+(v.z-eye.z)*forward.z>0;
 const gw=canvas.width||W,gh=canvas.height||H;
 let x=screen.x*W/gw,y=screen.y*H/gh;
 const inside=front&&x>W*.24&&x<W*.76&&y>H*.18&&y<H*.67;
 if(!inside){el.hidden=true;return}
 el.hidden=false;el.style.left=(rect.left+x)+'px';el.style.top=(rect.top+y)+'px';icon.textContent=ready?'✓':q.discover?'?':bay?'P':'◆';label.textContent=q.label??'Oppdragsmål';distance.textContent=Math.round(d)+' m';el.classList.toggle('arrived',ready);el.classList.toggle('discovery',!!q.discover);
 }
 return {update};
}
