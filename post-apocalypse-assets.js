import * as THREE from "three";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";

// Every uploaded OBJ is placed deliberately near the road so it is visible
// during normal play, instead of being scattered randomly across the far map.
const catalog = [
  { file:"dead_tree_01", folder:"environments", color:0x51463a, size:5.8, positions:[[-18,-28],[18,-62],[-19,-104],[19,-145],[-17,-174]], solid:true },
  { file:"brick_wall_boarded_01", folder:"environments", color:0x665b4e, size:4.8, positions:[[-10,-42],[10,-88],[-10,-137]], solid:true },
  { file:"concrete_wall_01", folder:"environments", color:0x77766e, size:4.6, positions:[[10,-30],[-10,-112]], solid:true },
  { file:"concrete_wall_ruined_01", folder:"environments", color:0x68665e, size:4.8, positions:[[-10,-68],[10,-122],[-10,-164]], solid:true },
  { file:"floor_concrete_cracked_01", folder:"environments", color:0x77776e, size:4.5, positions:[[-2,-34],[2,-76],[-2,-118]], solid:false, flat:true },
  { file:"road_tile_01", folder:"environments", color:0x4d514f, size:5.5, positions:[[0,-52],[0,-96],[0,-150],[0,-184]], solid:false, flat:true },
  { file:"car_wreck_01", folder:"props", color:0x414845, size:5.0, positions:[[-8.5,-24],[8.5,-63],[-8.5,-116]], solid:true },
  { file:"rubble_concrete_01", folder:"props", color:0x77746b, size:2.8, positions:[[-7,-20],[7,-39],[-8,-54],[8,-82],[-8,-105],[8,-130],[0,-157]], solid:true },
  { file:"scrap_barricade_01", folder:"props", color:0x665b49, size:3.8, positions:[[-6,-91],[6,-143],[-9,-170],[9,-48]], solid:true },
  { file:"street_lamp_broken_01", folder:"props", color:0x343a38, size:5.2, positions:[[-8,-18],[8,-48],[-8,-92],[8,-132]], solid:true },
  { file:"toxic_barrel_01", folder:"props", color:0x59684c, size:1.25, positions:[[-7,-28],[7,-32],[-7,-66],[7,-98],[-7,-128],[7,-158]], solid:true },
  { file:"machete_01", folder:"props", color:0x85877d, size:0.9, positions:[[-2,-24],[2,-60]], solid:false },
  { file:"pipe_rifle_01", folder:"props", color:0x51483e, size:1.1, positions:[[2,-28],[-2,-64]], solid:false },
  { file:"scavenger_01", folder:"characters", color:0x514b40, size:1.9, positions:[[2.8,-22]], solid:false, character:true }
];

function prepareModel(root, entry) {
  root.traverse(node => {
    if (!node.isMesh) return;
    node.material = new THREE.MeshStandardMaterial({
      color: entry.color,
      roughness: entry.folder === "props" ? 0.82 : 0.96,
      metalness: entry.file.includes("lamp") || entry.file.includes("car") ? 0.28 : 0.04
    });
    node.castShadow = true;
    node.receiveShadow = true;
    if (node.geometry && !node.geometry.boundingBox) node.geometry.computeBoundingBox();
  });
  root.name = "DeadzoneAsset_" + entry.file;
  return root;
}

function isBlocked(x,z,radius,obstacles) {
  return obstacles.some(o => x+radius>o.minX && x-radius<o.maxX &&
    z+radius>o.minZ && z-radius<o.maxZ);
}

export async function addPostApocalypseAssets(scene, obstacles, findSpot, manager) {
  const loader = new OBJLoader(manager);
  const loaded = new Map();
  const results = await Promise.all(catalog.map(async entry => {
    try {
      const object = await loader.loadAsync("./models/" + entry.folder + "/" + entry.file + ".obj");
      prepareModel(object, entry);
      loaded.set(entry.file, {object,entry});
      return {file:entry.file,ok:true};
    } catch(error) {
      console.warn("Uploaded model could not load:",entry.file,error);
      return {file:entry.file,ok:false};
    }
  }));

  let placed=0;
  for (const entry of catalog) {
    const source=loaded.get(entry.file);
    if(!source) continue;
    const positions=entry.positions||[];
    for(let i=0;i<positions.length;i++) {
      let [x,z]=positions[i];
      // Keep authored placements near the street but nudge them clear of houses.
      if(isBlocked(x,z,entry.size*0.12,obstacles)) {
        const alternatives=[[x+2.4,z],[x-2.4,z],[x,z-3],[x,z+3]];
        const free=alternatives.find(p=>!isBlocked(p[0],p[1],entry.size*0.12,obstacles));
        if(free)[x,z]=free;
        else {const p=findSpot();x=p.x;z=p.z;}
      }
      const model=source.object.clone(true);
      const bounds=new THREE.Box3().setFromObject(model);
      const dimensions=bounds.getSize(new THREE.Vector3());
      const longest=Math.max(dimensions.x,dimensions.y,dimensions.z,0.001);
      model.scale.setScalar(entry.size/longest);
      model.rotation.y=entry.character?Math.PI*.72:(Math.random()-.5)*0.5;
      model.updateMatrixWorld(true);
      const scaled=new THREE.Box3().setFromObject(model);
      const center=scaled.getCenter(new THREE.Vector3());
      model.position.set(x-center.x,entry.flat?0.018-scaled.min.y:-scaled.min.y,z-center.z);
      model.updateMatrixWorld(true);
      model.traverse(node=>{if(node.isMesh){node.castShadow=true;node.receiveShadow=true}});
      scene.add(model);
      const world=new THREE.Box3().setFromObject(model);
      if(entry.solid) {
        const pad=entry.file.includes("lamp")||entry.file.includes("tree")?0.25:0.12;
        obstacles.push({minX:world.min.x-pad,maxX:world.max.x+pad,minZ:world.min.z-pad,maxZ:world.max.z+pad});
      }
      placed++;
    }
  }
  return {loaded:results.filter(r=>r.ok).length,total:catalog.length,placed};
}
