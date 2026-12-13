import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile,writeFile,rename} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {blindsideFixture} from './academy-blindside-fixture.mjs';

const root = fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, '');
const types = {'.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript',
  '.css':'text/css', '.svg':'image/svg+xml', '.json':'application/json', '.wasm':'application/wasm'};
const cdn = 'https://cdn.jsdelivr.net/npm/playcanvas@2.8.0/';
const preview=process.env.GTANJA_PREVIEW==='1';
const entryDir=preview?'preview-ow3':'fjord-drive';
const engine = resolve(root, 'node_modules/playcanvas');
const server = createServer(async (req, res) => {
  try {
    const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = resolve(root, '.' + (name.endsWith('/') ? name + 'index.html' : name));
    if (!file.startsWith(root + sep)) throw new Error('Outside project');
    const content = await readFile(file);
    res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
    res.end(content);
  } catch {
    res.writeHead(404).end('Not found');
  }
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
let browser;

async function check(name, entry, expectedPath, options, run, init) {
  const saved=JSON.parse(await readFile(process.env.GTANJA_PER_RESUME));
  for(const group of saved.origins){group.origin=origin;if(preview)for(const entry of group.localStorage)entry.name='gtanja.preview.ow3:'+entry.name;}
  const page = await browser.newPage({...options,storageState:saved});
  const errors = [];
  page.on('console',m=>{if(m.text().startsWith('HAGE '))console.log(m.text());});
  page.on('pageerror', error => errors.push(error.message));
  await page.route(cdn + '**', async route => {
    const file = resolve(engine, new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1]);
    if (!file.startsWith(engine + sep)) return route.abort();
    await route.fulfill({body: await readFile(file), contentType: 'text/javascript'});
  });
  await page.route('**/'+entryDir+'/main-33.mjs*',async route=>route.fulfill({contentType:'text/javascript',body:(await readFile(resolve(root,entryDir,'main-33.mjs'),'utf8'))+'\n'+roadProbe+'\n'+blindsideFixture.replace('Browser QA standard gamepad','Xbox One Controller')}));
  try {
    if(init)await page.addInitScript(init);
    await page.goto(origin + entry);
    await page.waitForURL(url => url.pathname === expectedPath);
    await page.waitForFunction(() => {
      const loading = document.querySelector('#loading');
      return loading?.hidden || loading?.textContent.includes('Oppstartsfeil');
    }, null, {timeout: 60000});
    assert.equal(await page.locator('#loading').isHidden(), true, await page.locator('#loading').textContent());
    await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
    await page.waitForFunction(() => window.lightningDiagnostics?.().titleHero?.active, null, {timeout:60000});
    if (run) await run(page);
    assert.deepEqual(errors, [], 'Unhandled browser errors');
    console.log('PASS ' + name);
  } finally {
    await page.close();
  }
}


const roadProbe=String.raw`
window.qaSisselBackOut=()=>{
 const start={x:p.x,z:p.z,d:p.distance};
 const buttons=Array.from({length:17},()=>({pressed:false,touched:false,value:0}));
 const pad={id:'Xbox One Controller',index:0,mapping:'standard',connected:true,axes:[0,0,0,0],buttons};
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
 const set=(i,v)=>{buttons[i].value=v;buttons[i].pressed=v>.5};
 let phase='back';
 const begin=performance.now();
 window.qaSisselBackOutStatus=()=>({phase,x:p.x,z:p.z,yaw:p.yaw,angle:p.articulation,driven:p.distance-start.d,speed:p.speed,gear:p.gear});
 app.autoRender=false;
 app.on('update',()=>{
  if(phase==='done'||phase==='blocked')return;
  const elapsed=performance.now()-begin;
  if(elapsed>42000||!homeState.coupled||Math.abs(p.articulation)>.35){phase='blocked';set(6,0);set(7,0);app.autoRender=true;return;}
  if(elapsed<450)return;
  if(phase==='back'){
   if(start.z-p.z>=13){phase='brake';set(6,.8);set(7,.8);}
   else set(6,.62);
  }else if(Math.abs(p.speed)<.04){
   phase='done';set(6,0);set(7,0);app.autoRender=true;
  }
 });
 return window.qaSisselBackOutStatus();
};
window.qaBjarteReverse=()=>{
 const step=current(cityJob),target=step?.target;
 if(!target||step.kind!=='reverse'||!homeState.coupled)return null;
 const snap=()=>({pose:{x:p.x,z:p.z,yaw:p.yaw},tx:p.tx,tz:p.tz,gear:p.gear,
  speed:p.speed,angle:p.articulation,distance:p.distance,cargo:cityJob?.cargo,
  reversed:cityJob?.reverse,gap:Math.hypot(p.tx-target.x,p.tz-target.z),ready:ready(cityJob,p)});
 const start=snap(),fx=Math.sin(p.yaw),fz=Math.cos(p.yaw),dx=p.tx-target.x,dz=p.tz-target.z;
 const buttons=Array.from({length:17},()=>({pressed:false,touched:false,value:0}));
 const pad={id:'Xbox One Controller',index:0,mapping:'standard',connected:true,axes:[0,0,0,0],buttons};
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
 const manual=(gas,brake)=>{for(const [i,v] of [[7,gas],[6,brake]]){buttons[i].value=v;buttons[i].pressed=v>.5;}};
 const cap=(n,a,b)=>Math.min(b,Math.max(a,n));
 const started=performance.now();
 let phase='align',why=null,until=started+450,travel=0,lastDistance=start.distance;
 const stop=(mode,whyNot=null)=>{phase=mode;why=whyNot;manual(0,0);};
 if(dx*fx+dz*fz>=-4||Math.abs(dx*fz-dz*fx)>=2||p.gear!==1)stop('blocked','straight approach needed');
 window.qaBjarteReverseStatus=()=>({phase,why,start,actualReverseTravel:travel,...snap()});
 app.on('update',()=>{
  if(phase==='done'||phase==='blocked')return;
  const now=performance.now(),v=snap();
  if(v.gear===-1&&v.gap<15)travel+=Math.max(0,v.distance-lastDistance);
  lastDistance=v.distance;
  if(now-started>74000||v.distance-start.distance>32||!homeState.coupled||paused)return stop('blocked','maneuver bound');
  if(now<until)return;
  const a=(v.tx-target.x)*fx+(v.tz-target.z)*fz,cross=Math.abs((v.tx-target.x)*fz-(v.tz-target.z)*fx);
  if(phase==='align'){
   if(a>3.7){phase='settle-forward';manual(.8,.8);}
   else manual(cap(.19+(1.55-v.speed)*.28,.04,.61),0);
  }else if(phase==='settle-forward'&&Math.abs(v.speed)<.025){
   if(cross>2||Math.abs(v.angle)>.14||a>5.7)return stop('blocked','approach alignment');
   phase='neutral';until=now+450;manual(0,0);
  }else if(phase==='neutral'){phase='reverse';manual(0,.5);}
  else if(phase==='reverse'){
   if(v.gear===-1&&v.reversed>=2.12&&v.gap<2.35){phase='settle-reverse';manual(.8,.8);}
   else if(a< -1.8||Math.abs(v.angle)>.4)return stop('blocked','missed straight reverse window');
   else manual(0,cap(.32+(.85+v.speed)*.40,.14,.72));
  }else if(phase==='settle-reverse'&&Math.abs(v.speed)<.035)stop('done');
 });
 return window.qaBjarteReverseStatus();
};
window.qaHageRoad=(mode='home', kind='normal')=>{
 const longRoad=mode==='long-road',per=longRoad||mode==='per'||mode==='vigdis'||mode==='petra'||mode==='reverse-approach',exiting=mode==='exit',gate=mode==='gate', station=mode==='station', bir=mode==='public';
 const target=gate?{x:birExitGoal.x,z:birExitGoal.z-26,label:'BIR · Innkøyring'}:navigationGoal();
 const path=gate?{points:[{x:birExitGoal.x,z:birExitGoal.z-9}]}:roadRoute(target);
 if(!target||!path||!path.points.length)return null;
 const drop=station&&hardanger.bir.stations.find(row=>row.id===target.id);

 // Navigation graph ends on the public road. Take the final site approach as
 // a driver does, steering normally from the road endpoint to the marker.
 const start={x:p.x,z:p.z}, distance=p.distance;
 let route=path.points;
 if(kind==='tommy-via-roundabout'&&target.label==='Bensinstasjonen'&&cityJob?.def.id==='story:tommy'&&cityJob.i===3){
  const graph=buildRouteGraph(hardanger.paths,(x,z)=>hardanger.speedLimit(x,z));
  const via={x:0,z:-24};
  const a=graph.route(p,via),b=graph.route(via,target);
  if(a?.points?.length&&b?.points?.length)route=[...a.points,via,...b.points];
 }
 if(kind==='tommy-apron-port'&&cityJob?.def.id==='story:tommy'&&cityJob.i===2){
  const graph=buildRouteGraph(hardanger.paths,(x,z)=>hardanger.speedLimit(x,z));
  const lead={x:298,z:-180};
  const a=graph.route(lead,target);
  const apron=[{x:320.5,z:-179.4},{x:324,z:-174.8},{x:323,z:-169.6},{x:319,z:-166.7},{x:313.5,z:-167.5},{x:308,z:-172},{x:303,z:-177},lead];
  if(a?.points?.length)route=[...apron,...a.points];
 }
 if(kind==='tommy-north-port'&&cityJob?.def.id==='story:tommy'&&cityJob.i===2){
  const graph=buildRouteGraph(hardanger.paths,(x,z)=>hardanger.speedLimit(x,z));
  const lead={x:324.5,z:-168},via={x:325,z:0};
  const a=graph.route(lead,via),b=graph.route(via,target);
  if(a?.points?.length&&b?.points?.length)route=[{x:320.5,z:-179.4},{x:324,z:-174.8},lead,...a.points,via,...b.points];
 }
 if(kind==='professor-east'&&target.label==='Skule'){
  const graph=buildRouteGraph(hardanger.paths,(x,z)=>hardanger.speedLimit(x,z));
  const lead={x:243,z:135},via={x:325,z:-14};
  const a=graph.route(lead,via),b=graph.route(via,target);
  if(a?.points?.length&&b?.points?.length)route=[{x:233,z:133.4},{x:239,z:134.3},...a.points,via,...b.points];
 }
 if(kind==='professor-apron'&&target.label==='Skule'){
  const graph=buildRouteGraph(hardanger.paths,(x,z)=>hardanger.speedLimit(x,z));
  const via={x:72,z:135},lead={x:221,z:134};
  const a=graph.route(lead,via),b=graph.route(via,target);
  if(a?.points?.length&&b?.points?.length)route=[{x:227,z:134},{x:221,z:134},...a.points,via,...b.points];
 }
 if(kind==='professor-west'&&target.label==='Skule'){
  const graph=buildRouteGraph(hardanger.paths,(x,z)=>hardanger.speedLimit(x,z));
  const via={x:72,z:135};
  const legs=[graph.route(p,via),graph.route(via,target)];
  if(legs.every(leg=>leg?.points?.length))route=[...legs[0].points,via,...legs[1].points];
 }

 if(kind==='gunnar-bir-westbank'&&target.label==='BIR'){
  const graph=buildRouteGraph(hardanger.paths,(x,z)=>hardanger.speedLimit(x,z));
  const via=[{x:-570,z:135},{x:-570,z:0}];
  const stops=[p,...via,target],legs=stops.slice(1).map((to,i)=>graph.route(stops[i],to));
  if(legs.every(leg=>leg?.points?.length))route=legs.flatMap((leg,i)=>[...leg.points,...(i<via.length?[via[i]]:[])]);
 }
 if(kind==='gunnar-via-tunnel'&&target.label==='StropShop'){
  const graph=buildRouteGraph(hardanger.paths,(x,z)=>hardanger.speedLimit(x,z));
  const via=[{x:-520,z:-220},{x:-570,z:0}];
  const stops=[p,...via,target],legs=stops.slice(1).map((to,i)=>graph.route(stops[i],to));
  if(legs.every(leg=>leg?.points?.length))route=legs.flatMap((leg,i)=>[...leg.points,...(i<via.length?[via[i]]:[])]);
 }
 if(kind==='camilla-north'&&target.label==='Møbelbutikken'){
  const graph=buildRouteGraph(hardanger.paths,(x,z)=>hardanger.speedLimit(x,z));
  const via={x:-310,z:135};
  const legs=[graph.route(p,via),graph.route(via,target)];
  if(legs.every(leg=>leg?.points?.length))route=[...legs[0].points,via,...legs[1].points];
 }
 if(kind==='tor-farm-bypass'&&target.label==='Sagbruket'&&start.x< -325&&start.z>550){
  // Drive around the stalled farm-lane traffic on the open north side of the bend.
  const from=route.findIndex(point=>point.x> -282&&point.z>555&&point.z<600);
  const to=from<0?-1:route.findIndex((point,i)=>i>from&&point.x> -241&&point.z>555&&point.z<600);
  if(from>=0&&to>from)route=[...route.slice(0,from),{x:-282,z:582},{x:-274,z:584},{x:-246,z:584},{x:-240,z:581},...route.slice(to)];
 }

 if(kind==='svein-via-west'&&target.label==='Bilverkstaden'){
  // The test driver chooses a different junction, still driving every metre.
  const graph=buildRouteGraph(hardanger.paths,(x,z)=>hardanger.speedLimit(x,z));
  const via={x:-311,z:0};
  const a=graph.route(p,via),b=graph.route(via,target);
  if(a?.points?.length&&b?.points?.length)route=[...a.points,via,...b.points];
 }

 if(kind==='forecourt'&&target.label==='Bilverkstaden'&&start.x>60&&start.x<90&&start.z< -20&&start.z> -40){
  // Player-style detour south of the traffic merge at the health centre, then rejoin the actual map route.
  const rejoin=route.findIndex(point=>point.x<48&&Math.abs(point.z)<2);
  if(rejoin>=0)route=[{x:72,z:-26},{x:72,z:-16},{x:69,z:-10},{x:62,z:-5.5},{x:54,z:-5.5},{x:48,z:-2.5},...route.slice(rejoin)];
 }
 if(kind==='stropshop-apron'&&target.label==='Vaffelstova'&&start.x< -448&&start.x> -462&&Math.abs(start.z)<9){
  const rejoin=route.findIndex(point=>point.x> -438&&Math.abs(point.z)<3);
  if(rejoin>=0)route=[{x:-452,z:.2},{x:-447,z:1.0},{x:-441,z:1.2},...route.slice(rejoin)];
 }
 if(kind==='knut-police-approach'&&target.label==='Politistasjonen'&&Math.hypot(start.x-110,start.z-4)<4){
  // Gentle site approach from the previously driven street turn; no position changes.
  route=[{x:111.8,z:8},{x:111.4,z:12},{x:110.6,z:17}];
 }
 if(kind==='knut-hall-east'&&target.label==='Rådhuset'&&start.x>=148&&start.x<=165&&Math.abs(start.z)<4){
  // Driver resumes in the right-hand lane rather than tracking the map centre through traffic.
  route=[{x:start.x+7,z:-1.9},{x:181,z:-2.2},{x:205,z:-2.2},{x:231,z:-2.2},{x:259,z:-1.8},{x:272,z:2.3},{x:276,z:10}];
 }
 const points=[start,...route,{x:target.x,z:target.z}].filter((q,i,a)=>!i||Math.hypot(q.x-a[i-1].x,q.z-a[i-1].z)>.1);
 const buttons=Array.from({length:17},()=>({pressed:false,touched:false,value:0}));
 const fake={id:'Xbox One Controller',index:0,mapping:'standard',connected:true,axes:[0,0,0,0],buttons};
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[fake]});
 const started=performance.now();
 const lengths=[0];for(let i=1;i<points.length;i++)lengths[i]=lengths[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z);
 let progress=0,stopReason=null,nearRest=0,largestJump=0,last=start,nextMilestone=25,lastSample=0;
 const samples=[], recoveryEvents=[];
 let sweep=null,stallAt=0,recovery=null,attempt=0,neutralUntil=0,lastRecoveryDistance=0,trafficPass=null;
 globalThis.qaHageSweep=data=>{sweep={...data,stamp:performance.now()};};
 const recentSweep=()=>sweep&&performance.now()-sweep.stamp<700?sweep:null;
 const recoveryLog=(name,extra={})=>{
  const data={name,...extra,...sample()};recoveryEvents.push(data);
  console.log('HAGE RECOVERY '+JSON.stringify(data));
 };
 const blockers=(x,z)=>(hardanger.nearObstacles?.(x,z)??[]).map(o=>({kind:o.kind??'scenery',x:o.x,z:o.z,
  gap:Math.hypot(Math.max(0,Math.abs(x-o.x)-(o.hx??0)),Math.max(0,Math.abs(z-o.z)-(o.hz??0)))}))
  .filter(o=>o.gap<10).sort((a,b)=>a.gap-b.gap).slice(0,3);
 const traffic=(x,z)=>(hardanger.traffic?.obstacles?.(x,z)??[]).map(o=>({x:o.x,z:o.z})).slice(0,4);

 app.autoRender=false;
 const set=(i,v)=>{buttons[i].value=v;buttons[i].pressed=v>.5;};
 const limit=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const point=d=>{let i=1;while(i<lengths.length-1&&lengths[i]<d)i++;const a=points[i-1],b=points[i],u=limit((d-lengths[i-1])/(lengths[i]-lengths[i-1]||1),0,1);return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u};};
 const sample=()=>({x:p.x,z:p.z,tx:p.tx,tz:p.tz,yaw:p.yaw,trailerYaw:p.tyaw,articulation:p.articulation,
  speed:p.speed,gear:p.gear,steer:fake.axes[0],gas:buttons[7].value,brake:buttons[6].value,contacts:p.contacts,
  impact:p.impact,surface:p.surface,carBlockers:blockers(p.x,p.z),trailerBlockers:blockers(p.tx,p.tz),traffic:traffic(p.x,p.z),
  actual:{gas:actualInput.gas,brake:actualInput.brake,handbrake:actualInput.handbrake,steer:actualInput.steer,gear:actualInput.gear,auto:automatic.state,limit:p.limit,driveDemand:p.driveDemand},sweep:recentSweep(),phase:cityJob?.i,cargo:loadedProfile?.cargo?.length,goal:goalName(target),progress,remaining:Math.hypot(p.x-target.x,p.z-target.z)});
 const state=()=>({reason:stopReason,...sample(),driven:p.distance-distance,total:lengths.at(-1),coupled:homeState.coupled,jump:largestJump,samples:samples.slice(),recoveryEvents});
 window.qaHageRoadStatus=state;
 app.on('update',()=>{
  if(stopReason)return;
  largestJump=Math.max(largestJump,Math.hypot(p.x-last.x,p.z-last.z));last={x:p.x,z:p.z};
  const now=performance.now(),d=Math.hypot(p.x-target.x,p.z-target.z);
  // As the on-screen SLEPP prompt asks, release both pedals before retrying.
  if(now<neutralUntil){set(6,0);set(7,0);fake.axes[0]=0;return;}
  if(Math.abs(p.speed)<.03&&automatic.state==='release'&&!recovery&&!playableStop()){
   recoveryLog('released-both-pedals',{mode});
   neutralUntil=now+450;set(6,0);set(7,0);fake.axes[0]=0;return;
  }
  function playableStop(){return exiting?!birWorld&&d<7.5:gate?birWorld&&d<7.5:station?!!drop&&hardanger.bir.atStation(p,drop):bir||per?d<8.2:ready(cityJob,p)}
  if(recovery){
   const elapsed=now-recovery.at, moved=Math.hypot(p.x-recovery.x,p.z-recovery.z);
   if(elapsed<450){set(6,0);set(7,0);fake.axes[0]=0;return;}
   if(elapsed<2400&&moved<1.65){
    set(6,.85);set(7,0);fake.axes[0]=0;
    return;
   }
   if(!recovery.released){recovery.released=now;recoveryLog('reverse-end',{attempt,moved});}
   if(now-recovery.released<380){set(6,0);set(7,0);fake.axes[0]=0;return;}
   if(now-recovery.released<2400){set(6,0);set(7,.66);fake.axes[0]=attempt%2?.43:-.43;return;}
   recoveryLog('forward-resteer-end',{attempt,moved});
   recovery=null;stallAt=0;sweep=null;
  }
  // A new obstacle does not inherit three used attempts from an earlier junction.
  if(attempt&&p.distance-lastRecoveryDistance>25){attempt=0;stallAt=0;}
  if(d>11&&Math.abs(p.speed)<.035&&actualInput.gas>.2&&!actualInput.brake){
   if(!stallAt){stallAt=now;recoveryLog('standstill-start',{mode});}
   if(now-stallAt>5000&&attempt<3){
    attempt++;lastRecoveryDistance=p.distance;recovery={at:now,x:p.x,z:p.z};
    recoveryLog('standstill-after-5-seconds',{mode,attempt});
    set(6,0);set(7,0);fake.axes[0]=0;return;
   }
  }else stallAt=0;

  if(p.distance-distance>=nextMilestone){console.log('HAGE ROAD MILESTONE '+JSON.stringify({driven:p.distance-distance,...sample()}));nextMilestone+=25;}
  if(performance.now()-lastSample>1500){lastSample=performance.now();samples.push(sample());if(samples.length>9)samples.shift();}
  const playable=playableStop();
  if(playable&&Math.abs(p.speed)<.20)nearRest++;else nearRest=0;
  if(nearRest>3||performance.now()-started>(longRoad?540000:bir||per?370000:gate?90000:exiting?260000:station?175000:145000)||!homeState.coupled||paused){
   stopReason=nearRest>3?'arrived':!homeState.coupled?'uncoupled':paused?'paused':'time-limit';set(6,0);set(7,0);fake.axes[0]=0;app.autoRender=true;return;
  }
  let closest=Infinity,best=progress;
  for(let i=1;i<points.length;i++){
   if(lengths[i]<progress-4||lengths[i-1]>progress+45)continue;
   const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,len2=dx*dx+dz*dz;
   const t=limit(((p.x-a.x)*dx+(p.z-a.z)*dz)/(len2||1),0,1);
   const gap=Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);
   if(gap<closest){closest=gap;best=lengths[i-1]+t*Math.sqrt(len2);}
  }
  progress=Math.max(progress,best);
  let toward=point(Math.min(lengths.at(-1),progress+Math.max(5,Math.abs(p.speed)*1.2)));
  const turnTo=where=>{const aim=Math.atan2(where.x-p.x,where.z-p.z);return Math.atan2(Math.sin(aim-p.yaw),Math.cos(aim-p.yaw));};
  if(kind==='cautious-road'||kind==='tommy-north-port'||kind==='tommy-apron-port'||kind==='tommy-via-roundabout'||kind==='gunnar-via-tunnel'||kind==='gunnar-bir-westbank'||kind==='camilla-north'||kind==='professor-west'||kind==='professor-apron'||kind==='professor-east'){
   if(trafficPass&&(p.x-trafficPass.pivot.x)*trafficPass.fx+(p.z-trafficPass.pivot.z)*trafficPass.fz>6)trafficPass=null;
   if(!trafficPass&&Math.abs(turnTo(toward))<.38&&d>22){
    const fx=Math.sin(p.yaw),fz=Math.cos(p.yaw),rx=fz,rz=-fx;
    const ranked=hardanger.traffic.cars.filter(c=>c.speed<3.5).map(c=>{
     const dx=c.x-p.x,dz=c.z-p.z;
     return {c,along:dx*fx+dz*fz,side:dx*rx+dz*rz};
    }).filter(o=>o.along>5&&o.along<17&&Math.abs(o.side)<2.5).sort((a,b)=>a.along-b.along);
    const lead=ranked[0];
    if(lead){
     for(const sign of [lead.side>=0?-1:1,lead.side>=0?1:-1]){
      const lx=rx*sign*3.9,lz=rz*sign*3.9,pivot={x:lead.c.x+lx,z:lead.c.z+lz};
      const entry={x:p.x+fx*4+lx,z:p.z+fz*4+lz};
      const clear=at=>(hardanger.nearObstacles(at.x,at.z)??[]).every(o=>Math.hypot(Math.max(0,Math.abs(at.x-o.x)-(o.hx??0)),Math.max(0,Math.abs(at.z-o.z)-(o.hz??0)))>1.45);
      if(clear(pivot)&&clear(entry)){
       trafficPass={pivot,fx,fz,entry,stage:'entry'};
       recoveryLog('chooses-visible-traffic-detour',{mode,lead:{x:lead.c.x,z:lead.c.z},entry,pivot});
       break;
      }
     }
    }
   }
   if(trafficPass){
    if(trafficPass.stage==='entry'&&Math.hypot(p.x-trafficPass.entry.x,p.z-trafficPass.entry.z)<2.2)trafficPass.stage='pass';
    toward=trafficPass.stage==='entry'?trafficPass.entry:{x:trafficPass.pivot.x+trafficPass.fx*7,z:trafficPass.pivot.z+trafficPass.fz*7};
   }
  }
  const err=turnTo(toward);
  const steer=limit(err*1.7,-1,1);fake.axes[0]=-Math.sign(steer)*(Math.abs(steer)<.015?0:.13+.87*Math.abs(steer));
  const stop=exiting?2.5:station?3.4:gate?3.0:7.0;
  const wanted=trafficPass?2.35:d<15?limit((d-stop)*.32,0,gate?2.7:2.1):Math.abs(err)>.55?2.1:gate?3.2:5.5;
  set(7,wanted>0?limit(.16+(wanted-p.speed)*.20,0,.72):0);
  set(6,wanted===0?.5:p.speed>wanted+1?.28:0);
  if(performance.now()-started<300){set(6,0);set(7,0);fake.axes[0]=0;}
 });
 return {start,heading:p.yaw,goal:goalName(target),target:{x:target.x,z:target.z},points:points.slice(0,4),roadEnd:path.points.at(-1),total:lengths.at(-1)};
};
`;

async function finishPer(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 const active=(await save()).active;
 assert.equal(active.id,'story:per');assert.equal(active.i,1);
 assert.equal(active.storyTasks[0].done,true);
 await page.locator('#titleContinue').click();
 await page.locator('#titleScreen').waitFor({state:'hidden'});
 const drive=async goal=>{
  const depart=await page.evaluate(()=>qaHageRoad('per'));
  assert.equal(depart?.goal,goal);
  console.log('PER LEG DEPART',JSON.stringify(depart));
  let arrived;
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:385000,polling:300});}
  finally{arrived=await page.evaluate(()=>qaHageRoadStatus());console.log('PER LEG TRACE',JSON.stringify(arrived));}
  assert.equal(arrived.reason,'arrived');
  assert(arrived.driven>20&&arrived.coupled&&arrived.jump<3);
 };
 await drive('Ombruksbutikken');
 const action=page.locator('#activityAction');
 await action.click({timeout:16000});
 const found=(await save()).active;
 assert.equal(found.i,2);assert.equal(found.cargo,'boxes');assert.equal(found.runId,active.runId);
 assert.equal((await diag()).navigation.goal,'Bensinstasjonen');
 if(process.env.GTANJA_PER_OUT)await writeFile(resolve(process.env.GTANJA_PER_OUT,'per-found-grill-browser.json'),JSON.stringify(await page.context().storageState()));
 console.log('PER PICKUP',{run:found.runId,cargo:found.cargo});
 await drive('Bensinstasjonen');
 await action.click({timeout:16000});
 await page.locator('#storyPanel').waitFor({state:'visible',timeout:16000});
 const done=await save();
 assert.equal(done.active,null);
 assert.equal(done.progress.completed['story:per'],1);
 assert.equal(done.progress.completed['story:kvist'],1);
 assert.equal((await diag()).campaign.next,'story:vigdis');
 console.log('PER COMPLETE',JSON.stringify({best:done.progress.best['story:per'],stars:done.progress.stars['story:per'],next:(await diag()).campaign.next}));
 if(process.env.GTANJA_PER_OUT)await writeFile(resolve(process.env.GTANJA_PER_OUT,'per-completed-browser.json'),JSON.stringify(await page.context().storageState()));
 await page.reload();
 await page.locator('#titleContinue').click({timeout:60000});
 assert.equal((await diag()).campaign.next,'story:vigdis');
}
async function finishCamilla(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 const mark=async name=>{if(process.env.GTANJA_PER_OUT)await writeFile(resolve(process.env.GTANJA_PER_OUT,name+'.json'),JSON.stringify(await page.context().storageState()));};
 const act=page.locator('#activityAction'), featured=page.locator('#featuredStart');
 const choose=text=>page.locator('#storyChoices').getByRole('button',{name:text,exact:true}).click({timeout:15000});
 const drive=async goal=>{
  const depart=await page.evaluate(kind=>qaHageRoad('long-road',kind),goal==='Møbelbutikken'&&process.env.GTANJA_CAMILLA_NORTH==='1'?'camilla-north':'cautious-road');
  assert.equal(depart?.goal,goal);
  console.log('CAMILLA LEG DEPART',JSON.stringify(depart));
  let arrived;
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:565000,polling:300});}
  finally{arrived=await page.evaluate(()=>qaHageRoadStatus());console.log('CAMILLA LEG TRACE',JSON.stringify(arrived));}
  assert.equal(arrived.reason,'arrived');
  assert(arrived.driven>15&&arrived.coupled&&arrived.jump<3);
 };
 let active;
 if(process.env.GTANJA_CAMILLA_RESUME==='1'){
  active=(await save()).active;
  assert.equal(active.id,'story:camilla');
  assert([1,2,3].includes(active.i));
  await page.locator('#titleContinue').click({timeout:60000});
  await page.locator('#titleScreen').waitFor({state:'hidden'});
 }else{
 assert.equal((await save()).progress.completed['story:tor'],1);
 await page.locator('#titleJobs').click();
 await featured.waitFor({state:'visible'});
 assert.equal(await page.locator('#featuredInfo').textContent(),'Camping-Camilla · Campingplassen');
 assert.equal(await featured.textContent(),'Vis rute til oppdrag');
 await featured.click();
 await page.locator('#mapClose').click({timeout:30000});
 await drive('Campingplassen');
 await mark('camilla-at-station-browser');
 await page.locator('#activityOpen').click({timeout:12000});
 assert.equal(await featured.textContent(),'Start kapittel');
 await featured.click();
 assert.match(await page.locator('#storyPrompt').textContent(),/Camilla: .*flaggstong/);
 await choose('Start køyring');
 await act.click({timeout:12000});
 active=(await save()).active;
 assert.equal(active.id,'story:camilla');assert.equal(active.i,1);assert.equal(active.cargo,'wood');
 await mark('camilla-picked-browser');
 }
 if(active.i===1){
 await drive('PimpMyTrailer');
 await act.click({timeout:12000});
 const poles=(await save()).active;
 assert.equal(poles.i,2);assert.equal(poles.runId,active.runId);
 await mark('camilla-poles-browser');
 }
 if(active.i<=2){
 await drive('Møbelbutikken');
 await act.click({timeout:12000});
 const mattress=(await save()).active;
 assert.equal(mattress.i,3);assert.equal(mattress.runId,active.runId);assert.equal(mattress.cargo,'boxes');
 await mark('camilla-mattress-browser');
 }
 await drive('Campingplassen');
 await act.click({timeout:12000});
 await choose('Stabilt underlag/madrass');
 await choose('Monterte teltstenger');
 await choose('Fest teltduken og kontroller oppsettet');
 await choose('Fortset oppdraget');
 await page.locator('#storyPanel').waitFor({state:'visible'});
 assert.match(await page.locator('#storyPrompt').textContent(),/overnattingsgjestekonsept/);
 const done=await save();
 assert.equal(done.active,null);assert.equal(done.progress.completed['story:camilla'],1);
 assert.equal((await diag()).campaign.next,'story:professor');
 await mark('camilla-completed-browser');
 await page.reload();
 await page.locator('#titleContinue').click({timeout:60000});
 assert.equal((await diag()).campaign.next,'story:professor');
 console.log('CAMILLA COMPLETE',JSON.stringify({reward:done.progress.best['story:camilla'],stars:done.progress.stars['story:camilla'],next:'story:professor'}));
}
async function finishFrode(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 const mark=async name=>{if(process.env.GTANJA_PER_OUT)await writeFile(resolve(process.env.GTANJA_PER_OUT,name+'.json'),JSON.stringify(await page.context().storageState()));};
 const act=page.locator('#activityAction'), featured=page.locator('#featuredStart');
 const choose=text=>page.locator('#storyChoices').getByRole('button',{name:text,exact:true}).click({timeout:12000});
 const drive=async goal=>{
  const depart=await page.evaluate(()=>qaHageRoad('per'));
  assert.equal(depart?.goal,goal);
  console.log('FRODE LEG DEPART',JSON.stringify(depart));
  let arrived;
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:385000,polling:300});}
  finally{arrived=await page.evaluate(()=>qaHageRoadStatus());console.log('FRODE LEG TRACE',JSON.stringify(arrived));}
  assert.equal(arrived.reason,'arrived');
  assert(arrived.driven>15&&arrived.coupled&&arrived.jump<3);
 };
 assert.equal((await save()).progress.completed['story:sladre'],1);
 await page.locator('#titleJobs').click();
 await featured.waitFor({state:'visible'});
 assert.equal(await page.locator('#featuredInfo').textContent(),'Fiskar-Frode · Hamna');
 assert.equal(await featured.textContent(),'Vis rute til oppdrag');
 await featured.click();
 await page.locator('#mapClose').click({timeout:30000});
 await drive('Hamna');
 await mark('frode-at-harbor-browser');
 await page.locator('#activityOpen').click({timeout:12000});
 assert.equal(await featured.textContent(),'Start kapittel');
 await featured.click();
 assert.match(await page.locator('#storyPrompt').textContent(),/Frode: .*så stor/);
 await choose('Start køyring');
 await act.click({timeout:12000});
 await choose('Den tyngste kassa');
 await choose('Sikra kassar og eigna stropp');
 await choose('At lok og last er sikra');
 await choose('Fortset oppdraget');
 const picked=(await save()).active;
 assert.equal(picked.id,'story:frode');assert.equal(picked.i,1);assert.equal(picked.cargo,'boxes');
 assert.equal(picked.storyTasks[0].mistakes,0);
 await mark('frode-loaded-browser');
 await drive('Vaffelstova');
 await act.click({timeout:12000});
 const delivered=(await save()).active;
 assert.equal(delivered.i,2);assert.equal(delivered.runId,picked.runId);assert.equal(delivered.cargo,null);
 await mark('frode-delivered-browser');
 await drive('Hamna');
 await act.click({timeout:12000});
 await page.locator('#storyPanel').waitFor({state:'visible'});
 assert.match(await page.locator('#storyPrompt').textContent(),/større fisk før me målte/);
 const done=await save();
 assert.equal(done.active,null);assert.equal(done.progress.completed['story:frode'],1);
 assert.equal((await diag()).campaign.next,'story:svein');
 await mark('frode-completed-browser');
 await page.reload();
 await page.locator('#titleContinue').click({timeout:60000});
 assert.equal((await diag()).campaign.next,'story:svein');
 console.log('FRODE COMPLETE',JSON.stringify({reward:done.progress.best['story:frode'],stars:done.progress.stars['story:frode'],next:'story:svein'}));
}
async function finishSissel(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 const mark=async name=>{if(process.env.GTANJA_PER_OUT)await writeFile(resolve(process.env.GTANJA_PER_OUT,name+'.json'),JSON.stringify(await page.context().storageState()));};
 const act=page.locator('#activityAction'), featured=page.locator('#featuredStart');
 const choose=text=>page.locator('#storyChoices').getByRole('button',{name:text,exact:true}).click({timeout:12000});
 const drive=async goal=>{
  const depart=await page.evaluate(kind=>qaHageRoad('per',kind),goal==='Vaffelstova'&&process.env.GTANJA_SISSEL_APRON==='1'?'stropshop-apron':'normal');
  assert.equal(depart?.goal,goal);
  console.log('SISSEL LEG DEPART',JSON.stringify(depart));
  let arrived;
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:385000,polling:300});}
  finally{arrived=await page.evaluate(()=>qaHageRoadStatus());console.log('SISSEL LEG TRACE',JSON.stringify(arrived));}
  assert.equal(arrived.reason,'arrived');
  assert(arrived.driven>15&&arrived.coupled&&arrived.jump<3);
 };
 assert.equal((await save()).progress.completed['story:bjarte'],1);
 await page.locator('#titleJobs').click();
 await featured.waitFor({state:'visible'});
 assert.equal(await page.locator('#featuredInfo').textContent(),'Sladre-Sissel · Vaffelstova');
 assert.equal(await featured.textContent(),'Vis rute til oppdrag');
 await featured.click();
 await page.locator('#mapClose').click({timeout:30000});
 if(process.env.GTANJA_SISSEL_APRON==='1'){
  await page.evaluate(()=>qaSisselBackOut());
  await page.waitForFunction(()=>['done','blocked'].includes(qaSisselBackOutStatus().phase),null,{timeout:47000});
  const out=await page.evaluate(()=>qaSisselBackOutStatus());console.log('SISSEL BACKED OUT',JSON.stringify(out));
  assert.equal(out.phase,'done');assert.equal(out.gear,-1);
 }
 await drive('Vaffelstova');
 await mark('sissel-at-station-browser');
 await page.locator('#activityOpen').click({timeout:12000});
 assert.equal(await featured.textContent(),'Start kapittel');
 await featured.click();
 assert.match(await page.locator('#storyPrompt').textContent(),/Sissel: .*kjelde/);
 await choose('Start køyring');
 await act.click({timeout:12000});
 const started=(await save()).active;
 assert.equal(started.id,'story:sladre');assert.equal(started.i,1);
 await mark('sissel-rumour-browser');
 await drive('Bensinstasjonen');
 await act.click({timeout:12000});
 await choose('Eit rykte på Benzen');
 await choose('Eit offisielt vedtak');
 await choose('Berre gata er stengd');
 await choose('Sissel og dei som høyrde ryktet');
 await choose('Fortset oppdraget');
 const fact=(await save()).active;
 assert.equal(fact.i,2);assert.equal(fact.runId,started.runId);
 assert.equal(fact.storyTasks[1].mistakes,1);
 await mark('sissel-facts-browser');
 await drive('Rådhuset');
 await act.click({timeout:12000});
 const papers=(await save()).active;
 assert.equal(papers.i,3);assert.equal(papers.cargo,'boxes');assert.equal(papers.runId,started.runId);
 await mark('sissel-papers-browser');
 await drive('Vaffelstova');
 await act.click({timeout:12000});
 await page.locator('#storyPanel').waitFor({state:'visible'});
 assert.match(await page.locator('#storyPrompt').textContent(),/ikkje fortel dette vidare/);
 const done=await save();
 assert.equal(done.active,null);assert.equal(done.progress.completed['story:sladre'],1);
 assert.equal((await diag()).campaign.next,'story:frode');
 await mark('sissel-completed-browser');
 await page.reload();
 await page.locator('#titleContinue').click({timeout:60000});
 assert.equal((await diag()).campaign.next,'story:frode');
 console.log('SISSEL COMPLETE',JSON.stringify({reward:done.progress.best['story:sladre'],stars:done.progress.stars['story:sladre'],next:'story:frode'}));
}
async function finishBjarte(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 const mark=async name=>{if(process.env.GTANJA_PER_OUT)await writeFile(resolve(process.env.GTANJA_PER_OUT,name+'.json'),JSON.stringify(await page.context().storageState()));};
 const act=page.locator('#activityAction'), featured=page.locator('#featuredStart');
 const choose=text=>page.locator('#storyChoices').getByRole('button',{name:text,exact:true}).click({timeout:12000});
 const drive=async (goal,mode='per')=>{
  const depart=await page.evaluate(mode=>qaHageRoad(mode),mode);
  assert.equal(depart?.goal,goal);
  console.log('BJARTE LEG DEPART',JSON.stringify(depart));
  let arrived;
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:385000,polling:300});}
  finally{arrived=await page.evaluate(()=>qaHageRoadStatus());console.log('BJARTE LEG TRACE',JSON.stringify(arrived));}
  assert.equal(arrived.reason,'arrived');
  assert(arrived.driven>15&&arrived.coupled&&arrived.jump<3);
 };
 if(process.env.GTANJA_BJARTE_RESUME==='1'){
  const saved=(await save()).active;
  assert.equal(saved.id,'story:bjarte');assert.equal(saved.i,1);
  await page.locator('#titleContinue').click({timeout:60000});
  await page.locator('#titleScreen').waitFor({state:'hidden'});
 }else{
 assert.equal((await save()).progress.completed['story:fool'],1);
 await page.locator('#titleJobs').click();
 await featured.waitFor({state:'visible'});
 assert.equal(await page.locator('#featuredInfo').textContent(),'Betrevitar-Bjarte · StropShop');
 assert.equal(await featured.textContent(),'Vis rute til oppdrag');
 await featured.click();
 await page.locator('#mapClose').click({timeout:30000});
 await drive('StropShop');
 await mark('bjarte-at-station-browser');
 await page.locator('#activityOpen').click({timeout:12000});
 assert.equal(await featured.textContent(),'Start kapittel');
 await featured.click();
 assert.match(await page.locator('#storyPrompt').textContent(),/Bjarte: .*aldri rygga/);
 await choose('Start køyring');
 await act.click({timeout:12000});
 await choose('Sjekk fri plass og sikt');
 await choose('Stopp og rett opp ved å køyra fram');
 await choose('Fortset oppdraget');
 const started=(await save()).active;
 assert.equal(started.id,'story:bjarte');assert.equal(started.i,1);assert.equal(started.cargo,'boxes');
 await mark('bjarte-picked-browser');
 await drive('SafeHouse','reverse-approach');
 await mark('bjarte-before-reverse-browser');
 }
 assert(await act.isDisabled(),'Reached SafeHouse without doing reverse yet');
 await page.evaluate(()=>qaBjarteReverse());
 await page.waitForFunction(()=>['done','blocked'].includes(qaBjarteReverseStatus()?.phase),null,{timeout:85000,polling:250});
 const park=await page.evaluate(()=>qaBjarteReverseStatus());
 console.log('BJARTE REVERSE TRACE',JSON.stringify(park));
 assert(park.phase==='done'&&park.ready&&park.gear===-1&&park.reversed>=2&&park.gap<3&&Math.abs(park.angle)<.28);
 if(process.env.GTANJA_REVERSE_METER==='1'){assert(Math.abs(park.reversed-park.actualReverseTravel)<.03,'Displayed reverse distance must equal physical travel');}
 await act.click({timeout:15000});
 assert.equal((await save()).active.i,2);
 await mark('bjarte-reverse-approved-browser');
 if(process.env.GTANJA_REVERSE_METER==='1')return;
 await drive('StropShop');
 await act.click({timeout:12000});
 await page.locator('#storyPanel').waitFor({state:'visible'});
 assert.match(await page.locator('#storyPrompt').textContent(),/akkurat slik/);
 const done=await save();
 assert.equal(done.active,null);assert.equal(done.progress.completed['story:bjarte'],1);
 assert.equal((await diag()).campaign.next,'story:sladre');
 await mark('bjarte-completed-browser');
 await page.reload();
 await page.locator('#titleContinue').click({timeout:60000});
 assert.equal((await diag()).campaign.next,'story:sladre');
 console.log('BJARTE COMPLETE',JSON.stringify({reward:done.progress.best['story:bjarte'],stars:done.progress.stars['story:bjarte'],next:'story:sladre'}));
}
async function reachTommyAcademy(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 const act=page.locator('#activityAction'),featured=page.locator('#featuredStart');
 const mark=async name=>{
  if(!process.env.GTANJA_PER_OUT)return;
  const dest=resolve(process.env.GTANJA_PER_OUT,'tommy-'+name+'-browser.json'),temp=dest+'.tmp';
  await writeFile(temp,JSON.stringify(await page.context().storageState()));
  await rename(temp,dest);
 };
 const choose=text=>page.locator('#storyChoices').getByRole('button',{name:text,exact:true}).click({timeout:15000});
 const drive=async goal=>{
  const depart=await page.evaluate(kind=>qaHageRoad('long-road',kind),goal==='Bensinstasjonen'&&process.env.GTANJA_TOMMY_ROUNDABOUT==='1'?'tommy-via-roundabout':goal==='SafeHouse'&&process.env.GTANJA_TOMMY_APRON==='1'?'tommy-apron-port':goal==='SafeHouse'&&process.env.GTANJA_TOMMY_NORTH==='1'?'tommy-north-port':'cautious-road');
  assert.equal(depart?.goal,goal);
  if(goal==='SafeHouse'&&(process.env.GTANJA_TOMMY_NORTH==='1'||process.env.GTANJA_TOMMY_APRON==='1')&&depart.start.x>310){
    assert(depart.points.some(q=>q.x===324&&q.z===-174.8),'Verify the northern apron route is actually selected');
  }
  console.log('TOMMY LEG DEPART',JSON.stringify(depart));
  let arrived;
  // The game already writes road saves every two seconds. Export the
  // actual browser snapshot periodically; never construct a midway pose.
  let pending=Promise.resolve(), interval;
  if(process.env.GTANJA_PER_OUT){
    interval=setInterval(()=>{
      pending=pending.then(()=>mark('driving')).catch(e=>console.warn('TOMMY CHECKPOINT',e.message));
    },30000);
  }
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:565000,polling:300});}
  finally{clearInterval(interval);await pending;arrived=await page.evaluate(()=>qaHageRoadStatus());console.log('TOMMY LEG TRACE',JSON.stringify(arrived));}
  assert.equal(arrived.reason,'arrived');
  assert(arrived.driven>15&&arrived.coupled&&arrived.jump<3);
 };
 assert.equal((await save()).progress.completed['story:gunnar'],1);
 const initial=(await save()).active;
 if(initial){
  assert.equal(initial.id,'story:tommy');assert([1,2,3].includes(initial.i));
  await page.locator('#titleContinue').click({timeout:60000});
  await page.locator('#titleScreen').waitFor({state:'hidden'});
 }else{
  await page.locator('#titleJobs').click();
  await featured.waitFor({state:'visible'});
  assert.match(await page.locator('#featuredInfo').textContent(),/Tommy Tysse .* Bensinstasjonen/);
  assert.equal(await featured.textContent(),'Vis rute til oppdrag');
  await featured.click();
  await page.locator('#mapClose').click({timeout:30000});
  await drive('Bensinstasjonen');
  await mark('at-station');
  await page.locator('#activityOpen').click({timeout:12000});
  assert.equal(await featured.textContent(),'Start kapittel');
  await featured.click();
  assert.match(await page.locator('#storyPrompt').textContent(),/Tommy: Det handlar om presisjon/);
  await choose('Start køyring');
  await act.click({timeout:12000});
  await choose('Kontrollert transport og rygging');
  await choose('Stopp og korriger');
  await choose('Fortset oppdraget');
  assert.equal((await save()).active?.cargo,'boxes');
  assert.equal((await save()).active?.i,1);
  await mark('picked');
 }
 if(!initial||initial.i===1){
  await drive('Hamna');
  await act.click({timeout:12000});
  assert.equal((await save()).active?.i,2);
  assert.equal((await save()).active?.cargo,null);
  await mark('unloaded');
 }
 if(!initial||initial.i<3){
   await page.locator('#activityHud').waitFor({state:'visible',timeout:15000});
   if(!await act.isEnabled()||!/Start Tommy|Godkjenn/.test(await act.textContent())){
     await drive('SafeHouse');
     await mark('before-academy');
   }
   if(!(await save()).active?.academyResult?.passed){
     assert.match(await act.textContent(),/Start Tommy/);
     await act.click({timeout:15000});
     const d=await diag();
     assert.equal(d.academy.stage,4);
     assert.equal(d.academy.exam,true);
     assert.equal((await save()).active?.academyResult,null);
     console.log('TOMMY ACADEMY REACHED',JSON.stringify({stage:d.academy.stage,exam:d.academy.exam}));
     if(process.env.GTANJA_TOMMY_EXAM!=='1')return;
     const state=()=>page.evaluate(()=>window.academyRoadState());
     const spawn=await state();
     assert(spawn.active&&spawn.exam&&spawn.index===4&&spawn.distance===0&&spawn.automatic);
     assert(await page.evaluate(()=>window.beginBlindsideDrive()));
     try {
       await page.waitForFunction(()=>window.academyRoadState().won||window.academyRoadState().contacts>0||window.academyRoadState().attemptSettled,null,{polling:75,timeout:160000});
     }finally{console.log('TOMMY BLINDSIDE END',JSON.stringify(await state()));}
     const result=await state();
     assert(result.won&&result.inside&&result.reverse>17&&result.contacts===0&&result.forward<.01);
     await page.locator('#academyReturn').click();
     await page.waitForFunction(()=>!window.academyRoadState().active);
     const returned=(await save()).active;
     assert(returned?.academyResult?.passed&&returned.academyResult.stage===4&&returned.academyResult.exam);
     await mark('exam-passed');
     await page.reload();
     await page.locator('#titleContinue').click({timeout:60000});
     assert.equal((await save()).active?.runId,returned.runId);
     assert.deepEqual((await save()).active?.academyResult,returned.academyResult);
   }
   await page.waitForFunction(()=>{const b=document.querySelector('#activityAction');return b&&!b.disabled&&b.textContent==='Godkjenn meisterprøva';},null,{timeout:15000});
   await act.click({timeout:15000});
   assert.equal((await save()).active?.i,3);
   await mark('report-pending');
 }
 await drive('Bensinstasjonen');
 await act.click({timeout:15000});
 await page.locator('#storyPanel').waitFor({state:'visible',timeout:15000});
 assert.match(await page.locator('#storyPrompt').textContent(),/Målebandet seier at du vann/);
 const done=await save();
 assert.equal(done.active,null);
 assert.equal(done.progress.completed['story:tommy'],1);
 assert.equal((await diag()).campaign.next,'story:trine');
 await mark('completed');
 await page.reload();
 await page.locator('#titleContinue').click({timeout:60000});
 assert.equal((await diag()).campaign.next,'story:trine');
 console.log('TOMMY COMPLETE',JSON.stringify({reward:done.progress.best['story:tommy'],stars:done.progress.stars['story:tommy'],next:'story:trine'}));
}

