// Lightning 4: single deadzone, explicit fixed centre, speed-sensitive rack.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function fixedInput(x,y,w,h,mode='wheel',gain=1){
 const nx=(x-w/2)/Math.max(20,w*.43);
 // Arc uses the signed angle around a pivot below the touch zone.
 const t=mode==='arc'?Math.atan2(x-w/2,Math.max(h*.18,h*1.12-y))/(Math.PI*.30):nx;
 return clamp(-t*gain,-1,1);
}
export function curve(raw){const u=clamp(Number(raw)||0,-1,1),m=Math.abs(u);if(m<=.025)return 0;const n=(m-.025)/.975;return Math.sign(u)*(.60*n+.40*n**2.1)}
export function rack(command,speed){const v=Math.abs(speed),geometry=command*.72/(1+v*.065),cap=Math.atan(2.65*5.2/Math.max(v*v,1));return {geometry,angle:clamp(geometry,-cap,cap)}}
export function assistMix(raw,manual,guide,level=1){
 if(!guide)return manual;
 const m=Math.abs(raw),turn=guide.kind!=='road',opposed=Math.abs(raw)>.12&&Math.sign(raw)!==Math.sign(guide.angle);
 // Strong deliberate override wins; selected turn stays smooth for moderate intent.
 // Keep a selected turn stable through the exit onto a straight road.
 // Above half lock, progressively hand steering back to the driver.
 const base=turn ? .90 : .66,fade=clamp(1-Math.max(0,m-.52)/.31,0,1);
 // Extra support only near centre. At 15% driver input the regular blend is restored.
 const mix=guide.driverAssist?(opposed?0:(turn?.78:.72+.14*clamp(1-m/.15,0,1))*clamp(1-Math.max(0,m-.15)/.43,0,1)*clamp(level,0,1)):base*fade*clamp(level,0,1);return manual*(1-mix)+guide.angle*mix;
}
export function predictCorridor(p,reverse=false,count=18){
 const dir=reverse?-1:1,step=.65,car=[],trailer=[];let x=p.x,z=p.z,yaw=p.yaw,tx=p.tx,tz=p.tz,tyaw=p.tyaw;
 const k=Math.tan(clamp(p.wheelAngle||0,-.72,.72))/2.65;
 for(let i=0;i<=count;i++){
 const edge=(x,z,a,w)=>[[x-Math.cos(a)*w,z+Math.sin(a)*w],[x+Math.cos(a)*w,z-Math.sin(a)*w]];
 car.push(edge(x,z,yaw,1.02));trailer.push(edge(tx,tz,tyaw,1.02));
 yaw+=dir*step*k;x+=Math.sin(yaw)*dir*step;z+=Math.cos(yaw)*dir*step;
 const hx=x-2.2*Math.sin(yaw),hz=z-2.2*Math.cos(yaw);tyaw=Math.atan2(hx-tx,hz-tz);tx=hx-2.6*Math.sin(tyaw);tz=hz-2.6*Math.cos(tyaw);
 }return {car,trailer};
}
