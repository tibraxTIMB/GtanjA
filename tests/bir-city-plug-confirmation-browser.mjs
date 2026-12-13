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

async function check(name, entry, expectedPath, options, run) {
  const page = await browser.newPage(options);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(cdn + '**', async route => {
    const file = resolve(engine, new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1]);
    if (!file.startsWith(engine + sep)) return route.abort();
    await route.fulfill({body: await readFile(file), contentType: 'text/javascript'});
  });
  try {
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

async function finishPlug(page) {
 await page.locator('#titleGames').tap();
 await page.locator('#titleHitch').tap();
 await page.locator('#hitchPractice').waitFor({state:'visible'});
 const frame=await (await page.locator('#hitchPracticeFrame').elementHandle()).contentFrame();
 await frame.waitForFunction(()=>window.hitchDiagnostics?.().renderer,null,{timeout:45000});
 const diag=()=>frame.evaluate(()=>window.hitchDiagnostics());
 const status=frame.locator('#status'), finish=frame.locator('#finish');
 const releaseCase=process.env.GTANJA_PLUG_RELEASE;
 const pressUntil=async(test,key,max=50)=>{
  for(let i=0;i<max;i++){
   if(test(await diag()))return;
   await page.keyboard.press(key);
  }
  const state=await diag();
  assert(test(state),JSON.stringify({key,max,stage:state.stage,state:state.state}));
 };
 const step=async(test,key,max)=>{
  await status.click();await pressUntil(test,key,max);
  const d=await diag();
  console.log('PLUG STEP',JSON.stringify({stage:d.stage,h:d.state.h,z:d.state.z,angle:d.state.angle,retract:d.state.retract,clamp:d.state.clamp,wheel:d.state.wheel,insert:d.state.insert,liftTest:d.state.liftTest}));
 };
 if(releaseCase==='park'){
  // Built-in player-selectable “God natt, Tanja” starts coupled by design.
  // No browser test writes to pose, mission setup, timers or model state.
  await frame.locator('#level').selectOption('park');
 }else{
  assert.equal((await diag()).stage,'approach');
  assert(await finish.isHidden());
  await step(v=>v.stage==='wire','ArrowUp',45);
  await step(v=>v.stage==='align','ArrowUp',22);
  await step(v=>v.state.contact==='ball','ArrowUp',120);
  await frame.getByRole('button',{name:'Sveiv / høgd',exact:true}).tap();
  await step(v=>v.state.h>=483,'ArrowUp',145);
  await frame.getByRole('button',{name:'Posisjon',exact:true}).tap();
  await step(v=>Math.abs(v.state.z)<=1,'ArrowUp',110);
  await frame.getByRole('button',{name:'Sveiv / høgd',exact:true}).tap();
  await step(v=>v.stage==='lift','ArrowDown',190);
  assert((await diag()).state.latched&&!(await diag()).state.liftTest);
  assert(await finish.isHidden(),'seated ball alone is not approval');
  await step(v=>v.stage==='retract','ArrowUp',20);
  assert((await diag()).state.liftTest);
  await step(v=>v.stage==='jack','ArrowDown',240);
  await step(v=>v.state.clamp===0,'ArrowDown',22);
  await frame.locator('#controls').getByRole('button',{name:'Nasehjul',exact:true}).tap();
  await step(v=>v.state.wheel===1,'ArrowUp',22);
  await frame.getByRole('button',{name:'Skru klemma',exact:true}).tap();
  await step(v=>v.stage==='plug','ArrowUp',22);
  await step(v=>v.state.lid===1,'ArrowUp',22);
  await step(v=>Math.abs(v.state.angle)<=v.state.level.angle,'ArrowUp',40);
  await step(v=>v.state.insert===1,'ArrowUp',22);
  await step(v=>v.stage==='lights','ArrowUp',65);
  assert(await finish.isHidden(),'electrical plug alone is not approval');
  for(const label of ['Venstre blink','Høgre blink','Køyrelys','Bremselys']){
   await frame.getByRole('button',{name:label,exact:true}).tap();
   await frame.waitForFunction(()=>!document.querySelector('#reportOK').disabled,null,{timeout:45000});
   await frame.locator('#reportOK').tap();
  }
  const tested=await diag();
  assert.deepEqual(tested.state.tested,['left','right','tail','brake']);
  assert(tested.state.latched&&tested.state.liftTest&&tested.state.locked&&!tested.state.done);
  await finish.tap();
  const accepted=await diag();
  assert(accepted.state.done);
  const confirmation=await status.textContent();
  console.log('PLUG ACCEPTED',JSON.stringify({tested:accepted.state.tested,result:accepted.result,confirmation}));
  assert.match(confirmation,/Koplinga er låst og kontrollert · alle fire lyskrinsane er godkjende[.]/,'completion needs specific visible positive confirmation');
  const disconnect=frame.locator('#disconnect');
  await disconnect.tap();
  assert((await diag()).state.release);
  assert.doesNotMatch(await status.textContent(),/alle fire lyskrinsane er godkjende/);
 }
 if(releaseCase==='park'||releaseCase==='roundtrip'){
  const action=name=>frame.locator('#controls').getByRole('button',{name,exact:true}).tap();
  assert.equal((await diag()).stage,'unplug');
  await step(v=>v.state.angle===0,'ArrowDown',50);
  await step(v=>v.stage==='drop','ArrowDown',24);
  // Deliberate avoidable attempt in the game: lowering while clamped.
  await action('Senk nasehjul');
  await status.click();
  await page.keyboard.press('ArrowDown');
  const blocked=(await diag()).state;
  assert.equal(blocked.contact,'clamp');
  assert.equal(blocked.wheel,1);
  assert(blocked.latched&&blocked.wire===1&&!blocked.done);
  assert.match(await status.textContent(),/Klemma held røyret fast/);
  await action('Skru klemma');
  await step(v=>v.state.clamp===0,'ArrowDown',23);
  assert.equal((await diag()).state.contact,null);
  await action('Senk nasehjul');
  await step(v=>v.state.wheel===0,'ArrowDown',23);
  await action('Skru klemma');
  await step(v=>v.stage==='support','ArrowUp',23);
  await step(v=>v.stage==='release','ArrowUp',200);
  await action('Opne handtak');
  await step(v=>v.state.handle>=.95,'ArrowUp',23);
  await action('Sveiv opp');
  await step(v=>v.stage==='unwire','ArrowUp',195);
  await step(v=>v.stage==='retreat','ArrowDown',23);
  await step(v=>v.stage==='detached','ArrowDown',70);
  const end=(await diag()).state;
  assert(end.done&&end.parked&&end.separated&&!end.latched&&!end.locked);
  assert.equal(end.insert,0);
  assert.equal(end.wire,0);
  assert.equal(end.retract,0);
  assert.equal(end.wheel,0);
  assert.equal(end.clamp,1);
  assert.equal(end.z,-300);
  assert(end.releaseResult&&end.blockedCount-end.releaseBlocks>=1,'the denied action is recorded without blocking recovery');
  assert.match(await status.textContent(),/Tanja står fri og støtta[.] Fråkopling fullført/);
  console.log('PLUG DETACHED',JSON.stringify({releaseCase,z:end.z,blocks:end.blockedCount-end.releaseBlocks,releaseResult:end.releaseResult,confirmation:await status.textContent()}));
 }
 await page.locator('#hitchPracticeAcademy').tap();
 await page.locator('#titleAcademy').waitFor({state:'visible'});
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('Academy Plug & Pray '+(process.env.GTANJA_PLUG_RELEASE??'full fit, light check and confirmation'),'/','/fjord-drive/weltbau.html',{viewport:{width:393,height:852},isMobile:true,hasTouch:true},finishPlug);
}finally{if(browser)await browser.close();await new Promise(done=>server.close(done));}
