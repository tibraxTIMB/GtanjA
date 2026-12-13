import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
await mkdir('fjord-excellence-qa',{recursive:true});
const root=process.cwd(),server=createServer(async(req,res)=>{try{let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(path.endsWith('/'))path+='index.html';let file=resolve(root,'.'+path);if(!file.startsWith(root+'/'))throw Error('invalid path');res.setHeader('Content-Type',({'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.wasm':'application/wasm'})[extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(8173,'127.0.0.1',r));
let browser;const errors=[];try{
browser=await chromium.launch({args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
const page=await browser.newPage({viewport:{width:924,height:428},deviceScaleFactor:1,hasTouch:true,isMobile:true});
page.on('pageerror',e=>errors.push(e.message));
await page.route('https://cdn.jsdelivr.net/npm/playcanvas@2.8.0/**',async route=>{const path=new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1];try{const f=resolve(root,'node_modules/playcanvas',path);await route.fulfill({contentType:'text/javascript',body:await readFile(f)})}catch{await route.continue()}});
await page.goto('http://127.0.0.1:8173/fjord-drive/excellence.html');
await page.waitForFunction(()=>document.getElementById('loading').hidden,{},{timeout:45000});
// Reject empty sky-only renders, even when the HUD runs.
async function visibleScene(name){
 await page.waitForTimeout(500);
 const png=await page.screenshot({path:'fjord-excellence-qa/'+name+'.png'});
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
const landscape=await visibleScene('01-cockpit');await page.locator('#camera').click();await page.locator('#camera').click();await visibleScene('01c-tanja-side');await page.locator('#camera').click();await page.locator('#camera').click();assert(!(await page.locator('#assist').isChecked()),'reverse assist default off');
await page.setViewportSize({width:393,height:852});
const portrait=await visibleScene('01b-portrait');
await page.setViewportSize({width:924,height:428});
const resized=await page.evaluate(()=>window.lightningDiagnostics().frames);await page.waitForFunction(n=>window.lightningDiagnostics().frames>n+2,resized,{timeout:60000});await page.keyboard.down('ArrowUp');let speed=0;try{await page.waitForFunction(()=>window.lightningDiagnostics().position.speed>.3,null,{timeout:90000});speed=await page.evaluate(()=>window.lightningDiagnostics().position.speed*3.6);await page.screenshot({path:'fjord-excellence-qa/02-driving.png'})}catch(e){console.error('EXCELLENCE MOTOR STATE',await page.evaluate(()=>window.lightningDiagnostics()));throw e}finally{await page.keyboard.up('ArrowUp')}assert(speed>0,'forward speed');
await page.keyboard.down('ArrowDown');try{await page.waitForFunction(()=>Math.abs(window.lightningDiagnostics().position.speed)<.055,null,{timeout:90000})}finally{await page.keyboard.up('ArrowDown')}await page.locator('#R').click();await page.keyboard.down('ArrowUp');await page.waitForTimeout(2200);await page.keyboard.up('ArrowUp');await page.screenshot({path:'fjord-excellence-qa/03-reverse.png'});assert(await page.locator('#R').evaluate(e=>e.classList.contains('active')),'reverse gear');
await page.locator('#menu').click();await page.locator('#style').selectOption('wheel');await page.locator('#resume').click();await page.screenshot({path:'fjord-excellence-qa/04-wheel.png'});
await page.locator('#menu').click();await page.locator('#style').selectOption('arrows');await page.locator('#resume').click();await page.screenshot({path:'fjord-excellence-qa/05-arrows.png'});
await page.locator('#menu').click();await page.locator('#area').selectOption('reverse');await page.locator('#resume').click();await page.waitForTimeout(1000);await visibleScene('06-parking');assert(await page.locator('#assist').isDisabled());assert(!(await page.locator('#assist').isChecked()));assert.equal(await page.locator('#style').inputValue(),'wheel');assert.equal(errors.length,0,errors.join('\n'));
const info=await page.evaluate(()=>window.lightningDiagnostics());assert(info.renderers>100);assert.equal(info.build,'FJORD 0.2');assert.equal(info.backend,'Arcade');
await writeFile('fjord-excellence-qa/result.json',JSON.stringify({status:'PASS',forwardSpeed:speed,landscape,portrait,info,errors},null,2));
if(process.env.TEST_AMMO==='1'){await page.goto('http://127.0.0.1:8173/fjord-drive/excellence.html?physics=ammo');await page.waitForFunction(()=>document.getElementById('loading').hidden,{},{timeout:45000});const before=await page.evaluate(()=>window.lightningDiagnostics());assert.equal(before.backend,'Ammo beta','Ammo did not initialize');await page.keyboard.down('ArrowUp');await page.waitForTimeout(2500);await page.keyboard.up('ArrowUp');await visibleScene('07-ammo');const after=await page.evaluate(()=>window.lightningDiagnostics());assert.equal(after.backend,'Ammo beta','Ammo fell back');assert.notEqual(after.car,before.car,'Physical vehicle did not move');await writeFile('fjord-excellence-qa/ammo.json',JSON.stringify({before,after},null,2))}
}catch(e){await writeFile('fjord-excellence-qa/result.json',JSON.stringify({status:'FAIL',error:String(e),errors},null,2));throw e}finally{await browser?.close();server.close()}
