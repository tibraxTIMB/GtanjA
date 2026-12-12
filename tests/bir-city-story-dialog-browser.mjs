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

async function openIntro(page, touch=false) {
  if(touch) await page.locator('#titleJobs').tap();
  else {await page.locator('#titleJobs').focus();await page.keyboard.press('Enter');}
  const board=page.locator('#activityBoard');
  const mission=board.getByRole('button',{name:/SafeHouse.*hagebonanza/i});
  await mission.waitFor({state:'visible'});
  if(touch) await mission.tap();
  else {await mission.focus();await page.keyboard.press('Enter');}
  await page.locator('#storyPanel').waitFor({state:'visible',timeout:10000});
}
async function testKeyboard(page) {
  await openIntro(page);
  const panel=page.locator('#storyPanel');
  assert.match(await panel.locator('#storyTitle').innerText(),/hagebonanza/i);
  assert.match(await page.evaluate(()=>document.activeElement?.textContent),/Start køyring/);
  await page.keyboard.press('Shift+Tab');
  assert.equal(await active(page),'storyClose');
  await page.keyboard.press('Shift+Tab');
  const wraps=await page.evaluate(()=>document.activeElement?.textContent==='Ikkje no');
  await page.keyboard.press('Escape');
  const closed=await panel.isHidden(), after=await page.evaluate(()=>window.lightningDiagnostics());
  console.log(JSON.stringify({wraps,closed,paused:after.journey.paused,returnFocus:await active(page)}));
  assert(wraps,'Reverse Tab must remain in the story dialog');
  assert(closed,'Escape closes the intro like its visible close button');
  assert.equal(after.journey.paused,false);
  assert.equal(after.cityActivity,null);
  assert.equal(await active(page),'activityOpen');
  await page.keyboard.press('Enter');
  const mission=page.locator('#activityBoard').getByRole('button',{name:/SafeHouse.*hagebonanza/i});
  await mission.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  assert(await panel.isHidden());
  assert.equal((await page.evaluate(()=>window.lightningDiagnostics())).cityActivity,'homeyard');
}
async function testTouch(page) {
  await openIntro(page,true);
  await page.locator('#storyClose').tap();
  assert(await page.locator('#storyPanel').isHidden());
  assert.equal((await page.evaluate(()=>window.lightningDiagnostics())).journey.paused,false);
}
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check('unseeded story intro keyboard','/','/fjord-drive/weltbau.html',{viewport:{width:1280,height:720}},testKeyboard);
  await check('unseeded story intro touch','/','/fjord-drive/weltbau.html',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},testTouch);
} finally {
  if(browser)await browser.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}
