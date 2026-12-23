import {validTrack} from './radio-core-320.mjs';
import {themeTitle,themeVersions,bundledThemes} from './tanja-theme-ow11.mjs?v=jul26';
// Actual recorded, openly licensed music. No synthesized fallback.
const mac=(title,isrc)=>({title,artist:'Kevin MacLeod',license:'CC BY 4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/',source:'https://incompetech.com/music/royalty-free/index.html?isrc='+isrc,url:'https://incompetech.com/music/royalty-free/mp3-royaltyfree/'+encodeURIComponent(title)+'.mp3',fallback:'https://raw.githubusercontent.com/noobsandnerdsgroup/audio/24a545705ba6277d03c2c2d736048a72ff12d681/'+encodeURIComponent(title)+'.mp3'});
const commons=(title,artist,file,license,licensePath)=>({title,artist,license,licenseUrl:'https://creativecommons.org/licenses/'+licensePath+'/',source:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file),url:'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(file)});
export const stations=[
 {name:'Tanja Country',genre:'Country og swing',tanjaVersion:'country',tracks:[mac('Hillbilly Swing','USUAN1900032'),mac('Southern Gothic','USUAN2300004')]},
 {name:'Bos Wars Rock',genre:'Rock og tung instrumental',tanjaVersion:'rock',tracks:[commons('Stagepop','Kjartan Abel','Stagepop-by-Kjartan-Abel.ogg','CC BY-SA 4.0','by-sa/4.0'),mac('Crusade - Heavy Industry','USUAN1800022')]},
 {name:'Fjord Dance',genre:'Elektronisk dansemusikk',tanjaVersion:'dance',tracks:[mac('Raving Energy','USUAN1900013'),mac('Raving Energy (faster)','USUAN1900012')]},
 {name:'Benzen FM',genre:'Funk og festmusikk',tanjaVersion:'dansband',tracks:[mac('Boogie Party','USUAN2200002'),mac('I Got a Stick Arr Bryan Teoh','USUAN2200004')]},
 {name:'Balkan Turbo',genre:'Bulgarsk folkrock',tanjaVersion:'balkan',tracks:[commons('Samodiva','Balkandji','Balkandji - Samodiva.ogg','CC BY 2.0','by/2.0')]},
 {name:'Hardanger kveld',genre:'Roleg kveldsradio',tanjaVersion:'akustisk',tracks:[
  {title:'God natt, vesle verda',artist:'Tanja · Godnattsongen',themeId:'godnatt',
   url:new URL('./godnatt.mp3',import.meta.url).href,license:'',source:'',licenseUrl:''},
  mac('Chill Wave','USUAN1600048'),mac('Late Night Radio','USUAN2100003')]}
];
// Bundled recordings and private tracks share the same playback and volume controls.
export function createRadio(_ctx,makeAudio=()=>new Audio()){
 const audio=makeAudio();audio.preload='none';const channels=stations.map(s=>({...s,tracks:[...s.tracks]})),themeUrls=new Map();
 let index=0,pos=0,enabled=true,volume=.45,wanted=false,unlocked=false,status='Klar',fallback=false,attempts=0,pending=false,epoch=0,loaded=false;
 const track=()=>channels[index].tracks[pos];
 const studioMap={gold:'akustisk',heavy:'rock',balkan:'balkan',auto:'dance',folk:'akustisk',chill:'akustisk',country:'country',night:'dance'},studioUrls=new Map();let studioRecords=[];
 function appendStudio(){for(const c of channels)c.tracks=c.tracks.filter(t=>!t.studioId);for(const t of studioRecords){const c=channels.find(c=>c.tanjaVersion===studioMap[t.station]);if(!c)continue;let u=studioUrls.get(t.id);if(!u){u=URL.createObjectURL(t.blob);studioUrls.set(t.id,u)}c.tracks.push({title:t.title,artist:'Radio Tanja · lokal fil',license:'Privat lydfil · oppgitt bruksrett',licenseUrl:'',source:'',url:u,studioId:t.id});}}
 function setStudioTracks(records){const old=track()?.url;studioRecords=records.filter(validTrack);const ids=new Set(studioRecords.map(t=>t.id));for(const [id,u] of studioUrls)if(!ids.has(id)){URL.revokeObjectURL(u);studioUrls.delete(id)}appendStudio();const found=channels[index].tracks.findIndex(t=>t.url===old);pos=found<0?0:found;if(track()?.url!==old){invalidate();play()}}
 function play(){if(!unlocked||!enabled||!wanted||pending||status==='Avspeling sperra'||status==='Ingen spor tilgjengelege')return;if(!loaded)load();if(!audio.paused)return;const e=epoch;pending=true;status='Lastar';Promise.resolve(audio.play()).then(()=>{if(e!==epoch)return;status='Spelar';pending=false;if(!wanted||!enabled)audio.pause()}).catch(err=>{if(e!==epoch)return;pending=false;status=err?.name==='NotAllowedError'?'Avspeling sperra':'Lydfeil';if(status==='Lydfeil')failed()})}
 // Remember the user's last track even when unavailable streams auto-skip.
 const history=[];
 function remember(){
  history.push(track().url);
  if(history.length>30)history.shift()
 }
 function previous(){
  attempts=0;
  const list=channels[index].tracks;
  let i=-1;
  while(history.length&&i<0){
   const url=history.pop();
   i=list.findIndex(t=>t.url===url)
  }
  pos=i>=0?i:(pos+list.length-1)%list.length;
  load();play()
 }
 function invalidate(){history.length=0;epoch++;pending=false;audio.pause();loaded=false;status='Klar';attempts=0;}
 function load(useFallback=false){epoch++;pending=false;fallback=useFallback;audio.src=useFallback?track().fallback:track().url;audio.volume=volume;loaded=true;status='Klar';}
 function advance(){pos=(pos+1)%channels[index].tracks.length;load();play()}
 function failed(){if(!fallback&&track().fallback){load(true);play();return}if(++attempts>=channels[index].tracks.length){status='Ingen spor tilgjengelege';audio.pause();return}advance()}
 audio.addEventListener('ended',()=>{attempts=0;remember();advance()});
 audio.addEventListener('playing',()=>{attempts=0;status='Spelar'});
 audio.addEventListener('error',()=>{if(loaded&&audio.error!==null&&status!=='Ingen spor tilgjengelege')failed()});
 return {stations:channels,setStudioTracks,themeStatus:()=>themeVersions.map(v=>({...v,privateRecording:themeUrls.has(v.id),ready:channels.some(c=>c.tracks.some(t=>t.themeId===v.id))})),setThemes(records){const playing=track(),oldUrl=playing?.url;for(const u of themeUrls.values())URL.revokeObjectURL(u);themeUrls.clear();for(const c of channels)c.tracks=stations.find(s=>s.tanjaVersion===c.tanjaVersion).tracks.slice();for(const v of themeVersions){const local=records.find(r=>r.id===v.id),bundled=bundledThemes.find(r=>r.id===v.id),ch=channels.find(c=>c.tanjaVersion===v.id);if(!ch||!local&&!bundled)continue;let url=bundled?.url;if(local){url=URL.createObjectURL(local.blob);themeUrls.set(v.id,url)}ch.tracks.unshift({title:themeTitle+' · '+v.label,artist:local?'Privat innspeling':bundled.artist,license:local?'Privat lydfil':bundled.license,licenseUrl:local?'':bundled.licenseUrl,source:local?'':bundled.source,url,themeId:v.id})}appendStudio();const preserved=channels[index].tracks.findIndex(t=>t.url===oldUrl);pos=preserved>=0?preserved:0;if(track().url!==oldUrl){invalidate();play()}},playTheme(id){const i=channels.findIndex(c=>c.tracks.some(t=>t.themeId===id));if(i<0)return false;enabled=true;index=i;pos=channels[i].tracks.findIndex(t=>t.themeId===id);invalidate();play();return true},tick(on){if(wanted===!!on)return;wanted=!!on;if(!wanted){audio.pause();if(status==='Spelar')status='Pause'}else play()},unlock(){unlocked=true;wanted=true;attempts=0;if(status==='Avspeling sperra'||status==='Ingen spor tilgjengelege'){loaded=false;status='Klar'}play()},select(i){index=Math.max(0,Math.min(channels.length-1,Math.trunc(Number(i)||0)));pos=0;invalidate();if(wanted&&unlocked&&enabled)play()},previous,next(){attempts=0;remember();advance()},toggle(){enabled=!enabled;if(!enabled){audio.pause();status='Av'}else{status='Klar';play()}return enabled},setVolume(v){if(Number.isFinite(Number(v)))volume=Math.max(0,Math.min(1,Number(v)));audio.volume=volume},state:()=>({index,enabled,volume,name:channels[index].name,track:track(),status,duration:Number.isFinite(audio.duration)?audio.duration:0,position:Number.isFinite(audio.currentTime)?audio.currentTime:0})};
}
