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

async function keyboardMenus(page) {
  const press=async (id,key='Space')=>{
    await page.locator(id).focus();
    await page.keyboard.press(key);
  };
  await press('#titleGames');
  assert(await page.locator('#titleAcademy').isVisible(),'Space opens the focused Academy button');
  await press('#titleAcademyBack');
  assert(await page.locator('#titleAcademy').isHidden());
  await press('#titleContinue');
  await page.locator('#titleScreen').waitFor({state:'hidden'});
  await page.waitForFunction(()=>window.lightningDiagnostics().homeState.coupled);
  await press('#mapOpen','Enter');
  await page.locator('#cityMap').waitFor({state:'visible'});
  await press('#mapClose');
  await page.locator('#cityMap').waitFor({state:'hidden'});
  const diagnostics=()=>page.evaluate(()=>window.lightningDiagnostics());
  const before=await diagnostics();
  assert.equal(before.journey.paused,false);
  await page.keyboard.down('ArrowUp');
  try{
    await page.waitForFunction(start=>window.lightningDiagnostics().position.distance>start+.5,before.position.distance,{timeout:24000});
  }finally{await page.keyboard.up('ArrowUp')}
  const after=await diagnostics();
  await page.keyboard.down('Space');
  try{await page.waitForFunction(()=>window.lightningDiagnostics().controls.handbrake===true);}
  finally{await page.keyboard.up('Space')}
  console.log('KEYBOARD DRIVE',JSON.stringify({movement:after.position.distance-before.position.distance,coupled:after.homeState.coupled,spaceHandbrake:true}));
}
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  const options={viewport:{width:1280,height:720}};
  const failures=[];
  for(const [entry,path] of [['/','/fjord-drive/weltbau.html'],['/preview-ow3/weltbau.html?entry=menu','/preview-ow3/weltbau.html']]){
    try{await check('Paused menus and keyboard driving via '+entry,entry,path,options,keyboardMenus);}
    catch(error){failures.push(entry+': '+error.message);console.error('FAIL',failures.at(-1));}
  }
  assert.deepEqual(failures,[]);
}finally{
  if(browser)await browser.close();
  await new Promise(done=>server.close(done));
}
