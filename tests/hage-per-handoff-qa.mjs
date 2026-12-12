import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const root = fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, '');
const types = {'.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript',
  '.css':'text/css', '.svg':'image/svg+xml', '.json':'application/json', '.wasm':'application/wasm'};
const cdn = 'https://cdn.jsdelivr.net/npm/playcanvas@2.8.0/';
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
  for(const group of saved.origins)group.origin=origin;
  const page = await browser.newPage({...options,storageState:saved});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(cdn + '**', async route => {
    const file = resolve(engine, new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1]);
    if (!file.startsWith(engine + sep)) return route.abort();
    await route.fulfill({body: await readFile(file), contentType: 'text/javascript'});
  });
  await page.route('**/fjord-drive/main-33.mjs*',async route=>route.fulfill({contentType:'text/javascript',body:(await readFile(resolve(root,'fjord-drive/main-33.mjs'),'utf8'))+'\n'+roadProbe}));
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
window.qaHageRoad=(mode='home')=>{
 const exiting=mode==='exit',gate=mode==='gate', station=mode==='station', bir=mode==='public';
 const target=gate?{x:birExitGoal.x,z:birExitGoal.z-26,label:'BIR · Innkøyring'}:navigationGoal();
 const path=gate?{points:[{x:birExitGoal.x,z:birExitGoal.z-9}]}:roadRoute(target);
 if(!target||!path||!path.points.length)return null;
 const drop=station&&hardanger.bir.stations.find(row=>row.id===target.id);

 // Navigation graph ends on the public road. Take the final site approach as
 // a driver does, steering normally from the road endpoint to the marker.
 const start={x:p.x,z:p.z}, distance=p.distance;
 const points=[start,...path.points,{x:target.x,z:target.z}].filter((q,i,a)=>!i||Math.hypot(q.x-a[i-1].x,q.z-a[i-1].z)>.1);
 const buttons=Array.from({length:17},()=>({pressed:false,touched:false,value:0}));
 const fake={id:'Xbox One Controller',index:0,mapping:'standard',connected:true,axes:[0,0,0,0],buttons};
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[fake]});
 const started=performance.now();
 const lengths=[0];for(let i=1;i<points.length;i++)lengths[i]=lengths[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z);
 let progress=0,stopReason=null,nearRest=0,largestJump=0,last=start,nextMilestone=25,lastSample=0;
 const samples=[], recoveryEvents=[];
 let sweep=null,stallAt=0,recovery=null,attempt=0,neutralUntil=0;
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
  function playableStop(){return exiting?!birWorld&&d<7.5:gate?birWorld&&d<7.5:station?!!drop&&hardanger.bir.atStation(p,drop):bir?d<8.2:ready(cityJob,p)}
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
  if(d>11&&Math.abs(p.speed)<.035&&actualInput.gas>.2&&!actualInput.brake){
   if(!stallAt){stallAt=now;recoveryLog('standstill-start',{mode});}
   if(now-stallAt>5000&&attempt<3){
    attempt++;recovery={at:now,x:p.x,z:p.z};
    recoveryLog('standstill-after-5-seconds',{mode,attempt});
    set(6,0);set(7,0);fake.axes[0]=0;return;
   }
  }else stallAt=0;

  if(p.distance-distance>=nextMilestone){console.log('HAGE ROAD MILESTONE '+JSON.stringify({driven:p.distance-distance,...sample()}));nextMilestone+=25;}
  if(performance.now()-lastSample>1500){lastSample=performance.now();samples.push(sample());if(samples.length>9)samples.shift();}
  const playable=playableStop();
  if(playable&&Math.abs(p.speed)<.20)nearRest++;else nearRest=0;
  if(nearRest>3||performance.now()-started>(bir?370000:gate?90000:exiting?260000:station?175000:145000)||!homeState.coupled||paused){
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
  const toward=point(Math.min(lengths.at(-1),progress+Math.max(5,Math.abs(p.speed)*1.2)));
  const aim=Math.atan2(toward.x-p.x,toward.z-p.z),err=Math.atan2(Math.sin(aim-p.yaw),Math.cos(aim-p.yaw));
  const steer=limit(err*1.7,-1,1);fake.axes[0]=-Math.sign(steer)*(Math.abs(steer)<.015?0:.13+.87*Math.abs(steer));
  const stop=exiting?2.5:station?3.4:gate?3.0:7.0;
  const wanted=d<15?limit((d-stop)*.32,0,gate?2.7:2.1):Math.abs(err)>.55?2.1:gate?3.2:5.5;
  set(7,wanted>0?limit(.16+(wanted-p.speed)*.20,0,.72):0);
  set(6,wanted===0?.5:p.speed>wanted+1?.28:0);
  if(performance.now()-started<300){set(6,0);set(7,0);fake.axes[0]=0;}
 });
 return {start,heading:p.yaw,goal:goalName(target),target:{x:target.x,z:target.z},points:points.slice(0,4),roadEnd:path.points.at(-1),total:lengths.at(-1)};
};
`;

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
 console.log('PER ROUTE',JSON.stringify({from:d.position,goal:d.navigation.goal,points:d.navigation.route.points.length}));
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('Per listed and routed from actual Hagebonanza completion','/','/fjord-drive/weltbau.html',{viewport:{width:1280,height:720}},routeToPer);
}finally{if(browser)await browser.close();await new Promise(done=>server.close(done));}
