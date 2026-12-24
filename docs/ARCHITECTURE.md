# DEAD ZONE — Architecture

## Current structure

- `index.html` — page layout, menus, HUD, and browser entry point.
- `game.js` — Three.js scene, world generation, controls, objectives, creature logic, and experimental networking.
- `assets/` — optional local 3D assets. Third-party assets may have separate licenses.

## Runtime

The game runs in a modern browser using ES modules and Three.js. It loads libraries from public CDNs, so an internet connection is currently required. WebXR support depends on the browser, device, and a secure HTTPS origin.

## Main systems in game.js

1. Scene and renderer setup.
2. World and building generation.
3. Collision checks.
4. Supply crate and extraction objectives.
5. Round and creature spawning.
6. Player controls, camera, and HUD.
7. PeerJS connection experiment.
8. Optional WebXR controller input.

## Known limitations

- Co-op is experimental. It currently sends player position updates; it does not synchronize the full world state.
- Creature movement and animation are basic.
- Building interiors are not yet explorable.
- Generated building collision is approximate for some decorative structures.
- The game has not yet had a full cross-device browser test.

## Development direction

Split large systems into focused ES modules only when their interfaces are clear. Keep the browser build easy to run, and avoid adding a build tool until it provides a clear benefit.
