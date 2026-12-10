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
    await page.goto(origin + entry,{waitUntil:'domcontentloaded'});
    await page.waitForURL(url => url.pathname === expectedPath);
    await page.waitForFunction(() => {
      const loading = document.querySelector('#loading');
      return loading?.hidden || loading?.textContent.includes('Oppstartsfeil');
    }, null, {timeout: 60000});
    assert.equal(await page.locator('#loading').isHidden(), true, await page.locator('#loading').textContent());
    await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
    await page.waitForFunction(() => window.lightningDiagnostics?.().titleHero?.active, null, {timeout:60000});
    if(run)await run(page);
    assert.deepEqual(errors, [], 'Unhandled browser errors');
    console.log('PASS ' + name);
  } finally {
    await page.close();
  }
}


try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('Load mobile touch entry','/preview-ow3/weltbau.html?entry=menu','/preview-ow3/weltbau.html',
  {viewport:{width:320,height:568},isMobile:true,hasTouch:true},async page=>{
    await page.locator('#titleGames').tap();
    await page.locator('#titleLoad').tap();
    await page.locator('#journeyLoadList').getByRole('button',{name:'Kaoskontoret',exact:true}).tap();
    await page.locator('#loadOverlay').waitFor({state:'visible'});
    const frame=await (await page.locator('#loadFrame').elementHandle()).contentFrame();
    await frame.waitForFunction(()=>window.loadDiagnostics?.()?.renderer,null,{timeout:45000});
    const tap=id=>frame.locator(id).tap({timeout:10000});

    const targets=async selectors=>{
      const data=await frame.evaluate(selectors=>Object.fromEntries(selectors.map(id=>{
        const e=document.querySelector(id), b=e.getBoundingClientRect();
        return [id,{width:b.width,height:b.height,x:b.x,y:b.y,W:innerWidth,H:innerHeight,
          hit:e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}];
      })),selectors);
      for(const [id,b] of Object.entries(data)){
        assert(b.width>=44&&b.height>=44,`${id}: small touch target ${JSON.stringify(b)}`);
        assert(b.x>=0&&b.y>=0&&b.x+b.width<=b.W&&b.y+b.height<=b.H&&b.hit,
          `${id}: obstructed touch target ${JSON.stringify(b)}`);
      }
    };
    const sizedCanvas=async()=>{
      const canvas=await frame.locator('#scene').boundingBox();
      console.log('LOAD VIEW',Math.round(canvas.width)+'×'+Math.round(canvas.height));
      assert(canvas.width>=300&&canvas.height>=105,`Canvas squeezed: ${JSON.stringify(canvas)}`);
    };
    for(const [width,height] of [[320,568],[360,640],[393,852]]){
      await page.setViewportSize({width,height});
      await frame.waitForFunction(w=>innerWidth===w,width);
      await targets(['#start','#cameraOpen','#steps [data-step=load]','#steps [data-step=rig]','#steps [data-step=check]','#objectMenuOpen','#prev','#next']);
      await sizedCanvas();
    }
    await page.setViewportSize({width:320,height:568});
    await frame.waitForFunction(()=>innerWidth===320);
    await tap('#start');
    assert.match(await frame.locator('#hint').textContent(),/utan tidsfrist/);
    assert.match(await frame.locator('#progressLabel').textContent(),/^0\/6 lasta/);
    await tap('#cameraOpen');
    await targets(['#cameraClose']);
    await tap('#cameraClose');
    await tap('#objectMenuOpen');
    await targets(['#objectClose','#assist']);
    await tap('#assist');
    assert.match(await frame.locator('#progressLabel').textContent(),/^1\/6 lasta/);
    await tap('#objectClose');
    await tap('#next');
    const selection=await frame.locator('#objectMenuOpen').textContent();
    assert.match(selection,/Sjefens ego/);
    await tap('#steps [data-step=rig]');
    await sizedCanvas();
    await targets(['#autoRig','#groupRig','#autoNet']);
    await tap('#steps [data-step=check]');
    await sizedCanvas();
    await targets(['#finish']);
    await tap('#finish');
    assert.equal(await frame.locator('#checkIssue').textContent(),'Alle gjenstandane skal vera med.');
    assert.equal(await page.locator('#loadOverlay').isVisible(),true,'Incomplete load may not finish');
    await page.locator('#loadClose').tap();
    await page.locator('#loadOverlay').waitFor({state:'hidden'});
    assert.equal(await page.locator('#loadFrame').getAttribute('src'),'about:blank');
    assert.equal(await page.evaluate(()=>window.lightningDiagnostics().journey.paused),false);
  });
}finally{
 await browser?.close();
 await new Promise(resolveClose=>server.close(resolveClose));
}
