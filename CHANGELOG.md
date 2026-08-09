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

## v1: the extraction loop
- [x] Hub (fixed 9×9 zone at map center) with DEPLOY / EXTRACT actions closing the run loop
- [x] Loot layout reseeds per deployment (`buildNodes(seed)`); terrain stays fixed and learnable across runs
- [x] Banked salvage store, immune to `collapse()` — only what's extracted ever counts
- [x] Node yield tiers by distance from hub (1/2/3×), rewarding pushing deeper
- [x] Drone battery only recharges in the hub — recon is a one-shot per-deployment budget, not a free full-map scout
- [x] Contamination retuned: lower threshold, graduated health drain, ASH now a half-rate contaminator
- [x] Dormant turrets guarding tier-2+ salvage/fuel sites — wake on LOS + range, generalized weapon targeting (removed the placeholder dummy)
- [x] Hub tiers: WORKSHOP (eternal hub fire), RIG (+10 carry capacity), bought with banked salvage
- [x] Paged action-button column (hub/field) to stay under the panel's visible-button budget
- [x] PWA icons (192/512), installable

## v2: the tree, and getting out of one file
- [x] Sprites decoded from inlined base64 to real PNGs in `assets/sprites/` — `index.html` 189KB → 82KB (base64 was 57% of the file)
- [x] Code split into `js/config.js`, `js/data.js`, `js/tech.js`, `js/worldgen.js` + the sim in `index.html` (1801 → ~1560 lines)
- [x] 12-tier industrialization tree across 5 eras, with prerequisites, replacing the 2-entry hub tiers
- [x] **LAUNCH win condition** — the endgame the vision doc called for; the hub leaves the planet
- [x] Tech buttons generated from the `TECH` table; `techNext` HUD line makes the tree plannable
- [x] Save export/import as `.json` — insurance against iOS evicting PWA storage
- [x] Transient HUD message line (`flashMsg`)

## Known gaps / not yet done
- [ ] **Live in-browser playtest — still never run.** Everything above is static-verified only.
- [ ] Tech tree economy is unplaytested: 960 salvage / 225 fuel for the full tree, and every tier is transitively required by LAUNCH (no optional branches yet)
- [ ] Day/night cycle, weather
- [ ] Base-building beyond fire/bike site
- [ ] Sound/music
- [ ] Stray AI (friend/foe), cave sites, co-op — all still concept-only, see the vision doc
