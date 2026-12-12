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
  page.on('console',msg=>{if(msg.text().startsWith('GATE DIAGNOSTIC'))console.log(msg.text())});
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
window.qaGateApproach=()=>{
 const fake={id:'Xbox One Controller',index:0,mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0}))};
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[fake]});
 const start={x:p.x,z:p.z,distance:p.distance},began=performance.now();
 let phase='start',since=began,lastMotion=began,lastTravel=p.distance,rearOrigin=null,result=null,nextLog=began;
 const set=(i,v)=>{fake.buttons[i].value=v;fake.buttons[i].pressed=v>.5;};
 function state(){
  const bodies=[{x:p.x,z:p.z,yaw:p.yaw,len:2.4},{x:p.tx,z:p.tz,yaw:p.tyaw,len:1.6}];
  const groups=[['traffic',hardanger.traffic],['staff',hardanger.birStaff],['town',hardanger.life],['wildlife',hardanger.wildlife]];
  const obstacles=bodies.map(q=>{
    const source=groups.flatMap(([type,w])=>(w?.obstacles?.(q.x,q.z)??[]).map(item=>({type,item})));
    return (hardanger.nearObstacles?.(q.x,q.z)??[]).map(o=>{
      const gap=Math.min(...[-q.len/2,0,q.len/2].map(t=>{const dx=Math.abs(q.x+Math.sin(q.yaw)*t-o.x)-o.hx,dz=Math.abs(q.z+Math.cos(q.yaw)*t-o.z)-o.hz;return Math.hypot(Math.max(0,dx),Math.max(0,dz))+Math.min(0,Math.max(dx,dz))-1.02}));
      const found=source.find(v=>v.item.x===o.x&&v.item.z===o.z&&v.item.hx===o.hx&&v.item.hz===o.hz);
      return {source:found?.type??'static-or-unknown',kind:o.kind,x:o.x,z:o.z,gap};
    }).filter(o=>o.gap<2.5).sort((a,b)=>a.gap-b.gap).slice(0,3);
  });
  const forwardX=p.x+Math.sin(p.yaw),forwardZ=p.z+Math.cos(p.yaw);
  return {phase,result,x:p.x,z:p.z,tx:p.tx,tz:p.tz,yaw:p.yaw,tyaw:p.tyaw,speed:p.speed,gear:p.gear,impact:p.impact,gateBlocked:p.gateBlocked,grade:hardanger.height(forwardX,forwardZ)-hardanger.height(p.x,p.z),surface:p.surface,controls:{gas:actualInput.gas,brake:actualInput.brake,steer:actualInput.steer,requestRT:fake.buttons[7].value,requestLT:fake.buttons[6].value},driven:p.distance-start.distance,coupled:homeState.coupled,gate:birGate.phase,entries:birGate.entries,obstacles};
 }
 window.qaGateState=state;app.autoRender=false;
 app.on('update',()=>{
  if(result)return;
  const now=performance.now(),end=Math.hypot(p.x+379,p.z+55);
  if(now>=nextLog){console.log('GATE DIAGNOSTIC '+JSON.stringify(state()));nextLog=now+3300;}
  if(now-began>35000||!homeState.coupled||paused||phase==='settle'&&Math.abs(p.speed)<.04){
   result=phase==='settle'&&!paused&&homeState.coupled?'arrived':'limited';
   set(6,0);set(7,0);fake.axes[0]=0;app.autoRender=true;return;
  }
  if(phase==='start'||phase==='retry'){
   if(now-since>500){phase=phase==='start'?'forward':'try-after-reverse';lastMotion=now;}
   return;
  }
  if(phase==='halt'||phase==='settle'){
   if(phase==='halt'&&Math.abs(p.speed)<.04){phase='reverse-neutral';since=now;set(6,0);set(7,0);}
   else{set(6,.5);set(7,.5);}
   return;
  }
  if(phase==='reverse-neutral'){
   if(now-since>400){phase='reverse';rearOrigin={x:p.x,z:p.z};}return;
  }
  if(phase==='reverse'){
   if(Math.hypot(p.x-rearOrigin.x,p.z-rearOrigin.z)>=2.6){
    set(6,.5);set(7,.5);
    if(Math.abs(p.speed)<.04){phase='retry';since=now;set(6,0);set(7,0);}
   }else{set(6,.45);set(7,0);fake.axes[0]=0;}
   return;
  }
  if(p.distance-lastTravel>.08){lastTravel=p.distance;lastMotion=now;}
  if(end<8&&birGate.phase==='inside'){phase='settle';set(6,.5);set(7,.5);return;}
  if(phase==='forward'&&now-lastMotion>3000){phase='halt';return;}
  const aim=Math.atan2(-379-p.x,-55-p.z),err=Math.atan2(Math.sin(aim-p.yaw),Math.cos(aim-p.yaw));
  const v=Math.max(-1,Math.min(1,err*1.9));fake.axes[0]=-Math.sign(v)*(Math.abs(v)<.02?0:.13+.87*Math.abs(v));
  set(7,Math.max(0,Math.min(.64,.20+(3.2-p.speed)*.17)));set(6,0);
 });
 return state();
};
window.qaDriveReuse=()=>{
 const goal=navigationGoal(),route=roadRoute(goal);if(goal?.id!=='reuse'||!route?.points?.length)return null;
 const pts=[...route.points,goal],buttons=Array.from({length:17},()=>({pressed:false,touched:false,value:0}));
 const fake={id:'Xbox One Controller',index:0,mapping:'standard',connected:true,axes:[0,0,0,0],buttons};
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[fake]});
 const set=(i,v)=>{buttons[i].value=v;buttons[i].pressed=v>.5;},lim=(v,l,h)=>Math.min(h,Math.max(l,v));
 const chain=[0];for(let i=1;i<pts.length;i++)chain[i]=chain[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z);
 const start=p.distance,began=performance.now();let prog=0,reason=null,parking=false;
 window.qaReuseState=()=>({reason,x:p.x,z:p.z,speed:p.speed,dist:p.distance-start,station:actualBirStation()?.label,progress:prog,coupled:homeState.coupled});
 app.autoRender=false;
 app.on('update',()=>{
 if(reason)return;
 const elapsed=performance.now()-began,d=Math.hypot(p.x-goal.x,p.z-goal.z),arrived=parking&&actualBirStation()?.id==='reuse'&&Math.abs(p.speed)<.044;
 if(arrived||elapsed>100000||paused||!homeState.coupled){reason=arrived?'arrived':'limited';set(6,0);set(7,0);fake.axes[0]=0;app.autoRender=true;return}
 if(elapsed<500)return;
 if(d<3.5||parking){parking=true;set(6,.56);set(7,.56);fake.axes[0]=0;return}
 let best=prog,gap=Infinity;
 for(let i=1;i<pts.length;i++){
  if(chain[i]<prog-4||chain[i-1]>prog+18)continue;
  const a=pts[i-1],b=pts[i],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz;
  const t=lim(((p.x-a.x)*dx+(p.z-a.z)*dz)/(l||1),0,1),g=Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);
  if(g<gap){gap=g;best=chain[i-1]+t*Math.sqrt(l)}
 }
 prog=Math.max(prog,best);
 const ahead=Math.min(chain.at(-1),prog+4.1+Math.abs(p.speed)*.28);
 let j=1;while(j<chain.length-1&&chain[j]<ahead)j++;
 const a=pts[j-1],b=pts[j],t=lim((ahead-chain[j-1])/(chain[j]-chain[j-1]||1),0,1);
 const e=Math.atan2(a.x+(b.x-a.x)*t-p.x,a.z+(b.z-a.z)*t-p.z)-p.yaw,err=Math.atan2(Math.sin(e),Math.cos(e)),turn=lim(err*1.8,-1,1);
 fake.axes[0]=-Math.sign(turn)*(Math.abs(turn)<.02?0:.13+.87*Math.abs(turn));
 const desired=d<11?lim((d-3)*.28,.6,1.8):Math.abs(err)>.55?1.8:3;
 set(7,lim(.12+(desired-p.speed)*.24,0,.6));set(6,0);
 });
 return {name:goal.label,points:pts,total:chain.at(-1)};
};

