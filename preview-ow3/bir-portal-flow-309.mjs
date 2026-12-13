import {site,isPublic} from './bir-20.mjs';
import {reportCargoText} from './quality-pass-q10.mjs';
export const birExitGoal=Object.freeze({id:'bir-exit',label:'BIR · Utgang',x:site.gateX,z:site.gateZ+10});
// A selected city waypoint survives a voluntary BIR detour, but a local
// station or the gate itself must not follow the player out into Fjordbyen.
export function resumeCityWaypoint(goal){
 if(!goal||![goal.x,goal.z].every(Number.isFinite)||goal.id===birExitGoal.id||
    isPublic(goal.x,goal.z)||Math.hypot(goal.x-birExitGoal.x,goal.z-birExitGoal.z)<2)return null;
 return goal;
}
export function birPortalWaypoint(mapGoal){return resumeCityWaypoint(mapGoal)?birExitGoal:mapGoal??null}

export function approachingPortal(p,phase){
 return !!p&&phase==='approach'&&[p.x,p.z,p.yaw,p.speed].every(Number.isFinite)&&p.z>=site.gateZ&&p.z<=site.gateZ+23&&Math.abs(p.x-site.gateX)<9&&Math.cos(p.yaw)<-.35&&p.speed>=-.2;
}
export function zoneBlend(value,active,dt){
 const v=Number.isFinite(value)?Math.min(1,Math.max(0,value)):0,t=Number.isFinite(dt)?Math.min(.1,Math.max(0,dt)):0;
 return v+((active?1:0)-v)*(1-Math.exp(-t*4));
}
// Result is purely presentation: no reward or mission action is replayed from it.
export function normalizeExitReport(r){
 if(!r||typeof r.token!=='string'||!r.token||r.token.length>90||typeof r.title!=='string'||r.title.length>160)return null;
 for(const k of ['kg','correct','errors','kjeft','score','reward','stars'])if(!Number.isFinite(r[k])||r[k]<0)return null;
 if(r.kjeft>5||r.stars>3||r.correct<1||r.correct>40||r.errors>500||r.kg>1000)return null;
 const closingLine=typeof r.closingLine==='string'&&r.closingLine.length<=240?r.closingLine.trim():'';
 return {token:r.token,title:r.title,...(closingLine?{closingLine}:{}),kg:Math.round(r.kg),correct:Math.round(r.correct),errors:Math.round(r.errors),kjeft:Math.round(r.kjeft),score:Math.round(r.score),reward:Math.round(r.reward),stars:Math.round(r.stars),accuracy:Math.round(100*r.correct/(r.correct+r.errors))};
}
export function exitReportText(r){
 const v=normalizeExitReport(r);return v?'Tanja: '+(v.kjeft===0?'Ikkje ein einaste kjeft!':v.kjeft<=2?'Det gjekk no ganske fint.':'Me kom oss gjennom det!')+' · '+reportCargoText(v)+' · '+v.accuracy+' % rett · Kjeft '+v.kjeft+'/5':'Fjordbyen · Velkomen ut att';
}
