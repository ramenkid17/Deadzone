import * as THREE from "three";

const offsets = [-1.25, -0.75, -0.25, 0.25, 0.75, 1.25];
const depths = [2.8, 2.35, 2.05, 2.05, 2.35, 2.8];

export function setMRLootMarkers(loot, visible) {
  for (const item of loot) {
    let marker = item.g.userData.mrFloorMarker;
    if (!marker) {
      const color = item.type === "med" ? 0x9bd28d : item.type === "ammo" ? 0x9bc8d8 : 0xd8bd83;
      marker = new THREE.Mesh(
        new THREE.TorusGeometry(0.48, 0.025, 8, 40),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false })
      );
      marker.rotation.x = -Math.PI / 2;
      marker.position.y = 0.035;
      marker.renderOrder = 2;
      item.g.add(marker);
      item.g.userData.mrFloorMarker = marker;
    }
    marker.visible = visible;
  }
}

export function positionMRLoot(camera, loot) {
  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  forward.y = 0;
  if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
  forward.normalize();
  const right = new THREE.Vector3(-forward.z, 0, forward.x);
  const origin = camera.getWorldPosition(new THREE.Vector3());

  loot.forEach((item, index) => {
    const offset = offsets[index % offsets.length];
    const depth = depths[index % depths.length];
    item.g.position.set(
      origin.x + forward.x * depth + right.x * offset,
      0,
      origin.z + forward.z * depth + right.z * offset
    );
    item.g.rotation.y = Math.atan2(forward.x, forward.z);
  });
}
