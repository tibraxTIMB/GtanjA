export function buildWorld(pc,app){
const root=new pc.Entity('Hardanger');app.root.addChild(root);
function mat(r,g,b){const m=new pc.StandardMaterial();m.diffuse.set(r,g,b);m.update();return m}
const grass=mat(.31,.44,.23),rock=mat(.44,.45,.43),water=mat(.15,.39,.53),road=mat(.21,.23,.24),gravel=mat(.55,.46,.34),wall=mat(.83,.79,.68),roof=mat(.38,.17,.12),wood=mat(.29,.21,.13),leaf=mat(.17,.33,.17),concrete=mat(.48,.49,.48);
const height=(x,z)=>{const inland=Math.max(0,Math.min(1,(z+380)/1100));return -3+inland*(18+110*Math.pow(Math.max(0,(z-180)/820),1.5)+12*Math.sin(x/140)*Math.sin(z/110))};
const obstacles=[];
function part(type,p,s,m){if(m===wall||m===concrete||m===wood)obstacles.push({x:p[0],z:p[2],hx:s[0]/2,hz:s[2]/2});const e=new pc.Entity();e.addComponent('render',{type});e.render.material=m;root.addChild(e);e.setPosition(...p);e.setLocalScale(...s);return e}
function mesh(positions,indices,m){const normals=pc.calculateNormals(positions,indices);const mesh=new pc.Mesh(app.graphicsDevice);mesh.setPositions(positions);mesh.setNormals(normals);mesh.setIndices(indices);mesh.update();const e=new pc.Entity();e.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,m)]});root.addChild(e);return e}
const p=[],idx=[],n=101;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=-1000+i*20,z=-1000+j*20;p.push(x,height(x,z),z)}for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;idx.push(a,a+n,a+1,a+1,a+n,a+n+1)}mesh(p,idx,grass);
part('box',[0,-.9,-690],[2000,.15,620],water);
const routes=[{points:[[-900,-170],[-600,-130],[-300,-100],[0,-80],[300,-100],[600,-130],[900,-170]],width:9},{points:[[-300,-100],[-300,100],[0,100],[300,100],[300,-100]],width:8},{points:[[0,100],[-160,270],[180,390],[-180,530],[200,680],[0,870]],width:7},{points:[[300,100],[520,150],[680,40],[600,-130]],width:6},{points:[[-300,100],[-560,280],[-700,500],[-180,530]],width:5,gravel:true}];
const segments=[];
for(const r of routes){const pts=[];for(let k=0;k<r.points.length-1;k++){const a=r.points[Math.max(0,k-1)],b=r.points[k],c=r.points[k+1],d=r.points[Math.min(r.points.length-1,k+2)],steps=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/5);for(let j=0;j<steps;j++){const t=j/steps;pts.push([0,1].map(i=>.5*((2*b[i])+(-a[i]+c[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(-a[i]+3*b[i]-3*c[i]+d[i])*t*t*t)))}}pts.push(r.points.at(-1));const v=[],ix=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;for(const sign of [-1,1]){const x=pts[i][0]+sign*dz/l*r.width/2,z=pts[i][1]-sign*dx/l*r.width/2;v.push(x,height(x,z)+.18,z)}if(i){const q=i*2;ix.push(q-2,q,q-1,q-1,q,q+1);segments.push({a:pts[i-1],b:pts[i],width:r.width,gravel:!!r.gravel})}}mesh(v,ix,r.gravel?gravel:road)}
function distance(x,z,s){const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-s.a[0]-t*dx,z-s.a[1]-t*dz)}
const clear=(x,z,r)=>segments.every(s=>distance(x,z,s)>r+s.width/2);
for(let x=-240;x<=240;x+=60)for(let z=-35;z<=65;z+=50){if(!clear(x,z,18))continue;const y=height(x,z);part('box',[x,y+4,z],[24,8,18],wall);part('box',[x,y+8.5,z],[26,1,20],roof)}
for(let i=0;i<4;i++){const x=440+i*36,z=65,y=height(x,z);if(clear(x,z,15))part('box',[x,y+4,z],[28,8,24],concrete)}
let seed=750;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
for(let i=0;i<180;i++){const x=rand()*1800-900,z=rand()*1100-150;if(Math.abs(x)<360&&z<180||!clear(x,z,8))continue;const y=height(x,z);part('cylinder',[x,y+1.5,z],[.6,3,.6],wood);part('cone',[x,y+5,z],[5,7,5],leaf)}
return {root,height,segments,obstacles,surface:(x,z)=>{const s=segments.find(s=>distance(x,z,s)<s.width/2);return s?s.gravel?'gravel':'asphalt':'grass'},spawn:{x:0,z:-80},isRoad:(x,z)=>segments.some(s=>distance(x,z,s)<s.width/2)};
}