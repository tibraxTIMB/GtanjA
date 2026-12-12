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

try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  for (const [entry,folder,options] of [
    ['/', 'fjord-drive', {viewport:{width:1280,height:720}}],
    ['/christmas-preview.html','preview-ow3',{viewport:{width:844,height:390},isMobile:true,hasTouch:true}],
  ]) {
    await check(folder, entry, '/'+folder+'/weltbau.html', options, async page => {
      const base = '/'+folder+'/navigation-111.mjs?v=first-leg-corners';
      assert(await page.evaluate(url=>performance.getEntriesByType('resource').some(r=>r.name.endsWith(url)),base),'Entry did not load versioned navigation module');
      const cues=await page.evaluate(async base=>{
        const {directions}=await import(base);
        const mk=(arr)=>({points:arr.map(([x,z])=>({x,z})),distance:60});
        const bend=mk([[0,36],[0,40],[4,40],[4,42],[-30,42]]);
        return [directions(bend,0).symbol,directions(bend,0).distance,directions(bend,Math.PI).symbol];
      },base);
      assert.deepEqual(cues,['↰',4,'↶']);
      await page.locator('#titleContinue').click();
      await page.locator('#titleScreen').waitFor({state:'hidden'});
      await page.locator('#mapOpen').click();
      await page.locator('#cityMap').waitFor({state:'visible'});
      const option=await page.locator('#mapDestination option').filter({hasText:/^BIR$/}).first().getAttribute('value');
      assert(option);
      await page.locator('#mapDestination').selectOption(option);
      await page.waitForFunction(()=>window.lightningDiagnostics().navigation?.goal==='BIR');
      const route=await page.evaluate(()=>window.lightningDiagnostics().navigation.route);
      assert(route?.distance>100&&route.points.length>=2);
      const cue=await page.locator('#navNext').textContent();
      assert(cue?.trim());
      await page.locator('#mapClose').click();
      await page.locator('#cityMap').waitFor({state:'hidden'});
      console.log('REAL MAP',folder,Math.round(route.distance),cue);
    });
  }
} finally {
  if(browser)await browser.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}
