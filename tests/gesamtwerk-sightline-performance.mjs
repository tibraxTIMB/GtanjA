import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile,mkdir} from 'node:fs/promises';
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
  await page.route('**/main-33.mjs*',async route=>{const response=await route.fetch();const body=await response.text();await route.fulfill({response,body:body+'\nwindow.qaVisualDevice=()=>({samples:app.graphicsDevice.samples,backBufferSamples:app.graphicsDevice.backBuffer?.samples??null,maxSamples:app.graphicsDevice.maxSamples,requested:app.graphicsDevice.backBufferAntialias,pixelRatio:app.graphicsDevice.maxPixelRatio});'});});
  try {
    if (init) await page.addInitScript(init,process.env.GTANJA_PS5==='1'?'DualSense Wireless Controller (Vendor: 054c Product: 0ce6)':'Xbox One Controller');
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

async function runDrive(page,label,scale){
 await page.locator('#titleContinue').click();
 await page.locator('#titleScreen').waitFor({state:'hidden'});
 await page.waitForFunction(()=>window.lightningDiagnostics().homeState.coupled);
 if(scale!==null){await page.evaluate(v=>{const q=document.querySelector('#quality');q.value=[...q.options].find(o=>Number(o.value)===v).value;q.dispatchEvent(new Event('change'))},scale)}
 const start=await page.evaluate(()=>window.prepareScenicDrive?.());assert.ok(start);
 const read=()=>page.evaluate(()=>{const d=window.lightningDiagnostics(),c=document.querySelector('#view');const gl=c.getContext('webgl2')??c.getContext('webgl');return {position:d.position,frames:d.frames,scale:d.renderScale,performance:d.performance,pixels:[c.width,c.height],css:[c.clientWidth,c.clientHeight],defaultFramebufferAntialias:gl?.getContextAttributes()?.antialias??null,device:window.qaVisualDevice(),road:d.worldStats.roadSurfaceTriangles??null,details:d.worldStats.activeDetailTiles??null}});
 await page.waitForTimeout(1000);const before=await read(),started=performance.now();
 await page.keyboard.down('ArrowUp');try{await page.waitForTimeout(6000)}finally{await page.keyboard.up('ArrowUp')}
 const after=await read(),seconds=(performance.now()-started)/1000;
 assert(after.frames>before.frames&&after.position.distance>before.position.distance,'Vehicle moves using real keyboard input');
 if(scale!==null){assert.equal(after.scale,scale,'Selected quality is retained while driving');assert.equal(before.scale,scale);assert.equal(after.device.requested,true,'PlayCanvas back buffer antialias requested');if(after.device.maxSamples>1)assert(after.device.samples>1&&after.device.backBufferSamples>1,'PlayCanvas multisample render target active')}
 console.log('SIGHTLINE PERFORMANCE',JSON.stringify({label,seconds,frames:after.frames-before.frames,fps:(after.frames-before.frames)/seconds,distance:after.position.distance-before.position.distance,before,after}));
 await mkdir('test-output/sightline',{recursive:true});await page.screenshot({path:'test-output/sightline/'+label+'.png',timeout:30000});
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 const viewport={width:693,height:320};const opts={viewport,deviceScaleFactor:2};
 for(const [label,path,scale] of [['original','fjord-drive',null],['sharp','gesamtwerk',1],['fast','gesamtwerk',.75],['fine','gesamtwerk',1.5]]){
  await check(label,'/'+path+'/weltbau.html?entry=menu&qa=culture'+(path==='gesamtwerk'?'&release=gesamtwerk':''),'/'+path+'/weltbau.html',opts,page=>runDrive(page,label,scale));
 }
}finally{await browser?.close();await new Promise(r=>server.close(r))}
