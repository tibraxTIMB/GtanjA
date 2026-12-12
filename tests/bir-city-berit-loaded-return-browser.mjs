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
  await page.route(cdn + '**', async route => {
    const file = resolve(engine, new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1]);
    if (!file.startsWith(engine + sep)) return route.abort();
    await route.fulfill({body: await readFile(file), contentType: 'text/javascript'});
  });
  await page.route('**/fjord-drive/load-render-22.mjs', async route=>{
    let js=await readFile(resolve(root,'fjord-drive/load-render-22.mjs'),'utf8');
    const hit='events.select(item.id);return}}';assert(js.includes(hit));
    js=js.replace(hit,'window.qaDragPlane=()=>({y:grab?.planeY,offset:grab?.offset});'+hit);
    await route.fulfill({contentType:'text/javascript',body:js});
  });
  page.on('console',msg=>{if(msg.text().startsWith('BERIT RETURN MILESTONE'))console.log(msg.text())});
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
window.qaBeritRoad=(mode="return")=>{
 let goal=navigationGoal();
 const target=mode==="return"?{x:-379,z:-57}:goal;
 let path=roadRoute(goal);
 if(!target||!path||path.points.length<2)return null;
 // Navigation graph ends on the public road. Take the final site approach as
 // a driver does, steering normally from the road endpoint to the marker.
 let points=[...path.points,{x:goal.x,z:goal.z},{x:target.x,z:target.z}];const start={x:p.x,z:p.z}, distance=p.distance;
 const buttons=Array.from({length:17},()=>({pressed:false,touched:false,value:0}));
 const fake={id:'Xbox One Controller',index:0,mapping:'standard',connected:true,axes:[0,0,0,0],buttons};
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[fake]});
 const started=performance.now();
 let lengths=[];const rebuild=()=>{lengths=[0];for(let i=1;i<points.length;i++)lengths[i]=lengths[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z);};rebuild();
 let phase=mode==="return"?"back":"drive",releaseAt=0;
 let progress=0,stopReason=null,nearRest=0,largestJump=0,last=start,nextMilestone=100;
 app.autoRender=false;
 const set=(i,v)=>{buttons[i].value=v;buttons[i].pressed=v>.5;};
 const limit=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const point=d=>{let i=1;while(i<lengths.length-1&&lengths[i]<d)i++;const a=points[i-1],b=points[i],u=limit((d-lengths[i-1])/(lengths[i]-lengths[i-1]||1),0,1);return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u};};
 const state=()=>({reason:stopReason,x:p.x,z:p.z,yaw:p.yaw,speed:p.speed,driven:p.distance-distance,remaining:Math.hypot(p.x-target.x,p.z-target.z),phase,progress,total:lengths.at(-1),birPhase:birGate.phase,entries:birGate.entries,station:actualBirStation()?.label,coupled:homeState.coupled,jump:largestJump});
 window.qaBeritRoadStatus=state;
 app.on('update',()=>{
  if(stopReason)return;
  largestJump=Math.max(largestJump,Math.hypot(p.x-last.x,p.z-last.z));last={x:p.x,z:p.z};
  const d=Math.hypot(p.x-target.x,p.z-target.z);
  if(p.distance-distance>=nextMilestone){console.log('BERIT RETURN MILESTONE '+JSON.stringify(state()));nextMilestone+=100;}
  if(phase==='back'){
   set(6,p.z<-.6?.48:.5);set(7,p.z<-.6?0:.5);
   if(p.z>=-.6&&Math.abs(p.speed)<.055){phase='neutral';releaseAt=performance.now()+500;set(6,0);set(7,0);}
   return;
  }
  if(phase==='neutral'){
   if(performance.now()<releaseAt)return;
   navCache=null;path=roadRoute(goal);points=[...path.points,{x:goal.x,z:goal.z},{x:target.x,z:target.z}];rebuild();phase='drive';
  }
  if(d<7.5&&Math.abs(p.speed)<.045)nearRest++;else nearRest=0;
  if(nearRest>3||performance.now()-started>300000||!homeState.coupled||paused){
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
  const wanted=d<16?limit((d-5.5)*.3,0,2):Math.abs(err)>.7?2.3:5.5;
  set(7,wanted>0?limit(.16+(wanted-p.speed)*.20,0,.72):.5);
  set(6,wanted===0?.5:p.speed>wanted+1?.28:0);
  if(performance.now()-started<300){set(6,0);set(7,0);fake.axes[0]=0;}
 });
 return {start,heading:p.yaw,target:{x:target.x,z:target.z},points:points.slice(0,4),roadEnd:path.points.at(-1),total:lengths.at(-1)};
};
`;

async function packOmbruk(page,frame) {
  const state=()=>frame.evaluate(()=>{const d=window.loadDiagnostics();return {items:d.state.items.map(o=>({id:o.id,x:o.x,z:o.z,loaded:o.loaded})),issues:d.issues,kg:d.metrics.load,net:d.state.net,message:d.state.message}});
  await frame.locator('#start').click();
  await frame.locator('[data-step=load]').click();
  await frame.locator('#cameraOpen').click();
  await frame.locator('[data-view=top]:visible').click();
  const box=await page.locator('#loadFrame').boundingBox();
  for(const [id,x] of [['ombruk-a',-.5],['ombruk-b',0],['ombruk-c',.5]]){
    const {from,to}=await frame.evaluate(([id,x])=>{const d=window.loadDiagnostics();return {from:d.point(id),to:d.point(id,[x,.35,-1.29])};},[id,x]);
    assert(from&&to);
    await page.mouse.move(box.x+from.x,box.y+from.y);
    await page.mouse.down();
    try{const target=await frame.evaluate(([id,x])=>{const {y,offset}=window.qaDragPlane();return window.loadDiagnostics().point(id,[x-offset[0],y,-1.29-offset[1]])},[id,x]);await page.mouse.move(box.x+target.x,box.y+target.y,{steps:16});assert.equal(await frame.locator('#dropHint').getAttribute('data-state'),'valid');}
    finally{await page.mouse.up();}
    const placed=await state();
    console.log('OMBRUK PLACED',id,JSON.stringify(placed));
    assert(placed.items.find(o=>o.id===id).loaded,JSON.stringify(placed));
  }
  await frame.locator('[data-step=rig]').click();
  await frame.locator('#groupRig').click();
  await frame.locator('#autoNet').click();
  await frame.locator('[data-step=check]').click();
  const secured=await state();
  assert.equal(secured.kg,75);
  assert.equal(secured.net,true);
  assert.deepEqual(secured.issues,[]);
  await frame.locator('#finish').click();
  await page.locator('#loadOverlay').waitFor({state:'hidden',timeout:20000});
  console.log('OMBRUK APPROVED',JSON.stringify(secured));
}

// Exact test-only localStorage snapshot captured at the workshop on a real
// 710.16 m continuous Chromium drive. No cargo or progress beyond pickup seeded.
function parkNearWorkshop() {
 if(localStorage.getItem('gtanja.citysession.v1'))return;
 const snapshot={"version":1,"free":null,"progress":{"credits":20,"completed":{},"best":{},"discovered":{"BIR":true,"Ombruksbutikken":true},"stars":{}},"npc":{"xp":0,"done":{}},"active":{"id":"story:berit","runId":"2ddc8450-ad1b-41d7-8398-80e236b71d86","i":1,"stats":{"time":117.12800000000166,"hits":0,"cool":0,"reverse":0,"follow":0,"spray":0,"talk":0,"handlingFaults":0,"handlingCooldown":0},"cargo":null,"storyTasks":{"0":{"round":3,"mistakes":1,"done":true,"feedback":"Godkjent!"}},"loadApproved":{},"academyResult":null,"pose":{"x":270.57434506322596,"z":-15.605120858621941,"yaw":-3.0605610416996667,"tx":270.80435914136183,"tz":-10.812858485340929,"tyaw":-3.121614571633481},"profile":null}};
 localStorage.setItem('gtanja.citysession.v1',JSON.stringify(snapshot));
}
async function shortCheck(page){
 await page.locator('#titleContinue').click();
 await page.locator('#activityAction').click();
 await page.locator('#loadOverlay').waitFor({state:'visible'});
 const frame=await (await page.locator('#loadFrame').elementHandle()).contentFrame();
 await frame.waitForFunction(()=>window.loadDiagnostics?.()?.renderer===true,null,{timeout:45000});
 await packOmbruk(page,frame);
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const goal=()=>page.evaluate(()=>window.lightningDiagnostics().navigation.goal);
 const active=(await save()).active;
 assert.equal(active.id,'story:berit');
 assert.equal(active.i,2);
 assert.equal(await goal(),'BIR');
 assert.deepEqual(active.profile.cargo.map(o=>o.kg),[25,25,25]);
 await page.reload();
 await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
 await page.locator('#titleContinue').click();
 await page.locator('#titleScreen').waitFor({state:'hidden'});
 const restored=(await save()).active;
 assert.equal(restored.runId,active.runId);
 assert.equal(restored.i,2);
 assert.deepEqual(restored.profile.cargo.map(o=>o.kg),[25,25,25]);
 assert.equal(await goal(),'BIR');
 const diag=await page.evaluate(()=>window.lightningDiagnostics());
 assert(diag.homeState.coupled);
 console.log('RETURN LEG RESTORED',JSON.stringify({goal:await goal(),step:restored.i,mass:restored.profile.cargo.reduce((n,o)=>n+o.kg,0),coupled:diag.homeState.coupled}));
 const plan=await page.evaluate(()=>window.qaBeritRoad());
 assert(plan?.total>620);
 console.log('LOADED ROAD PLAN',JSON.stringify(plan));
 try{await page.waitForFunction(()=>window.qaBeritRoadStatus().reason,null,{timeout:315000});}
 finally{console.log('LOADED ROAD RESULT',JSON.stringify(await page.evaluate(()=>window.qaBeritRoadStatus())));}
 const arrived=await page.evaluate(()=>window.qaBeritRoadStatus());
 assert(arrived.coupled&&arrived.driven>620&&arrived.reason==='arrived'&&arrived.birPhase==='inside'&&arrived.entries===1&&arrived.jump<5,JSON.stringify(arrived));
 const delivery=page.locator('#birDeliveryPanel');
 await delivery.waitFor({state:'visible'});
 const inside=(await save()).active;
 assert.equal(inside.runId,active.runId);
 assert.equal(inside.i,2);
 assert.deepEqual(inside.delivery.events,[]);
 assert.deepEqual(inside.profile.cargo.map(o=>o.kg),[25,25,25]);
 console.log('BIR DELIVERY OPEN',await delivery.innerText());
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('Berit real packing and continuously driven BIR return','/','/fjord-drive/weltbau.html',{viewport:{width:1280,height:720}},shortCheck,parkNearWorkshop);
}finally{if(browser)await browser.close();await new Promise(done=>server.close(done));}
