// The parent detects loss of the active pad. Reconnection alone is never a resume.
export function loadPadPause({includePractice=false}={}){
 let paused=false;
 return {
  get paused(){return paused},
  lost(state){if(state?.started&&!state.done&&!state.mission.free&&(state.playMode==='timed'||includePractice&&state.playMode==='practice'))paused=true;return paused},
  resume(){const wasPaused=paused;paused=false;return wasPaused},
  elapsed(dt){return paused?0:dt}
 };
}
