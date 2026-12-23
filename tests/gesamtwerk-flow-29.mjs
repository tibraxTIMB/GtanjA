import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root = fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, '');
const types = {'.mp3':'audio/mpeg', '.jpg':'image/jpeg','.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript',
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
try {
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 const errors=[];
 page.on('pageerror',err=>{errors.push(err.message);console.error(err)});
 page.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())});
 await page.route('**/*',async r=>{
  const u=r.request().url();
  if(u.startsWith(origin+'/'))return r.continue();
  if(u.startsWith(cdn))return r.fulfill({body:await readFile(resolve(engine,u.slice(cdn.length))),contentType:'text/javascript'});
  return r.abort()
 });
 await page.goto(origin);
 await page.locator('#start').tap();
 console.log('Fullscreen',await page.evaluate(()=>!!document.fullscreenElement));
 assert(await page.evaluate(()=>!!document.fullscreenElement));
 const frame=page.frameLocator('#fjordGame'), q=id=>frame.locator('#'+id);
 const click=async id=>{console.log('Tap',id);await q(id).tap({timeout:45000})};
 await q('titleScreen').waitFor({state:'visible',timeout:90000});
 assert.equal(await q('style').inputValue(),'arc');
 assert.equal(await q('titleFullscreen').textContent(),'Avslutt fullskjerm');
 await click('titleRadio');await click('playNight');
 await q('radioNow').filter({hasText:'God natt, vesle verda'}).waitFor();
 await q('songProgress').evaluate(async bar=>{
  for(let i=0;i<120;i++){if(bar.value>0&&bar.max>120)return;await new Promise(r=>setTimeout(r,150))}
  throw Error(document.querySelector('#radioArtist').textContent)
 });
 console.log('MP3 playback',await q('songProgress').evaluate(b=>[b.value,b.max]));
 await click('listenToggle');await click('phoneClose');
 await click('titleGames');await click('titleBtau');
 assert.equal(await q('style').inputValue(),'rotary');
 assert(await q('centerWheel').isVisible());
 await click('academyReturn');
 await q('titleScreen').waitFor({state:'visible'});
 assert.equal(await q('style').inputValue(),'arc');
 await click('titleContinue');await q('steer').waitFor({state:'visible'});
 assert(await q('steer').evaluate(el=>el.classList.contains('arc')));
 assert.deepEqual(errors,[]);
 console.log('PASS gift entry, fullscreen, goodnight song, BTAU 270 and Fjordbyen Thumb Arc')
}finally{await browser?.close();server.close()}