async function finishElk(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 const act=page.locator('#activityAction'),featured=page.locator('#featuredStart'),open=page.locator('#activityOpen');
 const choose=name=>page.locator('#storyChoices').getByRole('button',{name,exact:true}).click({timeout:15000});
 const initial=await save();assert.equal(initial.progress.completed['story:mayor'],1);
 let active=initial.active,runId;
 async function mark(name){
  if(!process.env.GTANJA_PER_OUT)return;
  const dest=resolve(process.env.GTANJA_PER_OUT,'elk-'+name+'-browser.json'),tmp=dest+'.tmp';
  await writeFile(tmp,JSON.stringify(await page.context().storageState()));await rename(tmp,dest);
 }
 async function drive(goal){
  const depart=await page.evaluate(()=>qaHageRoad('long-road','cautious-road'));
  assert.equal(depart?.goal,goal);console.log('ELK LEG DEPART',JSON.stringify(depart));
  let pending=Promise.resolve(),arrived;
  const interval=setInterval(()=>{pending=pending.then(()=>mark('driving')).catch(e=>console.warn('ELK CHECKPOINT',e.message));},30000);
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:565000,polling:300});}
  finally{clearInterval(interval);await pending;arrived=await page.evaluate(()=>qaHageRoadStatus());console.log('ELK LEG TRACE',JSON.stringify(arrived));}
  assert.equal(arrived.reason,'arrived');assert(arrived.driven>5&&arrived.coupled&&arrived.jump<3);
 }
 async function inspectStep(i,cargo){
  const next=(await save()).active;
  assert.equal(next?.id,'story:elk');assert.equal(next.i,i);assert.equal(next.runId,runId);
  if(cargo)assert.equal(next.cargo,cargo);
 }
 if(process.env.GTANJA_ELK_RESUME==='1'){
  assert.equal(active?.id,'story:elk');assert(active.i>=1&&active.i<=4);runId=active.runId;
  await page.locator('#titleContinue').click({timeout:60000});await page.locator('#titleScreen').waitFor({state:'hidden'});
 }else{
  assert.equal(active,null);
  await page.locator('#titleJobs').click();await featured.waitFor({state:'visible'});
  assert.match(await page.locator('#featuredInfo').textContent(),/Elgopaten .* Rådhuset/);
  if(await featured.textContent()==='Vis rute til oppdrag'){
   await featured.click();await page.locator('#mapClose').click({timeout:30000});
   if(!(await open.isVisible())||!(await open.isEnabled()))await drive('Rådhuset');
   await open.click({timeout:12000});
  }
  assert.equal(await featured.textContent(),'Start kapittel');await featured.click();
  assert.match(await page.locator('#storyPrompt').textContent(),/konfirmasjonsbiletet/);
  await choose('Start køyring');await act.click({timeout:15000});
  active=(await save()).active;runId=active?.runId;assert(runId);await inspectStep(1);await mark('started');
 }
 if(active.i<=1){await drive('Byggjevarehuset');await act.click({timeout:15000});await inspectStep(2,'wood');await mark('picture');}
 if(active.i<=2){await drive('Gardane');await act.click({timeout:15000});await inspectStep(3);await mark('sign');}
 if(active.i<=3){await drive('Bensinstasjonen');await act.click({timeout:15000});await inspectStep(4);await mark('reported');}
 await drive('Gardane');await mark('at-return');await act.click({timeout:15000});
 await choose('Elgopaten finst jo!');
 await choose('Det var konfirmasjonsbiletet hans');
 await choose('Unnskyld. Vil du bli venen min?');
 await choose('Fortset oppdraget');
 const done=await save();assert.equal(done.active,null);assert.equal(done.progress.completed['story:elk'],1);
 assert.equal((await diag()).campaign.next,'story:rolf');await mark('completed');
 await page.reload();await page.locator('#titleContinue').click({timeout:60000});
 assert.equal((await diag()).campaign.next,'story:rolf');
 console.log('ELK COMPLETE',JSON.stringify({reward:done.progress.best['story:elk'],stars:done.progress.stars['story:elk'],next:'story:rolf'}));
}

