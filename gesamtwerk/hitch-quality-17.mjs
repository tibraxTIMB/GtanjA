// CSS-pixel interaction and foreground timing helpers.
export function wirePoints(s){return [[s.x/1000+.13,.24,s.z/1000-.19],[.13,.50,-.19],[0,.50,0],[0,.36,.10]]}
export function wirePosition(s,f=s.wire){const a=wirePoints(s),st=[0,.35,.72,1],t=Math.max(0,Math.min(1,f));let i=t<.35?0:t<.72?1:2;const q=(t-st[i])/(st[i+1]-st[i]);return a[i].map((v,k)=>v+(a[i+1][k]-v)*q)}
export function wireDelta(f,dx,dy,project,s){const dir=s.release?-1:1,st=[0,.35,.72,1],i=f<=0?0:f>=1?2:dir>0?(f<.35?0:f<.72?1:2):(f<=.35?0:f<=.72?1:2),p=wirePoints(s),a=project(p[i]),b=project(p[i+1]),x=b.x-a.x,y=b.y-a.y,mag=x*x+y*y;if(mag<36)return -dy/120*dir;const step=(dx*x+dy*y)/mag*(st[i+1]-st[i]);return Math.max(-.25,Math.min(.25,step))}
export function elapsedForeground(now,previous,active){return active&&Number.isFinite(now)&&Number.isFinite(previous)?Math.max(0,(now-previous)/1000):0}
