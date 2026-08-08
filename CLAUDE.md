# CLAUDE.md

This file provides guidance to Claude Code when working in this repository.

## What this is

FORWARD OPERATOR — standalone spinoff of WARCLOCK (`../mechab`), set years after WARCLOCK's war. Same fictional universe, no shared code or save-state. Iso-grid extraction-run PvE loop (ARC Raiders-shaped): run a war-scarred salvage site, decide when to bail vs. push, extract what you carried out to grow a hub. No invasion clock, no scripted enemy faction — danger is the war's leftovers (unstable ground, dormant defenses, not yet built). See `spinoff-forward-operator-vision.md` for the full concept and `CHANGELOG.md` for what's actually built vs. still open.

Past the movement skeleton now — a working survival/crafting/production loop, a generated 80×80 world with real elevation, and a buildable motorbike. No enemies, no combat depth beyond a placeholder auto-aim dummy target, no hub scene.

- `index.html` — the entire game: iso grid render, terrain/elevation generation, survival meters, drone recon, crafting/fire/farming, the motorbike, weapon, all rendering. One `<script>` IIFE, several thousand lines, organized into `// ----------`-delimited sections in a fixed dependency order (see below).
- `manifest.json` / `sw.js` — PWA shell, network-first with cache fallback. **Bump `VERSION` in `sw.js` on any file change** or clients keep serving stale assets.
- `assets/sprites/` — source GIFs from PixelLab (8-directional astronaut walk cycles), kept for reference/regeneration. Not loaded at runtime — see sprite pipeline below.

## Running / testing

Open `index.html` directly in a browser for quick checks, or serve the folder over http(s) for the service worker to register (SW requires a real origin, not `file://`): `python -m http.server 8791`. No install/build/lint/test command exists.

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

`localStorage` under a versioned `SAVE_KEY` (currently `fwdop_save_v3`), saved on a 5s interval and `visibilitychange`, loaded once at startup with no offline/elapsed-time decay applied (state only moves while the sim loop runs). **Bump the version suffix whenever the save shape changes or generated-world state (terrain, `GRID` size) changes** — an old save's node/fire/plot coordinates are meaningless against regenerated terrain, and the version bump is what forces a clean slate instead of `loadState()` silently applying stale positions.

## Sprite pipeline

Player sprites are **inlined as base64 PNG strips directly in `index.html`** (the `SPRITE_SHEETS` object near the top of the `<script>` block) — keeps the "single self-contained file, no external deps" constraint while still allowing manual per-tick frame control (GIFs can't be paused/scrubbed by our own sim loop). Only the operator has real sprite art; every other entity (nodes, fires, plots, the drone, the bike) draws as a plain canvas shape.

To regenerate after producing new GIFs in `assets/sprites/`:
1. Extract frames: `ffmpeg -i <name>.gif frames/<dir>/f%02d.png` per direction.
2. Pack each direction into one horizontal strip: `ffmpeg -i frames/<dir>/f%02d.png -filter_complex "tile=8x1" strips/<dir>.png`.
3. Base64-encode each strip and rebuild the `SPRITE_SHEETS` object in `index.html` (8 keys: `north`, `north-east`, `east`, `south-east`, `south`, `south-west`, `west`, `north-west`).
4. Bump `VERSION` in `sw.js`.

`drawSprite()` reads frame `Math.floor(animT * FPS_WALK) % SPRITE_FRAMES` — `animT` only accumulates while `P.moving` is true, so the walk-cycle **freezes on the idle frame when stopped**. `vecToDir()` converts the grid-space movement vector through the same iso transform `gridToScreen` uses before reading the compass angle — sprites are labeled by **screen-space** compass, not grid-space.

Same constraint as WARCLOCK: no build step, fully self-contained HTML (inline `<style>`/`<script>`), no external deps, no bundler.

## UI constraints (inherited from WARCLOCK)

- Fixed mobile-first viewport: `#device` capped `max-width:460px; max-height:960px`, `overflow:hidden` — instrument-panel layout, not scrolling/responsive.
- Monospace-only UI font, small type scale, all-caps/letter-spaced HUD labels.
- Color tokens as CSS custom properties on `:root`.
- The action-button column (bottom-right) can show up to ~16 possible buttons; only the currently-valid subset renders (see the action-button pattern above), which is what keeps this workable on a fixed-width panel.

## Known temporary state

A debug keybind (`Z` — instant-spawns a fueled bike at the operator, bypassing the 20-salvage build grind) is marked `// TEMP DEBUG` in the keydown handler and should be stripped before this is considered shippable.

## Open design questions (unresolved, see vision doc)

- Environment-vs-invasion balance (constant countdown vs. rare event) — still open; no enemies/threat exist yet.
- One-way vs. bidirectional link between this game's blueprint extraction and WARCLOCK's `bench.html` discovery tree — default assumption is one-way (lore only), not attempted mechanically yet.
