import * as THREE from "three";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";

// Loads the supplied OBJ geometry. The matching MTL files currently point to
// texture files that are not in the repository, so we use readable fallback
// materials until the texture folder is uploaded.
const catalog = [
  { file: "dead_tree_01", folder: "environments", color: 0x51463a, size: 5.8, count: 5, solid: true },
  { file: "brick_wall_boarded_01", folder: "environments", color: 0x665b4e, size: 4.8, count: 3, solid: true },
  { file: "concrete_wall_01", folder: "environments", color: 0x77766e, size: 4.6, count: 2, solid: true },
  { file: "concrete_wall_ruined_01", folder: "environments", color: 0x68665e, size: 4.8, count: 3, solid: true },
  { file: "floor_concrete_cracked_01", folder: "environments", color: 0x77776e, size: 4.5, count: 3, solid: false, flat: true },
  { file: "road_tile_01", folder: "environments", color: 0x4d514f, size: 5.5, count: 4, solid: false, flat: true },
  { file: "car_wreck_01", folder: "props", color: 0x414845, size: 5.0, count: 3, solid: true },
  { file: "rubble_concrete_01", folder: "props", color: 0x77746b, size: 2.8, count: 7, solid: true },
  { file: "scrap_barricade_01", folder: "props", color: 0x665b49, size: 3.8, count: 4, solid: true },
  { file: "street_lamp_broken_01", folder: "props", color: 0x343a38, size: 5.2, count: 4, solid: true },
  { file: "toxic_barrel_01", folder: "props", color: 0x59684c, size: 1.25, count: 6, solid: true },
  { file: "machete_01", folder: "props", color: 0x85877d, size: 0.9, count: 2, solid: false },
  { file: "pipe_rifle_01", folder: "props", color: 0x51483e, size: 1.1, count: 2, solid: false }
];

function chooseSpot(findSpot, obstacles, radius) {
  for (let attempt = 0; attempt < 12; attempt++) {
    const p = findSpot();
    const blocked = obstacles.some(o =>
      p.x + radius > o.minX && p.x - radius < o.maxX &&
      p.z + radius > o.minZ && p.z - radius < o.maxZ
    );
    if (!blocked) return p;
  }
  return findSpot();
}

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
  root.name = "PostApocalypse_" + entry.file;
  return root;
}

export async function addPostApocalypseAssets(scene, obstacles, findSpot, manager) {
  const loader = new OBJLoader(manager);
  const loaded = new Map();
  const results = await Promise.all(catalog.map(async entry => {
    try {
      const object = await loader.loadAsync("./models/" + entry.folder + "/" + entry.file + ".obj");
      prepareModel(object, entry);
      loaded.set(entry.file, { object, entry });
      return { file: entry.file, ok: true };
    } catch (error) {
      console.warn("Post-apocalypse model unavailable:", entry.file, error);
      return { file: entry.file, ok: false };
    }
  }));

  let placed = 0;
  for (const entry of catalog) {
    const source = loaded.get(entry.file);
    if (!source) continue;
    for (let i = 0; i < entry.count; i++) {
      const radius = entry.size * (entry.file.includes("car") ? 0.34 : 0.2);
      const spot = chooseSpot(findSpot, obstacles, Math.max(1.1, radius));
      const model = source.object.clone(true);
      const bounds = new THREE.Box3().setFromObject(model);
      const dimensions = bounds.getSize(new THREE.Vector3());
      const longest = Math.max(dimensions.x, dimensions.y, dimensions.z, 0.001);
      const scale = entry.size / longest;
      model.scale.setScalar(scale);
      model.rotation.y = Math.random() * Math.PI * 2;
      model.updateMatrixWorld(true);
      const scaledBounds = new THREE.Box3().setFromObject(model);
      const center = scaledBounds.getCenter(new THREE.Vector3());
      const min = scaledBounds.min;
      model.position.set(spot.x - center.x, entry.flat ? 0.015 - min.y : -min.y, spot.z - center.z);
      model.updateMatrixWorld(true);
      scene.add(model);
      const world = new THREE.Box3().setFromObject(model);
      if (entry.solid) {
        const pad = entry.file.includes("lamp") || entry.file.includes("tree") ? 0.25 : 0.12;
        obstacles.push({
          minX: world.min.x - pad, maxX: world.max.x + pad,
          minZ: world.min.z - pad, maxZ: world.max.z + pad
        });
      }
      placed++;
    }
  }
  return { loaded: results.filter(r => r.ok).length, total: catalog.length, placed };
}
