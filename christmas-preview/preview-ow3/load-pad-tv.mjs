// Same-origin workshop controls; the city owns polling and controller handoff.
import {directionIndex, padLayout} from './gamepad-tv-gp1.mjs?v=tv3';
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
export function moveBedCursor(point,dir,{w,l},step=.05){
 const round=n=>Math.round(n*1000)/1000;
 return {x:round(clamp(point.x+({left:-step,right:step}[dir]??0),-w/2,w/2)),
  z:round(clamp(point.z+({up:step,down:-step}[dir]??0),0,l))};
}
// A click or key hands control back to the workshop, not to a held D-pad.
export function loadInputMode(){
 let waiting=false, neutralSeen=false;
 return {
  manual(){waiting=true;neutralSeen=false},
  take({direction,nav,edges=[]}){
   if(!waiting)return true;
   if(!direction)neutralSeen=true;
   if(edges.length||nav&&neutralSeen){waiting=false;return true}
   return false;
  }
 };
}
const visible=e=>!e.disabled&&!e.closest('[hidden],[inert]')&&!!e.getClientRects().length;
export function installLoadPad({spec,anchors,getStep,getTool,active,place,secure,cycle,rotate,view,selected,loaded}){
 const panel=document.createElement('aside');
 panel.id='loadPad';panel.hidden=true;
 panel.innerHTML='<strong></strong><small></small><div class="loadPadBed" aria-hidden="true"><i></i></div><output></output>';
 document.body.append(panel);
 const [hint,help,bed,status]=panel.children,dot=bed.firstElementChild;
 const inputMode=loadInputMode();
 let cursor=null,focus=null,anchor=0,first=null,point={x:0,z:spec.l/2};
 function focusOn(e){
  focus?.classList.remove('loadPadFocus');focus=e??null;
  if(focus){focus.classList.add('loadPadFocus');focus.focus({preventScroll:true});focus.scrollIntoView({block:'nearest',inline:'nearest'});}
 }
 function paint(layout){
  const key=layout.family==='playstation'?'□':layout.family==='xbox'?'X':'Venstre knapp';
  hint.textContent=layout.name+' · '+(cursor==='rig'?'Sikring':cursor==='load'?'Plassering':'Lastmeister');
  bed.hidden=!cursor;
  status.textContent='';
  if(!cursor){help.textContent='Retning: vel · '+layout.ok+': opne · '+key+': arbeidsflate';return;}
  help.textContent=cursor==='rig'?'Retning: vel feste · '+layout.ok+': fest · '+layout.back+': attende':
   'Retning: flytt · '+layout.ok+': plasser · '+(layout.family==='playstation'?'R1/L1: last':'RB/LB: last')+' · '+(layout.family==='playstation'?'△':'Y')+': snu';
  for(const old of bed.querySelectorAll('span'))old.remove();
  for(const item of loaded()){
   const block=document.createElement('span');
   block.style.cssText='left:'+(50+100*item.x/spec.w)+'%;top:'+(100-100*item.z/spec.l)+'%;width:'+(100*(item.rot===90?item.l:item.w)/spec.w)+'%;height:'+(100*(item.rot===90?item.w:item.l)/spec.l)+'%';
   bed.insertBefore(block,dot);
  }
  const q=cursor==='rig'?anchors[anchor]:point;
  dot.style.left=(50+100*q.x/spec.w)+'%';
  dot.style.top=(100-100*q.z/spec.l)+'%';
  status.textContent=cursor==='rig'?(first?'Frå '+first+' til ':'Feste ')+anchors[anchor].id:
   (selected()?.name??'Last')+' · '+Math.round(point.x*100)+' / '+Math.round(point.z*100)+' cm';
 }
 function handle(report){
  if(!report?.used)return false;
  if(!inputMode.take(report))return true;
  const layout=padLayout(report.id),edges=report.edges??[],dir=report.nav;
  if(panel.hidden)panel.hidden=false;
  if(edges.includes(1)||edges.includes(9)){
   if(!cursor)return false; // The parent owns closing the entire workshop.
   cursor=null;first=null;paint(layout);return true;
  }
  if(edges.includes(2)&&active()&&getStep()!=='check'){
   cursor=cursor?null:getStep()==='rig'?'rig':'load';first=null;
   if(cursor){focusOn(null);view('top');}
   paint(layout);return true;
  }
  if(cursor){
   if(!active()){cursor=null;first=null;paint(layout);return true;}
   if(edges.includes(4)||edges.includes(5)){cycle(edges.includes(4)?-1:1);first=null;}
   if(cursor==='load'){
    if(dir)point=moveBedCursor(point,dir,spec);
    if(edges.includes(3))rotate();
    if(edges.includes(0))place(point);
   }else{
    if(dir){const x=(dir==='left'?0:dir==='right'?1:Math.floor(anchor/2)),z=(dir==='up'?1:dir==='down'?0:anchor%2);anchor=x*2+z;}
    if(edges.includes(0)){
     const id=anchors[anchor].id;
     if(!first)first=id;
     else if(first!==id&&secure(getTool(),first,id))first=null;
    }
   }
   if(dir||edges.length)paint(layout);
   return true;
  }
  const els=[...document.querySelectorAll('button,select,input:not([type=hidden]),summary')].filter(visible);
  if(!els.length){paint(layout);return true;}
  if(!els.includes(focus))focusOn(els.includes(document.activeElement)?document.activeElement:els.includes(document.getElementById('start'))?document.getElementById('start'):els[0]);
  if(dir&&(dir==='left'||dir==='right')&&focus.tagName==='SELECT'){
   focus.selectedIndex=clamp(focus.selectedIndex+(dir==='right'?1:-1),0,focus.options.length-1);
   focus.dispatchEvent(new Event('change',{bubbles:true}));
  }else if(dir){
   const boxes=els.map(e=>{const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};});
   focusOn(els[directionIndex(boxes,els.indexOf(focus),dir)]);
  }
  if(edges.includes(0)&&focus.tagName!=='SELECT')focus.click();
  const key=layout.family+'|'+getStep();
  if(panel.dataset.status!==key||dir||edges.length){panel.dataset.status=key;paint(layout);}
  return true;
 }
 function dismiss(){inputMode.manual();panel.hidden=true;panel.dataset.status='';cursor=null;first=null;focusOn(null);}
 addEventListener('pointerdown',dismiss,{capture:true});
 addEventListener('keydown',dismiss,{capture:true});
 return {handle,dismiss};
}
