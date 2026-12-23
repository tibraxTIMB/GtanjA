import {readDraft,writeDraft} from './city-session-86.mjs';
import * as E from './load-engine-22.mjs';
import {scenarios,profileKey,validateProfile} from './load-dynamics-17.mjs';
import {workshopAudio} from './load-audio-18.mjs';
import {autoLoad} from './load-auto-30.mjs';
import {findPlace} from './load-assist-22.mjs';
import {installLoadPad} from './load-pad-tv.mjs?v=tv3';
import {loadPadPause} from './load-pad-pause.mjs';
const padPause=loadPadPause({includePractice:true});
const query=new URLSearchParams(location.search),embedded=window.parent!==window&&query.get('embedded')==='1',sessionNonce=query.get('nonce'),fixedMission=query.get('mission'),draftKey=embedded?query.get('draft'):null;
const sound=workshopAudio();let step='load';let testing=false;const $=id=>document.getElementById(id);let sceneError=null;let s=E.makeGame(),scene=null,mode='load',page=0,last=performance.now(),result=null;let equipmentTab='gate',panelKey='left',rigTool='cross';const per=6;
const miniGroup=document.createElement('optgroup'),oldGroup=document.createElement('optgroup');miniGroup.label='Minispel';oldGroup.label='Andre oppdrag';$('mission').append(miniGroup,oldGroup);for(const m of E.missions){const o=document.createElement('option');o.value=m.id;o.textContent=m.name;(m.free?$('mission'):m.mini?miniGroup:oldGroup).append(o)}$('mission').value='free';if(embedded&&E.missions.some(m=>m.id===fixedMission)){document.body.classList.add('embedded');$('mission').value=fixedMission;$('mission').disabled=true;const pm=query.get('kind')==='arcade'&&query.get('playMode')==='timed'?'timed':'practice';$('playMode').value=pm;$('playMode').disabled=true;s=E.makeGame(fixedMission,pm);const restored=readDraft(localStorage,draftKey,s,q=>{E.metrics(q);E.issues(q)});if(restored){s=restored;s.message='Tanja: Me held fram med lastinga.'}s.selected=s.items.find(o=>o.id===s.selected)?.id??s.items[0]?.id??null;}
function selected(){return s.items.find(o=>o.id===s.selected)}
const randomOption=document.createElement('option');randomOption.value='random';randomOption.textContent='Tilfeldig oppdrag';$('mission').append(randomOption);
function reset(){dismissSheets();manual=false;extraHint='';closeObject();$('cameraPanel').hidden=true;$('gamePanel').hidden=true;testing=false;step='load';mode='load';scene?.mode('load');$('stabilityPanel').hidden=true;scene?.showCG(false);$('gatePanel').hidden=true;s=E.makeGame($('mission').value,$('playMode').value);last=performance.now();result=null;scene?.reset();s.selected=s.items[0]?.id??null;refresh();if(s.mission.id==='tanjatetris')scene?.view('puzzle');else if(s.items.some(o=>o.l>2))scene?.view('long')}
$('mission').onchange=reset;$('playMode').onchange=reset;$('reset').onclick=reset;
function choose(id){extraHint='';s.selected=id;refresh()}
function closeObject(){$('objectMenu').hidden=true;$('objectMenuOpen').setAttribute('aria-expanded','false')}function openObject(){if(!selected())return;dismissSheets('objectMenu');$('objectMenu').hidden=false;$('objectMenuOpen').setAttribute('aria-expanded','true');drawObject(selected())}function drawObject(o){if(!o){closeObject();return}const pose=o.pose??'upright';$('menuName').textContent=o.name;$('menuInfo').textContent=Math.round(o.w*100)+' × '+Math.round(o.l*100)+' × '+Math.round(E.effectiveHeight(o)*100)+' cm · '+o.kg+' kg · '+(o.loaded?'Lasta':'På bakken');for(const [id,p] of [['upright','upright'],['lay','side'],['end','end']]){$(id).classList.toggle('on',p===pose);$(id).disabled=testing||!E.active(s)||E.hasDependents(s,o)||p===pose} $('rotate').disabled=testing||!E.active(s)||E.hasDependents(s,o);$('remove').disabled=testing||!E.active(s)||!o.loaded||E.hasDependents(s,o);$('menuStatus').textContent=s.message}function changePose(p){if(testing)return;sound.play(E.setPose(s,s.selected,p)?'drop':'error');refresh()}
function cycle(d){if(!s.items.length)return;let i=s.items.findIndex(o=>o.id===s.selected);choose(s.items[(i+d+s.items.length)%s.items.length].id)}
$('prev').onclick=()=>cycle(-1);$('next').onclick=()=>cycle(1);
function refresh(){if(draftKey)writeDraft(localStorage,draftKey,s);const m=E.metrics(s),o=selected(),r=o?.loaded?E.restraint(s,o):null;$('weight').textContent=m.load+'/'+m.payload+' kg';$('ball').textContent=m.ball.toFixed(0)+' kg';$('balance').textContent=(m.side*100).toFixed(1)+' cm';$('weight').className=m.load>m.payload?'bad':'';$('ball').className=m.ball<E.minBall(m.mass)||m.ball>75?'bad':'';$('balance').className=Math.abs(m.side)>.12?'bad':'';$('object').textContent=o?o.name+' · '+o.kg+' kg · '+(s.items.indexOf(o)+1)+'/'+s.items.length+(o.loaded?' · lag '+E.stackInfo(s,o).layer+((o.compression??0)>.005?' · −'+Math.round(o.compression*100)+'%':''):' · på bakken'):'Vel boss';$('object').title=o?.name??'';$('packing').textContent=o?.loaded?E.stackInfo(s,o).supports+' støttepunkt · '+Math.round((o.compression??0)*100)+' % kompresjon':'';$('packing').hidden=!o?.loaded||(!o.support&&!(o.compression>0));if(o?.loaded&&E.longGeometry(o).over>0){const g=E.longGeometry(o);$('packing').hidden=false;$('packing').textContent=g.inside.toFixed(2)+' m innpå · '+g.over.toFixed(2)+' m ut'+(g.extraOver>.01?' · '+g.extraOver.toFixed(2)+' m ekstra':' · min. overheng');}$('hint').textContent=s.message+(r&&!r.ok&&!s.done&&step==='rig'&&!s.message.includes(r.reason)?' '+r.reason:'');$('mark').hidden=E.markingTargets(s).length===0;$('mark').textContent=s.marked?'Merkt':'Merk '+E.markingTargets(s).length;$('mark').disabled=!E.active(s);$('mark').classList.toggle('on',s.marked);$('overhang').textContent=E.rearOverhang(s).toFixed(2)+' m';$('height').textContent=Math.round(Math.max(0,...s.items.filter(q=>q.loaded).map(q=>(q.y??0)+E.effectiveHeight(q)))*100)+' cm';$('forces').textContent=r?(r.minor&&r.ok?'Lita setjing · Δ kule '+E.settling(s).deltaBall.toFixed(1)+' kg':r.ok?'Sikring OK':r.reason):'Dra boss på planet. Grøn flate = plass.';$('forces').className=r&&!r.ok?'bad':'';$('start').hidden=s.mission.free||s.started||s.done;$('catalogOpen').hidden=!s.mission.free;$('catalogOpen').disabled=s.done;$('rotate').disabled=!o||!E.active(s);$('lay').disabled=!o||!E.active(s)||E.hasDependents(s,o);$('lay').textContent='På sida';drawObject(o);$('remove').disabled=testing||!o?.loaded||!E.active(s)||E.hasDependents(s,o);$('cross').disabled=!o?.loaded||!E.active(s);$('long').disabled=$('diagonal').disabled=!o?.loaded||!E.active(s);$('net').disabled=!E.active(s)||!s.items.some(q=>q.loaded);$('cross').classList.toggle('on',mode==='rig'?rigTool==='cross':!!o?.secured);$('long').classList.toggle('on',mode==='rig'?rigTool==='direct':!!o?.long);$('diagonal').classList.toggle('on',mode==='rig'&&rigTool==='diagonal');$('net').classList.toggle('on',mode==='rig'?rigTool==='net':s.net);if(mode==='rig'&&r){$('packing').hidden=false;$('packing').textContent='μ '+r.mu.toFixed(2)+' · '+r.routeCount+' stroppar · '+Math.round(r.down*9.81)+' N nedhald'+(r.angles.length?' · '+Math.round(Math.min(...r.angles))+'–'+Math.round(Math.max(...r.angles))+'°':'');}$('testDrive').disabled=testing||!E.active(s);$('finish').disabled=testing||!E.active(s);$('finish').textContent=result?'Godkjend · '+result.score+' p'+(result.overPenalty?' (−'+result.overPenalty+')':''):(embedded?(query.get('kind')==='job'?'Godkjenn og køyr vidare':'Godkjenn og tilbake'):'Kontroller');$('prev').disabled=$('next').disabled=s.items.length<2;const checks=$('directionCheck');checks.hidden=!r||step==='load';checks.replaceChildren();if(r&&step!=='load'){for(const [label,value,need] of [['Fram',r.forward,r.need[0]],['Bak',r.back,r.need[1]],['Venstre',r.left,r.need[2]],['Høgre',r.right,r.need[2]]]){const cell=document.createElement('span'),bar=document.createElement('i');cell.textContent=label+' '+Math.round(100*Math.min(1,value/need))+' %';cell.className=value>=need?'pass':'bad';bar.style.width=Math.min(100,100*value/need)+'%';cell.append(bar);checks.append(cell)}const tip=document.createElement('span');tip.textContent=r.tipping?'Velt: risiko':'Velt: ingen ekstra åtvaring i modellen';tip.className=r.tipping?'bad':'neutral';checks.append(tip)}drawStep(m,o);drawGuide(m);scene?.update(s);drawGate();drawStability();clock()}
function setMode(v){if(v==='rig')step='rig';mode=v;scene?.mode(v);if(v==='rig')scene?.rigTool(rigTool);refresh();for(const b of document.querySelectorAll('[data-mode]'))b.classList.toggle('on',b.dataset.mode===v)}
for(const b of document.querySelectorAll('#camera [data-mode],#cameraPanel [data-mode]'))b.onclick=()=>{if(b.dataset.mode==='load')step='load';closeObject();$('cameraPanel').hidden=true;setMode(b.dataset.mode)};for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>openStep(b.dataset.step);
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{closeObject();$('cameraPanel').hidden=true;scene?.view(b.dataset.view)};
function openStep(v){
 extraHint='';closeObject();$('cameraPanel').hidden=true;
 step=v;
 if(v==='load')s.message=s.items.length?'Dra ein gjenstand til planet. Trykk på han for å snu eller flytta han.':'Opne bossbiblioteket og vel last.';
 if(v==='rig')s.message=selected()?.loaded?'Vel stropp og dra mellom to feste.':'Vel ein lasta gjenstand før du festar stroppen.';
 if(v==='check')s.message=E.issues(s)[0]??'Lasta er sikra. Du kan fullføra.';
 setMode(v==='rig'?'rig':'load')
}
function drawStep(m,o){$('objectMenuOpen').disabled=!o;$('objectMenuOpen').textContent=o?'Vald: '+o.name:'Vel ein gjenstand';$('objectMenuOpen').title=o?.name??'';$('loadTools').hidden=step!=='load';$('rigTools').hidden=step!=='rig';$('checkTools').hidden=step!=='check';for(const b of document.querySelectorAll('[data-step]'))b.classList.toggle('on',b.dataset.step===step);$('progressLabel').textContent=m.count+'/'+s.items.length+' lasta · '+(m.count-m.missing.length)+' sikra';$('progressBar').style.width=(s.items.length?100*m.count/s.items.length:0)+'%';$('assist').hidden=!!s.mission.noAssist;$('assist').disabled=testing||!o||!E.active(s)||E.hasDependents(s,o);$('missionBrief').textContent=s.mission.mini?s.mission.brief.replace(' Ingen plasseringshjelp.',''):'';$('missionBrief').hidden=!s.mission.mini;$('groupRig').disabled=testing||!E.active(s)||m.count<2;$('groupRig').textContent=E.groupRoutes(s).length?'Løys felles':'Felles stropp';$('autoRig').disabled=testing||!o?.loaded||!E.active(s);$('autoNet').disabled=testing||!E.active(s)||!m.count;$('autoNet').textContent=s.net?'Løys nett':'Fest nett';$('autoRig').textContent=o?.secured&&o?.long?'Løys stropp':'Auto stropp';if(step==='check'){const issues=E.issues(s);$('checkIssue').textContent=issues[0]??(m.count?'Klar til kontroll.':'Vel boss først.');$('checkIssue').className=issues.length?'bad':''}}
$('zoomIn').onclick=()=>scene?.zoom(.82);$('zoomOut').onclick=()=>scene?.zoom(1.22);
$('assist').onclick=()=>{if(testing)return;const o=selected(),p=o&&findPlace(s,o.id);if(!p){s.message='Ingen stabil plass funnen. Prøv anna stilling eller flytt lasta.';sound.play('error')}else{E.place(s,o.id,p.x,p.z,p.rot);sound.play('drop',o.kind,o.kg)}refresh()};
$('autoRig').onclick=()=>{if(testing)return;const o=selected();if(!o?.loaded)return;const clear=o.secured&&o.long;if(clear||!o.secured)E.secure(s,o.id);if(clear||!o.long)E.longitudinal(s,o.id);sound.play('rig');refresh()};
$('groupRig').onclick=()=>{if(testing)return;sound.play(E.toggleGroup(s)?'rig':'error');refresh()};$('autoNet').onclick=()=>{if(testing)return;sound.play(E.toggleNet(s)?'rig':'error');refresh()};
$('rotate').onclick=()=>{E.rotate(s,s.selected);refresh()};$('lay').onclick=()=>changePose('side');$('upright').onclick=()=>changePose('upright');$('end').onclick=()=>changePose('end');$('remove').onclick=()=>{E.remove(s,s.selected);refresh()};function chooseRig(v){rigTool=v;scene?.rigTool(v);s.message=v==='net'?'Dra frå framre til bakre festepunkt.':v==='diagonal'?'Dra mellom motsette hjørnefeste. Stroppen må treffa lasta.':v==='cross'?'Dra på tvers over lasta mellom motståande feste.':'Dra mellom framre og bakre feste på same side.';refresh()}$('cross').onclick=()=>{if(mode==='rig')chooseRig('cross');else{E.secure(s,s.selected);refresh()}};$('long').onclick=()=>{if(mode==='rig')chooseRig('direct');else{E.longitudinal(s,s.selected);refresh()}};$('diagonal').onclick=()=>chooseRig('diagonal');$('net').onclick=()=>{if(mode==='rig')chooseRig('net');else{E.toggleNet(s);refresh()}};$('finish').onclick=()=>{if(testing)return;result=E.finish(s);sound.play(result?'win':'error');if(result&&!s.assisted){try{const key=E.bestKey(s),old=JSON.parse(localStorage.getItem(key)||'null');if(E.betterResult(result,old)){localStorage.setItem(key,JSON.stringify({score:result.score,elapsed:result.elapsed}));s.message+=' · Ny personleg rekord!'}}catch{}}if(result){const p=E.drivingProfile(s);try{if(validateProfile(p)){if(embedded)window.parent.postMessage({type:'gtanja.load.complete',nonce:sessionNonce,mission:s.mission.id,profile:p,assisted:!!s.assisted,score:s.assisted?0:result.score,elapsed:result.elapsed},location.origin);else localStorage.setItem(profileKey,JSON.stringify(p));}else{s.done=false;result=null;s.message='Lastprofil ikkje gyldig. Sjekk sikringa og prøv igjen.'}}catch{s.done=false;result=null;s.message='Lastprofil kunne ikkje lagrast. Prøv igjen.'}}refresh();if(!result){if(!manual&&!s.mission.free)extraHint=s.message;step='check';refresh();scene?.trial(E.trial(s))}};$('start').onclick=()=>{last=performance.now();E.start(s);refresh();focusPrimary()};function clock(){const left=Math.max(0,Math.ceil((s.mission.seconds??0)-s.elapsed));$('clock').textContent=job?'Utan tidsfrist':s.mission.free?'FRI':s.playMode==='practice'?'ØVING '+Math.floor(s.elapsed/60)+':'+String(Math.floor(s.elapsed%60)).padStart(2,'0'):Math.floor(left/60)+':'+String(left%60).padStart(2,'0')};function tick(now){if(!document.hidden&&!testing&&E.tick(s,padPause.elapsed((now-last)/1000)))refresh();last=now;clock();requestAnimationFrame(tick)}requestAnimationFrame(tick);
for(const c of [...new Set(E.catalog.map(o=>o.category))]){const opt=document.createElement('option');opt.value=c;opt.textContent=c;$('category').append(opt)}
function draw(){const q=$('search').value.toLowerCase(),cat=$('category').value,a=E.catalog.filter(o=>(!cat||cat===o.category)&&o.name.toLowerCase().includes(q));page=Math.max(0,Math.min(page,Math.ceil(a.length/per)-1));$('count').textContent=(page+1)+'/'+Math.max(1,Math.ceil(a.length/per))+' · '+a.length+' boss';$('backPage').disabled=page===0;$('nextPage').disabled=(page+1)*per>=a.length;const list=$('catalog');list.replaceChildren();for(const o of a.slice(page*per,(page+1)*per)){const b=document.createElement('button');b.textContent=o.name+' · '+o.kg+' kg';b.onclick=()=>{if(E.addItem(s,o.id)){$('library').hidden=true;setMode('load');refresh();if(o.l>2)scene?.view('long')}};list.append(b)}}
$('catalogOpen').onclick=()=>{$('library').hidden=false;page=0;draw()};$('close').onclick=()=>{$('library').hidden=true};$('category').onchange=$('search').oninput=()=>{page=0;draw()};$('backPage').onclick=()=>{page--;draw()};$('nextPage').onclick=()=>{page++;draw()};$('random').onclick=()=>{const a=E.catalog.filter(o=>!$('category').value||o.category===$('category').value);if(a.length&&E.addItem(s,a[Math.floor(Math.random()*a.length)].id)){$('library').hidden=true;refresh()}};$('discard').onclick=()=>{E.discard(s,s.selected);refresh()};$('light').oninput=()=>scene?.lighting($('night').checked?'evening':'day',+$('light').value/100);$('night').onchange=()=>{$('light').value=$('night').checked?25:85;$('light').oninput()};$('help').onclick=()=>{$('helpPanel').hidden=false};$('closeHelp').onclick=()=>{$('helpPanel').hidden=true};
// Keep the workshop as a single route through start, securing and departure.
// The existing editor and physics checks are shared by both ways of loading.
let manual=false,extraHint='';
const job=embedded&&query.get('kind')==='job';
const panel=document.querySelector('.panel');
document.querySelector('.workbench').prepend($('hint'));
// A reset, timed expiry or new sheet must not leave older controls over the result.
const sheets=['cameraPanel','objectMenu','stabilityPanel','gatePanel','library','gamePanel','helpPanel'];
function dismissSheets(keep){
 for(const id of sheets){
  if(id===keep||$(id).hidden)continue;
  if(id==='objectMenu')closeObject();
  else if(id==='stabilityPanel')$('stabilityClose').click();
  else $(id).hidden=true;
 }
}
document.addEventListener('click',e=>{
 const opener=e.target.closest('#objectMenuOpen,#stabilityOpen,#gateOpen,#cameraOpen,#catalogOpen,#gameOpen,#help');
 if(opener)dismissSheets({objectMenuOpen:'objectMenu',cameraOpen:'cameraPanel'}[opener.id])
},true);
const tasks={
 ombruk:['Kassane til Berit','Tre ombrukskassar skal til BIR.'],
 garden:['Hagelasset til Kari','Få jord, kvist og lauv trygt opp på Tanja.'],
 hagebonanza:['Hagebonanza','Pakk 24 sekkar i to lag og fest nettet.'],
 tanjatetris:['TanjaTetris','Få sju delar til å passa saman på planet.'],
 perfekt750:['Perfekt 750','Fordel steinen jamt. Målet er akkurat 750 kg.'],
 kaoskontoret:['Kaoskontoret','Få med heile kontoret, også egoet til sjefen.'],
 kulekunst:['Kulekunst','Fordel vekta så det kviler 42–48 kg på kula.'],
 langlastduell:['Langlastduell','To lange kolli. Hugs å merkja endane.']
};
function focusPrimary(){
 panel.scrollTop=0;
 for(const id of ['start','autoSecure','finish','tryAgain']){
  const b=$(id);
  if(!b.disabled&&b.getClientRects().length){b.focus({preventScroll:true});break}
 }
}
function drawGuide(m){
 const {id,free}=s.mission,n=s.items.length;
 const [title,brief]=tasks[id]??[s.mission.name,s.mission.brief];
 const active=E.active(s),ready=active&&m.count>0&&!E.issues(s).length;
 const phase=s.expired?'expired':s.done?'done':!active?'start':ready?'ready':'load';
 const tools=!!(active&&(manual||free));
 const ordinary=phase==='load'&&!tools;
 const next=s.items.find(o=>!o.loaded);
 const isAll=m.count===n, over=id==='overload';
 if(document.body.dataset.phase!==phase&&['expired','done'].includes(phase)){
  dismissSheets();panel.scrollTop=0
 }
 document.body.dataset.phase=phase;
 document.body.dataset.task=id;
 document.body.classList.toggle('advanced',tools);
 $('benchName').textContent=embedded?(phase==='load'||phase==='ready'?title:'Tanja · Lasteverkstad'):'LOAD MASTER';
 $('start').hidden=phase!=='start';
 $('reset').hidden=phase==='start';
 $('autoSecure').hidden=!active||ready||!n;
 $('autoSecure').disabled=testing;
 $('autoSecure').textContent=over?'Last og sikre 600 kg eller meir':isAll?'Sikre alt':'Last og sikre alt';
 $('manualMode').hidden=!active||free;
 $('manualMode').disabled=testing;
 $('manualMode').textContent=tools?'Enkel lasting':'Verktøy';
 $('manualMode').setAttribute('aria-expanded',String(tools));
 $('pieceNext').hidden=!(ordinary&&next&&['garden','ombruk'].includes(id));
 $('pieceNext').textContent=next?'Legg på '+next.name.toLocaleLowerCase('nn-NO'):'';
 $('tryAgain').hidden=phase!=='expired'&&phase!=='done';
 if(!tools||ready)$('checkTools').hidden=!ready;
 if(ready)$('finish').textContent=job?'Køyr vidare':embedded?'Fullfør øvinga':'Fullfør';
 const timed=s.playMode==='timed';
 const info={
  start:[timed?'På tid':job?'Oppdrag':'Øving',title,brief],
  load:['Autosikring',isAll?'Fest lasta':title,extraHint||(timed?'Dra sjølv for rekord. Med hjelp tel ikkje tida.':isAll?'Trykk éin gong for å festa heile lasset.':'Dra tinga på hengaren, eller få hjelp.')],
  ready:['Godkjend','Klar for tur!',extraHint||'Lasta er sikra.'],
  expired:['Tida er ute',title,'Prøv på nytt. Du kan få hjelp med heile lasset.'],
  done:['Fullført',title,s.assisted?'Fullført med lastehjelp.':s.message]
 }[phase];
 $('workPhase').textContent=info[0];
 $('workTitle').textContent=info[1];
 $('workText').textContent=info[2];
 $('workMeter').hidden=!active||tools;
 $('workMeter').textContent=m.count+' av '+n+' på planet  ·  '+m.load+' kg';
 $('workMeter').style.setProperty('--packed',(ready?100:n?100*m.count/n:0)+'%');
 if(tools&&extraHint)$('hint').textContent=extraHint;
 if(sceneError)$(tools?'hint':'workText').textContent='3D kunne ikkje starta. Prøv å opna verkstaden på nytt.';
}
$('manualMode').onclick=()=>{
 if(testing||!E.active(s))return;
 manual=!manual;openStep('load');panel.scrollTop=0;
};
$('tryAgain').onclick=()=>{reset();focusPrimary()};
function assistedLoad(single){
 if(!E.active(s)||testing||padPause.paused)return;
 const out=autoLoad(s);
 if(!out.ok||E.issues(out.game).length){
  extraHint=out.ok?'Flytt lasta og prøv igjen.':out.message;
  sound.play('error');refresh();return
 }
 if(single){
  const next=s.items.find(o=>!o.loaded);
  const pos=out.game.items.find(o=>o.id===next?.id);
  if(!pos?.loaded||out.rearranged||!E.place(s,next.id,pos.x,pos.z,pos.rot)){
   extraHint='Trykk «Last og sikre alt» for å fordela lasta på nytt.';
   refresh();return
  }
  s.selected=s.items.find(o=>!o.loaded)?.id??next.id;
  extraHint='';sound.play('drop')
 }else{
  s=out.game;manual=false;step='check';mode='load';scene?.mode(mode);
  extraHint=out.message;sound.play('rig')
 }
 s.assisted=true;closeObject();refresh();focusPrimary();
}
$('autoSecure').onclick=()=>assistedLoad(false);
$('pieceNext').onclick=()=>assistedLoad(true);

