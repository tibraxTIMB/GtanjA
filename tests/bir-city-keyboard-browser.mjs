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

async function testKeyboard(page) {
  const read = () => page.evaluate(() => window.lightningDiagnostics());
  const space = async (selector) => {
    const button = page.locator(selector);
    await button.focus();
    await page.keyboard.press('Space');
  };
  await space('#titleGames');
  assert.equal(await page.locator('#titleAcademy').isVisible(), true, 'Space must open Academy from the title');
  await space('#titleAcademyBack');
  assert.equal(await page.locator('#titleMainActions').isVisible(), true, 'Space must return to title actions');
  await space('#titleContinue');
  await page.waitForFunction(() => window.lightningDiagnostics().homeState.coupled);
  assert.equal((await read()).journey.paused, false, 'Space must continue to driving');
  await page.locator('#mapOpen').focus();
  await page.keyboard.press('Enter');
  await page.locator('#cityMap').waitFor({state:'visible'});
  assert.equal((await read()).journey.paused, true);
  const beforeMap = (await read()).position;
  await space('#mapClose');
  assert.equal(await page.locator('#cityMap').isHidden(), true, 'Space must close the map');
  assert.equal((await read()).journey.paused, false);
  const afterMap = (await read()).position;
  assert(Math.hypot(afterMap.x-beforeMap.x,afterMap.z-beforeMap.z)<.15,'Closing the map must not move the rig');
  const beforeDrive = (await read()).position.distance;
  try {
    await page.keyboard.down('ArrowUp');
    await page.waitForFunction(start => window.lightningDiagnostics().position.distance>start+.5,beforeDrive,{timeout:24000});
  } finally { await page.keyboard.up('ArrowUp'); }
  console.log('KEYBOARD PASSED: Academy open/back, continue, map open/close and real driving');
}

// Fixture only: seed the first leg of Sorteringsdebut as a stopped local save.
// All navigation and focus changes below use the real controls and save restore.
function seedCampaignLeg() {
  const active={id:'story:berit',runId:'qa-berit-map',i:0,stats:{},storyTasks:{},
    pose:{x:-84,z:-241.5,yaw:Math.PI,tx:-84,tz:-237.5,tyaw:Math.PI}};
  localStorage.setItem('gtanja.citysession.v1',JSON.stringify({
    version:1,free:null,active,progress:{credits:0},npc:{xp:0,done:{}}
  }));
}

async function testMissionMapKeyboard(page) {
  const goal=()=>page.evaluate(()=>window.lightningDiagnostics().navigation.goal);
  const press=async (id,key) => {
    await page.locator(id).focus();
    await page.keyboard.press(key);
  };
  await press('#titleContinue','Space');
  await page.locator('#titleScreen').waitFor({state:'hidden'});
  assert.equal(await goal(),'BIR');
  await press('#mapOpen','Enter');
  await page.locator('#cityMap').waitFor({state:'visible'});
  const select=page.locator('#mapDestination');
  const clear=page.locator('#navClear');
  assert.equal(await clear.isHidden(),true,'No extra action if already following the mission');
  await select.selectOption({label:'Bensinstasjonen'});
  assert.equal(await goal(),'Bensinstasjonen');
  assert.equal(await clear.textContent(),'Tilbake til oppdragsruta');
  await press('#navClear','Space');
  assert.equal(await goal(),'BIR','Clearing a detour must restore the active mission route');
  assert.equal(await select.inputValue(),'');
  assert.equal(await clear.isHidden(),true);
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'mapDestination','Focus stays within the map');
  await press('#mapClose','Space');
  await page.locator('#cityMap').waitFor({state:'hidden'});
  const run=await page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')).active);
  assert.equal(run.id,'story:berit');
  assert.equal(run.runId,'qa-berit-map');
  assert.equal(run.i,0);
  assert.equal(await goal(),'BIR');
  console.log('MISSION MAP PASSED: seeded first Sorteringsdebut leg, override then Space restores BIR and focus without changing the mission');
}

try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check('BIR CITY cold start and keyboard UI', '/', '/fjord-drive/weltbau.html',
    {viewport:{width:1280,height:720}},testKeyboard);
  await check('BIR CITY keyboard detour back to active mission', '/', '/fjord-drive/weltbau.html',
    {viewport:{width:1280,height:720}},testMissionMapKeyboard,seedCampaignLeg);
} finally {
  if(browser)await browser.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}
