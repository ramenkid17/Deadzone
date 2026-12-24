import * as THREE from "three";

// Low-cost architectural dressing for the procedural fallback buildings.
// Geometry is deliberately shared where possible so the neighborhood stays
// usable on Chromebook and standalone VR hardware.
export function addHouseDetails(scene, x, z, w, h, d, front, doorX, color, index) {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: index % 3 ? 0x51483d : 0x403b34, roughness: 0.96 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x292d2a, roughness: 0.82 });
  const paleTrim = new THREE.MeshStandardMaterial({ color: 0x817c6d, roughness: 0.9 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x182523, roughness: 0.22, metalness: 0.12, emissive: 0x15201d, emissiveIntensity: 0.16 });
  const rusty = new THREE.MeshStandardMaterial({ color: 0x443c32, roughness: 1 });
  const add = (geometry, material, px, py, pz, rx=0, ry=0, rz=0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(px, py, pz);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // Corner boards and layered horizontal siding make the walls read as a house.
  for (const side of [-1, 1]) {
    add(new THREE.BoxGeometry(0.18, h + 0.12, 0.16), paleTrim, side * (w / 2 - 0.08), h / 2, front + 0.12);
    add(new THREE.BoxGeometry(0.16, h + 0.12, 0.16), paleTrim, side * (w / 2 - 0.08), h / 2, z - d / 2 - 0.12);
  }
  for (let y = 0.42; y < h - 0.12; y += 0.34) {
    add(new THREE.BoxGeometry(w - 0.42, 0.035, 0.045), rusty, x, y, front + 0.17);
    add(new THREE.BoxGeometry(0.045, 0.035, d - 0.42), rusty, x - w / 2 - 0.17, y, z);
    add(new THREE.BoxGeometry(0.045, 0.035, d - 0.42), rusty, x + w / 2 + 0.17, y, z);
  }

  // Window surrounds, crossbars and occasional storm boards.
  for (const side of [-1, 1]) {
    const wx = x + side * w * 0.31;
    const wy = Math.min(2.12, h * 0.61);
    const ww = 1.28, wh = 1.08, zf = front + 0.19;
    add(new THREE.BoxGeometry(ww + 0.22, 0.12, 0.12), paleTrim, wx, wy + wh / 2 + 0.06, zf);
    add(new THREE.BoxGeometry(ww + 0.22, 0.12, 0.12), paleTrim, wx, wy - wh / 2 - 0.06, zf);
    for (const edge of [-1, 1]) add(new THREE.BoxGeometry(0.12, wh + 0.22, 0.12), paleTrim, wx + edge * (ww / 2 + 0.05), wy, zf);
    add(new THREE.BoxGeometry(0.045, wh, 0.06), trim, wx, wy, zf + 0.035);
    add(new THREE.BoxGeometry(ww, 0.045, 0.06), trim, wx, wy, zf + 0.035);
    if ((index + (side > 0 ? 1 : 0)) % 4 === 0) {
      for (let n = -1; n <= 1; n++) {
        if (Math.random() > 0.25) add(new THREE.BoxGeometry(ww * 0.92, 0.105, 0.075), wood, wx + n * 0.08, wy + n * 0.27, zf + 0.1, 0, 0, (Math.random() - 0.5) * 0.09);
      }
    } else {
      add(new THREE.BoxGeometry(ww, wh, 0.035), glass, wx, wy, zf - 0.045);
    }
  }

  // Door frame, small concrete step, and a broken-looking porch light.
  add(new THREE.BoxGeometry(1.38, 0.12, 0.16), paleTrim, doorX, 2.08, front + 0.19);
  add(new THREE.BoxGeometry(0.12, 2.12, 0.16), paleTrim, doorX - 0.65, 1.02, front + 0.19);
  add(new THREE.BoxGeometry(0.12, 2.12, 0.16), paleTrim, doorX + 0.65, 1.02, front + 0.19);
  add(new THREE.BoxGeometry(1.6, 0.16, 0.72), rusty, doorX, 0.08, front + 0.48);
  add(new THREE.BoxGeometry(0.2, 0.28, 0.16), trim, doorX + 0.95, 2.42, front + 0.18);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: 0xb7c49b }));
  bulb.position.set(doorX + 0.95, 2.22, front + 0.2);
  group.add(bulb);

  // Fascia, gutter and downspout add a readable roof edge to every roof style.
  add(new THREE.BoxGeometry(w + 0.5, 0.18, 0.18), trim, x, h + 0.22, front + 0.12);
  add(new THREE.CylinderGeometry(0.055, 0.055, w + 0.5, 7), rusty, x, h + 0.34, front + 0.34, 0, 0, Math.PI / 2);
  for (const side of [-1, 1]) add(new THREE.CylinderGeometry(0.045, 0.045, 2.5, 7), rusty, x + side * (w / 2 - 0.12), 1.28, front + 0.32);

  // Short, broken fence sections and a leaning board vary silhouettes.
  if (index % 3 === 1) {
    const fx = x + (index % 2 ? 1 : -1) * (w * 0.68);
    for (let n = 0; n < 4; n++) add(new THREE.BoxGeometry(0.13, 0.9 + Math.random() * 0.35, 0.13), wood, fx + n * 0.42, 0.48, front + 2.8);
    add(new THREE.BoxGeometry(2.1, 0.12, 0.12), rusty, fx + 0.62, 0.83, front + 2.8, 0, 0, -0.06);
  }
  scene.add(group);
  group.position.set(0, 0, 0);
}
