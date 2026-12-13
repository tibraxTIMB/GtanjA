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

async function check(name, entry, expectedPath, options, run, fixture = '') {
  const page = await browser.newPage(options);
  await page.addInitScript(() => { window.getRawStorageForTest = () => raw; const raw = window.localStorage; });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(cdn + '**', async route => {
    const file = resolve(engine, new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1]);
    if (!file.startsWith(engine + sep)) return route.abort();
    await route.fulfill({body: await readFile(file), contentType: 'text/javascript'});
  });
  if (fixture) await page.route('**/preview-ow3/main-33.mjs*', async route => {
    const original = await readFile(resolve(root, 'preview-ow3/main-33.mjs'), 'utf8');
    await route.fulfill({contentType:'text/javascript',body:original+'\n'+fixture});
  });
  try {
    await page.goto(origin + entry);
    await page.waitForURL(url => url.pathname === expectedPath);
    await page.waitForFunction(() => {
      const loading = document.querySelector('#loading');
      return loading?.hidden || loading?.textContent.includes('Oppstartsfeil');
    }, null, {timeout: 150000});
    assert.equal(await page.locator('#loading').isHidden(), true, await page.locator('#loading').textContent());
    await page.locator('#titleScreen').waitFor({state:'visible',timeout:150000});
    await page.waitForFunction(() => window.lightningDiagnostics?.().titleHero?.active, null, {timeout:150000});
    if (run) await run(page);
    assert.deepEqual(errors, [], 'Unhandled browser errors');
    console.log('PASS ' + name);
  } finally {
    await page.close();
  }
}

