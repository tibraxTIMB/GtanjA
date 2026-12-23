export const words={
 vaktar:['Eg såg dykk lenge før de såg meg.','Høyrer du det knekk i skogen? Det er meg.'],
 hissig:['Brems! Du kjem ikkje forbi geviret mitt.','No er det eg som eig vegen.'],
 'trekkjer unna':['Ikkje ein meter nærare!','Hald avstand. Eg har tolv taggar og kort lunte.'],
 roleg:['Bra. No høyrer eg fjorden att.','Spør Rolf kven som eig skogen.'],
 ven:['Tanja! Eg kjende att lyden av nasehjulet.','Eg passar på deg, Tanja.'],
 ventar:['Eg ventar ved Gardane.'],vandrar:['Kven køyrer på vegen min?']
};
export function elkCue(prev,mood,now,encounter=0){
 const danger=mood==='hissig'||mood==='trekkjer unna';
 if(!words[mood]||prev&&(now-prev.time<(danger&&!prev.danger?1600:5500)||mood===prev.mood&&now-prev.time<20000))return null;
 const lines=words[mood];
 return {mood,danger,time:now,line:lines[Math.abs(encounter-1+(prev?.mood===mood?1:0))%lines.length]};
}
export function speakElk(cue){
 try{
 const synth=window.speechSynthesis;if(!synth||synth.speaking||synth.pending)return;
 const voice=synth.getVoices().find(v=>/^(nb|no|nn)(-|$)/i.test(v.lang)&&v.localService);if(!voice)return;
 const u=new SpeechSynthesisUtterance(cue.line);u.lang=voice.lang;u.voice=voice;u.pitch=.56;u.rate=cue.danger?.96:.82;u.volume=.85;synth.speak(u)
 }catch{}
}
