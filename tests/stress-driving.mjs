import {testPhoneMapPad} from './phone-map-pad-browser.mjs';
import {blindsideFixture} from './academy-blindside-fixture.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {testLoadPad,playBeritWorkshop,playGardenWorkshop} from './load-pad-browser.mjs';

const journeyPadID='Xbox Wireless Controller (Vendor: 045e Product: 0b13)';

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
  const checkpoint=process.env.GTANJA_ROLF_FROM_CHECKPOINT==='1'?19:process.env.GTANJA_ELK_FROM_CHECKPOINT==='1'?18:process.env.GTANJA_MAYOR_FROM_CHECKPOINT==='1'?17:process.env.GTANJA_KNUT_FROM_CHECKPOINT==='1'?16:process.env.GTANJA_TRINE_FROM_CHECKPOINT==='1'?15:process.env.GTANJA_TOMMY_FROM_CHECKPOINT==='1'?14:process.env.GTANJA_GUNNAR_FROM_CHECKPOINT==='1'?13:process.env.GTANJA_PROFESSOR_FROM_CHECKPOINT==='1'?12:process.env.GTANJA_CAMILLA_FROM_CHECKPOINT==='1'?11:process.env.GTANJA_TOR_FROM_CHECKPOINT==='1'?10:process.env.GTANJA_SVEIN_FROM_CHECKPOINT==='1'?9:process.env.GTANJA_FRODE_FROM_CHECKPOINT==='1'?8:process.env.GTANJA_SISSEL_FROM_CHECKPOINT==='1'?7:process.env.GTANJA_BJARTE_FROM_CHECKPOINT==='1'?6:process.env.GTANJA_NILS_FROM_CHECKPOINT==='1'?5
    :process.env.GTANJA_PETRA_FROM_CHECKPOINT==='1'?4:process.env.GTANJA_PER_FROM_CHECKPOINT==='1'?2:0;
  if(checkpoint)await page.addInitScript(count=>{
    const url=new URL(location.href);
    if(window!==window.top||url.pathname!=='/preview-ow3/weltbau.html'||url.searchParams.get('release')!=='christmas')return;
    const ids=['story:berit','story:kvist','story:per','story:vigdis','story:post','story:fool','story:bjarte','story:sladre','story:frode','story:svein','story:tor','story:camilla','story:professor','story:gunnar','story:tommy','story:trine','story:knut','story:mayor','story:elk'].slice(0,count);
    localStorage.setItem('gtanja.release.christmas:gtanja.cityjobs.v1',JSON.stringify({
      completed:Object.fromEntries(ids.map(id=>[id,1])),
      stars:Object.fromEntries(ids.map(id=>[id,2]))
    }));
  },checkpoint);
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

async function playPerConversation(page,parked,legTimeout,clickCampaignAction,progressSeeded=false){
    await page.locator('#featuredStart').click();
    await page.locator('#cityMap').waitFor({state:'visible',timeout:15000});
    await page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='Bensinstasjonen',null,{timeout:15000});
    await page.locator('#navGo').click();
    await page.locator('#cityMap').waitFor({state:'hidden'});
    const visit=await page.evaluate(()=>window.__roadRun('begin'));
    assert(visit?.label==='Bensinstasjonen'&&visit.total>50&&Math.hypot(visit.x-parked.x,visit.z-parked.z)<.18,JSON.stringify(visit));
    try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:legTimeout});}
    finally{console.log('COLD CAMPAIGN PER APPROACH',JSON.stringify(await page.evaluate(()=>window.__roadRun('status'))))}
    const reached=await page.evaluate(()=>window.__roadRun('status'));
    assert(reached.distance>50&&reached.arrival<=7.2&&reached.jump<5&&reached.coupled&&Math.abs(reached.speed)<.12);
    await page.locator('#activityOpen').click();
    await page.locator('#featuredStart').click();
    await page.locator('#storyPanel').waitFor({state:'visible',timeout:15000});
    await page.waitForFunction(()=>window.lightningDiagnostics().cityActivity==='story:per',null,{timeout:15000});
    assert.match(await page.locator('#storyTitle').textContent(),/Grillrista som forsvann/i);
    assert.match(await page.locator('#storyPrompt').textContent(),/^Per:.*grillrista/);
    console.log('COLD CAMPAIGN PER CHAPTER OPENED',JSON.stringify({distance:reached.distance,arrival:reached.arrival,noPoseWrites:true}));
    await page.getByRole('button',{name:'Start oppdraget',exact:true}).click();
    await page.locator('#storyPanel').waitFor({state:'hidden'});
    await clickCampaignAction('Pratesjuke Per’s Smalltalk Escape');
    const chat=page.locator('#storyPanel');
    await chat.waitFor({state:'visible',timeout:12000});
    assert.match(await page.locator('#storyTitle').textContent(),/Smalltalk Escape/);
    const prompt=page.locator('#storyPrompt');
    const first=await prompt.textContent();
    assert.match(first,/^1\/3.*grillrista/i);
    await chat.getByRole('button',{name:'Korleis var ferien i 1997?',exact:true}).click();
    assert.equal(await prompt.textContent(),first,'Off-topic answer must leave a path back to the first question');
    for(const answer of ['Kvar såg du ho sist?','Styr praten tilbake til ombruk','Eg må stikka, BIR stenger om 10 minutt']){
      await chat.getByRole('button',{name:answer,exact:true}).click();
    }
    assert.match(await prompt.textContent(),/Oppgåva godkjend/);
    assert.match(await page.locator('#storyFeedback').textContent(),/Feilforsøk:\s*1/);
    await chat.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
    await chat.waitFor({state:'hidden'});
    await page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='Ombruksbutikken',null,{timeout:12000});
    const nextPer=await page.evaluate(()=>window.lightningDiagnostics());
    assert(nextPer.cityActivity==='story:per'&&nextPer.homeState.coupled&&Math.hypot(nextPer.position.x-reached.x,nextPer.position.z-reached.z)<.18);
    console.log('COLD CAMPAIGN PER CHAT PASSED',JSON.stringify({dialogue:'Smalltalk Escape',wrongTurns:1,next:'Ombruksbutikken',distance:reached.distance,noPoseWrites:true,progressSeeded}));
}

async function driveChapterLeg(page,chapter,label,legTimeout,minDistance=20,allowRelease=true,mode='begin'){
      const before=await page.evaluate(()=>window.lightningDiagnostics().position);
      const route=await page.evaluate(m=>window.__roadRun(m),mode);
      assert(route?.label===label&&route.total>minDistance&&Math.hypot(route.x-before.x,route.z-before.z)<.18,JSON.stringify(route));
      try{await page.waitForFunction(()=>{const state=window.__roadRun('status');return state?.done||state?.releaseRequested;},null,{timeout:legTimeout});}
      finally{console.log('COLD CAMPAIGN LEG',chapter,label,JSON.stringify(await page.evaluate(()=>window.__roadRun('status'))))}
      const stop=await page.evaluate(()=>window.__roadRun('status'));
      if(stop.releaseRequested){
        assert(allowRelease&&(chapter==='Camilla'&&['PimpMyTrailer','Møbelbutikken','Campingplassen'].includes(label)||chapter==='Knut'||chapter==='Elgopaten'&&['Gardane','Bensinstasjonen'].includes(label)),'A second release, or a release outside the target leg, needs investigation');
        const snapshot=()=>page.evaluate(()=>({d:window.lightningDiagnostics(),cargo:window.__roadRun('chapterCargo')}));
        const prior=await snapshot();
        const release=page.locator('#mf2Release');
        assert.match(await release.textContent(),/Manøvrer laus/i);
        await release.click({timeout:8000});
        const after=await snapshot();
        const moved=Math.hypot(after.d.position.x-prior.d.position.x,after.d.position.z-prior.d.position.z);
        const trailerMoved=Math.hypot(after.d.position.tx-prior.d.position.tx,after.d.position.tz-prior.d.position.tz);
        console.log(chapter.toUpperCase()+' LOCAL RELEASE',JSON.stringify({label,before:prior.d.position,after:after.d.position,moved,trailerMoved,cargo:after.cargo,goal:after.d.navigation.goal,coupled:after.d.homeState.coupled}));
        // A valid game recovery can pivot the rig with no translation of the car.
        assert(Math.max(moved,trailerMoved)>.25&&Math.max(moved,trailerMoved)<=30,'The ordinary release must move or pivot the rig locally');
        assert(Math.abs(after.d.position.distance-prior.d.position.distance)<.2,'A game release must not count as driven distance');
        assert(after.d.homeState.coupled&&Math.abs(after.d.position.speed)<.12&&after.d.navigation.goal===label&&after.d.load.step===prior.d.load.step);
        assert.deepEqual(after.cargo,prior.cargo);
        const expectedCargo=chapter==='Knut'?'boxes':chapter==='Camilla'?(label==='Campingplassen'?(prior.d.load.step===3?'boxes':null):'wood'):null;
        assert.deepEqual(after.cargo,{kind:expectedCargo,visible:Boolean(expectedCargo)});
        const resumed=await driveChapterLeg(page,chapter,label,legTimeout,10,false);
        console.log(chapter.toUpperCase()+' DROVE AFTER LOCAL RELEASE',JSON.stringify({label,beforeRelease:stop.distance,afterRelease:resumed.distance,releaseDisplacement:moved,trailerDisplacement:trailerMoved}));
        return {...resumed,distance:stop.distance+resumed.distance,usedLocalRelease:true};
      }
      assert(!stop.recoveryFailed&&stop.distance>minDistance&&stop.arrival<=7.2&&stop.jump<5&&stop.coupled&&Math.abs(stop.speed)<.12,JSON.stringify(stop));
      return stop;
}

async function finishPerChapter(page,clickAction,legTimeout,nextVigdis=false){
    const shop=await driveChapterLeg(page,'Per','Ombruksbutikken',legTimeout,50);
    await clickAction('Find Per’s grill rack',/Finn grillrista/i);
    await page.waitForFunction(()=>window.__roadRun('chapterCargo')?.kind==='boxes'&&window.__roadRun('chapterCargo')?.visible&&window.lightningDiagnostics().navigation.goal==='Bensinstasjonen',null,{timeout:15000});
    const loaded=await page.evaluate(()=>window.lightningDiagnostics().position);
    assert(Math.hypot(loaded.x-shop.x,loaded.z-shop.z)<.18,'Picking up the rack must not move the rig');
    const handoff=await driveChapterLeg(page,'Per','Bensinstasjonen',legTimeout,50);
    assert.deepEqual(await page.evaluate(()=>window.__roadRun('chapterCargo')),{kind:'boxes',visible:true});
    await clickAction('Return Per’s grill rack',/Returner grillrista/i);
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyTitle').textContent(),/Grillrista som forsvann/);
    assert.match(await result.locator('#storyPrompt').textContent(),/Der er grillrista! Takk/);
    const next=result.getByRole('button',{name:/Neste kapittel.*Vaffel-Vigdis/});
    assert(await next.isVisible());
    if(nextVigdis)await next.click();
    else await result.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    await result.waitFor({state:'hidden'});
    const end=await page.evaluate(()=>({d:window.lightningDiagnostics(),cargo:window.__roadRun('chapterCargo')}));
    assert(end.d.cityProgress.completed['story:per']===1&&end.d.cityProgress.stars['story:per']>=1);
    assert(end.d.cityActivity===null&&end.d.homeState.coupled&&end.cargo.kind===null&&!end.cargo.visible);
    assert(Math.hypot(end.d.position.x-handoff.x,end.d.position.z-handoff.z)<.18);
    console.log('COLD CAMPAIGN PER CHAPTER COMPLETE',JSON.stringify({shop:shop.distance,return:handoff.distance,stars:end.d.cityProgress.stars['story:per'],noPoseWrites:true}));
}

// After Per's completion card, follow the actual "Neste kapittel" route into chapter 4.
async function finishVigdis(page,clickAction,legTimeout,progressSeeded=false,nextPetra=false){
    const goal=(label)=>page.waitForFunction(value=>window.lightningDiagnostics().navigation.goal===value,label,{timeout:15000});
    const map=page.locator('#cityMap');
    await map.waitFor({state:'visible',timeout:15000});
    await goal('Vaffelstova');
    await page.locator('#navGo').click();
    await map.waitFor({state:'hidden'});
    const arrived=await driveChapterLeg(page,'Vigdis','Vaffelstova',legTimeout,15);
    await page.locator('#activityOpen').click();
    await page.locator('#featuredStart').click();
    const dialog=page.locator('#storyPanel');
    await dialog.waitFor({state:'visible',timeout:15000});
    assert.match(await dialog.locator('#storyTitle').textContent(),/Vaffelmeisterskapet/);
    await dialog.getByRole('button',{name:'Start oppdraget',exact:true}).click();
    await dialog.waitFor({state:'hidden'});
    await clickAction('Collect the waffle crates',/Hent vaffelkassar/i);
    await goal('Idrettsplass');
    await page.waitForFunction(()=>window.__roadRun('chapterCargo')?.kind==='boxes'&&window.__roadRun('chapterCargo')?.visible);
    const loaded=await page.evaluate(()=>window.lightningDiagnostics().position);
    assert(Math.hypot(loaded.x-arrived.x,loaded.z-arrived.z)<.18);
    const field=await driveChapterLeg(page,'Vigdis','Idrettsplass',legTimeout);
    await clickAction('Vigdis cargo quiz',/Vaffelkasse-logistikk|Lever vaflane/i);
    await dialog.waitFor({state:'visible',timeout:15000});
    assert.match(await dialog.locator('#storyTitle').textContent(),/Vaffelkasse-logistikk/);
    for(const name of ['Lågt og sentrert','Kassane merkte dommarbord','At lasta er sikra og stabil']){
      await dialog.getByRole('button',{name,exact:true}).click();
    }
    assert.match(await dialog.locator('#storyPrompt').textContent(),/Oppgåva godkjend/);
    await dialog.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
    await dialog.waitFor({state:'hidden'});
    await goal('Vaffelstova');
    await page.waitForFunction(()=>!window.__roadRun('chapterCargo')?.kind&&!window.__roadRun('chapterCargo')?.visible);
    const returned=await driveChapterLeg(page,'Vigdis','Vaffelstova',legTimeout);
    await clickAction('Collect the waffle verdict',/Få resultatet/i);
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyTitle').textContent(),/Vaffelmeisterskapet/);
    assert.match(await result.locator('#storyPrompt').textContent(),/Vigdis: Perfekt/);
    const next=result.getByRole('button',{name:/Neste kapittel.*Post-Petra/});
    assert(await next.isVisible());
    if(nextPetra)await next.click();
    else await result.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    await result.waitFor({state:'hidden'});
    const end=await page.evaluate(()=>window.lightningDiagnostics());
    assert(end.cityProgress.completed['story:vigdis']===1&&end.cityProgress.stars['story:vigdis']>=1&&end.cityActivity===null&&end.homeState.coupled);
    console.log('COLD CAMPAIGN VIGDIS CHAPTER COMPLETE',JSON.stringify({start:arrived.distance,loaded:field.distance,return:returned.distance,stars:end.cityProgress.stars['story:vigdis'],noPoseWrites:true,progressSeeded}));
}

const deliveryCheckpoint={
  tor:{driver:'Tor',id:'story:tor',title:/Kortesjen som aldri tok slutt/,featured:/Traktor-Tor.*Gardane/,
    pickup:'Gardane',intro:/Traktor er ikkje eit transportmiddel/,take:/Last gjerde og trevirke/i,quizLocation:'Sagbruket',
    quizAction:/Byt materialar|Gjerdeverkstaden/i,quizTitle:/Gjerdeverkstaden/,wrong:'Tving henne på skrå',
    answers:['Planlegg lovleg og forsvarleg transport','Tunge, stabile materialar','Sikring, plassering og eventuell merking'],
    drop:'Gardane',deliver:/Lever det nye gjerdet/i,outro:/Tor: Eg innrømmer at ein tilhengjar/,
    next:/Neste kapittel.*Camping-Camilla/,seeded:10,exactHandoffs:true,cargo:'wood'},
  svein:{driver:'Svein',id:'story:svein',title:/Tour de Tanja/,featured:/Sykkel-Svein.*Idrettsplass/,
    pickup:'Idrettsplass',intro:/liten sykkelklubb/,take:/Hent sykkelutstyret/i,quizLocation:'Bilverkstaden',
    quizAction:/Hent reservedelar|Servicepunkt/i,quizTitle:/Servicepunkt/,wrong:'Kaffikopp',
    answers:['Pumpe og lappesaker','Fest han med eigna sikring','Vent til trygg passering'],
    drop:'Idrettsplass',deliver:/Lever sykkelutstyret/i,outro:/Svein: No har me både pumpe/,
    next:/Neste kapittel.*Traktor-Tor/,seeded:9,exactHandoffs:true},
  petra:{driver:'Petra',id:'story:post',title:/Pakke utan adresse/,featured:/Post-Petra.*Postterminalen/,
    pickup:'Postterminalen',intro:/grøne dør/,take:/Hent pakka/i,quizLocation:'Rådhuset',
    quizAction:/Finn rett adressat|Adressejakt/i,quizTitle:/Adressejakt/,
    answers:['Helsesenter','Sporingsnummeret','Lever til rett mottak'],drop:'Helsesenter',deliver:/Lever pakka/i,
    outro:/Petra: Endeleg ei pakke som kom fram/,next:/Neste kapittel.*Noldusen Nils/,seeded:4},
  nils:{driver:'Nils',id:'story:fool',title:/Opp ned og bak fram/,featured:/Noldusen Nils.*Bilverkstaden/,
    pickup:'Bilverkstaden',intro:/stropp som strammar seg sjølv/,take:/Hent feilmonterte delar/i,quizLocation:'StropShop',
    quizAction:/Finn rett festemateriell|Verkstadfeilsøking/i,quizTitle:/Verkstadfeilsøking/,
    wrong:'Skjul skaden med teip',answers:['Ny uskadd stropp','Godkjende festepunkt','Kontroller last og sikring'],
    drop:'Bilverkstaden',deliver:/Lever delane/i,outro:/Nils: Då må eg berre snu teikninga opp ned/,
    next:/Neste kapittel.*Betrevitar-Bjarte/,seeded:5}
};

