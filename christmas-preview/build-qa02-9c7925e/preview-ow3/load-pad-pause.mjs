// The parent detects loss of the active pad. Reconnection alone is never a resume.
export function loadPadPause(){
 let paused=false;
 return {
  get paused(){return paused},
  lost(state){if(state?.started&&!state.done&&!state.mission.free&&state.playMode==='timed')paused=true;return paused},
  resume(){const wasPaused=paused;paused=false;return wasPaused},
  elapsed(dt){return paused?0:dt}
 };
}
