export class Tanja {
 constructor(){this.height=470;this.clamp=true;this.latched=false;this.wire=false;this.gate=0;this.locks=[true,true]}
 crank(turns){if(this.clamp&&!this.latched)this.height=Math.max(350,Math.min(650,this.height+turns*4));return this.height}
 toggleClamp(){if(!this.latched)this.clamp=!this.clamp}
 couple(){if(Math.abs(this.height-430)<=8&&this.clamp){this.latched=true;return true}return false}
 uncouple(){if(!this.wire&&this.clamp)this.latched=false}
 toggleWire(){if(this.latched)this.wire=!this.wire}
 toggleLock(i){if(this.gate<.02)this.locks[i]=!this.locks[i]}
 moveGate(angle){if(!this.locks.some(Boolean))this.gate=Math.max(0,Math.min(Math.PI/2,angle))}
 snapshot(){return {height:this.height,clamp:this.clamp,latched:this.latched,wire:this.wire,gate:this.gate,locks:[...this.locks]}}
}
