// Original provisional model; dimensions are not manufacturer-certified.
export function buildTanja(pc,app){
const root=new pc.Entity('TANJA');app.root.addChild(root);
function mat(rgb,metal=0){const m=new pc.StandardMaterial();m.diffuse.set(...rgb);m.useMetalness=true;m.metalness=metal;m.gloss=.55;m.update();return m}
const zinc=mat([.65,.69,.72],.65),edge=mat([.48,.53,.57],.7),rubber=mat([.055,.06,.065]),ply=mat([.28,.22,.16]),red=mat([.8,.04,.025]),amber=mat([.95,.45,.04]),white=mat([.92,.92,.87]);
function node(name,p,parent=root){const e=new pc.Entity(name);parent.addChild(e);e.setLocalPosition(...p);return e}
function part(name,type,p,s,m,parent=root){const e=node(name,p,parent);e.addComponent('render',{type});e.render.material=m;e.setLocalScale(...s);return e}
part('chassis','box',[0,.48,0],[1.65,.13,2.8],edge);part('floor','box',[0,.565,0],[1.58,.035,2.72],ply);
const wheels=[];
for(const sign of [-1,1]){
const x=sign*.82;part('side panel','box',[x,.91,0],[.055,.65,2.8],zinc);
for(const y of [.61,1.24])part('side rail','box',[x,y,0],[.085,.065,2.85],edge);
for(const z of [-1.36,-.7,0,.7,1.36])part('upright','box',[x,ySafe(),z],[.085,.65,.055],edge);
function ySafe(){return .92}
const wheel=node('wheel',[sign*.99,.34,0]);wheels.push(wheel);
for(const [name,r,width,m,offset] of [['tyre',.68,.22,rubber,0],['rim',.38,.235,zinc,0],['hub',.15,.06,edge,sign*.13]]){const e=part(name,'cylinder',[offset,0,0],[r,width,r],m,wheel);e.setLocalEulerAngles(0,0,90)}
for(let i=0;i<5;i++){const a=i*Math.PI*2/5;part('lug','sphere',[sign*.15,Math.cos(a)*.11,Math.sin(a)*.11],[.035,.035,.035],edge,wheel)}
for(let i=0;i<7;i++){const a=i*Math.PI/6;const f=part('mudguard','box',[sign*.99,.34+Math.sin(a)*.43,Math.cos(a)*.43],[.34,.055,.23],zinc);f.setLocalEulerAngles(a*180/Math.PI-90,0,0)}
const beam=part('A frame','box',[sign*.43,.43,1.96],[.10,.12,1.4],edge);beam.setLocalEulerAngles(0,-sign*38,0);
part('tail lamp','box',[sign*.68,.49,-1.44],[.25,.12,.06],red);part('indicator','box',[sign*.78,.49,-1.48],[.08,.09,.025],amber);
part('side reflector','box',[sign*.87,.66,.88],[.02,.07,.15],amber);
}
part('front panel','box',[0,.91,1.4],[1.65,.65,.055],zinc);
const gate=node('tailgate',[0,.59,-1.4]);part('gate panel','box',[0,.325,0],[1.65,.65,.055],zinc,gate);for(const y of [.03,.62])part('gate rail','box',[0,y,0],[1.68,.06,.08],edge,gate);
const locks=[-1,1].map(s=>{const e=node('gate latch',[s*.75,1.18,-1.46]);part('latch handle','box',[0,-.055,0],[.07,.16,.055],edge,e);return e});
part('plate','box',[0,.49,-1.45],[.35,.09,.025],white);
part('coupling housing','box',[0,.44,2.48],[.23,.18,.38],zinc);const lever=node('coupling lever',[0,.54,2.54]);part('handle','box',[0,.025,-.13],[.095,.065,.31],edge,lever);
const jack=node('jockey assembly',[.27,.48,2.02]);part('outer tube','cylinder',[0,.1,0],[.075,.5,.075],zinc,jack);const slide=node('sliding tube',[0,0,0],jack);part('inner tube','cylinder',[0,-.12,0],[.045,.46,.045],edge,slide);const jw=part('jockey tyre','cylinder',[0,-.34,0],[.23,.08,.23],rubber,slide);jw.setLocalEulerAngles(0,0,90);
const crank=node('crank',[.27,.85,2.02]);part('crank arm','box',[.12,0,0],[.25,.035,.035],zinc,crank);part('crank grip','cylinder',[.24,.06,0],[.055,.13,.055],rubber,crank);
function apply(s){gate.setLocalEulerAngles(-Math.max(0,Math.min(Math.PI/2,s.gate??0))*180/Math.PI,0,0);locks.forEach((e,i)=>e.setLocalEulerAngles(0,0,s.locks?.[i]===false?90:0));lever.setLocalEulerAngles(s.latched?0:-30,0,0);slide.setLocalPosition(0,((s.height??470)-470)/1000,0);crank.setLocalEulerAngles(0,(s.turns??0)*360,0);jack.enabled=!s.stowed}
return {root,wheels,gate,locks,lever,jack,crank,apply};
}
