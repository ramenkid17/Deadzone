# Visual systems

The rendering helpers are intentionally small ES modules:

- `effects.js` creates low-cost drifting atmosphere particles and ground puddle details.
- `animations.js` provides smooth procedural creature turning, movement bob, and floating supply-crate motion.

These effects do not require additional third-party packages. Keep particle counts modest so the scene remains usable on laptops and mobile devices.