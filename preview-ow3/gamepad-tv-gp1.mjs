// Standard Gamepad API mapping (DualSense when mapped by the browser).
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),unit=v=>clamp(Number(v)||0,0,1);
export function deadzone(v,d=.13){v=clamp(Number(v)||0,-1,1);return Math.abs(v)<=d?0:Math.sign(v)*(Math.abs(v)-d)/(1-d)}
export function trigger(v){return clamp((unit(v)-.055)/.945,0,1)}
export function padLayout(id=''){
 const value=String(id).toLowerCase();
 if(/xbox|xinput|vendor[:= ]+045e|microsoft/.test(value))return {family:'xbox',name:'XBOX',ok:'A',back:'B',pause:'Meny',brake:'RB'};
 if(/dualsense|dualshock|playstation|wireless controller.*054c|vendor[:= ]+054c/.test(value))return {family:'playstation',name:'PLAYSTATION',ok:'✕',back:'◯',pause:'Options',brake:'R1'};
 return {family:'standard',name:'KONTROLL',ok:'Stadfest',back:'Tilbake',pause:'Pause',brake:'Handbrems'};
}
// Never let a second controller inherit an in-progress drive when the active one vanishes.
export function selectStandardPad(pads,state){
 const available=pads.filter(p=>p?.connected&&p.mapping==='standard');
 const current=available.find(p=>p.index===state.index);
 if(state.used&&state.index!==null&&(!current||current.id!==state.deviceId))return null;
 return current??available[0]??null;
}
export const neutral=()=>({steer:0,gas:0,brake:0,handbrake:false,stop:false,active:false,lookX:0,lookY:0,rear:false,interact:false});
export function readPad(p){if(!p?.connected||p.mapping!=='standard'||p.buttons.length<16||p.axes.length<2)return null;const b=i=>unit(p.buttons[i]?.value??(p.buttons[i]?.pressed?1:0)),pressed=Array.from({length:17},(_,i)=>b(i)>.5);return {id:p.id,index:p.index,steer:-deadzone(p.axes[0]),gas:trigger(b(7)),brake:trigger(b(6)),handbrake:pressed[5],stop:false,lookX:deadzone(p.axes[2],.16),lookY:deadzone(p.axes[3],.16),rear:pressed[11],buttons:pressed,axisX:deadzone(p.axes[0]),axisY:deadzone(p.axes[1])}}
export class PadState{
 constructor(){this.index=null;this.deviceId=null;this.previous=[];this.lock=true;this.used=false;this.control=neutral();this.navAt=0;this.dir=null;}
 arm(){this.lock=true;this.control=neutral()}
 update(p,blocked,now){const r=readPad(p);if(!r){const lost=this.index!==null&&this.used;this.index=null;this.deviceId=null;this.previous=[];this.arm();this.used=false;return {lost,connected:false,edges:[],nav:null,control:this.control}}const fresh=this.index!==r.index||this.deviceId!==r.id;if(fresh){this.index=r.index;this.deviceId=r.id;this.previous=r.buttons.slice();this.arm();this.used=false}const edges=r.buttons.flatMap((v,i)=>v&&!this.previous[i]?[i]:[]);const activity=r.buttons.some(Boolean)||Math.abs(r.axisX)>.18||Math.abs(r.axisY)>.18||Math.abs(r.lookX)>.18||Math.abs(r.lookY)>.18||r.gas>.03||r.brake>.03;this.used||=activity;this.previous=r.buttons.slice();const direction=r.buttons[12]?'up':r.buttons[13]?'down':r.buttons[14]?'left':r.buttons[15]?'right':Math.abs(r.axisX)>Math.max(.55,Math.abs(r.axisY))?(r.axisX>0?'right':'left'):Math.abs(r.axisY)>.55?(r.axisY>0?'down':'up'):null;let nav=null;if(direction){if(direction!==this.dir||now>=this.navAt){nav=direction;this.navAt=now+(direction===this.dir?145:340)}}this.dir=direction;const pedalNeutral=r.gas<.015&&r.brake<.015&&!r.handbrake&&!r.stop;if(blocked){this.arm()}else if(this.lock){if(pedalNeutral&&Math.abs(r.steer)<.1)this.lock=false}this.control=blocked||this.lock?neutral():{steer:r.steer,gas:r.gas,brake:r.brake,handbrake:r.handbrake,stop:r.stop,active:this.used,lookX:r.lookX,lookY:r.lookY,rear:r.rear,interact:r.buttons[0]};return {connected:true,used:this.used,id:r.id,edges:fresh?[]:edges,nav,direction,control:this.control}}
}
export function directionIndex(rects,index,dir){if(!rects.length)return -1;if(index<0||index>=rects.length)return 0;const a=rects[index],horizontal=dir==='left'||dir==='right',sign=dir==='left'||dir==='up'?-1:1;let winner=-1,score=Infinity;for(let i=0;i<rects.length;i++){if(i===index)continue;const b=rects[i],major=(horizontal?b.x-a.x:b.y-a.y)*sign,minor=Math.abs(horizontal?b.y-a.y:b.x-a.x);if(major<=3)continue;const cost=major+minor*2.5;if(cost<score){score=cost;winner=i}}return winner>=0?winner:index}
