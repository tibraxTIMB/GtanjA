import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile,writeFile} from 'node:fs/promises';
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
  // Only a genuine browser-produced approved checkpoint may be resumed.
  const resume=process.env.GTANJA_HAGE_RESUME&&JSON.parse(await readFile(process.env.GTANJA_HAGE_RESUME,'utf8'));
  if(resume)for(const group of resume.origins)group.origin=origin;
  const page = await browser.newPage({...options,...(resume?{storageState:resume}:{})});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console',msg=>{if(/^HAGE (ROAD MILESTONE|RECOVERY)/.test(msg.text()))console.log(msg.text());});
  await page.route(cdn + '**', async route => {
    const file = resolve(engine, new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1]);
    if (!file.startsWith(engine + sep)) return route.abort();
    await route.fulfill({body: await readFile(file), contentType: 'text/javascript'});
  });
  // Read-only pointer aim instrumentation; placement remains real mouse input.
  await page.route('**/fjord-drive/load-render-22.mjs', async route=>{
    let js=await readFile(resolve(root,'fjord-drive/load-render-22.mjs'),'utf8');
    const hit='events.select(item.id);return}}';assert(js.includes(hit));
    js=js.replace(hit,'window.qaDragPlane=()=>({y:grab?.planeY,offset:grab?.offset});'+hit);
    await route.fulfill({contentType:'text/javascript',body:js});
  });
  await page.route('**/fjord-drive/drive-21.mjs*',async route=>{
    const js=await readFile(resolve(root,'fjord-drive/drive-21.mjs'),'utf8');
    const hit='this.impact=Math.min(1,Math.abs(this.speed)/5);Object.assign(this,old)';
    assert(js.includes(hit));
    const trace=`if(globalThis.qaHageSweep)globalThis.qaHageSweep({
      gateHit,parkedHit,
      carBefore:[...overlaps(old.x,old.z,old.yaw,2.4,1.02)],carAfter:[...carAfter],
      trailerBefore:[...overlaps(old.tx,old.tz,old.tyaw,1.6,1.02)],trailerAfter:[...trailerAfter],
      nextArticulation:next,priorArticulation:alpha,gear:g,candidateSpeed:this.speed
    });`;
    await route.fulfill({contentType:'text/javascript',body:js.replace(hit,trace+hit)});
  });
  await page.route('**/fjord-drive/main-33.mjs*',async route=>route.fulfill({contentType:'text/javascript',body:(await readFile(resolve(root,'fjord-drive/main-33.mjs'),'utf8'))+'\n'+roadProbe}));
  try {
    if(init&&!resume)await page.addInitScript(init);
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

// Read-only driving diagnostics and ordinary synthetic controller input.
const roadProbe=String.raw`
window.qaHageRoad=(mode='home')=>{
 const gate=mode==='gate', station=mode==='station', bir=mode==='public';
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
  function playableStop(){return gate?birWorld&&d<7.5:station?!!drop&&hardanger.bir.atStation(p,drop):bir?d<8.2:ready(cityJob,p)}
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
  if(nearRest>3||performance.now()-started>(bir?370000:gate?90000:station?175000:145000)||!homeState.coupled||paused){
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
  const stop=station?3.4:gate?3.0:7.0;
  const wanted=d<15?limit((d-stop)*.32,0,gate?2.7:2.1):Math.abs(err)>.55?2.1:gate?3.2:5.5;
  set(7,wanted>0?limit(.16+(wanted-p.speed)*.20,0,.72):0);
  set(6,wanted===0?.5:p.speed>wanted+1?.28:0);
  if(performance.now()-started<300){set(6,0);set(7,0);fake.axes[0]=0;}
 });
 return {start,heading:p.yaw,goal:goalName(target),target:{x:target.x,z:target.z},points:points.slice(0,4),roadEnd:path.points.at(-1),total:lengths.at(-1)};
};
`;

// Test-only precondition: award the already-covered Berit chapter and park at
// Hagesenteret. No Hagebonanza mission, draft, inventory or progress seeded.
function seedHagesenteret(){
 if(window!==window.top||localStorage.getItem('gtanja.citysession.v1'))return;
 const home={coupled:true,wire:true,plug:true,jack:true};
 const pose={x:-190,z:-190,yaw:0,tx:-190,tz:-194.8,tyaw:0};
 const progress={credits:180,completed:{'story:berit':1},stars:{'story:berit':2}};
 localStorage.setItem('gtanja.citysession.v1',JSON.stringify({version:1,free:{home,pose},active:null,progress,npc:{xp:80,done:{}}}));
}

async function testGardenSafety(page){
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 if(process.env.GTANJA_HAGE_RESUME){
  const active=(await read()).active;
  assert.equal(active?.id,'story:kvist');
  assert([1,2].includes(active.i));
  assert.deepEqual(active.profile.cargo.map(item=>item.kg),[40,25,18,40]);
  await page.locator('#titleContinue').click();
  await page.locator('#titleScreen').waitFor({state:'hidden'});
  console.log('HAGE ORIGINAL APPROVAL BROWSER SAVE RESTORED',active.runId);
  if(active.i===1)await driveToSafeHouse(page,read,active);
  else await driveToBir(page,read,active);
  return;
 }
 const select=label=>page.locator('#storyChoices').getByRole('button',{name:label,exact:true}).click();
 const accept=async()=>{
  await page.locator('#featuredStart').click();
  await page.locator('#storyPanel').waitFor({state:'visible'});
  assert.match(await page.locator('#storyTitle').textContent(),/Hagebonanza/);
  await select('Start køyring');
 };
 const workshop=async()=>{
  await page.locator('#activityAction').click();
  await page.locator('#loadOverlay').waitFor({state:'visible'});
  const frame=await (await page.locator('#loadFrame').elementHandle()).contentFrame();
  await frame.waitForFunction(()=>window.loadDiagnostics?.()?.renderer===true,null,{timeout:45000});
  return frame;
 };
 const status=frame=>frame.evaluate(()=>{const d=window.loadDiagnostics();return {
  mission:d.state.mission.id, net:d.state.net, issues:d.issues,
  items:d.state.items.filter(x=>x.loaded).map(({id,x,z,rot,kg})=>({id,x,z,rot,kg}))
 };});
 assert.equal((await read()).active,null);
 await page.locator('#titleJobs').click();
 await page.locator('#activityBoard').waitFor({state:'visible'});
 await accept();
 const frame=await workshop();
 assert.equal((await status(frame)).mission,'garden');
 assert.deepEqual((await status(frame)).items,[]);
 await frame.locator('#start').click();
 const before=(await read()).active;
 const reject=async(label,frame)=>{
  await frame.locator('[data-step=check]').click();
  assert(await frame.locator('#finish').isEnabled());
  await frame.locator('#finish').click();
  const reason=await frame.locator('#checkIssue').textContent();
  assert(reason&&reason!=='Klar til kontroll.',label);
  assert(await page.locator('#loadOverlay').isVisible(),label);
  assert.deepEqual(((await read()).active).loadApproved,before.loadApproved,label);
  assert.equal(((await read()).active).i,0,label);
  console.log('GARDEN REJECTED',label,reason,JSON.stringify(await status(frame)));
  return reason;
 };
 // Broken/unsafe actions use only player-facing mouse controls.
 assert.match(await reject('empty load',frame),/tomt|gjenstand/);
 for(let i=0;i<4;i++){
  await frame.locator('[data-step=load]').click();
  await frame.locator('#objectMenuOpen').click();
  await frame.locator('#assist').click();
  if(await frame.locator('#objectClose').isVisible())await frame.locator('#objectClose').click();
  const current=await status(frame);
  assert.equal(current.items.length,i+1,JSON.stringify(current));
  if(i===0)assert.match(await reject('one of four loaded',frame),/Alle gjenstandane/);
  if(i<3)await frame.locator('#next').click();
 }
 assert.match(await reject('four loaded but unsecured',frame),/Sikra den stabla lasta/);
 assert.equal((await read()).progress.completed['story:berit'],1);
 const packed=await status(frame);
 assert.equal(packed.items.reduce((mass,item)=>mass+item.kg,0),123);
 assert.equal(packed.net,false);
 await page.reload();
 await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
 await page.locator('#titleContinue').click();
 const reopened=await workshop();
 assert.deepEqual(await status(reopened),packed);
 assert.equal((await read()).active.runId,before.runId);
 assert.equal((await read()).active.i,0);
 console.log('GARDEN REJECTED DRAFT RESTORED',JSON.stringify(packed));

 const itemLabel=reopened.locator('#objectMenuOpen');
 await reopened.locator('[data-step=load]').click();
 for(let i=0;i<4&&!/Jordsekk 2/.test(await itemLabel.textContent());i++)await reopened.locator('#next').click();
 assert.match(await itemLabel.textContent(),/Jordsekk 2/);
 await itemLabel.click();
 await reopened.locator('#rotate').click();
 await reopened.locator('#objectClose').click();
 assert.equal((await status(reopened)).items.find(o=>o.id==='soil2').rot,0);
 await reopened.locator('#cameraOpen').click();
 await reopened.locator('[data-view=top]:visible').click();
 const box=await page.locator('#loadFrame').boundingBox();
 const from=await reopened.evaluate(()=>loadDiagnostics().point('soil2'));
 assert(box&&from);
 await page.mouse.move(box.x+from.x,box.y+from.y);
 await page.mouse.down();
 try{
  const target=await reopened.evaluate(()=>{
   const {y,offset}=qaDragPlane();
   return loadDiagnostics().point('soil2',[-.45-offset[0],y,-.94-.85-offset[1]]);
  });
  await page.mouse.move(box.x+target.x,box.y+target.y,{steps:14});
  assert.equal(await reopened.locator('#dropHint').getAttribute('data-state'),'valid');
 }finally{await page.mouse.up();}
 const rearranged=await status(reopened);
 assert.equal(rearranged.items.length,4);
 const moved=rearranged.items.find(o=>o.id==='soil2');
 assert.equal(moved.x,-.45);assert.equal(moved.z,.85);
 await reopened.locator('[data-step=rig]').click();
 await reopened.locator('#groupRig').click();
 assert.equal(await reopened.locator('#groupRig').textContent(),'Løys felles');
 assert.match(await reject('group straps, net still missing',reopened),/Sikra den stabla lasta/);
 await reopened.locator('[data-step=rig]').click();
 await reopened.locator('#autoNet').click();
 await reopened.locator('[data-step=check]').click();
 const safe=await status(reopened);
 assert(safe.net);
 assert.deepEqual(safe.issues,[]);
 const approval=reopened.locator('#finish');
 await approval.click();
 await page.locator('#loadOverlay').waitFor({state:'hidden',timeout:20000});
 const approved=(await read()).active;
 assert.equal(approved.id,'story:kvist');
 assert.equal(approved.runId,before.runId);
 assert.equal(approved.i,1);
 assert.equal(approved.profile.cargo.length,4);
 assert.equal(approved.profile.cargo.reduce((mass,item)=>mass+item.kg,0),123);
 assert.deepEqual(Object.keys(approved.loadApproved),['0']);
 const goal=()=>page.evaluate(()=>lightningDiagnostics().navigation.goal);
 assert.match(await goal(),/heim|safe/i);
 await page.reload();
 await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
 await page.locator('#titleContinue').click();
 await page.locator('#titleScreen').waitFor({state:'hidden'});
 const resumed=(await read()).active;
 assert.equal(resumed.runId,approved.runId);
 assert.equal(resumed.i,1);
 assert.deepEqual(resumed.loadApproved,approved.loadApproved);
 assert.deepEqual(resumed.profile.cargo,approved.profile.cargo);
 assert.match(await goal(),/heim|safe/i);
 if(process.env.GTANJA_HAGE_SAVE)await writeFile(process.env.GTANJA_HAGE_SAVE,JSON.stringify(await page.context().storageState()));
 await driveToSafeHouse(page,read,approved);
}

async function driveToSafeHouse(page,read,approved) {
 const started=await page.evaluate(()=>qaHageRoad());
 assert(started&&started.total>100);
 console.log('HAGE ROAD START',JSON.stringify(started));
 let road;
 try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:160000,polling:300});}
 finally{road=await page.evaluate(()=>qaHageRoadStatus());console.log('HAGE ROAD FINAL',JSON.stringify(road));}
 assert(road.reason==='arrived'&&road.coupled&&road.jump<3&&road.driven>100);
 assert.equal((await read()).active.runId,approved.runId);
 assert.equal((await read()).active.i,1);
 assert.deepEqual((await read()).active.loadApproved,approved.loadApproved);
 const check=page.locator('#activityAction');
 await check.waitFor({state:'visible'});
 await check.click();
 await page.locator('#storyPanel').waitFor({state:'visible'});
 assert.match(await page.locator('#storyTitle').textContent(),/last/i);
 console.log('HAGE SAFEHOUSE INSPECTION OPEN',await page.locator('#storyPrompt').textContent());
 const prompt=page.locator('#storyPrompt');
 const answers=page.locator('#storyChoices');
 const questions=[
  ['Kva kjem nedst?', 'Tunge greiner'],
  ['Korleis legg du småkvist?', 'Jamnt mellom greinene'],
  ['Kva sikrar det lause?', 'Nett og eigna sikring'],
 ];
 for(const [i,[question,answer]] of questions.entries()){
  assert((await prompt.textContent()).includes((i+1)+'/3 · '+question));
  await answers.getByRole('button',{name:answer,exact:true}).click();
  const active=(await read()).active;
  assert.equal(active.i,1, 'questions alone must not skip the inspection stage');
  assert.equal(active.runId,approved.runId);
 }
 await answers.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
 await page.locator('#storyPanel').waitFor({state:'hidden'});
 const bir=(await read()).active;
 assert.equal(bir.runId,approved.runId);
 assert.equal(bir.i,2);
 assert.deepEqual(bir.loadApproved,approved.loadApproved);
 assert.deepEqual(bir.profile.cargo,approved.profile.cargo);
 assert.equal(bir.storyTasks['1'].round,3);
 assert.equal(bir.storyTasks['1'].mistakes,0);
 assert.equal(bir.storyTasks['1'].done,true);
 const goal=()=>page.evaluate(()=>lightningDiagnostics().navigation.goal);
 assert.equal(await goal(),'BIR');
 if(process.env.GTANJA_HAGE_BIR_SAVE)await writeFile(process.env.GTANJA_HAGE_BIR_SAVE,JSON.stringify(await page.context().storageState()));
 console.log('HAGE ALL INSPECTION QUESTIONS PASSED; BIR NEXT',JSON.stringify({run:bir.runId,phase:bir.i,task:bir.storyTasks['1'],goal:await goal(),distance:road.driven}));
 await page.reload();
 await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
 await page.locator('#titleContinue').click();
 await page.locator('#titleScreen').waitFor({state:'hidden'});
 const resumed=(await read()).active;
 assert.equal(resumed.runId,bir.runId);
 assert.equal(resumed.i,2);
 assert.deepEqual(resumed.storyTasks,bir.storyTasks);
 assert.deepEqual(resumed.profile.cargo,bir.profile.cargo);
 assert.equal(await goal(),'BIR');
 console.log('HAGE BIR STAGE RESTORED',JSON.stringify({phase:resumed.i,goal:await goal(),cargo:resumed.profile.cargo.map(o=>o.kg)}));



}