refresh();import('./load-render-22.mjs?v=guide30').then(({makeScene})=>{scene=makeScene($('scene'));scene.bind({active:()=>!testing&&E.active(s),select:choose,tap:()=>{if(step==='load')openObject()},dismiss:closeObject,dragging:closeObject,rigHint:v=>{$('dropHint').hidden=!v;$('dropHint').dataset.state='';$('dropHint').textContent=v},rig:(type,a,b)=>{const ok=type==='net'?E.pullNet(s,a,b):E.setRig(s,s.selected,type,a,b);sound.play(ok?'rig':'error');refresh()},preview:(height,support,status,rot,projection)=>{$('dropHint').hidden=!status;$('dropHint').dataset.state=status??'';$('dropHint').textContent=!status?'':status==='blocked'?'Ta av det som ligg oppå først':status==='ground'?'Slepp for å setja av':status==='invalid'?'Ikkje plass her':(support?'Stabla · ':'Lasta · ')+height+' cm · '+rot+'°';if(projection){$('ball').textContent='≈ '+projection.ball.toFixed(1)+' kg';$('ball').className=projection.ball<E.minBall(projection.mass)||projection.ball>E.spec.ballMax?'bad':'';$('overhang').textContent=projection.over.toFixed(2)+' m';if(projection.geometry.over>0){$('packing').hidden=false;$('packing').textContent=projection.geometry.inside.toFixed(2)+' m innpå · '+(projection.geometry.extraOver>.01?'Flytt '+projection.geometry.extraOver.toFixed(2)+' m fram':'Min. overheng')+' · '+Math.round(projection.geometry.holdN)+' N';}}},rotate:id=>{E.rotate(s,id);refresh()},unload:id=>{E.remove(s,id);refresh()},drop:(id,x,z,rot)=>{extraHint='';if(E.place(s,id,Math.round(x*100)/100,Math.round(z*100)/100,rot)){const o=selected();sound.play('drop',o?.kind,o?.kg);try{navigator.vibrate?.(18)}catch{}}else if(!manual)extraHint=s.message;refresh()},cancel:refresh});scene.mode(mode);scene.update(s)}).catch(err=>{scene=null;sceneError=String(err.stack||err);drawGuide(E.metrics(s));console.error(err)});if(embedded){
 const pad=installLoadPad({spec:E.spec,anchors:E.anchors,getStep:()=>step,getTool:()=>rigTool,
  active:()=>!!scene&&!testing&&E.active(s),cycle,selected,loaded:()=>s.items.filter(o=>o.loaded),view:mode=>scene?.view(mode),
  rotate:()=>{$('rotate').click()},
  place:({x,z})=>{const ok=E.place(s,s.selected,x,z);sound.play(ok?'drop':'error');refresh();return ok;},
  secure:(type,a,b)=>{const ok=type==='net'?E.pullNet(s,a,b):E.setRig(s,s.selected,type,a,b);sound.play(ok?'rig':'error');refresh();return ok;}
 });
 const dialog=document.createElement('dialog');
 dialog.id='loadPadPaused';
 dialog.setAttribute('aria-labelledby','loadPadPauseTitle');
 dialog.innerHTML='<strong id="loadPadPauseTitle">Kontrollen blei kopla frå</strong><p>Klokka er stoppa. Lasta ligg som før.</p><button type="button" autofocus>Hald fram</button>';
 document.body.append(dialog);
 function resume(){
  if(!padPause.resume())return;
  last=performance.now();dialog.close();clock();
 }
 dialog.querySelector('button').onclick=resume;
 dialog.oncancel=event=>event.preventDefault();
 window.gtanjaLoadPadLost=()=>{
  if(!padPause.lost(s)||dialog.open)return;
  last=performance.now();pad.dismiss();dialog.showModal();clock();
 };
 window.gtanjaLoadPad=report=>{
  if(!padPause.paused){
   if(report.used&&report.edges?.includes(2)&&E.active(s)&&!manual){manual=true;openStep('load')}
   return pad.handle(report)
  }
  if(report.edges?.includes(0))resume();
  return true;
 };
}
window.loadDiagnostics=()=>({state:s,metrics:E.metrics(s),issues:E.issues(s),renderer:!!scene,sceneError,testing,step,point:(id,world)=>scene?.screenPoint(id,world)});

