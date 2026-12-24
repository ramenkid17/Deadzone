const bonePattern=/(hip|thigh|upleg|upper.?leg|leg|calf|shin|foot|ankle|arm|forearm|hand|shoulder|spine|chest|neck|head)/i;
export function createZombieRig(model) {
  const bones=[];
  model.traverse(object=>{
    if(!object.isBone||!bonePattern.test(object.name))return;
    const name=object.name.toLowerCase();
    let kind="spine";
    if(/thigh|upleg|upper.?leg|hip/.test(name))kind="thigh";
    else if(/calf|shin|lower.?leg|leg|foot|ankle/.test(name))kind="lowerLeg";
    else if(/upper.?arm|arm|shoulder/.test(name))kind="upperArm";
    else if(/forearm|lower.?arm|hand/.test(name))kind="lowerArm";
    else if(/neck|head/.test(name))kind="head";
    const side=name.includes("left")||name.endsWith("_l")||name.endsWith(".l")?-1:
      name.includes("right")||name.endsWith("_r")||name.endsWith(".r")?1:0;
    bones.push({bone:object,kind,base:object.rotation.clone(),side});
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
  // AnimationMixer clips own the skeleton when present; procedural posing is only a fallback.\n  if(!zombie.mixer)for(const item of zombie.rig||[]){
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