async function driveToBir(page,read,active){
 const stages=page.evaluate(()=>({inside:document.body.classList.contains('birWorld'),goal:lightningDiagnostics().navigation.goal}));
 const drive=async(mode,elapsed)=>{
  const start=await page.evaluate(mode=>qaHageRoad(mode),mode);
  assert(start&&start.total>0,JSON.stringify({mode,start}));
  console.log('HAGE BIR DEPART',mode,JSON.stringify(start));
  let trace;
  try{await page.waitForFunction(()=>qaHageRoadStatus().reason,null,{timeout:elapsed,polling:300});}
  finally{
   trace=await page.evaluate(()=>qaHageRoadStatus());
   console.log('HAGE BIR ROAD TRACE',mode,JSON.stringify(trace));
  }
  assert(trace.reason==='arrived'&&trace.coupled&&trace.jump<3,JSON.stringify({mode,...trace,samples:trace.samples.slice(-2)}));
  return trace;
 };
 const evidence=async(key)=>{
  if(process.env.GTANJA_HAGE_DELIVERY_EVIDENCE)await writeFile(resolve(process.env.GTANJA_HAGE_DELIVERY_EVIDENCE,key+'.json'),JSON.stringify(await page.context().storageState()));
 };
 if(!(await stages).inside){
  const road=await drive('public',395000);
  assert(road.driven>450&&road.cargo===4&&road.phase===2);
  assert.equal((await read()).active.runId,active.runId);
  console.log('HAGE BIR ACTUAL APPROACH',JSON.stringify({distance:road.driven,remaining:road.remaining,roadProgress:road.progress}));
  await evidence('bir-approach-integrated');
  await drive('gate',105000);
  await page.waitForFunction(()=>document.body.classList.contains('birWorld'),null,{timeout:15000});
  await evidence('bir-inside-integrated');
 }
 let previous='';
 for(let i=0;i<4;i++){
  const diag=await page.evaluate(()=>lightningDiagnostics());
  const goal=diag.navigation.goal;
  if(goal!==previous)await drive('station',195000);
  previous=goal;
  const required=goal==='Stein'?['soil2','soil']:goal==='Hageavfall'?['leaves','twig']:[];
  assert(required.length,goal);
  let item;
  const first=page.locator('#birDeliveryItems button[data-cargo-id="'+required[0]+'"]:enabled');
  const later=page.locator('#birDeliveryItems button[data-cargo-id="'+required[1]+'"]:enabled');
  await first.or(later).first().waitFor({state:'visible',timeout:20000});
  item=await first.isVisible()?first:later;
  const name=await item.textContent();
  await item.click();
  await page.waitForFunction(count=>lightningDiagnostics().load.cargo===count,3-i,{timeout:30000});
  console.log('HAGE DELIVERED',JSON.stringify({goal,name,remaining:3-i}));
  await evidence('bir-unload-integrated-'+(i+1));
 }
 await page.waitForFunction(()=>!lightningDiagnostics().cityActivity);
 const report=await page.evaluate(()=>lightningDiagnostics());
 assert.equal(report.birExitReport.kg,123);
 assert.equal(report.birExitReport.correct,4);
 assert.equal(report.birExitReport.errors,0);
 assert.equal(report.cityProgress.completed['story:kvist'],1);
 assert.equal(report.campaign.next,'story:per');
 await page.locator('#birReportPanel').waitFor({state:'visible'});
 await evidence('bir-complete-integrated');
 await page.reload();
 await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
 await page.locator('#titleContinue').click();
 await page.locator('#titleScreen').waitFor({state:'hidden'});
 const restored=await page.evaluate(()=>lightningDiagnostics());
 assert.equal(restored.cityProgress.completed['story:kvist'],1);
 assert.equal(restored.campaign.next,'story:per');
 console.log('HAGE CAMPAIGN DELIVERY PERSISTED',JSON.stringify({report:report.birExitReport,next:restored.campaign.next}));
}

try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('Hagebonanza drives to SafeHouse, passes inspection and preserves BIR stage','/','/fjord-drive/weltbau.html',{viewport:{width:1280,height:720}},testGardenSafety,seedHagesenteret);
}finally{if(browser)await browser.close();await new Promise(done=>server.close(done));}
