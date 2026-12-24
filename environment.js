import * as THREE from "three";

export function createWeather(scene) {
  const count=900;
  const positions=new Float32Array(count*2*3);
  const speeds=new Float32Array(count);
  for(let i=0;i<count;i++){
    const x=(Math.random()-.5)*48,y=Math.random()*24,z=(Math.random()-.5)*48;
    positions.set([x,y,z,x-.045,y-.65,z],i*6);
    speeds[i]=12+Math.random()*10;
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
  const rain=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:0xb8c9d0,transparent:true,opacity:.23}));
  rain.visible=false;scene.add(rain);
  const lightningLight=new THREE.DirectionalLight(0xdceaff,0);scene.add(lightningLight);scene.add(lightningLight.target);
  return {rain,speeds,lightningLight,speeds,lightning:0,nextFlash:18+Math.random()*35};
}
export function updateWeather(weather,dt,camera,time) {
  const raining=(Math.sin(time*.035)+Math.sin(time*.011)>.65);
  weather.rain.visible=raining;
  const attr=weather.rain.geometry.attributes.position;
  for(let i=0;i<weather.speeds.length;i++){
    let y=attr.getY(i*2)-weather.speeds[i]*dt;
    let x=attr.getX(i*2)-dt*1.7;
    let z=attr.getZ(i*2);
    if(y<0){
      x=(Math.random()-.5)*48;
      y=18+Math.random()*8;
      z=(Math.random()-.5)*48;
    }
    attr.setXYZ(i*2,x+camera.position.x,y,z+camera.position.z);
    attr.setXYZ(i*2+1,x+camera.position.x-.045,y-.65,z+camera.position.z);
  }
  attr.needsUpdate=true;
  weather.nextFlash-=dt;
  if(weather.nextFlash<=0){weather.lightning=.16;weather.nextFlash=28+Math.random()*48}
  weather.lightning=Math.max(0,weather.lightning-dt);
  weather.lightningLight.position.set(camera.position.x+18,28,camera.position.z-22);
  weather.lightningLight.target.position.copy(camera.position);
  weather.lightningLight.intensity=weather.lightning>0?7*(weather.lightning/.16):0;
  if(weather.lightning>0)weather.rain.material.opacity=.55;
  else weather.rain.material.opacity=raining?.23:0;
}
export function createStreetEnvironment(scene) {
  const obstacles=[],lamps=[];
  const poleMat=new THREE.MeshStandardMaterial({color:0x343a39,metalness:.72,roughness:.42});
  const glowMat=new THREE.MeshStandardMaterial({color:0xc6d5c7,emissive:0xd5e4d0,emissiveIntensity:1.2});
  for(let z=-24;z>-190;z-=42){
    for(const side of [-1,1]){
      const x=side*8.1;
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.075,.11,5.8,8),poleMat);
      pole.position.set(x,2.9,z);pole.castShadow=true;scene.add(pole);
      const arm=new THREE.Mesh(new THREE.BoxGeometry(.85,.09,.09),poleMat);
      arm.position.set(x-side*.35,5.55,z);scene.add(arm);
      const head=new THREE.Mesh(new THREE.BoxGeometry(.55,.16,.3),glowMat);
      head.position.set(x-side*.72,5.5,z);scene.add(head);
      const light=new THREE.PointLight(0xc4d8c7,0,19,2);
      light.position.set(x-side*.72,5.25,z);scene.add(light);
      lamps.push(light);
    }
  }
  const carColors=[0x444b49,0x56534b,0x343b42,0x68665c,0x4a3e39];
  for(let i=0;i<7;i++){
    const side=i%2===0?-1:1,x=side*(5.2+Math.random()*1.1),z=-18-i*25-Math.random()*8;
    const car=new THREE.Group();
    const bodyMat=new THREE.MeshStandardMaterial({color:carColors[i%carColors.length],metalness:.55,roughness:.48});
    const body=new THREE.Mesh(new THREE.BoxGeometry(2.05,.68,4.2),bodyMat);
    body.position.y=.78;body.castShadow=true;body.receiveShadow=true;car.add(body);
    const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.65,.72,2.05),new THREE.MeshStandardMaterial({color:0x26302f,metalness:.25,roughness:.3}));
    cabin.position.set(0,1.43,-.15);cabin.castShadow=true;car.add(cabin);
    const wheelMat=new THREE.MeshStandardMaterial({color:0x171918,roughness:.95});
    for(const wx of [-.99,.99])for(const wz of [-1.35,1.35]){
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.2,12),wheelMat);
      wheel.rotation.z=Math.PI/2;wheel.position.set(wx,.42,wz);wheel.castShadow=true;car.add(wheel);
    }
    const lampMat=new THREE.MeshStandardMaterial({color:0x9aab9d,emissive:0x5c796b,emissiveIntensity:.6});
    for(const hx of [-.68,.68]){
      const light=new THREE.Mesh(new THREE.BoxGeometry(.34,.16,.05),lampMat);
      light.position.set(hx,.91,2.13);car.add(light);
    }
    car.position.set(x,0,z);car.rotation.y=side===1?Math.PI:0;scene.add(car);
    obstacles.push({minX:x-1.35,maxX:x+1.35,minZ:z-2.35,maxZ:z+2.35});
  }
  return {lamps,obstacles};
}
export function updateWorldLighting(environment,time,camera,sun,scene) {
  const daylight=.28+.72*(.5+.5*Math.sin(time*Math.PI*2/300));
  sun.intensity=.28+1.9*daylight;
  sun.position.set(camera.position.x-35,35+daylight*25,camera.position.z+20);
  scene.background.setRGB(.025+.36*daylight,.045+.43*daylight,.055+.42*daylight);
  scene.fog.color.copy(scene.background);
  scene.fog.density=.0085+(.004*(1-daylight));
  for(const lamp of environment.lamps)lamp.intensity=(1-daylight)*1.8;
}
