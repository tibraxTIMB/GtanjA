export function visualPolicy(selected){return [.75,1,1.5,1.75].includes(selected)?selected:1}
export function textPages(text,limit=140){const words=String(text??'').trim().split(/\s+/).filter(Boolean),pages=[];let line='';for(const word of words){if(line&&line.length+1+word.length>limit){pages.push(line);line=''}line+=(line?' ':'')+word}if(line)pages.push(line);return pages.length?pages:['']}
// Keep complete lines in the DOM. Only choices are paged, never the conversation.
export function installReadingPages(doc){
 const win=doc.defaultView,by=id=>doc.getElementById(id),states={dialogue:{choices:0},story:{choices:0}};let queued=false;
 const panels={dialogue:by('dialoguePanel'),story:by('storyPanel')};
 const bars={};
 for(const [kind,panel] of Object.entries(panels)){
  const dialogue=kind==='dialogue',text=by(dialogue?'dialogueFeed':'storyPrompt');
  const bar=doc.createElement('div');bar.className='readingNav';bar.dataset.kind=kind;
  const more=doc.createElement('button');more.type='button';more.textContent=dialogue?'Fleire svar ›':'Fleire val ›';
  more.onclick=()=>{states[kind].choices++;refresh(kind)};
  const status=doc.createElement('span');status.className='readingStatus';status.setAttribute('aria-live','polite');
  bar.append(more,status);bar.hidden=true;panel.insertBefore(bar,by(dialogue?'dialogueChoices':'storyChoices'));
  const read=doc.createElement('button');read.type='button';read.className='readRest';read.hidden=true;
  read.setAttribute('aria-controls',text.id);panel.querySelector('header')?.append(read);
  function measure(){
   if(panel.hidden)return;
   const extra=text.scrollHeight-text.clientHeight;
   const label=extra-text.scrollTop>2?'Les vidare ↓':'Til toppen ↑';
   if(read.textContent!==label)read.textContent=label;
   hide(read,extra<=2);
   text.tabIndex=extra>2?0:-1
  }
  read.onclick=()=>{const end=text.scrollHeight-text.clientHeight;
   text.scrollTop=end-text.scrollTop>2?Math.min(end,text.scrollTop+Math.max(22,text.clientHeight-22)):0;measure()};
  text.addEventListener('scroll',measure,{passive:true});
  if(win.ResizeObserver)new win.ResizeObserver(measure).observe(text);
  bars[kind]={bar,more,status,measure,text};
 }
 function hide(el,on){if(el.hidden!==on)el.hidden=on}
 function refresh(kind){const panel=panels[kind],s=states[kind],ui=bars[kind];if(panel.hidden)return;const short=win.innerHeight<500;
  const choices=by(kind==='dialogue'?'dialogueChoices':'storyChoices'),buttons=[...choices.children].filter(e=>e.tagName==='BUTTON'&&!e.classList.contains('routeToggle'));
  // Story buttons stay in their original order; route information is explicitly expandable.
  const pageSize=kind==='dialogue'?(short?2:3):short?2:4;const count=Math.max(1,Math.ceil(buttons.length/pageSize));s.choices=(s.choices%count+count)%count;buttons.forEach((e,i)=>e.classList.toggle('readingOff',Math.floor(i/pageSize)!==s.choices));
  const caption=count>1?(kind==='dialogue'?'Svar ':'Val ')+(s.choices+1)+' av '+count:'';
  if(ui.status.textContent!==caption)ui.status.textContent=caption;
  hide(ui.bar,count<=1);ui.measure();
  if(kind==='story'){const route=choices.querySelector('.missionBriefSteps');if(route&&!route.previousElementSibling?.classList.contains('routeToggle')){const b=doc.createElement('button');b.type='button';b.className='routeToggle';b.textContent='Sjå alle etappane';route.before(b);route.classList.add('routeCollapsed');let stage=-1;const rows=[...route.children];b.onclick=()=>{stage++;if(stage>=rows.length)stage=-1;route.classList.toggle('routeCollapsed',stage<0);rows.forEach((li,i)=>li.classList.toggle('readingOff',i!==stage));b.textContent=stage<0?'Sjå etappane':stage===rows.length-1?'Lukk etappane':'Neste etappe · '+(stage+1)+'/'+rows.length;};}}
 }
 function schedule(){if(queued)return;queued=true;win.requestAnimationFrame(()=>{queued=false;refresh('dialogue');refresh('story')})}
 for(const [kind,panel] of Object.entries(panels)){const observer=new win.MutationObserver(schedule);observer.observe(panel,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden']})}
 win.addEventListener('resize',schedule);
 return {refresh,reset(kind){states[kind]={choices:0};panels[kind].classList.remove('routeOpen');panels[kind].scrollTop=0;bars[kind].text.scrollTop=0;schedule()}};
}
