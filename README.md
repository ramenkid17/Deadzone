# DEAD ZONE

A browser-based 3D survival prototype built with Three.js, with desktop controls and experimental WebXR support.

## Project files

- `index.html` — page and HUD
- `game.js` — Three.js scene, controls, rounds, and zombie logic
- `assets/` — local 3D models (not included in this repository)

## Required local assets

The game expects these files:

```
assets/environment/abandoned_house.glb
assets/zombies/zombie_character.glb
assets/zombies/zombie_character_2.glb
assets/zombies/zombie_character_3.glb
assets/zombies/two_headed_zombie.glb
```

Keep the original model files in your own local project folder. The zombie asset pack restricts redistribution of its raw models, so they are intentionally not committed here.

## Run

1. Download or clone this repository.
2. Add the required model files to the paths above, using your own licensed copies.
3. Serve the folder through a local web server; do not open `index.html` with a `file://` URL.
4. Open the local server address in Chrome.

For VR, use a compatible headset and browser, serve over HTTPS (or localhost where supported), and select **ENTER VR**. WebXR availability depends on the browser and headset.

## Controls

- Desktop: `WASD` or arrow keys to move, mouse to look, click to fire, `Shift` to sprint, `Esc` to unlock the mouse.
- VR: left stick to move, right stick to turn, trigger to fire.

## Current status

This is an early playable prototype, not a finished game. Zombie models currently use simple procedural movement; the supplied model pack did not include animation clips. Three.js is loaded from jsDelivr, so an internet connection is required.
