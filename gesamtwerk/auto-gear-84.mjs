// Two direction pedals, with a release-to-reverse interlock.
// A press used to brake must not become a propulsion command when stopped.
const unit=x=>Math.max(0,Math.min(1,Number(x)||0));
export class AutoGear{
 constructor(){this.reset()}
 reset(){this.lock=false;this.state='idle'}
 step(raw,current,speed,precision=false){const f=unit(raw.gas),r=unit(raw.brake),dir=f>.015?1:r>.015?-1:0,demand=dir>0?f:r;
 const out=(state,gear=current,gas=0,brake=0)=>{this.state=state;return {state,gear,gas,brake}};
 if(!dir&&!raw.handbrake&&!raw.stop){this.lock=false;return out('idle')}
 if(raw.handbrake||raw.stop||(f>.015&&r>.015)){this.lock=true;return out('brake',current,0,raw.stop?1:Math.max(f,r))}
 if(this.lock)return out(Math.abs(speed)>.025?'brake':'release',current,0,demand);
 // Treat any appreciable motion in the opposite direction as braking first.
 if(Math.abs(speed)>.025&&Math.sign(speed)!==dir){this.lock=true;return out('brake',current,0,demand)}
 if(current!==dir){if(Math.abs(speed)>(precision?.055:.14))return out('brake',current,0,demand);return out('shift',dir)}
 return out(dir>0?'forward':'reverse',dir,demand)}
}
