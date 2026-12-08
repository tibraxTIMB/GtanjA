// Compact fictional driving park, all dimensions in metres.
export function buildArena(pc,app){
 const root=new pc.Entity('Lightning driving park');app.root.addChild(root);
 const mat=(r,g,b)=>{const m=new pc.StandardMaterial();m.diffuse.set(r,g,b);m.update();return m};
 const grass=mat(.31,.48,.23),asphalt=mat(.22,.25,.27),edge=mat(.52,.53,.48),white=mat(.96,.96,.88),yellow=mat(.94,.71,.15),gravel=mat(.53,.42,.29),leaf=mat(.14,.31,.17),wood=mat(.32,.22,.15),red=mat(.77,.19,.1),roof=mat(.27,.28,.30),wall=mat(.83,.77,.64),water=mat(.13,.40,.52);
 const obstacles=[],segments=[];
 const height=(x,z)=>{const t=Math.max(0,Math.min(1,(z+35)/160));return t*(5+4*Math.sin(x/75)+7*Math.sin(z/100)**2)};
 function mesh(name,p,ix,m){const e=new pc.Entity(name);root.addChild(e);const g=new pc.Mesh(app.graphicsDevice);g.setPositions(p);g.setNormals(pc.calculateNormals(p,ix));g.setIndices(ix);g.update();e.addComponent('render',{meshInstances:[new pc.MeshInstance(g,m)]});return e}
 function box(name,x,z,y,s,m,type='box',yaw=0){const e=new pc.Entity(name);root.addChild(e);e.addComponent('render',{type});e.render.material=m;e.setPosition(x,height(x,z)+y,z);e.setLocalScale(...s);e.setEulerAngles(0,yaw,0);return e}
 const p=[],ix=[],n=101;for(let j=0;j<n;j++)for(let i=0;i<n;i++){let x=-300+i*6,z=-300+j*6;p.push(x,height(x,z)-.05,z)}for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){let a=j*n+i;ix.push(a,a+n,a+1,a+1,a+n,a+n+1)}mesh('Terrain',p,ix,grass);
 const loop=[];for(let i=0;i<=192;i++){const a=2*Math.PI*i/192;const x=150*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.65,z=100-180*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.65;loop.push([x,z])}
 // Start at bottom middle, facing +X. Add a straight bypass and a gravel route.
 const routes=[{pts:loop,width:14,m:asphalt,surface:'asphalt'},{pts:[[-150,100],[-80,70],[0,45],[80,70],[150,100]],width:10,m:gravel,surface:'gravel'},{pts:[[-80,-65],[-80,-35],[40,-35]],width:12,m:asphalt,surface:'asphalt'}];
 function ribbon(points,width,m,offset){const p=[],ix=[];for(let i=0;i<points.length;i++){const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;for(const sign of [-1,1]){const x=points[i][0]+sign*dz/l*width/2,z=points[i][1]-sign*dx/l*width/2;p.push(x,height(x,z)+offset,z)}if(i){const q=i*2;ix.push(q-2,q,q-1,q-1,q,q+1)}}mesh('Road',p,ix,m)}
 for(const r of routes){const pts=[];for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let j=0;j<n;j++)pts.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}pts.push(r.pts.at(-1));ribbon(pts,r.width+1.2,edge,.10);ribbon(pts,r.width,r.m,.16);
 for(let i=1;i<pts.length;i++){segments.push({a:pts[i-1],b:pts[i],w:r.width,s:r.surface});if(r.surface==='asphalt'&&i%4===0)ribbon([pts[i-1],pts[i]],.13,white,.22)}}
 function dist(x,z,s){const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-s.a[0]-t*dx,z-s.a[1]-t*dz)}
 const surface=(x,z)=>segments.some(s=>s.s==='asphalt'&&dist(x,z,s)<s.w/2)?'asphalt':segments.some(s=>dist(x,z,s)<s.w/2)?'gravel':'grass';
 // Parking apron connected to the southern approach.
 box('Parking apron',0,-35,.04,[84,.10,22],asphalt);
 for(let j=0;j<10;j++)box('Parking lines',-38+j*8,-30,.13,[.13,.025,10],white);
 for(let i=0;i<3;i++){let x=-31+i*31,z=-12;box('Garage',x,z,2.7,[18,5.4,11],wall);box('Roof',x,z,5.6,[19,.6,12],roof);box('Garage door',x,z-5.55,1.8,[6,3.5,.15],red);obstacles.push({x,z,hx:9,hz:5.5})}
 let seed=750;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 for(let i=0;i<140;i++){const x=rand()*520-260,z=rand()*420-140;if(surface(x,z)!=='grass'||segments.some(s=>dist(x,z,s)<s.w/2+5)||Math.abs(x)<52&&z>-50&&z<1)continue;const h=4+rand()*5;box('Trunk',x,z,h*.24,[.45,h*.48,.45],wood,'cylinder');box('Pine',x,z,h*.70,[h*.57,h*.9,h*.57],leaf,'cone');obstacles.push({x,z,hx:.24,hz:.24})}
 for(let i=0;i<24;i++){const a=loop[i*8],b=loop[(i*8+1)%192],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;for(const side of [-1,1])box('Road marker',a[0]+side*dz/l*8,a[1]-side*dx/l*8,.5,[.13,1,.13],white)}
 return {root,height,obstacles,surface:(x,z)=>Math.abs(x)<42&&Math.abs(z+35)<11?'asphalt':surface(x,z),isRoad:(x,z)=>surface(x,z)==='asphalt'};
}
