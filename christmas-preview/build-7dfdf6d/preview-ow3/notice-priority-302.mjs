export const priorities=Object.freeze({social:0,mission:1,maneuver:2,critical:3});
export function noticeDecision(previous,message,now,priority='mission',precision=false){
 const rank=priorities[priority]??priorities.mission;
 if(previous?.until>now&&(previous.message===message||previous.rank>rank||rank===priorities.social&&previous.rank===rank))return null;
 return {message,rank,until:now+(precision?1800:Math.min(5200,Math.max(2400,1200+message.length*43)))};
}
