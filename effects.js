import * as THREE from "three";

export function createAtmosphere(scene) {
  const count = 180;
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 95;
    positions[i * 3 + 1] = 1 + Math.random() * 16;
    positions[i * 3 + 2] = -Math.random() * 215;
    speeds[i] = 0.12 + Math.random() * 0.28;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0xc5d0b9,
    size: 0.075,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    sizeAttenuation: true
  });
  const motes = new THREE.Points(geometry, material);
  scene.add(motes);

  const puddles = [];
  const puddleMaterial = new THREE.MeshStandardMaterial({
    color: 0x303b38,
    roughness: 0.2,
    metalness: 0.18,
    transparent: true,
    opacity: 0.62
  });
  for (let i = 0; i < 24; i++) {
    const puddle = new THREE.Mesh(
      new THREE.CircleGeometry(1, 20),
      puddleMaterial
    );
    puddle.rotation.x = -Math.PI / 2;
    puddle.rotation.z = Math.random() * Math.PI;
    puddle.scale.set(0.5 + Math.random() * 1.8, 0.25 + Math.random() * 0.8, 1);
    puddle.position.set((Math.random() - 0.5) * 18, -0.025, -8 - Math.random() * 185);
    scene.add(puddle);
    puddles.push(puddle);
  }

  return { motes, speeds, puddles };
}

export function updateAtmosphere(atmosphere, dt, camera) {
  const positions = atmosphere.motes.geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    let y = positions.getY(i) + atmosphere.speeds[i] * dt;
    let x = positions.getX(i) + Math.sin((i * 13) + performance.now() * 0.00018) * dt * 0.08;
    if (y > 17) {
      y = 1;
      positions.setZ(i, camera.position.z - 15 - Math.random() * 90);
      positions.setX(i, camera.position.x + (Math.random() - 0.5) * 80);
    }
    positions.setX(i, x);
    positions.setY(i, y);
  }
  positions.needsUpdate = true;
  atmosphere.motes.position.x = camera.position.x * 0.12;
}
