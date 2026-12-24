import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const $ = id => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x89918b);
scene.fog = new THREE.FogExp2(0x89918b, 0.018);
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 500);
camera.position.set(0, 1.7, 8);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.xr.enabled = true;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xb9c8c1, 0x25251e, 1.15));
const moon = new THREE.DirectionalLight(0xd8e3df, 2);
moon.position.set(-30, 50, 20);
scene.add(moon);
const warm = new THREE.PointLight(0xffc48a, 24, 30);
warm.position.set(0, 4, -13);
scene.add(warm);

const material = color => new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), material(0x353b34));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.04;
scene.add(ground);
const road = new THREE.Mesh(new THREE.PlaneGeometry(9, 180), material(0x252a29));
road.rotation.x = -Math.PI / 2;
road.position.set(0, 0, -38);
scene.add(road);

function box(x, y, z, sx, sy, sz, color) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material(color));
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}
for (const side of [-1, 1]) {
  for (let i = 0; i < 13; i++) {
    const z = -i * 12 - 8, x = side * (9 + Math.random() * 5), h = 5 + Math.random() * 10;
    box(x, h / 2, z, 5 + Math.random() * 5, h, 5 + Math.random() * 5, 0x303a35);
  }
  for (let i = 0; i < 8; i++) {
    const z = -8 - i * 19, x = side * 6.3;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.12, .2, 3, 6), material(0x29231d));
    trunk.position.set(x, 1.5, z); scene.add(trunk);
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(2, 1), material(0x26372c));
    crown.position.set(x, 4, z); crown.scale.y = 1.3; scene.add(crown);
  }
}
const loader = new GLTFLoader();
const modelPaths = [
  "./assets/zombies/zombie_character.glb",
  "./assets/zombies/zombie_character_2.glb",
  "./assets/zombies/zombie_character_3.glb",
  "./assets/zombies/two_headed_zombie.glb"
];
const zombieModels = [];
async function loadAssets() {
  const jobs = modelPaths.map(async path => {
    try {
      const gltf = await loader.loadAsync(path);
      zombieModels.push(gltf.scene);
    } catch (error) {
      console.warn("Could not load optional zombie model:", path, error);
    }
  });
  try {
    const gltf = await loader.loadAsync("./assets/environment/abandoned_house.glb");
    const house = gltf.scene;
    const bounds = new THREE.Box3().setFromObject(house);
    house.position.set(0, -bounds.min.y, -15);
    scene.add(house);
  } catch (error) {
    console.warn("House model not found. Add it to assets/environment.", error);
  }
  await Promise.all(jobs);
  $("load").textContent = zombieModels.length ? "Models loaded. Ready." : "Ready. Add your licensed zombie models to the assets folder.";
}
await loadAssets();

const keys = {};
let running = false, health = 100, kills = 0, round = 1, remaining = 8;
let spawnTimer = 1, fireCooldown = 0, yaw = 0, pitch = 0, locked = false;
const zombies = [], clock = new THREE.Clock();
const forward = new THREE.Vector3(), right = new THREE.Vector3();
document.addEventListener("keydown", e => { keys[e.code] = true; });
document.addEventListener("keyup", e => { keys[e.code] = false; });
function look(dx, dy) {
  yaw -= dx * .0022;
  pitch = THREE.MathUtils.clamp(pitch - dy * .0022, -1.25, 1.25);
}
document.addEventListener("pointerlockchange", () => locked = document.pointerLockElement === renderer.domElement);
document.addEventListener("mousemove", e => { if (locked) look(e.movementX, e.movementY); });
renderer.domElement.addEventListener("click", () => {
  if (running && !locked) renderer.domElement.requestPointerLock();
  else if (running) fire();
});
document.addEventListener("mousedown", e => { if (e.button === 0 && running && locked) fire(); });

