// Shared steering law, independent of DOM or graphics.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function dragCommand(startX,currentX,width,sensitivity=1){
 return clamp((startX-currentX)/(Math.max(48,width)*.78)*clamp(sensitivity,.55,1.5),-1,1);
}
export function steeringCurve(raw){
 const u=clamp(Number(raw)||0,-1,1),m=Math.abs(u);
 if(m<=.055)return 0;
 const n=(m-.055)/.945;
 return Math.sign(u)*(.28*n+.72*n**2.35);
}
export function steeringTarget(command,speed){
 const v=Math.abs(speed),geometry=command*.72/(1+v*.075);
 // Preserve tight parking turns, cap lateral acceleration at road speed.
 const cap=Math.atan(2.65*5.2/Math.max(v*v,1));
 return {geometry,angle:clamp(geometry,-cap,cap)};
}
