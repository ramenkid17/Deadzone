# Testing checklist

Use this checklist before calling a build playable. A feature is not verified just because it appears in the code.

## Start-up
- [ ] Page loads without a blank screen.
- [ ] Loading status changes to ready.
- [ ] Missing optional assets do not stop the game.
- [ ] Browser console has no uncaught errors.

## World
- [ ] Buildings and props appear in different arrangements.
- [ ] Player cannot walk through major solid obstacles.
- [ ] Player remains inside the playable area.
- [ ] Supply crates can be found and searched.
- [ ] Searching five crates unlocks extraction.

## Gameplay
- [ ] Movement and camera controls work.
- [ ] Ammunition and reload update correctly.
- [ ] Rounds progress after the current group is cleared.
- [ ] Restart restores the initial match state.

## Multiplayer
- [ ] Host can create a room.
- [ ] Guest can join using the room code.
- [ ] Both players see each other.
- [ ] Shared objectives and world state remain consistent.
- [ ] Disconnects show a clear status.

## Devices
- [ ] Desktop keyboard and mouse.
- [ ] Phone touch controls (when implemented).
- [ ] VR headset and controllers (only on supported secure origins).

Record the browser, device, and steps to reproduce any bug.
