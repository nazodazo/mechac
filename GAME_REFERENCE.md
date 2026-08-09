# FORWARD OPERATOR — Game Reference

Living reference for what's actually built, what it does mechanically, and where the open
design questions are. Generated from the code, not the pitch — `spinoff-forward-operator-vision.md`
is the fiction/vision doc; this is the "what is true right now" doc. Update this when a
mechanic changes; update the vision doc when the *intent* changes.

---

## 1. What this is, in one paragraph

Extraction-run PvE loop, iso-grid, PWA. Prep at a hub, deploy into a war-scarred site,
gather salvage under environmental and turret threat, decide when to bail, extract what
you carried out, spend it on a 12-tier industrialization tree that ends in **launching off
the planet.** No scripted enemy faction — danger is leftover war infrastructure (turrets)
and the terrain itself (elevation, contamination).

---

## 2. Feature checklist

### Core loop
- [x] Hub / field run-state machine, fixed 9×9 hub zone at map center
- [x] DEPLOY — reseeds loot + turret layout, opens the field, costs nothing but the re-scout
- [x] EXTRACT — banks carried inventory into weightless storage, closes the field
- [x] Collection is dead outside `runState:"field"` — EXTRACT is a real ending, not a bank button
- [x] `collapse()` (health hits 0) drops carried inventory, ends the run, returns you to hub — strictly worse than extracting

### Movement & world
- [x] Iso grid, 80×80, fractional (non-tile-snapped) position
- [x] Virtual joystick (touch) + WASD (desktop), 8-direction sprite snap
- [x] Four mutually exclusive locomotion states: on-foot, mounted (bike), piloting (drone), resting (at a fire)
- [x] Real elevation (0–3 height levels), climbing penalty, height-discontinuity blocking
- [x] Terrain types: ROAD, OPEN, SCORCH, ASH, DEBRIS, WATER, RUBBLE — each with foot/bike speed and stumble-chance multipliers
- [x] Line-of-sight blocked by elevation and RUBBLE — shared by spotting, weapon cover, and turret wake checks
- [x] World generation is deterministic (fixed seeds) and never regenerates — same map every load, only loot/turrets reseed per run

