import * as pc from 'https://cdn.jsdelivr.net/npm/playcanvas@2.8.0/build/playcanvas.mjs';
import {Lightning} from './physics-204.mjs';
import {dragCommand} from './steering-204.mjs';
import {buildArena} from './park-203.mjs';
import {buildWorld} from '../world.mjs';
import {buildTanja} from '../tanja.mjs';
const $=id=>document.getElementById(id),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),deg=180/Math.PI;
const app=new pc.Application($('view'),{graphicsDeviceOptions:{antialias:false,alpha:false}});app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);app.setCanvasResolution(pc.RESOLUTION_AUTO);app.start();
app.scene.ambientLight=new pc.Color(.58,.58,.58);const sun=new pc.Entity('sun');sun.addComponent('light',{type:'directional',intensity:1.5});sun.setEulerAngles(48,35,0);app.root.addChild(sun);
const arena=buildArena(pc,app);for(const o of [{x:299,z:0,hx:1,hz:300},{x:-299,z:0,hx:1,hz:300},{x:0,z:299,hx:300,hz:1},{x:0,z:-299,hx:300,hz:1}])arena.obstacles.push(o);
let hardanger=null,world=arena,mode=0,requested=1,acc=0,spin=0,paused=false;
const p=new Lightning(),keys=new Set(),pointers=new Map();let frameCount=0;const wheelState=new Map();
const mat=(rgb)=>{const m=new pc.StandardMaterial();m.diffuse.set(...rgb);m.update();return m};
const blue=mat([.16,.31,.47]),dark=mat([.08,.12,.16]),rubber=mat([.045,.05,.055]),silver=mat([.57,.61,.65]),red=mat([.8,.06,.035]),white=mat([.95,.91,.78]);
function node(name,parent,pos=[0,0,0]){const e=new pc.Entity(name);parent.addChild(e);e.setLocalPosition(...pos);return e}
function part(parent,name,type,pos,scale,m){const e=node(name,parent,pos);e.addComponent('render',{type});e.render.material=m;e.setLocalScale(...scale);return e}
const car=node('Car',app.root),body=node('Body',car),wheels=[];
part(body,'body','box',[0,.69,0],[1.85,.68,4.18],blue);part(body,'bonnet','box',[0,1.04,1.25],[1.78,.16,1.45],blue);part(body,'cabin','box',[0,1.23,-.28],[1.61,.65,2.17],dark);part(body,'roof','box',[0,1.58,-.28],[1.68,.12,2.22],blue);
for(const z of [-2.05,2.05])part(body,'bumper','box',[0,.48,z],[1.78,.22,.16],dark);
for(const x of [-.68,.68]){part(body,'headlamp','box',[x,.82,2.09],[.34,.19,.045],white);part(body,'tail lamp','box',[x,.79,-2.09],[.32,.18,.04],red)}
for(const x of [-.94,.94])for(const z of [-1.36,1.36]){const pivot=node('steering pivot',car,[x,.34,z]),roll=node('wheel spin',pivot);const tyre=part(roll,'tyre','cylinder',[0,0,0],[.68,.23,.68],rubber);tyre.setLocalEulerAngles(0,0,90);const rim=part(roll,'rim','cylinder',[Math.sign(x)*.105,0,0],[.36,.025,.36],silver);rim.setLocalEulerAngles(0,0,90);wheels.push({pivot,roll,front:z>0,x,z})}
const tanja=buildTanja(pc,app);tanja.apply({latched:true,stowed:true});
const cam=node('Camera',app.root);cam.addComponent('camera',{clearColor:new pc.Color(.52,.71,.82),farClip:1500,fov:65});
function clear(){pointers.clear();wheelState.clear();keys.clear();$('knob').style.transform='';for(const id of ['gas','brake'])$(id).style.setProperty('--fill','0%')}
function bind(id,kind,read){const e=$(id);const update=ev=>{if(pointers.get(ev.pointerId)?.id!==id)return;const v=read(ev,e);pointers.set(ev.pointerId,{id,kind,v});if(kind==='gas'||kind==='brake')e.style.setProperty('--fill',v*100+'%')};e.onpointerdown=ev=>{if(paused)return;ev.preventDefault();e.setPointerCapture(ev.pointerId);pointers.set(ev.pointerId,{id,kind,v:0});update(ev)};e.onpointermove=update;const release=ev=>{if(pointers.get(ev.pointerId)?.id!==id)return;pointers.delete(ev.pointerId);wheelState.delete(ev.pointerId);if(kind==='gas'||kind==='brake')e.style.setProperty('--fill','0%')};e.onpointerup=e.onpointercancel=e.onlostpointercapture=release}
bind('steer','steer',(ev,e)=>{const r=e.getBoundingClientRect(),x=ev.clientX-r.left-r.width/2,y=ev.clientY-r.top-r.height/2;const old=wheelState.get(ev.pointerId),sensitivity=Number($('sensitivity').value);const start=old?.start??x;const value=dragCommand(start,x,r.width,sensitivity);wheelState.set(ev.pointerId,{start,value});return value});
bind('leftArrow','steer',()=>1);bind('rightArrow','steer',()=>-1);
for(const id of ['gas','brake'])bind(id,id,(ev,e)=>{const r=e.getBoundingClientRect();return $('analog').checked?clamp(1-(ev.clientY-r.top)/r.height,.15,1):1});
bind('hand','handbrake',()=>1);
function input(){const vals=k=>[...pointers.values()].filter(v=>v.kind===k).map(v=>v.v);return {gear:requested,gas:Math.max(0,...vals('gas'),keys.has('ArrowUp')||keys.has('KeyW')?1:0),brake:Math.max(0,...vals('brake'),keys.has('ArrowDown')||keys.has('KeyS')?1:0),steer:keys.has('ArrowLeft')||keys.has('KeyA')?1:keys.has('ArrowRight')||keys.has('KeyD')?-1:clamp(vals('steer').reduce((a,b)=>a+b,0),-1,1),handbrake:keys.has('Space')||vals('handbrake').length>0,assist:$('assist').checked}}
function gear(g){if(Math.abs(p.speed)>.15){notice('Stopp før girskifte');return}requested=g}
function notice(t){$('notice').textContent=t;notice.until=performance.now()+1800}
for(const [id,g] of [['D',1],['N',0],['R',-1]])$(id).onclick=()=>gear(g);
function aim(x,y,z){const q=cam.getPosition(),dx=x-q.x,dy=y-q.y,dz=z-q.z;cam.setEulerAngles(Math.atan2(dy,Math.hypot(dx,dz))*deg,Math.atan2(-dx,-dz)*deg,0)}
function reset(){clear();p.reset();viewHeading=p.yaw;requested=1;spin=0;acc=0;cam.setPosition(p.x-12,world.height(p.x,p.z)+6,p.z);aim(p.x,world.height(p.x,p.z)+1,p.z)}
$('reset').onclick=reset;$('camera').onclick=()=>{mode=(mode+1)%4};
function menu(open){paused=open;clear();$('settings').hidden=!open}
$('menu').onclick=()=>menu(!paused);$('resume').onclick=()=>menu(false);
$('sensitivity').onchange=()=>{clear();try{localStorage.setItem('gtanja.lightning.sensitivity',$('sensitivity').value)}catch{}};try{const stored=localStorage.getItem('gtanja.lightning.sensitivity');if(['0.75','1','1.35'].includes(stored))$('sensitivity').value=stored}catch{}
$('style').onchange=()=>{clear();$('steer').hidden=$('style').value==='arrows';$('arrows').hidden=$('style').value!=='arrows';$('steer').classList.toggle('wheel',$('style').value==='wheel')};
$('quality').onchange=()=>{app.graphicsDevice.maxPixelRatio=Number($('quality').value);app.resizeCanvas()};$('quality').onchange();
$('area').onchange=()=>{if($('area').value==='world'&&!hardanger)hardanger=buildWorld(pc,app);world=$('area').value==='world'?hardanger:arena;arena.root.enabled=world===arena;if(hardanger)hardanger.root.enabled=world===hardanger;reset()};
addEventListener('keydown',ev=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyS','KeyD'].includes(ev.code)){if(!paused)keys.add(ev.code);if(ev.target.tagName!=='SELECT'&&ev.target.tagName!=='INPUT')ev.preventDefault()}if(ev.code==='KeyR'&&!paused)gear(-1);if(ev.code==='KeyF'&&!paused)gear(1)});
addEventListener('keyup',ev=>keys.delete(ev.code));addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);addEventListener('resize',()=>{clear();app.resizeCanvas()});
let audio=null;async function sound(){if(!audio){const ctx=new AudioContext(),osc=ctx.createOscillator(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();osc.type='sawtooth';filter.type='lowpass';filter.frequency.value=170;gain.gain.value=0;osc.connect(filter).connect(gain).connect(ctx.destination);osc.start();audio={ctx,osc,filter,gain}}await audio.ctx.resume()}
$('sound').onchange=()=>{if($('sound').checked)sound().catch(()=>{$('sound').checked=false;notice('Lyd ikkje tilgjengeleg')})};
function pose(e,x,z,yaw){const h=world.height,dx=Math.sin(yaw),dz=Math.cos(yaw),pitch=-Math.atan2(h(x+dx,z+dz)-h(x-dx,z-dz),2)*deg,roll=Math.atan2(h(x+dz,z-dx)-h(x-dz,z+dx),2)*deg;e.setPosition(x,h(x,z)+.06,z);e.setEulerAngles(0,yaw*deg,0);e.rotateLocal(pitch,0,roll)}
let elapsed=0,frames=0,viewHeading=p.yaw;reset();$('style').onchange();$('knob').style.transform='';
app.on('update',dt=>{const controls=input();if(!paused&&!document.hidden){acc+=Math.min(dt,.1);while(acc>=1/60){p.step(1/60,controls,world);spin+=p.speed/60/.34*deg;acc-=1/60}}else acc=0;
pose(car,p.x,p.z,p.yaw);body.setLocalPosition(0,p.heave,0);body.setLocalEulerAngles(p.pitch,0,p.roll);pose(tanja.root,p.tx,p.tz,p.tyaw);
for(const w of wheels){w.pivot.setLocalEulerAngles(0,w.front?p.wheelAngle*deg:0,0);w.roll.setLocalEulerAngles(spin,0,0)}for(const w of tanja.wheels)w.setLocalEulerAngles(spin,0,0);
const pace=Math.min(1,Math.abs(p.speed)/30.56),reverse=p.gear<0;viewHeading+=Math.atan2(Math.sin(p.yaw-viewHeading),Math.cos(p.yaw-viewHeading))*(1-Math.exp(-dt*5));const a=viewHeading,dist=mode===1?18:mode===2?7:mode===3?0:10.5+pace*3,up=mode===1?15:mode===2?3:mode===3?27:reverse?7:4.8;
const cx=p.x-Math.sin(a)*dist,cz=p.z-Math.cos(a)*dist,cy=Math.max(world.height(p.x,p.z)+up,world.height(cx,cz)+2.5);
cam.setPosition(new pc.Vec3().lerp(cam.getPosition(),new pc.Vec3(cx,cy,cz),1-Math.exp(-dt*8)));cam.camera.fov=63+pace*13;const look=reverse?-1.6:1.4+Math.abs(p.speed)*.16;aim(p.x+Math.sin(a)*look,world.height(p.x,p.z)+.8,p.z+Math.cos(a)*look);
$('knob').style.transform=$('style').value==='wheel'?'rotate('+(-Math.sign(p.steer)*Math.pow(Math.abs(p.steer),.55)*115)+'deg)':$('style').value==='slider'?'translateX('+(-p.steer*$('steer').clientWidth*.34)+'px)':'';if(audio){const t=audio.ctx.currentTime;audio.osc.frequency.setTargetAtTime(36+Math.abs(p.speed)*4+controls.gas*28,t,.12);audio.filter.frequency.setTargetAtTime(140+controls.gas*320,t,.12);audio.gain.gain.setTargetAtTime($('sound').checked&&!paused&&!document.hidden?.025+controls.gas*.025:0,t,.1)}
frameCount++;frames++;elapsed+=dt;const debug=$('debug').checked;$('telemetry').hidden=!debug;$('speedDial').style.setProperty('--speed',Math.min(1,Math.abs(p.speed)/30.56)*270+'deg');if(elapsed>.3){$('speed').textContent=Math.round(Math.abs(p.speed)*3.6);$('telemetry').textContent=({asphalt:'Asfalt',gravel:'Grus',grass:'Terreng'})[p.surface]+' · '+Math.round(frames/elapsed)+' FPS · Tanja '+Math.round(p.articulation*deg)+'°'+(reverse&&$('assist').checked?' · ASSIST':'');for(const [id,g] of [['D',1],['N',0],['R',-1]])$(id).classList.toggle('active',p.gear===g);frames=elapsed=0}if(performance.now()>notice.until)$('notice').textContent='';
});$('loading').hidden=true;
window.lightningDiagnostics=()=>({build:'2.0.4',frames:frameCount,car:car.getPosition().toString(),camera:cam.getPosition().toString(),rotation:cam.getEulerAngles().toString(),renderers:app.root.findComponents('render').length});
