// Keep stable stage IDs for saves, campaign and diplomas. Blindside is the final exam.
export const order=Object.freeze([0,1,2,3,5,6,7,8,9,10,4]);
export function courseName(index,stages){
 return String(order.indexOf(index)+1).padStart(2,'0')+' · '+stages[index].name.replace(/^\d+ · /,'');
}
export function course(store){
 const pass=(i,mode)=>{try{const n=Number(store.getItem('gtanja.academy37.'+mode+'.'+i));return Number.isInteger(n)&&n>=1&&n<=3}catch{return false}};
 const left=order.filter(i=>!pass(i,'exam')&&(i===4||!pass(i,'practice')));
 return {left,done:order.length-left.length,complete:left.length===0};
}
export function advance(index,state,exam){
 if(index===4&&exam)return null;
 if(index===4)return 4;
 const rest=order.slice(order.indexOf(index)+1);
 return rest.find(i=>state.left.includes(i))??(state.complete?null:rest[0]??null);
}
