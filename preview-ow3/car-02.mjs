// Original crossover silhouette, procedural and independent of the trailer.
export function buildCarShell(pc,app,body){
 const mat=(name,rgb,metal,gloss)=>{const m=new pc.StandardMaterial();m.name=name;m.diffuse.set(...rgb);m.useMetalness=true;m.metalness=metal;m.gloss=gloss;m.update();return m};
 const paint=mat('Graphite paint',[.30,.34,.38],.28,.72),glass=mat('Tinted glazing',[.075,.12,.16],.08,.8),trim=mat('Black lower trim',[.075,.085,.09],0,.28),silver=mat('Roof rails',[.54,.57,.60],.3,.55);
 function part(name,p,s,m){const e=new pc.Entity(name);body.addChild(e);e.addComponent('render',{type:'box'});e.render.material=m;e.setLocalPosition(...p);e.setLocalScale(...s);return e}
 function loft(name,rings,material){const p=[],ix=[];for(const r of rings){const [z,w,lo,hi]=r;const b=Math.min(.13,(hi-lo)*.35);const shape=[[-w*.78,lo],[w*.78,lo],[w,lo+b],[w*.97,hi-b],[w*.77,hi],[-w*.77,hi],[-w*.97,hi-b],[-w,lo+b]];for(const [x,y] of shape)p.push(x,y,z)}
 const n=8;for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;ix.push(a,b,c,b,d,c)}for(let i=1;i<n-1;i++){ix.push(0,i+1,i);const a=(rings.length-1)*n;ix.push(a,a+i,a+i+1)}
 const mesh=new pc.Mesh(app.graphicsDevice);mesh.setPositions(p);mesh.setNormals(pc.calculateNormals(p,ix));mesh.setIndices(ix);mesh.update();const e=new pc.Entity(name);body.addChild(e);e.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,material)]});return e}
 loft('Sculpted body', [[-2.08,.79,.49,1.03],[-1.87,.92,.39,1.12],[-.9,.94,.37,1.11],[.55,.92,.37,1.10],[1.5,.9,.40,1.04],[2.05,.77,.50,.93]],paint);
 loft('Glazed cabin', [[-1.72,.70,1.04,1.19],[-1.37,.76,1.06,1.53],[-.95,.76,1.07,1.64],[.25,.74,1.08,1.61],[.69,.68,1.06,1.45],[.98,.57,1.05,1.16]],glass);
 loft('Roof crown',[[-1.40,.69,1.52,1.56],[-.95,.72,1.60,1.67],[.25,.70,1.57,1.64],[.55,.65,1.48,1.53]],paint);
 for(const x of [-.72,.72]){part('Roof rail',[x*.83,1.68,-.36],[.055,.07,1.55],silver);part('Door mirror',[x*1.35,1.17,.63],[.19,.115,.23],trim);part('Lower sill',[x*1.24,.44,0],[.09,.17,2.2],trim);for(const z of [-.65,.45])part('Door handle',[Math.sign(x)*.925,1.02,z],[.045,.04,.19],silver);part('Window pillar',[Math.sign(x)*.735,1.39,-.25],[.035,.39,.065],trim)}
 part('Tailgate trim',[0,.66,-2.085],[1.25,.10,.065],trim);part('Rear wiper',[.20,1.19,-1.755],[.38,.035,.045],trim);part('License plate',[0,.83,-2.09],[.39,.105,.04],silver);
 return {paint,glass,trim};
}
