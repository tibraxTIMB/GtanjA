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

async function testSightline(page){
 await page.locator('#titleGames').tap();
 await page.locator('#titleBtau').tap();
 await page.waitForFunction(()=>document.body.classList.contains('parking'));
 await page.locator('#camera').tap();
 await page.getByRole('button',{name:/Utvendig/}).tap();
 await page.locator('#cameraChoices').waitFor({state:'hidden'});
 const menu=page.locator('#academyMenu');
 await menu.tap();
 const toggle=page.locator('#lessonToggle');
 if(!(await toggle.isChecked()))await toggle.tap();
 if(await page.locator('#academyTools').isVisible())await menu.tap();
 await page.waitForFunction(()=>document.querySelector('#academyCoach').textContent.startsWith('Tanja: '));
 const cdp=await page.context().newCDPSession(page);
 for(const [width,height] of [[852,393],[640,360],[568,320],[1280,720],[852,393]]){
  await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false,
   screenWidth:width,screenHeight:height,screenOrientation:{type:'landscapePrimary',angle:90}});
  await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height]);
  const panel=await page.locator('#parkingPanel').boundingBox();
  const wheel=await page.locator('#left').boundingBox(),controls=await menu.boundingBox();
  const kids=await page.locator('#parkingPanel > *:visible').evaluateAll(els=>els.map(el=>[el.id,Math.round(el.getBoundingClientRect().y),Math.round(el.getBoundingClientRect().height)]));
  console.log('BTAU SIGHTLINE',JSON.stringify({width,height,panel,wheel,controls,kids}));
  if(!panel||panel.x<0||panel.x+panel.width>width*.30)throw Error('Lesson covers the central reversing view');
  assert(wheel&&panel.y+panel.height<=wheel.y,'Lesson overlaps the steering controls');
  assert(controls&&controls.height>=44,'Tools touch target smaller than 44px');
  const cues=await page.locator('#academyCoach:visible, #academyLesson:visible').count();
  assert(cues<=1,'Redundant coaching text covers the scene');
  assert(await page.locator('#academyReturn').isVisible(),'Return stays available');
  await page.locator('#centerWheel').tap({trial:true});
  await menu.tap({trial:true});
  await page.locator('#academyReturn').tap({trial:true});
  if(width===640){
   assert(await page.locator('#academyPace').isHidden(),'Optional precision stays out of the driving view');
   await menu.tap();
   await page.locator('#academyPace').tap({trial:true});
   await menu.tap();
  }
 }
 await cdp.detach();
 const position=()=>page.evaluate(()=>lightningDiagnostics().position);
 const before=await position();
 await page.keyboard.down('ArrowDown');
 try{await page.waitForFunction(before=>{
  const now=lightningDiagnostics().position;
  return Math.hypot(now.x-before.x,now.z-before.z)>2;
 },before,{timeout:25000});}finally{await page.keyboard.up('ArrowDown');}
 const after=await position();
 assert((after.x-before.x)*(before.tx-before.x)+(after.z-before.z)*(before.tz-before.z)>0,'Real input moved backwards towards the starting trailer');
 console.log('REAL REVERSE FROM ACADEMY SPAWN',JSON.stringify({before,after,metres:Math.hypot(after.x-before.x,after.z-before.z)}));
 await page.locator('#academyReturn').tap();
 await page.waitForFunction(()=>!document.body.classList.contains('parking'));
 assert.match(await page.locator('#notice').textContent(),/Tilbake i Fjordbyen/);
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('Ordinary BTAU exterior sightline and reverse','/','/fjord-drive/weltbau.html',{viewport:{width:852,height:393},hasTouch:true},testSightline);
}finally{if(browser)await browser.close();await new Promise(done=>server.close(done));}