async function finishMayor(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 const act=page.locator('#activityAction'),featured=page.locator('#featuredStart');
 const choose=name=>page.locator('#storyChoices').getByRole('button',{name,exact:true}).click({timeout:15000});
 async function mark(name){
  if(!process.env.GTANJA_PER_OUT)return;
  const dest=resolve(process.env.GTANJA_PER_OUT,'mayor-'+name+'-browser.json'),tmp=dest+'.tmp';
  await writeFile(tmp,JSON.stringify(await page.context().storageState()));await rename(tmp,dest);
 }
 async function drive(goal){
  const depart=await page.evaluate(()=>qaHageRoad('long-road','cautious-road'));
  assert.equal(depart?.goal,goal);
  console.log('MAYOR LEG DEPART',JSON.stringify(depart));
  let pending=Promise.resolve(),arrived;
  const interval=setInterval(()=>{pending=pending.then(()=>mark('driving')).catch(e=>console.warn('MAYOR CHECKPOINT',e.message));},30000);
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:565000,polling:300});}
  finally{clearInterval(interval);await pending;arrived=await page.evaluate(()=>qaHageRoadStatus());console.log('MAYOR LEG TRACE',JSON.stringify(arrived));}
  assert.equal(arrived.reason,'arrived');assert(arrived.driven>5&&arrived.coupled&&arrived.jump<3);
 }
 const original=await save();
 assert.equal(original.progress.completed['story:knut'],1);
 let load=original.active;
 if(process.env.GTANJA_MAYOR_RESUME==='1'){
  assert.equal(load?.id,'story:mayor');assert(load.i>=1&&load.i<=4);
  await page.locator('#titleContinue').click({timeout:60000});
  await page.locator('#titleScreen').waitFor({state:'hidden'});
 }else{
  assert.equal(load,null);
  await page.locator('#titleJobs').click();await featured.waitFor({state:'visible'});
  assert.match(await page.locator('#featuredInfo').textContent(),/Ordførar-Odd .* Rådhuset/);
  if(await featured.textContent()==='Vis rute til oppdrag'){
   await featured.click();await page.locator('#mapClose').click({timeout:30000});
   if(!(await page.locator('#activityOpen').isVisible())||!(await page.locator('#activityOpen').isEnabled()))await drive('Rådhuset');
   await page.locator('#activityOpen').click({timeout:12000});
  }
  assert.equal(await featured.textContent(),'Start kapittel');await featured.click();
  assert.match(await page.locator('#storyPrompt').textContent(),/budsjett på null/);
  await choose('Start køyring');await act.click({timeout:15000});
  load=(await save()).active;assert.equal(load.id,'story:mayor');assert.equal(load.i,1);assert.equal(load.cargo,'wood');
  await mark('wood');
 }
 async function inspectStep(i,cargo){
  const next=(await save()).active;assert.equal(next?.id,'story:mayor');assert.equal(next.i,i);assert.equal(next.runId,load.runId);if(cargo)assert.equal(next.cargo,cargo);
 }
 if(load.i<=1){await drive('Idrettsplass');await act.click({timeout:15000});await inspectStep(2);await mark('scene-delivered');}
 if(load.i<=2){await drive('Vaffelstova');await act.click({timeout:15000});await inspectStep(3,'boxes');await mark('waffles');}
 if(load.i<=3){
  await drive('Idrettsplass');await mark('at-venue');await act.click({timeout:15000});
  await choose('Sceneutstyr før publikum kjem');
  await choose('Tilkomst og rømmingsveg');
  await choose('Trygg scene og avklart leveringsområde');
  await choose('Fortset oppdraget');
  await inspectStep(4);await mark('waffles-delivered');
 }
 await drive('Rådhuset');await act.click({timeout:15000});
 const done=await save();assert.equal(done.active,null);assert.equal(done.progress.completed['story:mayor'],1);
 assert.equal((await diag()).campaign.next,'story:elk');await mark('completed');
 await page.reload();await page.locator('#titleContinue').click({timeout:60000});
 assert.equal((await diag()).campaign.next,'story:elk');
 console.log('MAYOR COMPLETE',JSON.stringify({reward:done.progress.best['story:mayor'],stars:done.progress.stars['story:mayor'],next:'story:elk'}));
}

