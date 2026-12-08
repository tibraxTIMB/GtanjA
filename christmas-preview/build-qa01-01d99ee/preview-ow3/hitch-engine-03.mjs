import {G,closedFloor,mouth,floor,safe,sweep} from './hitch-physics-03.mjs';
// Dedicated mechanical puzzle state. Millimetres, degrees and turns. Game approximation.
export const levels=[
 {id:'training',name:'Verkstadsopplæring',connector:13,xy:14,height:9,angle:12,fault:null,start:[48,65,18]},
 {id:'precision',name:'Presisjonsprøva',connector:13,xy:8,height:5,angle:7,fault:'ground',start:[-73,92,-26]},
 {id:'night',name:'Kald novemberkveld',connector:13,xy:5,height:3,angle:4,fault:'right',start:[95,-83,34]}
];
export const circuits=[['left','Venstre blink'],['fog','Tåkelys'],['right','Høgre blink'],['tailR','Posisjon høgre'],['brake','Bremselys'],['tailL','Posisjon venstre'],['reverse','Ryggelys']];
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));export const wrap=a=>((a+180)%360+360)%360-180;
export function newGame(level=levels[0]){const [x,z,h]=level.start;return {level,x,z,h:Math.max(430+h,closedFloor(x,z)+8),ball:430,crank:0,handle:0,latched:false,lift:0,liftTest:false,wire:0,clamp:1,wheel:0,retract:0,lid:0,angle:level.connector===13?-68:47,insert:0,locked:false,fault:level.fault,tested:[],failed:[],errors:0,turns:0,time:0,done:false,contact:null,blockedCount:0,preload:0,message:'Før sikringsløkka rundt halsen på kroken.'}}
export function aligned(s){return Math.hypot(s.x,s.z)<=s.level.xy&&Math.abs(s.h-s.ball)<=s.level.height}
export function stage(s){if(s.wire<.95)return 'wire';if(!s.latched)return 'align';if(!s.liftTest)return 'lift';if(s.retract<.999)return 'retract';if(s.wheel<.999||s.clamp<.999)return 'jack';if(!s.locked)return 'plug';return 'lights'}
export function required(s){return circuits.slice(0,s.level.connector===13?7:6)}
export function ready(s){return s.latched&&s.liftTest&&s.retract>=.999&&s.wire>=.95&&s.wheel>=.999&&s.clamp>=.999&&s.locked&&!s.fault&&required(s).every(([id])=>s.tested.includes(id))}
function reject(s,m){s.errors++;s.message=m;return false}
function blocked(s,kind,message){if(s.contact!==kind)s.blockedCount++;s.contact=kind;s.message=message;return false}
function free(s){s.contact=null}
function turn(s,mm){const a=mm/G.pitch*360;s.turns+=Math.abs(a)/360;s.crank=wrap(s.crank+a)}
export function move(s,dx,dz){if(s.wire<.95||s.latched||s.done)return false;const q=sweep(s,dx,dz);s.x=q.x;s.z=q.z;if(q.blocked)return blocked(s,'ball','Metall mot metall. Sveiv høgare før du flyttar koplinga.');free(s);return true}
export function crank(s,angle){if(s.wire<.95||s.done||s.clamp<.999||s.wheel>.001||!Number.isFinite(angle))return false;const mm=angle/360*G.pitch;if(!mm)return true;
 if(!s.latched){const old=s.h,target=clamp(old+mm,G.min,G.max),f=floor(s),next=Math.max(target,f);s.h=next;turn(s,next-old);
 if(mm<0&&mouth(s)&&old>s.ball&&next<=s.ball+1e-7){s.x=s.z=0;s.h=s.ball;s.latched=true;s.handle=0;free(s);s.message='Kula sit i koplingshovudet. Kontroller låsen med sveiva.';return true}
 if(Math.abs(next-old-mm)>1e-7)return blocked(s,Number.isFinite(f)&&next===f?'ball':'screw',Number.isFinite(f)&&next===f?'Koplingshovudet møter kula. Opne handtaket eller juster plasseringa.':'Sveiva har nådd mekanisk endestopp.');free(s);return true}
 // Coupling carries the trailer. A small elastic preload represents the lift test.
 if(!s.liftTest){const before=s.preload;s.preload=clamp(before+mm,0,G.preload);s.lift=s.preload/G.pitch;turn(s,s.preload-before);if(s.preload>=G.preload-1e-8){s.liftTest=true;s.message='Låsen held. Sveiv motsett veg for å heva nasehjulet.';free(s);return true}if(Math.abs(s.preload-before-mm)>1e-7)return blocked(s,'preload','Endestopp ved låseprøva.');free(s);return true}
 const before=s.retract*G.stroke-s.preload,next=clamp(before-mm,-G.preload,G.stroke);s.preload=Math.max(0,-next);s.retract=Math.max(0,next)/G.stroke;turn(s,before-next);if(s.retract>=1-1e-9){s.retract=1;s.message='Nasehjulet er sveiva opp. Løys klemma, løft røyret og stram.'}if(Math.abs(next-before+mm)>1e-7)return blocked(s,'screw','Mekanisk endestopp. Sveiva kan ikkje gå lenger.');free(s);return true}
