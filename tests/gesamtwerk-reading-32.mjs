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
 // Inject positions and input only into the local browser harness. The game renders all text and controls.
 const fixture=`
 app.autoRender=false;app.renderNextFrame=true;
 let qSpeed=0;
 
 window.stageHUD=(kind)=>{
  closeTitle();paused=false;homeState={coupled:true,wire:true,plug:true,jack:true};
  npcJob=null;cityJob=null;mapGoal=null;navCache=null;
  const def=campaign.find(m=>m.id==='story:bjarte'),j=createJob(def,targets,hardanger.traffic);
  const target=current(j).target;
  p.reset(target.x+(kind==='ready'?0:68),target.z,0);
  if(kind==='npc')npcJob={id:'bjarte',title:'Bjarte sitt ærend',target:targets.find(t=>t.label==='Vaffelstova')||target,time:0,hits:0,cool:0};
  else if(kind==='waypoint')mapGoal=target;else if(!['free','offer'].includes(kind))cityJob=j;
  qSpeed=kind==='moving'||kind==='npc'?-2:0;
  hardanger.birStaff.nearest=()=>['ready','waypoint'].includes(kind)?{id:'bjarte',name:'Betrevitar-Bjarte',role:'Sjølvutnemnd ekspert',x:p.x,z:p.z,warning:5}:null;
  p.speed=qSpeed;p.gear=kind==='offer'?1:-1;drawMap();requestHUDMeasure();
 };
 window.say=notice;
 window.remaining=()=>messages.queue.current?.left;
 window.emptyQueue=()=>{while(messages.queue.current)messages.queue.advance(Infinity)};
 window.testElk=()=>messages.queue.push('Hald avstand. Eg har tolv taggar og kort lunte.','critical',{danger:true});
 app.on('update',()=>{p.speed=qSpeed});
 `;
 await page.route('**/*',async r=>{
  const u=r.request().url();
  if(u.includes('main-33.mjs'))return r.fulfill({body:(await readFile(resolve(root,'gesamtwerk/main-33.mjs'),'utf8'))+'\n'+fixture,contentType:'text/javascript'});
  if(u.startsWith(origin+'/'))return r.continue();
  if(u.startsWith(cdn))return r.fulfill({body:await readFile(resolve(engine,u.slice(cdn.length))),contentType:'text/javascript'});
  return r.abort()
 });
 await page.goto(origin+'/gesamtwerk/weltbau.html?entry=menu&release=gesamtwerk');
 await page.waitForFunction(()=>window.stageHUD&&document.getElementById('loading').hidden,null,{timeout:60000});
 const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))));
 const audit=()=>page.evaluate(()=>{
 const visible=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).opacity!=='0';
 const names=['nav','mapWrap','navMini','parkingNow','hud','staffPanel','reverseHUD','activityHud','npcJobPanel','notice','elkVoice','facilityPanel','left','right','localOffer','acceptedStart','hand','pedalInfo','steerInfo','cruise','mf2Release'];
 const overlaps=[],boxes={},clipped=[];
 for(const id of names){
  const e=document.getElementById(id)||document.querySelector(id);if(!visible(e))continue;
  const b=e.getBoundingClientRect();
  if(!b.height)continue;
  boxes[id]=[b.left,b.top,b.right,b.bottom].map(Math.round);
  for(const [o,[l,t,r,d]] of Object.entries(boxes))if(id!==o&&Math.min(r,b.right)-Math.max(l,b.left)>2&&Math.min(d,b.bottom)-Math.max(t,b.top)>2)overlaps.push(o+'+'+id);
  if(['activityHud','npcJobPanel','notice','staffPanel','navMini','reverseHUD'].includes(id)&&(b.top<0||b.left<0||b.bottom>innerHeight+1||b.right>innerWidth+1||e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1))clipped.push([id,e.scrollHeight-e.clientHeight,e.scrollWidth-e.clientWidth]);
 }
 return {boxes,overlaps,clipped,notice:document.getElementById('notice').textContent}
 });
 const failures=[];
 for(const [width,height] of [[320,568],[568,320],[390,844],[740,360],[667,320],[896,414],[375,667],[844,390]]){
  await page.setViewportSize({width,height});
  for(const kind of ['ready','moving','npc','free','offer','waypoint']){
   await page.evaluate(k=>window.stageHUD(k),kind);await settle();
   await page.evaluate(()=>{window.emptyQueue();window.say('Tanja: Du har last på hengaren. Ta det roleg gjennom svingen og pass på dei lange plankane.','maneuver')});await settle();
   const info=await audit();
   if(info.overlaps.length||info.clipped.length||!info.boxes.notice||!info.notice.includes('plankane.')||
      (kind==='ready'&&(!info.boxes.staffPanel||!info.boxes.activityHud))||
      (kind==='moving'&&(!info.boxes.activityHud||!info.boxes.navMini))||
      (kind==='npc'&&!info.boxes.npcJobPanel))failures.push({width,kind,info});
   console.log(width,kind,JSON.stringify(info.overlaps),JSON.stringify(info.clipped),info.boxes.notice?'notice':'missing',process.env.VERBOSE?JSON.stringify(info.boxes):'');
   if(process.env.SHOTS&&(width===320||width===568))await page.screenshot({path:process.env.SHOTS+'/'+kind+width+'.png'});
  }
 }
 console.log('Layout issues',failures.length);
 await page.evaluate(()=>{window.stageHUD('ready');window.emptyQueue();window.say('Viktig beskjed til sjåføren.','mission');window.say('Etterpå kjem neste melding.','mission')});
 await settle();
 const q=id=>page.locator('#'+id);
 await q('staffTalk').tap();
 await q('dialoguePanel').waitFor({state:'visible'});
 await settle();
 assert(await q('roadText').isHidden());
 const remaining=await page.evaluate(()=>window.remaining());
 await page.waitForTimeout(500);
 assert.equal(await page.evaluate(()=>window.remaining()),remaining);
 await q('dialogueHistory').tap();
 await q('dialogueLeave').tap();await settle();
 assert(await q('dialoguePanel').isHidden());
 assert.equal(await q('notice').innerText(),'Viktig beskjed til sjåføren.');
 await page.evaluate(()=>window.testElk());await settle();
 assert(await q('elkVoice').isVisible()&&await q('notice').isHidden(),await q('roadText').evaluate(el=>el.outerHTML));
 await q('phoneOpen').tap();
 await page.locator('[data-phone=inbox]').tap();
 await page.locator('#roadLog summary').tap();
 assert.match(await q('roadLog').innerText(),/Etterpå kjem neste melding/);
 assert.match(await q('roadLog').innerText(),/Elgopaten: Hald avstand/);
 assert(await q('roadText').isHidden());
 await q('phoneClose').tap();
 await page.waitForFunction(()=>document.querySelector('#notice').innerText.includes('Etterpå kjem neste')&&document.querySelector('#notice').getClientRects().length>0,null,{timeout:25000});
 console.log('PASS conversation, visibility timer, priority, phone log and resumed messages.');
 assert.deepEqual(failures,[]);
 assert.deepEqual(errors,[]);
}finally{await browser?.close();server.close()}
