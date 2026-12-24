# Game assets

## Environment

Place the optimized abandoned-house model at:

- `assets/environment/abandoned_house.glb`

The game loads it locally, hides the terrain patch, varies selected props and vegetation between copies, and adds collision around the exterior and the hinged front door. The file is based on the supplied Abandoned House model by Riclmbr, licensed CC0 1.0.

## Zombies

The project includes `assets/zombies/cc0_zombie.glb`, a rigged CC0 zombie with walk and idle clips from Vuena. The game blends between those clips while approaching or standing near the player.

The game can also load these optional local GLB files from the separate supplied pack:

- `assets/zombies/zombie_character.glb`
- `assets/zombies/zombie_character_2.glb`
- `assets/zombies/zombie_character_3.glb`
- `assets/zombies/zombie_in_suit.glb`
- `assets/zombies/two_headed_zombie.glb`
- `assets/zombies/three_headed_zombie.glb`
- `assets/zombies/mummy.glb`
- `assets/zombies/bone_crawler_creature.glb`
- `assets/zombies/skeletal_spider.glb`
- `assets/zombies/demon_creature.glb`
- `assets/zombies/horror_creature.glb`

The supplied zombie pack says its models may be used in games but the raw model files may not be redistributed. Keep them in a private/local project unless the creator confirms public hosting in a browser game is allowed. The models have rigs but no animation clips; the game supplies procedural movement.

The supplied pack contains more detailed models, but its license prohibits redistributing the raw files. Keep those models in a private/local project unless the creator confirms public hosting is allowed. The CC0 zombie included in this repository remains available as the public fallback.


## Fallback environment

If the optional abandoned-house GLB is not present, `house-details.js` adds exterior siding, corner boards, window surrounds, occasional storm boards, door trim, guttering, downspouts, porch lighting, and varied fence sections to the procedural buildings. This is a lightweight fallback, not a replacement for a scanned or artist-made building asset.
