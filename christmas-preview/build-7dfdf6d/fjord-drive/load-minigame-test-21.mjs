import * as E from './load-engine-21.mjs';
let checks=0;const check=(v,m)=>{if(!v)throw Error(m);checks++};
function verify(id,places,setup,secure){const s=E.makeGame(id,'practice');E.start(s);setup?.(s);for(let i=0;i<places.length;i++)check(E.place(s,s.items[i].id,...places[i]),id+' placement '+i+' '+s.message);secure(s);const issues=E.issues(s);check(!issues.length,id+' '+JSON.stringify(issues));check(E.finish(s),id+' finish');console.log(id,E.metrics(s).load,E.metrics(s).ball.toFixed(2))}
check(E.anchors.length===4,'four hooks');
verify('hagebonanza',Array.from({length:24},(_,i)=>[-.5+(i%3)*.5,.25+(Math.floor((i%12)/3))*.5,0]),s=>{for(const k of ['left','right','front','rear'])for(const a of ['mount','a','b'])check(E.extensionAction(s,k,a),'extension')},s=>check(E.toggleNet(s),'net'));
verify('perfekt750',Array.from({length:6},(_,i)=>[-.5+(i%3)*.5,.47+Math.floor(i/3)*.94,0]),null,s=>check(E.toggleGroup(s),'group'));
verify('tanjatetris',[[-.30,.60,0],[.45,.60,0],[-.45,1.60,0],[.30,1.60,0],[-.30,.60,0],[.45,.60,0],[.30,1.60,0]],null,s=>check(E.toggleGroup(s),'group'));
verify('kulekunst',[[-.25,.38,0],[.25,.38,0],[-.25,1.13,0],[.25,1.13,0]],null,s=>check(E.toggleGroup(s),'group'));
verify('kaoskontoret',Array.from({length:6},(_,i)=>[-.5+(i%3)*.5,.325+Math.floor(i/3)*.65,0]),null,s=>check(E.toggleGroup(s),'group'));
verify('langlastduell',[[-.25,1.5,0],[.25,2,0]],s=>{for(const a of ['left','right','lower','remove'])check(E.gateAction(s,a),'gate')},s=>{for(const o of s.items){check(E.secure(s,o.id),'cross');check(E.longitudinal(s,o.id),'direct')}E.markLoad(s)});
console.log('Minigame checks:',checks);
{const s=E.makeGame('tanjatetris','practice');E.start(s);const p=E.suggestPlacement(s,s.items[0],-.318,.617,0);check(p&&p.x===-.3&&p.z===.6,'touch snap');}
{const s=E.makeGame('perfekt750','practice');E.start(s);for(let i=0;i<6;i++)check(E.place(s,s.items[i].id,-.5+(i%3)*.5,.47+Math.floor(i/3)*.94,0),'pack');check(E.toggleGroup(s)&&E.groupRoutes(s).length===2,'group');check(E.remove(s,s.items[0].id)&&E.groupRoutes(s).length===0,'group invalidated');check(!E.setRig(s,s.items[1].id,'cross','L3','R3'),'nonexistent hook rejected');}
console.log('Total RC4 checks:',checks);
