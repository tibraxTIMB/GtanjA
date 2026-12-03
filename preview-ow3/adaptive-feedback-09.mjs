import {predictParking} from './parking-academy-37.mjs';
import {predictCorridor} from './steering-09.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),deg=180/Math.PI;
export function createFeedback(pc,app,cam){
 const $=id=>document.getElementById(id);
 const canvas=$('guides'),ctx=canvas.getContext('2d');let lastPulse=0,center=true,lastImpact=0,lastGear=1,guideClock=0,lastFrame=0;
 function pulse(ms){if(!$('haptic').checked||performance.now()-lastPulse<120)return;lastPulse=performance.now();try{navigator.vibrate?.(ms)}catch{}}
 function command(raw,locked,style,parking=false){
 const u=clamp(raw||0,-1,1),mid=Math.abs(u)<.025,angle=-u*(style==='rotary'?270:100);
 $('steer').classList.toggle('gripped',locked);$('steer').classList.toggle('centered',mid);
 $('commandNeedle').setAttribute('transform','rotate('+angle+' 100 100)');
 $('steerRead').textContent=mid?'MIDT':Math.round(Math.abs(u)*(parking?270:100))+(parking?'° ':'% ')+(u>0?'V':'H');
 $('arcThumb').setAttribute('cx',String(100-u*69));$('arcThumb').setAttribute('cy',String(50+u*u*38));
 $('slideThumb').setAttribute('cx',String(100-u*69));
 if(style==='wheel'||style==='rotary')$('knob').style.transform='rotate('+angle+'deg)';
 if(mid&&!center&&locked&&!parking)pulse(8);center=mid;
 }
 function line(points,p,w,color,reverse){ctx.beginPath();let started=false;for(const [x,z] of points){const height=w.height(x,z)+(w.isRoad?.(x,z)?.25:.18),pos=new pc.Vec3(x,height,z),cp=cam.getPosition(),forward=cam.forward;if((x-cp.x)*forward.x+(height-cp.y)*forward.y+(z-cp.z)*forward.z<=.5){started=false;continue}const q=cam.camera.worldToScreen(pos);if(!Number.isFinite(q.x)||!Number.isFinite(q.y)){started=false;continue}const xx=q.x*canvas.width/Math.max(1,app.graphicsDevice.canvas.clientWidth),yy=q.y*canvas.height/Math.max(1,app.graphicsDevice.canvas.clientHeight);if(!started){ctx.moveTo(xx,yy);started=true}else ctx.lineTo(xx,yy)}ctx.strokeStyle=color;ctx.stroke()}
 function guides(p,w,dt,parking){guideClock+=dt;if(guideClock<.045)return;guideClock=0;const r=canvas.getBoundingClientRect(),width=Math.max(1,Math.round(r.width)),height=Math.max(1,Math.round(r.height));if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}ctx.clearRect(0,0,width,height);
 const mode=$('guideMode').value,reverse=p.gear<0;
 if(parking&&p.exam||mode==='off'||mode==='auto'&&!reverse&&!parking&&Math.abs(p.wheelAngle||0)<.055&&!['turn','entry','exit','ring'].includes(p.assistKind))return;
 if(parking){const q=predictParking(p,w),center=poly=>poly.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[1]/4],[0,0]);ctx.lineWidth=1.4;for(const [list,color] of [[q.car,'#c9e8f5'],[q.trailer,'#f3d5a0'],[q.drag,'#c7c8c5']]){ctx.setLineDash([]);if(list.length){line([...list[0],list[0][0]],p,w,color,reverse);for(let i=0;i<4;i++)line(list.map(a=>a[i]),p,w,color,reverse);ctx.setLineDash([8,4,2,4]);line(list.map(center),p,w,color,reverse)}}ctx.setLineDash([3,4]);ctx.lineWidth=1;for(const tick of q.ticks.slice(1)){line([tick.trailer[0],tick.trailer[1]],p,w,'#f0e3bf',reverse);line([tick.car[0],tick.car[1]],p,w,'#d1e4eb',reverse)}ctx.setLineDash([]);if(q.contact!==null){const last=q.samples.at(-1);ctx.lineWidth=2;for(const poly of [last.car,last.trailer])line([...poly,poly[0]],p,w,'#e46a60',reverse)}return}const count=reverse||parking?14:clamp(Math.round(Math.abs(p.speed)*1.4),10,22),pred=predictCorridor(p,reverse,count);ctx.lineWidth=2;ctx.setLineDash([6,5]);
 for(let side=0;side<2;side++){line(pred.car.map(a=>a[side]),p,w,'rgba(110,210,242,.8)',reverse);line(pred.trailer.map(a=>a[side]),p,w,'rgba(255,181,90,.8)',reverse)}ctx.setLineDash([]);
 }
 function paint(p,w,input,dt,parking,style,locked,raw,rawGas,rawBrake,gasLocked,brakeLocked){
 const now=performance.now(),u=parking?raw:raw||0;command(u,locked,style,parking);
 const actual=clamp((p.wheelAngle||0)/(parking?.61:.72),-1,1),assist=Math.abs(p.assistAngle||0)>.012;
 $('actualNeedle').setAttribute('transform','rotate('+(-actual*(parking?270:100))+' 100 100)');
 $('actualNeedle').style.opacity=$('actualSteer').checked?'1':'0';
 $('assistState').textContent=assist?'KURVEHJELP':'MANUELL';$('assistState').classList.toggle('assisting',assist);
 $('steerScale').style.opacity=$('centerMark').checked?'1':'0';
 for(const [id,raw,active] of [['gas',rawGas,gasLocked],['brake',rawBrake,brakeLocked]]){const e=$(id),v=clamp(raw||0,0,1);e.classList.toggle('gripped',!!active);e.style.setProperty('--request',v*100+'%');e.style.setProperty('--applied',clamp(id==='gas'&&!parking?(p.driveDemand||0):(input[id]||0),0,1)*100+'%')}
 const angle=Math.round(Math.abs(p.articulation||0)*deg);$('dashGear').textContent=({1:'D',0:'N','-1':'R'})[p.gear]??'N';$('dashAngle').textContent=parking&&p.exam?'—':angle+'°';$('trailerGlyph').setAttribute('transform','rotate('+clamp((p.articulation||0)*deg,-80,80)+' 26 34)');$('dashTrailer').hidden=!!(parking&&p.exam);$('dashTrailer').classList.toggle('warning',angle>55);$('dashTrailer').classList.toggle('reverse',p.gear<0||parking);
 const limit=Math.round((w.speedLimit?.(p.x,p.z)??0)*3.6);$('limitSign').hidden=!limit||parking;$('limitSign').textContent=limit||'';$('limitSign').classList.toggle('warning',limit>0&&Math.abs(p.speed)*3.6>limit+3);
 $('dashAssist').textContent=p.laneOverride?'MANUELL':p.laneAssistActive?'LANE':Number.isFinite(p.advisedSpeed)&&p.advisedSpeed*3.6<limit-3&&!parking?'KURVE '+Math.round(p.advisedSpeed*3.6):assist?'KURVE':'MANUELL';$('dashAssist').classList.toggle('assisting',assist||!!p.laneAssistActive);$('dashAssist').classList.toggle('laneActive',!!p.laneAssistActive);
 $('dashExtra').hidden=!$('dashboardDetail').checked;
 if(p.gear!==lastGear){pulse(18);lastGear=p.gear}if((p.impact||0)>.2&&lastImpact<.12){pulse(40);document.body.classList.add('impact');setTimeout(()=>document.body.classList.remove('impact'),180)}lastImpact=p.impact||0;
 guides(p,w,dt,parking);lastFrame=now;
 }
 return {command,paint,pulse,clear(){ctx.clearRect(0,0,canvas.width,canvas.height);command(0,false,'wheel');}};
}
