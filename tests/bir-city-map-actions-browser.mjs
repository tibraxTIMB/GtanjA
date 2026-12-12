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

async function testMapActions(page) {
  await page.locator('#titleContinue').tap();
  await page.waitForFunction(() => window.lightningDiagnostics().homeState.coupled);
  await page.locator('#mapOpen').tap();
  const map=page.locator('#cityMap');
  const select=page.locator('#mapDestination');
  const clear=page.locator('#navClear');
  const actionCount=()=>map.locator('#navSearch button:visible').count();
  const goal=()=>page.evaluate(()=>window.lightningDiagnostics().navigation.goal);
  await map.waitFor({state:'visible'});
  assert.equal(await goal(), null, 'Normal free drive has no forced destination');
  assert.equal(await actionCount(), 0, 'No inactive route actions should take up map space');
  const label=await select.locator('option').evaluateAll(list=>list.find(o=>o.textContent==='Bensinstasjonen')?.textContent);
  assert(label, 'Map should expose Bensinstasjonen as a destination');
  await select.selectOption({label});
  assert.equal(await goal(), label);
  assert.equal(await actionCount(), 1, 'There is exactly one route action');
  assert.equal(await clear.textContent(),'Fjern vald rute');
  await clear.tap();
  assert.equal(await goal(), null);
  assert.equal(await select.inputValue(), '');
  assert.equal(await actionCount(), 0);
  await page.locator('#mapClose').tap();
  await map.waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>window.lightningDiagnostics().journey.paused), false);
  console.log('MOBILE MAP PASSED: no dead actions, destination set, one clear action, resumed driving');
}

try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check('BIR CITY mobile contextual map action', '/', '/fjord-drive/weltbau.html',
    {viewport:{width:393,height:852},isMobile:true,hasTouch:true},testMapActions);
} finally {
  if(browser)await browser.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}
