import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const main=read('main-33.mjs'), html=read('weltbau.html');
const start=main.indexOf('function paintHitch()'), end=main.indexOf("$('reverseCabin').onclick",start);
assert(start>=0&&end>start);
assert.match(html,/#hitchDock\[data-moving\] #hitchCoach,#hitchDock\[data-moving\] #hitchChecklist\{display:none!important\}/);
assert.match(html,/<small id="hitchCoach"><b>Tanja:<\/b> <span id="hitchHint"><\/span><\/small>/);
const attrs={}, nodes=new Map();
const $=id=>{
 if(!nodes.has(id))nodes.set(id,{classList:{toggle(){}},setAttribute(){},toggleAttribute(name,value){assert.equal(id,'hitchDock');attrs[name]=value;}});
 return nodes.get(id);
};
const p={speed:0};
const deps={p,$,hitchStatus:()=>({gap:.32,lateral:0,forward:0,ready:true}),homeState:{},roadReady:()=>false,mode:9,autoGear:()=>false,hitchConfirm:false,tanjaLine:()=>'',tanjaReverse:()=>'Coach',clamp:(x,a,b)=>Math.min(b,Math.max(a,x))};
const paint=Function(...Object.keys(deps),main.slice(start,end)+';return paintHitch;')(...Object.values(deps));
for(const [speed,moving] of [[0,false],[-.2,true],[.2,true],[.055,true],[0,false]]){
 p.speed=speed;paint();
 assert.equal(attrs['data-moving'],moving);
 assert.equal($('hitchNext').disabled,moving);
 assert.equal($('hitchDistance').textContent,'32 cm · Sentrert');
 assert.equal($('hitchHint').textContent,'Coach');
}
console.log('Plug & Pray motion HUD PASS: optional text gated at motion; alignment and lock guard preserved.');
