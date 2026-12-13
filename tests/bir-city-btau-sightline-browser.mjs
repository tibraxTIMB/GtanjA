import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile,writeFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {setupPad} from './load-pad-browser.mjs';
import {directionIndex} from '../preview-ow3/gamepad-tv-gp1.mjs';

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
  await page.route('**/fjord-drive/main-33.mjs*',async route=>{
    const source=await readFile(resolve(root,'fjord-drive/main-33.mjs'),'utf8');
    const projection=String.raw`
window.qaBtauCameraAspect=()=>cam.camera.aspectRatio;
window.qaBtauRigProjection=()=>{
 if(!challenge||mode!==0)return null;
 const canvas=document.getElementById('view').getBoundingClientRect();
 const hull=(x,z,yaw,halfWidth,halfLength,height)=>{
  const xs=[],ys=[];
  for(const w of [-halfWidth,halfWidth])for(const l of [-halfLength,halfLength])for(const h of [0,height]){
   const pt=cam.camera.camera.worldToScreen(new pc.Vec3(x+Math.cos(yaw)*w+Math.sin(yaw)*l,world.height(x,z)+h,z-Math.sin(yaw)*w+Math.cos(yaw)*l),canvas.width,canvas.height);
   xs.push(canvas.x+pt.x);ys.push(canvas.y+pt.y);
  }
  return {left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)};
 };
 return {car:hull(p.x,p.z,p.yaw,1.05,2.3,1.7),trailer:hull(p.tx,p.tz,p.tyaw,.90,1.45,1.3)};
};
`;
    await route.fulfill({contentType:'text/javascript',body:source+'\n'+projection});
  });
  try {
    if(init)await page.addInitScript(init);
    page.setDefaultTimeout(12000);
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

async function testBtauPad(page){
 const pad=await setupPad(page,'DualSense Wireless Controller (Vendor: 054c Product: 0ce6)');
 const pulse={up:12,down:13,left:14,right:15};
 async function navigate(root,selector){
  for(let i=0;i<28;i++){
   const {from,to,points}=await page.evaluate(([root,selector])=>{
    const els=[...document.querySelector(root).querySelectorAll('button,select,input:not([type=hidden]),summary,a[href]')].filter(e=>!e.disabled&&!e.closest('[hidden],[inert]')&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
    return {from:els.indexOf(document.activeElement),to:els.findIndex(e=>e.matches(selector)),points:els.map(e=>{const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})};
   },[root,selector]);
   assert(to>=0,selector);
   if(from===to){await pad.pulse(0);return;}
   const queue=[[Math.max(0,from),[]]],seen=new Set();let route;
   while(queue.length){
    const [n,path]=queue.shift();
    if(seen.has(n))continue;
    if(n===to){route=path;break;}
    seen.add(n);
    for(const d of Object.keys(pulse))queue.push([directionIndex(points,n,d),[...path,d]]);
   }
   if(!route?.length){await pad.pulse(13);continue;}
   await pad.pulse(pulse[route[0]]);
  }
  assert.fail('Not reachable: '+selector);
 }
 await navigate('#titleScreen','#titleGames');
 await page.locator('#titleAcademy').waitFor({state:'visible'});
 await navigate('#titleScreen','#titleBtau');
 await page.waitForFunction(()=>document.body.classList.contains('parking'));
 const position=()=>page.evaluate(()=>lightningDiagnostics().position);
 const start=await position();
 // L2 is the ordinary back pedal in automatic arcade controls.
 await pad.setButton(6,.75);
 try{
  await page.waitForFunction(p=>{
   const q=lightningDiagnostics().position;
   return Math.hypot(q.x-p.x,q.z-p.z)>2;
  },start,{timeout:28000});
 }finally{await pad.setButton(6,0);}
 const after=await position();
 assert((after.x-start.x)*(start.tx-start.x)+(after.z-start.z)*(start.tz-start.z)>0);
 await page.waitForFunction(()=>Math.abs(lightningDiagnostics().position.speed)<.05,null,{timeout:10000});
 console.log('BTAU DUALSENSE',JSON.stringify({gamepad:true,actualReverse:Math.hypot(after.x-start.x,after.z-start.z)}));
 assert.equal(await page.locator('#academyReturn').textContent(),'Til startmenyen');
 await pad.pulse(0);
 await page.locator('#titleScreen').waitFor({state:'visible',timeout:12000});
 assert(!(await page.evaluate(()=>document.body.classList.contains('parking'))));
 console.log('DUALSENSE returned to title without keyboard or mouse');
}
async function testSightline(page){
 await page.locator('#titleGames').tap();
 await page.locator('#titleBtau').tap();
 await page.waitForFunction(()=>document.body.classList.contains('parking'));
 await page.locator('#camera').tap();
 await page.getByRole('button',{name:/Utvendig/}).tap();
 await page.locator('#cameraChoices').waitFor({state:'hidden'});
 const menu=page.locator('#academyMenu');
 await menu.tap();
 const toggle=page.locator('#lessonToggle');
 if(!(await toggle.isChecked()))await toggle.tap();
 if(await page.locator('#academyTools').isVisible())await menu.tap();
 await page.waitForFunction(()=>document.querySelector('#academyCoach').textContent.startsWith('Tanja: '));
 const cdp=await page.context().newCDPSession(page);
 for(const [width,height] of [[852,393],[640,360],[568,320],[1280,720],[852,393]]){
  await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false,
   screenWidth:width,screenHeight:height,screenOrientation:{type:'landscapePrimary',angle:90}});
  await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height]);
  const panel=await page.locator('#parkingPanel').boundingBox();
  const wheel=await page.locator('#left').boundingBox(),controls=await menu.boundingBox();
  const kids=await page.locator('#parkingPanel > *:visible').evaluateAll(els=>els.map(el=>[el.id,Math.round(el.getBoundingClientRect().y),Math.round(el.getBoundingClientRect().height)]));
  console.log('BTAU SIGHTLINE',JSON.stringify({width,height,panel,wheel,controls,kids}));
  if(!panel||panel.x<0||panel.x+panel.width>width*.30)throw Error('Lesson covers the central reversing view');
  assert(wheel&&panel.y+panel.height<=wheel.y,'Lesson overlaps the steering controls');
  assert(controls&&controls.height>=44,'Tools touch target smaller than 44px');
  const cues=await page.locator('#academyCoach:visible, #academyLesson:visible').count();
  assert(cues<=1,'Redundant coaching text covers the scene');
  assert(await page.locator('#academyReturn').isVisible(),'Return stays available');
  if(await page.locator('#style').inputValue()==='arrows'){
   assert(await page.locator('#centerWheel').isHidden(),'Self-centering arrows do not need a reset button');
   for(const id of ['#leftArrow','#rightArrow']){
    const target=await page.locator(id).boundingBox();
    assert(target&&target.width>=44&&target.height>=44,'Arrow touch target smaller than 44px');
    await page.locator(id).tap({trial:true});
   }
  }else await page.locator('#centerWheel').tap({trial:true});
  await menu.tap({trial:true});
  await page.locator('#academyReturn').tap({trial:true});
  if(width===640){
   assert(await page.locator('#academyPace').isHidden(),'Optional precision stays out of the driving view');
   await menu.tap();
   await page.locator('#academyPace').tap({trial:true});
   await menu.tap();
  }
 }
 const atPhone=process.env.GTANJA_BTAU_PORTRAIT==='1';
 if(atPhone)for(const [width,height] of [[390,844],[360,640],[320,568]]){
  await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false,
   screenWidth:width,screenHeight:height,screenOrientation:{type:'portraitPrimary',angle:0}});
  await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height]);
  await page.waitForFunction(([w,h])=>Math.abs(qaBtauCameraAspect()-w/h)<.025,[width,height],{timeout:18000});
  await page.evaluate(()=>new Promise(done=>{let n=0;function frame(){if(++n===5)done();else requestAnimationFrame(frame)}requestAnimationFrame(frame)}));
  const layout=await page.evaluate(()=>{
   const box=id=>{const el=document.getElementById(id),r=el.getBoundingClientRect();return {id,x:r.x,y:r.y,w:r.width,h:r.height,visible:!!el.getClientRects().length};};
   return {projection:qaBtauRigProjection(),panel:box('parkingPanel'),cue:box('academyCoach'),wheel:box('left'),pedals:box('right'),menu:box('academyMenu'),back:box('academyReturn')};
  });
  console.log('PORTRAIT BTAU',JSON.stringify({width,height,...layout}));
  if(process.env.GTANJA_BTAU_CAPTURE){const shot=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(process.env.GTANJA_BTAU_CAPTURE+'/btau-'+width+'x'+height+'.png',Buffer.from(shot.data,'base64'));}
  assert(layout.panel.h<=126,'Large portrait coach obstructs the reversing scene');
  assert(layout.projection,'Missing exterior camera projection');
  for(const rig of [layout.projection.car,layout.projection.trailer]){
   assert(rig.bottom<=layout.panel.y-4,'Portrait dock overlaps the visible rig: '+JSON.stringify(layout));
   assert(rig.left>=0&&rig.right<=width,'Portrait camera crops the rig: '+JSON.stringify(layout));
  }
  for(const key of ['menu','back'])assert(layout[key].h>=44&&layout[key].w>=44,'Small portrait hit area: '+key);
  assert(layout.panel.y+layout.panel.h<=layout.wheel.y,'Portrait coach overlaps wheel');
  assert(layout.panel.y+layout.panel.h<=layout.pedals.y,'Portrait coach overlaps pedals');
  await menu.tap();
  await page.locator('#academyPace').tap({trial:true});
  await menu.tap();
  await page.locator('#academyReturn').tap({trial:true});
 }
 await cdp.detach();
 const position=()=>page.evaluate(()=>lightningDiagnostics().position);
 const before=await position();
 await page.keyboard.down('ArrowDown');
 try{await page.waitForFunction(before=>{
  const now=lightningDiagnostics().position;
  return Math.hypot(now.x-before.x,now.z-before.z)>2;
 },before,{timeout:25000});}finally{await page.keyboard.up('ArrowDown');}
 const after=await position();
 if(atPhone){
  const afterRig=await page.evaluate(()=>({rig:qaBtauRigProjection(),bottom:document.querySelector('#parkingPanel').getBoundingClientRect().top}));
  assert(afterRig.rig.car.bottom<afterRig.bottom&&afterRig.rig.trailer.bottom<afterRig.bottom,'Portrait dock overlaps the rig after actual reversing');
 }

 assert((after.x-before.x)*(before.tx-before.x)+(after.z-before.z)*(before.tz-before.z)>0,'Real input moved backwards towards the starting trailer');
 console.log('REAL REVERSE FROM ACADEMY SPAWN',JSON.stringify({before,after,metres:Math.hypot(after.x-before.x,after.z-before.z)}));
 await page.locator('#academyReturn').tap();
 await page.waitForFunction(()=>!document.body.classList.contains('parking'));
 assert.match(await page.locator('#notice').textContent(),/Tilbake i Fjordbyen/);
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 if(process.env.GTANJA_BTAU_PS5==='1')await check('Simulated DualSense opens BTAU and reverses','/','/fjord-drive/weltbau.html',{viewport:{width:1280,height:720}},testBtauPad);
 else await check('Ordinary BTAU exterior sightline and reverse','/','/fjord-drive/weltbau.html',{viewport:{width:852,height:393},hasTouch:true},testSightline,process.env.GTANJA_BTAU_ROTARY==='1'?()=>localStorage.setItem('gtanja.cockpit09',JSON.stringify({style:'rotary'})):null);
}finally{if(browser)await browser.close();await new Promise(done=>server.close(done));}
