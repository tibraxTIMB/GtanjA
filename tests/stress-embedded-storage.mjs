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

try{
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu','--no-sandbox']});
  const page=await browser.newPage();
  // Run the exact bootstrap wrappers in real Chrome frames. Block heavyweight
  // game modules here; stress-campaign tests the actual app/Load Master handlers.
  await page.route('**/*.mjs*',route=>route.abort());
  await page.goto(origin+'/preview-ow3/weltbau.html?entry=menu&release=christmas');
  const mainCode=await readFile(resolve(root,'preview-ow3/main-33.mjs'),'utf8');
  assert.match(mainCode,/load\.html\?v=christmas03&embedded=1'\+embeddedRelease/);
  assert.match(mainCode,/hitch\.html\?v=christmas03&embedded=1'\+embeddedRelease/);
  const frames = [['christmas','load'],['christmas','hitch'],['preview','load']];
  for(const [scope,name] of frames) {
    await page.evaluate(([scope,name])=>{
      const f=document.createElement('iframe');f.id=scope+name;f.src=name+'.html'+(scope==='christmas'?'?release=christmas':'');document.body.append(f);
    },[scope,name]);
    await page.frameLocator('#'+scope+name).locator('body').waitFor({state:'attached'});
  }
  const load=page.frames().find(f=>f.url().includes('load.html?release=christmas'));
  const hitch=page.frames().find(f=>f.url().includes('hitch.html?release=christmas'));
  const preview=page.frames().find(f=>f.url().endsWith('/load.html'));
  const key='gtanja.load.draft.v1.runstress.1';
  await preview.evaluate(k=>localStorage.setItem(k,'preview'),key);
  await load.evaluate(k=>localStorage.setItem(k,'christmas'),key);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'christmas');
  assert.equal(await hitch.evaluate(k=>localStorage.getItem(k),key),'christmas');
  await Promise.all([
    page.waitForEvent('framenavigated',{predicate:f=>f===load}),
    load.evaluate(()=>{setTimeout(()=>location.reload(),20)})
  ]);
  await load.waitForLoadState('domcontentloaded');
  assert.equal(await load.evaluate(k=>localStorage.getItem(k),key),'christmas');
  await page.evaluate(k=>localStorage.removeItem(k),key);
  assert.equal(await load.evaluate(k=>localStorage.getItem(k),key),null);
  assert.equal(await preview.evaluate(k=>localStorage.getItem(k),key),'preview');
  console.log('PASS actual browser storage wrappers: shared Christmas scope, iframe reload, cleanup; preview untouched');
}finally{
  await browser?.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}
