// Driver shared by the standalone exam and Tommy's campaign handoff.
export const blindsideFixture=`
    window.academyRoadState=()=>{
      const s=stages[stageIndex],q=parkingStatus(p,s);
      return {index:stageIndex,active:challenge,exam:parkExam,won,automatic:autoGear(),gear:p.gear,x:p.x,z:p.z,distance:p.distance,reverse:p.reverseDistance,forward:p.forwardDistance,speed:p.speed,remaining:q.long,lateral:q.lat,contacts:p.contacts,inside:q.inside,angle:q.angle,wheel:p.wheelAngle,segment:blindDrive?.i??null,segments:blindDrive?.results??[],attemptSettled:!!blindDrive?.endAt&&performance.now()-blindDrive.endAt>1500};
    };
    window.seedDiplomaPractice=()=>{
      for(let i=0;i<stages.length;i++)if(i!==4)localStorage.setItem('gtanja.academy37.practice.'+i,'1');
      return diplomaUI.refresh();
    };
    // The geometric reference supplies target angles and lengths only.
    // The browser's normal gamepad polling, gear interlock, physics and scoring remain in charge.
    let blindDrive=null;
    const blindPad={connected:true,id:'Browser QA standard gamepad',index:0,mapping:'standard',
      axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
    window.beginBlindsideDrive=()=>{
      if(!challenge||!parkExam||stageIndex!==4||p.distance!==0)return false;
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[blindPad]});
      blindDrive={i:0,start:null,readyAt:performance.now()+500,results:[],endAt:null,segments:stages[stageIndex].segments.slice().reverse()};
      return true;
    };
    app.on('update',()=>{
      const d=blindDrive;
      if(!d||performance.now()<d.readyAt)return;
      const segment=d.segments[d.i];
      if(!segment||won||p.contacts>0){
        blindPad.axes[0]=blindPad.buttons[6].value=0;
        d.endAt??=performance.now();
        return;
      }
      const [length,angle]=segment,steer=angle/.61,goal=Math.round(length/.02)*.02;
      blindPad.axes[0]=steer===0?0:-Math.sign(steer)*(.13+.87*Math.abs(steer));
      if(d.start===null){
        if(Math.abs(p.wheelAngle-angle)<.00002&&Math.abs(p.speed)<.0001)d.start=p.distance;
        blindPad.buttons[6].value=0;
        return;
      }
      const remaining=goal-(p.distance-d.start);
      if(remaining<=.0007){
        blindPad.buttons[6].value=0;
        if(Math.abs(p.speed)<.0001){
          const q=parkingStatus(p,stages[stageIndex]);
          d.results.push({index:d.i,targetDistance:goal,distance:p.distance-d.start,angle,wheel:p.wheelAngle,lat:q.lat,long:q.long,trailerAngle:q.angle});
          d.i++;d.start=null;
        }
        return;
      }
      // Ease into each transition and finish in millimetres, not centimetres.
      // A small target speed stays above the production trigger deadzone.
      const commanded=Math.max(.008,Math.min(.55,Math.sqrt(remaining)*.45,remaining*5));
      blindPad.buttons[6].value=.055+.945*Math.pow(commanded/1.35,1/1.35);
    });
`;
