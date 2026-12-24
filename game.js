import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { addPostApocalypseAssets } from "./post-apocalypse-assets.js";
import { createAtmosphere, updateAtmosphere } from "./effects.js";
import { animateZombie, animateLoot, createZombieRig } from "./animations.js";
import { createSurfaceTexture } from "./visuals.js";
import { addHouseDetails } from "./house-details.js";
import { drawMinimap } from "./map.js";
import { positionMRLoot, setMRLootMarkers } from "./mr.js";
import { startHorrorAudio, stopHorrorAudio, horrorAudioActive } from "./horror-audio.js";
import { createWeather, updateWeather, createStreetEnvironment, updateWorldLighting } from "./environment.js";
import { clone as cloneSkeleton } from "three/addons/utils/SkeletonUtils.js";
async function bootDeadzone(){
const FILE_MODE=location.protocol==="file:";
const FILE_ASSET_MANAGER=new THREE.LoadingManager();
FILE_ASSET_MANAGER.setURLModifier(url=>{
 if(!FILE_MODE)return url;
 const clean=url.split(/[?#]/)[0];
 const assets=window.DEADZONE_FILE_ASSETS||{};
 for(const [path,data] of Object.entries(assets)){
  const suffix="/"+path.slice(2);
  if(clean.endsWith(suffix))return data;
 }
 return url;
});
const $=id=>document.getElementById(id), scene=new THREE.Scene();
scene.background=new THREE.Color(0x77837c); scene.fog=new THREE.FogExp2(0x77837c,.009);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.1,450); camera.position.set(0,1.7,12);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.xr.enabled=true;document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc2d0c5,0x242720,1.05));const sun=new THREE.DirectionalLight(0xd8e3dc,2.2);sun.position.set(-35,55,20);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=70;sun.shadow.camera.bottom=-210;sun.shadow.camera.near=1;sun.shadow.camera.far=260;sun.shadow.bias=-0.00018;scene.add(sun);
const mat=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r}), obstacles=[],loot=[],zombies=[],remotes=new Map(),keys={},clock=new THREE.Clock(),loader=new GLTFLoader(FILE_ASSET_MANAGER),models=[],doors=[];
let houseAsset=null;
const originalBackground=scene.background,originalFog=scene.fog;
const grassTexture=createSurfaceTexture("grass");grassTexture.repeat.set(42,42);const asphaltTexture=createSurfaceTexture("asphalt");asphaltTexture.repeat.set(3,58);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(260,260),new THREE.MeshStandardMaterial({color:0xb2b9a8,map:grassTexture,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.08;ground.receiveShadow=true;scene.add(ground);
const road=new THREE.Mesh(new THREE.PlaneGeometry(12,240),new THREE.MeshStandardMaterial({color:0x777b78,map:asphaltTexture,roughness:.96}));road.rotation.x=-Math.PI/2;road.position.set(0,-.04,-90);road.receiveShadow=true;scene.add(road);
for(let z=15;z>-205;z-=8){const mark=new THREE.Mesh(new THREE.PlaneGeometry(.12,3.2),new THREE.MeshStandardMaterial({color:0xaaa995,roughness:1}));mark.rotation.x=-Math.PI/2;mark.position.set(0,-.025,z);scene.add(mark)}
const atmosphere = createAtmosphere(scene);
const box=(x,y,z,w,h,d,c,solid=true)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));o.castShadow=true;o.receiveShadow=true;o.position.set(x,y,z);scene.add(o);if(solid)obstacles.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});return o};
const blocked=(x,z,r=.4)=>obstacles.some(o=>x+r>o.minX&&x-r<o.maxX&&z+r>o.minZ&&z-r<o.maxZ);
const streetEnvironment=createStreetEnvironment(scene);obstacles.push(...streetEnvironment.obstacles);const weather=createWeather(scene);
function house(x,z,i){
 if(houseAsset){
  const side=x<0?-1:1,model=houseAsset.clone(true);
  const groundNode=model.getObjectByName("Casa_Terreno");if(groundNode)groundNode.visible=false;
  const optional=["Casa_Bicicleta","Casa_Pneu","Casa_Entulho","Casa_Plantas","Casa_Capim","Casa_Grade","Casa_HeraDireita","Casa_HeraEsquerda"];
  for(const name of optional){const node=model.getObjectByName(name);if(node&&Math.random()<.34)node.visible=false}
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material=o.material.clone();o.material.roughness=Math.max(.78,o.material.roughness??.85);if(o.material.color)o.material.color.multiplyScalar(.94+Math.random()*.1)}}});
  const localBox=new THREE.Box3().setFromObject(model),localCenter=localBox.getCenter(new THREE.Vector3());
  const scale=.96+Math.random()*.08;model.scale.setScalar(scale);model.rotation.y=side<0?Math.PI:0;
  const rotatedCenter=localCenter.clone().multiplyScalar(scale).applyEuler(model.rotation);
  model.position.set(x-rotatedCenter.x,-localBox.min.y*scale,z-rotatedCenter.z);scene.add(model);model.updateMatrixWorld(true);
  const worldBox=new THREE.Box3().setFromObject(model),center=worldBox.getCenter(new THREE.Vector3()),size=worldBox.getSize(new THREE.Vector3());
  const halfX=size.x/2,halfZ=size.z/2,frontX=side<0?center.x+halfX:center.x-halfX,backX=side<0?center.x-halfX:center.x+halfX;
  const doorNode=model.getObjectByName("Casa_Porta"),doorPos=doorNode?doorNode.getWorldPosition(new THREE.Vector3()):new THREE.Vector3(frontX,1,center.z);
  const wall=.3,zMin=center.z-halfZ,zMax=center.z+halfZ;
  obstacles.push({minX:center.x-halfX,maxX:center.x+halfX,minZ:zMin-wall,maxZ:zMin+wall});
  obstacles.push({minX:center.x-halfX,maxX:center.x+halfX,minZ:zMax-wall,maxZ:zMax+wall});
  obstacles.push({minX:backX-wall,maxX:backX+wall,minZ:zMin,maxZ:zMax});
  const gap=.72;
  if(doorPos.z-gap>zMin)obstacles.push({minX:frontX-wall,maxX:frontX+wall,minZ:zMin,maxZ:doorPos.z-gap});
  if(doorPos.z+gap<zMax)obstacles.push({minX:frontX-wall,maxX:frontX+wall,minZ:doorPos.z+gap,maxZ:zMax});
  if(doorNode){const doorBlock={minX:frontX-wall,maxX:frontX+wall,minZ:doorPos.z-gap,maxZ:doorPos.z+gap};obstacles.push(doorBlock);doors.push({hinge:doorNode,block:doorBlock,open:false,x:doorPos.x,z:doorPos.z})}
  if(i%3===0){const roomLight=new THREE.PointLight(0xb6c9a8,.48,9,2);roomLight.position.set(center.x,2.5,center.z);scene.add(roomLight)}
  return;
 }
 const w=7+Math.random()*4,d=7+Math.random()*4,h=3.5+Math.random()*1.5;
 const colors=[0x77776b,0x625e55,0x7c6654,0x58665e,0x777d78,0x554f49],roofColors=[0x302d2a,0x45413a,0x343b36];
 const color=colors[i%colors.length],front=z+d/2+.07,style=i%5;
 // Separate walls leave a walkable doorway into each house.
 box(x,.12,z,w,.24,d,color,false);
 box(x-w/2+.13,h/2,z,.26,h,d,color);
 box(x+w/2-.13,h/2,z,.26,h,d,color);
 box(x,h/2,z-d/2+.13,w,h,.26,color);
 const doorX=x-1.5,doorWidth=1.18,leftEdge=x-w/2,rightEdge=x+w/2;
 const leftWallWidth=doorX-doorWidth/2-leftEdge,rightWallWidth=rightEdge-(doorX+doorWidth/2);
 box(leftEdge+leftWallWidth/2,h/2,front,leftWallWidth,h,.26,color);
 box(doorX+doorWidth/2+rightWallWidth/2,h/2,front,rightWallWidth,h,.26,color);
 if(style===0||style===3){
  const roof=new THREE.Mesh(new THREE.ConeGeometry(w*.78,1.7,4),mat(roofColors[i%3]));
  roof.position.set(x,h+.7,z);roof.rotation.y=Math.PI/4;scene.add(roof);
 }else{
  box(x,h+.22,z,w+.35,.38,d+.35,roofColors[i%3],false);
  if(style===1){
   const wingX=x+(i%2?1:-1)*(w*.58);
   box(wingX,h*.34,z-1.1,2.8,h*.68,d*.62,color);
   box(wingX,h*.68,z-1.1,3,.25,d*.67,roofColors[(i+1)%3],false);
   obstacles.push({minX:wingX-1.4,maxX:wingX+1.4,minZ:z-1.1-d*.31,maxZ:z-1.1+d*.31});
  }
 }
 if(style===2||style===4){
  const porchZ=front+1.35;
  box(x,.18,porchZ,w*.62,.28,2.5,0x51483d);
  for(const side of [-1,1])box(x+side*w*.29,1.25,porchZ, .16,2.5,.16,0x5c5145);
  obstacles.push({minX:x-w*.31,maxX:x+w*.31,minZ:front+.15,maxZ:porchZ+1.25});
 }
 if(style===3){
  const garageX=x+w*.68,garageZ=z+.65;
  box(garageX,1.25,garageZ,3.2,2.5,3.8,0x625d54);
  box(garageX,1.1,garageZ+1.94,2.65,2,.12,0x373a37,false);
  obstacles.push({minX:garageX-1.6,maxX:garageX+1.6,minZ:garageZ-1.9,maxZ:garageZ+1.9});
 }
 if(i%3===0){
  const chimney=new THREE.Mesh(new THREE.BoxGeometry(.8,2,.8),mat(0x51443a));
  chimney.castShadow=true;chimney.receiveShadow=true;chimney.position.set(x+w*.28,h+1,z-d*.22);scene.add(chimney);
 }
 // Hinged door with collision that disappears while it is open.
 const hinge=new THREE.Group();
 hinge.position.set(doorX-doorWidth/2,0,front+.13);
 const panel=new THREE.Mesh(new THREE.BoxGeometry(doorWidth,2,.11),mat(0x30251e,.82));
 panel.position.set(doorWidth/2,1,0);panel.castShadow=true;panel.receiveShadow=true;hinge.add(panel);
 const knob=new THREE.Mesh(new THREE.SphereGeometry(.055,8,8),mat(0xb39a69,.35));
 knob.position.set(doorWidth-.13,1,.08);hinge.add(knob);scene.add(hinge);
 const doorBlock={minX:doorX-doorWidth/2,maxX:doorX+doorWidth/2,minZ:front-.12,maxZ:front+.25};
 obstacles.push(doorBlock);doors.push({hinge,block:doorBlock,open:false,x:doorX,z:front});
 const doorFrame=box(doorX,1,front+.08,doorWidth+.18,2.12,.08,0x40362d,false);
 // A few houses still have working interior lights; others are dark.
 if(i%3===0){const roomLight=new THREE.PointLight(0xb6c9a8,.72,10,2);roomLight.position.set(x,2.65,z-1);scene.add(roomLight)}
 // Furniture varies by house to make interiors feel less repetitive.
 const roomStyle=i%4;
 if(roomStyle===0){box(x+1.25,.48,z-.7,2.1,.18,1.1,0x51483d);box(x+1.25,.9,z-.7,.12,.75,.12,0x51483d);box(x-1.1,.55,z-1.8,1.6,1.1,.75,0x4b514b)}
 else if(roomStyle===1){box(x+1.2,.55,z-1.4,1.8,1.1,.65,0x51483d);box(x-1.2,.42,z-.6,1.5,.18,.9,0x5a4939)}
 else if(roomStyle===2){box(x+1.3,.55,z-1.5,1.1,1.1,.65,0x494d48);box(x-1.1,.38,z-1.1,1.7,.16,.8,0x51483d)}
 else{box(x+1.2,.55,z-1.5,1.8,1.1,.7,0x4a4b43);box(x-1.15,.4,z-1.2,1.5,.18,.8,0x5a4939)}
 if(Math.random()>.48)crate(x+(Math.random()-.5)*2.4,z-2.25);
 for(const side of [-1,1]){
  const wx=x+(side<0?-w*.42:w*.34);
  const pane=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.05,.12),new THREE.MeshStandardMaterial({color:0x172321,roughness:.25,metalness:.12,emissive:0x263b32,emissiveIntensity:.22}));pane.position.set(wx,2.1,front);pane.castShadow=false;scene.add(pane);
  if(Math.random()>.25)box(wx,2.1,front+.1,1.3,.12,.08,0x493c30,false);
  if(style===4)box(wx,1.1,front+.12,.12,2,.1,0x493c30,false);
 }
 if(Math.random()>.55){
  const fenceZ=front+4,span=5+Math.random()*5;
  for(let n=0;n<Math.floor(span);n++)box(x-span/2+n, .55,fenceZ,.12,1.1,.12,0x51483d,false);
  box(x,.95,fenceZ,span, .12,.12,0x51483d,false);
 }
 addHouseDetails(scene,x,z,w,h,d,front,doorX,color,i);
}function clearSpot(){for(let n=0;n<100;n++){const x=(Math.random()-.5)*75,z=-8-Math.random()*175;if(!blocked(x,z,1.5))return{x,z}}return{x:0,z:-40}}
function crate(x,z,type){
 const kind=type||(Math.random()<.72?"supply":Math.random()<.6?"ammo":"med");
 const colors={supply:0x826a43,ammo:0x596b75,med:0x657d5b};
 const g=new THREE.Group(),c=mat(colors[kind]);const a=new THREE.Mesh(new THREE.BoxGeometry(.9,.7,.8),c);a.castShadow=true;a.receiveShadow=true;a.position.y=.38;g.add(a);const stripe=new THREE.Mesh(new THREE.BoxGeometry(.95,.1,.84),mat(0xb5a16e));stripe.castShadow=true;stripe.position.y=.5;g.add(stripe);const lightColor=kind==="med"?0x9acb8b:kind==="ammo"?0x9bb9c8:0xd5b477;
 const l=new THREE.PointLight(lightColor,1.4,4);l.position.y=1;g.add(l);g.position.set(x,0,z);scene.add(g);loot.push({g,used:false,type:kind})}
