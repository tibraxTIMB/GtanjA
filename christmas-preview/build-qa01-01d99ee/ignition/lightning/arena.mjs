export function buildArena(pc,app){
const root=new pc.Entity('REDLINE proving ground');app.root.addChild(root);
const material=(r,g,b)=>{const m=new pc.StandardMaterial();m.diffuse.set(r,g,b);m.update();return m};
const grass=material(.26,.4,.21),asphalt=material(.24,.25,.26),line=material(.96,.88,.6),orange=material(.94,.33,.05),gravel=material(.52,.43,.32);
const height=(x,z)=>Math.max(0,Math.min(12,(z-30)*.15));
function part(name,p,s,m){const e=new pc.Entity(name);root.addChild(e);e.addComponent('render',{type:'box'});e.render.material=m;e.setPosition(...p);e.setLocalScale(...s);return e}
function strip(x1,z1,x2,z2,width,m){const pos=[],ix=[];for(let k=0;k<=40;k++){let t=k/40,x=x1+(x2-x1)*t,z=z1+(z2-z1)*t,dx=x2-x1,dz=z2-z1,l=Math.hypot(dx,dz);for(const side of [-1,1]){const px=x+side*dz/l*width/2,pz=z-side*dx/l*width/2;pos.push(px,height(px,pz)+.04,pz)}if(k){let q=k*2;ix.push(q-2,q,q-1,q-1,q,q+1)}}const mesh=new pc.Mesh(app.graphicsDevice);mesh.setPositions(pos);mesh.setNormals(pc.calculateNormals(pos,ix));mesh.setIndices(ix);mesh.update();const e=new pc.Entity();root.addChild(e);e.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,m)]})}
strip(0,-300,0,300,600,grass);strip(-200,-80,200,-80,18,asphalt);strip(100,-80,100,180,18,asphalt);strip(-70,-80,-70,100,38,gravel);strip(-160,-20,20,-20,32,asphalt);strip(-160,-80,-160,-20,12,asphalt);
const obstacles=[];
for(let i=0;i<8;i++){let x=-130+i*14,z=-20+(i%2?5:-5);part('slalom',[x,height(x,z)+.45,z],[.55,.9,.55],orange);obstacles.push({x,z,hx:.28,hz:.28})}
for(let i=0;i<6;i++){let x=40+i*4,z=-65;part('parking stripe',[x,.07,z],[.1,.02,10],line)}for(let i=-180;i<=180;i+=12)part('centre line',[i,.07,-80],[6,.02,.12],line);
const surface=(x,z)=>Math.abs(z+80)<9&&Math.abs(x)<200||Math.abs(x-100)<9&&z>=-80&&z<=180||Math.abs(z+20)<16&&x>=-160&&x<=20||Math.abs(x+160)<6&&z>=-80&&z<=-20?'asphalt':Math.abs(x+70)<19&&z>=-80&&z<=100?'gravel':'grass';
return {root,height,obstacles,surface,isRoad:(x,z)=>surface(x,z)!=='grass'};
}