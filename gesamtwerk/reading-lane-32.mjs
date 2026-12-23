import {priorities} from './notice-priority-302.mjs';

// A deadline in wall time can't distinguish driving from time spent in a
// conversation, a background tab, or waiting for room on a short screen.
export function messageQueue(){
 const pending=[],history=[];
 let current=null;
 function push(value,priority='mission',elk=null){
  const message=String(value??'').trim();
  if(!message||current?.message===message||pending.some(n=>n.message===message))return;
  const rank=priorities[priority]??priorities.mission;
  const duration=Math.min(15000,Math.max(3600,1500+message.length*63));
  const item={message,priority,rank,elk,duration,left:duration};
  const label=elk?'Elgopaten: '+message:message;
  if(history[0]!==label){history.unshift(label);if(history.length>40)history.pop()}
  if(current&&rank>current.rank){
   // Preserve the interrupted instruction. A critical warning goes first.
   current.left=Math.max(current.left,Math.min(3400,current.duration));
   pending.unshift(current);current=null;
  }
  pending.push(item);
  pending.sort((a,b)=>b.rank-a.rank);
  if(!current)current=pending.shift();
  // A burst of minor events must not hold up the next objective indefinitely.
  // Overflow remains available in the phone.
  if(pending.length>8)pending.length=8;
 }
 function advance(visibleMilliseconds){
  if(current&&visibleMilliseconds>0){
   current.left-=visibleMilliseconds;
   if(current.left<=0)current=pending.shift()??null;
  }
  return current
 }
 return {push,advance,history,get current(){return current}}
}

// Prefer the lower edge between the controls. If a person, an action or a
// turning instruction occupies it, try above that rectangle, never over it.
export function availableTop(left,width,height,top,bottom,obstacles){
 let y=bottom;
 for(const r of obstacles.filter(r=>r.right+5>left&&r.left-5<left+width).sort((a,b)=>b.bottom-a.bottom)){
  if(r.top<y+5&&r.bottom>y-height-5)y=r.top-6;
 }
 return y-height<top?null:Math.floor(y-height);
}
export function installMessages(doc){
 const win=doc.defaultView,by=id=>doc.getElementById(id),queue=messageQueue();
 const lane=doc.createElement('div'),text=by('notice'),elk=by('elkVoice');
 lane.id='roadText';lane.hidden=true;lane.append(text,elk);doc.body.append(lane);
 text.setAttribute('role','status');text.setAttribute('aria-atomic','true');
 const obstacles=['mapWrap','navMini','parkingNow','hud','staffPanel','reverseHUD','activityHud','npcJobPanel','facilityPanel','left','right','localOffer','acceptedStart','mf2Release','elkRidePanel','birGame','birFeePanel','birPortalToast','birReportPanel','parkingPanel','academyReturn','hitchDock','missionArrival','cameraChoices','brand','hand','cruise','steerInfo','pedalInfo'].map(by).filter(Boolean);
 obstacles.push(doc.querySelector('nav'));
 let dirty=true,last=0,painted=null,showing=false,measured=0;
 const invalidate=()=>{dirty=true};
 if(win.ResizeObserver){
  const sizes=new win.ResizeObserver(invalidate);
  for(const el of obstacles)sizes.observe(el);
 }
 win.addEventListener('resize',invalidate);doc.addEventListener('visibilitychange',()=>{last=0;dirty=true});
 function place(){
  const w=win.innerWidth,h=win.innerHeight;
  const rects=[];
  for(const e of obstacles){
   if(e.hidden||!e.getClientRects().length)continue;
   const rect=e.getBoundingClientRect();
   if(!rect.width||!rect.height||win.getComputedStyle(e).visibility==='hidden')continue;
   rects.push(rect)
  }
  const style=win.getComputedStyle(lane);
  const edge=key=>parseFloat(style.getPropertyValue('--safe-'+key))||0;
  const l=Math.max(10,edge('left')),r=w-Math.max(10,edge('right'));
  const top=Math.max(6,edge('top')),bottom=h-Math.max(9,edge('bottom'));
  const a=by('left').getBoundingClientRect(),b=by('right').getBoundingClientRect();
  const center=[Math.max(l,Math.min(a.right,b.right)+8),Math.min(r,Math.max(a.left,b.left)-8)];
  const candidates=w>h?[center,[l,r],[Math.max(8,w*.19),Math.min(w-8,w*.79)]]:[[l,r]];
  for(const [x,end] of candidates){
   const width=Math.floor(Math.min(456,end-x));
   if(width<155)continue;
   const left=Math.round((end+x-width)/2);
   lane.style.width=width+'px';
   const y=availableTop(left,width,Math.ceil(lane.getBoundingClientRect().height),top,bottom,rects);
   if(y===null)continue;
   lane.style.left=left+'px';lane.style.top=y+'px';return true
  }
  return false
 }
 function update(blocked,now){
  const dt=last?Math.max(0,Math.min(250,now-last)):0;
  last=now;
  const current=queue.advance(!blocked&&showing&&painted===queue.current?dt:0);
  if(blocked||!current){
   if(!lane.hidden)lane.hidden=true;
   if(!current&&painted){text.textContent='';elk.hidden=true;painted=null}
   showing=false;dirty=true;return
  }
  if(painted!==current){
   painted=current;dirty=true;
   text.textContent=current.elk?'':current.message;
   text.dataset.priority=current.priority;
   text.hidden=!!current.elk;elk.hidden=!current.elk;
   if(current.elk){by('elkWords').textContent=current.message;elk.dataset.danger=String(current.elk.danger)}
  }
  if(dirty||now-measured>=350){
   measured=now;lane.hidden=false;
   showing=place();lane.hidden=!showing;dirty=false;
  }
 }
 function addLog(parent){
  if(!queue.history.length)return;
  const box=doc.createElement('details'),summary=doc.createElement('summary');
  box.id='roadLog';summary.textContent='Meldingar frå turen';box.append(summary);
  for(const message of queue.history){
   const row=doc.createElement('p');row.textContent=message;box.append(row)
  }
  parent.append(box)
 }
 return {queue,update,addLog,invalidate}
}