function makeZombie() {
  const angle = Math.random() * Math.PI * 2, distance = 20 + Math.random() * 8;
  const x = camera.position.x + Math.cos(angle) * distance;
  const z = camera.position.z + Math.sin(angle) * distance;
  const group = new THREE.Group();
  if (zombieModels.length) {
    const model = zombieModels[Math.floor(Math.random() * zombieModels.length)].clone(true);
    const bounds = new THREE.Box3().setFromObject(model), size = new THREE.Vector3();
    bounds.getSize(size);
    model.scale.setScalar(2 / Math.max(size.y, .01));
    bounds.setFromObject(model);
    model.position.y = -bounds.min.y;
    group.add(model);
  } else {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(.38, .9, 4, 8), material(0x65735a));
    body.position.y = .9; group.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), material(0x879078));
    head.position.y = 1.75; group.add(head);
  }
  group.position.set(x, 0, z);
  scene.add(group);
  zombies.push({ group, hp: round >= 5 ? 2 : 1, alive: true, speed: .7 + Math.random() * .25 + round * .05, phase: Math.random() * 6 });
}
function updateHUD() {
  $("round").textContent = round;
  $("kills").textContent = kills;
  $("health").textContent = Math.max(0, Math.ceil(health));
  $("left").textContent = zombies.filter(z => z.alive).length + remaining;
}
function fire() {
  if (fireCooldown > 0) return;
  fireCooldown = .28;
  const direction = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
  let target = null, closest = 45;
  for (const zombie of zombies) {
    if (!zombie.alive) continue;
    const center = zombie.group.position.clone(); center.y += 1;
    const delta = center.clone().sub(camera.position);
    const distance = delta.dot(direction);
    if (distance < 0 || distance > closest) continue;
    const nearest = camera.position.clone().addScaledVector(direction, distance);
    if (nearest.distanceTo(center) < .9) { target = zombie; closest = distance; }
  }
  if (target && --target.hp <= 0) {
    target.alive = false; scene.remove(target.group); kills++;
    if (remaining === 0 && zombies.every(z => !z.alive)) nextRound();
  }
  updateHUD();
}
function nextRound() {
  round++; remaining = round * 4 + 4; spawnTimer = 1.5;
  $("round").textContent = round;
}
function startGame() {
  health = 100; kills = 0; round = 1; remaining = 8; spawnTimer = 1;
  for (const z of zombies) scene.remove(z.group);
  zombies.length = 0;
  camera.position.set(0, 1.7, 8); yaw = 0; pitch = 0; running = true;
  $("overlay").style.display = "none"; updateHUD();
  renderer.domElement.requestPointerLock?.();
}
$("start").addEventListener("click", startGame);
if (navigator.xr) $("vrStart").style.display = "block";
$("vrStart").addEventListener("click", async () => {
  try {
    const supported = await navigator.xr?.isSessionSupported("immersive-vr");
    if (!supported) { $("load").textContent = "VR is not supported by this browser/headset."; return; }
    running = true; $("overlay").style.display = "none";
    const session = await navigator.xr.requestSession("immersive-vr", { optionalFeatures: ["local-floor"] });
    await renderer.xr.setSession(session);
    session.addEventListener("end", () => { running = false; });
  } catch (error) { $("load").textContent = "Could not start VR: " + error.message; }
});
for (let i = 0; i < 2; i++) {
  const controller = renderer.xr.getController(i);
  controller.addEventListener("select", fire);
  scene.add(controller);
}
function animate() {
  const dt = Math.min(clock.getDelta(), .04);
  fireCooldown = Math.max(0, fireCooldown - dt);
  if (running) {
    const speed = (keys.ShiftLeft ? 7 : 4.4) * dt;
    forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    right.set(Math.cos(yaw), 0, -Math.sin(yaw));
    if (keys.KeyW || keys.ArrowUp) camera.position.addScaledVector(forward, speed);
    if (keys.KeyS || keys.ArrowDown) camera.position.addScaledVector(forward, -speed);
    if (keys.KeyA || keys.ArrowLeft) camera.position.addScaledVector(right, -speed);
    if (keys.KeyD || keys.ArrowRight) camera.position.addScaledVector(right, speed);
    camera.rotation.order = "YXZ"; camera.rotation.set(pitch, yaw, 0);
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -10, 10);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -105, 12);
    spawnTimer -= dt;
    if (remaining > 0 && spawnTimer <= 0) { makeZombie(); remaining--; spawnTimer = Math.max(.65, 2.3 - round * .07); }
    for (const z of zombies) {
      if (!z.alive) continue;
      const p = z.group.position;
      const to = new THREE.Vector3(camera.position.x, 0, camera.position.z).sub(p);
      const distance = to.length();
      if (distance > 1.35) { to.normalize(); p.addScaledVector(to, z.speed * dt); z.group.rotation.y = Math.atan2(to.x, to.z); }
      else { health -= 8 * dt; if (health <= 0) { health = 0; running = false; document.exitPointerLock?.(); $("overlay").style.display = "flex"; $("start").textContent = "TRY AGAIN"; $("load").textContent = "You reached round " + round + ". Eliminated " + kills + "."; } }
      z.phase += dt * 5; z.group.position.y = Math.abs(Math.sin(z.phase)) * .035;
    }
    if (remaining === 0 && zombies.every(z => !z.alive) && zombies.length) nextRound();
    updateHUD();
  }
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
