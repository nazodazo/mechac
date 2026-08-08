# Forward Operator — spinoff concept doc

**Status:** concept committed, not yet scoped into build tasks. Standalone game, same universe as WARCLOCK, no shared code or save-state coupling — connection is narrative only (see "Relationship to WARCLOCK" below). Movement-feel skeleton exists (`index.html`); everything below is the fiction and loop it's meant to grow into.

## Premise

It's the years after WARCLOCK. The war that game simulates — the front, the LAOE strikes, the forts that rose and fell on the tide — actually happened, and it left the map the way front lines always do: cratered, scorched, littered with hardware nobody came back for. You are a forward operator sent into that aftermath, not to fight a battle but to reclaim a piece of it — pull salvage and recoverable tech out of contested, unstable ground and get it back to a hub, so that hub can grow into something that survives without you.

There's no scripted enemy faction and no invasion clock. The danger is the war's leftovers: ground that never fully stabilized after being fought over, automated defenses still running on old orders, structures one bad step from collapse, pockets of whatever LAOE ordnance does to a place long after the strike. The world isn't attacking you — it's just still dangerous, the way a minefield is dangerous long after the war that laid it is over.

**Time dilation** from the war's LAOE strikes hasn't just scarred the ground — it's hastened the terrain's evolution far beyond its actual years-since-war age. Machinations of war that should be inert wreckage have kept running, kept adapting, on borrowed accelerated time. Some of that is just hazard (a turret that's had "decades" to entrench itself in a spot that's only been quiet for years). Some of it is stray AI: war-era intelligences trapped under rubble or gone to ground, that time dilation has let keep thinking long after their handlers are gone. They aren't a monster-closet enemy faction — they're individuals, and how you approach one decides whether it ends up friend or foe.

**The endgame is off-planet.** This isn't reclaiming ground to hold it — the hub's real trajectory is toward leaving. Salvage and industrialization aren't just quality-of-life for the operator; they're the tech stack for a launch. "Grow the hub" cashes out concretely as "build toward getting off this planet."

## Core loop (ARC Raiders-shaped)

Extraction-run structure, not open-ended base-sim:

1. **Prep at the hub** — check gear, pick a site, decide what you can afford to risk carrying in vs. losing on a bad run.
2. **Run the site** — iso-grid ground level, scavenge salvage and recover blueprints/schematics from field sites (see LAOE section). Risk scales with how deep/long you push.
3. **Stay-vs-extract tension** — every run has a point where the smart move is to leave with less. Push further for better salvage, or bail with what you have. This is the loop's core decision, repeated every run.
4. **Extract** — get back to the hub with what you carried out. Only salvage that makes it home counts.
5. **Rebuild the hub** — extracted salvage and blueprints feed hub progression: better gear, new site access, operator capability. Progression is gated by successful extraction, not by time played.

No hold-territory-against-encroachment system, no invasion countdown. The loop is entirely about what you bring back, not what you defend.

**Underneath the run loop, a Tamagotchi-weight survival layer runs continuously — including off-run, at the hub.** Hunger/energy (and whatever else earns its keep) tick down in real time, not just during a site push. Producing food is itself an early hub capability, not a given. This is the pressure that makes hub prep matter: run out of stock and you're forced into a run before you're geared for it, rather than choosing to go.

## Hub progression (replaces the old "MAT reframe")

Salvage and blueprints extracted from runs are the only inputs to hub growth — there's no abstract resource pull. What the hub can build gates what sites are safely reachable, which gates what salvage is available, which gates the next tier of hub build. This is the same tight feedback cycle the old MAT-reframe draft was reaching for, just driven by run outcomes instead of a background territory-control number.

**Progression is shaped as a Dr. Stone-style industrialization tree, not an open-ended stat grind:** survival basics → tools → smelting/materials processing → machinery → launch systems. Each tier is legible (you can name what you just unlocked and what it lets you build), and the top of the tree is the win-condition — not "hub gets bigger forever," but "hub gets you off the planet."

## LAOE blueprint extraction

Field sites hold partial blueprints/schematics from the war — this is the spinoff's live analogue to `bench.html`'s discovery tree (`P.tree[weapon]`). A blueprint find is lore-framed as literal wartime hardware recovered from the field, not an abstract slider-permutation lab.

**Relationship stays one-way:** this game's fiction explains where WARCLOCK's arsenal unlocks came from; WARCLOCK's own systems aren't touched. Bidirectional linkage (this game's extraction affecting WARCLOCK state) is not attempted — there's no concrete reason to build shared-save infrastructure for it.

## Cave systems

Some field sites have a subsurface entrance — a separate small grid entered from a point on the surface map, not a new game mode. Same extraction-run structure applies (push/bail/extract) but the palette shifts: mineral-rich salvage instead of hardware, structural-collapse hazard weighted higher, and entrenched stray AI more likely to be found here (rubble that's kept something alive and thinking, sealed off from the surface for however long time dilation has made that feel like underground).

## Multiplayer

PvE-only for the foreseeable build. Co-op is an explicit future direction (shared runs, shared hub) but not scoped — the skeleton, loop, and hub systems should be designed so co-op is a plausible later layer, not designed as solo-only in a way that forecloses it.

## Tone and aesthetic reference

Grimdark-adjacent, not horror: worn, Gothic-industrial hardware and near-reverent treatment of recovered war tech (Adeptus Mechanicus-coded — salvage isn't just loot, it's relic recovery), against the ladder of disposable-line-troop-to-elite-specialist that Astra Militarum-style forces suggest for operator progression. Visual framing takes from Zack Snyder's Rebel Moon: bleak, desaturated environments with saturated, near-sacred highlighting on weapons/tech, high-contrast comic-book staging rather than muddy realism. LAOE scorch ground should read as battle scar, not generic post-apo rust.

This is a tonal reference for art direction and UI palette choices, not a licensing/asset dependency — Forward Operator's actual designs stay original.

## Open design questions

- **Site danger model** — what "still dangerous years later" actually means mechanically (structural collapse, dormant automated defenses, LAOE-scarred terrain hazards) hasn't been designed. This replaces the old CA-diffusion "environment as encroaching front" idea, which assumed a territory-holding loop this version no longer has.
- **Run structure specifics** — site size, run length, what "pushing deeper" looks like on an iso grid, how stay-vs-extract tension is telegraphed to the player.
- **Operator progression scope** — what capability actually changes (gear tier, loadout, traversal) as blueprints and hub tiers unlock, and the earn curve for it.
- **Co-op shape** — shared runs vs. shared hub-only, session-based vs. persistent — deferred until solo loop is proven.
- **Stray AI disposition model** — the highest-design-risk new item. What actually decides friend vs. foe (approach method? resource offered? proximity/stealth? a dialogue-lite beat?), what a "friend" AI gives you afterward, and how it's told to the player without a scripted-companion system this project isn't scoped to build.
- **Survival-layer pacing** — how fast hunger/energy drain relative to run length and hub production rate; needs to create real pressure without turning into a chore loop that fights the extraction loop for attention.
- **Industrialization tree shape** — exact tier list and what each tier unlocks mechanically (new craftables? new site access? new operator capability?), and how far "off-planet" sits from a realistic build target.

## What this isn't (yet)

- Not sharing code, save schema, or `warclock_profile` with WARCLOCK.
- Not a WARCLOCK "mode" — separate project, separate repo (`mechac`, already underway).
- Not an open-ended survival-sim — the hold-territory/base-defense framing from the earlier draft of this doc is retired in favor of the extraction-run structure above.
- Not multiplayer yet — co-op is a stated future direction, not current scope.
