# Game assets

## Environment

Place the optimized abandoned-house model at:

- `assets/environment/abandoned_house.glb`

The game loads it locally, hides the terrain patch, varies selected props and vegetation between copies, and adds collision around the exterior and the hinged front door. The file is based on the supplied Abandoned House model by Riclmbr, licensed CC0 1.0.

## Zombies

The game looks for these optional local GLB files:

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

The project remains playable without optional local assets, but uses simple fallback geometry until the models are added.
