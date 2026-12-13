const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function freedom(raw,surface,handbrake=false){const m=Math.abs(Number(raw)||0);return handbrake||surface==='grass'?0:1-clamp((m-.28)/.42,0,1)}
export function scenicDrag(state,dx,dy){return {yaw:state.yaw-dx*.006,pitch:clamp(state.pitch+dy*.004,-.16,.65)}}
export function scenicPose(p,state,height){const angle=p.yaw+state.yaw,r=9.2,x=p.x-Math.sin(angle)*r,z=p.z-Math.cos(angle)*r;return {x,z,y:Math.max(height(x,z)+2,height(p.x,p.z)+3.2+state.pitch*5),lookX:p.x+Math.sin(angle)*3,lookZ:p.z+Math.cos(angle)*3,lookY:height(p.x,p.z)+1.4}}
export function canLook({city,challenge,hitch,paused,reverse,speed,mode}){return city&&!challenge&&!hitch&&!paused&&!reverse&&Math.abs(speed)<.28&&(mode===0||mode===1)}