async function playDeliveryCheckpoint(page,cfg,{fromResult=false,openNext=false,seeded=cfg.seeded}={}){
    const cargoKind=cfg.cargo??'boxes';
    const state=()=>page.evaluate(()=>window.lightningDiagnostics());
    const goal=(label)=>page.waitForFunction(value=>window.lightningDiagnostics().navigation.goal===value,label,{timeout:15000});
    const cargo=()=>page.evaluate(()=>window.__roadRun('chapterCargo'));
    const press=async(expected)=>{
      const action=page.locator('#activityAction:not(:disabled)');
      try{
        await action.waitFor({state:'visible',timeout:12000});
        assert.match(await page.locator('#activityHud').textContent(),expected);
        if(cfg.exactHandoffs)assert.match(await action.textContent(),expected);
        await action.click({timeout:12000});
      }catch(error){console.error(cfg.driver+' ACTION BLOCKED',expected,await page.locator('#activityHud').textContent());throw error}
    };
    const start=await state();
    assert(start.homeState.coupled&&Math.abs(start.position.speed)<.12);
    if(!fromResult){
      assert(start.position.distance<.01,'Checkpoint must start at SafeHouse without moving the rig');
      await page.locator('#activityOpen').click();
      await page.locator('#activityBoard').waitFor({state:'visible',timeout:15000});
      assert.match(await page.locator('#featuredTitle').textContent(),cfg.title);
      assert.match(await page.locator('#featuredInfo').textContent(),cfg.featured);
      await page.locator('#featuredStart').click();
    }
    await page.locator('#cityMap').waitFor({state:'visible',timeout:15000});
    await goal(cfg.pickup);
    await page.locator('#navGo').click();
    await page.locator('#cityMap').waitFor({state:'hidden'});
    const terminal=await driveChapterLeg(page,cfg.driver,cfg.pickup,385000,15);
    await page.locator('#activityOpen').click();
    await page.locator('#featuredStart').click();
    const dialog=page.locator('#storyPanel');
    await dialog.waitFor({state:'visible',timeout:15000});
    assert.match(await dialog.locator('#storyPrompt').textContent(),cfg.intro);
    await dialog.getByRole('button',{name:'Start oppdraget',exact:true}).click();
    await dialog.waitFor({state:'hidden'});
    await press(cfg.take);
    await goal(cfg.quizLocation);
    await page.waitForFunction(kind=>window.__roadRun('chapterCargo')?.kind===kind&&window.__roadRun('chapterCargo')?.visible,cargoKind,{timeout:15000});
    const loaded=await state();
    assert(Math.hypot(loaded.position.x-terminal.x,loaded.position.z-terminal.z)<.18);
    const council=await driveChapterLeg(page,cfg.driver,cfg.quizLocation,385000,15);
    await press(cfg.quizAction);
    await dialog.waitFor({state:'visible',timeout:15000});
    assert.match(await dialog.locator('#storyTitle').textContent(),cfg.quizTitle);
    if(cfg.wrong){
      const prompt=dialog.locator('#storyPrompt');
      const first=await prompt.textContent();
      await dialog.getByRole('button',{name:cfg.wrong,exact:true}).click();
      assert.equal(await prompt.textContent(),first,'Wrong answer must not block the puzzle');
    }
    for(const name of cfg.answers){
      await dialog.getByRole('button',{name,exact:true}).click();
    }
    assert.match(await dialog.locator('#storyPrompt').textContent(),/Oppgåva godkjend/);
    await dialog.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
    await dialog.waitFor({state:'hidden'});
    await goal(cfg.drop);
    assert.deepEqual(await cargo(),{kind:cargoKind,visible:true});
    const hospital=await driveChapterLeg(page,cfg.driver,cfg.drop,385000,15);
    await press(cfg.deliver);
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyTitle').textContent(),cfg.title);
    assert.match(await result.locator('#storyPrompt').textContent(),cfg.outro);
    const next=result.getByRole('button',{name:cfg.next});
    assert(await next.isVisible());
    if(openNext)await next.click();
    else await result.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    await result.waitFor({state:'hidden'});
    const end=await state();
    assert(end.cityProgress.completed[cfg.id]===1&&end.cityProgress.stars[cfg.id]>=1);
    assert(end.cityActivity===null&&end.homeState.coupled);
    assert.deepEqual(await cargo(),{kind:null,visible:false});
    console.log('COLD CAMPAIGN '+cfg.driver.toUpperCase()+' CHAPTER COMPLETE',JSON.stringify({pickup:terminal.distance,quiz:council.distance,drop:hospital.distance,stars:end.cityProgress.stars[cfg.id],wrongTurns:cfg.wrong?1:0,previousChaptersSeeded:seeded,noPoseWrites:true}));
}