function drawGate(){const g=s.gate;const ext=E.extensionInfo(s),p=s.extensions[panelKey];$('gateTab').classList.toggle('on',equipmentTab==='gate');$('extensionTab').classList.toggle('on',equipmentTab==='extension');$('gateControls').hidden=equipmentTab!=='gate';$('extensionControls').hidden=equipmentTab!=='extension';$('extensionInfo').textContent=Math.round(ext.height*100)+' cm · '+ext.volume.toFixed(1)+' m³ · '+ext.mass+' kg · '+E.payloadLimit(s)+' kg nyttelast';for(const b of document.querySelectorAll('[data-panel]')){const v=s.extensions[b.dataset.panel];b.classList.toggle('on',b.dataset.panel===panelKey);b.textContent=b.dataset.label+(v.mounted?(v.a&&v.b?' ✓':' !'):'')}$('extMount').hidden=p.mounted;$('extRemove').hidden=$('extA').hidden=$('extB').hidden=!p.mounted;$('extA').textContent='Lås A: '+(p.a?'festa':'open');$('extB').textContent='Lås B: '+(p.b?'festa':'open');for(const b of document.querySelectorAll('[data-extension]'))b.disabled=!E.active(s);$('gateOpen').textContent=g.position==='removed'?'Luke av':g.position==='open'?'Luke open':ext.count?'Karm '+ext.count+'/4':'Karm/luke';$('gateState').textContent=g.position==='removed'?'Demontert':g.position==='open'?'Nedfelt':g.left&&g.right?'Lukka og låst':'Lukka – ikkje ferdig låst';$('gateLeft').textContent='Venstre: '+(g.left?'låst':'open');$('gateRight').textContent='Høgre: '+(g.right?'låst':'open');for(const id of ['gateLeft','gateRight'])$(id).hidden=g.position!=='closed';$('gateLower').hidden=g.position!=='closed';$('gateRemove').hidden=$('gateRaise').hidden=g.position!=='open';$('gateMount').hidden=g.position!=='removed';for(const b of document.querySelectorAll('[data-gate]'))b.disabled=!E.active(s);$('gateHint').textContent=s.net?'Løys nettet før du opnar luka.':s.message}
$('mark').onclick=()=>{E.markLoad(s);refresh()};$('testDrive').onclick=()=>{if(testing||!E.active(s))return;const p=E.prepareTrial(s);sound.play('trial');if(!scene){s.message='3D er ikkje klar.';refresh();return}testing=true;const original=s;s.message=p.ok?'Prøve: '+(p.moves.length?'kontrollert setjing':'last held seg i ro'):'Prøve: '+(p.visual.find(v=>!v.ok)?.reason??E.issues(s)[0]??'Ikkje godkjend');refresh();scene.trial(p.visual,()=>{testing=false;if(s!==original)return;if(p.moves.length)E.commitTrial(s,p);sound.play(p.ok?'rig':'error');refresh()})};$('gateOpen').onclick=()=>{equipmentTab='gate';scene?.view('rear');$('gatePanel').hidden=false;drawGate()};$('gateClose').onclick=()=>{$('gatePanel').hidden=true;scene?.view('overview')};for(const b of document.querySelectorAll('[data-gate]'))b.onclick=()=>{sound.play(E.gateAction(s,b.dataset.gate)?'gate':'error');refresh()};

