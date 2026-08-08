# Changelog

## Movement skeleton
- [x] Iso grid render, camera-follow, virtual joystick input
- [x] Player sprite (8-directional walk cycles)
- [x] WASD + mouse-drag desktop testing support
- [x] PWA shell (manifest + service worker, network-first)

## Terrain & mapping
- [x] Terrain types with movement blocking (rubble/cliff)
- [x] Depth-sorted rendering (entities occlude correctly by iso position)
- [x] Aerial auxiliary drone (MQ-9-style): auto-follow, pilotable, battery
- [x] Kinetic weapon: auto-aim, real hit-test, line-of-sight cover, fire cooldown

## Survival loop (Phase 1)
- [x] Drone/operator recon: resource nodes hidden until spotted (vision + LOS)
- [x] Six-stat survival: hunger, thirst, energy, health, contamination, drone battery
- [x] Collapse-on-zero-health (not death — resets at spawn, drops inventory)
- [x] Carry weight/capacity system
- [x] localStorage persistence across reloads

## Crafting & production
- [x] Data-driven recipe system (canAfford/payCost)
- [x] Fire: build, refuel, cook (raw→cooked), boil (raw→clean)
- [x] Rest mechanic (trade hunger/thirst for energy at a fire)
- [x] Backpack upgrade (carry capacity)
- [x] Farming: plant/grow/harvest, seed bootstrapping from foraged food
- [x] Sprint (energy-gated speed boost)

## World overhaul
- [x] Real height/elevation layer (replacing flat cliff-lift trick)
- [x] Coherent world generation: ridges, craters, wreck fields, roads, water
- [x] Terrain-driven movement speed + stumble mechanic
- [x] Map scaled 40×40 → 80×80 with analytic render-bounds culling
- [x] Line-of-sight blocked by elevation (ridges hide things from ground view)

## Vehicles
- [x] Buildable motorbike (multi-trip salvage build site)
- [x] Fuel resource + scavenging
- [x] Mount/dismount, terrain-gated bike speed, crash-on-rough-terrain

## Debug tooling
- [x] Temp debug key (Z) to instantly spawn a fueled bike at the operator, bypassing the build grind — marked `// TEMP DEBUG` for easy removal

## Known gaps / not yet done
- [ ] Live in-browser playtest of the elevation/world/bike update
- [ ] Threat/enemies, weapon depth beyond the placeholder dummy target
- [ ] Day/night cycle, weather
- [ ] Base-building beyond fire/bike site
- [ ] Sound/music