async function playTommyCheckpoint(page){
    const diag=()=>page.evaluate(()=>window.lightningDiagnostics());
    const map=page.locator('#cityMap'),panel=page.locator('#storyPanel'),hud=page.locator('#activityHud');
    const action=page.locator('#activityAction:not(:disabled)');
    const route=(name)=>page.waitForFunction(n=>window.lightningDiagnostics().navigation.goal===n,name,{timeout:15000});
    const drive=async(raw,show=raw)=>{await route(show);return driveChapterLeg(page,'Tommy',raw,385000,20);};
    const act=async label=>{
      await action.waitFor({state:'visible',timeout:15000});
      assert.match(await action.textContent(),label);
      await action.click({timeout:12000});
    };
    const start=await diag();
    assert(start.position.distance<.01&&start.homeState.coupled&&start.campaign.next==='story:tommy');
    await page.locator('#activityOpen').click();
    await page.locator('#activityBoard').waitFor({state:'visible'});
    assert.match(await page.locator('#featuredTitle').textContent(),/Tysse-prøva/);
    await page.locator('#featuredStart').click();
    await map.waitFor({state:'visible'});
    await route('Bensinstasjonen');
    await page.locator('#navGo').click();
    await map.waitFor({state:'hidden'});
    const pickup=await drive('Bensinstasjonen');
    await page.locator('#activityOpen').click();
    await page.locator('#featuredStart').click();
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyPrompt').textContent(),/Han har måleband|Eg har måleband/);
    await panel.getByRole('button',{name:'Start oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    await act(/Start Tysse-kontrollen/i);
    await panel.waitFor({state:'visible',timeout:15000});
    const prompt=panel.locator('#storyPrompt'),first=await prompt.textContent();
    await panel.getByRole('button',{name:'Høgast fart',exact:true}).click();
    assert.equal(await prompt.textContent(),first);
    for(const answer of ['Kontrollert transport og rygging','Stopp og korriger']){
      await panel.getByRole('button',{name:answer,exact:true}).click();
    }
    await panel.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    await page.waitForFunction(()=>window.__roadRun('chapterCargo')?.kind==='boxes'&&window.__roadRun('chapterCargo')?.visible,null,{timeout:15000});
    const docks=await drive('Hamna');
    assert.match(await hud.textContent(),/Lever med presisjon/i);
    await act(/Lever last/i);
    const home=await drive('Tanja sin heimebase','SafeHouse');
    await page.waitForFunction(()=>Math.abs(window.lightningDiagnostics().position.speed)<.05,null,{timeout:10000});
    const parked=await diag();
    await act(/Start Tommy si meisterprøve/i);
    await page.waitForFunction(()=>window.lightningDiagnostics().journey.transfer==='story',null,{timeout:15000});
    const state=()=>page.evaluate(()=>window.academyRoadState());
    const exam=await state();
    assert(exam.index===4&&exam.exam&&exam.distance===0&&exam.automatic,JSON.stringify(exam));
    assert(await page.evaluate(()=>window.beginBlindsideDrive()));
    try{await page.waitForFunction(()=>{const e=window.academyRoadState();return e.won||e.contacts>0||e.attemptSettled;},null,{polling:75,timeout:120000});}
    finally{console.log('COLD CAMPAIGN TOMMY BLINDSIDE',JSON.stringify(await state()));}
    const won=await state();
    assert(won.won&&won.inside&&won.reverse>17&&won.contacts===0&&won.forward<.01);
    await page.locator('#academyReturn').click();
    await page.waitForFunction(()=>window.lightningDiagnostics().journey.world==='city',null,{timeout:15000});
    const resume=await diag();
    const drift=Math.hypot(resume.position.x-parked.position.x,resume.position.z-parked.position.z);
    assert(drift<.18&&resume.homeState.coupled&&resume.cityActivity==='story:tommy');
    if(resume.load.step===2)await act(/Godkjenn meisterprøva/i);
    const returned=await drive('Bensinstasjonen');
    assert.match(await hud.textContent(),/Meld resultatet/i);
    await action.click({timeout:15000});
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyTitle').textContent(),/Tysse-prøva/);
    assert.match(await result.locator('#storyPrompt').textContent(),/Målebandet seier at du vann/);
    assert(await result.getByRole('button',{name:/Neste kapittel.*Trine Tredal/}).isVisible());
    await result.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    const end=await diag();
    assert(end.cityProgress.completed['story:tommy']===1&&end.cityProgress.stars['story:tommy']>=1&&!end.cityActivity&&end.homeState.coupled);
    console.log('COLD CAMPAIGN TOMMY CHAPTER COMPLETE',JSON.stringify({pickup:pickup.distance,docks:docks.distance,home:home.distance,returned:returned.distance,reverse:won.reverse,forward:won.forward,contacts:won.contacts,drift,stars:end.cityProgress.stars['story:tommy'],previousChaptersSeeded:14,noPoseWrites:true}));
}

async function playRolfCheckpoint(page){
    const diag=()=>page.evaluate(()=>window.lightningDiagnostics());
    const cargo=()=>page.evaluate(()=>window.__roadRun('chapterCargo'));
    const map=page.locator('#cityMap'),panel=page.locator('#storyPanel'),hud=page.locator('#activityHud');
    const route=name=>page.waitForFunction(n=>window.lightningDiagnostics().navigation.goal===n,name,{timeout:15000});
    const drive=async (name,mode)=>{await route(name);return driveChapterLeg(page,'Rolf',name,385000,20,true,mode);};
    const action=async expected=>{
      const button=page.locator('#activityAction:not(:disabled)');
      await button.waitFor({state:'visible',timeout:15000});
      const label=await button.textContent(),status=await hud.textContent();
      console.log('COLD CAMPAIGN ROLF ACTION',JSON.stringify({label,status}));
      assert.match(status,expected);
      await button.click({timeout:12000});
    };
    const task=async (title,wrong,choices,advance=true)=>{
      await panel.waitFor({state:'visible',timeout:15000});
      assert.match(await panel.locator('#storyTitle').textContent(),title);
      const prompt=panel.locator('#storyPrompt');
      if(wrong){const first=await prompt.textContent();await panel.getByRole('button',{name:wrong,exact:true}).click();assert.equal(await prompt.textContent(),first);}
      for(const answer of choices)await panel.getByRole('button',{name:answer,exact:true}).click();
      assert.match(await prompt.textContent(),/Oppgåva godkjend/);
      await panel.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
      if(advance)await panel.waitFor({state:'hidden'});
    };
    const start=await diag();
    assert(start.position.distance<.01&&start.homeState.coupled&&start.campaign.next==='story:rolf');
    await page.locator('#activityOpen').click();
    await page.locator('#activityBoard').waitFor({state:'visible'});
    assert.match(await page.locator('#featuredTitle').textContent(),/Kommunal handbok for påboden tilhengjarvask og spa/);
    await page.locator('#featuredStart').click();
    await map.waitFor({state:'visible'});
    await route('Rådhuset');
    await page.locator('#navGo').click();
    await map.waitFor({state:'hidden'});
    const hall=await drive('Rådhuset');
    await page.locator('#activityOpen').click();
    await page.locator('#featuredStart').click();
    await panel.waitFor({state:'visible',timeout:15000});
    await panel.getByRole('button',{name:'Start oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    await action(/Hent mandat/i);
    await page.waitForFunction(()=>{const c=window.__roadRun('chapterCargo');return c.kind==='boxes'&&c.visible;},null,{timeout:15000});
    const wash=await drive('Bil- og hengarvask','wash');
    const spray=page.locator('#activitySpray:not(:disabled)');
    await spray.waitFor({state:'visible',timeout:15000});
    const area=await spray.boundingBox();
    assert(area&&area.width>0&&area.height>0);
    await page.mouse.move(area.x+area.width/2,area.y+area.height/2);
    await page.mouse.down();
    try{await page.waitForFunction(()=>/100%/.test(document.querySelector('#activitySpray').textContent),null,{timeout:45000});}
    finally{await page.mouse.up();}
    await action(/Godkjenn vask/i);
    const bir=await drive('BIR');
    await action(/Få Berit si miljøfråsegn/i);
    const police=await drive('Politistasjonen');
    await action(/Få trafikkfråsegn/i);
    const benzen=await drive('Bensinstasjonen');
    await action(/Pålegg Benzen|Start Benzen si spa-utgreiing/i);
    await task(/Benzen si spa-utgreiing/,null,['Ekstra mjuke kostar','Ekstra mykje skum','Ei utgreiing om vaskehjelp, mjuke kostar, skumsåpe og eigna vaskeplass']);
    const returned=await drive('Rådhuset');
    await action(/Lever utgreiinga|Start Sluttbehandling/i);
    await task(/Sluttbehandling av spa-handboka/,'Vask med stålbørste',['Ekstra mjuke kostar, mykje skum og eigna vaskeplass','Vaskehjelp for tilhengjarar med mjuke kostar og ekstra skumsåpe','Vedta kommunal handbok for påboden tilhengjarvask og spa'],false);
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyPrompt').textContent(),/Handboka er vedteken/);
    await result.getByRole('button',{name:'Les den vedtekne spa-handboka',exact:true}).click();
    const handbook=page.locator('article.spaHandbook');
    await handbook.waitFor({state:'visible',timeout:15000});
    assert((await handbook.locator('section').count())>=3);
    await panel.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    const end=await diag();
    assert(end.cityProgress.completed['story:rolf']===1&&end.cityProgress.stars['story:rolf']>=1&&end.campaign.next===null&&!end.cityActivity&&end.homeState.coupled&&end.spaHandbook);
    assert.deepEqual(await cargo(),{kind:null,visible:false});
    console.log('COLD CAMPAIGN ROLF CHAPTER COMPLETE',JSON.stringify({hall:hall.distance,wash:wash.distance,bir:bir.distance,police:police.distance,benzen:benzen.distance,returned:returned.distance,stars:end.cityProgress.stars['story:rolf'],previousChaptersSeeded:19,handbookOpened:true,noPoseWrites:true}));
}

async function playElkCheckpoint(page){
    const diag=()=>page.evaluate(()=>window.lightningDiagnostics());
    const cargo=()=>page.evaluate(()=>window.__roadRun('chapterCargo'));
    const map=page.locator('#cityMap'),panel=page.locator('#storyPanel'),hud=page.locator('#activityHud');
    const route=name=>page.waitForFunction(n=>window.lightningDiagnostics().navigation.goal===n,name,{timeout:15000});
    const drive=async name=>{await route(name);return driveChapterLeg(page,'Elgopaten',name,385000,20);};
    const action=async (expected,expectedButton)=>{
      const button=page.locator('#activityAction:not(:disabled)');
      await button.waitFor({state:'visible',timeout:15000});
      const label=await button.textContent(),status=await hud.textContent();
      console.log('COLD CAMPAIGN ELK ACTION',JSON.stringify({label,status}));
      assert.match(status,expected);
      if(expectedButton)assert.equal(label,expectedButton);
      await button.click({timeout:12000});
    };
    const requireCargo=kind=>page.waitForFunction(k=>{const c=window.__roadRun('chapterCargo');return c?.kind===k&&c.visible===Boolean(k);},kind,{timeout:15000});
    const start=await diag();
    assert(start.position.distance<.01&&start.homeState.coupled&&start.campaign.next==='story:elk');
    await page.locator('#activityOpen').click();
    await page.locator('#activityBoard').waitFor({state:'visible'});
    assert.match(await page.locator('#featuredTitle').textContent(),/Bli ven med Elgopaten/);
    await page.locator('#featuredStart').click();
    await map.waitFor({state:'visible'});
    await route('Rådhuset');
    await page.locator('#navGo').click();
    await map.waitFor({state:'hidden'});
    const hall=await drive('Rådhuset');
    await page.locator('#activityOpen').click();
    await page.locator('#featuredStart').click();
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyTitle').textContent(),/Bli ven med Elgopaten/);
    await panel.getByRole('button',{name:'Start oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    await action(/Rolf trudde elgen var utrydda/i);
    const shop=await drive('Byggjevarehuset');
    await action(/Hent Elgopaten sitt konfirmasjonsbilete/i,'Last konfirmasjonsbiletet');
    await requireCargo('wood');
    const sign=await drive('Gardane');
    await action(/Set konfirmasjonsbiletet tilbake/i,'Set biletet på elgskiltet');
    await requireCargo(null);
    const station=await drive('Bensinstasjonen');
    await action(/Fortel bygda at elgen ikkje er utrydda/i);
    const returned=await drive('Gardane');
    await action(/Gjer opp med Elgopaten|Start Forsoning/i);
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyTitle').textContent(),/Forsoning/);
    const prompt=panel.locator('#storyPrompt'),first=await prompt.textContent();
    await panel.getByRole('button',{name:'Rolf har alltid rett',exact:true}).click();
    assert.equal(await prompt.textContent(),first);
    for(const answer of ['Elgopaten finst jo!','Det var konfirmasjonsbiletet hans','Unnskyld. Vil du bli venen min?']){
      await panel.getByRole('button',{name:answer,exact:true}).click();
    }
    assert.match(await prompt.textContent(),/Oppgåva godkjend/);
    await panel.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyTitle').textContent(),/Bli ven med Elgopaten/);
    assert.match(await result.locator('#storyPrompt').textContent(),/No er me vener/);
    assert(await result.getByRole('button',{name:/Neste kapittel.*Regulerings-Rolf/}).isVisible());
    await result.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    await result.waitFor({state:'hidden'});
    const end=await diag();
    assert(end.cityProgress.completed['story:elk']===1&&end.cityProgress.stars['story:elk']>=1&&!end.cityActivity&&end.homeState.coupled);
    assert.deepEqual(await cargo(),{kind:null,visible:false});
    const invite=page.getByRole('button',{name:'Bli med, Elgopaten!',exact:true});
    console.log('COLD CAMPAIGN ELK CHAPTER COMPLETE',JSON.stringify({hall:hall.distance,shop:shop.distance,sign:sign.distance,station:station.distance,returned:returned.distance,stars:end.cityProgress.stars['story:elk'],wrongChoices:1,previousChaptersSeeded:18,noPoseWrites:true,rideInviteVisible:await invite.isVisible()}));
}

async function playMayorCheckpoint(page){
    const diag=()=>page.evaluate(()=>window.lightningDiagnostics());
    const cargo=()=>page.evaluate(()=>window.__roadRun('chapterCargo'));
    const map=page.locator('#cityMap'),panel=page.locator('#storyPanel'),hud=page.locator('#activityHud');
    const route=name=>page.waitForFunction(n=>window.lightningDiagnostics().navigation.goal===n,name,{timeout:15000});
    const drive=async name=>{await route(name);return driveChapterLeg(page,'Odd',name,385000,20);};
    const action=async expected=>{
      const button=page.locator('#activityAction:not(:disabled)');
      await button.waitFor({state:'visible',timeout:15000});
      const label=await button.textContent(),status=await hud.textContent();
      console.log('COLD CAMPAIGN ODD ACTION',JSON.stringify({label,status}));
      assert.match(status,expected);
      await button.click({timeout:12000});
    };
    const requireCargo=kind=>page.waitForFunction(k=>{const c=window.__roadRun('chapterCargo');return c?.kind===k&&c.visible===Boolean(k);},kind,{timeout:15000});
    const start=await diag();
    assert(start.position.distance<.01&&start.homeState.coupled&&start.campaign.next==='story:mayor');
    await page.locator('#activityOpen').click();
    await page.locator('#activityBoard').waitFor({state:'visible'});
    assert.match(await page.locator('#featuredTitle').textContent(),/Byfest med budsjett på null/);
    await page.locator('#featuredStart').click();
    await map.waitFor({state:'visible'});
    await route('Rådhuset');
    await page.locator('#navGo').click();
    await map.waitFor({state:'hidden'});
    const hall=await drive('Rådhuset');
    await page.locator('#activityOpen').click();
    await page.locator('#featuredStart').click();
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyTitle').textContent(),/Byfest med budsjett på null/);
    await panel.getByRole('button',{name:'Start oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    await action(/Hent scenemateriala/i);
    await requireCargo('wood');
    const stage=await drive('Idrettsplass');
    await action(/Lever scena/i);
    await requireCargo(null);
    const cafe=await drive('Vaffelstova');
    await action(/Hent vaflar/i);
    await requireCargo('boxes');
    const waffles=await drive('Idrettsplass');
    await action(/Lever vaflane|Start Byfestlogistikk/i);
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyTitle').textContent(),/Byfestlogistikk/);
    const prompt=panel.locator('#storyPrompt'),first=await prompt.textContent();
    await panel.getByRole('button',{name:'Vaflar til neste år',exact:true}).click();
    assert.equal(await prompt.textContent(),first);
    for(const answer of ['Sceneutstyr før publikum kjem','Tilkomst og rømmingsveg','Trygg scene og avklart leveringsområde']){
      await panel.getByRole('button',{name:answer,exact:true}).click();
    }
    assert.match(await prompt.textContent(),/Oppgåva godkjend/);
    await panel.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    await requireCargo(null);
    const returned=await drive('Rådhuset');
    await action(/Motta politisk støtte/i);
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyTitle').textContent(),/Byfest med budsjett på null/);
    assert(await result.getByRole('button',{name:/Neste kapittel.*Elgopaten/}).isVisible());
    await result.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    await result.waitFor({state:'hidden'});
    const end=await diag();
    assert(end.cityProgress.completed['story:mayor']===1&&end.cityProgress.stars['story:mayor']>=1&&!end.cityActivity&&end.homeState.coupled);
    assert.deepEqual(await cargo(),{kind:null,visible:false});
    console.log('COLD CAMPAIGN ODD CHAPTER COMPLETE',JSON.stringify({hall:hall.distance,stage:stage.distance,cafe:cafe.distance,waffles:waffles.distance,returned:returned.distance,stars:end.cityProgress.stars['story:mayor'],wrongChoices:1,previousChaptersSeeded:17,noPoseWrites:true}));
}

async function playKnutCheckpoint(page){
    const diag=()=>page.evaluate(()=>window.lightningDiagnostics());
    const cargo=()=>page.evaluate(()=>window.__roadRun('chapterCargo'));
    const map=page.locator('#cityMap'),panel=page.locator('#storyPanel'),hud=page.locator('#activityHud');
    const route=name=>page.waitForFunction(n=>window.lightningDiagnostics().navigation.goal===n,name,{timeout:15000});
    const drive=async name=>{await route(name);return driveChapterLeg(page,'Knut',name,385000,20);};
    const action=async (expected,expectedButton)=>{
      const button=page.locator('#activityAction:not(:disabled)');
      await button.waitFor({state:'visible',timeout:15000});
      const label=await button.textContent(),status=await hud.textContent();
      console.log('COLD CAMPAIGN KNUT ACTION',JSON.stringify({label,status}));
      if(expectedButton)assert.equal(label,expectedButton);
      assert.match(status,expected);
      await button.click({timeout:12000});
    };
    const requireLoad=()=>page.waitForFunction(()=>{const c=window.__roadRun('chapterCargo');return c?.kind==='boxes'&&c.visible;},null,{timeout:15000});
    const start=await diag();
    assert(start.position.distance<.01&&start.homeState.coupled&&start.campaign.next==='story:knut');
    await page.locator('#activityOpen').click();
    await page.locator('#activityBoard').waitFor({state:'visible'});
    assert.match(await page.locator('#featuredTitle').textContent(),/Vedlegg til vedlegget/);
    await page.locator('#featuredStart').click();
    await map.waitFor({state:'visible'});
    await route('Rådhuset');
    await page.locator('#navGo').click();
    await map.waitFor({state:'hidden'});
    const pickup=await drive('Rådhuset');
    await page.locator('#activityOpen').click();
    await page.locator('#featuredStart').click();
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyTitle').textContent(),/Vedlegg til vedlegget/);
    await panel.getByRole('button',{name:'Start oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    await action(/Hent saksdokumenta/i,'Last saksdokumenta');
    await requireLoad();
    const post=await drive('Postterminalen');
    await action(/Send kopi/i);
    await requireLoad();
    const police=await drive('Politistasjonen');
    await action(/Få trafikkfråsegn/i);
    await requireLoad();
    const returned=await drive('Rådhuset');
    assert.deepEqual(await cargo(),{kind:'boxes',visible:true});
    await action(/Lever komplett sak|Start Dokumentkabalen/i);
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyTitle').textContent(),/Dokumentkabalen/);
    const prompt=panel.locator('#storyPrompt'),first=await prompt.textContent();
    await panel.getByRole('button',{name:'Endeleg godkjenning',exact:true}).click();
    assert.equal(await prompt.textContent(),first);
    for(const answer of ['Saksframlegg og mandat','Relevante fagfråsegner','Komplett, identifiserbar sak til handsaming']){
      await panel.getByRole('button',{name:answer,exact:true}).click();
    }
    assert.match(await prompt.textContent(),/Oppgåva godkjend/);
    await panel.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyTitle').textContent(),/Vedlegg til vedlegget/);
    assert.match(await result.locator('#storyPrompt').textContent(),/Saksmappe komplett/);
    assert(await result.getByRole('button',{name:/Neste kapittel.*Ordførar-Odd/}).isVisible());
    await result.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    await result.waitFor({state:'hidden'});
    const end=await diag();
    assert(end.cityProgress.completed['story:knut']===1&&end.cityProgress.stars['story:knut']>=1&&!end.cityActivity&&end.homeState.coupled);
    assert.deepEqual(await cargo(),{kind:null,visible:false});
    console.log('COLD CAMPAIGN KNUT CHAPTER COMPLETE',JSON.stringify({pickup:pickup.distance,post:post.distance,police:police.distance,returned:returned.distance,stars:end.cityProgress.stars['story:knut'],wrongChoices:1,previousChaptersSeeded:16,noPoseWrites:true}));
}

async function playTrineCheckpoint(page){
    const diag=()=>page.evaluate(()=>window.lightningDiagnostics());
    const map=page.locator('#cityMap'),panel=page.locator('#storyPanel'),hud=page.locator('#activityHud');
    const route=name=>page.waitForFunction(n=>window.lightningDiagnostics().navigation.goal===n,name,{timeout:15000});
    const drive=async name=>{await route(name);return driveChapterLeg(page,'Trine',name,385000,20);};
    const act=async expected=>{
      const b=page.locator('#activityAction:not(:disabled)');
      await b.waitFor({state:'visible',timeout:15000});
      assert.match(await hud.textContent(),expected);
      await b.click({timeout:12000});
    };
    const start=await diag();
    assert(start.position.distance<.01&&start.homeState.coupled&&start.campaign.next==='story:trine');
    await page.locator('#activityOpen').click();
    await page.locator('#activityBoard').waitFor({state:'visible'});
    assert.match(await page.locator('#featuredTitle').textContent(),/Tredal sin meisterprøve/);
    await page.locator('#featuredStart').click();
    await map.waitFor({state:'visible'});
    await route('PimpMyTrailer');
    await page.locator('#navGo').click();
    await map.waitFor({state:'hidden'});
    const shop=await drive('PimpMyTrailer');
    await page.locator('#activityOpen').click();
    await page.locator('#featuredStart').click();
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyPrompt').textContent(),/Ein god hengar er ein som kjem fram/);
    await panel.getByRole('button',{name:'Start oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    await act(/Last demonstrasjonsutstyr/i);
    await page.waitForFunction(()=>window.__roadRun('chapterCargo')?.kind==='boxes'&&window.__roadRun('chapterCargo')?.visible,null,{timeout:15000});
    const warehouse=await drive('Industriparken');
    await act(/Kontroller transporten|Tredal sin lastrevisjon/i);
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyTitle').textContent(),/Tredal sin lastrevisjon/);
    const prompt=panel.locator('#storyPrompt'),first=await prompt.textContent();
    await panel.getByRole('button',{name:'Høgt og langt bak',exact:true}).click();
    assert.equal(await prompt.textContent(),first);
    for(const answer of ['Lågt, balansert med korrekt kulelast','Sjekka last og sikring','Stopp trygt og sikre på nytt']){
      await panel.getByRole('button',{name:answer,exact:true}).click();
    }
    assert.match(await prompt.textContent(),/Oppgåva godkjend/);
    await panel.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    const bir=await drive('BIR');
    const before=await diag();
    assert(before.cityActivity==='story:trine'&&before.load.step===2&&before.homeState.coupled);
    assert.match(await hud.textContent(),/Lever utstyret/i);
    const gate0=await page.evaluate(()=>window.__roadRun('gateState'));
    console.log('COLD CAMPAIGN TRINE BIR APPROACH',JSON.stringify({shop:shop.distance,warehouse:warehouse.distance,bir:bir.distance,arrival:bir.arrival,previousChaptersSeeded:15,noPoseWrites:true}));
    const entry=await page.evaluate(()=>window.__roadRun('enterGate'));
    assert(entry?.total>10&&Math.hypot(entry.x-bir.x,entry.z-bir.z)<.18);
    try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:75000});}
    finally{console.log('COLD CAMPAIGN TRINE BIR GATE',JSON.stringify(await page.evaluate(()=>window.__roadRun('gateState'))));}
    const inside=await page.evaluate(()=>window.__roadRun('gateState'));
    assert(inside.phase==='inside'&&inside.entries===gate0.entries+1&&inside.carPublic&&inside.trailerPublic&&inside.coupled&&inside.jump<5&&Math.abs(inside.speed)<.12);
    const stations=[];
    for(const itemName of ['Demonstrasjonsutstyr','Emballasje']){
      const station=await page.evaluate(()=>window.__roadRun('station'));
      assert(station?.total>5,JSON.stringify(station));
      try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:165000});}
      finally{console.log('COLD CAMPAIGN TRINE STATION APPROACH',JSON.stringify({station:station.label,itemName,gate:await page.evaluate(()=>window.__roadRun('gateState'))}));}
      const at=await page.evaluate(()=>window.__roadRun('gateState'));
      assert(at.phase==='inside'&&at.coupled&&at.stationBay&&Math.abs(at.speed)<.12);
      const item=page.locator('#birDeliveryItems').getByRole('button',{name:new RegExp('Lever '+itemName,'i')});
      await item.click({timeout:15000});
      stations.push({station:station.label,item:itemName,distance:at.distance});
      if(stations.length===1)await page.waitForFunction(text=>!document.querySelector('#birDeliveryScore').textContent.includes(text),itemName,{timeout:15000});
    }
    assert.notEqual(stations[0].station,stations[1].station);
    await page.waitForFunction(()=>{const d=window.lightningDiagnostics();return d.load.step===3&&!d.load.fallbackVisible&&d.navigation.goal==='PimpMyTrailer';},null,{timeout:15000});
    console.log('COLD CAMPAIGN TRINE TWO ITEMS SORTED',JSON.stringify(stations));
    const returned=await drive('PimpMyTrailer');
    const outside=await page.evaluate(()=>window.__roadRun('gateState'));
    assert(outside.exits===inside.exits+1&&!outside.carPublic&&!outside.trailerPublic&&outside.coupled,JSON.stringify(outside));
    await act(/Meld resultatet/i);
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyTitle').textContent(),/Tredal sin meisterprøve/);
    assert.match(await result.locator('#storyPrompt').textContent(),/Tanja held mål/);
    assert(await result.getByRole('button',{name:/Neste kapittel.*Kontor-Knut/}).isVisible());
    await result.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    await result.waitFor({state:'hidden'});
    const end=await diag();
    assert(end.cityProgress.completed['story:trine']===1&&end.cityProgress.stars['story:trine']>=1&&!end.cityActivity&&end.homeState.coupled&&!end.load.fallbackVisible);
    console.log('COLD CAMPAIGN TRINE CHAPTER COMPLETE',JSON.stringify({shop:shop.distance,warehouse:warehouse.distance,bir:bir.distance,gate:inside.distance,stations,returned:returned.distance,exits:outside.exits,stars:end.cityProgress.stars['story:trine'],previousChaptersSeeded:15,noPoseWrites:true}));
}

async function reachGunnarBirCheckpoint(page){
    const diag=()=>page.evaluate(()=>window.lightningDiagnostics());
    const map=page.locator('#cityMap'),panel=page.locator('#storyPanel'),hud=page.locator('#activityHud');
    const route=name=>page.waitForFunction(n=>window.lightningDiagnostics().navigation.goal===n,name,{timeout:15000});
    const drive=async name=>{await route(name);return driveChapterLeg(page,'Gunnar',name,385000,20);};
    const act=async expected=>{
      const b=page.locator('#activityAction:not(:disabled)');
      await b.waitFor({state:'visible',timeout:15000});
      assert.match(await hud.textContent(),expected);
      await b.click({timeout:12000});
    };
    const start=await diag();
    assert(start.position.distance<.01&&start.homeState.coupled&&start.campaign.next==='story:gunnar');
    await page.locator('#activityOpen').click();
    await page.locator('#activityBoard').waitFor({state:'visible'});
    assert.match(await page.locator('#featuredTitle').textContent(),/Gaupen sitt stroppemysterium/);
    await page.locator('#featuredStart').click();
    await map.waitFor({state:'visible'});
    await route('StropShop');
    await page.locator('#navGo').click();
    await map.waitFor({state:'hidden'});
    const shop=await drive('StropShop');
    await page.locator('#activityOpen').click();
    await page.locator('#featuredStart').click();
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyPrompt').textContent(),/Gaupen treng ikkje så mange stropper/);
    await panel.getByRole('button',{name:'Start oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    await act(/Hent den forbytte stroppkassa/i);
    await page.waitForFunction(()=>window.__roadRun('chapterCargo')?.kind==='boxes'&&window.__roadRun('chapterCargo')?.visible,null,{timeout:15000});
    const warehouse=await drive('Byggjevarehuset');
    await act(/Finn rett pall|Stroppduellen/i);
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyTitle').textContent(),/Stroppduellen/);
    const prompt=panel.locator('#storyPrompt'),first=await prompt.textContent();
    await panel.getByRole('button',{name:'Frynsa stropp',exact:true}).click();
    assert.equal(await prompt.textContent(),first);
    for(const answer of ['Stropp med rett kapasitet','Eigna festepunkt på hengaren','Bruk kantvern eller endra føring']){
      await panel.getByRole('button',{name:answer,exact:true}).click();
    }
    assert.match(await prompt.textContent(),/Oppgåva godkjend/);
    await panel.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    const bir=await drive('BIR');
    const before=await diag();
    assert(before.cityActivity==='story:gunnar'&&before.load.step===2&&before.homeState.coupled);
    assert.match(await hud.textContent(),/Lever kasserte stropper/i);
    const gate0=await page.evaluate(()=>window.__roadRun('gateState'));
    console.log('COLD CAMPAIGN GUNNAR BIR APPROACH',JSON.stringify({shop:shop.distance,warehouse:warehouse.distance,bir:bir.distance,arrival:bir.arrival,previousChaptersSeeded:13,noPoseWrites:true}));
    const entry=await page.evaluate(()=>window.__roadRun('enterGate'));
    assert(entry?.total>10&&Math.hypot(entry.x-bir.x,entry.z-bir.z)<.18);
    try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:75000});}
    finally{console.log('COLD CAMPAIGN GUNNAR BIR GATE',JSON.stringify(await page.evaluate(()=>window.__roadRun('gateState'))));}
    const inside=await page.evaluate(()=>window.__roadRun('gateState'));
    assert(inside.phase==='inside'&&inside.entries===gate0.entries+1&&inside.carPublic&&inside.trailerPublic&&inside.coupled&&inside.jump<5&&Math.abs(inside.speed)<.12);
    const station=await page.evaluate(()=>window.__roadRun('station'));
    assert(station?.total>5&&/Restavfall/i.test(station.label),JSON.stringify(station));
    try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:165000});}
    finally{console.log('COLD CAMPAIGN GUNNAR RESIDUAL STOP',JSON.stringify(await page.evaluate(()=>window.__roadRun('gateState'))));}
    const atStation=await page.evaluate(()=>window.__roadRun('gateState'));
    assert(atStation.phase==='inside'&&atStation.coupled&&atStation.stationBay&&Math.abs(atStation.speed)<.12);
    const item=page.locator('#birDeliveryItems').getByRole('button',{name:/Lever kasserte stropper/i});
    await item.click({timeout:15000});
    await page.waitForFunction(()=>{const d=window.lightningDiagnostics();return d.load.step===3&&!d.load.fallbackVisible&&d.navigation.goal==='StropShop';},null,{timeout:15000});
    console.log('COLD CAMPAIGN GUNNAR STRAPS SORTED',JSON.stringify({station:station.label,metres:atStation.distance,entries:atStation.entries}));
    const returned=await drive('StropShop');
    const outside=await page.evaluate(()=>window.__roadRun('gateState'));
    assert(outside.exits===inside.exits+1&&!outside.carPublic&&!outside.trailerPublic&&outside.coupled,JSON.stringify(outside));
    await act(/Meld resultatet/i);
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyTitle').textContent(),/Gaupen sitt stroppemysterium/);
    assert.match(await result.locator('#storyPrompt').textContent(),/Ikkje skriv det på Facebook/);
    assert(await result.getByRole('button',{name:/Neste kapittel.*Tommy Tysse/}).isVisible());
    await result.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    await result.waitFor({state:'hidden'});
    const end=await diag();
    assert(end.cityProgress.completed['story:gunnar']===1&&end.cityProgress.stars['story:gunnar']>=1&&!end.cityActivity&&end.homeState.coupled&&!end.load.fallbackVisible);
    console.log('COLD CAMPAIGN GUNNAR CHAPTER COMPLETE',JSON.stringify({shop:shop.distance,warehouse:warehouse.distance,bir:bir.distance,gate:inside.distance,station:atStation.distance,returned:returned.distance,exits:outside.exits,stars:end.cityProgress.stars['story:gunnar'],previousChaptersSeeded:13,noPoseWrites:true}));
}

async function playProfessorCheckpoint(page){
    const diag=()=>page.evaluate(()=>window.lightningDiagnostics());
    const cargo=()=>page.evaluate(()=>window.__roadRun('chapterCargo'));
    const map=page.locator('#cityMap'),panel=page.locator('#storyPanel'),hud=page.locator('#activityHud');
    const action=page.locator('#activityAction');
    const route=(name)=>page.waitForFunction(n=>window.lightningDiagnostics().navigation.goal===n,name,{timeout:15000});
    const drive=async(raw,shown=raw)=>{await route(shown);return driveChapterLeg(page,'Paal',raw,385000,20);};
    const act=async label=>{
      await page.locator('#activityAction:not(:disabled)').waitFor({state:'visible',timeout:15000});
      const actual=await action.textContent();
      console.log('COLD CAMPAIGN PAAL ACTION',JSON.stringify({actual,hud:await hud.textContent()}));
      assert.equal(actual,label);
      await action.click({timeout:12000});
    };
    const start=await diag();
    assert(start.position.distance<.01&&start.homeState.coupled&&start.campaign.next==='story:professor');
    await page.locator('#activityOpen').click();
    await page.locator('#activityBoard').waitFor({state:'visible'});
    assert.match(await page.locator('#featuredTitle').textContent(),/Fysikk utan dispensasjon/);
    await page.locator('#featuredStart').click();
    await map.waitFor({state:'visible'});
    await route('Skule');
    await page.locator('#navGo').click();
    await map.waitFor({state:'hidden'});
    const school=await drive('Skule');
    await page.locator('#activityOpen').click();
    await page.locator('#featuredStart').click();
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyPrompt').textContent(),/dispensasjon frå tyngdekrafta/);
    await panel.getByRole('button',{name:'Start oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    await act('Hent forsøksutstyret');
    await page.waitForFunction(()=>window.__roadRun('chapterCargo')?.kind==='boxes'&&window.__roadRun('chapterCargo')?.visible,null,{timeout:15000});
    const store=await drive('Byggjevarehuset');
    await act('Start Balanselaboratoriet');
    await panel.waitFor({state:'visible',timeout:15000});
    const prompt=panel.locator('#storyPrompt'),first=await prompt.textContent();
    await panel.getByRole('button',{name:'Begge høgt bak',exact:true}).click();
    assert.equal(await prompt.textContent(),first);
    for(const answer of ['Ein på kvar side, lågt','For låg kulelast og dårleg stabilitet','Kontroller vekt, kulelast og sikring']){
      await panel.getByRole('button',{name:answer,exact:true}).click();
    }
    assert.match(await prompt.textContent(),/Oppgåva godkjend/);
    await panel.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    const home=await drive('Tanja sin heimebase','SafeHouse');
    assert.match(await hud.textContent(),/Rygg minst 2 m/i);
    assert(await action.isDisabled(),'Parking must not be approved before reversing');
    try{
      await page.evaluate(()=>window.__roadRun('bjarteManeuver','start'));
      await page.waitForFunction(()=>['done','blocked'].includes(window.__roadRun('bjarteManeuver')?.phase),null,{timeout:90000});
    }finally{
      console.log('COLD CAMPAIGN PAAL MANEUVER',JSON.stringify(await page.evaluate(()=>window.__roadRun('bjarteManeuver'))));
      await page.evaluate(()=>window.__roadRun('bjarteManeuver','clear'));
    }
    const parked=await page.evaluate(()=>window.__roadRun('reverseCheckpoint'));
    assert(parked.coupled&&parked.cargo==='boxes'&&parked.gear===-1&&parked.reversed>=2&&parked.gap<3&&Math.abs(parked.speed)<.12&&Math.abs(parked.angle)<.28,JSON.stringify(parked));
    await act('Godkjenn rygging');
    const returned=await drive('Skule');
    assert.deepEqual(await cargo(),{kind:'boxes',visible:true});
    await act('Lever forsøksutstyret');
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyTitle').textContent(),/Fysikk utan dispensasjon/);
    assert.match(await result.locator('#storyPrompt').textContent(),/Fysikken er nøgd/);
    assert(await result.getByRole('button',{name:/Neste kapittel.*Gunnar Gaupen/}).isVisible());
    await result.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    await result.waitFor({state:'hidden'});
    const end=await diag();
    assert(end.cityProgress.completed['story:professor']===1&&end.cityProgress.stars['story:professor']>=1&&!end.cityActivity&&end.homeState.coupled);
    assert.deepEqual(await cargo(),{kind:null,visible:false});
    console.log('COLD CAMPAIGN PAAL CHAPTER COMPLETE',JSON.stringify({school:school.distance,store:store.distance,home:home.distance,returned:returned.distance,parked,stars:end.cityProgress.stars['story:professor'],previousChaptersSeeded:12,noPoseWrites:true}));
}

async function playCamillaCheckpoint(page){
    const diag=()=>page.evaluate(()=>window.lightningDiagnostics());
    const cargo=()=>page.evaluate(()=>window.__roadRun('chapterCargo'));
    const waitCargo=async(kind)=>{
      try{await page.waitForFunction(k=>{const v=window.__roadRun('chapterCargo');return v.kind===k&&v.visible;},kind,{timeout:15000});}
      finally{console.log('COLD CAMPAIGN CAMILLA CARGO',JSON.stringify({expected:kind,cargo:await cargo()}));}
    };
    const map=page.locator('#cityMap'),panel=page.locator('#storyPanel');
    const route=(name)=>page.waitForFunction(n=>window.lightningDiagnostics().navigation.goal===n,name,{timeout:15000});
    const drive=async(name)=>{await route(name);return driveChapterLeg(page,'Camilla',name,385000,20);};
    const act=async label=>{
      const b=page.locator('#activityAction:not(:disabled)');
      await b.waitFor({state:'visible',timeout:15000});
      const actual=await b.textContent();
      console.log('COLD CAMPAIGN CAMILLA ACTION',JSON.stringify({actual,hud:await page.locator('#activityHud').textContent()}));
      assert.equal(actual,label);
      await b.click({timeout:12000});
    };
    const start=await diag();
    assert(start.position.distance<.01&&start.homeState.coupled&&start.campaign.next==='story:camilla');
    const returnFixture=process.env.GTANJA_CAMILLA_RETURN_FIXTURE==='1';
    let campsite={distance:null},poles={distance:null},mattress={distance:null};
    if(returnFixture){
      const staged=await page.evaluate(()=>window.__roadRun('camillaReturnCheckpoint'));
      assert(staged?.kind==='wood'&&staged.next==='Møbelbutikken'&&staged.coupled,JSON.stringify(staged));
      await waitCargo('wood');
    }else{
      await page.locator('#activityOpen').click();
      await page.locator('#activityBoard').waitFor({state:'visible'});
      assert.match(await page.locator('#featuredTitle').textContent(),/Teltstonga som vart flaggstong/);
      await page.locator('#featuredStart').click();
      await map.waitFor({state:'visible'});
      await route('Campingplassen');
      await page.locator('#navGo').click();
      await map.waitFor({state:'hidden'});
      campsite=await drive('Campingplassen');
      await page.locator('#activityOpen').click();
      await page.locator('#featuredStart').click();
      await panel.waitFor({state:'visible',timeout:15000});
      assert.match(await panel.locator('#storyPrompt').textContent(),/kommunal flaggstong/);
      await panel.getByRole('button',{name:'Start oppdraget',exact:true}).click();
      await panel.waitFor({state:'hidden'});
      await act('Hent teltutstyret');
      await route('PimpMyTrailer');
      await waitCargo('wood');
      poles=await drive('PimpMyTrailer');
      await act('Ta med teltstengene');
      await route('Møbelbutikken');
      await waitCargo('wood');
      mattress=await drive('Møbelbutikken');
    }
    await act('Hent madrassen');
    await route('Campingplassen');
    await waitCargo('boxes');
    const returned=await drive('Campingplassen');
    await act('Start Campingbygging');
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyTitle').textContent(),/Campingbygging/);
    const prompt=panel.locator('#storyPrompt'),first=await prompt.textContent();
    await panel.getByRole('button',{name:'Teltduk laus i vinden',exact:true}).click();
    assert.equal(await prompt.textContent(),first);
    for(const answer of ['Stabilt underlag/madrass','Monterte teltstenger','Fest teltduken og kontroller oppsettet']){
      await panel.getByRole('button',{name:answer,exact:true}).click();
    }
    assert.match(await prompt.textContent(),/Oppgåva godkjend/);
    await panel.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyTitle').textContent(),/Teltstonga som vart flaggstong/);
    assert.match(await result.locator('#storyPrompt').textContent(),/fyrste overnattingsgjestekonsept/);
    assert(await result.getByRole('button',{name:/Neste kapittel.*Professor Pål/}).isVisible());
    await result.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    await result.waitFor({state:'hidden'});
    const end=await diag();
    assert(end.cityProgress.completed['story:camilla']===1&&end.cityProgress.stars['story:camilla']>=1&&!end.cityActivity&&end.homeState.coupled);
    assert.deepEqual(await cargo(),{kind:null,visible:false});
    console.log('COLD CAMPAIGN CAMILLA CHAPTER COMPLETE',JSON.stringify({campsite:campsite.distance,poles:poles.distance,mattress:mattress.distance,returned:returned.distance,releases:{outbound:!!poles.usedLocalRelease,inbound:!!returned.usedLocalRelease},stars:end.cityProgress.stars['story:camilla'],wrongChoices:1,previousChaptersSeeded:11,noPoseWrites:!returnFixture,...(returnFixture?{testPlacementBeforeMadrass:true,noFurtherPoseWrites:true}:{})}));
}

async function playFrodeCheckpoint(page){
    const diag=()=>page.evaluate(()=>window.lightningDiagnostics());
    const cargo=()=>page.evaluate(()=>window.__roadRun('chapterCargo'));
    const map=page.locator('#cityMap'),panel=page.locator('#storyPanel');
    const go=async name=>{
      await page.waitForFunction(n=>window.lightningDiagnostics().navigation.goal===n,name,{timeout:15000});
      return driveChapterLeg(page,'Frode',name,385000,20);
    };
    const act=async label=>{
      const b=page.locator('#activityAction:not(:disabled)');
      await b.waitFor({state:'visible',timeout:17000});
      const text=await b.textContent();
      console.log('COLD CAMPAIGN FRODE ACTION',JSON.stringify({text,hud:await page.locator('#activityHud').textContent()}));
      assert.equal(text,label);
      await b.click({timeout:12000});
    };
    const start=await diag();
    assert(start.position.distance<.01&&start.homeState.coupled&&start.campaign.next==='story:frode');
    await page.locator('#activityOpen').click();
    await page.locator('#activityBoard').waitFor({state:'visible'});
    assert.match(await page.locator('#featuredTitle').textContent(),/Fisken som vaks/);
    await page.locator('#featuredStart').click();
    await map.waitFor({state:'visible'});
    await page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='Hamna');
    await page.locator('#navGo').click();
    await map.waitFor({state:'hidden'});
    const dock=await go('Hamna');
    await page.locator('#activityOpen').click();
    await page.locator('#featuredStart').click();
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyPrompt').textContent(),/Fisken var så stor/);
    await panel.getByRole('button',{name:'Start oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    await act('Start Fangstkontroll');
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyTitle').textContent(),/Fangstkontroll/);
    const prompt=panel.locator('#storyPrompt'),first=await prompt.textContent();
    await panel.getByRole('button',{name:'Alt på eitt hjørne',exact:true}).click();
    assert.equal(await prompt.textContent(),first);
    for(const answer of ['Den tyngste kassa','Sikra kassar og eigna stropp','At lok og last er sikra']){
      await panel.getByRole('button',{name:answer,exact:true}).click();
    }
    assert.match(await prompt.textContent(),/Oppgåva godkjend/);
    await panel.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    await page.waitForFunction(()=>window.__roadRun('chapterCargo')?.kind==='boxes'&&window.__roadRun('chapterCargo')?.visible,null,{timeout:15000});
    const loaded=await diag();
    assert(Math.hypot(loaded.position.x-dock.x,loaded.position.z-dock.z)<.18);
    const handoff=await go('Vaffelstova');
    assert.deepEqual(await cargo(),{kind:'boxes',visible:true});
    await act('Lever fiskekassane');
    await page.waitForFunction(()=>!window.__roadRun('chapterCargo')?.kind&&!window.__roadRun('chapterCargo')?.visible,null,{timeout:15000});
    const back=await go('Hamna');
    await act('Høyr forklaringa');
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyTitle').textContent(),/Fisken som vaks/);
    assert.match(await result.locator('#storyPrompt').textContent(),/større fisk før me målte han/);
    assert(await result.getByRole('button',{name:/Neste kapittel.*Sykkel-Svein/}).isVisible());
    await result.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    await result.waitFor({state:'hidden'});
    const end=await diag();
    assert(end.cityProgress.completed['story:frode']===1&&end.cityProgress.stars['story:frode']>=1&&!end.cityActivity&&end.homeState.coupled);
    assert.deepEqual(await cargo(),{kind:null,visible:false});
    console.log('COLD CAMPAIGN FRODE CHAPTER COMPLETE',JSON.stringify({dock:dock.distance,handoff:handoff.distance,back:back.distance,stars:end.cityProgress.stars['story:frode'],wrongChoices:1,previousChaptersSeeded:8,noPoseWrites:true}));
}

async function playSisselCheckpoint(page){
    const diag=()=>page.evaluate(()=>window.lightningDiagnostics());
    const cargo=()=>page.evaluate(()=>window.__roadRun('chapterCargo'));
    const map=page.locator('#cityMap'),panel=page.locator('#storyPanel'),hud=page.locator('#activityHud');
    const route=(name)=>page.waitForFunction(n=>window.lightningDiagnostics().navigation.goal===n,name,{timeout:15000});
    const drive=async(name)=>{await route(name);return driveChapterLeg(page,'Sissel',name,385000,20);};
    const act=async(expected,text)=>{
      const button=page.locator('#activityAction:not(:disabled)');
      await button.waitFor({state:'visible',timeout:18000});
      console.log('COLD CAMPAIGN SISSEL ACTION',JSON.stringify({hud:await hud.textContent(),button:await button.textContent()}));
      assert.match(await hud.textContent(),expected);
      if(text)assert.match(await button.textContent(),text);
      await button.click({timeout:15000});
    };
    const start=await diag();
    assert(start.position.distance<.01&&start.homeState.coupled&&start.campaign.next==='story:sladre');
    await page.locator('#activityOpen').click();
    await page.locator('#activityBoard').waitFor({state:'visible'});
    assert.match(await page.locator('#featuredTitle').textContent(),/Rykte på hjul/);
    assert.match(await page.locator('#featuredInfo').textContent(),/Sladre-Sissel.*Vaffelstova/);
    await page.locator('#featuredStart').click();
    await map.waitFor({state:'visible'});
    await route('Vaffelstova');
    await page.locator('#navGo').click();
    await map.waitFor({state:'hidden'});
    const hear=await drive('Vaffelstova');
    await page.locator('#activityOpen').click();
    await page.locator('#featuredStart').click();
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyPrompt').textContent(),/Ei kjelde|Eg har ei kjelde/);
    await panel.getByRole('button',{name:'Start oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    await act(/Høyr ryktet/i);
    const facts=await drive('Bensinstasjonen');
    await act(/Faktajakt|Sjekk fakta/i,/Start Faktajakt/i);
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyTitle').textContent(),/Faktajakt/);
    const prompt=panel.locator('#storyPrompt');
    const first=await prompt.textContent();
    await panel.getByRole('button',{name:'Eit rykte på Benzen',exact:true}).click();
    assert.equal(await prompt.textContent(),first);
    for(const answer of ['Eit offisielt vedtak','Berre gata er stengd','Sissel og dei som høyrde ryktet']){
      await panel.getByRole('button',{name:answer,exact:true}).click();
    }
    assert.match(await prompt.textContent(),/Oppgåva godkjend/);
    await panel.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    const papers=await drive('Rådhuset');
    await act(/Hent dokumentasjon/i);
    await page.waitForFunction(()=>window.__roadRun('chapterCargo')?.kind==='boxes'&&window.__roadRun('chapterCargo')?.visible,null,{timeout:15000});
    const loaded=await diag();
    assert(Math.hypot(loaded.position.x-papers.x,loaded.position.z-papers.z)<.18);
    const report=await drive('Vaffelstova');
    assert.deepEqual(await cargo(),{kind:'boxes',visible:true});
    await act(/Lever sanninga/i);
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyTitle').textContent(),/Rykte på hjul/);
    assert.match(await result.locator('#storyPrompt').textContent(),/Sissel: Eg skal fortelja/);
    assert(await result.getByRole('button',{name:/Neste kapittel.*Fiskar-Frode/}).isVisible());
    await result.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    await result.waitFor({state:'hidden'});
    const end=await diag();
    assert(end.cityProgress.completed['story:sladre']===1&&end.cityProgress.stars['story:sladre']>=1&&!end.cityActivity&&end.homeState.coupled);
    assert.deepEqual(await cargo(),{kind:null,visible:false});
    console.log('COLD CAMPAIGN SISSEL CHAPTER COMPLETE',JSON.stringify({hear:hear.distance,facts:facts.distance,papers:papers.distance,report:report.distance,stars:end.cityProgress.stars['story:sladre'],wrongChoices:1,previousChaptersSeeded:7,noPoseWrites:true}));
}

async function reachBjarteReverseFromCheckpoint(page){
    const diag=()=>page.evaluate(()=>window.lightningDiagnostics());
    const state=await diag();
    assert(state.homeState.coupled&&state.position.distance<.01&&Math.abs(state.position.speed)<.03);
    await page.locator('#activityOpen').click();
    await page.locator('#activityBoard').waitFor({state:'visible'});
    assert.match(await page.locator('#featuredTitle').textContent(),/Eksperten tek feil/);
    assert.match(await page.locator('#featuredInfo').textContent(),/Betrevitar-Bjarte.*StropShop/);
    await page.locator('#featuredStart').click();
    const map=page.locator('#cityMap');
    await map.waitFor({state:'visible'});
    await page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='StropShop');
    await page.locator('#navGo').click();
    await map.waitFor({state:'hidden'});
    const shop=await driveChapterLeg(page,'Bjarte','StropShop',385000,20);
    await page.locator('#activityOpen').click();
    await page.locator('#featuredStart').click();
    const panel=page.locator('#storyPanel');
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyPrompt').textContent(),/aldri rygga med hengar/);
    await panel.getByRole('button',{name:'Start oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    await page.locator('#activityAction:not(:disabled)').click({timeout:15000});
    await panel.waitFor({state:'visible',timeout:15000});
    assert.match(await panel.locator('#storyTitle').textContent(),/Presisjonsbrief/);
    for(const name of ['Sjekk fri plass og sikt','Stopp og rett opp ved å køyra fram']){
      await panel.getByRole('button',{name,exact:true}).click();
    }
    assert.match(await panel.locator('#storyPrompt').textContent(),/Oppgåva godkjend/);
    await panel.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
    await panel.waitFor({state:'hidden'});
    try{
      await page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='SafeHouse'&&window.__roadRun('chapterCargo').visible,null,{timeout:15000});
    }finally{
      console.log('COLD CAMPAIGN BJARTE BRIEF HANDOFF',JSON.stringify(await page.evaluate(()=>({
        goal:window.lightningDiagnostics().navigation.goal,
        cargo:window.__roadRun('chapterCargo'),target:window.__roadRun('reverseCheckpoint')
      }))));
    }
    const loaded=await diag();
    assert(Math.hypot(loaded.position.x-shop.x,loaded.position.z-shop.z)<.18);
    const home=await driveChapterLeg(page,'Bjarte','Tanja sin heimebase',385000,20);
    const reverse=await page.evaluate(()=>window.__roadRun('reverseCheckpoint'));
    assert(reverse?.kind==='reverse'&&reverse.reversed>=0&&reverse.reversed<2&&reverse.coupled&&reverse.cargo==='boxes',JSON.stringify(reverse));
    const hud=page.locator('#activityHud');
    await hud.waitFor({state:'visible',timeout:15000});
    assert.match(await hud.textContent(),/Rygg minst 2 m/i);
    assert(await page.locator('#activityAction').isDisabled(),'Parking cannot be approved without the reverse step');
    console.log('COLD CAMPAIGN BJARTE REVERSE CHECKPOINT',JSON.stringify({shop:shop.distance,home:home.distance,reverse,previousChaptersSeeded:6,noPoseWrites:true}));
    const st=()=>page.evaluate(()=>window.__roadRun('reverseCheckpoint'));
    const action=page.locator('#activityAction');
    try{
      await page.evaluate(()=>window.__roadRun('bjarteManeuver','start'));
      await page.waitForFunction(()=>['done','blocked'].includes(window.__roadRun('bjarteManeuver')?.phase),null,{timeout:90000});
    }finally{
      console.log('COLD CAMPAIGN BJARTE MANEUVER',JSON.stringify(await page.evaluate(()=>window.__roadRun('bjarteManeuver'))));
      await page.evaluate(()=>window.__roadRun('bjarteManeuver','clear'));
    }
    const parked=await st();
    assert(parked.coupled&&parked.cargo==='boxes'&&parked.gear===-1&&parked.reversed>=2&&parked.gap<3&&Math.abs(parked.speed)<.12&&Math.abs(parked.angle)<.28,JSON.stringify(parked));
    assert.match(await action.textContent(),/Godkjenn rygging/i);
    await action.click({timeout:12000});
    await page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='StropShop',null,{timeout:15000});
    const delivered=await driveChapterLeg(page,'Bjarte','StropShop',385000,20);
    assert.deepEqual(await page.evaluate(()=>window.__roadRun('chapterCargo')),{kind:'boxes',visible:true});
    assert.match(await action.textContent(),/^Lever stroppesettet$/i);
    assert.match(await hud.textContent(),/Lever stroppesettet/i);
    await action.click({timeout:12000});
    const result=page.locator('#storyPanel[data-phase=complete]');
    await result.waitFor({state:'visible',timeout:15000});
    assert.match(await result.locator('#storyTitle').textContent(),/Eksperten tek feil/);
    assert.match(await result.locator('#storyPrompt').textContent(),/akkurat slik eg hadde tenkt/);
    assert(await result.getByRole('button',{name:/Neste kapittel.*Sladre-Sissel/}).isVisible());
    await result.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}).click();
    await result.waitFor({state:'hidden'});
    const end=await diag();
    assert(end.cityProgress.completed['story:bjarte']===1&&end.cityProgress.stars['story:bjarte']>=1&&!end.cityActivity&&end.homeState.coupled);
    assert.deepEqual(await page.evaluate(()=>window.__roadRun('chapterCargo')),{kind:null,visible:false});
    console.log('COLD CAMPAIGN BJARTE CHAPTER COMPLETE',JSON.stringify({out:shop.distance,home:home.distance,return:delivered.distance,reverse:parked,stars:end.cityProgress.stars['story:bjarte'],previousChaptersSeeded:6,noPoseWrites:true}));
}

try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check(process.env.GTANJA_LOAD_PAD==='1'?'Heile TanjaTetris med berre kontrollar':'Samanhengande køyring i fleire delar av kartet', '/christmas-preview.html', '/preview-ow3/weltbau.html',
    {viewport:process.env.GTANJA_TV_LAYOUT==='1'?{width:1280,height:720}:{width:690,height:400},hasTouch:process.env.GTANJA_LOAD_PAD_MIXED==='1'}, async page=>{
      if(process.env.GTANJA_LOAD_PAD==='1')return testLoadPad(page);
      if(process.env.GTANJA_PHONE_PAD==='1')return testPhoneMapPad(page);
      if(process.env.GTANJA_PAD_ONLY==='1'){
        const run=(act,value)=>page.evaluate(([a,v])=>window.__dualPad(a,v),[act,value]);
        const status=()=>run('state');
        const waitReady=async n=>page.waitForFunction(value=>window.__dualPad('state').index===value,n);
        await run('begin');
        await waitReady(0);
        await run('confirm',1); // Xbox A, no click.
        await page.locator('#titleScreen').waitFor({state:'hidden',timeout:12000});
        await run('confirm',0);
        await page.waitForFunction(()=>!window.__dualPad('state').lock);
        await run('accelerate',.8);
        await page.waitForFunction(()=>window.__dualPad('state').speed>1,null,{timeout:20000});
        assert.match((await status()).label,/XBOX · RB: Handbrems · Meny: Pause/);
        await run('unplug');
        await page.locator('#settings').waitFor({state:'visible',timeout:9000});
        const stopped=await status();
        assert(stopped.paused&&stopped.speed===0);
        await waitReady(1);
        await page.waitForFunction(()=>window.__dualPad('state').label.includes('PLAYSTATION'));
        await run('back',1); // DualSense circle, deliberately still holding R2.
        await page.locator('#settings').waitFor({state:'hidden',timeout:9000});
        await run('back',0);
        await page.waitForFunction(()=>!window.__dualPad('state').paused);
        const blocked=await status();
        assert(blocked.lock&&blocked.gas===0&&blocked.speed===0);
        await run('accelerate',0);
        await page.waitForFunction(()=>!window.__dualPad('state').lock);
        await run('accelerate',.8);
        await page.waitForFunction(()=>window.__dualPad('state').speed>.5,null,{timeout:12000});
        await run('accelerate',0);
        console.log('PASS from title by Xbox A, pause on unplug despite DualSense spare, neutral-reconnect interlock',JSON.stringify(await status()));
        return;
      }
      await page.locator('#titleContinue').click({noWaitAfter:true,timeout:90000});
      await page.waitForFunction(()=>window.lightningDiagnostics().homeState.coupled);
      if(process.env.GTANJA_ROLF_FROM_CHECKPOINT==='1')return playRolfCheckpoint(page);
      if(process.env.GTANJA_ELK_FROM_CHECKPOINT==='1')return playElkCheckpoint(page);
      if(process.env.GTANJA_MAYOR_FROM_CHECKPOINT==='1')return playMayorCheckpoint(page);
      if(process.env.GTANJA_KNUT_FROM_CHECKPOINT==='1')return playKnutCheckpoint(page);
      if(process.env.GTANJA_TRINE_FROM_CHECKPOINT==='1')return playTrineCheckpoint(page);
      if(process.env.GTANJA_TOMMY_FROM_CHECKPOINT==='1')return playTommyCheckpoint(page);
      if(process.env.GTANJA_GUNNAR_FROM_CHECKPOINT==='1')return reachGunnarBirCheckpoint(page);
      if(process.env.GTANJA_PROFESSOR_FROM_CHECKPOINT==='1')return playProfessorCheckpoint(page);
      if(process.env.GTANJA_CAMILLA_FROM_CHECKPOINT==='1')return playCamillaCheckpoint(page);
      if(process.env.GTANJA_TOR_FROM_CHECKPOINT==='1')return playDeliveryCheckpoint(page,deliveryCheckpoint.tor);
      if(process.env.GTANJA_SVEIN_FROM_CHECKPOINT==='1')return playDeliveryCheckpoint(page,deliveryCheckpoint.svein);
      if(process.env.GTANJA_FRODE_FROM_CHECKPOINT==='1')return playFrodeCheckpoint(page);
      if(process.env.GTANJA_SISSEL_FROM_CHECKPOINT==='1')return playSisselCheckpoint(page);
      if(process.env.GTANJA_BJARTE_FROM_CHECKPOINT==='1')return reachBjarteReverseFromCheckpoint(page);
      if(process.env.GTANJA_NILS_FROM_CHECKPOINT==='1')return playDeliveryCheckpoint(page,deliveryCheckpoint.nils);
      if(process.env.GTANJA_PETRA_FROM_CHECKPOINT==='1')return playDeliveryCheckpoint(page,deliveryCheckpoint.petra);
      if(process.env.GTANJA_PER_FROM_CHECKPOINT==='1'){
        const opened=await page.evaluate(()=>window.lightningDiagnostics());
        assert(opened.homeState.coupled&&opened.position.distance<.01&&Math.abs(opened.position.speed)<.03);
        await page.locator('#activityOpen').click();
        await page.locator('#activityBoard').waitFor({state:'visible',timeout:15000});
        assert.match(await page.locator('#featuredTitle').textContent(),/Grillrista som forsvann/i);
        assert.match(await page.locator('#featuredInfo').textContent(),/Pratesjuke Per.*Bensinstasjonen/i);
        const clickAction=async(label,expected)=>{
          try{
            const action=page.locator('#activityAction:not(:disabled)');
            if(expected){
              await action.waitFor({state:'visible',timeout:12000});
              const hud=await page.locator('#activityHud').textContent();
              assert.match(hud,expected);
            }
            await action.click({timeout:12000});
          }catch(e){console.error('CHECKPOINT CAMPAIGN ACTION BLOCKED',label,await page.locator('#activityHud').textContent());throw e}
        };
        await playPerConversation(page,opened.position,385000,clickAction,true);
        const nextVigdis=process.env.GTANJA_NEXT_VIGDIS==='1';
        if(process.env.GTANJA_PER_FINISH==='1'||nextVigdis)await finishPerChapter(page,clickAction,385000,nextVigdis);
        if(nextVigdis)await finishVigdis(page,clickAction,385000,true);
        return;
      }
      if(process.env.GTANJA_COLD_CAMPAIGN==='1'){
        // Budget wall-clock separately from game physics: software rendering speed varies by CI runner.
        const legTimeout=Number(process.env.COLD_DRIVE_LEG_MS??250000);
        assert(Number.isFinite(legTimeout)&&legTimeout>=250000&&legTimeout<=420000);
        const started=await page.evaluate(()=>window.lightningDiagnostics());
        assert(started.homeState.coupled&&started.position.speed===0&&started.position.distance<.01);
        // Use the visible campaign card to get a route from the natural SafeHouse spawn.
        // Do not call the legacy road fixture's prepare action or reset the rig.
        await page.locator('#activityOpen').click();
        await page.locator('#activityBoard').waitFor({state:'visible'});
        await page.locator('#featuredStart').click();
        await page.locator('#cityMap').waitFor({state:'visible'});
        await page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='BIR');
        await page.locator('#navGo').click();
        await page.locator('#cityMap').waitFor({state:'hidden'});
        const begin=await page.evaluate(()=>window.__roadRun('begin'));
        assert(begin?.label==='BIR'&&begin.total>100&&Math.hypot(begin.x-started.position.x,begin.z-started.position.z)<.15,JSON.stringify(begin));
        try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:legTimeout});}
        finally{console.log('COLD CAMPAIGN APPROACH',JSON.stringify(await page.evaluate(()=>window.__roadRun('status'))))}
        const end=await page.evaluate(()=>window.__roadRun('status'));
        assert(end.distance>100&&end.arrival<=7.2&&end.jump<5&&end.coupled&&Math.abs(end.speed)<.12);
        const checkBirFeePriority=process.env.COLD_BIR_FEE_PRIORITY==='1';
        if(checkBirFeePriority){
          const gate=page.locator('#birFeeChoices button:not(:disabled)').first();
          await gate.waitFor({state:'visible',timeout:10000});
          await gate.click({trial:true,timeout:10000}); // A real player could chat here when no mission action is ready.
          console.log('COLD CAMPAIGN GATE CHAT AVAILABLE',JSON.stringify({distance:end.arrival,focus:await page.locator('body').getAttribute('data-mission-focus')}));
        }
        await page.locator('#activityOpen').click();
        await page.locator('#featuredStart').click();
        await page.locator('#storyPanel').waitFor({state:'visible'});
        await page.waitForFunction(()=>window.lightningDiagnostics().cityActivity==='story:berit');
        assert.match(await page.locator('#storyTitle').textContent(),/Sorteringsdebut/i);
        console.log('COLD CAMPAIGN PASSED natural SafeHouse spawn, no pose writes, BIR first chapter opened',JSON.stringify({distance:end.distance,arrival:end.arrival,jump:end.jump}));
        if(process.env.COLD_CAMPAIGN_PICKUP==='1'){
          const clickCampaignAction=async(stage,expected)=>{
            const action=page.locator('#activityAction:not(:disabled)');
            try{
              if(expected){
                await action.waitFor({state:'visible',timeout:12000});
                assert.match(await page.locator('#activityHud').textContent(),expected);
              }
              await action.click({timeout:12000});
            }
            catch(error){
              const hud=await page.evaluate(()=>{
                const state=window.lightningDiagnostics(), panel=document.querySelector('#activityHud'), button=document.querySelector('#activityAction');
                const trace=[];
                for(let q=button;q;q=q.parentElement){
                  const css=getComputedStyle(q),r=q.getBoundingClientRect();
                  trace.push({id:q.id,tag:q.tagName,hidden:q.hidden,display:css.display,visibility:css.visibility,overflow:css.overflowY,rect:[r.x,r.y,r.width,r.height]});
                }
                return {cityActivity:state.cityActivity,journey:state.journey,navigation:state.navigation,position:state.position,phase:panel?.dataset.phase,action:panel?.dataset.action,
                  mission:panel?.textContent,notice:document.querySelector('#notice')?.textContent,
                  fee:!document.querySelector('#birFeePanel')?.hidden,buttonDisabled:button?.disabled,bodyClass:document.body.className,trace};
              });
              console.error('COLD CAMPAIGN ACTION BLOCKED',stage,JSON.stringify(hud));
              throw error;
            }
          };
          await page.locator('#storyChoices button').first().click();
          await page.locator('#storyPanel').waitFor({state:'hidden'});
          const observedGateFocus=!checkBirFeePriority||await page.waitForFunction(()=>{
            const hud=document.querySelector('#activityHud'),fee=document.querySelector('#birFeePanel');
            return document.body.dataset.missionFocus==='city'&&fee&&!fee.hidden&&hud?.dataset.phase==='ready';
          },null,{timeout:8000}).then(()=>true,()=>false);
          await clickCampaignAction('BIR quiz');
          await page.locator('#storyPanel').waitFor({state:'visible'});
          if(checkBirFeePriority){
            assert(observedGateFocus,'The quiz must be available at the same stop as the optional gate conversation');
            await page.waitForFunction(()=>document.querySelector('#storyPrompt')?.textContent.startsWith('1/3'),null,{timeout:10000});
            console.log('COLD CAMPAIGN GATE-TO-QUIZ PASSED via a normal visible click');
          }
          for(const index of [1,2,3])await page.locator('#storyChoices button:nth-of-type('+index+')').click();
          assert.match(await page.locator('#storyPrompt').textContent(),/Oppgåva godkjend/);
          await page.locator('#storyChoices button').first().click();
          await page.locator('#storyPanel').waitFor({state:'hidden'});
          await page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='Ombruksbutikken',null,{timeout:15000});
          const pickup=await page.evaluate(()=>window.__roadRun('begin'));
          assert(pickup?.label==='Ombruksbutikken'&&pickup.total>50,JSON.stringify(pickup));
          assert(Math.hypot(pickup.x-end.x,pickup.z-end.z)<.15,'Chapter UI must not teleport the car');
          console.log('COLD CAMPAIGN PICKUP ROUTE',JSON.stringify({from:[pickup.x,pickup.z],length:pickup.total}));
          try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:legTimeout});}
          finally{console.log('COLD CAMPAIGN PICKUP APPROACH',JSON.stringify(await page.evaluate(()=>window.__roadRun('status'))))}
          const atShop=await page.evaluate(()=>window.__roadRun('status'));
          assert(atShop.distance>50&&atShop.arrival<=7.2&&atShop.jump<5&&atShop.coupled&&Math.abs(atShop.speed)<.12);
          await clickCampaignAction('Ombruksbutikken load workshop');
          await page.locator('#loadOverlay').waitFor({state:'visible'});
          await page.waitForFunction(()=>window.lightningDiagnostics().load.active==='ombruk');
          console.log('COLD CAMPAIGN PICKUP PASSED no pose writes, BIR quiz and shop load opened',JSON.stringify({first:end.distance,second:atShop.distance,arrival:atShop.arrival}));
          if(process.env.COLD_CAMPAIGN_LOADED_RETURN==='1'){
            const frame=await (await page.locator('#loadFrame').elementHandle()).contentFrame();
            assert(frame,'Ombruksbutikken workshop iframe');
            // Preserve one Gamepad API identity through city, workshop and city again.
            await playBeritWorkshop(page,frame,journeyPadID);
            const packed=await page.evaluate(()=>window.lightningDiagnostics());
            assert(Math.hypot(packed.position.x-atShop.x,packed.position.z-atShop.z)<.18,'Workshop return must not change driving position');
            assert(packed.homeState.coupled&&packed.load.cargo===3&&packed.load.mass===75&&packed.load.attached);
            await page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='BIR',null,{timeout:15000});
            await page.evaluate(()=>window.__roadRun('bindNeutral'));
            try{
              await page.waitForFunction(id=>{const q=window.__roadRun('handoff');return q.focus&&!q.panel&&!q.paused&&!q.lock&&q.device===id&&q.neutralPolls>=4},journeyPadID,{timeout:10000});
            }finally{console.log('COLD CAMPAIGN DRIVE HANDOFF',JSON.stringify(await page.evaluate(()=>window.__roadRun('handoff'))))}
            const loaded=await page.evaluate(()=>window.__roadRun('loaded'));
            assert(loaded?.label==='BIR'&&loaded.total>400,JSON.stringify(loaded));
            assert(Math.hypot(loaded.x-atShop.x,loaded.z-atShop.z)<.18,'Loaded route must begin at the original workshop position');
            console.log('COLD CAMPAIGN LOADED RETURN ROUTE',JSON.stringify({distance:loaded.total,cargo:packed.load.cargo,mass:packed.load.mass}));
            try{
              await page.waitForFunction(()=>window.__roadRun('status')?.distance>.35,null,{timeout:15000});
              await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:legTimeout});
            }finally{
              console.log('COLD CAMPAIGN LOADED RETURN APPROACH',JSON.stringify(await page.evaluate(()=>window.__roadRun('status'))));
              console.log('COLD CAMPAIGN LOADED DRIVE INPUT',JSON.stringify(await page.evaluate(()=>window.__roadRun('handoff'))));
            }
            const returned=await page.evaluate(()=>window.__roadRun('status'));
            const atBir=await page.evaluate(()=>window.lightningDiagnostics());
            assert(returned.distance>400&&returned.arrival<=7.2&&returned.jump<5&&returned.coupled&&Math.abs(returned.speed)<.12,JSON.stringify(returned));
            assert(atBir.cityActivity==='story:berit'&&atBir.load.step===2&&atBir.load.cargo===3&&atBir.load.mass===75&&atBir.load.attached,JSON.stringify(atBir.load));
            console.log('COLD CAMPAIGN LOADED RETURN PASSED',JSON.stringify({first:end.distance,outbound:atShop.distance,loaded:returned.distance,arrival:returned.arrival,cargo:atBir.load.cargo,mass:atBir.load.mass}));
            if(process.env.COLD_CAMPAIGN_GATE_AND_SORT==='1'){
              const gate0=await page.evaluate(()=>window.__roadRun('gateState'));
              assert.equal(gate0.entries,0);
              const entry=await page.evaluate(()=>window.__roadRun('enterGate'));
              assert(entry?.total>10&&Math.hypot(entry.x-returned.x,entry.z-returned.z)<.15,'Gate driving starts at the loaded arrival pose');
              try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:65000});}
              finally{console.log('COLD CAMPAIGN GATE APPROACH',JSON.stringify(await page.evaluate(()=>window.__roadRun('gateState'))))}
              const inside=await page.evaluate(()=>window.__roadRun('gateState'));
              assert(inside.phase==='inside'&&inside.entries===1&&inside.carPublic&&inside.trailerPublic&&inside.coupled&&inside.jump<5,JSON.stringify(inside));
              console.log('COLD CAMPAIGN GATE ENTRY PASSED',JSON.stringify(inside));
              const station=await page.evaluate(()=>window.__roadRun('station'));
              assert(station&&station.total>5,JSON.stringify(station));
              try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:85000});}
              finally{console.log('COLD CAMPAIGN FIRST STATION APPROACH',JSON.stringify(await page.evaluate(()=>window.__roadRun('status'))))}
              const atStation=await page.evaluate(()=>window.__roadRun('gateState'));
              assert(atStation.phase==='inside'&&atStation.carPublic&&atStation.trailerPublic&&atStation.coupled&&atStation.jump<5&&atStation.stationBay&&Math.abs(atStation.speed)<.12,JSON.stringify(atStation));
              const item=page.locator('#birDeliveryItems button[data-correct=true]:not(:disabled)').first();
              await item.click({timeout:15000});
              await page.waitForFunction(()=>window.lightningDiagnostics().load.cargo===2,null,{timeout:12000});
              console.log('COLD CAMPAIGN FIRST BIR SORT PASSED',JSON.stringify({station:station.label,remaining:2,distance:atStation.distance}));
              if(process.env.COLD_CAMPAIGN_COMPLETE_BERIT==='1'){
                const deliveries=[{station:station.label,remaining:2,distance:atStation.distance}];
                const itemBtn=page.locator('#birDeliveryItems button[data-correct=true]:not(:disabled)').first();
                for(const remaining of [1,0]){
                  const before=await page.evaluate(()=>window.lightningDiagnostics());
                  let driven=0;
                  if(!await itemBtn.isVisible()){
                    const next=await page.evaluate(()=>window.__roadRun('station'));
                    assert(next&&next.total>2&&Math.hypot(next.x-before.position.x,next.z-before.position.z)<.15,'Continue from the last delivery stop');
                    try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:95000});}
                    finally{console.log('COLD CAMPAIGN NEXT STATION APPROACH',JSON.stringify(await page.evaluate(()=>window.__roadRun('status'))))}
                    const halt=await page.evaluate(()=>window.__roadRun('gateState'));
                    assert(halt.entries===1&&halt.phase==='inside'&&halt.carPublic&&halt.trailerPublic&&halt.coupled&&halt.jump<5);
                    driven=halt.distance;
                  }
                  const label=await page.locator('#birDeliveryStatus').textContent();
                  await itemBtn.click({timeout:15000});
                  await page.waitForFunction(n=>window.lightningDiagnostics().load.cargo===n,remaining,{timeout:12000});
                  deliveries.push({station:label,remaining,distance:driven});
                  console.log('COLD CAMPAIGN BIR DELIVERY',JSON.stringify(deliveries.at(-1)));
                }
                const exitReady=()=>page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='BIR · Utgang',null,{timeout:6000});
                try{await exitReady();}
                catch(error){
                  if(error.name!=='TimeoutError')throw error;
                  const finish=page.getByRole('button',{name:'Fullfør levering',exact:true});
                  if(await finish.isVisible()){
                    try{await finish.click({timeout:5000});}
                    catch(clickError){if(clickError.name!=='TimeoutError')throw clickError;}
                  }
                  await exitReady();
                }
                console.log('COLD CAMPAIGN BIR EXIT ROUTE READY');
                const outside0=await page.evaluate(()=>window.__roadRun('gateState'));
                assert(outside0.phase==='inside'&&outside0.exits===0);
                const exit=await page.evaluate(()=>window.__roadRun('station'));
                assert(exit?.label==='BIR · Utgang'&&exit.total>8&&Math.hypot(exit.x-outside0.x,exit.z-outside0.z)<.15);
                try{
                  await page.waitForFunction(()=>{const q=window.__roadRun('gateState');return q.done||(q.exits===1&&Math.abs(q.speed)<.45&&!document.querySelector('#storyPanel').hidden);},null,{timeout:235000});
                }finally{console.log('COLD CAMPAIGN BIR EXIT APPROACH',JSON.stringify(await page.evaluate(()=>window.__roadRun('gateState'))))}
                const outside=await page.evaluate(()=>window.__roadRun('gateState'));
                assert.equal(outside.exits,1);assert(!outside.carPublic&&!outside.trailerPublic&&outside.coupled&&outside.jump<5);
                await page.locator('#storyPanel').waitFor({state:'visible',timeout:15000});
                assert.match(await page.locator('#storyTitle').textContent(),/Sorteringsdebut/);
                assert.match(await page.locator('#storySpeaker').textContent(),/OPPDRAG FULLFØRT/);
                assert.match(await page.locator('#storyPrompt').textContent(),/^Berit:.*sortera/);
                await page.evaluate(()=>window.__roadRun('clear'));
                await page.getByRole('button',{name:'Køyr vidare',exact:true}).click();
                await page.locator('#storyPanel').waitFor({state:'hidden'});
                const done=await page.evaluate(()=>window.lightningDiagnostics());
                assert(!done.cityActivity&&done.load.cargo===0&&done.homeState.coupled);
                console.log('COLD CAMPAIGN BERIT CHAPTER COMPLETE',JSON.stringify({deliveries,exits:outside.exits,path:outside.distance}));
                if(process.env.COLD_CAMPAIGN_RELOAD_AFTER_BERIT==='1'){
                  // Give the ordinary session loop time to persist the now-finished chapter and parked rig.
                  const parked=await page.evaluate(()=>window.lightningDiagnostics());
                  await page.waitForTimeout(3200);
                  await page.reload({waitUntil:'domcontentloaded'});
                  const title=page.locator('#titleContinue');
                  await title.waitFor({state:'visible',timeout:75000});
                  await title.click({timeout:90000});
                  await page.waitForFunction(()=>window.lightningDiagnostics().homeState.coupled,null,{timeout:45000});
                  const resumed=await page.evaluate(()=>window.lightningDiagnostics());
                  const drift=Math.hypot(resumed.position.x-parked.position.x,resumed.position.z-parked.position.z);
                  assert(drift<1.2&&!resumed.cityActivity&&resumed.load.cargo===0&&resumed.homeState.coupled,JSON.stringify({drift,activity:resumed.cityActivity,load:resumed.load}));
                  await page.locator('#activityOpen').click();
                  assert.match(await page.locator('#featuredTitle').textContent(),/Hagebonanza/i);
                  await page.locator('#activityClose').click();
                  console.log('COLD CAMPAIGN BERIT RELOAD PASSED',JSON.stringify({drift,cargo:resumed.load.cargo,coupled:true}));
                }
                if(process.env.COLD_CAMPAIGN_NEXT_CHAPTER==='1'){
                  await page.waitForFunction(()=>Math.abs(window.lightningDiagnostics().position.speed)<.12,null,{timeout:15000});
                  const from=await page.evaluate(()=>window.lightningDiagnostics());
                  await page.locator('#activityOpen').click();
                  await page.locator('#activityBoard').waitFor({state:'visible'});
                  assert.match(await page.locator('#featuredTitle').textContent(),/Hagebonanza/i);
                  assert.match(await page.locator('#featuredInfo').textContent(),/Kvist-Kari.*Hagesenteret/);
                  await page.locator('#featuredStart').click();
                  await page.locator('#cityMap').waitFor({state:'visible',timeout:15000});
                  await page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='Hagesenteret',null,{timeout:15000});
                  await page.locator('#navGo').click();
                  await page.locator('#cityMap').waitFor({state:'hidden'});
                  const garden=await page.evaluate(()=>window.__roadRun('begin'));
                  assert(garden?.label==='Hagesenteret'&&garden.total>50&&Math.hypot(garden.x-from.position.x,garden.z-from.position.z)<.15);
                  try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:legTimeout});}
                  finally{console.log('COLD CAMPAIGN KVIST APPROACH',JSON.stringify(await page.evaluate(()=>window.__roadRun('status'))))}
                  const arrived=await page.evaluate(()=>window.__roadRun('status'));
                  assert(arrived.distance>50&&arrived.arrival<=7.2&&arrived.jump<5&&arrived.coupled&&Math.abs(arrived.speed)<.12);
                  await page.locator('#activityOpen').click();
                  await page.locator('#featuredStart').click();
                  await page.locator('#storyPanel').waitFor({state:'visible',timeout:15000});
                  await page.waitForFunction(()=>window.lightningDiagnostics().cityActivity==='story:kvist',null,{timeout:15000});
                  assert.match(await page.locator('#storyTitle').textContent(),/Hagebonanza/i);
                  console.log('COLD CAMPAIGN KVIST CHAPTER OPENED',JSON.stringify({distance:arrived.distance,arrival:arrived.arrival,noPoseWrites:true}));
                  if(process.env.COLD_KVIST_WORKSHOP==='1'){
                    assert.match(await page.locator('#storyPrompt').textContent(),/^Kari:.*hekken/);
                    await page.getByRole('button',{name:'Start oppdraget',exact:true}).click();
                    await page.locator('#storyPanel').waitFor({state:'hidden'});
                    await clickCampaignAction('Hagesenteret load workshop');
                    await page.locator('#loadOverlay').waitFor({state:'visible',timeout:15000});
                    const frame=await (await page.locator('#loadFrame').elementHandle()).contentFrame();
                    assert(frame,'Hagesenteret workshop iframe');
                    await frame.waitForFunction(()=>!!window.gtanjaLoadPad&&window.loadDiagnostics?.()?.renderer,null,{timeout:45000});
                    assert.equal(new URL(frame.url()).searchParams.get('mission'),'garden');
                    assert.equal(new URL(frame.url()).searchParams.get('kind'),'job');
                    const garden=await page.evaluate(()=>window.lightningDiagnostics());
                    const drift=Math.hypot(garden.position.x-arrived.x,garden.position.z-arrived.z);
                    assert(garden.cityActivity==='story:kvist'&&garden.homeState.coupled&&drift<.18,JSON.stringify({drift,activity:garden.cityActivity}));
                    console.log('COLD CAMPAIGN KVIST WORKSHOP OPENED',JSON.stringify({mission:'garden',drift,coupled:true}));
                    if(process.env.COLD_KVIST_PACK==='1'){
                      const packed=await playGardenWorkshop(page,frame,journeyPadID);
                      assert(Math.hypot(packed.position.x-arrived.x,packed.position.z-arrived.z)<.18,'Garden workshop must not move the rig');
                      if(process.env.COLD_KVIST_HOME_QUIZ==='1'){
                        await page.waitForFunction(()=>['SafeHouse','Tanja sin heimebase'].includes(window.lightningDiagnostics().navigation.goal),null,{timeout:15000});
                        await page.evaluate(()=>window.__roadRun('bindNeutral'));
                        try{
                          await page.waitForFunction(id=>{const q=window.__roadRun('handoff');return q.focus&&!q.panel&&!q.paused&&!q.lock&&q.device===id&&q.neutralPolls>=4},journeyPadID,{timeout:12000});
                        }finally{console.log('COLD CAMPAIGN KVIST DRIVE HANDOFF',JSON.stringify(await page.evaluate(()=>window.__roadRun('handoff'))))}
                        const homeLeg=await page.evaluate(()=>window.__roadRun('loaded'));
                        assert(homeLeg?.total>40&&Math.hypot(homeLeg.x-packed.position.x,homeLeg.z-packed.position.z)<.18,JSON.stringify(homeLeg));
                        try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:legTimeout});}
                        finally{console.log('COLD CAMPAIGN KVIST HOME APPROACH',JSON.stringify(await page.evaluate(()=>window.__roadRun('status'))))}
                        const atHome=await page.evaluate(()=>window.__roadRun('status'));
                        assert(atHome.distance>40&&atHome.arrival<=7.2&&atHome.jump<5&&atHome.coupled&&Math.abs(atHome.speed)<.12);
                        await clickCampaignAction('Kvist-Kari’s load safety quiz');
                        const questions=page.locator('#storyPanel');
                        await questions.waitFor({state:'visible',timeout:15000});
                        assert.match(await page.locator('#storyTitle').textContent(),/Last og sikre/);
                        for(const answer of ['Tunge greiner','Jamnt mellom greinene','Nett og eigna sikring']){
                          await questions.getByRole('button',{name:answer,exact:true}).click();
                        }
                        assert.match(await page.locator('#storyPrompt').textContent(),/Oppgåva godkjend/);
                        await questions.getByRole('button',{name:'Fortset oppdraget',exact:true}).click();
                        await questions.waitFor({state:'hidden'});
                        await page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='BIR',null,{timeout:15000});
                        const next=await page.evaluate(()=>window.lightningDiagnostics());
                        assert(next.cityActivity==='story:kvist'&&next.load.cargo===4&&next.load.mass===123&&next.homeState.coupled&&Math.hypot(next.position.x-atHome.x,next.position.z-atHome.z)<.18);
                        console.log('COLD CAMPAIGN KVIST HOME QUIZ PASSED',JSON.stringify({distance:atHome.distance,arrival:atHome.arrival,cargo:4,mass:123}));
                        if(process.env.COLD_KVIST_COMPLETE==='1'){
                          const previousGate=await page.evaluate(()=>window.__roadRun('gateState'));
                          assert(!previousGate.carPublic&&!previousGate.trailerPublic&&previousGate.coupled);
                          const leg=await page.evaluate(()=>window.__roadRun('loaded'));
                          assert(leg?.label==='BIR'&&leg.total>50&&Math.hypot(leg.x-next.position.x,leg.z-next.position.z)<.18);
                          try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:legTimeout});}
                          finally{console.log('COLD CAMPAIGN KVIST BIR APPROACH',JSON.stringify(await page.evaluate(()=>window.__roadRun('gateState'))))}
                          const atBir=await page.evaluate(()=>window.__roadRun('gateState'));
                          assert(atBir.distance>50&&atBir.arrival<=7.2&&atBir.jump<5&&atBir.coupled&&Math.abs(atBir.speed)<.12);
                          const cargoNow=await page.evaluate(()=>window.lightningDiagnostics());
                          assert(cargoNow.load.cargo===4&&cargoNow.load.mass===123);
                          const entry=await page.evaluate(()=>window.__roadRun('enterGate'));
                          assert(entry?.total>10&&Math.hypot(entry.x-atBir.x,entry.z-atBir.z)<.18);
                          try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:75000});}
                          finally{console.log('COLD CAMPAIGN KVIST GATE ENTRY',JSON.stringify(await page.evaluate(()=>window.__roadRun('gateState'))))}
                          const inside=await page.evaluate(()=>window.__roadRun('gateState'));
                          assert(inside.phase==='inside'&&inside.entries===previousGate.entries+1&&inside.carPublic&&inside.trailerPublic&&inside.coupled&&inside.jump<5);
                          const delivered=[];
                          let currentStation=null;
                          for(const remaining of [3,2,1,0]){
                            const button=page.locator('#birDeliveryItems button[data-correct=true]:not(:disabled)').first();
                            if(!await button.isVisible()||currentStation===null){
                              const last=await page.evaluate(()=>window.lightningDiagnostics());
                              const stop=await page.evaluate(()=>window.__roadRun('station'));
                              assert(stop?.label&&['Stein','Hageavfall'].includes(stop.label)&&stop.total>2&&Math.hypot(stop.x-last.position.x,stop.z-last.position.z)<.18,JSON.stringify(stop));
                              try{await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:180000});}
                              finally{console.log('COLD CAMPAIGN KVIST STATION APPROACH',stop.label,JSON.stringify(await page.evaluate(()=>window.__roadRun('gateState'))))}
                              const bay=await page.evaluate(()=>window.__roadRun('gateState'));
                              assert(bay.stationBay&&bay.carPublic&&bay.trailerPublic&&bay.coupled&&bay.jump<5&&Math.abs(bay.speed)<.12);
                              currentStation=stop.label;
                            }
                            await button.waitFor({state:'visible',timeout:12000});
                            const cargo=await button.getAttribute('data-cargo-id');
                            assert(cargo&&(/^(soil|soil2)$/.test(cargo)?currentStation==='Stein':/^(twig|leaves)$/.test(cargo)&&currentStation==='Hageavfall'),JSON.stringify({cargo,currentStation}));
                            await button.click({timeout:12000});
                            await page.waitForFunction(n=>window.lightningDiagnostics().load.cargo===n,remaining,{timeout:12000});
                            delivered.push({cargo,station:currentStation,remaining});
                            console.log('COLD CAMPAIGN KVIST DELIVERY',JSON.stringify(delivered.at(-1)));
                          }
                          assert.equal(new Set(delivered.map(x=>x.station)).size,2);
                          const exitTarget=()=>page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='BIR · Utgang',null,{timeout:7500});
                          try{await exitTarget();}
                          catch(error){
                            if(error.name!=='TimeoutError')throw error;
                            const finish=page.getByRole('button',{name:'Fullfør levering',exact:true});
                            if(await finish.isVisible())try{await finish.click({timeout:4000});}catch(clickError){if(clickError.name!=='TimeoutError')throw clickError;}
                            await exitTarget();
                          }
                          const last=await page.evaluate(()=>window.lightningDiagnostics());
                          const exit=await page.evaluate(()=>window.__roadRun('station'));
                          assert(exit?.total>8&&exit.label==='BIR · Utgang'&&Math.hypot(exit.x-last.position.x,exit.z-last.position.z)<.18);
                          try{
                            await page.waitForFunction(count=>{const q=window.__roadRun('gateState');return q.done||(q.exits===count&&Math.abs(q.speed)<.45&&!document.querySelector('#storyPanel').hidden);},previousGate.exits+1,{timeout:200000});
                          }finally{console.log('COLD CAMPAIGN KVIST BIR EXIT',JSON.stringify(await page.evaluate(()=>window.__roadRun('gateState'))))}
                          const end=await page.evaluate(()=>window.__roadRun('gateState'));
                          assert(end.exits===previousGate.exits+1&&!end.carPublic&&!end.trailerPublic&&end.coupled&&end.jump<5);
                          await page.locator('#storyPanel').waitFor({state:'visible',timeout:15000});
                          assert.match(await page.locator('#storyTitle').textContent(),/Hagebonanza/);
                          assert.match(await page.locator('#storySpeaker').textContent(),/OPPDRAG FULLFØRT/);
                          assert.match(await page.locator('#storyPrompt').textContent(),/^Kari:.*hekken/);
                          await page.evaluate(()=>window.__roadRun('clear'));
                          await page.getByRole('button',{name:'Køyr vidare',exact:true}).click();
                          await page.locator('#storyPanel').waitFor({state:'hidden'});
                          const complete=await page.evaluate(()=>window.lightningDiagnostics());
                          assert(!complete.cityActivity&&complete.load.cargo===0&&complete.homeState.coupled);
                          console.log('COLD CAMPAIGN KVIST CHAPTER COMPLETE',JSON.stringify({loadedLeg:atBir.distance,delivered,exits:end.exits,path:end.distance}));
                          const chapterAfterKari = process.env.COLD_AFTER_KVIST;
                          if(['reload','per','per-complete','vigdis','through-nils'].includes(chapterAfterKari)){
                            const parked=complete.position;
                            if(chapterAfterKari==='reload'){
                              await page.waitForTimeout(3500);
                              await page.reload({waitUntil:'domcontentloaded'});
                              await page.locator('#titleContinue').click({timeout:90000});
                              await page.waitForFunction(()=>window.lightningDiagnostics()?.homeState.coupled&&document.querySelector('#titleScreen').hidden,null,{timeout:45000});
                              const resumed=await page.evaluate(()=>window.lightningDiagnostics());
                              const drift=Math.hypot(resumed.position.x-parked.x,resumed.position.z-parked.z);
                              assert(drift<1.2&&!resumed.cityActivity&&resumed.load.cargo===0&&resumed.homeState.coupled,JSON.stringify({drift,cargo:resumed.load.cargo,activity:resumed.cityActivity}));
                              console.log('COLD CAMPAIGN KVIST RELOAD RESTORED',JSON.stringify({drift,coupled:true,empty:true}));
                            }
                            await page.locator('#activityOpen').click();
                            await page.locator('#activityBoard').waitFor({state:'visible',timeout:15000});
                            assert.match(await page.locator('#featuredTitle').textContent(),/Grillrista som forsvann/i);
                            assert.match(await page.locator('#featuredInfo').textContent(),/Pratesjuke Per.*Bensinstasjonen/i);
                            if(chapterAfterKari==='reload'){
                              await page.locator('#activityClose').click();
                              console.log('COLD CAMPAIGN KVIST RELOAD PASSED: Grillrista som forsvann unlocked');
                            }else{
                              await playPerConversation(page,parked,legTimeout,clickCampaignAction);
                              const nextVigdis=['vigdis','through-nils'].includes(chapterAfterKari);
                              const throughNils=chapterAfterKari==='through-nils';
                              if(chapterAfterKari==='per-complete'||nextVigdis)await finishPerChapter(page,clickCampaignAction,legTimeout,nextVigdis);
                              if(nextVigdis)await finishVigdis(page,clickCampaignAction,legTimeout,false,throughNils);
                              if(throughNils){
                                await playDeliveryCheckpoint(page,deliveryCheckpoint.petra,{fromResult:true,openNext:true,seeded:0});
                                await playDeliveryCheckpoint(page,deliveryCheckpoint.nils,{fromResult:true,seeded:0});
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
        return;
      }
      const pairList = process.env.GTANJA_LEGS ? JSON.parse(process.env.GTANJA_LEGS) :
        [['Hamna','Båtslippet'],['Bilverkstaden','Postterminalen'],['Campingplassen','Bussterminalen'],['Høgda','Fossen']];
      const outcomes=[];
      const mapLabel=name=>name==='SafeHouse'?'Tanja sin heimebase':name;
      for(const [from,to] of pairList){
        try {
          await page.evaluate(()=>window.__roadRun('clear'));
          const origin=await page.evaluate(([a,b])=>window.__roadRun('prepare',a,b),[mapLabel(from),mapLabel(to)]);assert(origin,'No staged start for '+from+' → '+to);
          await page.locator('#mapOpen').click({noWaitAfter:true,timeout:90000});
          const option=await page.locator('#mapDestination option').filter({hasText:mapLabel(to)}).first().getAttribute('value');
          assert(option);await page.locator('#mapDestination').selectOption(option);
          await page.locator('#mapClose').click({noWaitAfter:true,timeout:90000});
          const start=await page.evaluate(()=>window.__roadRun('begin'));assert(start);
          console.log('LEG START',JSON.stringify({from,to,origin,route:start.total}));
          await page.waitForFunction(()=>window.__roadRun('status')?.done,null,{timeout:240000});
          const end=await page.evaluate(()=>window.__roadRun('status'));
          assert(end.coupled&&end.distance>=25&&end.arrival<=10&&Math.abs(end.speed)<.12&&end.jump<5,JSON.stringify(end));
          outcomes.push({from,to,result:'PASS',distance:end.distance,arrival:end.arrival});
        }catch(e){
          const end=await page.evaluate(()=>window.__roadRun('status')).catch(()=>null);
          outcomes.push({from,to,result:'FAIL',message:String(e).slice(0,180),end});
          if(await page.locator('#mapClose').isVisible())await page.locator('#mapClose').click({noWaitAfter:true,timeout:90000});
        }
        console.log('LEG RESULT',JSON.stringify(outcomes.at(-1)));
      }
      assert(outcomes.every(r=>r.result==='PASS'),JSON.stringify(outcomes));
    }, `
      let qaRoad=null,bjarteRun=null;
      const makePad=()=>({connected:true,id:'Playwright standard controls',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))});
        const testPad={...makePad(),id:${JSON.stringify(journeyPadID)}};
        const primary={...makePad(),id:'Xbox Wireless Controller (Vendor: 045e Product: 0b13)'};
        const spare={...makePad(),id:'DualSense Wireless Controller (Vendor: 054c Product: 0ce6)',index:1};
        window.__dualPad=(act,v)=>{
          if(act==='begin'){Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[primary,spare]});return true}
          if(act==='state')return {index:padState.index,lock:padState.lock,gas:padState.control.gas,speed:p.speed,paused,label:$('padStatus').textContent};
          if(act==='confirm'){primary.buttons[0].value=v;return;}
          if(act==='unplug'){spare.buttons[7].value=.8;primary.connected=false;return;}
          if(act==='back'){spare.buttons[1].value=v;return;}
          if(act==='accelerate'){(primary.connected?primary:spare).buttons[7].value=v;}
        };
        const clampTest=(v,l,h)=>Math.min(h,Math.max(l,v));
        const wrapTest=v=>Math.atan2(Math.sin(v),Math.cos(v));
        const roundQA=v=>Number.isFinite(v)?Math.round(v*100)/100:null;
        const nearbySources=(x,z)=>{
          const sources=[
            ['traffic',hardanger.traffic],['staff',hardanger.birStaff],
            ['wildlife',hardanger.wildlife],['town-event',hardanger.life],
          ].map(([kind,system])=>[kind,system?.obstacles?.(x,z)??[]]);
          sources.push(['static',(hardanger.obstacles??[]).filter(o=>Math.abs(x-o.x)<(o.hx??0)+10&&Math.abs(z-o.z)<(o.hz??0)+10)]);
          return sources;
        };
        const sourceQA=(sources,o)=>sources.find(([,items])=>items.some(q=>q.x===o.x&&q.z===o.z&&q.hx===o.hx&&q.hz===o.hz))?.[0]??'other-world-obstacle';
        const nearQA=(x,z)=>{
          const sources=nearbySources(x,z);
          return (hardanger.nearObstacles?.(x,z)??[]).map(o=>({kind:o.kind??'scenery',source:sourceQA(sources,o),x:roundQA(o.x),z:roundQA(o.z),halfSize:[roundQA(o.hx),roundQA(o.hz)],gap:roundQA(Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz)))})).filter(o=>o.gap!==null&&o.gap<5).sort((a,b)=>a.gap-b.gap).slice(0,4);
        };
        const roadStatus=()=>qaRoad&&({x:p.x,z:p.z,yaw:p.yaw,speed:p.speed,steer:qaRoad.steer,gas:testPad.buttons[7].value,progress:qaRoad.progress,arrival:Math.hypot(p.x-qaRoad.goal.x,p.z-qaRoad.goal.z),distance:p.distance-qaRoad.odometer,stationBay:!!qaRoad.drop&&hardanger.bir.stationZone(qaRoad.drop,p.x,p.z),coupled:homeState.coupled,done:qaRoad.done,jump:qaRoad.jump,stuck:stuckTime,gear:p.gear,recent:qaRoad.recent,trafficRecovery:qaRoad.trafficRecovery,recoveryFailed:qaRoad.recoveryFailed??false,releaseRequested:qaRoad.releaseRequested??false});
        const navForStress=buildRouteGraph(hardanger.paths,(x,z)=>hardanger.speedLimit(x,z));
        let neutralPolls=0;
        const bindRoadPad=()=>{
          neutralPolls=0;
          testPad.buttons[6].value=testPad.buttons[7].value=0;testPad.axes[0]=0;
          Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>{
            if(!testPad.buttons[6].value&&!testPad.buttons[7].value&&Math.abs(testPad.axes[0])<.01)neutralPolls++;
            return [testPad];
          }});
        };
        const reversePose=()=>{
          const step=current(cityJob),t=step?.target;
          return t&&{kind:step.kind,target:{x:t.x,z:t.z},car:{x:p.x,z:p.z,yaw:p.yaw},trailer:{x:p.tx,z:p.tz,yaw:p.tyaw},angle:p.articulation,gear:p.gear,reversed:cityJob.reverse,cargo:cityJob.cargo,coupled:homeState.coupled,speed:p.speed,gap:Math.hypot(p.tx-t.x,p.tz-t.z),distance:p.distance,impact:p.impact};
        };
        const maneuverInput=(rt,lt)=>{testPad.axes[0]=0;testPad.buttons[7].value=rt;testPad.buttons[6].value=lt;};
        app.on('update',()=>{
          const q=bjarteRun;if(!q||['done','blocked'].includes(q.phase))return;
          const v=reversePose();q.last=v;
          const abort=reason=>{q.reason=reason;q.phase='blocked';maneuverInput(0,0);};
          if(!v||!v.coupled||v.kind!=='reverse'||paused||(performance.now()-q.started)>74000||v.distance-q.start.distance>32)return abort('lost active maneuver or exceeded bounds');
          const dx=v.trailer.x-v.target.x,dz=v.trailer.z-v.target.z;
          const along=dx*q.fx+dz*q.fz,cross=Math.abs(dx*q.fz-dz*q.fx);
          if(q.phase==='align'){
            if(along>3.7){q.phase='settle-forward';maneuverInput(.8,.8);}
            else maneuverInput(clampTest(.19+(1.55-v.speed)*.28,.04,.61),0);
          }else if(q.phase==='settle-forward'&&Math.abs(v.speed)<.025){
            q.forwardStop=v;
            if(cross>2.0||Math.abs(v.angle)>.14||along>5.7)return abort('approach needs different alignment');
            q.phase='neutral';q.resume=performance.now()+350;maneuverInput(0,0);
          }else if(q.phase==='neutral'&&performance.now()>=q.resume){
            q.phase='reverse';maneuverInput(0,.5);
          }else if(q.phase==='reverse'){
            if(v.gear===-1&&v.reversed>=2.12&&v.gap<2.35){q.phase='settle-reverse';maneuverInput(.8,.8);}
            else if(along<-.8||Math.abs(v.angle)>.4)return abort('missed straight reverse window');
            else maneuverInput(0,clampTest(.32+(.85+v.speed)*.40,.14,.72));
          }else if(q.phase==='settle-reverse'&&Math.abs(v.speed)<.035){
            q.phase='done';maneuverInput(0,0);
          }
        });
        window.__roadRun=(mode,from,to)=>{
          if(mode==='handoff')return {focus:document.hasFocus(),activeElement:document.activeElement?.id||document.activeElement?.tagName,panel:padPanel()?.[0]??null,paused,lock:padState.lock,device:padState.deviceId,neutralPolls,padGas:padState.control.gas,rawGas:rawInput.gas,appliedGas:actualInput.gas};
          if(mode==='bindNeutral'){bindRoadPad();return true;}

          if(mode==='status')return roadStatus();
          if(mode==='camillaReturnCheckpoint'){
            if(!${process.env.GTANJA_CAMILLA_RETURN_FIXTURE==='1'}||cityJob||!roadReady(homeState))return null;
            const def=campaign.find(q=>q.id==='story:camilla');
            const job=def&&createJob(def,targets,hardanger.traffic);
            if(!job)return null;
            job.i=2;job.cargo='wood';
            const pickup=current(job).target, goal=job.steps[3].target;
            const route=navForStress.route(pickup,goal), a=route?.points?.[0], b=route?.points?.[1];
            const yaw=a&&b?Math.atan2(b.x-a.x,b.z-a.z):pickup.parking?.yaw??0;
            p.reset(pickup.x,pickup.z,yaw);clear();navCache=null;
            cityJob=job;return {kind:job.cargo,next:pickup.label,coupled:roadReady(homeState),x:p.x,z:p.z};
          }
          if(mode==='chapterCargo')return {kind:cityJob?.cargo??null,visible:cargoRoot.enabled};
          if(mode==='reverseCheckpoint')return reversePose();
          if(mode==='bjarteManeuver'){
            if(from==='start'){
              qaRoad=null;maneuverInput(0,0);
              const v=reversePose(),fx=Math.sin(v.car.yaw),fz=Math.cos(v.car.yaw);
              const dx=v.trailer.x-v.target.x,dz=v.trailer.z-v.target.z;
              const suitable=v.kind==='reverse'&&v.gear===1&&v.coupled&&v.reversed<.2&&dx*fx+dz*fz<-4&&Math.abs(dx*fz-dz*fx)<2;
              bjarteRun={phase:suitable?'align':'blocked',started:performance.now(),fx,fz,start:v,reason:suitable?null:'incoming pose unsuitable for straight pull-up'};
            }else if(from==='clear')maneuverInput(0,0);
            return bjarteRun;
          }
          if(mode==='gateState')return {...roadStatus(),phase:birGate.phase,entries:birGate.entries,exits:birGate.exits,carPublic:hardanger.bir.isPublic(p.x,p.z),trailerPublic:hardanger.bir.isPublic(p.tx,p.tz)};
          if(mode==='clear'){qaRoad=null;testPad.buttons[6].value=testPad.buttons[7].value=0;testPad.axes[0]=0;return null;}
          if(mode==='prepare'){
            if(qaRoad){qaRoad.done=true;testPad.buttons[6].value=testPad.buttons[7].value=0;testPad.axes[0]=0}
            const origin=targets.find(q=>q.label===from), goal=targets.find(q=>q.label===to);
            const route=origin&&goal&&navForStress.route(origin,goal), a=route?.points?.[0], b=route?.points?.[1];
            if(!b)return null;
            p.reset(a.x,a.z,Math.atan2(b.x-a.x,b.z-a.z)); clear(); navCache=null; mapGoal=null;
            return {x:a.x,z:a.z,offset:Math.hypot(a.x-origin.x,a.z-origin.z)};
          }
          const entry=mode==='enterGate',tight=entry||mode==='station'||mode==='wash';
          const goal=entry?{x:birExitGoal.x,z:birExitGoal.z-27,label:'BIR · Innkøyring'}:navigationGoal();
          const route=entry?{points:[{x:birExitGoal.x,z:birExitGoal.z-8},{x:goal.x,z:goal.z}]}:goal&&roadRoute(goal);
          if(!route)return null;
          const points=[{x:p.x,z:p.z},...route.points,goal].filter((q,i,all)=>!i||Math.hypot(q.x-all[i-1].x,q.z-all[i-1].z)>.1);
          const d=[0];for(let i=1;i<points.length;i++)d.push(d[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z));
          qaRoad={goal,tight,drop:mode==='station'&&hardanger.bir.stations.find(s=>s.id===goal.id),points,d,total:d.at(-1),progress:0,jump:0,last:{x:p.x,z:p.z},odometer:p.distance,armedAt:performance.now()+400,done:false,steer:0,recent:[],nextSample:0,trafficRecovery:[],obstructionSince:0,recovery:null};
          if(mode!=='loaded')bindRoadPad();
          return {...roadStatus(),label:goal.label,points,total:qaRoad.total};
        };
        app.on('update',()=>{
          if(!qaRoad||qaRoad.done||performance.now()<qaRoad.armedAt)return;
          const r=qaRoad,last=r.last;r.jump=Math.max(r.jump,Math.hypot(p.x-last.x,p.z-last.z));r.last={x:p.x,z:p.z};
          let best=null;
          for(let i=1;i<r.points.length;i++){
            const a=r.points[i-1],b=r.points[i],len=r.d[i]-r.d[i-1];
            if(r.d[i]<r.progress-3||r.d[i-1]>r.progress+20)continue;
            const t=clampTest(((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/(len*len),0,1);
            const progress=r.d[i-1]+t*len, error=Math.hypot(p.x-a.x-t*(b.x-a.x),p.z-a.z-t*(b.z-a.z));
            if(!best||error<best.error)best={progress,error};
          }
          if(best)r.progress=Math.max(r.progress,best.progress);
          const look=Math.min(r.total,r.progress+Math.max(5,Math.abs(p.speed)*1.2));
          let i=r.d.findIndex((k,j)=>j>0&&k>=look);if(i<0)i=r.points.length-1;
          const a=r.points[i-1],b=r.points[i],t=clampTest((look-r.d[i-1])/(r.d[i]-r.d[i-1]),0,1);
          const target={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
          const angle=wrapTest(Math.atan2(target.x-p.x,target.z-p.z)-p.yaw);
          const remaining=Math.hypot(p.x-r.goal.x,p.z-r.goal.z);
          // Park in the real delivery bay before attempting to reach its map pin.
          // Gate legs still drive to their original, stricter point.
          const pullIn=r.drop&&remaining<5.4&&hardanger.bir.stationZone(r.drop,p.x,p.z);
          const desired=r.tight?(pullIn||remaining<2.3?0:Math.abs(angle)>.52?1.5:remaining<10?1.8:3.9):(remaining<7?0:Math.abs(angle)>.52?2.4:remaining<18?3.4:7.5);
          const now=performance.now();
          if(now>=r.nextSample){
            r.nextSample=now+2000;
            const road=hardanger.nearest?.(p.x,p.z);
            r.recent.push({x:roundQA(p.x),z:roundQA(p.z),tx:roundQA(p.tx),tz:roundQA(p.tz),
              progress:roundQA(r.progress),gap:roundQA(best?.error),target:[roundQA(target.x),roundQA(target.z)],
              speed:roundQA(p.speed),desired,episode:hardanger.life.current()?.id??null,angle:roundQA(angle),surface:p.surface,impact:roundQA(p.impact),
              sliding:p.sliding,gate:p.gateBlocked,shore:p.shoreBlocked,roadOffset:roundQA(road?.d),
              carObstacles:nearQA(p.x,p.z),trailerObstacles:nearQA(p.tx,p.tz)});
            if(r.recent.length>8)r.recent.shift();
          }
          // Test-only fallback for a single observed route. Use the live traffic and standard controls.
          const perRetreat=${process.env.GTANJA_PER_TRAFFIC_RECOVERY==='1'}&&cityJob?.def.id==='story:per'&&r.goal.label==='Bensinstasjonen'&&cityJob.cargo==='boxes';
          const camillaRetreat=${process.env.GTANJA_CAMILLA_TRAFFIC_RECOVERY==='1'}&&cityJob?.def.id==='story:camilla'&&(r.goal.label==='Campingplassen'&&cityJob.i===0&&!cityJob.cargo||r.goal.label==='PimpMyTrailer'&&cityJob.i===1&&cityJob.cargo==='wood'||r.goal.label==='Møbelbutikken'&&cityJob.i===2&&cityJob.cargo==='wood'||r.goal.label==='Campingplassen'&&cityJob.i===3&&cityJob.cargo==='boxes');
          const knutRetreat=${process.env.GTANJA_KNUT_FROM_CHECKPOINT==='1'}&&cityJob?.def.id==='story:knut'&&cityJob.cargo==='boxes';
          const elkRetreat=${process.env.GTANJA_ELK_FROM_CHECKPOINT==='1'}&&cityJob?.def.id==='story:elk'&&(cityJob.i===3&&r.goal.label==='Bensinstasjonen'||cityJob.i===4&&r.goal.label==='Gardane')&&!cityJob.cargo;
          const guardedRetreat=camillaRetreat||knutRetreat||elkRetreat;
          if(perRetreat||guardedRetreat){
            const inCorridor=(items,x,z,yaw,length,width)=>items.some(o=>{
              const dx=o.x-x,dz=o.z-z,sin=Math.sin(yaw),cos=Math.cos(yaw);
              const f=dx*sin+dz*cos,side=Math.abs(dx*cos-dz*sin);
              const hx=o.hx??2,hz=o.hz??2,long=Math.abs(hx*sin)+Math.abs(hz*cos),lat=Math.abs(hx*cos)+Math.abs(hz*sin);
              return f+long>.25&&f-long<length&&side<lat+width;
            });
            const ahead=()=>inCorridor(hardanger.traffic.obstacles(p.x,p.z),p.x,p.z,p.yaw,8,1.4);
            const behind=()=>inCorridor(hardanger.nearObstacles(p.tx,p.tz),p.tx,p.tz,p.tyaw+Math.PI,4,1.35);
            const stuckInTraffic=guardedRetreat&&stuckTime>=.8&&Math.abs(p.speed)<.25;
            if(!r.recovery&&r.trafficRecovery.length<2&&desired>=2.4&&p.speed>=-.03&&p.speed<1.15&&(stuckInTraffic||p.sliding&&(p.impact??0)>.009)){
              r.obstructionSince ||= now;
              if(now-r.obstructionSince>(stuckInTraffic?700:2100)&&ahead()){
                const event={chapter:cityJob.def.id,goal:r.goal.label,before:{x:p.x,z:p.z,progress:r.progress,obstacles:nearQA(p.x,p.z)},outcome:'braking',trigger:stuckInTraffic?'standstill':'sliding',backed:0};
                r.trafficRecovery.push(event);
                r.recovery={event,phase:'brake',at:now,x:p.x,z:p.z,distance:p.distance};
              }
            }else if(!r.recovery)r.obstructionSince=0;
            const q=r.recovery;
            if(q){
              const stop=()=>maneuverInput(.8,.8);
              const neutral=()=>maneuverInput(0,0);
              const phase=value=>{q.phase=value;q.at=now;};
              const log=(outcome)=>{q.event.outcome=outcome;q.event.after={x:p.x,z:p.z,speed:p.speed,coupled:homeState.coupled,gear:p.gear,obstacles:nearQA(p.x,p.z)};console.log(perRetreat?'PER TRAFFIC RECOVERY':knutRetreat?'KNUT TRAFFIC RECOVERY':elkRetreat?'ELGOPATEN TRAFFIC RECOVERY':'CAMILLA TRAFFIC RECOVERY',JSON.stringify(q.event));};
              if(!homeState.coupled||Math.abs(p.articulation)>.55||p.shoreBlocked||p.boundaryBlocked){
                log('aborted: safety bounds');stop();r.recoveryFailed=true;r.done=true;return;
              }
              if(q.phase==='brake'){
                stop();if(Math.abs(p.speed)<.03){neutral();phase('neutral');}
              }else if(q.phase==='neutral'){
                neutral();
                if(now-q.at>350){
                  if(guardedRetreat&&behind()){q.event.rearHeld=true;phase('wait');}
                  else{q.x=p.x;q.z=p.z;q.distance=p.distance;phase('reverse');}
                }
              }else if(q.phase==='reverse'){
                q.event.backed=Math.hypot(p.x-q.x,p.z-q.z);
                if(guardedRetreat&&behind()){q.event.rearHeld=true;stop();phase('halt');}
                else if(q.event.backed>=4||p.distance-q.distance>=5||now-q.at>10500){stop();phase('halt');}
                else maneuverInput(0,.55);
              }else if(q.phase==='halt'){
                stop();if(Math.abs(p.speed)<.03){neutral();phase('wait');}
              }else if(q.phase==='wait'){
                neutral();
                if(now-q.at>850&&ahead()&&q.event.rearHeld&&stuckTime>=.8&&!document.getElementById('mf2Release').hidden&&(knutRetreat||elkRetreat||${process.env.GTANJA_CAMILLA_CLICK_RELEASE==='1'}&&camillaRetreat)){
                  log('front and rear obstructed; requesting player-facing local release');r.releaseRequested=true;r.done=true;
                }else if(now-q.at>850&&!ahead()){
                  log(q.event.backed>=2?'backed up and traffic cleared':'traffic cleared with limited retreat');
                  r.recovery=null;r.obstructionSince=0;r.progress=Math.max(0,r.progress-Math.min(5,q.event.backed+1));
                }else if(now-q.at>16000){
                  log('timed out waiting for clear path');r.recoveryFailed=true;r.done=true;
                }
              }
              return;
            }
          }
          const steer=clampTest(angle*1.7,-1,1);r.steer=steer;
          testPad.axes[0]=-Math.sign(steer)*(Math.abs(steer)<.015?0:.13+.87*Math.abs(steer));
          const gas=desired>0?clampTest((desired-p.speed)*.28,0,.8):0;
          const brake=p.speed>desired+.35?clampTest((p.speed-desired)*.3,.22,.9):0;
          testPad.buttons[7].value=gas>.01?.055+gas*.945:0;
          testPad.buttons[6].value=brake>.01?.055+brake*.945:0;
          if(desired===0&&Math.abs(p.speed)<.12){
            r.done=true;testPad.buttons[6].value=testPad.buttons[7].value=0;testPad.axes[0]=0;
          }
        });
`+(process.env.GTANJA_TOMMY_FROM_CHECKPOINT==='1'?blindsideFixture.replace('Browser QA standard gamepad',journeyPadID):''));
} finally {
  await browser?.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