async function finishKnut(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 const act=page.locator('#activityAction'),featured=page.locator('#featuredStart');
 const mark=async name=>{
  if(!process.env.GTANJA_PER_OUT)return;
  const dest=resolve(process.env.GTANJA_PER_OUT,'knut-'+name+'-browser.json'),temp=dest+'.tmp';
  await writeFile(temp,JSON.stringify(await page.context().storageState()));
  await rename(temp,dest);
 };
 const choose=text=>page.locator('#storyChoices').getByRole('button',{name:text,exact:true}).click({timeout:15000});
 const drive=async goal=>{
  const nearPolice=goal==='Politistasjonen'&&process.env.GTANJA_KNUT_POLICE_APPROACH==='1';
  const depart=await page.evaluate(kind=>qaHageRoad('long-road',kind),nearPolice?'knut-police-approach':goal==='Rådhuset'&&process.env.GTANJA_KNUT_HALL_EAST==='1'?'knut-hall-east':'cautious-road');
  assert.equal(depart?.goal,goal);
  console.log('KNUT LEG DEPART',JSON.stringify(depart));
  let arrived,pending=Promise.resolve(),interval;
  if(process.env.GTANJA_PER_OUT)interval=setInterval(()=>{
    pending=pending.then(()=>mark('driving')).catch(e=>console.warn('KNUT CHECKPOINT',e.message));
  },30000);
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:565000,polling:300});}
  finally{clearInterval(interval);await pending;arrived=await page.evaluate(()=>qaHageRoadStatus());console.log('KNUT LEG TRACE',JSON.stringify(arrived));}
  assert.equal(arrived.reason,'arrived');
  assert(arrived.driven>(nearPolice?6:15)&&arrived.coupled&&arrived.jump<3);
 };
 assert.equal((await save()).progress.completed['story:trine'],1);
 let load;
 if(process.env.GTANJA_KNUT_RESUME==='1'){
  load=(await save()).active;
  assert.equal(load.id,'story:knut');assert([1,2,3].includes(load.i));assert.equal(load.cargo,'boxes');
  await page.locator('#titleContinue').click({timeout:60000});
  await page.locator('#titleScreen').waitFor({state:'hidden'});
 }else{
 await page.locator('#titleJobs').click();
 await featured.waitFor({state:'visible'});
 assert.match(await page.locator('#featuredInfo').textContent(),/Kontor-Knut .* Rådhuset/);
 assert.equal(await featured.textContent(),'Vis rute til oppdrag');
 await featured.click();
 await page.locator('#mapClose').click({timeout:30000});
 await drive('Rådhuset');
 await mark('at-hall');
 await page.locator('#activityOpen').click({timeout:12000});
 assert.equal(await featured.textContent(),'Start kapittel');
 await featured.click();
 assert.match(await page.locator('#storyPrompt').textContent(),/Knut: Saksframlegget manglar vedlegget/);
 await choose('Start køyring');
 await act.click({timeout:12000});
 load=(await save()).active;
 assert.equal(load.id,'story:knut');assert.equal(load.i,1);assert.equal(load.cargo,'boxes');
 await mark('picked');
 }
 if(load.i<=1){
  await drive('Postterminalen');
  await act.click({timeout:15000});
  const sent=(await save()).active;
  assert.equal(sent.i,2);assert.equal(sent.cargo,'boxes');assert.equal(sent.runId,load.runId);
  await mark('sent');
 }
 if(load.i<=2){
  await drive('Politistasjonen');
  await act.click({timeout:15000});
  const police=(await save()).active;
  assert.equal(police.i,3);assert.equal(police.cargo,'boxes');assert.equal(police.runId,load.runId);
  await mark('police');
 }
 await drive('Rådhuset');
 await mark('at-return');
 await act.click({timeout:15000});
 await choose('Saksframlegg og mandat');
 await choose('Relevante fagfråsegner');
 await choose('Komplett, identifiserbar sak til handsaming');
 await choose('Fortset oppdraget');
 const done=await save();
 assert.equal(done.active,null);assert.equal(done.progress.completed['story:knut'],1);
 assert.equal((await diag()).campaign.next,'story:mayor');
 await mark('completed');
 await page.reload();
 await page.locator('#titleContinue').click({timeout:60000});
 assert.equal((await diag()).campaign.next,'story:mayor');
 console.log('KNUT COMPLETE',JSON.stringify({reward:done.progress.best['story:knut'],stars:done.progress.stars['story:knut'],next:'story:mayor'}));
}