$('gateTab').onclick=()=>{equipmentTab='gate';scene?.view('rear');drawGate()};$('extensionTab').onclick=()=>{equipmentTab='extension';scene?.view('overview');drawGate()};for(const b of document.querySelectorAll('[data-panel]'))b.onclick=()=>{panelKey=b.dataset.panel;drawGate()};for(const b of document.querySelectorAll('[data-extension]'))b.onclick=()=>{sound.play(E.extensionAction(s,panelKey,b.dataset.extension)?'gate':'error');refresh()};

function drawStability(){if($('stabilityPanel').hidden)return;const p=E.stability(s,scenarios[$('scenario').value]??scenarios.static),v=p.reaction;const kg=n=>n.toFixed(1)+' kg';$('stBall').textContent=kg(v.ball);$('stAxle').textContent=kg(v.axle);$('stLeft').textContent=kg(v.leftWheel);$('stRight').textContent=kg(v.rightWheel);$('stCG').textContent=Math.round(p.cg.y*100)+' cm over vegen · '+Math.round(p.cg.x*100)+' cm side · '+Math.round(p.cg.z*100)+' cm bak kula';$('stNote').textContent=v.unloaded||v.ballLift?'Avlasting: flytt last lågare og mot midten.':v.warning?'Liten reserve i spelmodellen.':'Hjul og kule har positiv berekna last.';$('stNote').className=v.warning?'bad':'';const e=p.envelope;$('stEnvelope').textContent='Kule '+e.minBall.toFixed(1)+'–'+e.maxBall.toFixed(1)+' kg · '+(e.wheelLift?'Hjulløft i minst eitt lasttilfelle':e.ballLift?'Kuleløft i minst eitt lasttilfelle':'Positiv hjullast og kulelast i alle viste tilfelle');$('stEnvelope').className=e.wheelLift||e.ballLift?'bad':'';const anchors=$('stAnchors');anchors.replaceChildren(...Object.entries(E.anchorLoads(s)).map(([id,kg])=>{const a=document.createElement('span');a.textContent=id+' · '+Math.round(kg)+' / '+E.rigSpec.anchorCapacity+' kg';a.classList.toggle('bad',kg>E.rigSpec.anchorCapacity);return a}));for(const [id,n] of [['stBarL',v.leftWheel],['stBarR',v.rightWheel]]){$(id).style.width=Math.max(0,Math.min(100,100*n/Math.max(1,v.axle)))+'%';$(id).classList.toggle('badbar',n<=0)}}
$('stabilityOpen').onclick=()=>{$('stabilityPanel').hidden=false;scene?.showCG(true);drawStability()};$('stabilityClose').onclick=()=>{$('stabilityPanel').hidden=true;scene?.showCG(false)};$('scenario').onchange=drawStability;