export function lever(s,f){if(s.wire<.95||s.latched||s.done||!Number.isFinite(f))return false;const v=clamp(f,0,1);if(v<.94&&s.h+1e-7<closedFloor(s.x,s.z))return blocked(s,'handle','Kula hindrar handtaket i å lukka seg.');s.handle=v;free(s);return true}
export function seat(s){return reject(s,'Senk koplingshovudet med sveiva.')}
export function attachWire(s,f){if(s.latched||s.done||!Number.isFinite(f))return false;s.wire=clamp(f,0,1);if(s.wire>=.95){s.wire=1;s.message='Løkka er festa. Juster posisjon og høgd, opne handtaket og senk.'}return true}
export function clampJack(s,f){if(!s.liftTest||s.retract<.999||s.done||!Number.isFinite(f))return false;s.clamp=clamp(f,0,1);free(s);return true}
export function raiseWheel(s,f){if(!s.liftTest||s.retract<.999||s.done||!Number.isFinite(f))return false;if(s.clamp>.1)return blocked(s,'clamp','Klemma held røyret fast. Løys klemma først.');s.wheel=clamp(f,0,1);free(s);return true}
export function openLid(s,f){if(stage(s)!=='plug'||!Number.isFinite(f))return false;if(s.insert>.05&&f<s.lid)return blocked(s,'lid','Støpselet held loket ope.');s.lid=clamp(f,0,1);free(s);return true}
export function twist(s,delta){if(stage(s)!=='plug'||s.done||!Number.isFinite(delta))return false;if(s.insert<.08){s.angle=wrap(s.angle+delta);free(s);return true}if(s.insert<.999)return blocked(s,'key','Styresporet held støpselet. Skyv heilt inn eller trekk ut.');if(s.level.connector===13){const old=s.angle;s.angle=clamp(old+delta,0,90);if(s.angle>=90-1e-7){s.angle=90;s.locked=true;s.message='Støpselet er vridd til mekanisk endestopp og låst.';free(s);return true}if(s.angle!==old+delta)return blocked(s,'rotation','Låseringen møter endestopp.');free(s);return true}return false}
export function push(s,f){if(stage(s)!=='plug'||s.done||!Number.isFinite(f))return false;const target=clamp(f,0,1);if(s.insert>=.999&&Math.abs(s.angle)>1&&target<s.insert)return blocked(s,'bayonet','Vri låseringen tilbake før du trekkjer ut.');if(target>s.insert&&s.lid<.95)return blocked(s,'lid','Loket sperrar opninga.');if(target>s.insert&&Math.abs(s.angle)>s.level.angle)return blocked(s,'key','Styresporet møter kanten. Rett inn før innskyving.');s.insert=target;if(s.insert>=.999){s.insert=1;s.angle=0;if(s.level.connector===7)s.locked=true;s.message=s.locked?'Støpselet sit inne.':'Vri låseringen heilt til 90-gradars endestopp.'}free(s);return true}
export function test(s,id){if(stage(s)!=='lights'||!required(s).some(([k])=>k===id))return false;const ok=s.fault!=='ground'&&s.fault!==id;if(ok){if(!s.tested.includes(id))s.tested.push(id);s.message='Krets OK.'}else{if(!s.failed.includes(id))s.failed.push(id);s.message='Ingen respons. Feilsøk kretsen.'}return ok}
export function repair(s,id){if(stage(s)!=='lights'||!s.fault||!s.failed.length)return false;if(s.fault!==id)return reject(s,'Feil diagnose. Test fleire kretsar.');if(id==='ground'&&s.failed.length<2)return reject(s,'Test minst to kretsar før jorddiagnose.');s.fault=null;s.failed=[];s.tested=[];s.message='Feil utbetra. Test alle lys på nytt.';return true}
export function complete(s){if(!ready(s))return reject(s,'Kontrollen er ikkje komplett.');s.done=true;s.message='TANJA KLAR';return {seconds:s.time,errors:s.errors,turns:s.turns,score:Math.max(0,Math.round(1000-s.errors*45-s.blockedCount*8-s.time*.8-s.turns*2))}}
