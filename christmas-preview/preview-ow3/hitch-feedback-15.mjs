// Original procedural workshop audio. No network, samples or paid services.
export const patterns={seat:[28,35,45],lock:32,release:24,stop:20,success:[40,35,60],fault:18,click:0,roll:0,screw:0,slide:0,wire:12,light:0};
const threshold=(a,b,step)=>Math.floor((a+1e-8)/step)!==Math.floor((b+1e-8)/step);
export function snapshot(s,lamps={}){return {latched:!!s.latched,locked:!!s.locked,done:!!s.done,separated:!!s.separated,liftTest:!!s.liftTest,clamp:s.clamp,wheel:s.wheel,wire:s.wire,lid:s.lid,insert:s.insert,turns:s.turns,clampTurns:s.clampTurns,x:s.x,z:s.z,contact:s.contact,errors:s.errors,failed:s.failed.length,left:!!lamps.left,right:!!lamps.right}}
export function events(a,b){if(!a||!b)return [];const out=[];
 if(!a.done&&b.done)return ['success'];
 if(!a.latched&&b.latched)out.push('seat');
 if(!a.locked&&b.locked||!a.liftTest&&b.liftTest||a.clamp<.999&&b.clamp>=.999)out.push('lock');
 if(!a.separated&&b.separated||a.locked&&!b.locked)out.push('release');
 if(b.contact&&a.contact!==b.contact)out.push('stop');
 if(b.errors>a.errors||b.failed>a.failed)out.push('fault');
 if(a.wire<.95&&b.wire>=.95||a.wire>0&&b.wire===0)out.push('wire');
 if(a.lid<.95&&b.lid>=.95||a.insert<.999&&b.insert>=.999||a.insert>0&&b.insert===0)out.push('click');
 if(threshold(a.turns,b.turns,.25)||threshold(a.clampTurns,b.clampTurns,.25))out.push('screw');
 if(threshold(a.wheel,b.wheel,.2))out.push('slide');
 if(threshold(a.z,b.z,35)||threshold(a.x,b.x,35))out.push('roll');
 if(a.left!==b.left||a.right!==b.right)out.push('light');
 return [...new Set(out)]
}
export function createFeedback(opts={}){
 let context=null,bus=null,noise=null,last=new Map(),audio=opts.audio!==false,haptic=opts.haptic!==false;
 const volumes={seat:.31,lock:.23,release:.19,stop:.27,success:.19,fault:.13,click:.12,roll:.07,screw:.065,slide:.10,wire:.15,light:.055};
 const specs={seat:[105,.19,1300],lock:[730,.10,2600],release:[270,.12,1900],stop:[83,.15,850],fault:[165,.18,500],click:[960,.055,2100],roll:[67,.085,450],screw:[170,.065,1700],slide:[125,.12,1100],wire:[420,.095,2400],light:[1100,.035,1700]};
 function unlock(){if(!audio)return;try{const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return;if(!context){context=new C();bus=context.createGain();bus.gain.value=.55;bus.connect(context.destination);noise=context.createBuffer(1,Math.floor(context.sampleRate*.25),context.sampleRate);const d=noise.getChannelData(0);let seed=194;for(let i=0;i<d.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;d[i]=seed/2147483648-1}}if(context.state==='suspended')context.resume().catch(()=>{})}catch{}}
 function tone(freq,dur,vol,t){const o=context.createOscillator(),g=context.createGain();o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(35,freq*.55),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.01)}
 function grit(freq,dur,vol,t){const src=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain();src.buffer=noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=.85;g.gain.setValueAtTime(Math.max(.0002,vol),t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);src.connect(f);f.connect(g);g.connect(bus);src.start(t);src.stop(t+dur+.005)}
 function play(id,now){if(!Number.isFinite(now)||!(id in patterns))return false;const interval=['screw','roll','slide'].includes(id)?95:id==='light'?140:160;if(now-(last.get(id)??-Infinity)<interval)return false;last.set(id,now);if(haptic&&patterns[id])try{globalThis.navigator?.vibrate?.(patterns[id])}catch{}if(audio&&context?.state==='running')try{const t=context.currentTime;if(id==='success'){[330,440,550].forEach((f,i)=>tone(f,.19,volumes[id],t+i*.095))}else{const [f,d,n]=specs[id];tone(f,d,volumes[id]*.55,t);grit(n,d,volumes[id],t)}}catch{}return true}
 return {unlock,play,reset(){last.clear()},set(a,h){audio=!!a;haptic=!!h;if(!audio&&bus)bus.gain.value=0;else if(bus)bus.gain.value=.55},get audio(){return audio},get haptic(){return haptic}}
}