`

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
 // Deliberately constrained pose fixture: prior terminal car pose was recorded;
 // its trailer pose was not. Stage a straight 4.8 m hitch line in the loaded save
 // before reload, then never write pose, traffic, checkpoint or mission again.
 await page.addInitScript((active)=>{
   if(window!==window.top||sessionStorage.getItem('qa.gate.fixture'))return;
   const key='gtanja.citysession.v1';
   const save=JSON.parse(localStorage.getItem(key));
   const {x,z,yaw}={x:-379.3916536678033,z:-4.5011412643445565,yaw:-2.806545209965267};
   save.active={...active,pose:{x,z,yaw,tx:x-4.8*Math.sin(yaw),tz:z-4.8*Math.cos(yaw),tyaw:yaw}};
   localStorage.setItem(key,JSON.stringify(save));
   sessionStorage.setItem('qa.gate.fixture','1');
 },active);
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
 const initial=await page.evaluate(()=>window.qaGateApproach());
 console.log('GATE INITIAL',JSON.stringify(initial));
 assert(initial.coupled&&Math.abs(initial.z+4.5011)<.1,JSON.stringify(initial));
 try{await page.waitForFunction(()=>window.qaGateState().result,null,{timeout:50000});}
 finally{console.log('CONSTRAINED GATE RESULT',JSON.stringify(await page.evaluate(()=>window.qaGateState())));}
 const end=await page.evaluate(()=>window.qaGateState());
 assert(end.coupled&&end.result==='arrived'&&end.gate==='inside'&&end.entries===1,JSON.stringify(end));
 const inside=(await save()).active;
 assert.equal(inside.runId,active.runId);
 assert.deepEqual(inside.delivery.events,[]);
 console.log('BIR PANEL (constrained fixture)',await page.locator('#birDeliveryPanel').innerText());
 const route=await page.evaluate(()=>window.qaDriveReuse());
 console.log('GJENBRUKSBUA ROUTE',JSON.stringify(route));
 assert.equal(route?.name,'Gjenbruksbua');
 try{await page.waitForFunction(()=>window.qaReuseState().reason,null,{timeout:112000});}
 finally{console.log('GJENBRUKSBUA ARRIVAL',JSON.stringify(await page.evaluate(()=>window.qaReuseState())));}
 const at=await page.evaluate(()=>window.qaReuseState());
 assert(at.reason==='arrived'&&at.coupled&&at.dist>50,JSON.stringify(at));
 const items=page.locator('#birDeliveryItems'),ids=['ombruk-a','ombruk-b','ombruk-c'];
 for(const [i,id] of ids.entries()){
  await items.locator('[data-cargo-id="'+id+'"]').click({timeout:15000});
  if(i<2)assert.deepEqual((await save()).active.delivery.events.filter(e=>e.type==='deliver'||e.kind==='deliver').map(e=>e.id),ids.slice(0,i+1));
 }
 const report=page.locator('#birReportPanel');
 await report.waitFor({state:'visible',timeout:15000});
 assert.match(await report.locator('#birReportTitle').textContent(),/75 kg levert/);
 const finished=await save();
 assert.equal(finished.active,null);
 assert.equal(finished.progress.completed['story:berit'],1);
 assert.equal(finished.birExitReport.title,'Sorteringsdebut');
 assert.equal(finished.birExitReport.correct,3);
 console.log('BIR DELIVERED 3 CRATES',JSON.stringify(finished.birExitReport));
 await page.reload();
 await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
 await page.locator('#titleContinue').click();
 await page.locator('#titleScreen').waitFor({state:'hidden'});
 const savedCompletion=await save();
 assert.equal(savedCompletion.active,null);
 assert.equal(savedCompletion.progress.completed['story:berit'],1);
 assert(savedCompletion.progress.stars['story:berit']>=1);
 assert.equal(savedCompletion.birExitReport.correct,3);
 await page.locator('#activityOpen').click();
 assert.match(await page.locator('#featuredTitle').textContent(),/Hagebonanza/);
 console.log('BERIT CHAPTER COMPLETE AND RESTORED',JSON.stringify({crates:ids,stars:savedCompletion.progress.stars['story:berit']}));
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('Berit Gjenbruksbua delivery from constrained loaded gate approach','/','/fjord-drive/weltbau.html',{viewport:{width:1280,height:720}},shortCheck,parkNearWorkshop);
}finally{if(browser)await browser.close();await new Promise(done=>server.close(done));}
