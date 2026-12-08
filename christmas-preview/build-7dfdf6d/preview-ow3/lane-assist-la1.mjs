// Arcade lane centering, never a position lock. Deliberate steering takes priority.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function laneAuthority(raw,surface,handbrake,enabled=true){if(!enabled||handbrake||surface!=='asphalt')return 0;const m=Math.abs(Number(raw)||0),t=clamp((m-.10)/.45,0,1);return 1-t*t*(3-2*t)}
export function laneBlend(raw,manual,guide,authority,level=1){if(!guide||authority<=0)return manual;const strength=clamp(authority*level,0,1),w=strength*(guide.kind==='road'?.98:.96);return clamp(manual*(1-w)+guide.angle*w,-.48,.48)}
export function laneSpeed(guide,speed){if(!guide||!Number.isFinite(guide.curveCap))return Infinity;return Math.max(4.5,guide.curveCap)}