try{const houseGLTF=await loader.loadAsync("./assets/environment/abandoned_house.glb");houseAsset=houseGLTF.scene;console.info("Detailed abandoned house model loaded")}catch(e){console.warn("Detailed abandoned house model not available in this build; using procedural fallback",e)}
for(let z=-14,i=0;z>-185;z-=23+Math.random()*8)for(const s of [-1,1])house(s*(13+Math.random()*7),z+(Math.random()-.5)*7,i++);
for(let i=0;i<25;i++){const p=clearSpot();if(Math.random()<.65){const t=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,2.8,6),mat(0x30281f));t.castShadow=true;t.receiveShadow=true;t.position.set(p.x,1.4,p.z);scene.add(t);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.7,1),mat(0x2d3c31));crown.castShadow=true;crown.receiveShadow=true;crown.position.set(p.x,3.3,p.z);scene.add(crown);obstacles.push({minX:p.x-.7,maxX:p.x+.7,minZ:p.z-.7,maxZ:p.z+.7})}else box(p.x,.5,p.z,1.6,1,.8,0x3e4541,false)}
for(let i=0;i<16;i++){const p=clearSpot();crate(p.x,p.z)}
const pad=new THREE.Mesh(new THREE.CylinderGeometry(4.5,4.5,.18,32),mat(0x3b5144));pad.position.set(0,.02,-198);scene.add(pad);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,12,12),new THREE.MeshBasicMaterial({color:0xa7c68d,transparent:true,opacity:.25}));beam.position.set(0,6,-198);scene.add(beam);
const modelPaths=[
 {file:"zombie_character.glb",kind:"walker"},
 {file:"zombie_character_2.glb",kind:"walker"},
 {file:"zombie_character_3.glb",kind:"walker"},
 {file:"zombie_in_suit.glb",kind:"walker"},
 {file:"two_headed_zombie.glb",kind:"walker"},
 {file:"three_headed_zombie.glb",kind:"walker"},
 {file:"mummy.glb",kind:"walker"},
 {file:"mummy_prop.glb",kind:"walker"},
 {file:"bone_crawler_creature.glb",kind:"crawler"},
 {file:"skeletal_spider.glb",kind:"crawler"},
 {file:"demon_creature.glb",kind:"stalker"},
 {file:"horror_creature.glb",kind:"stalker"}
]
await Promise.all(modelPaths.map(async entry=>{try{const asset=await loader.loadAsync("./models/zombies/"+entry.file);asset.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.roughness=Math.max(.68,o.material.roughness??.8);o.material.envMapIntensity=.45}}});models.push({scene:asset.scene,animations:asset.animations||[],kind:entry.kind})}catch(e){console.warn("Creature model unavailable:",entry.kind,e)}}));
const postApocalypseAssets=await addPostApocalypseAssets(scene,obstacles,clearSpot,FILE_ASSET_MANAGER);
console.info("Post-apocalypse assets:",postApocalypseAssets.loaded+"/"+postApocalypseAssets.total+" model types loaded; "+postApocalypseAssets.placed+" objects placed");
const mrWorldObjects=scene.children.filter(o=>!o.isLight);
const mrLoot=loot.slice(0,6);
const lootHome=loot.map(l=>l.g.position.clone());
let mrPlaced=false;
$("load").textContent="World ready · "+models.length+" creature models · "+postApocalypseAssets.placed+" world assets"+(houseAsset?" · detailed house loaded":"")+(FILE_MODE?" · offline assets bundled":"");
let running=false,mrMode=false,health=100,kills=0,round=1,remaining=9,spawn=1,ammo=12,reserve=60,supplies=0,openExit=false,yaw=0,pitch=0,locked=false,fireWait=0,peer=null,conn=null,room="",host=false,net=0;
let stamina=100,flashlightOn=false,mapTick=0;
const flashlightTarget=new THREE.Object3D();flashlightTarget.position.set(0,0,-1);camera.add(flashlightTarget);
const flashlight=new THREE.SpotLight(0xdce8d5,0,30,Math.PI/7,.55,1.4);flashlight.position.set(0,0,.15);flashlight.target=flashlightTarget;camera.add(flashlight);
const fwd=new THREE.Vector3(),right=new THREE.Vector3();
function hud(){$("round").textContent=round;$("kills").textContent=kills;$("health").textContent=Math.ceil(health);$("left").textContent=zombies.filter(z=>z.alive).length+remaining;$("supplies").textContent=supplies+" / 5";$("ammo").textContent=ammo+" / "+reserve;$("stamina").textContent=Math.round(stamina)+"%";$("flashlight").textContent=flashlightOn?"ON":"OFF";$("objectiveText").textContent=openExit?"Extraction open — reach the green beacon":"Find 5 supply crates ("+supplies+"/5)";$("roomStatus").textContent=room?"CO-OP "+room:"SOLO SESSION"}
function overlay(t,d){running=false;$("overlay").style.display="flex";$("overlay").querySelector("h1").innerHTML=t.replace(" ","<br>");$("overlay").querySelector("p").textContent=d;$("start").textContent="PLAY AGAIN";document.exitPointerLock?.()}
function start(mode="desktop"){startHorrorAudio().catch(()=>{});mrMode=mode==="mr";mrPlaced=false;for(const o of mrWorldObjects)o.visible=!mrMode;scene.background=mrMode?null:originalBackground;scene.fog=mrMode?null:originalFog;health=100;kills=0;round=1;remaining=9;spawn=1;ammo=12;reserve=60;supplies=0;stamina=100;flashlightOn=false;flashlight.intensity=0;openExit=false;for(const d of doors){d.open=false;d.hinge.rotation.y=0;if(!obstacles.includes(d.block))obstacles.push(d.block)}for(const z of zombies)scene.remove(z.g);zombies.length=0;zombie();remaining=8;spawn=1;for(const l of loot){l.used=false;scene.add(l.g)}camera.position.set(0,mrMode?1.6:1.7,mrMode?0:12);yaw=0;pitch=0;for(let i=0;i<loot.length;i++){loot[i].g.position.copy(lootHome[i]);loot[i].used=false;loot[i].g.visible=true;scene.add(loot[i].g)}setMRLootMarkers(mrLoot,mrMode);$("mrBanner").style.display=mrMode?"block":"none";running=true;$("overlay").style.display="none";hud();renderer.domElement.requestPointerLock?.()}
function zombie(){const first=zombies.length===0;const a=first?-Math.PI/2+(Math.random()-.5)*.55:Math.random()*Math.PI*2,d=mrMode?3.5+Math.random()*1.5:first?11.5:18+Math.random()*12,x=THREE.MathUtils.clamp(camera.position.x+Math.cos(a)*d,-105,105),z=THREE.MathUtils.clamp(camera.position.z+Math.sin(a)*d,-205,18),g=new THREE.Group();let rig=null,mixer=null,asset=null,walkAction=null,idleAction=null;if(models.length){const roll=Math.random(),preferred=roll<.12?"stalker":roll<.30?"crawler":"walker",pool=models.filter(v=>v.kind===preferred);asset=pool.length?pool[Math.floor(Math.random()*pool.length)]:models[Math.floor(Math.random()*models.length)];const m=cloneSkeleton(asset.scene),b=new THREE.Box3().setFromObject(m),s=new THREE.Vector3();b.getSize(s);m.scale.setScalar((asset.kind==="crawler"?.82:asset.kind==="stalker"?1.35:1.2)/Math.max(s.y,.01));const b2=new THREE.Box3().setFromObject(m);m.position.y=-b2.min.y;g.add(m);rig=createZombieRig(m);if(asset.animations.length){mixer=new THREE.AnimationMixer(m);const walkClip=asset.animations.find(c=>/walk|shamble|run|move/i.test(c.name))||asset.animations[0],idleClip=asset.animations.find(c=>/idle/i.test(c.name));walkAction=mixer.clipAction(walkClip);walkAction.play();if(idleClip)idleAction=mixer.clipAction(idleClip)}}else{const b=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.9,4,8),mat(0x65735a));b.position.y=1;g.add(b)}g.position.set(x,0,z);scene.add(g);zombies.push({g,rig,mixer,walkAction,idleAction,currentAction:walkAction,kind:asset?.kind||"walker",modelBacked:!!asset,hp:round>3?2:1,speed:(asset&&asset.kind==="stalker"?1.12:asset&&asset.kind==="crawler"?0.92:0.8)+Math.random()*.35+round*.04,alive:true,attack:0,phase:Math.random()*6})}
window.__DEADZONE_DEBUG=()=>({loadedModels:models.length,spawnedZombies:zombies.length,modelBackedZombies:zombies.filter(z=>z.modelBacked).length,worldProps:postApocalypseAssets.placed});
function fire(){if(!running||fireWait>0||ammo<=0)return;ammo--;fireWait=.25;const dir=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);let hit=null,best=40;for(const z of zombies){if(!z.alive)continue;const c=z.g.position.clone();c.y+=1;const v=c.clone().sub(camera.position),d=v.dot(dir);if(d>0&&d<best&&camera.position.clone().addScaledVector(dir,d).distanceTo(c)<1.1){hit=z;best=d}}if(hit&&--hit.hp<=0){hit.alive=false;scene.remove(hit.g);kills++;if(Math.random()<.4){const p=hit.g.position;crate(p.x,p.z)}}hud()}
function use(){
 let nearestDoor=null,doorDist=3.1;
 for(const d of doors){const n=new THREE.Vector3(d.x,1,d.z).distanceTo(camera.position);if(n<doorDist){nearestDoor=d;doorDist=n}}
 if(nearestDoor){
  nearestDoor.open=!nearestDoor.open;
  if(nearestDoor.open){const idx=obstacles.indexOf(nearestDoor.block);if(idx>=0)obstacles.splice(idx,1);nearestDoor.hinge.rotation.y=Math.PI/2}
  else{obstacles.push(nearestDoor.block);nearestDoor.hinge.rotation.y=0}
  hud();return;
 }
 let found=null,dist=mrMode?3.35:2.8;for(const l of loot)if(!l.used){const d=mrMode?Math.hypot(l.g.position.x-camera.position.x,l.g.position.z-camera.position.z):l.g.position.distanceTo(camera.position);if(d<dist){found=l;dist=d}}
 if(found){
  found.used=true;scene.remove(found.g);
  if(found.type==="supply"){supplies++;if(supplies>=5)openExit=true}
  else if(found.type==="ammo"){reserve=Math.min(180,reserve+18)}
  else if(found.type==="med"){health=Math.min(100,health+25)}
 }
 else if(openExit&&camera.position.distanceTo(new THREE.Vector3(0,0,-198))<5){overlay("EXTRACTION COMPLETE","You escaped with "+supplies+" supplies and "+kills+" eliminations.")}
 hud()
}
function move(dx,dz){let x=camera.position.x+dx,z=camera.position.z+dz;if(Math.abs(x)<118&&!blocked(x,camera.position.z))camera.position.x=x;if(z<20&&z>-218&&!blocked(camera.position.x,z))camera.position.z=z}
function remote(data){let r=remotes.get(data.id);if(!r){const m=new THREE.Mesh(new THREE.CapsuleGeometry(.35,.85,4,8),mat(0x526d8a));m.position.y=1;scene.add(m);r={m};remotes.set(data.id,r)}r.m.position.set(data.x,0,data.z);r.m.rotation.y=data.yaw}
async function multiplayer(mode){try{const Peer=window.Peer;if(!Peer)throw new Error("Online co-op library did not load. Check your internet connection.");host=mode==="HOST";room=host?Math.random().toString(36).slice(2,7).toUpperCase():$("roomCode").value.trim().toUpperCase();if(!room){$("load").textContent="Enter your friend's room code.";return}peer=new Peer(host?"deadzone-"+room.toLowerCase():undefined);peer.on("open",()=>{if(host){$("roomCode").value=room;$("load").textContent="Room code: "+room+" — share it with your friend."}else{conn=peer.connect("deadzone-"+room.toLowerCase(),{reliable:true});wire(conn)}});peer.on("connection",c=>{if(host){conn=c;wire(c)}});peer.on("error",e=>$("load").textContent="Connection error: "+e.message)}catch(e){$("load").textContent="Could not connect. Check internet and try again."}}
function wire(c){c.on("open",()=>{ $("load").textContent="Connected. Starting co-op.";start()});c.on("data",d=>{if(d.type==="p")remote(d)});c.on("close",()=>$("roomStatus").textContent="PARTNER LEFT")}
document.addEventListener("keydown",e=>{keys[e.code]=true;if(e.code==="KeyE"&&!e.repeat)use();if(e.code==="KeyF"&&!e.repeat){flashlightOn=!flashlightOn;flashlight.intensity=flashlightOn?22:0;hud()}if(e.code==="KeyR"&&!e.repeat&&ammo<12&&reserve){const n=Math.min(12-ammo,reserve);ammo+=n;reserve-=n;hud()}});document.addEventListener("keyup",e=>keys[e.code]=false);document.addEventListener("pointerlockchange",()=>locked=document.pointerLockElement===renderer.domElement);document.addEventListener("mousemove",e=>{if(locked){yaw-=e.movementX*.0022;pitch=THREE.MathUtils.clamp(pitch-e.movementY*.0022,-1.25,1.25)}});renderer.domElement.addEventListener("click",()=>{if(running&&!locked)renderer.domElement.requestPointerLock?.();else fire()});document.addEventListener("mousedown",e=>{if(e.button===0&&running&&locked)fire()});
$("start").onclick=()=>{room="";start("desktop")};
$("musicToggle").onclick=async()=>{if(horrorAudioActive()){await stopHorrorAudio();$("musicToggle").textContent="CREEPY AUDIO: OFF"}else{await startHorrorAudio();$("musicToggle").textContent="CREEPY AUDIO: ON"}};$("host").onclick=()=>multiplayer("HOST");$("join").onclick=()=>multiplayer("JOIN");if(navigator.xr){navigator.xr.isSessionSupported("immersive-vr").then(ok=>{if(ok)$("vrStart").style.display="block"}).catch(()=>{});navigator.xr.isSessionSupported("immersive-ar").then(ok=>{if(ok)$("mrStart").style.display="block"}).catch(()=>{});} $("vrStart").onclick=async()=>{try{if(!await navigator.xr?.isSessionSupported("immersive-vr"))throw Error("VR is not available in this browser.");const session=await navigator.xr.requestSession("immersive-vr",{optionalFeatures:["local-floor"]});start("vr");renderer.xr.setReferenceSpaceType("local-floor");await renderer.xr.setSession(session);session.addEventListener("end",()=>{mrMode=false;mrPlaced=false;setMRLootMarkers(mrLoot,false);for(const o of mrWorldObjects)o.visible=true;$("mrBanner").style.display="none";scene.background=originalBackground;scene.fog=originalFog;running=false;$("overlay").style.display="flex";});}catch(e){$("load").textContent=e.message}};$("mrStart").onclick=async()=>{try{if(!await navigator.xr?.isSessionSupported("immersive-ar"))throw Error("MR passthrough is not exposed by this browser. Try the Meta Quest Browser.");const session=await navigator.xr.requestSession("immersive-ar",{requiredFeatures:["local-floor"],optionalFeatures:["hit-test","dom-overlay"],domOverlay:{root:document.body}});start("mr");renderer.xr.setReferenceSpaceType("local-floor");await renderer.xr.setSession(session);$("load").textContent="MR ROOM MODE active · your room should remain visible.";session.addEventListener("end",()=>{mrMode=false;mrPlaced=false;setMRLootMarkers(mrLoot,false);for(const o of mrWorldObjects)o.visible=true;$("mrBanner").style.display="none";scene.background=originalBackground;scene.fog=originalFog;running=false;$("overlay").style.display="flex";});}catch(e){$("load").textContent=e.message}};
for(let i=0;i<2;i++){const c=renderer.xr.getController(i);c.addEventListener("select",()=>{const nearCache=mrMode&&loot.some(l=>!l.used&&Math.hypot(l.g.position.x-camera.position.x,l.g.position.z-camera.position.z)<3.35);if(nearCache)use();else fire()});scene.add(c)}
function animate(){
 const dt=Math.min(clock.getDelta(),.05);
 fireWait=Math.max(0,fireWait-dt);
 updateAtmosphere(atmosphere,dt,camera);updateWeather(weather,dt,camera,clock.elapsedTime);updateWorldLighting(streetEnvironment,clock.elapsedTime,camera,sun,scene);
 if(running){if(mrMode&&!mrPlaced){positionMRLoot(camera,mrLoot);mrPlaced=true}const crouching=keys.KeyC,sprinting=keys.ShiftLeft&&!crouching&&stamina>0;if(sprinting)stamina=Math.max(0,stamina-24*dt);else stamina=Math.min(100,stamina+16*dt);const v=(crouching?2.6:sprinting?7:4.5)*dt;fwd.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw));let dx=0,dz=0;if(keys.KeyW||keys.ArrowUp){dx+=fwd.x*v;dz+=fwd.z*v}if(keys.KeyS||keys.ArrowDown){dx-=fwd.x*v;dz-=fwd.z*v}if(keys.KeyA||keys.ArrowLeft){dx-=right.x*v;dz-=right.z*v}if(keys.KeyD||keys.ArrowRight){dx+=right.x*v;dz+=right.z*v}move(dx,dz);if(!renderer.xr.isPresenting){camera.rotation.order="YXZ";camera.rotation.set(pitch,yaw,0);}
 const isMoving=Math.abs(dx)+Math.abs(dz)>.001;
 const bob=isMoving?Math.sin(clock.elapsedTime*(sprinting?13:9))*.035:0;
 if(!renderer.xr.isPresenting)camera.position.y=(crouching?1.05:1.7)+bob;
 const targetFov=sprinting?81:76;
 camera.fov+= (targetFov-camera.fov)*Math.min(1,dt*5);
 camera.updateProjectionMatrix();
 spawn-=dt;if(remaining>0&&spawn<=0){zombie();remaining--;spawn=Math.max(.65,2-round*.05)}for(const z of zombies)if(z.alive){const p=z.g.position,t=new THREE.Vector3(camera.position.x,0,camera.position.z).sub(p),d=t.length();if(z.mixer){const desired=d>1.35?z.walkAction:(z.idleAction||z.walkAction);if(desired&&desired!==z.currentAction){desired.reset().fadeIn(.22).play();if(z.currentAction)z.currentAction.fadeOut(.22);z.currentAction=desired}z.mixer.update(dt)}if(d>1.35){t.normalize();const nx=p.x+t.x*z.speed*dt,nz=p.z+t.z*z.speed*dt;if(!blocked(nx,nz,.35)){p.x=nx;p.z=nz}}else{z.attack-=dt;if(z.attack<=0){health=Math.max(0,health-7);z.attack=.75;if(!health)overlay("YOU WERE OVERRUN","Wave "+round+" · "+kills+" eliminations · "+supplies+" supplies.")}}animateZombie(z,dt,clock.elapsedTime,camera.position)}for(const item of loot)animateLoot(item,clock.elapsedTime);if(remaining===0&&zombies.every(z=>!z.alive)&&zombies.length){round++;remaining=round*4+5;spawn=2}const nearbyLoot=loot.find(l=>!l.used&&(mrMode?Math.hypot(l.g.position.x-camera.position.x,l.g.position.z-camera.position.z)<3.35:l.g.position.distanceTo(camera.position)<2.8)),near=!!nearbyLoot,nearDoor=doors.some(d=>new THREE.Vector3(d.x,1,d.z).distanceTo(camera.position)<3.1),exit=openExit&&camera.position.distanceTo(new THREE.Vector3(0,0,-198))<5;$("prompt").style.display=near||nearDoor||exit?"block":"none";$("prompt").textContent=nearDoor?"[E] "+(doors.find(d=>new THREE.Vector3(d.x,1,d.z).distanceTo(camera.position)<3.1)?.open?"CLOSE DOOR":"OPEN DOOR"):near?"[E] SEARCH "+(nearbyLoot.type==="med"?"MEDICAL KIT":nearbyLoot.type==="ammo"?"AMMO CACHE":"SUPPLY CRATE"):exit?"[E] EXTRACT":"";mapTick+=dt;if(mapTick>.1){drawMinimap($("minimap"),camera.position,yaw,loot,openExit,clock.elapsedTime);mapTick=0}net+=dt;if(net>.12&&conn?.open){conn.send({type:"p",id:host?"host":"guest",x:camera.position.x,z:camera.position.z,yaw});net=0}hud()}renderer.render(scene,camera)}renderer.setAnimationLoop(animate);
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))});hud();

}
bootDeadzone().catch(error=>{console.error("Deadzone failed to start:",error);const load=document.getElementById("load");if(load)load.textContent="Could not start the game: "+error.message;});
