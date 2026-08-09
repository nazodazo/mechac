// FORWARD OPERATOR — grid geometry and world constants
//
// Loaded FIRST. Everything else (data.js, worldgen.js, tech.js, index.html) reads these,
// so nothing in here may reference anything defined elsewhere.
//
// These are the "shape of the world" numbers. Balance tuning that belongs to a specific
// system (survival decay rates, fire burn time, turret cooldowns) still lives beside that
// system in index.html — only genuinely cross-cutting constants belong here.

/* eslint-disable no-unused-vars */

// ---------- iso grid ----------
const TILE_W = 64, TILE_H = 32; // diamond footprint
const GRID = 80; // GRID x GRID map

// ---------- the hub ----------
// A fixed 9x9 box around map center, flattened and cleared by buildWorld() (worldgen.js)
// and excluded from resource-node placement (buildNodes, index.html). Both of those read
// HUB_LO/HUB_HI directly — if this box ever moves, terrain flattening and node exclusion
// must not be allowed to disagree, which is why the bounds live in exactly one place.
// Offset +6/-2 (not centered), a holdover from when a placeholder target sat just past center.
const HUB_LO = Math.floor(GRID/2)-2, HUB_HI = Math.floor(GRID/2)+6;
const HUB_CX = GRID/2, HUB_CY = GRID/2;
function inHub(gx, gy){ return gx>=HUB_LO && gx<=HUB_HI && gy>=HUB_LO && gy<=HUB_HI; }

// ---------- elevation ----------
const HEIGHT_LIFT = 11; // px raised per height level
const HEIGHT_MAX = 3;
const ROAD_HEIGHT = 1; // roads are flattened to one fixed level so they stay fully ridable
