# CLAUDE.md

This file provides guidance to Claude Code when working in this repository.

## What this is

FORWARD OPERATOR — standalone spinoff of WARCLOCK (`../mechab`), set years after WARCLOCK's war. Same fictional universe, no shared code or save-state. Iso-grid extraction-run PvE loop (ARC Raiders-shaped): run a war-scarred salvage site, decide when to bail vs. push, extract what you carried out to grow a hub. No invasion clock, no scripted enemy faction — danger is the war's leftovers (unstable ground, dormant defenses, not yet built). See `spinoff-forward-operator-vision.md` for the full concept and `CHANGELOG.md` for what's actually built vs. still open.

Past the movement skeleton now — a working survival/crafting/production loop, a generated 80×80 world with real elevation, and a buildable motorbike. No enemies, no combat depth beyond a placeholder auto-aim dummy target, no hub scene.

- `index.html` — the simulation: player state, movement, survival, crafting, the run loop, weapon/turrets, all rendering and UI. One `<script>` IIFE organized into `// ----------`-delimited sections in a fixed dependency order (see below).
- `js/config.js` — grid/hub/height constants. Loaded first; may reference nothing else.
- `js/data.js` — `TERRAIN` + its per-type tables, `NODE` + counts/colors/vision. Pure lookup data.
- `js/tech.js` — the industrialization tree (`TECH`, `TECH_ORDER`, `ERA_NAME`). Pure data; unlock state lives in the sim.
- `js/worldgen.js` — `mulberry32` + the ordered terrain generation passes and `buildWorld()`. Pure functions over arrays.
- `manifest.json` / `sw.js` — PWA shell, network-first with cache fallback. **Bump `VERSION` in `sw.js` on any file change** or clients keep serving stale assets, and **add any new file to `ASSETS`** — that list is now load-bearing for a cold offline start.
- `assets/sprites/*.png` — the eight 8-frame walk strips, loaded at runtime.
- `assets/sprites/*.gif` — original PixelLab sources, kept for regeneration only. Not loaded.

**Load order is a dependency order:** `config.js` → `data.js` → `tech.js` → `worldgen.js` → the inline IIFE. These are *classic* scripts, not modules: a top-level `const` in one is visible to the next via the shared global lexical scope, and the IIFE resolves those names from its enclosing scope. Adding a file means adding a `<script src>` in the right position **and** an `ASSETS` entry in `sw.js`.

⚠️ **Opening `index.html` via `file://` no longer works** — the split into `<script src>` files means it must be served. Use `python -m http.server 8791`, which the service worker required anyway.

## Running / testing

Serve the folder over http(s) — `python -m http.server 8791`. This is now mandatory, not just for the service worker: the game is split across `<script src>` files, so `file://` gives a blank screen. No install/build/lint/test command exists.

**Syntax-check without a browser**: the script can't just be piped to `node` (it references DOM globals), but a quick validity check works —
```
node -e "const fs=require('fs'); const html=fs.readFileSync('index.html','utf8'); const s=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]); new Function(s[s.length-1]); console.log('OK')"
```
Run this after any edit before browser-testing; it catches typos/structural errors for free.

**Browser automation gotcha**: when driving this via `claude-in-chrome`, the tab can silently background itself (`document.hidden === true`), which stalls `requestAnimationFrame` entirely — the game *looks* loaded (static HTML/CSS reads fine) but the sim loop never advances, so nothing moves no matter what input is dispatched. A real `computer` tool click/keypress forces focus back; pure `javascript_tool` event dispatch does not reliably hold it across multiple calls. If state stops changing mid-test, suspect this before suspecting the game code.

## Movement model

- Grid position `P.gx/P.gy` are fractional floats (not tile-snapped) — smooth continuous movement, not step-by-step.
- Iso projection: `gridToScreen(gx,gy) = {x:(gx-gy)*TILE_W/2, y:(gx+gy)*TILE_H/2}`, `TILE_W=64, TILE_H=32`. `screenToGrid()` is its inverse, used only to compute the on-screen tile bounding box for render culling.
- Touch input is a virtual joystick in the bottom-left thumb zone (`#joyzone`), drag-vector based. `joyToIso()` projects the screen-space vector onto the two iso axes, then snaps to 8 directions (45° steps). Mouse-drag on the same zone works for desktop testing; WASD is a second, independent input path merged in `frame()` (keyboard vector wins over joystick when any WASD key is held).
- `frame()`'s movement dispatch is a single `if/else if` chain over **four mutually exclusive states**: `piloting` (flying the drone) → `resting` (energy regen at a fire) → `mounted` (riding the bike) → default (on-foot walking). Each branch owns its own speed/collision rules; adding a new locomotion mode means adding a branch here, not modifying the others.
- Camera centers on whichever entity is currently controlled (`camTarget` — the operator, or the drone while piloting); rendering culls to an analytically-computed visible bounding box (`visibleBounds()`, inverts `gridToScreen` at the four screen corners) rather than testing all `GRID²` tiles.

