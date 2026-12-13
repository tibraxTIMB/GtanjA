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

const active = page => page.evaluate(() => document.activeElement?.id);
async function testKeyboard(page) {
  await page.locator('#titleJobs').focus();
  await page.keyboard.press('Enter');
  const board = page.locator('#activityBoard');
  assert(await board.isVisible());
  assert.equal((await page.evaluate(() => window.lightningDiagnostics())).journey.paused,true);
  const first = await active(page);
  await page.keyboard.press('Tab');
  const next = await page.evaluate(() => document.querySelector('#activityBoard').contains(document.activeElement));
  await page.keyboard.press('Escape');
  const closed = await board.isHidden();
  console.log(JSON.stringify({first,next,closed,returnFocus:await active(page)}));
  assert.equal(first,'featuredStart','The next chapter should be reachable immediately');
  assert(next,'Tab should keep focus in the board');
  assert(closed, 'Escape should close the open mission board');
  assert.equal(await active(page),'activityOpen','Closing restores a visible control');
  await page.keyboard.press('Enter');
  assert(await board.isVisible());
  await page.keyboard.press('Shift+Tab');
  assert.equal(await active(page),'activityClose');
  await page.keyboard.press('Shift+Tab');
  assert(await page.evaluate(() => document.querySelector('#activityBoard').contains(document.activeElement)),'Shift+Tab must wrap to the last mission');
  await page.keyboard.press('Tab');
  assert.equal(await active(page),'activityClose');
  await page.keyboard.press('Tab');
  assert.equal(await active(page),'featuredStart');
  await page.keyboard.press('Enter');
  assert(await board.isHidden());
  assert(await page.locator('#cityMap').isVisible());
  assert.equal((await page.evaluate(() => window.lightningDiagnostics())).navigation.goal,'BIR');
}
async function testTouch(page) {
  await page.locator('#titleJobs').tap();
  assert(await page.locator('#activityBoard').isVisible());
  await page.locator('#activityClose').tap();
  assert(await page.locator('#activityBoard').isHidden());
  assert.equal((await page.evaluate(() => window.lightningDiagnostics())).journey.paused,false);
  await page.locator('#activityOpen').tap();
  await page.locator('#featuredStart').tap();
  assert(await page.locator('#cityMap').isVisible());
}
try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check('campaign board keyboard', '/', '/fjord-drive/weltbau.html', {viewport:{width:1280,height:720}}, testKeyboard);
  await check('campaign board touch', '/', '/fjord-drive/weltbau.html', {viewport:{width:390,height:844}, hasTouch:true, isMobile:true}, testTouch);
} finally {
  if(browser)await browser.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}
