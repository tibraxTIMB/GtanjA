import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {setupPad} from './load-pad-browser.mjs';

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
  await page.route('**/fjord-drive/main-33.mjs*',async route=>{
    const source=await readFile(resolve(root,'fjord-drive/main-33.mjs'),'utf8');
    const fixture=String.raw`
window.qaRolfWashFixture=()=>{
 const d=campaign.find(c=>c.id==='story:rolf');
 cityJob=createJob(d,targets,hardanger.traffic);
 cityJob.i=1;cityJob.runId='wash-pad-qa-1';cityJob.cargo='boxes';
 const target=current(cityJob).target;
 p.reset(target.x,target.z+4.8,0);clear();
 return {x:target.x,z:target.z};
};
window.qaRolfWashStatus=()=>({phase:cityJob?.i,spray:cityJob?.spray,speed:p.speed,paused});
`;
    await route.fulfill({contentType:'text/javascript',body:source+'\n'+fixture});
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



async function run(page){
 await page.locator('#titleContinue').click();
 await page.locator('#titleScreen').waitFor({state:'hidden'});
 await page.evaluate(()=>qaRolfWashFixture());
 const spray=page.locator('#activitySpray');
 await spray.waitFor({state:'visible'});
 await page.waitForFunction(()=>!document.querySelector('#activitySpray').disabled);
 assert(!(await page.locator('#activityAction').isEnabled()));
 const pad=await setupPad(page,'DualSense Wireless Controller (Vendor: 054c Product: 0ce6)');
 await pad.setButton(0,1);
 try{await page.waitForFunction(()=>qaRolfWashStatus().spray>=.55,null,{timeout:9000});}
 finally{await pad.setButton(0,0);}
 await page.waitForTimeout(240);
 const stop=await page.evaluate(()=>qaRolfWashStatus());
 await page.waitForTimeout(420);
 assert.equal((await page.evaluate(()=>qaRolfWashStatus())).spray,stop.spray,'Washing continues after release');
 await pad.setButton(0,1);
 try{await page.waitForFunction(()=>qaRolfWashStatus().spray>=5,null,{timeout:65000});}
 catch(err){console.log('WASH HOLD TRACE',JSON.stringify(await page.evaluate(()=>({stage:qaRolfWashStatus(),text:document.querySelector('#activitySpray').textContent,disabled:document.querySelector('#activitySpray').disabled}))));throw err;}
 finally{await pad.setButton(0,0);}
 assert.equal((await page.evaluate(()=>qaRolfWashStatus())).phase,1,'Holding must not confirm the result');
 await pad.pulse(0);
 await page.waitForFunction(()=>qaRolfWashStatus().phase===2);
 assert(await spray.isHidden());
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('Rolf wash hold release and separate confirmation with simulated controller','/','/fjord-drive/weltbau.html',{viewport:{width:1050,height:600}},run);
}finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
