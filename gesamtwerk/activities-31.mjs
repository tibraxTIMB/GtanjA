import {playDefs,playTick,playReady,worldPlayScore} from './world-play-gr2.mjs?v=q11';
import {sortPlan,sortedAtStation} from './gameplay-revival-gr1.mjs';
import {parkingCheck} from './player-first-pf.mjs';
import {raceRoutes,projectRace} from './trailer-race-ow03.mjs';
import {completedAtStation} from './bir-delivery-304.mjs?v=birfix1';
import {taskPassed} from './story-play-36.mjs';
export const jobs=[
['kvist-garden','Kvist-Kari · Hageoppdraget',200,[['Hagesenteret','Last og sikre kvist og hageavfall','wood'],['BIR','Sorter og lever all last','unload']],'Køyr til Hagesenteret, last og sikre i Load Master, og lever kvart kolli ved rett mottak på BIR.'],
['golf-flags','Flagga på ville vegar',160,[['Byggjevarehuset','Hent nye flaggstenger','wood'],['Golfklubben','Parker ved klubbhuset og lever flaggstengene','unload']]],
['golf-bunker','Sand i maskineriet',180,[['Entreprenørfirmaet','Hent sekkar med bunkersand','boxes'],['Golfklubben','Lever sanden til greenkeeperen','unload']]],
['golf-waffle','Bogey og vaflar',140,[['Vaffelstova','Hent vaffelkassane til klubbturneringa','boxes'],['Golfklubben','Lever på klubbhusplassen','unload']]],
['grill','Per sitt grillbord',180,[['Bensinstasjonen','Hent Per sitt samanleggbare grillbord','boxes'],['Ombruksbutikken','Hent reservedelar'],['Bensinstasjonen','Lever grillbordet','unload']]],
['detour','Den permanente mellombelse omkøyringa',220,[['Rådhuset','Hent skilta til omkøyringa','wood','Hent skilta'],['Entreprenørfirmaet','Stopp og få omkøyringa stadfesta','stop','Stadfest ruta'],['Politistasjonen','Lever den stadfesta skiltplanen','unload','Lever skiltplanen']],'Hent skilta ved rådhuset, få ruta stadfesta og lever planen til politiet.'],
['campbreak','Campingplassen sitt store madrassmysterium',210,[['Campingplassen','Hent feil madrass','boxes'],['PimpMyTrailer','Byt madrassen'],['Campingplassen','Lever riktig madrass','unload']]],
['elk-sign','Elgopaten – det forsvunne skiltet',280,[['Rådhuset','Regulerings-Rolf har fjerna elgskiltet. Hent sakspapira','boxes'],['Byggjevarehuset','Hent nytt elgskilt','wood'],['Gardane','Set tilbake skiltet – kanskje elgen berre ville heim','unload'],['Rådhuset','Gje Rolf rapport om elgobservasjonen']]],
['benzen','Benzen: helten med tom tank',160,[['Bensinstasjonen','Hent reservedelar til den lokale helten','boxes'],['Bilverkstaden','Lever reservedelane','unload'],['Bensinstasjonen','Kom tilbake til Benzen']]],
['strap','StropShop – stropp på avvegar',180,[['StropShop','Hent stroppene som kom på feil pall','boxes'],['Byggjevarehuset','Byt pallen'],['StropShop','Lever rett utstyr','unload']]],
['pimp','PimpMyTrailer – draum på hjul',240,[['PimpMyTrailer','Hent teltstenger','wood'],['Møbelbutikken','Hent madrass','boxes'],['Campingplassen','Prøveoppsett','unload'],['PimpMyTrailer','Rapporter resultatet']]],
['homeyard','SafeHouse – hagebonanza',180,[['Tanja sin heimebase','Hent hageavfall','wood'],['BIR','Lever hageavfallet','unload'],['Tanja sin heimebase','Rygg Tanja heim','reverse']]],
['rolf-sign','Rolf sin skiltrevisjon',200,[['Rådhuset','Hent skiltrapporten','boxes'],['Politistasjonen','Kontroller rapporten'],['Rådhuset','Lever endeleg rapport','unload']]],
['vaffel-league','Vekas vaffellevering',190,[['Vaffelstova','Last vaffelkassar','boxes'],['Idrettsplass','Lever premiane','unload'],['Vaffelstova','Hent resultatlista']]],
['lost-camping','Camilla sitt reservedelslager',180,[['Campingplassen','Hent defekt teltutstyr','wood'],['Tilhengjarsenteret','Byt teltutstyret'],['Campingplassen','Lever erstatninga','unload']]],
['berit','BIR-Berits ombrukspatrulje',230,[['BIR','Hent brukbare ting','boxes'],['Ombruksbutikken','Lever til ombruk','unload'],['BIR','Meld frå til Berit']]],

['mayor','Ordføraren si flyttedag',240,[['Rådhuset','Last kontorstolar','boxes'],['Ombruksbutikken','Lever stolane','unload']]],
['fish','Fjordens fiskefest',210,[['Hamna','Last fiskekassar','boxes'],['Vaffelstova','Lever fangsten','unload']]],
['schoolshow','Den store skuleframsyninga',230,[['Postterminalen','Hent kulissar','boxes'],['Skule','Lever kulissane','unload']]],
['festivalprep','Byfesten – oppryddinga',320,[['Byggjevarehuset','Hent scenematerialar','wood'],['Idrettsplass','Lever scena','unload'],['Vaffelstova','Hent kasser','boxes'],['Idrettsplass','Lever kasser','unload']]],
['recycle','Den evige sofaen',260,[['Møbelbutikken','Hent sofaen','boxes','Hent sofaen'],['Tanja sin heimebase','Stopp ved SafeHouse og sjekk om sofaen passar','stop','Sjekk plassen'],['Ombruksbutikken','Spør om dei kan ta imot sofaen','stop','Spør om ombruk'],['BIR','Sorter sofaen som store gjenstandar','unload']],'Prøv sofaen heime og sjekk om han kan brukast om att. Har ingen plass, går turen til BIR.'],
['ferry','Fjordbyen ferjevikar',290,[['Hamna','Last vaksne reisande','crowd'],['Campingplassen','Lever reisefølgjet','unload']]],
['pigeon','Duekomiteen',170,[['Rådhuset','Hent fuglehus','boxes'],['Gardane','Lever fuglehusa','unload']]],
['clowns','Klovnekaravanen',280,[['Vaffelstova','Last ti vaksne sirkusartistar','crowd'],['Idrettsplass','Lever truppen','unload']]],
['sheep','Sau på avvegar',240,[['Gardane','Last rømlingsauen i transportbur','goat'],['Hagesenteret','Hent nytt gjerde'],['Gardane','Returner sauen','unload']]],
['bureau','Kommunal papirkrise',190,[['Rådhuset','Last søknadspapir','boxes'],['Postterminalen','Send søknad om ny søknad'],['Rådhuset','Returner kopi','unload']]],
['bike','Sykkelklubben si servicepatrulje',220,[['Bilverkstaden','Hent reservedelar på bilverkstaden','boxes','Hent reservedelane'],['Fjordbrua','Stopp bilen i det merkte feltet og lever reservedelane til sykkelklubben','unload','Lever reservedelane','car']]],
['cow','Kua på kaffitur',210,[['Gardane','Hent fôr','wood'],['Vaffelstova','Lok kua heimover'],['Gardane','Lever fôret','unload']]],
['bos','Bosruta',240,[['Hagesenteret','Hent kvisten','wood','Hent kvisten'],['Sagbruket','Hent trevirket','wood','Hent trevirket'],['Entreprenørfirmaet','Hent stein frå byggjeplassen','boxes','Hent steinen'],['BIR','Sorter kvist, trevirke og stein ved kvart sitt mottak','unload']],'Hent tre lass. Inne på BIR viser spelet kva mottak som står for tur.'],
['vaffel','Vaffel-ekspressen',150,[['Vaffelstova','Hent vaflar','boxes'],['Idrettsplass','Lever vaflar','unload']]],
['post','Postruta',220,[['Postterminalen','Hent post','boxes'],['Rådhuset','Lever post'],['Helsesenter','Lever post'],['Ombruksbutikken','Lever siste pakke','unload']]],
['tour','Grand Tour',300,[['Fossen','Sjekk inn'],['Fjordbrua','Sjekk inn'],['Utsikta','Sjekk inn'],['Gardane','Sjekk inn']]],
['precision','Presisjonsmeister',260,[['Tanja sin heimebase','Rygg inn','reverse'],['Byggjevarehuset','Rygg inn','reverse'],['Tilhengjarsenteret','Rygg inn','reverse']]],
['camp','Campingkrisa',180,[['Byggjevarehuset','Hent utstyr','boxes'],['Campingplassen','Lever utstyr','unload']]],
['rival','Trailer Wars',350,[['BIR','Start'],['Industriparken','Gunnar sitt mål'],['Hamna','Tommy sitt mål'],['Fjordbrua','Trine sitt mål'],['BIR','Fullfør']]],
['talk','Smalltalk Escape',90,[['Sentrum','Avslutt småpraten','talk'],['Vaffelstova','Kom deg vidare']]],
['clean','Tanja på stell',120,[['Bensinstasjonen','Fyll tanken','fuel'],['Bil- og hengarvask','Vask Tanja','wash'],['Bilverkstaden','Teknisk kontroll','repair']]]
].map(([id,title,reward,steps,reason])=>({id,title,reward,steps,...(reason?{reason}:{}),category:['tour','precision','rival','clean'].includes(id)?'activity':'side'}));
export const races=raceRoutes.map(d=>({...d,category:'activity',race:true,targetTime:90,reward:150,steps:[[d.origin,'Start – tom Tanja','raceStart']]}));
jobs.push(...races,...playDefs);
export const incidents=[
['busfail','bus','Tanja kollektivtransport','Bussen har havarert. Ti vaksne passasjerar skal på Tanja.',420,[['@unit','Last alle ti passasjerane','crowd'],['Bussterminalen','Lever alle ti','unload']]],
['buswaffle','bus','Vaffelbussen','Bussjåføren har låst seg ute med ti passasjerar.',390,[['@unit','Last ti passasjerar','crowd'],['Vaffelstova','Lever reisefølgjet','unload']]],
['patient','ambulance','Tanja Ambulance Service','Ambulansen har punktert. Båra må over på Tanja.',320,[['@unit','Last pasient på Tanja','patient'],['Helsesenter','Lever pasienten','unload']]],
['waffle','ambulance','Vaffelkatastrofen','Ambulansedøra har fått vaffelrøre i låsen.',300,[['@unit','Last båra på Tanja','patient'],['Helsesenter','Lever pasienten','unload']]],
['fire','firetruck','Campingbrannen','Brannbilen har motorstopp. Eit tomt skur brenn.',350,[['@unit','Last sløkkjeutstyr','water'],['Campingplassen','Sløkk brannen','fire'],['Brannstasjonen','Returner utstyret','unload']]],
['chase','police','Tanja Pursuit Unit','Politibilen har elektronikkfeil. Følg den mistenkte varebilen.',360,[['@unit','Last sporingsutstyr','tracker'],['@suspect','Følg varebilen','chase'],['Politistasjonen','Lever sporingsloggen','unload']]],
['goat','police','Operasjon geit','Ei geit har stole politinøkkelen.',260,[['@unit','Last geita i bur','goat'],['Gardane','Lever geita','unload']]],
['tow','firetruck','Bergingspatruljen','Brannbilen har flatt batteri.',230,[['Bilverkstaden','Last bergingsutstyr','boxes'],['@unit','Lever reserveutstyr','unload']]],
['cone','police','Kjeglekaos','Politiet har mista trafikkjeglene.',210,[['@unit','Last øydelagde kjegler','boxes'],['BIR','Lever dei','unload']]]
].map(([id,unit,title,reason,reward,steps])=>({id,unit,title,reason,reward,steps}));
export const fresh=()=>({credits:0,completed:{},best:{},discovered:{}});
export function createJob(def,targets,traffic,eventTarget=null){if(def.race){const origin=jobOrigin(def,targets),course=origin&&traffic.raceCourse?.(def,origin);if(!course)return null;return {def,course,steps:[{target:origin,text:'Start – tom Tanja',kind:'raceStart'},...course.checkpoints.map((target,i)=>({target,text:i===course.checkpoints.length-1?'Mål':'Kontrollpunkt '+(i+1),kind:'race'}))],i:0,time:0,hits:0,cool:0,reverse:0,follow:0,spray:0,talk:0,cargo:null,storyTasks:{},handlingFaults:0,handlingCooldown:0,previousSpeed:null}}const steps=def.steps.map(([label,text,kind='stop',action,position])=>({target:label==='@event'?eventTarget:label==='@unit'?traffic.incidentTarget():label==='@suspect'?traffic.suspect:targets.find(t=>t.label===label),text,kind,...(action?{action}:{}),...(position?{position}:{})}));return steps.some(s=>!s.target)?null:{def,steps,i:0,time:0,hits:0,cool:0,reverse:0,follow:0,spray:0,talk:0,cargo:null,storyTasks:{},handlingFaults:0,handlingCooldown:0,previousSpeed:null}}
export const current=j=>j?.steps[j.i]??null;
// Count real fixed-step travel for the current entry points. Old callers of
// tick keep their earlier per-update behavior until those entries are retired.
export function recordReverseTravel(j,p,distance){
 const next=current(j);
 if(next?.kind==='reverse'&&p.gear===-1&&Number.isFinite(distance)&&distance>0&&
    Math.hypot(p.tx-next.target.x,p.tz-next.target.z)<15)j.reverse=(j.reverse||0)+distance;
}
export function tick(j,p,dt,holding,reverseFromPhysics=false){const s=current(j);if(!s)return;dt=Math.min(.1,Math.max(0,dt));j.time+=dt;if(s.kind==='play')playTick(j,p,dt);if(j.def.story&&j.cargo){j.handlingCooldown=Math.max(0,j.handlingCooldown-dt);const speed=Math.abs(p.speed||0),prev=j.previousSpeed??speed;if(!j.handlingCooldown&&(Math.abs(speed-prev)/Math.max(.016,dt)>7&&speed>2||speed>7&&Math.abs(p.articulation||0)>.65)){j.handlingFaults++;j.handlingCooldown=3}j.previousSpeed=speed}else j.previousSpeed=null;if(j.cargo==='crowd'||j.cargo==='patient'){j.comfort=Math.max(0,(j.comfort??100)-dt*(Math.abs(p.speed)>10?1.8:0)-dt*(Math.abs(p.articulation??0)>.4?2.5:0))}j.cool=Math.max(0,j.cool-dt);if(p.impact>.1&&!j.cool){j.hits++;j.cool=1.5}const d=Math.hypot(p.x-s.target.x,p.z-s.target.z),td=Math.hypot(p.tx-s.target.x,p.tz-s.target.z);if(!reverseFromPhysics)recordReverseTravel(j,p,Math.abs(p.speed)*dt);if(s.kind==='race'&&!reverseFromPhysics)recordRaceTravel(j,p);if(s.kind==='chase'){if(d>=9&&d<42&&Math.abs(p.speed)>1.5)j.follow+=dt;else j.follow=Math.max(0,j.follow-dt*.3)}if((s.kind==='fire'||s.kind==='wash'&&j.def.story)&&holding&&td<10&&Math.abs(p.speed)<.45)j.spray+=dt}
export function ready(j,p){const s=current(j);if(!s)return false;const d=Math.hypot(p.x-s.target.x,p.z-s.target.z),td=Math.hypot(p.tx-s.target.x,p.tz-s.target.z);if(s.kind==='play')return playReady(j,p);if(s.kind==='race'){const q=projectRace(j.course.route,p);return !!j.raceCrossed||q.error<10&&q.d>=s.target.raceD-.02&&q.d-s.target.raceD<14}if(s.kind==='chase')return j.follow>=18;if(s.kind==='academy'?Math.abs(p.speed)>.055:Math.abs(p.speed)>.45)return false;if(s.target.parking&&s.kind==='unload')return parkingCheck(p,s.target).ok;if(s.kind==='reverse')return j.reverse>=2&&p.gear===-1&&td<3&&Math.abs(p.articulation??0)<.28;if(s.kind==='fire'||s.kind==='wash'&&j.def.story)return td<10&&j.spray>=5;return (s.position==='car'?d:Math.min(d,td))<10}
export function finish(j,p,progress,answer,bir=null){if(!(sortPlan(j).length?sortedAtStation(j,p):ready(j,p)||bir&&completedAtStation(bir.profile,bir.state,j,p))||!taskPassed(j))return {ok:false};const s=current(j);if(s.kind==='academy'&&!(j.academyResult?.passed&&j.academyResult.stage===4&&j.academyResult.exam))return {ok:false};if(s.kind==='talk'&&answer!==1){j.talk++;return {ok:false,talk:true}}if(['patient','water','wood','boxes','tracker','goat','crowd'].includes(s.kind))j.cargo=s.kind;if(s.kind==='unload'){j.cargo=null;j.birSorted=[];}if(s.kind==='raceStart'||s.kind==='playStart'){j.time=0;j.hits=0;if(s.kind==='playStart'){j.play=null;j.playPrevious=null}}j.i++;j.racePrevious=null;j.raceCrossed=false;j.reverse=0;j.follow=0;j.spray=0;if(j.i<j.steps.length)return {ok:true,kind:s.kind};const reward=Math.max(20,Math.round(j.def.reward-j.hits*25-Math.round((100-(j.comfort??100))*.7)));progress.credits+=reward;progress.completed[j.def.id]=(progress.completed[j.def.id]||0)+1;const best=progress.best[j.def.id];const score=j.def.worldPlay?worldPlayScore(j):j.time+(j.def.race?j.hits*5:0);if(!best||score<best.time)progress.best[j.def.id]={time:score,reward,hits:j.hits};return {ok:true,done:true,reward,kind:s.kind}}

export function jobOrigin(def,targets,eventTarget=null,incidentTarget=null){const label=def.episode?'@event':def.steps[0]?.[0];return label==='@event'?eventTarget:label==='@unit'?incidentTarget:targets.find(t=>t.label===label)??null;}
export function canStartJob(def,targets,p,eventTarget=null){if(def.unit)return true;const t=jobOrigin(def,targets,eventTarget);return !!t&&Math.hypot(p.x-t.x,p.z-t.z)<=16&&Math.abs(p.speed??0)<=.45;}

export function recordRaceTravel(j,p){const s=current(j);if(s?.kind!=='race')return;const q=projectRace(j.course.route,p),prev=j.racePrevious;if(prev&&prev.error<10&&q.error<10&&prev.d<s.target.raceD&&q.d>=s.target.raceD&&q.d-prev.d<25)j.raceCrossed=true;j.racePrevious=q;}
