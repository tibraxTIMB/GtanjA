export function visualPolicy(selected){return [.75,1,1.5,1.75].includes(selected)?selected:1}
export function textPages(text,limit=140){const words=String(text??'').trim().split(/\s+/).filter(Boolean),pages=[];let line='';for(const word of words){if(line&&line.length+1+word.length>limit){pages.push(line);line=''}line+=(line?' ':'')+word}if(line)pages.push(line);return pages.length?pages:['']}
// Page content and choices independently, preserving the actual game buttons and callbacks.
export function installReadingPages(doc){
 const win=doc.defaultView,by=id=>doc.getElementById(id),states={dialogue:{text:0,choices:0},story:{text:0,choices:0}};let queued=false;
 const originals=new WeakMap(),written=new WeakMap();
 const panels={dialogue:by('dialoguePanel'),story:by('storyPanel')};
 const bars={};
 for(const [kind,panel] of Object.entries(panels)){
  const bar=doc.createElement('div');bar.className='readingNav';bar.dataset.kind=kind;
  const make=(label,fn)=>{const b=doc.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;bar.append(b);return b};
  const prev=make('‹ Replikk',()=>{states[kind].text--;refresh(kind)}),next=make('Replikk ›',()=>{states[kind].text++;refresh(kind)});
  const more=make('Fleire val ›',()=>{states[kind].choices++;refresh(kind)});
  const status=doc.createElement('span');status.className='readingStatus';status.setAttribute('aria-live','polite');bar.append(status);
  bar.hidden=true;if(kind==='dialogue')panel.insertBefore(bar,by('dialogueChoices'));else panel.insertBefore(bar,by('storyChoices'));
  bars[kind]={bar,prev,next,more,status};
 }
 function original(el){const current=el.textContent;if(!originals.has(el)||current!==written.get(el)){originals.set(el,current)}return originals.get(el)}
 function write(el,value){written.set(el,value);if(el.textContent!==value)el.textContent=value}
 function hide(el,on){if(el.hidden!==on)el.hidden=on}
 function refresh(kind){const panel=panels[kind],s=states[kind],ui=bars[kind];if(panel.hidden)return;const short=win.innerHeight<500,limit=short?110:win.innerWidth<420?145:220;let el,source;
  if(kind==='dialogue'){const feed=by('dialogueFeed');const rows=[...feed.children];const history=panel.classList.contains('showHistory');if(history){source=rows.flatMap(row=>textPages(original(row.querySelector('p')),limit).map(text=>({row,text})));s.text=Math.max(0,Math.min(s.text,source.length-1));for(const row of rows)row.classList.toggle('readingOff',row!==source[s.text]?.row);const row=source[s.text]?.row;if(row)write(row.querySelector('p'),source[s.text].text);el=null}else{for(const row of rows){row.classList.remove('readingOff');const p=row.querySelector('p');if(p&&originals.has(p)&&!row.classList.contains('dialogueLatest'))write(p,original(p))}el=feed.querySelector('.dialogueLatest p');if(el)source=[original(el)]}}else{el=by('storyPrompt');source=textPages(original(el),limit)}
  source=source??[''];s.text=Math.max(0,Math.min(s.text,source.length-1));if(el)write(el,source[s.text]);
  const choices=by(kind==='dialogue'?'dialogueChoices':'storyChoices'),buttons=[...choices.children].filter(e=>e.tagName==='BUTTON'&&!e.classList.contains('routeToggle'));
  // Story buttons stay in their original order; route information is explicitly expandable.
  const pageSize=kind==='dialogue'?(short?2:3):short?2:4;const count=Math.max(1,Math.ceil(buttons.length/pageSize));s.choices=(s.choices%count+count)%count;buttons.forEach((e,i)=>e.classList.toggle('readingOff',Math.floor(i/pageSize)!==s.choices));
  hide(ui.prev,source.length<=1);ui.prev.disabled=s.text===0;hide(ui.next,source.length<=1);ui.next.disabled=s.text>=source.length-1;hide(ui.more,count<=1);const caption=[source.length>1?'Tekst '+(s.text+1)+'/'+source.length:'',count>1?'Val '+(s.choices+1)+'/'+count:''].filter(Boolean).join(' · ');if(ui.status.textContent!==caption)ui.status.textContent=caption;hide(ui.bar,source.length<=1&&count<=1);
  if(kind==='story'){const route=choices.querySelector('.missionBriefSteps');if(route&&!route.previousElementSibling?.classList.contains('routeToggle')){const b=doc.createElement('button');b.type='button';b.className='routeToggle';b.textContent='Sjå alle etappane';route.before(b);route.classList.add('routeCollapsed');let stage=-1;const rows=[...route.children];b.onclick=()=>{stage++;if(stage>=rows.length)stage=-1;route.classList.toggle('routeCollapsed',stage<0);rows.forEach((li,i)=>li.classList.toggle('readingOff',i!==stage));b.textContent=stage<0?'Sjå etappane':stage===rows.length-1?'Lukk etappane':'Neste etappe · '+(stage+1)+'/'+rows.length;};}}
 }
 function schedule(){if(queued)return;queued=true;win.requestAnimationFrame(()=>{queued=false;refresh('dialogue');refresh('story')})}
 for(const [kind,panel] of Object.entries(panels)){const observer=new win.MutationObserver(schedule);observer.observe(panel,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden']})}
 win.addEventListener('resize',schedule);
 return {refresh,reset(kind){states[kind]={text:0,choices:0};panels[kind].classList.remove('routeOpen');if(kind==='dialogue')panels[kind].scrollTop=0;schedule()}};
}
