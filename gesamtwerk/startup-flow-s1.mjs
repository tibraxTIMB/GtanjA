// S1: free drive is independent of campaign progression and saved offers.
export function startChoices({activeTitle=null,acceptedTitle=null,origin=null,fast=false,ready=false,seen=false}={}){
 if(activeTitle)return {context:'Påbegynt: '+activeTitle,primary:'Hald fram med oppdraget',primaryDetail:activeTitle,secondary:'Avslutt oppdraget',secondaryDetail:'Vel fri køyring i staden',action:'resume',secondaryAction:'discard'};
 const context=ready?'Tanja er klar. Du bestemmer kvar turen går.':'Tanja ventar på SafeHouse.';
 return {context:acceptedTitle?context+' Valt, ikkje starta: '+acceptedTitle+'.':context,primary:'Fri køyring',primaryDetail:fast?'Hurtigkopling · ingen oppdrag':'Ingen oppdrag · køyr kvar du vil',secondary:acceptedTitle?'Hald fram til oppdraget':seen?'':'Første køyretur',secondaryDetail:acceptedTitle?acceptedTitle+(origin?' · '+origin:''):'Bli kjend med kontrollane · ingen oppdrag',action:'free',secondaryAction:acceptedTitle?'offer':seen?'none':'guide'};
}
export function clearPendingOffer(state){return {...state,accepted:null}}

// Tanja welcomes the player without pushing them into an objective.
export function titleWelcome({activeTitle=null,acceptedTitle=null,ready=false,seen=false}={}){if(activeTitle)return '«Me held fram der me slapp. Eg er med deg!»';if(acceptedTitle)return '«Me har ein jobb på lur. Men me tek turen i ditt tempo.»';if(!ready)return '«Hei, du! Skal me kopla til og ta ein tur saman?»';return seen?'«Godt å sjå deg att! Kvar skal me i dag?»':'«Hei, du! Skal me oppdaga Fjordbyen saman?»'}
