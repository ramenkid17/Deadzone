# DEAD ZONE — Extraction Survival

A browser-based 3D survival prototype using Three.js.

## Current build
- Randomized neighborhood layout with varied house shapes, colors, roofs, windows, sheds, fences, trees and street clutter.
- Enterable houses with hinged doors, walkable interiors, varied furniture layouts, and occasional interior lights.
- Collision around building walls, furniture, doors, cars, and trees.
- Searchable supply, ammunition, and medical caches; collect five supply crates to unlock the extraction beacon.
- Live minimap showing the player's heading, nearby unsearched caches, and the extraction marker.
- Flashlight toggle, crouching, and a stamina meter that drains while sprinting and recovers at rest.
- Escalating enemy waves, health, supplies and a survival counter.
- Original procedural horror ambience: layered low drones, filtered wind-like noise and distant dissonant tones, with an in-game audio toggle.
- Additional CC0 creature and location assets streamed from Mint: Realistic Zombie Man, Crawling Zombie, Scary Monster Creature and Abandoned Asylum. The crawler and monster use their distinctive static poses with procedural movement; these models do not include animation clips.
- Experimental PeerJS room connection (one host and one guest); currently synchronizes player positions only.
- Separate WebXR VR Survival and Mixed Reality Room Mode entry points (MR appears only when the browser reports `immersive-ar` support). MR hides the virtual neighborhood and places six supply caches in a fan ahead of the player based on their initial viewing direction. Color-coded floor rings identify cache types, and room-mode interaction uses horizontal distance so floor-level objects remain reachable.

## Run locally
1. Download the repository.
2. Add your own licensed model files to the local paths below.
3. Serve the folder with a local web server; do not use a file:// URL.
4. Open the server URL in Chrome. Internet is required for Three.js and PeerJS CDN imports.

## Local asset paths
- assets/environment/abandoned_house.glb
- assets/zombies/zombie_character.glb
- assets/zombies/zombie_character_2.glb
- assets/zombies/zombie_character_3.glb
- assets/zombies/two_headed_zombie.glb
- Additional optional creature GLBs are loaded when present.

The abandoned house asset is CC0. The zombie pack permits use in a project but prohibits redistribution of its raw model files. Keep those models in your own local project folder; they are not committed here.

## External model credits and licenses
- Realistic Zombie Man — Mint, CC0 1.0: https://mint.gg/free-3d-models/realistic-zombie-man
- Crawling Zombie — Mint, CC0 1.0: https://mint.gg/free-3d-models/crawling-zombie
- Scary Monster Creature — Mint, CC0 1.0: https://mint.gg/free-3d-models/scary-monster-creature
- Abandoned Asylum — Mint, CC0 1.0: https://mint.gg/free-3d-models/abandoned-asylum

These models are loaded from Mint CDN URLs at runtime, so an internet connection is required. Their license pages identify them as CC0 1.0. Existing optional local zombie-pack files remain local-only.

## Controls
- WASD / arrow keys: move
- Mouse: look
- Left click: fire
- Shift: sprint (uses stamina)
- C: crouch
- F: toggle flashlight
- E: open/close a nearby house door, search a supply/ammo/medical cache, or extract
- R: reload
- Esc: release mouse

## Known limitations
This is a prototype, not a finished multiplayer game. Co-op currently shows the other player's position, but zombies, loot, inventory, damage, and extraction are not shared or server-authoritative. The supplied zombie models have no animation clips, so movement is procedural. WebXR controls need more testing. MR passthrough depends on the headset browser exposing WebXR `immersive-ar`; the Quest 3S hardware supports color passthrough, but this browser prototype cannot force camera passthrough when the browser does not expose that session mode. The In MR, press either controller trigger while close to a marked cache to collect it; otherwise the trigger fires. MR mode is an early room-scale prototype, not a finished spatial-mapping or room-mesh system: it does not detect furniture, walls, floors, or safe boundaries, and it cannot anchor loot to scanned room surfaces. Supply placement assumes a reasonably level floor in front of the player. Test in a clear play area and keep real walkways unobstructed.