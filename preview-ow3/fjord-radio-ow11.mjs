// Actual recorded, openly licensed music. No synthesized fallback.
const mac=(title,isrc)=>({title,artist:'Kevin MacLeod',license:'CC BY 4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/',source:'https://incompetech.com/music/royalty-free/index.html?isrc='+isrc,url:'https://incompetech.com/music/royalty-free/mp3-royaltyfree/'+encodeURIComponent(title)+'.mp3',fallback:'https://raw.githubusercontent.com/noobsandnerdsgroup/audio/24a545705ba6277d03c2c2d736048a72ff12d681/'+encodeURIComponent(title)+'.mp3'});
const commons=(title,artist,file,license,licensePath)=>({title,artist,license,licenseUrl:'https://creativecommons.org/licenses/'+licensePath+'/',source:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file),url:'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(file)});
export const stations=[
 {name:'Tanja Country',genre:'Country og swing',tanjaVersion:'country',tracks:[mac('Hillbilly Swing','USUAN1900032'),mac('Southern Gothic','USUAN2300004')]},
 {name:'Bos Wars Rock',genre:'Rock og tung instrumental',tanjaVersion:'rock',tracks:[commons('Stagepop','Kjartan Abel','Stagepop-by-Kjartan-Abel.ogg','CC BY-SA 4.0','by-sa/4.0'),mac('Crusade - Heavy Industry','USUAN1800022')]},
 {name:'Fjord Dance',genre:'Elektronisk dansemusikk',tanjaVersion:'dance',tracks:[mac('Raving Energy','USUAN1900013'),mac('Raving Energy (faster)','USUAN1900012')]},
 {name:'Benzen FM',genre:'Funk og festmusikk',tanjaVersion:'dansband',tracks:[mac('Boogie Party','USUAN2200002'),mac('I Got a Stick Arr Bryan Teoh','USUAN2200004')]},
 {name:'Balkan Turbo',genre:'Bulgarsk folkrock',tanjaVersion:'balkan',tracks:[commons('Samodiva','Balkandji','Balkandji - Samodiva.ogg','CC BY 2.0','by/2.0')]},
 {name:'Hardanger kveld',genre:'Rolig kveldsradio',tanjaVersion:'akustisk',tracks:[mac('Chill Wave','USUAN1600048'),mac('Late Night Radio','USUAN2100003')]}
];
// Original song versions will be added only once licensed vocal audio is available.
export function createRadio(_ctx,makeAudio=()=>new Audio()){
 const audio=makeAudio();audio.preload='none';
 let index=0,pos=0,enabled=true,volume=.45,wanted=false,unlocked=false,status='Klar',fallback=false,attempts=0,pending=false,epoch=0,loaded=false;
 const track=()=>stations[index].tracks[pos];
 function play(){if(!unlocked||!enabled||!wanted||pending||status==='Avspeling sperra'||status==='Ingen spor tilgjengelege')return;if(!loaded)load();if(!audio.paused)return;const e=epoch;pending=true;status='Lastar';Promise.resolve(audio.play()).then(()=>{if(e!==epoch)return;status='Spelar';pending=false;if(!wanted||!enabled)audio.pause()}).catch(err=>{if(e!==epoch)return;pending=false;status=err?.name==='NotAllowedError'?'Avspeling sperra':'Lydfeil';if(status==='Lydfeil')failed()})}
 function load(useFallback=false){epoch++;pending=false;fallback=useFallback;audio.src=useFallback?track().fallback:track().url;audio.volume=volume;loaded=true;status='Klar';}
 function advance(){pos=(pos+1)%stations[index].tracks.length;load();play()}
 function failed(){if(!fallback&&track().fallback){load(true);play();return}if(++attempts>=stations[index].tracks.length){status='Ingen spor tilgjengelege';audio.pause();return}advance()}
 audio.addEventListener('ended',()=>{attempts=0;advance()});
 audio.addEventListener('playing',()=>{attempts=0;status='Spelar'});
 audio.addEventListener('error',()=>{if(loaded&&status!=='Ingen spor tilgjengelege')failed()});
 return {stations,tick(on){if(wanted===!!on)return;wanted=!!on;if(!wanted){audio.pause();if(status==='Spelar')status='Pause'}else play()},unlock(){unlocked=true;wanted=true;attempts=0;if(status==='Avspeling sperra'||status==='Ingen spor tilgjengelege'){loaded=false;status='Klar'}play()},select(i){index=Math.max(0,Math.min(stations.length-1,Math.trunc(Number(i)||0)));pos=0;attempts=0;audio.pause();loaded=false;status='Klar';if(wanted&&unlocked&&enabled)play()},next(){attempts=0;advance()},toggle(){enabled=!enabled;if(!enabled){audio.pause();status='Av'}else{status='Klar';play()}return enabled},setVolume(v){if(Number.isFinite(Number(v)))volume=Math.max(0,Math.min(1,Number(v)));audio.volume=volume},state:()=>({index,enabled,volume,name:stations[index].name,track:track(),status,position:Number.isFinite(audio.currentTime)?audio.currentTime:0})};
}
