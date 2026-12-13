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
    if(init)await page.addInitScript(init);
    page.setDefaultTimeout(12000);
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


async function hold(page,id,sign){
 const el=page.locator(id),box=await el.boundingBox();
 assert(box&&box.width>=44&&box.height>=44,'Arrow must fit a thumb');
 const x=box.x+box.width/2,y=box.y+box.height/2;
 assert(await page.evaluate(([id,x,y])=>document.elementFromPoint(x,y)?.closest(id)!==null,[id,x,y]),'Arrow is not occluded');
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x,y}]});
 try{
  await page.waitForFunction(sign=>sign*lightningDiagnostics().controls.steer>.34,sign,{timeout:9000});
 }finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}
 await page.waitForFunction(()=>Math.abs(lightningDiagnostics().controls.steer)<.04,null,{timeout:9000});
}
async function road(page){
 await page.locator('#titleContinue').tap();
 await page.locator('#titleScreen').waitFor({state:'hidden'});
 assert.equal(await page.locator('#style').inputValue(),'arrows','Fresh mobile must use arrows');
 await hold(page,'#leftArrow',1);await hold(page,'#rightArrow',-1);
}
async function practice(page){
 await page.locator('#titleGames').tap();await page.locator('#titleBtau').tap();
 await page.waitForFunction(()=>lightningDiagnostics().journey.world==='academy');
 assert.equal(await page.locator('#style').inputValue(),'arrows','BTAU must keep the mobile arrow default');
 await hold(page,'#leftArrow',1);await hold(page,'#rightArrow',-1);
 await page.locator('#academyReturn').tap();
 await page.locator('#titleScreen').waitFor({state:'visible'});
}
async function existingRotary(page){
 await page.locator('#titleGames').tap();await page.locator('#titleBtau').tap();
 await page.waitForFunction(()=>lightningDiagnostics().journey.world==='academy');
 assert.equal(await page.locator('#style').inputValue(),'rotary','A saved deliberate rotary selection is preserved');
 assert(await page.locator('#steer').isVisible());
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 const phone={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1};
 const wide={...phone,viewport:{width:852,height:393}};
 await check('canonical 390×844 directions and release on road','/','/fjord-drive/weltbau.html',phone,road);
 await check('canonical 390×844 BTAU directions and release','/','/fjord-drive/weltbau.html',phone,practice);
 await check('canonical 852×393 BTAU directions and release','/','/fjord-drive/weltbau.html',wide,practice);
 await check('canonical saved rotary in mobile BTAU','/','/fjord-drive/weltbau.html',phone,existingRotary,()=>localStorage.setItem('gtanja.cockpit09',JSON.stringify({style:'rotary'})));
}finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
