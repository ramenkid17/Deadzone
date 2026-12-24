const bonePattern=/(hip|thigh|upleg|upper.?leg|leg|calf|shin|foot|ankle|arm|forearm|hand|shoulder|spine|chest|neck|head|jaw|tail|tentacle)/i;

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
    else if(/neck|head|jaw/.test(name))kind="head";
    else if(/tail/.test(name))kind="tail";
    else if(/tentacle/.test(name))kind="tentacle";
    const side=name.includes("left")||name.endsWith("_l")||name.endsWith(".l")?-1:
      name.includes("right")||name.endsWith("_r")||name.endsWith(".r")?1:0;
    bones.push({bone:object,kind,base:object.rotation.clone(),side,name});
  });
  return bones;
}

export function animateZombie(zombie,dt,time,playerPosition) {
  const p=zombie.g.position;
  const dx=playerPosition.x-p.x,dz=playerPosition.z-p.z;
  const distance=Math.hypot(dx,dz);
  const moving=distance>1.5;
  const kind=zombie.kind||"walker";
  const phase=time*(moving?(kind==="crawler"?11:kind==="stalker"?10:7.2):1.4)+(zombie.phase||0);
  const stride=Math.sin(phase),opposite=Math.sin(phase+Math.PI);
  const sway=Math.sin(phase*.5);

  if(distance>.001){
    const target=Math.atan2(dx,dz);
    let difference=target-zombie.g.rotation.y;
    difference=Math.atan2(Math.sin(difference),Math.cos(difference));
    zombie.g.rotation.y+=difference*Math.min(1,dt*(kind==="stalker"?6:4.2));
  }

  // Different body language makes each creature type recognizable at a distance.
  const bob=moving?Math.abs(stride)*.035:Math.sin(time*1.35+(zombie.phase||0))*.012;
  p.y=bob;
  zombie.g.rotation.z=(kind==="crawler"?.045:kind==="stalker"?.025:.012)*sway;
  zombie.g.rotation.x=kind==="stalker"?(moving?-.12:Math.sin(time*1.8)*.035):
    kind==="crawler"?.035*Math.sin(phase):0;

  if(zombie.mixer)return;

  for(const item of zombie.rig||[]){
    const {bone,kind:part,base,side,name}=item;
    const sign=side||1;
    let x=0,y=0,z=0;
    if(kind==="crawler"){
      if(part==="thigh")x=stride*.68*sign;
      else if(part==="lowerLeg")x=Math.max(0,-stride*sign)*.82;
      else if(part==="upperArm"){x=-stride*.58*sign;y=.08*sign;z=.12*sign}
      else if(part==="lowerArm")x=.3+Math.max(0,stride*sign)*.42;
      else if(part==="spine")x=-.12+Math.sin(phase*.5)*.07;
      else if(part==="head")x=-.08+Math.sin(time*1.7)*.045;
    }else if(kind==="stalker"){
      if(part==="thigh")x=stride*.62*sign;
      else if(part==="lowerLeg")x=Math.max(0,-stride*sign)*.72;
      else if(part==="upperArm"){x=-.72+stride*.2*sign;z=.2*sign}
      else if(part==="lowerArm"){x=-.38+Math.max(0,stride*sign)*.16;z=.12*sign}
      else if(part==="spine")x=-.2+Math.sin(phase*.5)*.05;
      else if(part==="head"){x=.12+Math.sin(time*2.1+(zombie.phase||0))*.08;y=Math.sin(time*1.2)*.08}
    }else{
      if(part==="thigh")x=stride*.48*sign;
      else if(part==="lowerLeg")x=Math.max(0,-stride*sign)*.58;
      else if(part==="upperArm")x=-stride*.38*sign+(moving?0:.1*Math.sin(time*1.3));
      else if(part==="lowerArm")x=.16+Math.max(0,stride*sign)*.25;
      else if(part==="spine")x=Math.sin(phase*.5)*.045;
      else if(part==="head"){x=Math.sin(time*1.4+(zombie.phase||0))*.045;y=Math.sin(time*.8)*.035}
    }
    if(kind==="crawler"||/spider/i.test(name||"")){
      if(part==="thigh"||part==="upperArm")z+=stride*.3*sign;
      if(part==="lowerLeg"||part==="lowerArm")z+=opposite*.38*sign;
    }
    if(part==="tail")y=Math.sin(phase*.7)*.22;
    if(part==="tentacle"){x=Math.sin(phase*.8+(zombie.phase||0))*.32;y=Math.cos(phase*.6)*.24;z=Math.sin(phase)*.18}
    bone.rotation.set(base.x+x,base.y+y,base.z+z);
  }
}

export function animateLoot(item,time) {
  if(!item.used){
    item.g.rotation.y=Math.sin(time*.65+item.g.position.x)*.12;
    item.g.position.y=.04+Math.sin(time*1.7+item.g.position.z)*.055;
  }
}
