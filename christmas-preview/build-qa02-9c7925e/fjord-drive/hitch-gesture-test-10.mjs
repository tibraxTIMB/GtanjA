import * as D from './hitch-gesture-10.mjs';
let checks=0;const ck=(v,m)=>{if(!v)throw Error(m);checks++};
ck(D.pickTarget([{x:10,y:10,radius:15,mode:'crank'},{x:15,y:15,radius:15,mode:'wheel'}],14,14).mode==='wheel','nearest');
ck(!D.pickTarget([{x:10,y:10,radius:15}],80,80),'empty');
ck(D.angularDelta({x:20,y:0},{x:0,y:20},{x:0,y:0})===90,'quarter');
ck(D.angularDelta({x:0,y:20},{x:20,y:0},{x:0,y:0})===-90,'reverse');
ck(D.angularDelta({x:1,y:1},{x:20,y:0},{x:0,y:0})===0,'dead zone');
ck(D.angularDelta({x:20,y:0},{x:-20,y:0},{x:0,y:0})===0,'jump');
ck(D.along({x:0,y:0},{x:50,y:0},{x:100,y:0})===.5,'axial');
ck(D.along({x:0,y:0},{x:50,y:0},{x:0,y:100})===0,'cross-axis');
for(let i=0;i<500;i++){const t=i/50,a={x:100*Math.cos(t),y:100*Math.sin(t)},b={x:-75*Math.sin(t),y:75*Math.cos(t)},m=(i%11-5)/10,n=(i%7-3)/10,q=D.planar({x:4,y:7},{x:4+a.x*m+b.x*n,y:7+a.y*m+b.y*n},a,b);ck(Math.abs(q[0]-m)<1e-9&&Math.abs(q[1]-n)<1e-9,'inverse projection')}
for(const [st,ps,locked,angle,want] of [['approach','',false,0,'approach'],['align','',false,0,'align,crank'],['jack','',false,0,'clamp,wheel'],['plug','lid',false,0,'lid'],['plug','orient',false,0,'twist'],['plug','push',false,0,'push'],['plug','lock',false,0,'twist'],['unplug','',true,90,'twist'],['unplug','',false,0,'push'],['release','',false,0,'handle,crank'],['lights','',false,0,'']])ck(D.available(st,ps,angle,locked).join(',')===want,'stage '+st+' '+ps);
console.log('Direct gesture QA: '+checks+' passed');