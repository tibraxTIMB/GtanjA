// Device-independent input shaping and shift interlock. Seconds and metres/second.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),move=(x,t,d)=>x+clamp(t-x,-d,d);
export const profiles={
 arcade:{style:'wheel',sensitivity:'1',lane:true,analog:false},
 sport:{style:'wheel',sensitivity:'1.35',lane:true,analog:true},
 simulator:{style:'rotary',sensitivity:'1',lane:false,analog:true}
};
export function thumbSteer(dx,width,sensitivity=1){const t=clamp(-dx/Math.max(42,width*.57)*sensitivity,-1,1);return Math.abs(t)<.035?0:Math.sign(t)*(Math.abs(t)-.035)/.965}
export function pedalTarget(dy,height,profile='arcade',kind='gas'){
 const base=kind==='brake'?.72:profile==='arcade'?.42:.32;
 return clamp(base-dy/Math.max(35,height*.65),0,1);
}
export class CockpitInput{
 constructor(){this.clear()}
 clear(){this.gas=0;this.brake=0;this.pending=null;this.interlock=false}
 request(g,current,speed,manual=false){
 if(![-1,0,1].includes(g))return {accepted:false};
 if(g===current&&this.pending===null)return {accepted:true,gear:g};
 if(manual&&Math.abs(speed)>.07)return {accepted:false};
 this.gas=0;this.interlock=true;this.pending=g;
 return {accepted:true,gear:Math.abs(speed)<= (manual?.07:.14)||g===0?g:current};
 }
 step(dt,raw,current,speed,profile='arcade'){
 dt=clamp(dt,0,.1);let gear=current,gas=clamp(raw.gas||0,0,1),brake=clamp(raw.brake||0,0,1);
 if(this.pending!==null){if(this.pending===0||Math.abs(speed)<=.14){gear=this.pending;this.pending=null}else{brake=Math.max(brake,.65);gas=0}}
 if(this.interlock){if((raw.gas||0)<.015&&this.pending===null&&gear===current)this.interlock=false;gas=0}
 if(brake>.01||raw.handbrake||gear===0){gas=0;this.gas=0}
 else this.gas=move(this.gas,gas,dt*(gas<this.gas?18:profile==='sport'?3.8:1.8));
 if(!gas)this.gas=0;
 this.brake=move(this.brake,brake,dt*(brake>this.brake?12:20));if(!brake)this.brake=0;
 return {...raw,gear,gas:this.gas,brake:this.brake,pending:this.pending,interlock:this.interlock};
 }
}
export function swipeGear(current,dy){const order=[-1,0,1],i=order.indexOf(current);return Math.abs(dy)<18?null:order[clamp(i+Math.sign(dy),0,2)]}
