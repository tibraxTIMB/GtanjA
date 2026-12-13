import assert from 'node:assert/strict';
for(const side of ['fjord-drive','preview-ow3']){
 const {campaign}=await import('../'+side+'/campaign-35.mjs');
 const {sceneFor,taskFor,newTask,answerTask}=await import('../'+side+'/story-play-36.mjs');
 const def=campaign.find(entry=>entry.id==='story:per');
 const job={def,i:0};
 const scene=taskFor(job), task=newTask();
 const nextStop=def.steps[1][0];
 assert.equal(nextStop,'Ombruksbutikken');
 assert(scene.rounds.at(-1).options[scene.rounds.at(-1).correct].includes(nextStop),side+' Per should name the place the next stage actually sends you');
 assert.match(sceneFor(job).outro,/Der er grillrista!/);
 assert.doesNotMatch(scene.outro,/koma deg til BIR/);
 assert.equal(answerTask(task,scene,1),false);
 assert.equal(task.round,0);
 scene.rounds.forEach(round=>assert.equal(answerTask(task,scene,round.correct),true));
 assert(task.done);
 assert.equal(task.mistakes,1);
 console.log('PER STORY COPY AND CHOICES',side);
}
