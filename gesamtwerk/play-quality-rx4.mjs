// Optional exploration; no objective, pop-up or mission state required.
export const discoveries=[
 {id:'byisen',x:238,z:-112,r:41,line:'Tanja: Sjå der, ein heil isbane! Her kan me leika litt.'},
 {id:'frosttoppen',x:270,z:647,r:42,line:'Tanja: Tenk at me kom heilt opp hit. For ei utsikt!'},
 {id:'utsikta',x:-520,z:-220,r:22,line:'Tanja: Her kunne me teke ein liten kaffipause.'},
 {id:'fossen',x:-95,z:460,r:22,line:'Tanja: Høyr på fossen! Naturen har sin eigen radio.'},
 {id:'frost-kaffi',x:218,z:647,r:6,surface:'grass',line:'Tanja: Sjå! Ein løynd kaffikasse. Endeleg nokon med rette prioriteringar.'},
 {id:'frost-troll',x:240,z:685,r:6,surface:'grass',line:'Tanja: Eit lite fjelltroll! Det må vera reguleringsfritt her oppe.'}
];
export function discover(seen,p,enabled){if(!enabled||Math.abs(p.speed)>3)return null;return discoveries.find(d=>!seen.includes(d.id)&&(!d.surface||p.surface===d.surface)&&Math.hypot(p.x-d.x,p.z-d.z)<d.r)??null}
export function driveHud(moving,speed){return moving?Math.abs(speed)>.65:Math.abs(speed)>1.5}
export function arcadeFreedom(raw,surface,handbrake){const m=Math.abs(Number(raw)||0);return handbrake||surface==='grass'||surface==='ice'||surface==='packed_snow'?0:1-Math.max(0,Math.min(1,(m-.18)/.44))}
