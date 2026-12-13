import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chooseOffer,readPhone,savePhone} from './tanja-phone-ow02.mjs';
const src=readFileSync(new URL('./main-33.mjs',import.meta.url),'utf8');
function take(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+a.length);assert(i>=0&&j>i);return src.slice(i,j)}
const phone=take('function phoneRoute(d){','const phoneApps=');
const refresh=take('function refreshAccepted(','function phoneAvatar(');
const episode={id:'episode:storm-fixture',title:'Stormhjelpa',episode:true};
const origin={x:321,z:-41,label:'Hamna'};
const manual={x:33,z:22,label:'Sauebeitet'};
const other={x:77,z:21,label:'Bilverkstaden',missionId:'other-job'};
function setup(initial=null){
 let live=true;
 const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 savePhone(storage,chooseOffer(readPhone(storage),episode));
 const p={speed:0};
 const env={initial,episode,origin,storage,chooseOffer,readPhone,savePhone,p,targets:[origin],
  hardanger:{life:{current:()=>live?{target:origin}:null},traffic:{incidentTarget:()=>null}},
  phoneOffers:()=>live?[episode]:[],jobOrigin:()=>live?origin:null,canStartJob:()=>false,
  roadReady:()=>true,category:()=> 'side',closePhone:()=>{},openNavigation:()=>{},notice:()=>{}};
 const api=Function(...Object.keys(env),`
  let cityJob=null,npcJob=null,birRun=null,homeState={},phoneState=readPhone(storage),
   acceptedStrip={},acceptedDef=null,acceptedClock=0,mapGoal=initial,navCache=null;
  function storePhone(){savePhone(storage,phoneState)}
  function chooseNavigation(q){mapGoal=q}
  ${phone}
  ${refresh}
  return {phoneRoute,refreshAccepted,cache:v=>{navCache=v},busy:v=>{cityJob=v},inspect:()=>({mapGoal,navCache,cityJob,hidden:acceptedStrip.hidden,accepted:readPhone(storage).accepted})};
 `)(...Object.values(env));
 return {api,p,expire:()=>{live=false}};
}
for(const way of ['phone','automatic']){
 const {api,p,expire}=setup();
 if(way==='phone')api.phoneRoute(episode);else api.refreshAccepted(.26,true);
 assert.equal(api.inspect().mapGoal.label,'Hamna');
 assert.equal(api.inspect().mapGoal.missionId,undefined,'Do not change navGo button behavior');
 api.cache('route-cache');expire();p.speed=8;
 api.refreshAccepted(.26,false); // Simulated hidden/paused update: no refresh yet.
 assert.equal(api.inspect().mapGoal.label,'Hamna');
 api.refreshAccepted(.26,true); // Active while moving hides the strip but must expire the stale route.
 assert.deepEqual(api.inspect(),{mapGoal:null,navCache:null,cityJob:null,hidden:true,accepted:null});
}
for(const goal of [manual,other]){
 const {api,expire}=setup(goal);api.cache('keep');expire();api.refreshAccepted(.26,true);
 assert.equal(api.inspect().mapGoal,goal);assert.equal(api.inspect().navCache,'keep');assert.equal(api.inspect().accepted,null);
}
const {api,expire}=setup({...origin,missionId:episode.id});
const busy={def:{id:'active-storm'}};api.busy(busy);api.cache('keep');expire();api.refreshAccepted(.26,true);
assert.equal(api.inspect().cityJob,busy);assert.equal(api.inspect().mapGoal.missionId,episode.id);assert.equal(api.inspect().navCache,'keep');assert.equal(api.inspect().accepted,episode.id);
api.busy(null);api.refreshAccepted(.26,true);assert.equal(api.inspect().mapGoal,null);
console.log('Accepted route expiry PASS: phone/automatic, real phone storage helpers, paused/moving, manual waypoint and active job safeguards.');
