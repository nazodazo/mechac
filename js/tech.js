// FORWARD OPERATOR — the industrialization tree
//
// Pure data. Unlock state lives in the simulation (index.html: `techDone`), not here, so
// this file stays a content definition you can rebalance without touching game logic.
//
// Shape is Dr. Stone-style: survival basics -> tools -> materials processing -> machinery
// -> launch systems, where each tier is legible (you can name what you just unlocked and
// what it lets you do) and the top of the tree is the win condition. "Grow the hub" cashes
// out concretely as "build the thing that gets you off this planet."
//
// Everything is bought with BANKED salvage, never carried inventory — the tree is the
// payoff for successful extraction, which is what makes the run loop matter.
//
// Adding a tier: add an entry here, and if it needs a mechanical effect, add one read of
// techUnlocked("id") at the relevant site in index.html. Buttons and the HUD readout are
// generated from this table, so no UI wiring is required.
//
// `label` must stay <= ~11 chars: the action-button column is 76px wide and longer labels
// wrap. `requires` is an AND across all listed ids.

/* eslint-disable no-unused-vars */

const TECH = {
  // ---------- ERA 1: survival basics ----------
  workshop: {
    era: 1, label: "WORKSHOP", blurb: "Permanent hub fire",
    cost: { salvage: 25 }, requires: []
  },
  cistern: {
    era: 1, label: "CISTERN", blurb: "Thirst drains 30% slower",
    cost: { salvage: 20, cleanWater: 8 }, requires: ["workshop"]
  },
  granary: {
    era: 1, label: "GRANARY", blurb: "Hunger drains 30% slower",
    cost: { salvage: 20, cookedFood: 8 }, requires: ["workshop"]
  },

  // ---------- ERA 2: tools ----------
  rig: {
    era: 2, label: "RIG", blurb: "+10 carry capacity",
    cost: { salvage: 40, fuel: 10 }, requires: ["workshop"]
  },
  optics: {
    era: 2, label: "OPTICS", blurb: "Operator vision +2, drone +3",
    cost: { salvage: 35 }, requires: ["workshop"]
  },
  filtration: {
    era: 2, label: "FILTRATION", blurb: "Contamination gain halved",
    cost: { salvage: 40, cleanWater: 12 }, requires: ["cistern"]
  },

  // ---------- ERA 3: materials processing ----------
  smelter: {
    era: 3, label: "SMELTER", blurb: "+1 salvage from every node",
    cost: { salvage: 80, fuel: 20 }, requires: ["rig"]
  },
  plating: {
    era: 3, label: "PLATING", blurb: "Turret damage halved",
    cost: { salvage: 70 }, requires: ["smelter"]
  },
  cells: {
    era: 3, label: "CELLS", blurb: "Drone recharges in the field",
    cost: { salvage: 60, fuel: 25 }, requires: ["optics"]
  },

  // ---------- ERA 4: machinery ----------
  autoloader: {
    era: 4, label: "AUTOLOADER", blurb: "Weapon: 2 damage, faster cycle",
    cost: { salvage: 120, fuel: 30 }, requires: ["plating"]
  },
  foundry: {
    era: 4, label: "FOUNDRY", blurb: "Extraction banks +25% salvage",
    cost: { salvage: 150, fuel: 40 }, requires: ["smelter", "granary"]
  },

  // ---------- ERA 5: launch ----------
  // The win condition. Deliberately gated behind one tier from each of the three ERA 3/4
  // branches so no single-line rush reaches it — you have to have actually built out.
  launch: {
    era: 5, label: "LAUNCH", blurb: "Leave the planet",
    cost: { salvage: 300, fuel: 100 },
    requires: ["autoloader", "foundry", "cells", "filtration"]
  }
};

// Insertion order is display order (era-ascending above), relied on by the generated
// button column and the HUD "next targets" readout.
const TECH_ORDER = Object.keys(TECH);

const ERA_NAME = {
  1: "SURVIVAL", 2: "TOOLS", 3: "MATERIALS", 4: "MACHINERY", 5: "LAUNCH"
};

// Prerequisites only — affordability is checked separately against `banked`, because the
// HUD wants to distinguish "locked" from "unlocked but can't afford yet".
function techRequirementsMet(id, done){
  return TECH[id].requires.every(r => done[r]);
}
