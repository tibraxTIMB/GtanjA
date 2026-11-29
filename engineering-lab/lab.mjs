import * as pc from 'https://cdn.jsdelivr.net/npm/playcanvas@2.8.0/build/playcanvas.mjs';
import {Tanja} from './mechanics.mjs';
const state=new Tanja(),canvas=document.querySelector('canvas'),status=document.querySelector('#status');
const app=new pc.Application(canvas,{graphicsDeviceOptions:{antialias:true,alpha:false}});app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);app.setCanvasResolution(pc.RESOLUTION_AUTO);app.start();
function material(r,g,b,metal=0){const m=new pc.StandardMaterial();m.diffuse.set(r,g,b);m.useMetalness=true;m.metalness=metal;m.gloss=.55;m.update();return m}
const steel=material(.62,.67,.7,.7),dark=material(.09,.1,.11),red=material(.7,.09,.04),floor=material(.25,.29,.32),orange=material(.95,.45,.1);
function part(name,type,pos,scale,mat,parent=app.root){const e=new pc.Entity(name);e.addComponent('render',{type});e.render.material=mat;parent.addChild(e);e.setLocalPosition(...pos);e.setLocalScale(...scale);return e}
function pivot(name,pos){const e=new pc.Entity(name);app.root.addChild(e);e.setPosition(...pos);return e}
part('floor','box',[0,-.08,0],[20,.1,20],floor);part('bed','box',[0,.56,0],[1.65,.15,2.8],steel);
for(const x of [-.82,.82]){part('side','box',[x,.94,0],[.07,.65,2.8],steel);const wheel=part('wheel','cylinder',[x*1.18,.34,0],[.68,.22,.68],dark);wheel.setEulerAngles(0,0,90);const hub=part('hub','cylinder',[x*1.31,.34,0],[.34,.08,.34],steel);hub.setEulerAngles(0,0,90);const beam=part('drawbar','box',[x*.5,.48,1.95],[.1,.12,1.3],steel);beam.setEulerAngles(0,-x*28,0)}
part('front','box',[0,.94,1.4],[1.65,.65,.07],steel);
const gate=pivot('gate',[0,.62,-1.4]);part('panel','box',[0,.33,0],[1.65,.65,.07],steel,gate);
const locks=[-0.72,.72].map(x=>part('latch','box',[x,1.23,-1.46],[.12,.16,.08],orange));
const jack=pivot('jack',[.27,.5,2]);part('tube','cylinder',[0,0,0],[.07,.55,.07],steel,jack);const jw=part('jockey wheel','cylinder',[0,-.35,0],[.24,.08,.24],dark,jack);jw.setLocalEulerAngles(0,0,90);
const crank=pivot('crank',[.27,.8,2]);part('handle','box',[.12,0,0],[.26,.045,.045],steel,crank);part('grip','cylinder',[.24,.06,0],[.07,.14,.07],dark,crank);
part('coupling','box',[0,.47,2.65],[.22,.17,.38],steel);const lever=pivot('coupling lever',[0,.57,2.65]);part('lever','box',[0,.03,-.13],[.09,.07,.3],orange,lever);
part('ball','sphere',[0,.43,2.7],[.05,.05,.05],steel);for(const x of [-.65,.65])part('lamp','box',[x,.55,-1.47],[.22,.12,.06],red);
const camera=new pc.Entity('camera');camera.addComponent('camera',{clearColor:new pc.Color(.19,.23,.27),fov:48});app.root.addChild(camera);
const light=new pc.Entity('sun');light.addComponent('light',{type:'directional',intensity:2});light.setEulerAngles(45,35,0);app.root.addChild(light);app.scene.ambientLight=new pc.Color(.5,.5,.5);
let mode='front',drag=null,turn=0;function view(){camera.setPosition(mode==='front'?2.8:2.8,2.3,mode==='front'?4.7:-4.7);camera.lookAt(0,.65,mode==='front'?1.6:-.7)}
function refresh(){jack.setPosition(.27,.5+(state.height-470)/1000,2);crank.setEulerAngles(0,turn*360,0);gate.setEulerAngles(-state.gate*180/Math.PI,0,0);lever.setEulerAngles(state.latched?0:-35,0,0);locks.forEach((e,i)=>e.setEulerAngles(0,0,state.locks[i]?0:90));status.textContent=mode==='front'?'Dra sidelengs for å sveiva · '+Math.round(state.height)+' mm · mål 430 mm · '+(state.latched?'Kopla':'Frikopla')+' · wire '+(state.wire?'på':'av')+' · klemme '+(state.clamp?'låst':'open'):'Løys begge låsane og dra opp/ned · '+Math.round(state.gate*180/Math.PI)+'°';}
canvas.onpointerdown=e=>{if(drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(mode==='front'){turn+=dx/20;state.crank(dx/20)}else state.moveGate(state.gate+dy*.012);drag.x=e.clientX;drag.y=e.clientY;refresh()};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null;
for(const [id,fn] of Object.entries({front:()=>{mode='front';view()},rear:()=>{mode='rear';view()},clamp:()=>state.toggleClamp(),couple:()=>state.latched?state.uncouple():state.couple(),wire:()=>state.toggleWire(),left:()=>state.toggleLock(0),right:()=>state.toggleLock(1)}))document.getElementById(id).onclick=()=>{fn();refresh()};
addEventListener('resize',()=>app.resizeCanvas());view();refresh();