## Terrain & world generation

Terrain is **generated in ordered passes** (`buildWorld()`), each writing over the last — order matters:
1. `buildHeights()` — coarse random lattice, bilinearly interpolated, quantized to `0..HEIGHT_MAX` (rolling plateaus, not per-tile noise)
2. `carveRidges()` — raised random-walk lines (escarpments)
3. `buildGroundTypes()` — CA-smoothed noise for OPEN/SCORCH/ASH regions (WARCLOCK's `caStep()`-diffusion pattern, reused conceptually per the old open question — now resolved)
4. `carveCraters()`, `carveWrecks()`, `carveRoads()` (height-flattened to `ROAD_HEIGHT` so they're fully bike-passable end to end), `carveWater()`
5. Spawn clearing forced flat/OPEN last

`isBlocked(gx,gy)` is a **static point test** (RUBBLE only) — used for placement validation and LOS, which have no "from" position. `canTraverse(fromGx,fromGy,toGx,toGy)` is the **movement test** — also blocks a height discontinuity ≥2 in either direction. Don't use `isBlocked` for movement resolution; a cliff face is only impassable *from* certain sides. `canTraverseBike()` is the bike's separate, stricter version (no climbing at all, several terrain types outright impassable).

`hasLineOfSight()` is shared by operator/drone spotting, the weapon's cover check, and now blocks on elevation too (a tile taller than both endpoints breaks sight) — ridges are real cover, not just movement obstacles.

## Survival, crafting, and the action-button pattern

Six survival stats (`survival.{hunger,thirst,energy,health,contam}` + drone `batt`) drive `speedMultiplier()`/`updateSurvival()`'s exertion math; `collapse()` on zero health resets position/inventory but isn't a death/restart flow. `EXERTION` and `TERRAIN_EXERTION` are separate multiplier tables that combine, not a single hardcoded number per activity.

Crafting is **data-driven**: a `RECIPES` table (`{cost:{...}}`) plus generic `canAfford()`/`payCost()`, with one small `craftX()` function per recipe for anything beyond a flat inventory deduction (fire placement, the bike's multi-trip build site, etc.). The visible HUD action buttons are driven off a single `ACTIONS` array (`{id, run, valid}`) — **a button only renders when `valid()` is true this frame**, checked in `updateActionButtons()`. Adding a new craftable/action means one `RECIPES` entry + one `ACTIONS` entry + one HTML button div with a matching `id`, not a bespoke UI wire-up.

## Persistence

`localStorage` under a versioned `SAVE_KEY` (currently `fwdop_save_v5`), saved on a 5s interval and `visibilitychange`, loaded once at startup with no offline/elapsed-time decay applied (state only moves while the sim loop runs). **Bump the version suffix whenever the save shape changes or generated-world state (terrain, `GRID` size) changes** — an old save's node/fire/plot coordinates are meaningless against regenerated terrain, and the version bump is what forces a clean slate instead of `loadState()` silently applying stale positions.

**Export/import** (`exportSave()`/`importSave()`, hub-page buttons) writes and reads the exact `saveState()` payload as a `.json` file. This exists because iOS Safari evicts script-writable storage from home-screen PWAs that go unopened — progress loss is platform behaviour we can't prevent, so the answer is an escape hatch. Import writes to `localStorage` then calls `location.reload()` rather than applying in place: `loadState()` does `fires.push(...)`/`plots.push(...)` onto live arrays, so running it twice in one session duplicates every fire and plot.

Node and turret layout are now **seed-derived, not fixed** (`buildNodes(seed)`/`buildTurrets(seed)`, keyed off `runSeed`) — `loadState()` must call both to rebuild the current run's layout *before* applying the saved positional `spotted`/`collected`/`hp`/`alive` flags, or the flags land on the wrong run's nodes with no error, just silently wrong-looking loot. Any new persisted state must be declared before the `loadState()` call site, or its variable is still in the temporal dead zone when `loadState()` runs.

## Sprite pipeline

Player sprites are **real PNG strips in `assets/sprites/<dir>.png`**, 8 frames laid out horizontally at 88×88 each (704×88 per strip), loaded by name from `SPRITE_DIRS`. They were previously inlined as base64 data URIs, which cost **57% of `index.html`'s bytes for one character** — the whole reason the "single self-contained file" rule got relaxed. Sprites are strips rather than GIFs so the sim loop can scrub frames per tick, which a GIF can't do. Only the operator has real sprite art; every other entity (nodes, fires, plots, turrets, the drone, the bike) draws as a plain canvas shape.

To regenerate after producing new GIFs in `assets/sprites/`:
1. Extract frames: `ffmpeg -i <name>.gif frames/<dir>/f%02d.png` per direction.
2. Pack each direction into one horizontal strip: `ffmpeg -i frames/<dir>/f%02d.png -filter_complex "tile=8x1" assets/sprites/<dir>.png`.
3. Keep the 8 filenames exactly: `north`, `north-east`, `east`, `south-east`, `south`, `south-west`, `west`, `north-west`.
4. Bump `VERSION` in `sw.js`.

`drawSprite()` reads frame `Math.floor(animT * FPS_WALK) % SPRITE_FRAMES` — `animT` only accumulates while `P.moving` is true, so the walk-cycle **freezes on the idle frame when stopped**. It also guards on `img.complete && img.naturalWidth`, so a frame drawn before a strip finishes loading is skipped rather than throwing. `vecToDir()` converts the grid-space movement vector through the same iso transform `gridToScreen` uses before reading the compass angle — sprites are labeled by **screen-space** compass, not grid-space.

Still no build step, no bundler, no external/runtime dependencies — but no longer a single file. Assets and code live beside `index.html` and are loaded by relative path.

## UI constraints (inherited from WARCLOCK)

- Fixed mobile-first viewport: `#device` capped `max-width:460px; max-height:960px`, `overflow:hidden` — instrument-panel layout, not scrolling/responsive.
- Monospace-only UI font, small type scale, all-caps/letter-spaced HUD labels.
- Color tokens as CSS custom properties on `:root`.
- The action-button column (bottom-right) holds 34 possible buttons (22 static + 12 generated tech tiers); only the currently-valid subset renders (see the action-button pattern above), which is what keeps this workable on a fixed-width panel. It is an unbounded upward stack anchored at `bottom:108px` and collides with `#sprintBtn` past ~8 simultaneously visible — that ceiling, not the total, is the real constraint.

## Run loop: hub / deploy / extract

The hub is a fixed 9×9 zone at map center (`inHub(gx,gy)`, `HUB_LO/HUB_HI` — the same box `buildWorld()` flattens and resource-node placement excludes). `runState` ("hub" | "field") gates the loop: **DEPLOY** (hub-only) increments `runSeed` and calls `buildNodes(seed)`/`buildTurrets(seed)` to reshuffle that run's loot and defenses; **EXTRACT** (hub-only, field runState) moves all of `inventory` into the weightless `banked` store and returns to `runState:"hub"`. The load-bearing line is in `nearestCollectible()`: it returns `null` unless `runState==="field"`, so collection is dead both before deploying and after extracting — that's what makes EXTRACT actually *end* the run instead of being a free repeatable bank button. `collapse()` also resets `runState` to `"hub"`, so dying is strictly worse than extracting (same run-ending consequence, minus the loot) and can never be a strategy.

Terrain stays fixed across runs (same seeds every load, so the map itself stays learnable); only node/turret layout reseeds. Node `tier` (1/2/3, by distance from hub center) scales both collect yield and turret placement — turrets are built from already-placed tier-2+ SALVAGE/FUEL nodes rather than an independent sampler, so danger and reward are guaranteed to share ground.

The action-button column pages between "field" and "hub" sets via `actionMode` (toggled by `hubBtn`, forced back to `"field"` whenever `!inHub(P)`) rather than a modal — the column already overflows past ~8 simultaneously-visible buttons, and hub/field action sets are otherwise almost entirely disjoint.

## The industrialization tree

`TECH` (`js/tech.js`) is 12 tiers across 5 eras, ending in `launch` — the win condition, which sets `won` and draws a screen-space banner in `render()` after `ctx.restore()`. The sim keeps running underneath: LAUNCH is an ending, not a hard stop.

Definitions are pure data; unlock state is `techDone` in the sim. **Effects are read at their point of use via `techUnlocked("id")`, never applied as mutations at purchase time** — so the only thing that has to persist correctly is the done-set, and a tier can't get "lost" to a load-ordering bug. The one exception is `applyTechBuildEffect()`, for tiers that place something in the world (WORKSHOP's eternal hub fire, guarded against double-push since `loadState` restores `fires` too).

Tiers are bought with `banked`, never carried `inventory` — `canAfford`/`payCost` take an optional `store` param for this (default `inventory`).

**Tech buttons are generated from `TECH` at startup**, appended to `#actions`, with `ACTIONS` entries pushed before the binding loop. 12 tiers would overflow the column, but a tier only renders when prerequisites are met AND it's affordable AND it isn't built — in practice 0–4 at once, so the existing `valid()` pattern does the paging for free. Because the column only ever shows what's buyable *right now*, the `techNext` HUD line is what makes the tree plannable: it names the next frontier tier and its cost.

Adding a tier = one `TECH` entry + (if it has a mechanical effect) one `techUnlocked("id")` read at the relevant site. No UI wiring. Keep `label` ≤ ~11 chars or it wraps in the 76px column.

## Open design questions (unresolved, see vision doc)

- Environment-vs-invasion balance (constant countdown vs. rare event) — partially addressed: dormant turrets (wake on LOS+range, guard tier-2+ salvage/fuel sites) plus retuned contamination give the environment real teeth, but there's still no invasion clock or stray-AI disposition system.
- One-way vs. bidirectional link between this game's blueprint extraction and WARCLOCK's `bench.html` discovery tree — default assumption is one-way (lore only), not attempted mechanically yet.
