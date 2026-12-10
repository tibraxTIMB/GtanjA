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

try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check('BIR CITY cold start and keyboard UI', '/', '/fjord-drive/weltbau.html',
    {viewport:{width:1280,height:720}},testKeyboard);
} finally {
  if(browser)await browser.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}
