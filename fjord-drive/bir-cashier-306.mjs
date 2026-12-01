// Fictional game fee only. No real payment, BIR tariff or network service.
export const cashier=Object.freeze({id:'bir-cashier',name:'Hundrelapp-Håkon',role:'Betalingsansvarleg',fee:100,smallMaxKg:50,smallMaxObjects:3,discountChance:.8});
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0)/4294967296};
export function classifyLoad(cargo){
 if(!Array.isArray(cargo)||cargo.length===0||cargo.some(o=>!Number.isFinite(o?.kg)||o.kg<=0))return {known:false,small:false,kg:null,count:null};
 const kg=cargo.reduce((n,o)=>n+o.kg,0);return {known:true,small:cargo.length<=cashier.smallMaxObjects&&kg<=cashier.smallMaxKg,kg,count:cargo.length};
}
const greetings=[
 'Heisann! Sjå kven som kjem! Korleis står det til med Tanja? Hundre kroner, ja. Men du, har du høyrt om den nye kaffimaskina?',
 'God dag, god dag! Dette må vera Tanja. Fine greier! Hundre kroner som vanleg. Kva driv naboen din med for tida?',
 'Neimen, er det deg! Kjem du frå andre sida av fjorden? Det var no eit vêr i går! Ja, hundre kroner. Men fortel litt først.'
];
const chat=[
 'Ja, ikkje sant! Eg skulle eigentleg berre skifta kaffifilter i går, og så blei det eit heilt møte om kaffifilteret.',
 'Akkurat det same sa eg til Per. Han svara i 23 minutt. Eg kom ikkje til poenget mitt ein gong.',
 'Jau, du skjønar. Me har hatt tre veker med diskusjon om kvar kosten skal stå. No står han ved kaffimaskina.'
];
export function beginGateFee(token,cargo){
 if(typeof token!=='string'||!token.trim()||token.length>90)return null;
 return beginClassified(token,classifyLoad(cargo));
}
function beginClassified(token,load){const choice=Math.floor(hash(token+':greeting')*greetings.length);
 return {version:1,token,load,price:100,phase:'offer',turns:0,attempted:false,receipt:null,actions:[],line:greetings[choice]};
}
export function gateFeeChoices(s){
 if(!s||s.receipt)return [];
 if(s.phase==='settle')return [{id:'pay',label:s.price===0?'Takk! Køyr inn – 0 kr':'Betal 100 kr'}];
 return [{id:'pay',label:'Betal 100 kr og køyr inn'},...(s.turns<2?[{id:'chat',label:'Prat litt om vêret og bygda'}]:[]),...(!s.attempted?[{id:'bargain',label:'Er det mogleg å få dette gratis?'}]:[])];
}
export function chooseGateFee(s,action){
 if(!s||s.receipt||!gateFeeChoices(s).some(a=>a.id===action))return s;
 if(action==='pay')return {...s,actions:[...s.actions,'pay'],phase:'paid',receipt:{token:s.token,amount:s.price,currency:'game-kr'},line:s.price===0?'Null kroner! Dette blei no reint hyggeleg. Køyr pent, og hels Tanja!':'Takk for hundrelappen! Køyr pent. Du, me tek resten av historia neste gong!'};
 if(action==='chat')return {...s,actions:[...s.actions,'chat'],turns:s.turns+1,line:chat[Math.floor(hash(s.token+':chat:'+s.turns)*chat.length)]};
 const won=s.load.small&&hash(s.token+':discount')<cashier.discountChance;
 return {...s,actions:[...s.actions,'bargain'],attempted:true,phase:'settle',price:won?0:100,line:won?'Så lite, ja? Veit du kva, me seier null i dag. Men ikkje sei det til Container-Arne!':s.load.small?'Du er god til å pruta, men i dag må eg diverre ha hundrelappen.':'Det der er eit ordentleg lass, du. Hundre kroner, men praten får du gratis.'};
}
// A single receipt per visit. Caller must commit this with city economy/visit state atomically.
export function settleGateFee(s,existing=[]){
 if(!s?.receipt||!Array.isArray(existing))return {ok:false,receipts:existing,amount:0};
 if(existing.some(r=>r.token===s.token))return {ok:false,receipts:existing,amount:0};
 return {ok:true,receipts:[...existing,s.receipt],amount:s.receipt.amount};
}

export function restoreGateFee(saved){
 if(!saved||saved.version!==1||typeof saved.token!=='string'||!saved.token.trim()||saved.token.length>90||!Array.isArray(saved.actions)||saved.actions.length>4)return null;
 const l=saved.load;if(!l||typeof l.known!=='boolean')return null;
 if(l.known&&(!Number.isFinite(l.kg)||l.kg<=0||!Number.isInteger(l.count)||l.count<1||l.count>40))return null;
 const load=l.known?{known:true,kg:l.kg,count:l.count,small:l.kg<=cashier.smallMaxKg&&l.count<=cashier.smallMaxObjects}:{known:false,kg:null,count:null,small:false};
 let state=beginClassified(saved.token,load);
 for(const action of saved.actions){const next=chooseGateFee(state,action);if(next===state)return null;state=next}
 return state;
}
export function normalizeBirAccount(value){
 const int=n=>Number.isFinite(n)?Math.max(0,Math.min(1e9,Math.floor(n))):0;
 const total=int(value?.total),debt=Math.min(total,int(value?.debt));
 return {total,debt,visits:int(value?.visits),lastToken:typeof value?.lastToken==='string'&&value.lastToken.length<=90?value.lastToken:null};
}
export function applyGatePayment(progress,visit){
 const verified=restoreGateFee(visit),account=normalizeBirAccount(progress?.birAccount),credits=Number.isFinite(progress?.credits)?Math.max(0,progress.credits):0;
 if(!verified?.receipt||account.lastToken===verified.token)return null;
 const amount=verified.receipt.amount,paid=Math.min(credits,amount);
 return {...progress,credits:credits-paid,birAccount:{total:account.total+amount,debt:account.debt+amount-paid,visits:account.visits+1,lastToken:verified.token}};
}
export function settleBirDebt(progress){
 const account=normalizeBirAccount(progress?.birAccount),credits=Number.isFinite(progress?.credits)?Math.max(0,progress.credits):0,paid=Math.min(credits,account.debt);
 return {...progress,credits:credits-paid,birAccount:{...account,debt:account.debt-paid}};
}
