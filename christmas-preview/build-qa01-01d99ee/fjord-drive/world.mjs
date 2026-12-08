// Fictional Hardanger: coastal loop, village, hills and fjord. Metres.
export function buildFjord(pc,app){
 const root=new pc.Entity('Hardanger coast');app.root.addChild(root);
 const materials={};function mat(name,rgb,gloss=.25){const m=new pc.StandardMaterial();m.name=name;m.diffuse.set(...rgb);m.gloss=gloss;m.update();materials[name]=m;return m}
 const grass=mat('Meadow',[.28,.43,.20]),road=mat('Asphalt',[.23,.25,.27]),shoulder=mat('Road shoulder',[.52,.51,.43]),white=mat('Road paint',[.97,.96,.87]),yellow=mat('Centre paint',[.94,.72,.17]),sea=mat('Fjord water',[.12,.36,.48],.82),stone=mat('Rock',[.39,.43,.42]),snow=mat('Snow',[.84,.90,.93]),wood=mat('Wood',[.30,.22,.15]),pine=mat('Pine',[.15,.32,.18]),leaf=mat('Apple tree',[.34,.53,.20]),bloom=mat('Blossom',[.95,.88,.83]),barn=mat('Barn red',[.64,.15,.10]),house=mat('White house',[.83,.83,.75]),roof=mat('Slate',[.22,.25,.27]),window=mat('Window',[.15,.24,.30]),rail=mat('Guard rail',[.62,.65,.66]);
 const obstacles=[],segments=[];
 const shoreline=x=>-22+12*Math.sin(x/85);
 const height=(x,z)=>{const coast=shoreline(x),inland=Math.max(0,coast-z);return z>coast?Math.max(-8,-.30*(z-coast)):Math.max(0,Math.min(1,inland/30))*(1.5+Math.max(0,-z-95)*.045+3*Math.sin(x/75)**2+2*Math.sin(z/54)**2)};
 function mesh(name,p,ix,m){const g=new pc.Mesh(app.graphicsDevice);g.setPositions(p);g.setNormals(pc.calculateNormals(p,ix));g.setIndices(ix);g.update();const e=new pc.Entity(name);root.addChild(e);e.addComponent('render',{meshInstances:[new pc.MeshInstance(g,m)]});return e}
 function part(name,x,z,y,s,m,type='box',yaw=0){const e=new pc.Entity(name);root.addChild(e);e.addComponent('render',{type});e.render.material=m;e.setPosition(x,height(x,z)+y,z);e.setLocalScale(...s);e.setEulerAngles(0,yaw,0);return e}
 const p=[],ix=[],nx=121,nz=111;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=-360+i*6,z=-360+j*6;p.push(x,height(x,z)-.03,z)}for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;ix.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)}mesh('Coastal terrain',p,ix,grass);
 const water=part('Fjord',0,145,0,[900,.12,400],sea);water.setPosition(0,-.1,145);
 const controls=[[-230,-100],[-135,-82],[0,-80],[120,-76],[218,-113],[248,-194],[143,-260],[-35,-245],[-183,-230],[-250,-166]];
 const points=[];for(let k=0;k<controls.length;k++){const a=controls[(k+controls.length-1)%controls.length],b=controls[k],c=controls[(k+1)%controls.length],d=controls[(k+2)%controls.length],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/2.5);for(let j=0;j<n;j++){const t=j/n;points.push([0,1].map(i=>.5*(2*b[i]+(-a[i]+c[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(-a[i]+3*b[i]-3*c[i]+d[i])*t*t*t)))}}points.push(points[0]);
 function normalAt(pts,i){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return [dz/l,-dx/l]}
 function ribbon(name,pts,w,m,h){const v=[],idx=[];for(let i=0;i<pts.length;i++){const [nx,nz]=normalAt(pts,i);for(const s of [-1,1]){const x=pts[i][0]+s*nx*w/2,z=pts[i][1]+s*nz*w/2;v.push(x,height(x,z)+h,z)}if(i){const q=i*2;idx.push(q-2,q,q-1,q-1,q,q+1)}}return mesh(name,v,idx,m)}
 ribbon('Shoulder',points,11.6,shoulder,.13);ribbon('Coastal road',points,10.4,road,.19);
 for(const s of [-1,1])ribbon('Edge line',points.map((p,i)=>{const [x,z]=normalAt(points,i);return [p[0]+s*x*4.9,p[1]+s*z*4.9]}),.14,white,.22);
 for(let i=1;i<points.length;i++){segments.push({a:points[i-1],b:points[i],w:10.4,width:10.4,s:'asphalt'});if(i%4===0)ribbon('Centre dash',[points[i-1],points[i]],.15,yellow,.23)}
 // Connect village apron to road.
 const access=[[-135,-82],[-133,-58],[-100,-55],[-64,-55]];ribbon('Village access',access,8,road,.19);for(let i=1;i<access.length;i++)segments.push({a:access[i-1],b:access[i],w:8,width:8,s:'asphalt'});
 function distance(x,z,s){const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-s.a[0]-t*dx,z-s.a[1]-t*dz)}
 const onRoad=(x,z)=>segments.some(s=>distance(x,z,s)<s.w/2);
 const clear=(x,z,r)=>segments.every(s=>distance(x,z,s)>s.w/2+r);
 function building(x,z,w,d,h,m){part('House',x,z,h/2,[w,h,d],m);const y=h+.7;for(const sign of [-1,1]){const e=part('Pitched roof',x+sign*w*.25,z,y,[w*.62,.2,d+1],roof);e.setEulerAngles(0,0,sign*-25)}for(const dx of [-w*.25,w*.25])part('Window',x+dx,z-d/2-.03,h*.61,[.9,1,.07],window);part('Door',x,z-d/2-.04,1,[.9,2,.08],wood);obstacles.push({x,z,hx:w/2,hz:d/2})}
 for(const [x,z,w,d,h,m] of [[-147,-44,12,9,5,house],[-115,-38,9,7,4,barn],[-91,-38,10,8,5,house],[-65,-41,11,8,4.5,barn],[38,-115,11,9,5,house],[67,-116,10,8,4,barn]])if(clear(x,z,Math.max(w,d)*.55))building(x,z,w,d,h,m);
 let seed=905;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 for(let i=0;i<180;i++){const x=rnd()*640-320,z=rnd()*295-330;if(!clear(x,z,4)||obstacles.some(o=>Math.abs(x-o.x)<o.hx+3&&Math.abs(z-o.z)<o.hz+3)||z>shoreline(x)-6)continue;const h=3.5+rnd()*5;part('Tree trunk',x,z,h*.25,[.28,h*.5,.28],wood,'cylinder');part('Tree crown',x,z,h*.68,[h*.55,h*.75,h*.55],pine,'cone');obstacles.push({x,z,hx:.18,hz:.18})}
 for(let i=0;i<7;i++){const x=-55+i*12,z=-54;if(!clear(x,z,2))continue;part('Orchard trunk',x,z,1.1,[.23,2.2,.23],wood,'cylinder');part('Orchard blossom',x,z,2.65,[3.2,2.9,3.2],i%2?bloom:leaf,'sphere');obstacles.push({x,z,hx:.15,hz:.15})}
 // Visible coast protection without hundreds of independent posts.
 const coastPts=points.filter(p=>p[1]>-130&&p[0]>-180&&p[0]<180);for(let i=1;i<coastPts.length;i++){const a=coastPts[i-1],b=coastPts[i];if(Math.hypot(a[0]-b[0],a[1]-b[1])>6)continue;const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.1)continue;const x=(a[0]+b[0])/2-dz/l*6.15,z=(a[1]+b[1])/2+dx/l*6.15;const e=part('Guardrail',x,z,.63,[.16,.24,l+.1],rail,'box',Math.atan2(dx,dz)*180/Math.PI);if(i%3===0){part('Guardrail post',x,z,.32,[.14,.68,.14],rail);obstacles.push({x,z,hx:.18,hz:.18})}}
 // Stylized distant mountain silhouettes across the fjord.
 for(let i=0;i<10;i++){const x=-560+i*125,z=340+(i%3)*48,h=100+((i*37)%85);const e=part('Far mountain',x,z,0,[220,h,230],stone,'cone');e.setPosition(x,h*.37,z);const cap=part('Snow cap',x,z,0,[68,h*.31,71],snow,'cone');cap.setPosition(x,h*.81,z)}
 return {root,height,segments,obstacles,spawn:{x:0,z:-80},isRoad:onRoad,surface:(x,z)=>onRoad(x,z)?'asphalt':'grass',points};
}
