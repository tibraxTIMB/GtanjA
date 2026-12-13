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
  const page = await browser.newPage(options);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg=>{if(msg.text().startsWith('BERIT ROAD MILESTONE'))console.log(msg.text());});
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

// Read-only pose/route plus synthetic standard controller controls. Never sets
// pose, progress, traffic or mission state. Rendering pauses only during drive.
const roadProbe=String.raw`
window.qaBeritRoad=()=>{
 const target=navigationGoal(),path=roadRoute(target);
 if(!target||!path||path.points.length<2)return null;
 // Navigation graph ends on the public road. Take the final site approach as
 // a driver does, steering normally from the road endpoint to the marker.
 const points=[...path.points,{x:target.x,z:target.z}], start={x:p.x,z:p.z}, distance=p.distance;
 const buttons=Array.from({length:17},()=>({pressed:false,touched:false,value:0}));
 const fake={id:'Xbox One Controller',index:0,mapping:'standard',connected:true,axes:[0,0,0,0],buttons};
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[fake]});
 const started=performance.now();
 const lengths=[0];for(let i=1;i<points.length;i++)lengths[i]=lengths[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z);
 let progress=0,stopReason=null,nearRest=0,largestJump=0,last=start,nextMilestone=100;
 app.autoRender=false;
 const set=(i,v)=>{buttons[i].value=v;buttons[i].pressed=v>.5;};
 const limit=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const point=d=>{let i=1;while(i<lengths.length-1&&lengths[i]<d)i++;const a=points[i-1],b=points[i],u=limit((d-lengths[i-1])/(lengths[i]-lengths[i-1]||1),0,1);return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u};};
 const state=()=>({reason:stopReason,x:p.x,z:p.z,yaw:p.yaw,speed:p.speed,driven:p.distance-distance,remaining:Math.hypot(p.x-target.x,p.z-target.z),progress,total:lengths.at(-1),coupled:homeState.coupled,jump:largestJump});
 window.qaBeritRoadStatus=state;
 app.on('update',()=>{
  if(stopReason)return;
  largestJump=Math.max(largestJump,Math.hypot(p.x-last.x,p.z-last.z));last={x:p.x,z:p.z};
  const d=Math.hypot(p.x-target.x,p.z-target.z);
  if(p.distance-distance>=nextMilestone){console.log('BERIT ROAD MILESTONE '+JSON.stringify(state()));nextMilestone+=100;}
  if(d<7.5&&Math.abs(p.speed)<.38)nearRest++;else nearRest=0;
  if(nearRest>3||performance.now()-started>260000||!homeState.coupled||paused){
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
  const toward=point(Math.min(lengths.at(-1),progress+6.0+Math.abs(p.speed)*.35));
  const aim=Math.atan2(toward.x-p.x,toward.z-p.z),err=Math.atan2(Math.sin(aim-p.yaw),Math.cos(aim-p.yaw));
  const steer=limit(err*1.7,-1,1);fake.axes[0]=-Math.sign(steer)*(Math.abs(steer)<.015?0:.13+.87*Math.abs(steer));
  const wanted=d<16?limit((d-5.5)*.3,0,2):Math.abs(err)>.7?2.6:5.2;
  set(7,wanted>0?limit(.16+(wanted-p.speed)*.20,0,.72):.5);
  set(6,wanted===0?.5:p.speed>wanted+1?.28:0);
  if(performance.now()-started<300){set(6,0);set(7,0);fake.axes[0]=0;}
 });
 return {start,heading:p.yaw,target:{x:target.x,z:target.z},points:points.slice(0,4),roadEnd:path.points.at(-1),total:lengths.at(-1)};
};
`;

