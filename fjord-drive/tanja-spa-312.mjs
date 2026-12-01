// Fictional municipal handbook of Fjordbyen. A story reward, not actual law or enforced game maintenance.
export const handbook=Object.freeze({
 title:'Kommunal handbok for påboden tilhengjarvask og spa',
 reference:'FJORDBYEN HERAD · SAK 20/2026 · Vedteken utgåve 1.0',
 foreword:'Regulerings-Rolf: Me har endeleg fått tilhengjaren inn i planverket. Det var på høg tid.',
 articles:[
  ['§ 1 · Føremål','Alle tilhengjarar i Fjordbyen skal ha rett til verdig vask, omsorg og eit minimum av kvardagsluksus. Påboden vask og spa er eit fiktivt kommunalt vedtak i spelverda.'],
  ['§ 2 · Vaskestandard','Vask skal utførast på eigna plass med omsyn til vaskevatn og tilkomst. Karmar skal møtast med ekstra mjuke kostar og såpe med ekstra mykje skum.'],
  ['§ 3 · Tilhengjarspa','Spa skal tilby skumbad, varsam børsting og ei avsluttande glansvurdering. Tanja har uttalerett om både temperatur og skummengde.'],
  ['§ 4 · Pålegg til Benzen','Benzen vert pålagd å greia ut ei løysing for vaskehjelp for tilhengjarar. Utgreiinga skal omfatta ekstra mjuke kostar, ekstra skummande såper, eigna vaskeplass og korleis tenesta kan gjennomførast utan unødig venting.'],
  ['§ 5 · Gjennomføring','Benzen skal leggja fram ei utgreiing før ei eventuell teneste blir etablert. Det skal ikkje opprettast eit eige utval med mindre det er absolutt umogleg å la vera.'],
  ['§ 6 · Sluttføresegner','Ingen tilhengjar skal måtta søkja dispensasjon for å vera fin. Elgen er ikkje utrydda. Konfirmasjonsbilete skal få stå i fred.']
 ],
 signature:'Regulerings-Rolf · sakshandsamar / Ordførar-Odd · på veg til neste møte'
});
export const benzenStudy=Object.freeze({
 step:4,title:'Benzen si spa-utgreiing',speaker:'Benzen',
 rounds:[
  {prompt:'Benzen: Kommunen vil ha vaskehjelp for tilhengjarar. Kva kostar skal me greia ut?',options:['Stålbørstar frå entreprenøren','Ekstra mjuke kostar','Ein gammal snøskuffel'],correct:1},
  {prompt:'Benzen: Kva eigenskap skal såpa ha? Tanja har kome med eit svært tydeleg høyringsinnspel.',options:['Ekstra mykje skum','Minst mogleg skum','Ingen såpe, berre saksnummer'],correct:0},
  {prompt:'Benzen: Kva skal eg levera til Rolf?',options:['Ein kvittering for eit nytt utval','Ei uforpliktande historie om bilvask','Ei utgreiing om vaskehjelp, mjuke kostar, skumsåpe og eigna vaskeplass'],correct:2}
 ]
});
export const handbookUnlocked=progress=>(progress?.stars?.['story:rolf']??0)>0;