async function finishTrine(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 const act=page.locator('#activityAction'),featured=page.locator('#featuredStart');
 const mark=async name=>{
  if(!process.env.GTANJA_PER_OUT)return;
  const dest=resolve(process.env.GTANJA_PER_OUT,'trine-'+name+'-browser.json'),temp=dest+'.tmp';
  await writeFile(temp,JSON.stringify(await page.context().storageState()));
  await rename(temp,dest);
 };
 const choose=text=>page.locator('#storyChoices').getByRole('button',{name:text,exact:true}).click({timeout:15000});
 const drive=async goal=>{
  const depart=await page.evaluate(kind=>qaHageRoad('long-road',kind),goal==='BIR'&&process.env.GTANJA_TRINE_VIA_WESTBANK==='1'?'gunnar-bir-westbank':'cautious-road');
  assert.equal(depart?.goal,goal);
  console.log('TRINE LEG DEPART',JSON.stringify(depart));
  let arrived,pending=Promise.resolve(),interval;
  if(process.env.GTANJA_PER_OUT)interval=setInterval(()=>{
    pending=pending.then(()=>mark('driving')).catch(e=>console.warn('TRINE CHECKPOINT',e.message));
  },30000);
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:565000,polling:300});}
  finally{clearInterval(interval);await pending;arrived=await page.evaluate(()=>qaHageRoadStatus());console.log('TRINE LEG TRACE',JSON.stringify(arrived));}
  assert.equal(arrived.reason,'arrived');
  assert(arrived.driven>(process.env.GTANJA_TRINE_RELEASE==='1'?1:15)&&arrived.coupled&&arrived.jump<3);
 };
 assert.equal((await save()).progress.completed['story:tommy'],1);
 let load;
 if(process.env.GTANJA_TRINE_RESUME==='1'){
  load=(await save()).active;
  assert.equal(load.id,'story:trine');assert([1,2,3].includes(load.i));assert.equal(load.cargo,load.i<3?'boxes':null);
  await page.locator('#titleContinue').click({timeout:60000});
  await page.locator('#titleScreen').waitFor({state:'hidden'});
  if(process.env.GTANJA_TRINE_RELEASE==='1'){
   assert.equal(load.i,3);
   await page.locator('#parkingNow').click({timeout:15000});
   await page.locator('#journeyRelease').click({timeout:15000});
   await page.locator('#journeyPanel').waitFor({state:'hidden',timeout:10000});
   const recovered=(await save()).active;
   assert.equal(recovered.runId,load.runId);
   assert.equal(recovered.i,load.i);
   assert.equal(recovered.cargo,load.cargo);
   assert(Math.hypot(recovered.pose.tx-load.pose.tx,recovered.pose.tz-load.pose.tz)>=1||Math.hypot(recovered.pose.x-load.pose.x,recovered.pose.z-load.pose.z)>=1);
   console.log('TRINE LOCAL RELEASE',JSON.stringify({from:load.pose,to:recovered.pose,i:recovered.i}));
   await mark('released');
  }
 }else{
 await page.locator('#titleJobs').click();
 await featured.waitFor({state:'visible'});
 assert.match(await page.locator('#featuredInfo').textContent(),/Trine Tredal .* PimpMyTrailer/);
 assert.equal(await featured.textContent(),'Vis rute til oppdrag');
 await featured.click();
 await page.locator('#mapClose').click({timeout:30000});
 await drive('PimpMyTrailer');
 await mark('at-pimp');
 await page.locator('#activityOpen').click({timeout:12000});
 assert.equal(await featured.textContent(),'Start kapittel');
 await featured.click();
 assert.match(await page.locator('#storyPrompt').textContent(),/Trine: Ein god hengar er ein som kjem fram med same innhald/);
 await choose('Start køyring');
 await act.click({timeout:12000});
 load=(await save()).active;
 assert.equal(load.id,'story:trine');assert.equal(load.i,1);assert.equal(load.cargo,'boxes');
 await mark('picked');
 }
 if(load.i<=1){
 await drive('Industriparken');
 await act.click({timeout:15000});
 await choose('Lågt, balansert med korrekt kulelast');
 await choose('Sjekka last og sikring');
 await choose('Stopp trygt og sikre på nytt');
 await choose('Fortset oppdraget');
 const brief=(await save()).active;
 assert.equal(brief.i,2);assert.equal(brief.runId,load.runId);
 await mark('brief');
 }
 if(load.i<=2){
 await drive('BIR');
 await mark('at-bir');
 await act.click({timeout:15000});
 const unloaded=(await save()).active;
 assert.equal(unloaded.i,3);assert.equal(unloaded.runId,load.runId);assert.equal(unloaded.cargo,null);
 await mark('unloaded');
 }
 await drive('PimpMyTrailer');
 await act.click({timeout:15000});
 await page.locator('#storyPanel').waitFor({state:'visible',timeout:15000});
 assert.match(await page.locator('#storyPrompt').textContent(),/Tanja held mål/);
 const done=await save();
 assert.equal(done.active,null);assert.equal(done.progress.completed['story:trine'],1);
 assert.equal((await diag()).campaign.next,'story:knut');
 await mark('completed');
 await page.reload();
 await page.locator('#titleContinue').click({timeout:60000});
 assert.equal((await diag()).campaign.next,'story:knut');
 console.log('TRINE COMPLETE',JSON.stringify({reward:done.progress.best['story:trine'],stars:done.progress.stars['story:trine'],next:'story:knut'}));
}

