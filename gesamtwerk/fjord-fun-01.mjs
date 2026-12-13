// Open-world presentation and optional clean-driving rewards; never changes physics.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function actionFeel(previous,speed,dt,{enabled=true,reduced=false}={}){
 const target=enabled&&!reduced?clamp((Math.abs(speed)-5)/15,0,1):0;
 const pace=enabled&&!reduced?clamp(previous+(target-previous)*(1-Math.exp(-clamp(dt,0,.12)*4)),0,1):0;
 return {pace,edge:pace*.21,fov:pace*4,wind:1+pace*.30};
}
export const freshFun=()=>({clock:0,cooldown:0,clean:0,travel:0,last:null,episode:null,counts:{},rewarded:false});
const lines={
 cruise:['Tanja: No flyt me fint. Eg kunne nesten hatt ein kaffikopp på planet.','Tanja: Små rørsler, stor køyreglede. Der har du meg.'],
 bend:['Tanja: Fint gjennom svingen! Eg likar at du tek omsyn til bakenden min.','Tanja: Du og eg, me tek svingen i lag.'],
 stop:['Tanja: Mjukt og fint. Du skulle sett kor elegant eg stoppa.','Tanja: Det der var eit stopp eg kunne blitt van med.'],
 gravel:['Tanja: Litt grus i tilværet. Eg toler det, men køyr fint.','Tanja: No får me gratis massasje på hjula.'],
 event:['Tanja: Noko er på gang her. Opne meldingane når me har stoppa.']
};
export function funStep(state,dt,{active=false,speed=0,x=0,z=0,impact=0,surface='asphalt',steer=0,limit=Infinity,episode=null,nearEpisode=false,busy=false}={}){
 dt=clamp(dt,0,.15);if(!active){state.last=null;state.clean=0;state.travel=0;state.rewarded=false;return null}state.clock+=dt;state.cooldown=Math.max(0,state.cooldown-dt);
 const prior=state.last,delta=prior?Math.hypot(x-prior.x,z-prior.z):0,priorSpeed=prior?.speed??speed;state.last={x,z,speed};
 if(impact>.12||speed<-.05||speed>limit+.35||delta>4||surface==='grass'){state.clean=0;state.travel=0;state.rewarded=false;return null}
 if(speed>2){state.clean+=dt;state.travel+=Math.min(delta,Math.max(0,speed)*dt*1.7)}
 function say(kind,bonus=0){state.cooldown=22;const n=state.counts[kind]??0;state.counts[kind]=n+1;return {kind,text:lines[kind][n%lines[kind].length],bonus}}
 if(state.cooldown>0)return null;
 if(episode&&nearEpisode&&!busy&&episode!==state.episode){state.episode=episode;return say('event')}
 if(!state.rewarded&&state.clean>=22&&state.travel>=80&&speed>2){state.rewarded=true;return say('cruise',15)}
 if(state.clean>=5&&priorSpeed>1&&speed<.2)return say('stop');
 if(state.clean>=5&&speed>3&&Math.abs(steer)>.15)return say('bend');
 if(state.clean>=4&&speed>2&&surface==='gravel')return say('gravel');
 return null
}
