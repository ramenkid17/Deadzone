export function animateZombie(zombie, dt, time, playerPosition) {
  const p = zombie.g.position;
  const dx = playerPosition.x - p.x;
  const dz = playerPosition.z - p.z;
  const distance = Math.hypot(dx, dz);
  if (distance > 0.001) {
    const target = Math.atan2(dx, dz);
    let difference = target - zombie.g.rotation.y;
    difference = Math.atan2(Math.sin(difference), Math.cos(difference));
    zombie.g.rotation.y += difference * Math.min(1, dt * 3.2);
  }
  zombie.phase += dt * (distance > 1.5 ? 7 : 3);
  const stride = Math.sin(zombie.phase);
  zombie.g.position.y = Math.abs(stride) * 0.055;
  zombie.g.rotation.z = Math.sin(zombie.phase * 0.5) * 0.025;
}

export function animateLoot(item, time) {
  if (!item.used) {
    item.g.rotation.y = Math.sin(time * 0.65 + item.g.position.x) * 0.12;
    item.g.position.y = 0.04 + Math.sin(time * 1.7 + item.g.position.z) * 0.055;
  }
}
