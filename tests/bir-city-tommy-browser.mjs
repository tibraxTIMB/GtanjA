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

// Fixture: a stopped, coupled local save at Tommy's Academy parking point.
// Input, mission action, position preservation and return use production code.
function seedTommy() {
  const active={id:'story:tommy',runId:'qa-tommy-stop',i:2,stats:{},storyTasks:{},
    pose:{x:-95,z:-215,yaw:0,tx:-95,tz:-219,tyaw:0}};
  localStorage.setItem('gtanja.citysession.v1',JSON.stringify({
    version:1,free:null,active,progress:{credits:0},npc:{xp:0,done:{}}
  }));
}

async function testTommy(page) {
  const diag=()=>page.evaluate(()=>window.lightningDiagnostics());
  const button=page.locator('#activityAction');
  await page.locator('#titleContinue').click();
  await button.waitFor({state:'visible'});
  assert.match(await button.textContent(),/Start Tommy/);
  assert(await button.isEnabled(),'Exam can start while parked');
  const start=await diag();
  await page.keyboard.down('ArrowUp');
  try {
    await page.waitForFunction(()=>Math.abs(window.lightningDiagnostics().position.speed)>.51,null,{timeout:15000});
  } finally { await page.keyboard.up('ArrowUp'); }
  const rolling=await diag();
  console.log('TOMMY DRIVE',JSON.stringify({start:start.position,rolling:rolling.position,controls:rolling.controls}));
  const observation=await page.waitForFunction(()=>{
    const speed=Math.abs(window.lightningDiagnostics().position.speed);
    const samples=window.tommyQACoast??=[];
    if(speed>.07&&speed<.4)samples.push({speed,disabled:document.querySelector('#activityAction').disabled,
      hint:document.querySelector('#activityNext').textContent});
    if(speed<=.055&&samples.length)return samples;
  },null,{timeout:20000});
  const creeping=await observation.jsonValue();
  console.log('TOMMY CREEP',JSON.stringify(creeping));
  assert(creeping.every(sample=>sample.disabled),'An action that cannot start while rolling should not appear available');
  assert(creeping.some(sample=>sample.hint==='Stopp heilt før meisterprøva'),'The HUD explains exactly how to enable the exam');
  await page.waitForFunction(()=>Math.abs(window.lightningDiagnostics().position.speed)<=.055,null,{timeout:20000});
  const before=await diag();
  await button.click();
  await page.waitForFunction(()=>window.lightningDiagnostics().journey.transfer==='story');
  const academy=await diag();
  assert.equal(academy.academy.stage,4);
  assert.equal(academy.academy.exam,true);
  await page.locator('#academyReturn').click();
  await page.waitForFunction(()=>window.lightningDiagnostics().journey.world==='city'&&!window.lightningDiagnostics().journey.paused);
  const after=await diag();
  assert(Math.hypot(before.position.x-after.position.x,before.position.z-after.position.z)<.15,'Returning leaves the car at the same spot');
  assert(Math.hypot(before.position.tx-after.position.tx,before.position.tz-after.position.tz)<.15,'Returning leaves Tanja at the same spot');
  assert(after.homeState.coupled);
  const save=await page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')).active);
  assert.equal(save.runId,'qa-tommy-stop');
  assert.equal(save.i,2);
  assert.equal(save.academyResult,null);
  assert(await button.isEnabled());
  console.log('TOMMY PASSED: creeps with disabled action; stands still to launch exam; abort restores same active leg');
}
try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check('BIR CITY Tommy Academy start and abort', '/', '/fjord-drive/weltbau.html',
    {viewport:{width:1280,height:720}},testTommy,seedTommy);
} finally {
  if(browser)await browser.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}
