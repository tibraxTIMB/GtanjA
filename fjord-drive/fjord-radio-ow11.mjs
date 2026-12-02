// Original procedural instrumental soundtrack for GTanjA, no recordings or external services.
const hz=n=>440*2**((n-69)/12);
export function createRadio(ctx){
 const out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination);
 const stations=[{name:'Fjord FM',bpm:116,lead:[69,72,76,74,72,69,67,64,67,71,74,72,71,67,64,67],bass:[45,41,48,43],wave:'triangle'},{name:'Bos Wars Radio',bpm:138,lead:[64,64,67,69,71,69,67,62,64,67,72,71,69,67,64,62],bass:[40,43,45,38],wave:'sawtooth'},{name:'Hardanger kveld',bpm:86,lead:[72,76,79,76,74,77,81,77,71,74,79,74,69,72,76,72],bass:[48,50,43,45],wave:'sine'}];
 let index=0,enabled=true,volume=.45,beat=0,next=0,active=false;
 function note(n,t,len,amp,wave){const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();o.type=wave;o.frequency.value=hz(n);f.type='lowpass';f.frequency.value=wave==='sawtooth'?850:2200;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(f).connect(g).connect(out);o.start(t);o.stop(t+len+.01)}
 function tick(play){const now=ctx.currentTime,ok=enabled&&play&&ctx.state==='running';if(ok!==active){active=ok;out.gain.setTargetAtTime(ok?volume*.22:0,now,.08);next=now+.03}if(!ok)return;const s=stations[index],step=60/s.bpm/2;if(next<now-.2)next=now+.03;while(next<now+.12){const n=beat%16,ch=Math.floor(beat/8)%4;note(s.lead[n],next,step*.84,.22,s.wave);if(beat%2===0)note(s.bass[ch],next,step*1.7,.35,'triangle');if(beat%4===0){note(s.bass[ch]+12,next,step*2.7,.09,'sine');note(s.bass[ch]+19,next,step*2.7,.07,'sine')}beat++;next+=step}}
 return {stations,tick,select(i){index=Math.max(0,Math.min(stations.length-1,i));beat=0;next=ctx.currentTime+.03},toggle(){enabled=!enabled;return enabled},setVolume(v){volume=Math.max(0,Math.min(1,v));out.gain.setTargetAtTime(active?volume*.22:0,ctx.currentTime,.08)},state:()=>({index,enabled,volume,name:stations[index].name})}
}
