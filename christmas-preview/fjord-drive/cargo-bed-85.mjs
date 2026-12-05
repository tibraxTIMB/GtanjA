// Loading surface in axle-relative coordinates. Game drawbar length remains unchanged.
export const cargoBed=Object.freeze({width:1.5,length:2,floor:.5625,wall:.60,front:1,rear:-1,axleFromBall:1.94,hookX:.72,hookY:.055,hookInset:.08,extension:.40});
export function bedPoint(p){return [p.x,cargoBed.floor+p.y,cargoBed.front-p.z]}
export const bedHooks=Object.freeze([-1,1].flatMap(side=>[cargoBed.hookInset,cargoBed.length-cargoBed.hookInset].map((z,i)=>Object.freeze({id:(side<0?'L':'R')+i,point:Object.freeze(bedPoint({x:side*cargoBed.hookX,y:cargoBed.hookY,z}))}))));