try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check('Named NPC dialogue roundtrip', '/preview-ow3/weltbau.html?release=christmas&entry=menu&qa=manual',
    '/preview-ow3/weltbau.html', {viewport:{width:800,height:450}}, async page => {
      await page.locator('#titleContinue').click();
      await page.waitForFunction(() => window.lightningDiagnostics().homeState.coupled);
      const inventory = await page.evaluate(() => window.__stressNpc('inventory'));
      console.log('INVENTORY', JSON.stringify(inventory));
      if(process.env.NPC_FIRST_ENCOUNTER==='1'){
        const approach=await page.evaluate(()=>window.__stressNpc('first-elk-stage'));
        assert(approach,'No safe near-patrol pose for the test vehicle');
        await page.waitForFunction(()=>window.__stressNpc('first-elk-status').met,null,{timeout:12000});
        const encounter=await page.evaluate(()=>window.__stressNpc('first-elk-status'));
        console.log('ELGOPATEN FIRST ENCOUNTER (staged vehicle only)',JSON.stringify({approach,encounter}));
        assert(encounter.visible&&encounter.encounters>=1&&!encounter.friend&&encounter.saved);
        assert(!encounter.invitation,'A first encounter must not grant the companion ride');
      }
      const {covered,failed}=await page.evaluate(entries=>{
        const out={covered:[],failed:[]}, el=id=>document.getElementById(id);
        const check=(ok,label)=>{if(!ok)throw new Error(label)};
        const hit=id=>{
          const e=el(id),r=e.getBoundingClientRect();
          return r.width>0&&r.height>0&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        };
        for(const n of entries){
          try{
            check(window.__stressNpc('place',n.id),'fixture missing');
            check(!el('staffPanel').hidden&&el('staffName').textContent.startsWith(n.name),'no matching proximity prompt');
            const hitTest=hit('staffTalk');
            el('staffTalk').click();
            check(!el('dialoguePanel').hidden&&el('dialogueName').textContent===n.name,'dialogue did not open');
            const before=el('dialogueFeed').querySelector('.dialogueNpc').textContent;
            const reply=el('dialogueChoices').querySelector('button[data-reply-id]');
            check(reply,'reply missing');reply.click();
            check(el('dialogueFeed').querySelector('.dialogueYou'),'player reply missing');
            check(el('dialogueFeed').querySelectorAll('.dialogueNpc').length>=2,'NPC follow-up missing');
            el('dialogueHistory').click();
            check(el('dialogueHistory').getAttribute('aria-expanded')==='true','history missing');
            el('dialogueLeave').click();
            check(el('dialoguePanel').hidden&&!window.lightningDiagnostics().journey.paused,'closing did not resume');
            window.__stressNpc('place',n.id);
            el('staffTalk').click();
            check(!el('dialoguePanel').hidden&&el('dialogueMeta').textContent.includes('Møte 2'),'repeat dialogue missing');
            const repeat=el('dialogueFeed').querySelector('.dialogueNpc').textContent;
            document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
            check(el('dialoguePanel').hidden&&!window.lightningDiagnostics().journey.paused,'Escape did not resume');
            out.covered.push({name:n.name,repeatChanged:before!==repeat,hitTest});
          }catch(e){
            out.failed.push([n.id,String(e.message)]);
            if(!el('dialoguePanel').hidden)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
          }
        }
        return out;
      },process.env.NPC_ONLY==='special'?[]:[...inventory.people.filter(x=>x.interactive),...inventory.rivals]);
      console.log('NPC_WALKUP',JSON.stringify({covered,failed}));
      const special=await page.evaluate(()=>window.__stressNpc('special'));
      console.log('NPC_SPECIAL',JSON.stringify(special));
      let memo={};
      if(covered.length){
        await page.reload({waitUntil:'domcontentloaded',timeout:120000});
        await page.locator('#titleScreen').waitFor({state:'visible',timeout:150000});
        memo=await page.evaluate(()=>window.lightningDiagnostics().dialogueMemory);
      }
      let persisted=0;
      for(const n of [...inventory.people,...inventory.rivals])if(covered.some(v=>v.name===n.name)){
        assert.equal(memo[n.id]?.visits,2);persisted++;
      }
      console.log('NPC_SUMMARY',JSON.stringify({covered,failed,persisted,special,nonInteractive:inventory.people.filter(x=>!x.interactive)}));
      assert.equal(failed.length,0);
      if(process.env.NPC_ONLY==='special'){
        assert(special.cashier.paid,'Expected a cosmetic BIR receipt');
        assert(special.elgopaten.fixture&&special.elgopaten.visible,'Missing Elgopaten ride button');
        assert(special.elgopaten.boarded&&special.elgopaten.disembarked,'Elgopaten did not board and leave');
      }
    }, `
      window.__stressNpc=(mode,id)=>{
        if(mode==='inventory'){app.autoRender=false;return {
          people:hardanger.birStaff.people.map(({id,name,interactive,meetingPlace})=>({id,name,interactive,meetingPlace})),
          rivals:hardanger.traffic.rivals.map(({id,name})=>({id,name,interactive:true}))
        }};
        if(mode==='first-elk-status'){
          const e=hardanger.elk;
          return {met:!!garage.elkMet,visible:e.visible,friend:e.friend,encounters:e.encounters,
            invitation:elkInviteAllowed(),saved:!!JSON.parse(localStorage.getItem('gtanja.living.garage')||'{}').elkMet};
        }
        if(mode==='first-elk-stage'){
          const e=hardanger.elk;
          if(garage.elkMet||e.friend||e.riding)return null;
          const safe=(x,z,r)=>!hardanger.shoreWet(x,z)&&!hardanger.bir.isPublic(x,z)&&
            !(hardanger.nearObstacles(x,z)??[]).some(o=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz))<r);
          for(const r of [25,22,28,20])for(let i=0;i<24;i++){
            const a=i*Math.PI/12,x=e.x+r*Math.sin(a),z=e.z+r*Math.cos(a),yaw=a+Math.PI;
            if(!safe(x,z,2.6)||!safe(x-4.8*Math.sin(yaw),z-4.8*Math.cos(yaw),2))continue;
            // Leave the animal's position, visibility, patrol, clock and friendship untouched.
            p.reset(x,z,yaw);clear();navCache=null;
            return {x,z,animalX:e.x,animalZ:e.z,distance:r};
          }
          return null;
        }
        if(mode==='special'){
          const hit=id=>{
            const b=$(id),r=b.getBoundingClientRect();
            return r.width>0&&r.height>0&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
          };
          const start={x:p.x,z:p.z,yaw:p.yaw};
          birWorld=false;birGate=newGateState();birFee=null;birExitReport=null;
          const gate=(z,tz)=>window.qaBirGatePose(-379,z,-379,tz);
          const approach=[gate(-26,-21),gate(-34,-29)];
          birUpdate(0);
          const fee=$('birFeePanel'), before=birFee?.line;
          const feeMsg=() => ({fee:!!birFee,hidden:fee.hidden,outerHidden:$('birGame').hidden});
          const beforeFee=feeMsg();
          $('birFeeChoices').querySelector('[data-fee-action=chat]')?.click();
          const chat=!!before&&!!birFee?.line&&before!==birFee.line;
          $('birFeeChoices').querySelector('[data-fee-action=pay]')?.click();
          const cashier={approach,beforeFee,chat,paid:!!birFee?.receipt,cosmetic:birFee?.cosmetic??null};
          birWorld=false;birGate=newGateState();birFee=null;birExitReport=null;
          p.reset(start.x,start.z,start.yaw);clear();updateBirWorld();birUpdate(0);
          const fixture=window.qaElkRideFixture();
          const visible=!$('elkRidePanel').hidden&&hit('elkRideAction');
          $('elkRideAction').click();
          const boarded=!!hardanger.elk.riding;
          $('elkRideAction').click();
          const disembarked=boarded&&!hardanger.elk.riding;
          app.autoRender=true;
          return {cashier,elgopaten:{fixture,visible,boarded,disembarked}};
        }
        const rival=hardanger.traffic.rivals.find(v=>v.id===id);
        const n=rival??hardanger.birStaff.people.find(v=>v.id===id&&v.interactive);
        if(!n)return false;
        if(rival){rival.parkedAt??='Teststopp';rival.wait=Math.max(rival.wait??0,20)}
        const offsets=[[.8,0],[-.8,0],[0,.8],[0,-.8],[0,0]];
        const [dx,dz]=offsets.find(([x,z])=>{
          if(rival)return true;
          const at={x:n.x+x,z:n.z+z};
          return !hardanger.traffic.rivals.some(r=>r.parkedAt&&r.wait>0&&Math.hypot(r.x-at.x,r.z-at.z)<12)
            && hardanger.birStaff.nearest(at)?.id===id;
        })??[0,0];
        p.reset(n.x+dx,n.z+dz,0);clear();navCache=null;staffUpdate();
        return true;
      };
    `);
} finally {
  await browser?.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
