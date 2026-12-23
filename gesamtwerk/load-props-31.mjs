// Visual-only mini-game props, normalised to each original solid. World and
// workshop share these silhouettes. Parenting handles rotation and compression.
const red=[.86,.14,.09],cream=[.97,.92,.77],mint=[.06,.62,.51],blue=[.13,.38,.79],
 purple=[.55,.23,.64],gold=[.99,.65,.08],ink=[.12,.18,.23],pine=[.74,.49,.24],
 stone=[.48,.55,.59],green=[.33,.58,.14];
const colours=[mint,blue,red,gold,purple,green];
export function workshopProp(o,e,{part,mat}){
 const id=o.id.split('#')[0],mini=id.match(/^([a-z0-9]+)-mini-(\d+)$/);
 const crate=['ombruk-a','ombruk-b','ombruk-c'].indexOf(id);
 if(!mini&&crate<0&&!['soil','soil2','leaves'].includes(id))return false;
 const key=mini?.[1]??id,i=mini?Number(mini[2]):crate>=0?crate:id==='soil2'?1:0;
 const c=colours[i%6],w=o.w,h=o.h,l=o.l;
 const draw=(t,n,x,y,z,a,b,d,rgb)=>part(e,n,t,[w*x,h*y,l*z],[w*a,h*b,l*d],mat(rgb));
 const box=(...args)=>draw('box',...args),round=(...args)=>draw('cylinder',...args);
 function band(x,rgb){box('Pakkeband',x,.5,0,.067,1,.99,rgb)}
 if(crate>=0){
  box('Ombrukskasse',0,.38,0,.95,.76,.95,c);
  for(const side of [-1,1]){
   box('Kassekant',side*.467,.79,0,.066,.09,1,c);
   box('Handtak',0,.57,side*.48,.41,.12,.024,ink);
   box('Etikett',0,.26,side*.48,.46,.22,.024,cream);
  }
  for(let k=0;k<3;k++){
   const x=(k-1)*.27;
   if(i===0)box('Bok',x,.84,0,.24,.22+k*.05,.66,[gold,ink,red][k]);
   if(i===1){
    round('Kopp',x,.86,0,.255,.27,.22,cream);
    round('Opning',x,.996,0,.19,.007,.156,ink);
   }
   if(i===2)box('Bretta klede',0,.81+k*.073,0,.79,.07,.85-k*.08,[blue,cream,gold][k]);
  }
 }else if(key==='leaves'){
  // Low draw-call count even when all 24 sacks are stacked.
  const bag=[mint,green,[.15,.39,.23]][i%3];
  draw('sphere','Hagesekk',0,.405,0,.995,.81,.995,bag);
  round('Opning',0,.702,0,.73,.15,.73,bag);
  for(let k=-1;k<=1;k++)draw('sphere','Haustlauv',k*.183,.79,k*.10,.35,k===0?.42:.32,.39,[gold,green,red][(k+i+1)%3]);
 }else if(['sand','soil','soil2'].includes(key)){
  const color=key==='sand'?[gold,red,blue,mint][i%4]:i?green:mint;
  box('Sekk',0,.48,0,.94,.81,.93,cream);
  for(const z of [-.39,.39])box('Saum',0,.5,z,.99,.33,.20,color);
  box('Etikett',0,.927,0,.78,.095,.56,color);
  for(const x of [-.2,0,.2])box('Trykk',x,.987,0,.075,.026,.29,cream);
 }else if(key==='box'){
  box('Transportkasse',0,.455,0,.98,.91,.98,c);
  box('Lok',0,.945,0,1,.08,1,cream);
  for(const x of [-.32,.32])band(x,ink);
  for(let k=0;k<(i===1?1:i-3);k++)box('Kjennemerke',0,.993,-.17+.17*k,.28,.014,.11,c);
 }else if(['pallet','planks','board300','board400'].includes(key)){
  for(let k=-1;k<=1;k++)box('Trelast',k*.325,.485,0,.31,.97,.975,k?pine:cream);
  for(const z of [-.34,.34])box('Buntband',0,.50,z,.99,1,key.startsWith('board')?.025:.075,
    key==='board400'?red:key==='board300'?blue:key==='planks'?mint:ink);
 }else if(key==='brick'||key==='stone'){
  box('Pall',0,.09,0,.96,.18,.95,pine);
  for(let k=0;k<6;k++)box('Stein',k%2?.237:-.237,.57,(Math.floor(k/2)-1)*.323,.46,.78,.31,
   key==='brick'?red:k%3?stone:[.62,.65,.68]);
  for(const x of [-.32,.32])band(x,c);
 }else if(key==='minutes'||key==='meetingnotes'){
  for(let k=0;k<4;k++){
   box('Perm',0,.124+.25*k,0,.95,.245,.94,key==='minutes'?blue:mint);
   box('Papir',.012,.124+.25*k,0,.93,.16,.95,cream);
   box('Årstal',-.48,.124+.25*k,0,.02,.16,.42,gold);
  }
 }else if(key==='trophy'){
  box('Sokkel',0,.10,0,.77,.2,.65,ink);
  round('Stett',0,.36,0,.20,.35,.19,gold);
  draw('sphere','Pokal',0,.695,0,.71,.58,.63,gold);
  round('Gullkant',0,.935,0,.77,.13,.68,gold);
  round('Skål',0,.995,0,.67,.01,.58,ink);
  for(const x of [-.4,.4])round('Hank',x,.74,0,.19,.32,.11,gold);
 }else if(key==='ego'){
  draw('sphere','Ballong',0,.543,0,.99,.91,.94,purple);
  draw('sphere','Glans',-.21,.897,0,.24,.13,.23,cream);
  round('Ballongknute',0,.084,0,.18,.16,.17,purple);
 }else if(key==='fakeboss'){
  box('Sjefskoffert',0,.405,0,.975,.81,.80,ink);
  box('Handtak',0,.90,0,.43,.20,.10,pine);
  for(const x of [-.33,.33])box('Lås',x,.69,0,.1,.23,.86,gold);
  box('Namneskilt',0,.812,-.2,.42,.035,.21,cream);
 }else if(key==='sign'){
  box('Møteskilt',0,.625,0,.98,.74,.12,red);
  box('Stativ',0,.17,0,.14,.33,.12,ink);
  box('Fot',0,.05,0,.83,.10,.58,ink);
  box('Forbode',0,.617,0,.69,.15,.14,cream);
 }else return false;
 return true
}