async function finishGunnar(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 const act=page.locator('#activityAction'),featured=page.locator('#featuredStart');
 const mark=async name=>{if(process.env.GTANJA_PER_OUT)await writeFile(resolve(process.env.GTANJA_PER_OUT,'gunnar-'+name+'-browser.json'),JSON.stringify(await page.context().storageState()));};
 const choose=text=>page.locator('#storyChoices').getByRole('button',{name:text,exact:true}).click({timeout:15000});
 const drive=async goal=>{
  const depart=await page.evaluate(kind=>qaHageRoad('long-road',kind),goal==='StropShop'&&process.env.GTANJA_GUNNAR_VIA_TUNNEL==='1'?'gunnar-via-tunnel':goal==='BIR'&&process.env.GTANJA_GUNNAR_VIA_WESTBANK==='1'?'gunnar-bir-westbank':'cautious-road');
  assert.equal(depart?.goal,goal);
  console.log('GUNNAR LEG DEPART',JSON.stringify(depart));
  let arrived;
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:565000,polling:300});}
  finally{arrived=await page.evaluate(()=>qaHageRoadStatus());console.log('GUNNAR LEG TRACE',JSON.stringify(arrived));}
  assert.equal(arrived.reason,'arrived');
  assert(arrived.driven>15&&arrived.coupled&&arrived.jump<3);
 };
 assert.equal((await save()).progress.completed['story:professor'],1);
 let load;
 if(process.env.GTANJA_GUNNAR_RESUME==='1'){
  load=(await save()).active;
  assert.equal(load.id,'story:gunnar');assert([1,2,3].includes(load.i));assert.equal(load.cargo,load.i<3?'boxes':null);
  await page.locator('#titleContinue').click({timeout:60000});
  await page.locator('#titleScreen').waitFor({state:'hidden'});
 }else{
 await page.locator('#titleJobs').click();
 await featured.waitFor({state:'visible'});
 assert.match(await page.locator('#featuredInfo').textContent(),/Gunnar Gaupen .* StropShop/);
 assert.equal(await featured.textContent(),'Vis rute til oppdrag');
 await featured.click();
 await page.locator('#mapClose').click({timeout:30000});
 await drive('StropShop');
 await mark('at-stropshop');
 await page.locator('#activityOpen').click({timeout:12000});
 assert.equal(await featured.textContent(),'Start kapittel');
 await featured.click();
 assert.match(await page.locator('#storyPrompt').textContent(),/Gunnar: Gaupen treng ikkje så mange stropper/);
 await choose('Start køyring');
 await act.click({timeout:12000});
 load=(await save()).active;
 assert.equal(load.id,'story:gunnar');assert.equal(load.i,1);assert.equal(load.cargo,'boxes');
 await mark('picked');
 }
 if(load.i<=1){
 await drive('Byggjevarehuset');
 await act.click({timeout:15000});
 await choose('Stropp med rett kapasitet');
 await choose('Eigna festepunkt på hengaren');
 await choose('Bruk kantvern eller endra føring');
 await choose('Fortset oppdraget');
 const brief=(await save()).active;
 assert.equal(brief.i,2);assert.equal(brief.runId,load.runId);
 await mark('brief');
 }
 if(load.i<=2){
 await drive('BIR');
 await mark('at-bir');
 await act.click({timeout:15000});
 const unloaded=(await save()).active;
 assert.equal(unloaded.i,3);assert.equal(unloaded.runId,load.runId);assert.equal(unloaded.cargo,null);
 await mark('unloaded');
 }
 await drive('StropShop');
 await act.click({timeout:15000});
 await page.locator('#storyPanel').waitFor({state:'visible',timeout:15000});
 assert.match(await page.locator('#storyPrompt').textContent(),/Tanja vann denne/);
 const done=await save();
 assert.equal(done.active,null);assert.equal(done.progress.completed['story:gunnar'],1);
 assert.equal((await diag()).campaign.next,'story:tommy');
 await mark('completed');
 await page.reload();
 await page.locator('#titleContinue').click({timeout:60000});
 assert.equal((await diag()).campaign.next,'story:tommy');
 console.log('GUNNAR COMPLETE',JSON.stringify({reward:done.progress.best['story:gunnar'],stars:done.progress.stars['story:gunnar'],next:'story:tommy'}));
}

