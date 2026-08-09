// FORWARD OPERATOR — content lookup tables
//
// Loaded after config.js, before worldgen.js and the main script. Pure data: no functions
// that touch game state, no DOM. This is the file to edit when tuning what terrain and
// nodes *are*, as opposed to how the simulation uses them.
//
// The per-terrain tables are all keyed by the numeric TERRAIN values via computed keys, so
// adding a ground type means adding one entry to TERRAIN and one row to each table below.
// Missing a table yields `undefined` at runtime rather than an error — check all of them.

/* eslint-disable no-unused-vars */

// ---------- terrain ----------
// War-leftover ground: ROAD is the fast navigational spine; OPEN is baseline; SCORCH/ASH
// are blast residue (the contamination source); DEBRIS is wreck-field fringe; WATER
// is shallow pools; RUBBLE is the only hard-blocking ground type. Height replaces
// the old CLIFF type entirely — a cliff is now a height discontinuity, not a tile flag.
const TERRAIN = { ROAD:0, OPEN:1, SCORCH:2, ASH:3, DEBRIS:4, WATER:5, RUBBLE:6 };
const TERRAIN_COLOR = {
  [TERRAIN.ROAD]:  "#2a2a24",
  [TERRAIN.OPEN]:  null, // uses the existing checkerboard fill
  [TERRAIN.SCORCH]:"#241a12",
  [TERRAIN.ASH]:   "#3a332a",
  [TERRAIN.DEBRIS]:"#332c22",
  [TERRAIN.WATER]: "#1a3a4a",
  [TERRAIN.RUBBLE]:"#3a3226"
};
// foot/bike speed multipliers and per-second stumble chance while moving on that ground
const TERRAIN_SPEED_FOOT = {
  [TERRAIN.ROAD]:1.25, [TERRAIN.OPEN]:1.0, [TERRAIN.SCORCH]:0.9, [TERRAIN.ASH]:0.7,
  [TERRAIN.DEBRIS]:0.6, [TERRAIN.WATER]:0.45, [TERRAIN.RUBBLE]:0
};
const TERRAIN_SPEED_BIKE = {
  [TERRAIN.ROAD]:3.5, [TERRAIN.OPEN]:2.2, [TERRAIN.SCORCH]:1.2, [TERRAIN.ASH]:1.2,
  [TERRAIN.DEBRIS]:0, [TERRAIN.WATER]:0, [TERRAIN.RUBBLE]:0 // debris/water: must dismount
};
const TERRAIN_STUMBLE = {
  [TERRAIN.ROAD]:0, [TERRAIN.OPEN]:0, [TERRAIN.SCORCH]:0.08, [TERRAIN.ASH]:0.12,
  [TERRAIN.DEBRIS]:0.22, [TERRAIN.WATER]:0.05, [TERRAIN.RUBBLE]:0
};

// ---------- resource nodes ----------
// Invisible until spotted. Placement is terrain-informed so the map reads as
// informative once explored: water pools near real WATER tiles, salvage and fuel
// cluster around wreckage (rubble), food avoids dead scorched ground. Counts scale
// ~4x with the map's move from 40x40 to 80x80 so node density stays similar.
const NODE = { FOOD:0, WATER:1, SALVAGE:2, FUEL:3 };
const NODE_COLOR = { [NODE.FOOD]:"#7ec850", [NODE.WATER]:"#5aa8e8", [NODE.SALVAGE]:"#e8c850", [NODE.FUEL]:"#e87c3a" };
const NODE_COUNTS = { [NODE.FOOD]:45, [NODE.WATER]:40, [NODE.SALVAGE]:45, [NODE.FUEL]:20 };
const OP_VISION = 3.5, DRONE_VISION = 7, COLLECT_RANGE = 1.2;
