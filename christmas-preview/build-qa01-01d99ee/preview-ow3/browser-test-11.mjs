import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
await mkdir('weltbau-qa',{recursive:true});
const root=process.cwd(),server=createServer(async(req,res)=>{try{let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(path.endsWith('/'))path+='index.html';let file=resolve(root,'.'+path);if(!file.startsWith(root+'/'))throw Error('invalid path');res.setHeader('Content-Type',({'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.wasm':'application/wasm'})[extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(8173,'127.0.0.1',r));
let browser,page;const errors=[],consoleErrors=[],requests=[];try{
browser=await chromium.launch({args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
page=await browser.newPage({viewport:{width:924,height:428},deviceScaleFactor:1,hasTouch:true,isMobile:true});
page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.stack||e.message)});page.on('console',m=>{if(m.type()==='error'){consoleErrors.push(m.text());console.error('BROWSER',m.text())}});page.on('requestfailed',r=>{requests.push(r.url()+' '+r.failure()?.errorText);console.error('REQUEST',requests.at(-1))});
await page.route('https://cdn.jsdelivr.net/npm/playcanvas@2.8.0/**',async route=>{const path=new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1];try{const f=resolve(root,'node_modules/playcanvas',path);await route.fulfill({contentType:'text/javascript',body:await readFile(f)})}catch{await route.continue()}});
await page.goto('http://127.0.0.1:8173/fjord-drive/weltbau.html');
await page.waitForFunction(()=>document.getElementById('loading').hidden||document.getElementById('loading').textContent.includes('Oppstartsfeil'),{},{timeout:60000});const loading=await page.locator('#loading').textContent();assert(!loading.includes('Oppstartsfeil'),loading);
// Reject empty sky-only renders, even when the HUD runs.
async function visibleScene(name){
 await page.waitForTimeout(500);
 const png=await page.screenshot({path:'weltbau-qa/'+name+'.png'});
 const result=await page.evaluate(async data=>{
  const img=new Image();img.src=data;await img.decode();
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
  const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
  const x=Math.floor(c.width*.25),y=Math.floor(c.height*.32),w=Math.floor(c.width*.5),h=Math.floor(c.height*.30);
  const pixels=ctx.getImageData(x,y,w,h).data;const colors=new Set();
  for(let i=0;i<pixels.length;i+=16)colors.add((pixels[i]>>4)*256+(pixels[i+1]>>4)*16+(pixels[i+2]>>4));
  return {colors:colors.size}
 },'data:image/png;base64,'+png.toString('base64'));
 assert(result.colors>=6,name+': empty/flat 3D frame '+JSON.stringify(result));
 return result;
}
const landscape=await visibleScene('01-cockpit');const f0=await page.evaluate(()=>window.lightningDiagnostics().frames);const t0=Date.now();await page.waitForTimeout(2500);const f1=await page.evaluate(()=>window.lightningDiagnostics().frames);const softwareWebGLFPS=(f1-f0)*1000/(Date.now()-t0);assert.equal(await page.locator('#profile').inputValue(),'arcade');assert.equal(await page.locator('#style').inputValue(),'wheel');
await page.locator('#menu').click();await page.locator('#profile').selectOption('sport');assert.equal(await page.locator('#sensitivity').inputValue(),'1.35');await page.locator('#profile').selectOption('arcade');await page.locator('#resume').click();
const steer=await page.locator('#steer').boundingBox();await page.mouse.move(steer.x+steer.width/2,steer.y+steer.height/2);await page.mouse.down();assert.equal(await page.locator('#steerRead').textContent(),'MIDT');await page.mouse.move(steer.x+steer.width*.8,steer.y+steer.height/2);await page.waitForTimeout(100);assert((await page.evaluate(()=>window.lightningDiagnostics().steering.raw))<-.2,'fixed centre steering');await page.mouse.move(steer.x+steer.width+20,steer.y+steer.height/2);await page.waitForTimeout(100);assert((await page.evaluate(()=>window.lightningDiagnostics().steering.raw))<-.8,'finger lock outside control');await page.mouse.up();await page.waitForTimeout(200);assert.equal(await page.locator('#steerRead').textContent(),'MIDT');await page.locator('#steerInfo').click();await page.locator('#style').selectOption('arc');await page.locator('#resume').click();await visibleScene('01-arc');await page.locator('#steerInfo').click();await page.locator('#style').selectOption('slider');await page.locator('#resume').click();await visibleScene('01-slider');await page.locator('#steerInfo').click();await page.locator('#style').selectOption('wheel');await page.locator('#resume').click();await page.mouse.move(0,0);const g=await page.locator('#gas').boundingBox();await page.mouse.move(g.x+g.width/2,g.y+g.height*.65);await page.mouse.down();await page.waitForTimeout(500);const soft=await page.evaluate(()=>window.lightningDiagnostics().controls.gas);assert(soft>.05&&soft<.5,'soft pedal');await page.mouse.move(g.x+g.width/2,g.y+g.height*.05);await page.waitForTimeout(600);const more=await page.evaluate(()=>window.lightningDiagnostics().controls.gas);assert(more>soft,'graded pedal movement');await page.mouse.up();await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>window.lightningDiagnostics().controls.gas),0,'release clears gas');await page.locator('#reset').click();
for(const [id,name] of [['1','town'],['2','harbour'],['3','industry'],['4','bridge'],['5','hills'],['6','bir'],['7','tunnel'],['8','fjordbridge'],['9','waterfall'],['10','health'],['11','church'],['12','school'],['13','sports'],['14','westhomes'],['15','easthomes']]){await page.locator('#menu').click();await page.locator('#startPoint').selectOption(id);await page.locator('#resume').click();await visibleScene('explore-'+name)}
await page.locator('#menu').click();await page.locator('#startPoint').selectOption('0');await page.locator('#resume').click();await page.locator('#camera').click();await page.locator('#camera').click();await visibleScene('01c-tanja-side');await page.locator('#camera').click();await page.locator('#camera').click();assert(!(await page.locator('#assist').isChecked()),'reverse assist default off');
await page.setViewportSize({width:393,height:852});
const portrait=await visibleScene('01b-portrait');
await page.setViewportSize({width:924,height:428});
await page.keyboard.down('ArrowUp');await page.waitForTimeout(3000);await page.screenshot({path:'weltbau-qa/02-driving.png'});await page.keyboard.up('ArrowUp');
const speed=Number(await page.locator('#speed').textContent());assert(speed>0,'forward speed');
await page.keyboard.down('ArrowDown');await page.waitForTimeout(3500);await page.keyboard.up('ArrowDown');await page.locator('#R').click();await page.waitForFunction(()=>window.lightningDiagnostics()?.gear===-1);await page.waitForTimeout(250);await page.keyboard.down('ArrowUp');await page.waitForTimeout(2200);await page.keyboard.up('ArrowUp');await page.screenshot({path:'weltbau-qa/03-reverse.png'});assert(await page.locator('#R').evaluate(e=>e.classList.contains('active')),'reverse gear');
await page.locator('#steerInfo').click();await page.locator('#style').selectOption('wheel');await page.locator('#resume').click();await page.screenshot({path:'weltbau-qa/04-wheel.png'});
await page.locator('#steerInfo').click();await page.locator('#style').selectOption('arrows');await page.locator('#resume').click();await page.screenshot({path:'weltbau-qa/05-arrows.png'});
await page.locator('#menu').click();await page.locator('#area').selectOption('reverse');await page.locator('#resume').click();await page.waitForTimeout(1000);await visibleScene('06-parking');assert(await page.locator('#assist').isDisabled());assert(!(await page.locator('#assist').isChecked()));assert.equal(await page.locator('#style').inputValue(),'rotary');assert.equal(errors.length,0,errors.join('\n'));
const info=await page.evaluate(()=>window.lightningDiagnostics());assert(info.renderers>100);assert.equal(info.build,'WELTBAU 1.0');assert.equal(info.backend,'Precision');assert(info.worldStats.houses>=100);assert(info.worldStats.signs>=40);assert(info.worldStats.parkedCars>=10);assert(info.worldStats.curvedTurns>=150);assert(info.worldStats.minTurnRadius>=8);assert.equal(info.worldStats.rejectedTurns,0);assert.equal(info.worldStats.civicBuildings,4);assert.equal(info.worldStats.civicAccess,5);assert(info.worldStats.apartments>=6);assert(info.worldStats.roadSigns>=30);assert(info.worldStats.yieldLines===4);assert(info.worldStats.birAreaM2>=12000);
await writeFile('weltbau-qa/result.json',JSON.stringify({status:'PASS',forwardSpeed:speed,softwareWebGLFPS,landscape,portrait,info,errors},null,2));
}catch(e){const loading=await page?.locator('#loading').textContent().catch(()=>null);console.error({loading,errors,consoleErrors,requests});await page?.screenshot({path:'weltbau-qa/failure.png'}).catch(()=>{});await writeFile('weltbau-qa/result.json',JSON.stringify({status:'FAIL',error:String(e),loading,errors,consoleErrors,requests},null,2));throw e}finally{await browser?.close();server.close()}