### Survival (six meters)
- [x] Hunger, thirst, energy, health, contamination, drone battery
- [x] Hunger empties in 10 min, thirst in 6 min (thirst is the fast one)
- [x] Energy drains by exertion (idle/walking/sprinting/piloting/riding) × terrain roughness
- [x] Health drains from zero-hunger, zero-thirst, and high contamination — additively, can stack
- [x] Slow health regen only when all three needs are above the comfort threshold (30)
- [x] Contamination: scorch/ash exposure raises it, decays slowly off scarred ground, costs health above threshold (graduated, not a cliff)
- [x] Sprint (energy-gated, 1.7× speed, can't sprint while riding or resting)
- [x] Carry weight system — soft speed penalty above 80% capacity, no hard overweight lock

### Recon & collection
- [x] Resource nodes (food/water/salvage/fuel) invisible until spotted — operator vision + LOS, or drone vision (no LOS needed)
- [x] Node placement is terrain-correlated (water near water, salvage/fuel in wreck fields, food away from scorch)
- [x] Node **tier** (1/2/3, by distance from hub) scales collect yield — pushing deeper pays more
- [x] Drone: auto-follows off-duty, pilotable, battery-limited — **battery only recharges in the hub** (a deliberate anti-exploit: otherwise free full-map recon every run)

### Crafting & hub infrastructure
- [x] Data-driven recipe table (`RECIPES`) + generic afford/pay, parameterized by store (inventory or banked)
- [x] Fire: build, refuel, cook (raw→cooked food), boil (raw→clean water)
- [x] Rest at a fire: trade hunger/thirst for energy
- [x] Backpack upgrade (carry capacity, separate from the tech tree)
- [x] Farming: plant/grow/harvest, seed-bootstrapped from foraged food — persists across runs, becomes hub infrastructure
- [x] Buildable motorbike: multi-trip salvage build site (20 salvage), fuel-burning, terrain-gated speed, crash-on-rough-terrain

### Threat
- [x] Turrets: dormant, guard tier-2+ salvage/fuel nodes specifically (built from those nodes' positions, not an independent sampler — loot and danger guaranteed to share ground)
- [x] Wake on line-of-sight + range, fire on cooldown, generalized weapon targeting (any hostile, not a hardcoded single target)
- [x] Weapon: auto-aim within range + LOS, projectile travel time, fire cooldown
- [x] Turret kills explode: splash damage to the operator if the kill lands within blast radius (punishes point-blank turret fighting), splash damage to nearby turrets with chain-detonation across a cluster, grow-and-fade VFX ring (canvas-drawn, no assets)
- [x] Small non-damaging impact flash when a hostile shot lands on the operator (pure readability)

### The industrialization tree (12 tiers, 5 eras)
- [x] ERA 1 Survival: WORKSHOP (eternal hub fire), CISTERN (−30% thirst drain), GRANARY (−30% hunger drain)
- [x] ERA 2 Tools: RIG (+10 carry), OPTICS (+vision, op & drone), FILTRATION (½ contamination gain)
- [x] ERA 3 Materials: SMELTER (+1 salvage/node), PLATING (½ turret damage), CELLS (drone recharges in field, at ⅓ rate)
- [x] ERA 4 Machinery: AUTOLOADER (2× weapon damage, faster cooldown), FOUNDRY (+25% salvage on extraction)
- [x] ERA 5 Launch: LAUNCH — the win condition, requires AUTOLOADER + FOUNDRY + CELLS + FILTRATION
- [x] Bought with **banked** salvage only, never carried inventory
- [x] Effects read live via `techUnlocked(id)`, not applied as one-time mutations — a tier can't be "lost" to a save-load bug
- [x] Buttons generated from the tree table, auto-paged by prereq+afford+not-built (0–4 visible at once out of 12)
- [x] HUD readout names the next reachable tier and its cost even when it isn't affordable yet
- [x] LAUNCH sets a `won` flag and draws a screen-space banner — the sim keeps running after, it's an ending not a hard stop

### UI / UX
- [x] Contextual action-button column (34 possible buttons, only currently-valid ones render)
- [x] Hub/field action paging (`actionMode`) to keep the column under ~8 visible at once
- [x] Transient HUD confirmation line (`flashMsg`)
- [x] Geist Mono throughout, self-hosted (offline-safe)
- [x] Camera zoom (0.6×–1.8×, purely visual) — mouse wheel on desktop, two-finger pinch on touch, guarded against the joystick's active touch to prevent accidental zoom

### Persistence & platform
- [x] localStorage autosave (5s interval + on tab-hide), versioned save key
- [x] Save export/import as downloadable `.json` — insurance against iOS evicting PWA storage
- [x] PWA installable (manifest + icons), offline-capable service worker
- [x] Code split across `js/config.js` / `data.js` / `tech.js` / `worldgen.js` + `index.html` — no single file dominates
- [x] Sprites are real PNGs (not inlined base64) — only the operator has sprite art, everything else is a canvas shape

### Explicitly not built
- [ ] Multiple sites / site selection
- [ ] Caves / subsurface grids
- [ ] Stray AI (friend-or-foe war intelligences)
- [ ] Blueprint/WARCLOCK lore bridge
- [ ] Day/night cycle, weather
- [ ] Sound/music
- [ ] Co-op — treated as permanently out of scope for this architecture (no netcode, localStorage-only saves)
- [ ] Any modal/overlay UI (deliberately avoided so far — the win banner is the first screen-space overlay)

---

## 3. Numbers that define the feel

Pull these into balance conversations instead of re-deriving from code each time.

| System | Value |
|---|---|
| Hunger empties | 10 min |
| Thirst empties | 6 min (fastest) |
| Energy (idle) empties | 15 min, ×exertion (walk 1.6, sprint 3.2, pilot 1.3, ride 0.6) ×terrain roughness |
| Sprint speed | ×1.7 |
| Health drain, hunger=0 | full→0 in ~4 min if sustained |
| Health drain, thirst=0 | 2× the hunger rate (~2 min) |
| Health regen | full cycle in 60 min, only when all needs > 30% |
| Contamination threshold | 25 (was 60 pre-tune) — graduated drain above it, not a cliff |
| Carry capacity | 12 base / 24 w/ backpack / +10 mounted / +10 w/ RIG (max 44) |
| Overweight penalty | ×0.85 speed above 80% capacity — no hard lock |
| Fire burn time | ~3 min per full fuel |
| Bike fuel | ~2 min per full tank while moving; build cost 20 salvage |
| Weapon | 8 cell aim range, 14 cell/s projectile, 0.35s cooldown (0.6× w/ AUTOLOADER) |
| Turret | 3 HP, 7 cell wake range (1.3× giveup), 1.4s cooldown, 8 dmg (½ w/ PLATING) |
| Turret explosion | 2.2 cell blast radius, 15 dmg to operator if too close (½ w/ PLATING), 2 hp splash to nearby turrets (chains) |
| Node tiers | 1× / 2× / 3× yield by distance band from hub (<18 / <32 / ≥32 cells) |
| Full tree cost | 960 salvage + 225 fuel + misc (unplaytested — flagged as likely too expensive, see §5) |

---

## 4. Architecture map (for "where do I add X")

| I want to... | Touch this |
|---|---|
| Add/rebalance a tech tier | `js/tech.js` only — buttons and HUD are generated |
| Add a terrain type | `js/data.js` (TERRAIN + all 4 per-type tables) |
| Change world generation (ridges, craters, roads...) | `js/worldgen.js` |
| Add a craftable | `RECIPES` + one `craftX()` + one `ACTIONS` entry + one HTML button div (`index.html`) |
| Add a survival stat effect | `updateSurvival()` in `index.html` |
| Add a hostile type | Follow the `turrets` pattern — one array, `hasLineOfSight` for wake, shared `projectiles` array with a `hostile` flag |
| Change hub geometry | `HUB_LO/HUB_HI/HUB_CX/HUB_CY` + `inHub()` in `js/config.js` — single source of truth |
| Add persisted state | Declare it **above** the `loadState()` call site in `index.html`, or it's in the temporal dead zone when load runs |

---

## 5. Known open issues (carried from the last verification pass)

- **Never fully browser-playtested end to end.** Static verification only (syntax checks, Node execution of the pure modules, graph-checking the tech tree). No confirmed real playthrough of deploy → fight a turret → extract → buy a tier → repeat.
- **Tech tree economy is a guess.** 960 salvage / 225 fuel for the full tree, no optional branches (LAUNCH transitively requires all 11 other tiers). At early carry (12, salvage weighs 2/unit) that's plausibly 50+ runs. Needs real play before retuning.
- **Bar color legibility** — fixed this session (THIRST/ENERGY/BATT were too visually similar).
- **Turret HUD count** (`HOSTILE:n/n`) counts turrets game-wide, not "nearby" — worth checking if that reads as intended once actually seen in the field.

---

## 6. Vision doc alignment

`spinoff-forward-operator-vision.md` is the source of intent. Cross-reference before scoping v3 work:

- ✅ Extraction-run structure — built, and now has a real ending (LAUNCH)
- ✅ "Grow the hub" cashes out as leaving the planet — built
- ✅ Dr. Stone-shaped tree (survival → tools → materials → machinery → launch) — built
- ⚠️ Environment danger (turrets, contamination) — built, but doc's "dormant automated defenses... stray AI... structures one bad step from collapse" is only turrets so far
- ❌ Stray AI friend/foe — not started; doc itself flags this as highest design risk, and there's no modal/dialogue UI to hang it on yet
- ❌ Cave systems — not started
- ❌ LAOE blueprint extraction (WARCLOCK lore bridge) — not started
- ❌ Co-op — online co-op is effectively permanently out (no netcode, localStorage-only saves); **local co-op is architecturally possible and scoped**, see §7 below

---

## 7. Scoped future work

Not a roadmap — this project doesn't keep one here (see the closing note). These are specific ideas that came up, got sized honestly, and are parked rather than either committed to or forgotten. Each entry should carry enough detail that picking it up cold doesn't require re-deriving the analysis.

### Local co-op — two devices, same LAN, host-authoritative

**Verdict: architecturally possible, larger than any single session's work so far, boundable.**

Two things make this smaller than online co-op sounds:
1. **Each player gets their own full screen** (their own phone, their own `index.html`) — no split-screen/shared-UI-budget problem the way same-device co-op would have.
2. **The save format is already most of the sync format.** `saveState()`'s payload is seed + mutable flags (`spotted`/`collected`/`hp`/`alive`), not raw positions — a joiner can run `buildNodes(runSeed)`/`buildTurrets(runSeed)` locally (deterministic) and just receive flags over the wire. Terrain never needs to be sent at all.

What's actually new work, sized:

| Piece | Size | Why |
|---|---|---|
| Minimal WebSocket relay (Node) | Small | ~60-80 lines. Real cost: first time this project needs a running server process — `python -m http.server` can't do WebSockets |
| Host/joiner role split in `frame()` | **Large, and the riskiest piece** | Simulate-and-render are currently one path. Every `update*()` call needs gating (`if(netRole !== "joiner")`). Get this wrong and you get silent desyncs, not crashes |
| Every `ACTIONS` entry's `run` | **Large** | ~20 actions mutate state directly, assuming local authority. Joiner's version must send an intent to the host instead. Mechanical but wide |
| Second player entity (P2) + camera | Medium | Midpoint camera, leash/split-up handling |
| Turret/weapon targeting → "nearest player" | Medium | `acquireTarget()` and turret wake logic read `P` directly in several spots |
| Design calls: shared vs. separate survival, collapse rules for 2 players | Medium | Not engineering — genuinely undecided, changes the HUD and mutation code either way |
| Sync payload + cadence | Small–Medium | Full-state JSON at ~10-20Hz is fine on LAN — no delta compression or prediction needed |
| Connect flow + disconnect handling | Small–Medium | Enter host's LAN IP or scan a QR code; a connection-lost state for WiFi hiccups |

**Overall size:** larger than the entire v1 loop-closing session plus the tech-tree session combined — not because any piece is individually hard, but because the ACTIONS-wrapping work is wide (~20 mechanical repetitions, each of which can silently desync if done wrong).

**If picked up:** treat as its own multi-session project, not a feature folded into ongoing work. Start with the frame-loop role split and prove it with a single action (e.g. movement only) before wrapping the other ~19.

---

*Update this file when a shipped mechanic changes. It should always be readable as "what is true about the game right now" (§1-6), not a roadmap — the one exception is §7, which exists specifically to hold sized-but-not-committed ideas so they don't get re-argued from scratch later.*
