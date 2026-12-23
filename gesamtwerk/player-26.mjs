const tasks={boxes:'Hent kassane',wood:'Hent materialane',patient:'Hent pasienten',water:'Hent sløkkjeutstyret',crowd:'Hent passasjerane',goat:'Hent dyret',tracker:'Hent sporingsutstyret',unload:'Lever lasta',stop:'Stopp',repair:'Sjekk bilen',fuel:'Fyll tanken',wash:'Vask Tanja',reverse:'Rygg inn',talk:'Snakk med Per',academy:'Ta ryggjeprøva',fire:'Sløkk brannen',raceStart:'Start løpet',playStart:'Start aktiviteten'};
export function goalAction(s,goal){
 const action=s.action||tasks[s.kind]||s.text||'Køyr til målet';
 return action.toLowerCase().includes(goal.toLowerCase())?action:action+' · '+goal
}
export function direction(s,goal,d,speed,fallback){
 if(!Number.isFinite(d)||!tasks[s.kind]||['reverse','fire','wash','raceStart'].includes(s.kind))return fallback;
 if(d>=24)return 'Køyr til '+goal+' · '+Math.round(d)+' m';
 if(d>=10)return 'Køyr inn i feltet ved '+goal;
 if(Math.abs(speed)>.45)return 'Stopp i feltet ved '+goal;
 return fallback
}
export function renderRadio({radio,add,button,body,save}){
 const state=radio.state();
 const head=add('section','');head.className='onAir';
 const dial=add('small','',head);dial.id='nowStation';
 const track=add('strong','',head);track.id='radioNow';
 const artist=add('p','',head);artist.id='radioArtist';
 const progress=add('progress','',head);progress.id='songProgress';progress.setAttribute('aria-label','Framdrift i låta');
 const actions=add('div','',head);actions.className='radioActions';
 function update(fn){fn();save();paintRadio(radio.state())}
 function start(){if(!radio.state().enabled)radio.toggle();radio.unlock()}
 button('Førre låt',()=>update(()=>{radio.previous();start()}),actions);
 button('Spel',()=>update(()=>{const st=radio.state();if(!st.enabled||['Avspeling sperra','Ingen spor tilgjengelege','Lydfeil'].includes(st.status))start();else radio.toggle()}),actions).id='listenToggle';
 button('Neste låt',()=>update(()=>{radio.next();start()}),actions);
 const volume=add('label','Volum',head);const input=add('input','',volume);input.type='range';input.min=0;input.max=1;input.step=.05;input.value=state.volume;input.oninput=()=>{radio.setVolume(+input.value);save()};
 const favourites=add('div','');favourites.className='tanjaSongs';
 for(const [id,theme,label] of [['playTanja','dance','♫  Dronninga av vegen'],['playNight','godnatt','☾  God natt, vesle verda']]){
  button(label,()=>update(()=>{radio.playTheme(theme);radio.unlock()}),favourites).id=id
 }
 const grid=add('div','');grid.className='radioStations';
 for(const [i,station] of radio.stations.entries()){
  const b=button(station.name,()=>update(()=>{radio.select(i);start()}),grid);b.dataset.station=i;add('small',station.genre,b)
 }
 const sources=add('div','');sources.className='licences';
 for(const id of ['radioSource','radioLicense']){const a=add('a',id==='radioSource'?'Musikkjelde':'',sources);a.id=id;a.target='_blank';a.rel='noopener noreferrer'}
 paintRadio(state)
}
export function paintRadio(s){
 const by=id=>document.getElementById(id);if(!by('nowStation'))return;
 const label=(id,v)=>{if(by(id).textContent!==v)by(id).textContent=v};
 label('nowStation','RADIO TANJA   /   '+s.name);label('radioNow',s.track.title);label('radioArtist',s.track.artist+' · '+s.status);
 label('listenToggle',!s.enabled?'Spel':['Avspeling sperra','Ingen spor tilgjengelege','Lydfeil'].includes(s.status)?'Prøv att':'Pause');
 for(const [id,key] of [['playTanja','dance'],['playNight','godnatt']])by(id).setAttribute('aria-pressed',String(s.enabled&&s.track.themeId===key));
 const bar=by('songProgress');bar.max=s.duration||1;bar.value=s.duration?s.position:0;
 for(const b of document.querySelectorAll('.radioStations button'))b.setAttribute('aria-pressed',String(+b.dataset.station===s.index));
 for(const [id,url] of [['radioSource',s.track.source],['radioLicense',s.track.licenseUrl]]){const a=by(id);a.hidden=!url;a.href=url||'#'}
 label('radioLicense',' · '+(s.track.license||''))
}