async function finishProfessor(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 const mark=async name=>{if(process.env.GTANJA_PER_OUT)await writeFile(resolve(process.env.GTANJA_PER_OUT,name+'.json'),JSON.stringify(await page.context().storageState()));};
 const act=page.locator('#activityAction'), featured=page.locator('#featuredStart');
 const choose=text=>page.locator('#storyChoices').getByRole('button',{name:text,exact:true}).click({timeout:12000});
 const drive=async (goal,mode='long-road')=>{
  const depart=await page.evaluate(({mode,kind})=>qaHageRoad(mode,kind),{mode,kind:goal==='Skule'&&process.env.GTANJA_PROFESSOR_APRON==='1'&&(await save()).active===null?(process.env.GTANJA_PROFESSOR_EAST==='1'?'professor-east':'professor-apron'):goal==='Skule'&&process.env.GTANJA_PROFESSOR_WEST==='1'?'professor-west':'cautious-road'});
  assert.equal(depart?.goal,goal);
  console.log('PROFESSOR LEG DEPART',JSON.stringify(depart));
  let arrived;
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:565000,polling:300});}
  finally{arrived=await page.evaluate(()=>qaHageRoadStatus());console.log('PROFESSOR LEG TRACE',JSON.stringify(arrived));}
  assert.equal(arrived.reason,'arrived');
  assert(arrived.driven>15&&arrived.coupled&&arrived.jump<3);
 };
 if(process.env.GTANJA_PROFESSOR_RESUME==='1'){
  const saved=(await save()).active;
  assert.equal(saved.id,'story:professor');assert.equal(saved.i,2);
  await page.locator('#titleContinue').click({timeout:60000});
  await page.locator('#titleScreen').waitFor({state:'hidden'});
 }else{
 assert.equal((await save()).progress.completed['story:camilla'],1);
 await page.locator('#titleJobs').click();
 await featured.waitFor({state:'visible'});
 assert.equal(await page.locator('#featuredInfo').textContent(),'Professor Pål · Skule');
 assert.equal(await featured.textContent(),'Vis rute til oppdrag');
 await featured.click();
 await page.locator('#mapClose').click({timeout:30000});
 if(process.env.GTANJA_PROFESSOR_APRON==='1'){
  await page.evaluate(()=>qaSisselBackOut());
  await page.waitForFunction(()=>['done','blocked'].includes(qaSisselBackOutStatus().phase),null,{timeout:47000});
  const raw=await page.evaluate(()=>qaSisselBackOutStatus());console.log('PROFESSOR BACKED OUT',JSON.stringify(raw));
  assert.equal(raw.phase,'done');assert.equal(raw.gear,-1);
 }
 await drive('Skule');
 await mark('professor-at-skule-browser');
 await page.locator('#activityOpen').click({timeout:12000});
 assert.equal(await featured.textContent(),'Start kapittel');
 await featured.click();
 assert.match(await page.locator('#storyPrompt').textContent(),/Pål: .*tyngdekrafta/);
 await choose('Start køyring');
 await act.click({timeout:12000});
 const picked=(await save()).active;
 assert.equal(picked.id,'story:professor');assert.equal(picked.i,1);assert.equal(picked.cargo,'boxes');
 await mark('professor-picked-browser');
 await drive('Byggjevarehuset');
 await act.click({timeout:15000});
 await choose('Ein på kvar side, lågt');
 await choose('For låg kulelast og dårleg stabilitet');
 await choose('Kontroller vekt, kulelast og sikring');
 await choose('Fortset oppdraget');
 const brief=(await save()).active;
 assert.equal(brief.id,'story:professor');assert.equal(brief.i,2);assert.equal(brief.cargo,'boxes');
 await mark('professor-brief-browser');
 await drive('SafeHouse','long-road');
 await mark('professor-before-reverse-browser');
 }
 assert(await act.isDisabled(),'Reached SafeHouse without doing reverse yet');
 await page.evaluate(()=>qaBjarteReverse());
 await page.waitForFunction(()=>['done','blocked'].includes(qaBjarteReverseStatus()?.phase),null,{timeout:85000,polling:250});
 const park=await page.evaluate(()=>qaBjarteReverseStatus());
 console.log('PROFESSOR REVERSE TRACE',JSON.stringify(park));
 assert(park.phase==='done'&&park.ready&&park.gear===-1&&park.reversed>=2&&park.gap<3&&Math.abs(park.angle)<.28);
 if(process.env.GTANJA_REVERSE_METER==='1'){assert(Math.abs(park.reversed-park.actualReverseTravel)<.03,'Displayed reverse distance must equal physical travel');}
 await act.click({timeout:15000});
 assert.equal((await save()).active.i,3);
 await mark('professor-reverse-approved-browser');
 if(process.env.GTANJA_REVERSE_METER==='1')return;
 await drive('Skule');
 await act.click({timeout:12000});
 await page.locator('#storyPanel').waitFor({state:'visible'});
 assert.match(await page.locator('#storyPrompt').textContent(),/Fysikken er nøgd/);
 const done=await save();
 assert.equal(done.active,null);assert.equal(done.progress.completed['story:professor'],1);
 assert.equal((await diag()).campaign.next,'story:gunnar');
 await mark('professor-completed-browser');
 await page.reload();
 await page.locator('#titleContinue').click({timeout:60000});
 assert.equal((await diag()).campaign.next,'story:gunnar');
 console.log('PROFESSOR COMPLETE',JSON.stringify({reward:done.progress.best['story:professor'],stars:done.progress.stars['story:professor'],next:'story:gunnar'}));
}
async function explainPetraScore(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const active=(await save()).active;
 assert.equal(active.id,'story:post');
 assert.equal(active.i,2);
 assert.equal(active.stats.handlingFaults,3);
 assert.equal(active.stats.hits,0);
 assert.equal(active.storyTasks[1].mistakes,0);
 await page.locator('#titleContinue').click();
 await page.locator('#titleScreen').waitFor({state:'hidden'});
 const start=await page.evaluate(()=>qaHageRoad('petra'));
 assert.equal(start.goal,'Helsesenter');
 await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:260000,polling:300});
 const trace=await page.evaluate(()=>qaHageRoadStatus());
 assert.equal(trace.reason,'arrived');
 assert(trace.driven>20&&trace.jump<3);
 const before=(await save()).active;
 await page.locator('#activityAction').click({timeout:12000});
 await page.locator('#storyPanel').waitFor({state:'visible'});
 const summary=await page.locator('#storyChoices .missionSummary').textContent({timeout:12000});
 const done=await save();
 console.log('PETRA SCORE DETAIL',JSON.stringify({summary,preSaveHandling:before.stats.handlingFaults,star:done.progress.stars['story:post'],distance:trace.driven}));
 assert.equal(done.progress.completed['story:post'],1);
 assert.equal(done.progress.stars['story:post'],1);
 assert.match(summary,/\b[3-9] merknader til lastkøyringa\b/,'Explain why one star was awarded despite zero collisions and wrong answers');
}
async function finishPetra(page, nils=false, svein=false, tor=false){
 const ch=tor?{id:"tor",prior:"svein",person:"Traktor-Tor · Gardane",first:"Gardane",mid:"Sagbruket",last:"Gardane",next:"camilla",stem:"tor",cargo:"wood",opening:/Tor: .*livsstil/,prompt:/stonga er for lang/,answers:["Planlegg lovleg og forsvarleg transport","Tunge, stabile materialar","Sikring, plassering og eventuell merking"],close:/innrømmer at ein tilhengjar/}:svein?{id:"svein",prior:"frode",person:"Sykkel-Svein · Idrettsplass",first:"Idrettsplass",mid:"Bilverkstaden",last:"Idrettsplass",next:"tor",stem:"svein",opening:/Svein: .*32 av oss/,prompt:/Bakdekket er flatt/,answers:["Pumpe og lappesaker","Fest han med eigna sikring","Vent til trygg passering"],close:/reservepumpe til reservepumpa/}:nils?{id:"fool",prior:"post",person:"Noldusen Nils · Bilverkstaden",first:"Bilverkstaden",mid:"StropShop",last:"Bilverkstaden",next:"bjarte",stem:"nils",opening:/Nils: .*postkasse/,prompt:/Stroppa er skadd/,answers:["Ny uskadd stropp","Godkjende festepunkt","Kontroller last og sikring"],close:/snu teikninga opp ned/}:{id:"post",prior:"vigdis",person:"Post-Petra · Postterminalen",first:"Postterminalen",mid:"Rådhuset",last:"Helsesenter",next:"fool",stem:"petra",opening:/Petra: .*grøne døra/,prompt:/Helse, mottak 2/,answers:["Helsesenter","Sporingsnummeret","Lever til rett mottak"],close:/pakke som kom fram/};
 const sid="story:"+ch.id, nextId="story:"+ch.next;
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 const mark=async name=>{if(process.env.GTANJA_PER_OUT)await writeFile(resolve(process.env.GTANJA_PER_OUT,name+'.json'),JSON.stringify(await page.context().storageState()));};
 const act=page.locator('#activityAction'), featured=page.locator('#featuredStart');
 const choose=text=>page.locator('#storyChoices').getByRole('button',{name:text,exact:true}).click({timeout:12000});
 const drive=async goal=>{
  const depart=await page.evaluate(({kind,mode})=>qaHageRoad(mode,kind),{mode:svein||tor?'long-road':'petra',kind:nils&&goal===ch.first&&process.env.GTANJA_NILS_DETOUR==='1'?'forecourt':svein&&goal===ch.mid&&process.env.GTANJA_SVEIN_VIA_WEST==='1'?'svein-via-west':tor&&process.env.GTANJA_TOR_CAUTIOUS==='1'?'cautious-road':tor&&goal===ch.mid&&process.env.GTANJA_TOR_BYPASS==='1'?'tor-farm-bypass':'normal'});
  assert.equal(depart?.goal,goal);
  console.log(ch.stem.toUpperCase()+' LEG DEPART',JSON.stringify(depart));
  let arrived;
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:svein||tor?570000:390000,polling:300});}
  finally{arrived=await page.evaluate(()=>qaHageRoadStatus());console.log(ch.stem.toUpperCase()+' LEG TRACE',JSON.stringify(arrived));}
  assert.equal(arrived.reason,'arrived');
  assert(arrived.driven>10&&arrived.coupled&&arrived.jump<3);
 };
 let picked;
 if(svein&&process.env.GTANJA_SVEIN_RESUME==='1'||tor&&process.env.GTANJA_TOR_RESUME==='1'){
  picked=(await save()).active;
  assert.equal(picked.id,sid);assert([1,2].includes(picked.i));assert.equal(picked.cargo,ch.cargo??'boxes');
  await page.locator('#titleContinue').click({timeout:60000});
  await page.locator('#titleScreen').waitFor({state:'hidden'});
 }else{
 assert.equal((await save()).progress.completed['story:'+ch.prior],1);
 await page.locator('#titleJobs').click();
 await featured.waitFor({state:'visible'});
 assert.equal(await page.locator('#featuredInfo').textContent(),ch.person);
 assert.equal(await featured.textContent(),'Vis rute til oppdrag');
 await featured.click();
 await page.locator('#mapClose').click({timeout:30000});
 await drive(ch.first);
 await mark(ch.stem+'-at-station-browser');
 await page.locator('#activityOpen').click({timeout:12000});
 assert.equal(await featured.textContent(),'Start kapittel');
 await featured.click();
 assert.match(await page.locator('#storyPrompt').textContent(),ch.opening);
 await choose('Start køyring');
 await act.click({timeout:12000});
 picked=(await save()).active;
 assert.equal(picked.id,sid);
 assert.equal(picked.i,1);assert.equal(picked.cargo,ch.cargo??'boxes');
 await mark(ch.stem+'-picked-browser');
 }
 if(picked.i===1){
 await drive(ch.mid);
 await act.click({timeout:12000});
 assert.match(await page.locator('#storyPrompt').textContent(),ch.prompt);
 for(const label of ch.answers)await choose(label);
 await choose('Fortset oppdraget');
 const resolved=(await save()).active;
 assert.equal(resolved.runId,picked.runId);
 assert.equal(resolved.i,2);
 assert.equal(resolved.storyTasks[1].mistakes,0);
 assert.equal(resolved.cargo,ch.cargo??'boxes');
 await mark(ch.stem+'-midway-browser');
 }
 await drive(ch.last);
 await act.click({timeout:12000});
 await page.locator('#storyPanel').waitFor({state:'visible',timeout:14000});
 assert.match(await page.locator('#storyPrompt').textContent(),ch.close);
 const done=await save();
 assert.equal(done.active,null);
 assert.equal(done.progress.completed[sid],1);
 assert.equal((await diag()).campaign.next,nextId);
 await mark(ch.stem+'-completed-browser');
 await page.reload();
 await page.locator('#titleContinue').click({timeout:60000});
 assert.equal((await diag()).campaign.next,nextId);
 console.log(ch.stem.toUpperCase()+' COMPLETE',JSON.stringify({best:done.progress.best[sid],stars:done.progress.stars[sid],next:nextId}));
}
async function finishVigdis(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 const mark=async name=>{if(process.env.GTANJA_PER_OUT)await writeFile(resolve(process.env.GTANJA_PER_OUT,name+'.json'),JSON.stringify(await page.context().storageState()));};
 const act=page.locator('#activityAction'), featured=page.locator('#featuredStart');
 const choose=text=>page.locator('#storyChoices').getByRole('button',{name:text,exact:true}).click({timeout:12000});
 const drive=async goal=>{
  const depart=await page.evaluate(()=>qaHageRoad('vigdis'));
  assert.equal(depart?.goal,goal);
  console.log('VIGDIS LEG DEPART',JSON.stringify(depart));
  let arrived;
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:390000,polling:300});}
  finally{arrived=await page.evaluate(()=>qaHageRoadStatus());console.log('VIGDIS LEG TRACE',JSON.stringify(arrived));}
  assert.equal(arrived.reason,'arrived');
  assert(arrived.driven>15&&arrived.coupled&&arrived.jump<3);
 };
 assert.equal((await save()).progress.completed['story:per'],1);
 await page.locator('#titleJobs').click();
 await featured.waitFor({state:'visible'});
 assert.match(await page.locator('#featuredInfo').textContent(),/Vaffel-Vigdis · Vaffelstova/);
 assert.equal(await featured.textContent(),'Vis rute til oppdrag');
 await featured.click();
 await page.locator('#mapClose').click({timeout:30000});
 await drive('Vaffelstova');
 await mark('vigdis-at-station-browser');
 await page.locator('#activityOpen').click({timeout:12000});
 assert.equal(await featured.textContent(),'Start kapittel');
 await featured.click();
 assert.match(await page.locator('#storyPrompt').textContent(),/Vigdis: .*Vaflane/);
 await choose('Start køyring');
 await act.click({timeout:12000});
 const picked=(await save()).active;
 assert.equal(picked.id,'story:vigdis');
 assert.equal(picked.i,1);assert.equal(picked.cargo,'boxes');
 await mark('vigdis-picked-browser');
 await drive('Idrettsplass');
 await act.click({timeout:12000});
 assert.match(await page.locator('#storyPrompt').textContent(),/rørekassa/);
 await choose('Lågt og sentrert');
 await choose('Kassane merkte dommarbord');
 await choose('At lasta er sikra og stabil');
 await choose('Fortset oppdraget');
 const delivered=(await save()).active;
 assert.equal(delivered.runId,picked.runId);
 assert.equal(delivered.i,2);
 assert.equal(delivered.cargo,null);
 assert.equal(delivered.storyTasks[1].mistakes,0);
 await mark('vigdis-delivered-browser');
 await drive('Vaffelstova');
 await act.click({timeout:12000});
 await page.locator('#storyPanel').waitFor({state:'visible',timeout:14000});
 assert.match(await page.locator('#storyPrompt').textContent(),/Vaffelen har framleis fire hjørne/);
 const done=await save();
 assert.equal(done.active,null);
 assert.equal(done.progress.completed['story:vigdis'],1);
 assert.equal((await diag()).campaign.next,'story:post');
 await mark('vigdis-completed-browser');
 await page.reload();
 await page.locator('#titleContinue').click({timeout:60000});
 assert.equal((await diag()).campaign.next,'story:post');
 console.log('VIGDIS COMPLETE',JSON.stringify({best:done.progress.best['story:vigdis'],stars:done.progress.stars['story:vigdis'],next:'story:post'}));
}
async function verifyPerCopy(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 assert.equal((await save()).active,null);
 assert.equal((await save()).progress.completed['story:kvist'],1);
 await page.locator('#titleJobs').click();
 const featured=page.locator('#featuredStart');
 await featured.waitFor({state:'visible'});
 assert.equal(await featured.textContent(),'Start kapittel');
 await featured.click();
 const choose=label=>page.locator('#storyChoices').getByRole('button',{name:label,exact:true}).click({timeout:15000});
 await choose('Start køyring');
 await page.locator('#activityAction').click({timeout:15000});
 await choose('Kvar såg du ho sist?');
 await choose('Styr praten tilbake til ombruk');
 assert.doesNotMatch(await page.locator('#storyChoices').textContent(),/BIR/);
 await choose('Då sjekkar eg Ombruksbutikken.');
 await choose('Fortset oppdraget');
 const state=(await save()).active;
 assert.equal(state.id,'story:per');assert.equal(state.i,1);
 assert.equal(state.storyTasks[0].mistakes,0);
 assert.equal(await page.evaluate(()=>lightningDiagnostics().navigation.goal),'Ombruksbutikken');
 console.log('PER COPY MATCHES LIVE DESTINATION');
}
async function routeToPer(page){
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const diag=()=>page.evaluate(()=>lightningDiagnostics());
 assert.equal((await save()).progress.completed['story:kvist'],1);
 assert.equal((await save()).active,null);
 await page.locator('#titleJobs').click();
 await page.locator('#activityBoard').waitFor({state:'visible'});
 assert.match(await page.locator('#featuredTitle').textContent(),/Grillrista som forsvann/);
 assert.match(await page.locator('#featuredInfo').textContent(),/Pratesjuke Per · Bensinstasjonen/);
 assert.equal(await page.locator('#featuredStart').textContent(),'Vis rute til oppdrag');
 await page.locator('#featuredStart').click();
 await page.locator('#activityBoard').waitFor({state:'hidden'});
 await page.waitForFunction(()=>lightningDiagnostics().navigation.goal);
 const d=await diag();
 console.log('PER IN-BIR HANDOFF',JSON.stringify({from:d.position,goal:d.navigation.goal,route:d.navigation.route?.points?.length,mapTitle:await page.locator('#cityMap header strong').textContent()}));
 assert.match(d.navigation.goal,/ut|port/i);
 await page.locator('#mapClose').click();
 const start=await page.evaluate(()=>qaHageRoad('exit'));
 assert(start?.total>20,JSON.stringify(start));
 console.log('PER BIR EXIT DEPART',JSON.stringify(start));
 try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:275000,polling:300});}
 finally{
  const report=await page.evaluate(()=>({gate:document.body.classList.contains('birWorld'),nav:lightningDiagnostics().navigation.goal,done:lightningDiagnostics().cityProgress.completed['story:kvist'],trace:qaHageRoadStatus()}));
  console.log('PER BIR EXIT TRACE',JSON.stringify(report));
  assert.equal(report.trace.reason,'arrived');
  assert.equal(report.gate,false);
  assert.equal(report.done,1);
  assert.equal(report.nav,'Bensinstasjonen','Selected chapter route should continue after the mandatory BIR exit');
 }
 assert.equal((await save()).active,null,'Routing must not start the story before meeting Per');
 if(process.env.GTANJA_PER_OUT)await writeFile(resolve(process.env.GTANJA_PER_OUT,'per-from-gate-browser.json'),JSON.stringify(await page.context().storageState()));
 const journey=await page.evaluate(()=>qaHageRoad('per'));
 assert.equal(journey?.goal,'Bensinstasjonen');
 console.log('PER ROAD DEPART',JSON.stringify(journey));
 let arrived;
 try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:385000,polling:300});}
 finally{
  arrived=await page.evaluate(()=>qaHageRoadStatus());
  console.log('PER ROAD TRACE',JSON.stringify(arrived));
 }
 assert.equal(arrived.reason,'arrived');
 assert(arrived.driven>20&&arrived.coupled&&arrived.jump<3);
 if(process.env.GTANJA_PER_OUT)await writeFile(resolve(process.env.GTANJA_PER_OUT,'per-at-station-browser.json'),JSON.stringify(await page.context().storageState()));
 const board=page.locator('#activityOpen'),featured=page.locator('#featuredStart');
 await board.click({timeout:12000});
 await featured.waitFor({state:'visible'});
 assert.equal(await featured.textContent(),'Start kapittel');
 await featured.click();
 await page.locator('#storyPanel').waitFor({state:'visible'});
 assert.match(await page.locator('#storyPrompt').textContent(),/Per:.*1997/);
 const choose=text=>page.locator('#storyChoices').getByRole('button',{name:text,exact:true}).click({timeout:12000});
 await choose('Start køyring');
 const action=page.locator('#activityAction');
 await action.waitFor({state:'visible'});
 await action.click();
 assert.match(await page.locator('#storyPrompt').textContent(),/mista grillrista/);
 await choose('Korleis var ferien i 1997?');
 assert.match(await page.locator('#storyPrompt').textContent(),/mista grillrista/);
 await choose('Kvar såg du ho sist?');
 assert.match(await page.locator('#storyPrompt').textContent(),/ny historie/);
 const mid=(await save()).active;
 assert.equal(mid.id,'story:per');
 assert.equal(mid.storyTasks[0].mistakes,1);
 await page.reload();
 await page.locator('#titleContinue').click({timeout:60000});
 await page.locator('#titleScreen').waitFor({state:'hidden'});
 await action.click({timeout:20000});
 assert.match(await page.locator('#storyPrompt').textContent(),/ny historie/);
 await choose('Styr praten tilbake til ombruk');
 await choose('Då sjekkar eg Ombruksbutikken.');
 await choose('Fortset oppdraget');
 const next=(await save()).active;
 assert.equal(next.id,'story:per');
 assert.equal(next.runId,mid.runId);
 assert.equal(next.i,1);
 assert.equal(next.storyTasks[0].mistakes,1);
 assert(next.storyTasks[0].done);
 assert.equal((await diag()).navigation.goal,'Ombruksbutikken');
 if(process.env.GTANJA_PER_OUT)await writeFile(resolve(process.env.GTANJA_PER_OUT,'per-after-dialogue-browser.json'),JSON.stringify(await page.context().storageState()));
 console.log('PER DIALOGUE PASS',JSON.stringify({run:next.runId,goal:'Ombruksbutikken',driven:arrived.driven,phase:next.i,mistakes:next.storyTasks[0].mistakes}));

 console.log('PER ROUTE',JSON.stringify({from:d.position,goal:d.navigation.goal,points:d.navigation.route.points.length}));
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check(process.env.GTANJA_ELK==='1'?'Elgopaten actual campaign from Ordførar-Odd':process.env.GTANJA_MAYOR==='1'?'Ordførar-Odd actual campaign from Kontor-Knut':process.env.GTANJA_KNUT==='1'?'Kontor-Knut actual campaign from Trine':process.env.GTANJA_TRINE==='1'?'Trine Tredal actual campaign from Tommy':process.env.GTANJA_TOMMY_REAL==='1'?'Tommy Academy road entry from genuine Gunnar completion':process.env.GTANJA_GUNNAR==='1'?'Gunnar Gaupen from genuine Professor Pål completion':process.env.GTANJA_PROFESSOR==='1'?'Professor Pål from genuine Camilla completion':process.env.GTANJA_CAMILLA==='1'?'Camping-Camilla from genuine Tor completion':process.env.GTANJA_TOR==='1'?'Traktor-Tor from genuine Svein completion':process.env.GTANJA_SVEIN==='1'?'Sykkel-Svein from genuine Frode completion':process.env.GTANJA_FRODE==='1'?'Fiskar-Frode from genuine Sissel completion':process.env.GTANJA_SISSEL==='1'?'Sladre-Sissel full chapter from genuine Bjarte completion':process.env.GTANJA_BJARTE==='1'?'Bjarte reverse and return from real Nils completion':process.env.GTANJA_PER_COPY==='1'?'Per dialogue names the actual destination':process.env.GTANJA_NILS==='1'?'Nils delivery from genuine Petra completion':process.env.GTANJA_PETRA_SCORE==='1'?'Petra outcome explains load handling score':process.env.GTANJA_PETRA==='1'?'Post-Petra delivery from genuine Vigdis completion':process.env.GTANJA_VIGDIS==='1'?'Vaffel-Vigdis delivery from genuine Per completion':'Per reached and conversation resumed from actual Hagebonanza completion',preview?'/preview-ow3/weltbau.html?entry=menu':'/','/'+entryDir+'/weltbau.html',{viewport:{width:1280,height:720}},process.env.GTANJA_ELK==='1'?finishElk:process.env.GTANJA_MAYOR==='1'?finishMayor:process.env.GTANJA_KNUT==='1'?finishKnut:process.env.GTANJA_TRINE==='1'?finishTrine:process.env.GTANJA_TOMMY_REAL==='1'?reachTommyAcademy:process.env.GTANJA_GUNNAR==='1'?finishGunnar:process.env.GTANJA_PROFESSOR==='1'?finishProfessor:process.env.GTANJA_CAMILLA==='1'?finishCamilla:process.env.GTANJA_TOR==='1'?page=>finishPetra(page,false,false,true):process.env.GTANJA_SVEIN==='1'?page=>finishPetra(page,false,true):process.env.GTANJA_FRODE==='1'?finishFrode:process.env.GTANJA_SISSEL==='1'?finishSissel:process.env.GTANJA_BJARTE==='1'?finishBjarte:process.env.GTANJA_PER_COPY==='1'?verifyPerCopy:process.env.GTANJA_NILS==='1'?page=>finishPetra(page,true):process.env.GTANJA_PETRA_SCORE==='1'?explainPetraScore:process.env.GTANJA_PETRA==='1'?finishPetra:process.env.GTANJA_VIGDIS==='1'?finishVigdis:process.env.GTANJA_PER_FINISH==='1'?finishPer:routeToPer);
}finally{if(browser)await browser.close();await new Promise(done=>server.close(done));}
