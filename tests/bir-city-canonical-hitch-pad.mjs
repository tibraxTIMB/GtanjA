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
  try {
    if (init) await page.addInitScript(init);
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

import {setupPad} from './load-pad-browser.mjs';
import {directionIndex} from '../preview-ow3/gamepad-tv-gp1.mjs';

async function mainNav(page,pad,root,target){
 const moves={up:12,down:13,left:14,right:15};
 for(let j=0;j<30;j++){
  const {current,goal,points}=await page.evaluate(({root,target})=>{
   const nodes=[...document.querySelector(root).querySelectorAll('button,select,input:not([type=hidden]):not([type=file]),summary,a[href]')].filter(e=>!e.disabled&&!e.closest('[hidden],[inert]')&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden');
   return {current:nodes.indexOf(document.activeElement),goal:nodes.findIndex(e=>e.matches(target)),points:nodes.map(e=>{const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})};
  },{root,target});
  assert(goal>=0,'Missing '+target);
  if(current===goal){await pad.pulse(0);return}
  const seen=new Set(),q=[[Math.max(0,current),[]]];let route;
  while(q.length){const [i,track]=q.shift();if(seen.has(i))continue;seen.add(i);if(i===goal){route=track;break}for(const d of Object.keys(moves))q.push([directionIndex(points,i,d),[...track,d]]);}
  assert(route?.length,'Unreachable '+target);
  await pad.pulse(moves[route[0]]);
 }
 assert.fail('Navigation timeout '+target);
}
async function run(page) {
 const pad=await setupPad(page);
 await mainNav(page,pad,'#titleScreen','#titleGames');
 await page.locator('#titleAcademy').waitFor({state:'visible'});
 const before=await page.evaluate(()=>window.lightningDiagnostics());
 await mainNav(page,pad,'#titleScreen','#titleHitch');
 await page.locator('#hitchPractice').waitFor({state:'visible'});
 const frame=await (await page.locator('#hitchPracticeFrame').elementHandle()).contentFrame();
 await frame.waitForFunction(()=>window.hitchDiagnostics?.().renderer,null,{timeout:60000});
 assert.equal(new URL(frame.url()).pathname,'/fjord-drive/hitch.html');
 console.log('Controller entered actual canonical Plug & Pray');
 const state=()=>frame.evaluate(()=>window.hitchDiagnostics().state);
 const start=await state();
 await pad.pulse(2);
 await pad.pulse(15);
 const moved=await state();
 assert.notEqual(moved.x,start.x,'Controller cannot act inside canonical Plug & Pray');
 assert(moved.time>0);
 assert.match(await frame.locator('#hitchPadHint').textContent(),/juster/);
 await page.evaluate(()=>window.__testLoadConnection(false));
 await frame.locator('#hitchPadPaused').waitFor({state:'visible'});
 const paused=await state();
 const n=await page.evaluate(()=>{window.__testLoadPad(0,1);return window.__testLoadConnection(true)});
 await pad.pollAfter(n+4);
 assert(await frame.locator('#hitchPadPaused').isVisible(),'Held A must not resume');
 assert.equal((await state()).time,paused.time);
 assert.equal((await state()).x,paused.x);
 await pad.setButton(0,0);await pad.pulse(0);
 await frame.locator('#hitchPadPaused').waitFor({state:'hidden'});
 await pad.pulse(14);
 assert((await state()).x<moved.x);
 await pad.pulse(1);
 assert(await page.locator('#hitchPractice').isVisible(),'First Back should leave workshop control mode only');
 await pad.pulse(13);
 assert.equal(await frame.evaluate(()=>document.activeElement?.id),'reset','Down reaches Reset in the workbench menu');
 await pad.pulse(0);
 assert.equal((await state()).time,0);
 assert.equal((await state()).x,start.x);
 await pad.pulse(1);
 await page.locator('#hitchPractice').waitFor({state:'hidden'});
 const end=await page.evaluate(()=>window.lightningDiagnostics());
 assert.equal(end.journey.paused,false);
 assert.deepEqual(end.homeState,before.homeState);
 assert(Math.hypot(before.position.x-end.position.x,before.position.z-end.position.z)<.25);
}
async function fullCoupling(page, releaseOnly = false){
 const pad=await setupPad(page);
 await mainNav(page,pad,'#titleScreen','#titleGames');
 await page.locator('#titleAcademy').waitFor({state:'visible'});
 const before=await page.evaluate(()=>window.lightningDiagnostics());
 await mainNav(page,pad,'#titleScreen','#titleHitch');
 await page.locator('#hitchPractice').waitFor({state:'visible'});
 const frame=await (await page.locator('#hitchPracticeFrame').elementHandle()).contentFrame();
 await frame.waitForFunction(()=>window.hitchDiagnostics?.().renderer,null,{timeout:60000});
 assert.equal(new URL(frame.url()).pathname,'/fjord-drive/hitch.html');
 const diag=()=>frame.evaluate(()=>window.hitchDiagnostics());
 const x=()=>pad.pulse(2), b=()=>pad.pulse(1);
 async function hold(button,field,op,goal,label){
  await pad.setButton(button,1);
  try{
   await frame.waitForFunction(({field,op,goal})=>{
    const d=window.hitchDiagnostics(),v=field==='stage'?d.stage:d.state[field];
    return op==='ge'?v>=goal:op==='le'?v<=goal:v===goal;
   },{field,op,goal},{timeout:110000});
  }catch(error){
   console.error('HOLD STALLED',label,JSON.stringify(await frame.evaluate(()=>{
    const {stage,state:s}=window.hitchDiagnostics();
    return {stage,z:s.z,h:s.h,wheel:s.wheel,clamp:s.clamp,plug:s.angle,insert:s.insert,
      contact:s.contact,message:s.message,rotaryVisible:!document.querySelector('#turnControls').hidden,
      hint:document.querySelector('#hitchPadHint')?.textContent};
   })));
   throw error;
  }finally{await pad.setButton(button,0)}
  const d=await diag(); console.log(label, JSON.stringify({stage:d.stage,x:d.state.x,z:d.state.z,time:Math.round(d.state.time),h:d.state.h,lift:d.state.liftTest,plug:d.state.angle}));
 }
 async function pick(target,scope){
  for(let j=0;j<20;j++){
   const {count,goal,active,matches}=await frame.evaluate(({target,scope})=>{
    const entries=[...document.querySelectorAll('button,select,input:not([type=hidden])')].filter(e=>!e.disabled&&!e.closest('[hidden],[inert],dialog:not([open])')&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
    const candidates=entries.filter(el=>(!scope||el.closest(scope))&&(target.startsWith('#')?el.matches(target):el.textContent.trim().replace(/ [✓×]$/,'')===target));
    return {count:entries.length,goal:entries.indexOf(candidates[0]),active:entries.indexOf(document.activeElement),matches:candidates.length};
   },{target,scope});
   assert.equal(matches,1,'Control must be unique: '+target);
   if(active===goal){if(target!=='#level')await pad.pulse(0);return}
   const i=Math.max(0,active),offset=(goal-i+count)%count;await pad.pulse(offset<=count/2?13:12);
  }
  throw new Error('Focus did not settle: '+target);
 }
 async function change(target){await b();await pick(target,'#controls');await x();}
 if(releaseOnly){
  // Native player-selectable scenario; the game starts it coupled, not the test.
  await pick('#level');
  for(let i=0;i<10;i++)await pad.pulse(15);
  assert.equal(await frame.locator('#level').inputValue(),'park');
  assert.equal((await diag()).stage,'unplug');
  await x();
  await hold(13,'angle','eq',0,'Unlock plug');
  await hold(13,'stage','eq','drop','Unplug');
  await change('Senk nasehjul');
  await pad.pulse(13);
  const blocked=(await diag()).state;
  assert.equal(blocked.contact,'clamp');
  assert.equal(blocked.wheel,1);
  assert(blocked.latched&&blocked.wire===1);
  await change('Skru klemma');
  await hold(14,'clamp','le',.01,'Open clamp');
  await change('Senk nasehjul');
  await hold(13,'wheel','eq',0,'Lower wheel');
  await change('Skru klemma');
  await hold(15,'stage','eq','support','Secure wheel');
  await hold(12,'stage','eq','release','Support');
  await change('Opne handtak');
  await hold(12,'handle','ge',.95,'Open handle');
  await change('Sveiv opp');
  await hold(12,'stage','eq','unwire','Lift clear');
  await hold(13,'stage','eq','retreat','Release wire');
  await hold(13,'stage','eq','detached','Park');
  const result=(await diag()).state;
  assert(result.done&&result.parked&&result.separated&&!result.latched&&!result.locked);
  assert.deepEqual([result.insert,result.wire,result.retract,result.wheel,result.clamp,result.z],[0,0,0,0,1,-300]);
  assert(result.releaseResult&&result.blockedCount>result.releaseBlocks);
  assert.equal(await frame.locator('#title').textContent(),'TANJA FRÅKOPLA');
  await b();
  await page.locator('#hitchPractice').waitFor({state:'hidden'});
  const end=await page.evaluate(()=>window.lightningDiagnostics());
  assert.equal(end.journey.paused,false);
  assert.deepEqual(end.homeState,before.homeState);
  assert(Math.hypot(before.position.x-end.position.x,before.position.z-end.position.z)<.25);
  return;
 }
 assert.equal((await diag()).stage,'approach');
 await x();
 await hold(12,'stage','eq','wire','Approach');
 await hold(12,'stage','eq','align','Wire');
 await change('Sveiv / høgd');
 await hold(12,'h','ge',482,'Raise above envelope');
 await change('Posisjon');
 await hold(12,'z','ge',0,'Centre');
 await change('Sveiv / høgd');
 await hold(13,'stage','eq','lift','Seat');
 await hold(12,'stage','eq','retract','Lift');
 await hold(13,'stage','eq','jack','Retract');
 await hold(14,'clamp','le',.01,'Open clamp');
 await change('Nasehjul');
 await hold(12,'wheel','ge',.999,'Raise tube');
 await change('Skru klemma');
 await hold(15,'stage','eq','plug','Secure tube');
 await hold(12,'lid','ge',.999,'Lid');
 await hold(15,'angle','eq',0,'Orient');
 await hold(12,'insert','ge',.999,'Insert');
 await hold(15,'stage','eq','lights','Lock');
 for(const circuit of ['Venstre blink','Høgre blink','Køyrelys','Bremselys']){
  await pick(circuit);
  await frame.locator('#reportOK').waitFor({state:'visible'});
  await frame.waitForFunction(()=>!document.querySelector('#reportOK').disabled,null,{timeout:30000});
  await pick('#reportOK');
  console.log('Verified circuit:',circuit);
 }
 await pick('#finish');
 assert.equal(await frame.locator('#title').textContent(),'TANJA KLAR');
 const endHitch=await diag();
 assert.equal(endHitch.state.done,true);assert.equal(endHitch.state.tested.length,4);
 await b();
 await page.locator('#hitchPractice').waitFor({state:'hidden'});
 const end=await page.evaluate(()=>window.lightningDiagnostics());
 assert.equal(end.journey.paused,false);
 assert.deepEqual(end.homeState,before.homeState);
 assert(Math.hypot(before.position.x-end.position.x,before.position.z-end.position.z)<.25);
 console.log('Coupling approved and city unchanged');
}
async function touchAndKeyboard(page){
 await page.locator('#titleGames').tap();
 await page.locator('#titleHitch').tap();
 const frame=await (await page.locator('#hitchPracticeFrame').elementHandle()).contentFrame();
 await frame.waitForFunction(()=>window.hitchDiagnostics?.().renderer,null,{timeout:60000});
 await frame.locator('#settingsToggle').tap();
 assert(await frame.locator('#sceneSettings').isVisible());
 await frame.locator('#settingsClose').tap();
 assert(await frame.locator('#sceneSettings').isHidden());
 await frame.locator('header strong').tap();
 const before=await frame.evaluate(()=>window.hitchDiagnostics().state.x);
 await page.keyboard.press('ArrowRight');
 assert.notEqual(await frame.evaluate(()=>window.hitchDiagnostics().state.x),before);
 assert(await frame.locator('#hitchPadHint').isHidden(),'No controller hint takes space when using touch');
 await page.locator('#hitchPracticeClose').tap();
 assert(await page.locator('#hitchPractice').isHidden());
}
try {
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 if(process.env.GTANJA_HITCH_RELEASE==='1')await check('Canonical Plug & Pray full controller release', '/','/fjord-drive/weltbau.html',{viewport:{width:840,height:480}},page=>fullCoupling(page,true));
 else if(process.env.GTANJA_HITCH_FULL==='1')await check('Canonical Plug & Pray full controller coupling', '/','/fjord-drive/weltbau.html',{viewport:{width:840,height:480}},fullCoupling);
 else if(process.env.GTANJA_HITCH_INPUT_ONLY!=='1')await check('Canonical Plug & Pray', '/','/fjord-drive/weltbau.html',{viewport:{width:960,height:540}},run);
 if(process.env.GTANJA_HITCH_FULL!=='1'&&process.env.GTANJA_HITCH_RELEASE!=='1')await check('Canonical Plug & Pray touch and keyboard', '/','/fjord-drive/weltbau.html',{viewport:{width:390,height:844},hasTouch:true},touchAndKeyboard);
} finally {
 if(browser)await browser.close();
 await new Promise(resolveClose=>server.close(resolveClose));
}