$('sound').checked=sound.enabled;$('sound').onchange=()=>sound.enable($('sound').checked);
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden&&draftKey)writeDraft(localStorage,draftKey,s)});addEventListener('pagehide',()=>{if(draftKey)writeDraft(localStorage,draftKey,s)});

$('objectMenuOpen').onclick=()=>{$('objectMenu').hidden?openObject():closeObject()};$('objectClose').onclick=closeObject;$('cameraOpen').onclick=()=>{closeObject();$('cameraPanel').hidden=!$('cameraPanel').hidden};$('cameraClose').onclick=()=>$('cameraPanel').hidden=true;$('gameOpen').onclick=()=>{closeObject();$('cameraPanel').hidden=true;$('gamePanel').hidden=false};$('gameClose').onclick=()=>$('gamePanel').hidden=true;$('mission').addEventListener('change',()=>$('gamePanel').hidden=true);$('playMode').addEventListener('change',()=>$('gamePanel').hidden=true);document.addEventListener('keydown',ev=>{if(ev.key==='Escape')dismissSheets()});

// Loopback-only QA fixture: invokes real engine operations, not approval shortcuts.
if(embedded&&['127.0.0.1','localhost'].includes(location.hostname)&&query.get('qa')==='pilot85')window.qaPackPilot85=()=>{
const cases={ombruk:{positions:[[-.5,.325,0],[0,.325,0],[.5,.325,0]],modes:[0,0,0]},garden:{positions:[[-.3,.55,0],[.3,1.25,0],[-.3,1.25,0],[.3,.55,0]],modes:[2,1,1,2]}},c=cases[s.mission.id];if(!c||s.started||!scene)return {ok:false};if(!E.start(s))return {ok:false};manual=true;for(let i=0;i<c.positions.length;i++)if(!E.place(s,s.items[i].id,...c.positions[i]))return {ok:false,at:i};E.toggleGroup(s);E.toggleNet(s);for(let i=0;i<c.modes.length;i++){if(c.modes[i]&1)E.secure(s,s.items[i].id);if(c.modes[i]&2)E.longitudinal(s,s.items[i].id)}refresh();return {ok:E.issues(s).length===0,issues:E.issues(s),mass:E.metrics(s).load};
};
