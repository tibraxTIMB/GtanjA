// Dedicated mechanical puzzle state. Millimetres, degrees and turns. Game approximation.
export const levels=[
 {id:'training',name:'Verkstadsopplæring',connector:13,xy:14,height:9,angle:12,fault:null,start:[48,65,18]},
 {id:'precision',name:'Presisjonsprøva',connector:13,xy:8,height:5,angle:7,fault:'ground',start:[-73,92,-26]},
 {id:'night',name:'Kald novemberkveld',connector:13,xy:5,height:3,angle:4,fault:'right',start:[95,-83,34]}
];
export const circuits=[['left','Venstre blink'],['fog','Tåkelys'],['right','Høgre blink'],['tailR','Posisjon høgre'],['brake','Bremselys'],['tailL','Posisjon venstre'],['reverse','Ryggelys']];
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));export const wrap=a=>((a+180)%360+360)%360-180;
export function newGame(level=levels[0]){const [x,z,h]=level.start;return {level,x,z,h:430+h,ball:430,crank:0,handle:0,latched:false,lift:0,liftTest:false,wire:0,clamp:1,wheel:0,retract:0,lid:0,angle:level.connector===13?-68:47,insert:0,locked:false,fault:level.fault,tested:[],failed:[],errors:0,turns:0,time:0,done:false,message:'Før sikringsløkka rundt halsen på kroken.'}}
export function aligned(s){return Math.hypot(s.x,s.z)<=s.level.xy&&Math.abs(s.h-s.ball)<=s.level.height}
export function stage(s){if(s.wire<.95)return 'wire';if(!s.latched)return 'align';if(!s.liftTest)return 'lift';if(s.retract<.999)return 'retract';if(s.wheel<.98||s.clamp<.98)return 'jack';if(!s.locked)return 'plug';return 'lights'}
export function required(s){return circuits.slice(0,s.level.connector===13?7:6)}
export function ready(s){return s.latched&&s.liftTest&&s.retract>=.999&&s.wire>=.95&&s.wheel>=.98&&s.clamp>=.98&&s.locked&&!s.fault&&required(s).every(([id])=>s.tested.includes(id))}
function reject(s,m){s.errors++;s.message=m;return false}
export function move(s,dx,dz){if(s.wire<.95||s.latched||s.done)return false;s.x=clamp(s.x+dx,-160,160);s.z=clamp(s.z+dz,-160,160);return true}
export function crank(s,angle){if(s.wire<.95||s.done||s.clamp<.95||s.wheel>.05)return false;s.turns+=Math.abs(angle)/360;s.crank=wrap(s.crank+angle);if(s.latched&&!s.liftTest){s.lift=clamp(s.lift+angle/360,0,.7);if(s.lift>=.65){s.liftTest=true;s.message='Løfteprøva bestått.'}return true}if(!s.latched){const old=s.h;s.h=clamp(s.h+angle/360*4,330,530);if(Math.hypot(s.x,s.z)<=s.level.xy&&s.handle>=.94&&old>s.ball&&s.h<=s.ball&&angle<0){s.x=s.z=0;s.h=s.ball;s.latched=true;s.handle=0;s.message='Koplinga er senka på kula. Kontroller låsen med sveiva.'}return true}if(s.liftTest){s.retract=clamp(s.retract-angle/360/5,0,1);if(s.retract>=.999)s.message='Nasehjulet er sveiva opp. Løys klemma, løft røyret og stram.';return true}return false}
export function lever(s,f){if(s.wire<.95||s.latched||s.done)return false;s.handle=clamp(f,0,1);return true}
export function seat(s){return reject(s,'Senk koplingshovudet med sveiva.')}
export function attachWire(s,f){if(s.latched||s.done)return false;s.wire=clamp(f,0,1);if(s.wire>=.95){s.wire=1;s.message='Løkka er festa. Juster posisjon og høgd, opne handtaket og senk.'}return true}
export function clampJack(s,f){if(!s.liftTest||s.retract<.999||s.done)return false;s.clamp=clamp(f,0,1);return true}
export function raiseWheel(s,f){if(!s.liftTest||s.retract<.999||s.clamp>.1||s.done)return false;s.wheel=clamp(f,0,1);return true}
export function openLid(s,f){if(stage(s)!=='plug'||s.insert>.05)return false;s.lid=clamp(f,0,1);return true}
export function twist(s,delta){if(stage(s)!=='plug'||s.done)return false;if(s.insert<.95){s.angle=wrap(s.angle+delta);return true}if(s.level.connector===13){s.angle=clamp(s.angle+delta,-15,110);if(Math.abs(s.angle-90)<=s.level.angle){s.angle=90;s.locked=true;s.message='Støpselet er vridd og låst.'}return true}return false}
export function push(s,f){if(stage(s)!=='plug'||s.done)return false;if(s.lid<.95)return reject(s,'Opne loket først.');if(Math.abs(s.angle)>s.level.angle)return reject(s,'Styresporet er ikkje på linje.');s.insert=clamp(f,0,1);if(s.insert>=.95){s.insert=1;s.angle=0;if(s.level.connector===7)s.locked=true;s.message=s.locked?'Støpselet sit inne.':'Vri låseringen 90 gradar.'}return true}
export function test(s,id){if(stage(s)!=='lights'||!required(s).some(([k])=>k===id))return false;const ok=s.fault!=='ground'&&s.fault!==id;if(ok){if(!s.tested.includes(id))s.tested.push(id);s.message='Krets OK.'}else{if(!s.failed.includes(id))s.failed.push(id);s.message='Ingen respons. Feilsøk kretsen.'}return ok}
export function repair(s,id){if(stage(s)!=='lights'||!s.fault||!s.failed.length)return false;if(s.fault!==id)return reject(s,'Feil diagnose. Test fleire kretsar.');if(id==='ground'&&s.failed.length<2)return reject(s,'Test minst to kretsar før jorddiagnose.');s.fault=null;s.failed=[];s.tested=[];s.message='Feil utbetra. Test alle lys på nytt.';return true}
export function complete(s){if(!ready(s))return reject(s,'Kontrollen er ikkje komplett.');s.done=true;s.message='TANJA KLAR';return {seconds:s.time,errors:s.errors,turns:s.turns,score:Math.max(0,Math.round(1000-s.errors*45-s.time*.8-s.turns*2))}}