// Seed only a stopped coupled rig close to the BIR marker; no mission, cargo,
// credits, answers or stars. All campaign progress comes from player actions.
function parkNearBir(){
  if(localStorage.getItem('gtanja.citysession.v1'))return;
  const home={coupled:true,wire:true,plug:true,jack:true};
  const pose={x:-379,z:-27,yaw:0,tx:-379,tz:-31.8,tyaw:0};
  localStorage.setItem('gtanja.citysession.v1',JSON.stringify({
    version:1,free:{pose,home},active:null,progress:{credits:0},npc:{xp:0,done:{}}
  }));
}
async function firstChapterContinuity(page){
  const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
  const goal=()=>page.evaluate(()=>window.lightningDiagnostics().navigation.goal);
  const choose=label=>page.locator('#storyChoices').getByRole('button',{name:label,exact:true}).click();
  const continueTitle=async()=>{await page.locator('#titleContinue').click();await page.locator('#titleScreen').waitFor({state:'hidden'});};
  const startQuiz=async()=>{await page.locator('#activityAction').click();await page.locator('#storyPanel').waitFor({state:'visible'});};
  const reload=async()=>{await page.reload();await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});await continueTitle();};
  assert.equal((await save()).active,null);
  await page.locator('#titleJobs').click();
  await page.locator('#activityBoard').waitFor({state:'visible'});
  await page.locator('#featuredStart').click();
  await page.locator('#storyPanel').waitFor({state:'visible'});
  await choose('Start køyring');
  await startQuiz();
  await choose('Restavfall');
  await choose('Ombruk');
  assert.match(await page.locator('#storyPrompt').textContent(),/Tom målingsboks/);
  const mid=await save();
  assert.equal(mid.active.id,'story:berit');
  assert.equal(mid.active.i,0);
  await reload();
  await startQuiz();
  assert.match(await page.locator('#storyPrompt').textContent(),/Tom målingsboks/,'Reload resumes the second question without losing the first answer');
  await choose('Farleg avfall');
  await choose('Papir/papp');
  await choose('Fortset oppdraget');
  const next=await save();
  assert.equal(next.active.runId,mid.active.runId);
  assert.equal(next.active.i,1);
  assert.equal(next.active.storyTasks[0].mistakes,1);
  assert.equal(next.active.storyTasks[0].done,true);
  assert.equal(await goal(),'Ombruksbutikken');
  await reload();
  const restored=await save();
  assert.equal(restored.active.runId,mid.active.runId);
  assert.equal(restored.active.i,1);
  assert.equal(await goal(),'Ombruksbutikken');
  const start=await page.evaluate(()=>window.lightningDiagnostics());
  assert(start.homeState.coupled);
  const plan=await page.evaluate(()=>window.qaBeritRoad());
  assert(plan?.total>300);
  console.log('BERIT ROAD PLAN',JSON.stringify(plan));
  try{await page.waitForFunction(()=>window.qaBeritRoadStatus().reason,null,{timeout:275000});}
  finally{console.log('BERIT ROAD RESULT',JSON.stringify(await page.evaluate(()=>window.qaBeritRoadStatus())));}
  const driven=await page.evaluate(()=>window.qaBeritRoadStatus());
  assert(driven.coupled&&driven.jump<5&&driven.driven>620&&driven.remaining<7.5&&driven.reason==='arrived',JSON.stringify(driven));
  assert.equal((await save()).active.runId,mid.active.runId);
  assert.equal(await goal(),'Ombruksbutikken');
  await page.locator('#activityAction').click({timeout:15000});
  await page.locator('#loadOverlay').waitFor({state:'visible',timeout:15000});
  const frame=await (await page.locator('#loadFrame').elementHandle()).contentFrame();
  await frame.waitForFunction(()=>window.loadDiagnostics?.()?.renderer===true,null,{timeout:45000});
  const workshop=await frame.evaluate(()=>({mission:window.loadDiagnostics().state.mission.id,cargo:window.loadDiagnostics().state.items.length}));
  assert.deepEqual(workshop,{mission:'ombruk',cargo:3});
  await page.locator('#loadClose').click();
  await page.locator('#loadOverlay').waitFor({state:'hidden'});
  const returned=await save();
  assert.equal(returned.active.runId,mid.active.runId);
  assert.equal(returned.active.i,1,'Opening and leaving Load Master without approval does not advance the campaign');
  assert.equal(await goal(),'Ombruksbutikken');
  console.log('OMBRUK ARRIVAL: ordinary Load Master launched and closed; three expected crates, same active campaign leg');

}
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check('BIR CITY actual first mission and two reloads','/','/fjord-drive/weltbau.html',{viewport:{width:1280,height:720}},firstChapterContinuity,parkNearBir);
}finally{
  if(browser)await browser.close();
  await new Promise(done=>server.close(done));
}
