// Browser stress: only initial poses are supplied; collisions and controls run through game physics.
// PASS here means finite, coupled runtime state; inspect each JSON result for successful escape.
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

try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check('Recovery stress', '/christmas-preview.html', '/preview-ow3/weltbau.html', {viewport:{width:700,height:394}}, async page => {
    await page.locator('#titleContinue').click();
    await page.waitForFunction(() => window.lightningDiagnostics().homeState.coupled);
    const results=[];
    console.log('OBSTACLES',JSON.stringify(await page.evaluate(()=>window.__stressKinds())));
    for (const kind of (process.env.RECOVERY_CASES??'tree,rail,water,bound,steep,home,bir,fold,mission').split(',')) {
      const place=await page.evaluate(kind=>window.__stressPlace(kind),kind);
      if(!place){assert(kind!=='rail','No real rail collider on the current map');results.push({kind,status:'no fixture'});continue}
      if(kind==='mission'||kind==='phone'||kind==='reverse-hud') assert.equal(await page.evaluate(()=>window.__stressMission()),'tour');
      if(kind==='reverse-hud'){
        const details=page.locator('#activityDetail');
        await page.locator('#pfDetails').click();
        await details.waitFor({state:'visible'});
        await page.keyboard.down('ArrowDown');
        try{
          await page.waitForFunction(()=>window.__stressStatus().speed<-.25&&document.body.classList.contains('rearSightline'),null,{timeout:15000});
          await details.waitFor({state:'hidden'});
          assert(await page.locator('#activityNext').isVisible(),'Immediate instruction must stay visible');
          assert(await page.locator('#brake').isVisible(),'Reverse control must stay visible');
        }finally{await page.keyboard.up('ArrowDown')}
        await page.keyboard.down('Space');
        try{await page.waitForFunction(()=>Math.abs(window.__stressStatus().speed)<.055&&!document.body.classList.contains('rearSightline'),null,{timeout:15000});}
        finally{await page.keyboard.up('Space')}
        await details.waitFor({state:'visible'});
        const end=await page.evaluate(()=>window.__stressStatus());
        assert.equal(end.activity,'tour');
        assert(end.coupled);
        console.log('PASS reverse HUD compacts in motion and restores details at stop (staged start, actual keys)');
        continue;
      }
      if(kind==='phone'){
        const before=await page.evaluate(()=>window.__stressStatus());
        await page.locator('#phoneOpen').click();
        await page.getByRole('button',{name:'Finn fram · hjelp og berging',exact:true}).click();
        await page.getByRole('button',{name:'Berg vogntoget',exact:true}).click();
        const after=await page.evaluate(()=>window.__stressStatus());
        assert.equal(after.activity,'tour');
        const displacement=Math.hypot(after.x-before.x,after.z-before.z);
        assert(displacement>=3&&displacement<=85, 'expected nearby road rescue');
        assert(after.coupled&&after.valid&&after.hitchGap<.2);
        results.push({kind,place,before,after,displacement});
        console.log(JSON.stringify(results.at(-1)));
        continue;
      }
      await page.keyboard.down('ArrowUp');
      let released=false, inputBudgetExpired=false;
      try {
        await page.waitForFunction(() => {
          const s=window.__stressStatus();
          return {tree:s.distance>13,rail:s.peakImpact>.015||s.distance>13,water:s.shoreHits>90||s.distance>12,steep:s.distance>10,home:s.distance>10,bir:s.distance>10,fold:s.distance>10}[s.kind]||s.stuck>=.85;
        },null,{timeout:Number(process.env.RECOVERY_TIMEOUT??40000)});
      } catch(e) {if(e.name!=='TimeoutError')throw e;inputBudgetExpired=true}
      finally {await page.keyboard.up('ArrowUp')}
      const after=await page.evaluate(()=>window.__stressStatus());
      if(kind!=='rail'&&await page.locator('#mf2Release').isVisible()){
        await page.locator('#mf2Release').click();
        await page.waitForFunction(() => window.__stressStatus().stuck<.8,null,{timeout:2500}).catch(()=>{});
        released=true;
      }
      let final=await page.evaluate(()=>window.__stressStatus());
      const releaseDelta=Math.max(Math.hypot(final.x-after.x,final.z-after.z),Math.hypot(final.tx-after.tx,final.tz-after.tz));
      const releaseSucceeded=released&&releaseDelta>=.95&&final.stuck<.8;
      let reversed=false;
      if((kind==='home'&&after.stuck>=.8||kind==='rail')&&!released){
        // The first touch brakes; AutoGear's release interlock intentionally requires a second press.
        await page.keyboard.down('ArrowDown');
        try {await page.waitForFunction(()=>Math.abs(window.__stressStatus().speed)<.025,null,{timeout:12000})}
        catch(e) {if(e.name!=='TimeoutError')throw e}
        finally {await page.keyboard.up('ArrowDown')}
        await page.waitForFunction(()=>window.lightningDiagnostics().directionState==='idle',null,{timeout:4000}).catch(()=>{});
        const reverseStart=await page.evaluate(()=>window.__stressStatus().distance);
        await page.keyboard.down('ArrowDown');
        try {await page.waitForFunction(d=>window.__stressStatus().distance-d>2&&window.__stressStatus().speed<0,reverseStart,{timeout:15000});reversed=true}
        catch(e) { if(e.name!=='TimeoutError')throw e }
        finally{await page.keyboard.up('ArrowDown')}
        final=await page.evaluate(()=>window.__stressStatus());
      }
      results.push({kind,place,after,final,releaseClicked:released,releaseSucceeded,releaseDelta,reversed,inputBudgetExpired});
      console.log(JSON.stringify(results.at(-1)));
      assert(final.coupled);
      assert(final.valid);
      assert(final.hitchGap<.20, kind+' disconnected visible rig');
      if(kind==='mission') assert.equal(final.activity,'tour');
      if(kind==='home'&&process.env.EXPECT_HOME_LOCAL_RELEASE==='1'){
        assert(after.stuck>=.8&&releaseSucceeded&&releaseDelta<12&&final.inHome,JSON.stringify({after,final,releaseDelta,releaseSucceeded}));
        console.log('SAFEHOUSE LOCAL RELEASE PASSED',JSON.stringify({releaseDelta,coupled:final.coupled,stuck:final.stuck}));
      }
      if(kind==='rail'){
        assert(!inputBudgetExpired&&after.shoreHits===0&&after.peakImpact>.015&&after.railDistance<2.65&&after.distance>=1,JSON.stringify({place,after}));
        assert(reversed&&final.railDistance>after.railDistance+1.5,JSON.stringify({place,after,final}));
        console.log('BRIDGE RAIL RECOVERY PASSED',JSON.stringify({obstacle:place.obs,peakImpact:after.peakImpact,before:after.railDistance,after:final.railDistance}));
      }
    }
    console.log('RECOVERY JSON',JSON.stringify(results));
  },`
    const h=hardanger;
    let stressKind=null,hit0=0,peakImpact=0,railObstacle=null;
    app.on('update',()=>{if(stressKind==='rail')peakImpact=Math.max(peakImpact,p.impact||0)});
    const clean=(x,z,r)=>!h.shoreWet(x,z)&&!(h.nearObstacles(x,z)??[]).some(o=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz))<r);
    // A dry centreline is not enough: the actual shore guard samples the corners of both bodies.
    const railCorridor=(x,z,a,obstacle)=>{
      const dx=Math.sin(a),dz=Math.cos(a),pose=s=>({x:x+s*dx,z:z+s*dz,yaw:a,tx:x+(s-4.8)*dx,tz:z+(s-4.8)*dz,tyaw:a});
      const closest=s=>{
        const px=x+(s+1.2)*dx,pz=z+(s+1.2)*dz;
        return Math.hypot(Math.max(0,Math.abs(px-obstacle.x)-obstacle.hx),Math.max(0,Math.abs(pz-obstacle.z)-obstacle.hz));
      };
      // The physics body radii are .88–1.02 m. Test the full corridor through .88, not just the initial pose.
      let contact=0;
      for(;contact<=4&&closest(contact)>.86;contact+=.08){}
      if(contact>4||contact<1)return null;
      for(let s=Math.min(0,contact-2.8);s<=contact+.13;s+=.06){
        if(shoreCount(h.shoreWet,pose(s),true)>0)return null;
      }
      return {contact,grade:(h.height(x+contact*dx,z+contact*dz)-h.height(x,z))/contact};
    };
    window.__stressPlace=kind=>{
      clear(); paused=false; requested=1; acc=0; stuckTime=0; stressKind=kind; hit0=shoreGuardHits;
      const b=h.bounds??{minX:-980,maxX:980,minZ:-350,maxZ:980};
      let q=null;
      if(kind==='tree'||kind==='rail'){
        for(const o of h.obstacles.filter(o=>o.kind===kind||kind==='rail'&&o.structure==='bridge-parapet')){
          if(Math.abs(o.x)>850||o.z<-310||o.z>900)continue;
          for(const a of kind==='rail'?Array.from({length:24},(_,i)=>i*Math.PI/12):[0,Math.PI/2,Math.PI,3*Math.PI/2]){
            const extent=Math.abs(Math.sin(a))*o.hx+Math.abs(Math.cos(a))*o.hz;
            const x=o.x-Math.sin(a)*(extent+4), z=o.z-Math.cos(a)*(extent+4);
            if(onHome(x,z)||h.bir.isPublic(x,z)||!clean(x,z,2.5)||!clean(x-4.8*Math.sin(a),z-4.8*Math.cos(a),1.7))continue;
            const corridor=kind==='rail'?railCorridor(x,z,a,o):null;
            if(kind==='rail'&&(!corridor||Math.abs(corridor.grade)>.25))continue;
            q={x,z,a,obs:{x:o.x,z:o.z,structure:o.structure??o.kind},...(corridor?{corridor}:{})};if(kind==='rail')railObstacle=o;break;
          }
          if(q)break;
        }
      } else if(kind==='water'){
        outer:for(let x=-640;x<=800;x+=8)for(let z=-265;z<=850;z+=8){
          for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
            const dx=Math.sin(a),dz=Math.cos(a);
            if(!onHome(x,z)&&!h.bir.isPublic(x,z)&&clean(x,z,2.5)&&clean(x-4.8*dx,z-4.8*dz,1.8)&&h.shoreWet(x+5*dx,z+5*dz)){q={x,z,a};break outer}
          }
        }
      } else if(kind==='bound'||kind==='mission'){
        for(let z=-320;z<=900;z+=10)if(clean(b.maxX-5,z,2)&&clean(b.maxX-10,z,2)){q={x:b.maxX-5,z,a:Math.PI/2};break}
      } else if(kind==='steep'){
        outer:for(let x=-630;x<=700;x+=10)for(let z=-260;z<=820;z+=10)for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
          const dx=Math.sin(a),dz=Math.cos(a),grade=(h.height(x+5*dx,z+5*dz)-h.height(x,z))/5;
          if(grade>.5&&grade<1.5&&!onHome(x,z)&&!h.bir.isPublic(x,z)&&clean(x,z,2)&&clean(x-5*dx,z-5*dz,1.5)&&clean(x+5*dx,z+5*dz,1.5)){q={x,z,a,grade};break outer}
        }
      } else if(kind==='home'){
        for(const o of h.obstacles.filter(o=>onHome(o.x,o.z))){
          if(o.kind==='tree'||o.kind==='verge')continue;
          for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
            const extent=Math.abs(Math.sin(a))*o.hx+Math.abs(Math.cos(a))*o.hz;
            const x=o.x-Math.sin(a)*(extent+4), z=o.z-Math.cos(a)*(extent+4);
            if(!onHome(x,z)||!onHome(x-4.8*Math.sin(a),z-4.8*Math.cos(a))||!clean(x,z,2.5)||!clean(x-4.8*Math.sin(a),z-4.8*Math.cos(a),1.7))continue;
            q={x,z,a,obs:{x:o.x,z:o.z}};break;
          }
          if(q)break;
        }
      } else if(kind==='bir'){
        const g=h.bir.stations[0];
        for(const o of h.obstacles.filter(o=>h.bir.isPublic(o.x,o.z)&&Math.hypot(o.x-g.x,o.z-g.z)<75)){
          if(o.kind==='tree'||o.kind==='verge')continue;
          for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
            const extent=Math.abs(Math.sin(a))*o.hx+Math.abs(Math.cos(a))*o.hz;
            const x=o.x-Math.sin(a)*(extent+4), z=o.z-Math.cos(a)*(extent+4);
            if(!h.bir.isPublic(x,z)||!h.bir.isPublic(x-4.8*Math.sin(a),z-4.8*Math.cos(a))||!clean(x,z,2.5)||!clean(x-4.8*Math.sin(a),z-4.8*Math.cos(a),1.7))continue;
            q={x,z,a,obs:{x:o.x,z:o.z}};break;
          }
          if(q)break;
        }
      } else if(kind==='fold'||kind==='phone'||kind==='reverse-hud'){
        q={x:-155,z:kind==='fold'?-180:-197,a:Math.PI/2};
      }
      if(!q)return null;
      p.reset(q.x,q.z,q.a); lastDryPose=null; navCache=null;
      if(kind==='bir'){birGate.phase='inside';birWorld=true;document.body.classList.add('birWorld')}
      else {birGate=newGateState();birWorld=false;document.body.classList.remove('birWorld')}
      if(kind==='fold'){p.tx=p.x;p.tz=p.z+4.5;p.tyaw=Math.PI;p.articulation=Math.PI/2}
      return q;
    };
    window.__stressKinds=()=>h.obstacles.reduce((r,o)=>(r[o.kind]=(r[o.kind]??0)+1,r),{});
    window.__stressMission=()=>{cityJob=createJob(jobs.find(j=>j.id==='tour'),targets,hardanger.traffic);return cityJob?.def.id??null};
    window.__stressStatus=()=>({kind:stressKind,x:p.x,z:p.z,tx:p.tx,tz:p.tz,inHome:rigInRecoveryArea(p,onHome),speed:p.speed,distance:p.distance,stuck:stuckTime,boundary:p.boundaryBlocked,shoreHits:shoreGuardHits-hit0,impact:p.impact,peakImpact,railDistance:railObstacle?Math.hypot(p.x-railObstacle.x,p.z-railObstacle.z):null,soft:p.softContact,articulation:p.articulation,hitchGap:Math.hypot(p.x-2.2*Math.sin(p.yaw)-p.tx-2.6*Math.sin(p.tyaw),p.z-2.2*Math.cos(p.yaw)-p.tz-2.6*Math.cos(p.tyaw)),valid:Number.isFinite(p.x+p.z+p.tx+p.tz+p.yaw),coupled:homeState.coupled,activity:cityJob?.def.id??null});
  `);
} finally {
  await browser?.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
