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
  await page.addInitScript(() => { window.getRawStorageForTest = () => raw; const raw = window.localStorage; });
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

try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  if (!process.env.CANDIDATE_ONLY) await check('Root URL reaches a rendered current title screen', '/', '/fjord-drive/weltbau.html',
    {viewport:{width:1280,height:720}}, async page => {
      assert.equal(await page.locator('#titleContinue').isVisible(), true);
    });
  if (process.env.CANDIDATE_ONLY !== 'mission') await check('Julekandidat: isolert lagring, Academy-retur og fri køyring med berøring', '/christmas-preview.html',
    '/preview-ow3/weltbau.html', {viewport:{width:844,height:390},isMobile:true,hasTouch:true}, async page => {
      assert.equal(await page.locator('#titleContinue strong').textContent(), 'Fri køyring');
      assert.equal(new URL(page.url()).searchParams.get('release'), 'christmas');
      const saved = await page.evaluate(() => {
        const raw = window.getRawStorageForTest();
        if (!raw) return null;
        raw.setItem('gtanja.preview.ow3:christmas-test', 'preview');
        const prior = localStorage.getItem('christmas-test');
        localStorage.setItem('christmas-test', 'release');
        return [prior, raw.getItem('gtanja.preview.ow3:christmas-test'),
          raw.getItem('gtanja.release.christmas:christmas-test')];
      });
      assert.deepEqual(saved, [null, 'preview', 'release']);
      await page.locator('#titleGames').tap();
      await page.locator('#titleAcademy').waitFor({state:'visible'});
      await page.locator('#titleBtau').tap();
      await page.locator('#academyReturn').waitFor({state:'visible'});
      await page.locator('#academyReturn').tap();
      await page.locator('#titleScreen').waitFor({state:'visible'});
      await page.locator('#titleContinue').tap();
      await page.locator('#titleScreen').waitFor({state:'hidden'});
      await page.waitForFunction(() => window.lightningDiagnostics().homeState.coupled);
      assert.equal(await page.locator('#freeRoam').isChecked(), true);
      const distance = await page.evaluate(() => window.lightningDiagnostics().position.distance);
      const gas = page.locator('#gas');
      await gas.waitFor({state:'visible'});
      const box = await gas.boundingBox();
      assert(box, 'Berøringspedalen har ingen trefflate');
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent', {type:'touchStart',
        touchPoints:[{x:box.x+box.width*.55,y:box.y+box.height*.20,id:0}]});
      try {
        await page.waitForFunction(start => window.lightningDiagnostics().position.distance >= start + 3,
          distance, {timeout:45000});
      } finally {
        await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]});
      }
      await page.waitForFunction(() => document.querySelector('#gasValue').textContent==='0%');
      await page.reload();
      await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
      assert.equal(await page.evaluate(() => localStorage.getItem('christmas-test')), 'release');
    });
  if (process.env.CANDIDATE_ONLY !== 'entry') await check('Julekandidat: aktivt oppdrag kan takast opp att etter omlasting',
    '/preview-ow3/weltbau.html?release=christmas&entry=menu&qa=manual', '/preview-ow3/weltbau.html',
    {viewport:{width:844,height:390}}, async page => {
      await page.locator('#titleContinue').click();
      await page.waitForFunction(() => window.lightningDiagnostics().homeState.coupled);
      // Use the built-in fixture solely to seed an active mission. Everything after that
      // (reload, title decision and resume) is exercised through normal player controls.
      assert(await page.evaluate(() => window.qaDiscardFixture()), 'could not start fixture');
      const id = await page.evaluate(() => window.lightningDiagnostics().cityActivity);
      await page.reload();
      await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
      assert.equal(await page.locator('#titleContinue strong').textContent(), 'Hald fram med oppdraget');
      await page.locator('#titleContinue').click();
      await page.locator('#titleScreen').waitFor({state:'hidden'});
      assert(id);
      assert.equal(await page.evaluate(() => window.lightningDiagnostics().cityActivity), id);
    });
} finally {
  await browser?.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
