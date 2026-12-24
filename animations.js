const bonePattern=/(hip|thigh|upper.?leg|lower.?leg|calf|shin|foot|ankle|upper.?arm|lower.?arm|forearm|shoulder|spine|chest|neck|head)/i;
export function createZombieRig(model) {
  const bones=[];
  model.traverse(object=>{
    if(!object.isBone||!bonePattern.test(object.name))return;
    const name=object.name.toLowerCase();
    let kind="spine";
    if(/thigh|upper.?leg|hip/.test(name))kind="thigh";
    else if(/calf|shin|lower.?leg|foot|ankle/.test(name))kind="lowerLeg";
    else if(/upper.?arm|shoulder/.test(name))kind="upperArm";
    else if(/forearm|lower.?arm/.test(name))kind="lowerArm";
    else if(/neck|head/.test(name))kind="head";
    bones.push({bone:object,kind,base:object.rotation.clone(),side:/left|_l|.l/.test(name)?-1:/right|_r|.r/.test(name)?1:0});
  });
  return bones;
}
export function animateZombie(zombie,dt,time,playerPosition) {
  const p=zombie.g.position;
  const dx=playerPosition.x-p.x,dz=playerPosition.z-p.z;
  const distance=Math.hypot(dx,dz);
  if(distance>.001){
    const target=Math.atan2(dx,dz);
    let difference=target-zombie.g.rotation.y;
    difference=Math.atan2(Math.sin(difference),Math.cos(difference));
    zombie.g.rotation.y+=difference*Math.min(1,dt*4.2);
  }
  const moving=distance>1.5,phase=time*(moving?8.5:1.8)+(zombie.phase||0);
  const stride=Math.sin(phase),sway=Math.sin(phase*.5);
  p.y=moving?Math.abs(stride)*.025:Math.sin(time*1.5+(zombie.phase||0))*.008;
  zombie.g.rotation.z=sway*(moving?.018:.008);
  for(const item of zombie.rig||[]){
    const {bone,kind,base,side}=item;
    const sign=side||1;
    let amount=0;
    if(kind==="thigh")amount=stride*.48*sign;
    else if(kind==="lowerLeg")amount=Math.max(0,-stride*sign)*.58;
    else if(kind==="upperArm")amount=-stride*.38*sign+(moving?0:.08*Math.sin(time*1.3));
    else if(kind==="lowerArm")amount=.18+Math.max(0,stride*sign)*.25;
    else if(kind==="spine")amount=Math.sin(phase*.5)*.035;
    else if(kind==="head")amount=Math.sin(time*1.4+(zombie.phase||0))*.025;
    bone.rotation.x=base.x+amount;
  }
}
export function animateLoot(item,time) {
  if(!item.used){
    item.g.rotation.y=Math.sin(time*.65+item.g.position.x)*.12;
    item.g.position.y=.04+Math.sin(time*1.7+item.g.position.z)*.055;
  }
}
