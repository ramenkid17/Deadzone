# DEAD ZONE — Extraction Survival

A browser-based 3D survival prototype using Three.js.

## Current build
- Randomized neighborhood layout. Detailed weathered GLB houses are used when the optional local abandoned-house model is installed; otherwise the procedural fallback now adds layered siding, window frames and boards, door trim, gutters, downspouts, porch details, and varied fence damage.
- Enterable houses with hinged doors, walkable interiors, varied furniture layouts, and occasional interior lights.
- Collision around building walls, furniture, doors, cars, and trees.
- Searchable supply, ammunition, and medical caches; collect five supply crates to unlock the extraction beacon.
- Live minimap showing the player's heading, nearby unsearched caches, and the extraction marker.
- Flashlight toggle, crouching, and a stamina meter that drains while sprinting and recovers at rest.
- Escalating enemy waves, health, supplies and a survival counter.
- Original procedural horror ambience: layered low drones, filtered wind-like noise and distant dissonant tones, with an in-game audio toggle.
- A CC0 animated zombie model is included locally. Additional, more detailed zombie GLBs from the supplied model pack can be loaded from `assets/zombies/`; those models are rigged but contain no animation clips, so the game uses procedural movement for them.
- Experimental PeerJS room connection (one host and one guest); currently synchronizes player positions only.
- Separate WebXR VR Survival and Mixed Reality Room Mode entry points (MR appears only when the browser reports `immersive-ar` support). MR hides the virtual neighborhood and places six supply caches in a fan ahead of the player based on their initial viewing direction. Color-coded floor rings identify cache types, and room-mode interaction uses horizontal distance so floor-level objects remain reachable.

## Run locally
1. Download the repository.
2. Add your own licensed model files to the local paths below.
3. Serve the folder with a local web server; do not use a file:// URL.
4. Open the server URL in Chrome. Internet is required for Three.js and PeerJS CDN imports.

## Local asset paths
- assets/environment/abandoned_house.glb
- assets/zombies/cc0_zombie.glb (included; CC0)\n- assets/zombies/zombie_character.glb
- assets/zombies/zombie_character_2.glb
- assets/zombies/zombie_character_3.glb
- assets/zombies/two_headed_zombie.glb
- Additional optional creature GLBs are loaded when present.

The abandoned house asset is CC0. The zombie pack permits use in a project but prohibits redistribution of its raw model files. Keep those models in your own local project folder; they are not committed here.

## Asset licensing\n\n- Abandoned House by Riclmbr: CC0 1.0. The optimized 15 MB file is supplied separately and must be placed at `assets/environment/abandoned_house.glb`.\n- Zombie by Vuena: CC0 1.0. Included at `assets/zombies/cc0_zombie.glb`.\n- Horror Monsters & Zombies pack: the included README permits use in games but prohibits redistribution of the raw model files. Keep those files in your own project and do not commit them to this public repository unless the creator confirms that is permitted.\n\n## Controls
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
This is a prototype, not a finished multiplayer game. Co-op currently shows the other player's position, but zombies, loot, inventory, damage, and extraction are not shared or server-authoritative. The supplied zombie models have rigs but no animation clips, so their movement is procedural. If a future model includes clips, AnimationMixer controls the skeleton without being overwritten by the procedural fallback. WebXR controls need more testing. MR passthrough depends on the headset browser exposing WebXR `immersive-ar`; the Quest 3S hardware supports color passthrough, but this browser prototype cannot force camera passthrough when the browser does not expose that session mode. The In MR, press either controller trigger while close to a marked cache to collect it; otherwise the trigger fires. MR mode is an early room-scale prototype, not a finished spatial-mapping or room-mesh system: it does not detect furniture, walls, floors, or safe boundaries, and it cannot anchor loot to scanned room surfaces. Supply placement assumes a reasonably level floor in front of the player. Test in a clear play area and keep real walkways unobstructed.

## Current asset status

The CC0 animated zombie model is committed in `assets/zombies/cc0_zombie.glb`. The abandoned-house GLB is **not** committed because the uploaded archive was not available in the current build workspace; add the optimized model as `assets/environment/abandoned_house.glb` to enable the high-detail building variant. Until then, the improved procedural houses are used automatically. The optional supplied zombie pack remains local-only because its license does not allow raw-file redistribution.


## Supplied Post-Apocalypse sample models

The OBJ models uploaded to this repository are now loaded by `post-apocalypse-assets.js` and placed around the neighborhood when a run starts:
- Environment: boarded brick wall, concrete walls, ruined concrete wall, cracked floor, road tile, and dead tree.
- Props: wrecked cars, rubble, scrap barricades, broken street lamps, barrels, machetes, and pipe-rifle props.
- The scavenger OBJ is stored in `models/characters/` but is not spawned as an NPC because this OBJ export has no animation rig or animation clips.

**Texture note:** the matching MTL files are stored beside each OBJ, but their referenced texture images were not included in the upload. The game currently applies fallback materials so the geometry can appear; the original detailed textures will not show until the pack's texture folder is added and the material paths are repaired.

**Licensing note:** no license document was included with the extracted files. Check the sample pack's creator terms before distributing the public repository or a public game build with these raw model files.
