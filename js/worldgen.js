// FORWARD OPERATOR — world generation
//
// Pure generation over plain arrays: no DOM, no game state, no dependencies beyond
// the constants in config.js and the TERRAIN table in data.js. Loaded before the main
// simulation script, which calls buildWorld() once at startup.
//
// Terrain is NEVER persisted — it regenerates deterministically from these fixed seeds
// on every load, which is what lets the map stay learnable across runs while the loot
// layout reseeds per deployment (see buildNodes in index.html).

/* eslint-disable no-unused-vars */
// deterministic pseudo-random terrain layout so reloads are stable for testing
function mulberry32(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// rolling height field: coarse random lattice, bilinearly interpolated, quantized —
// independent per-tile randomness (the old approach) can only ever produce scattered
// noise, never plateaus.
function buildHeights(size){
  const rand = mulberry32(2024);
  const step = 8;
  const latSize = Math.ceil(size/step) + 2;
  const lattice = [];
  for(let ly=0; ly<latSize; ly++){
    const row = [];
    for(let lx=0; lx<latSize; lx++) row.push(rand());
    lattice.push(row);
  }
  function sample(gx, gy){
    const fx = gx/step, fy = gy/step;
    const x0 = Math.floor(fx), y0 = Math.floor(fy);
    const tx = fx-x0, ty = fy-y0;
    const v00=lattice[y0][x0], v10=lattice[y0][x0+1], v01=lattice[y0+1][x0], v11=lattice[y0+1][x0+1];
    return (v00*(1-tx)+v10*tx)*(1-ty) + (v01*(1-tx)+v11*tx)*ty;
  }
  const heights = [];
  for(let gy=0; gy<size; gy++){
    const row = [];
    for(let gx=0; gx<size; gx++) row.push(Math.min(HEIGHT_MAX, Math.floor(sample(gx,gy)*(HEIGHT_MAX+1))));
    heights.push(row);
  }
  return heights;
}
// a handful of raised random-walk lines so cliffs read as escarpments to route around,
// not scattered single blocked tiles
function carveRidges(heights, size, count){
  const rand = mulberry32(3031);
  for(let i=0; i<count; i++){
    let gx = rand()*size, gy = rand()*size;
    let dir = rand()*Math.PI*2;
    const raise = 1 + (rand() < 0.4 ? 1 : 0);
    const len = 30 + Math.floor(rand()*40);
    for(let s=0; s<len; s++){
      dir += (rand()-0.5)*0.6;
      gx += Math.cos(dir); gy += Math.sin(dir);
      const ix = Math.round(gx), iy = Math.round(gy);
      for(let dy=-1; dy<=1; dy++) for(let dx=-1; dx<=1; dx++){
        const nx=ix+dx, ny=iy+dy;
        if(nx>=0 && nx<size && ny>=0 && ny<size) heights[ny][nx] = Math.max(heights[ny][nx], raise);
      }
    }
  }
}
// cellular-automaton smoothing (the CA-diffusion pattern CLAUDE.md flags as an open
// question for reuse from WARCLOCK's caStep()) — this is that reuse, and it's the
// standard fix for raw-noise-reads-as-static-on-a-tv.
function buildGroundTypes(size){
  const rand = mulberry32(4055);
  let grid = [];
  for(let gy=0; gy<size; gy++){
    const row = [];
    for(let gx=0; gx<size; gx++){
      const r = rand();
      row.push(r < 0.55 ? TERRAIN.OPEN : (r < 0.8 ? TERRAIN.SCORCH : TERRAIN.ASH));
    }
    grid.push(row);
  }
  function majority(g, gx, gy){
    const counts = {};
    for(let dy=-1; dy<=1; dy++) for(let dx=-1; dx<=1; dx++){
      const nx=gx+dx, ny=gy+dy;
      const t = (nx>=0 && nx<size && ny>=0 && ny<size) ? g[ny][nx] : TERRAIN.OPEN;
      counts[t] = (counts[t]||0) + 1;
    }
    let best = TERRAIN.OPEN, bestN = -1;
    for(const k in counts) if(counts[k] > bestN){ bestN = counts[k]; best = +k; }
    return best;
  }
  for(let pass=0; pass<4; pass++){
    const next = [];
    for(let gy=0; gy<size; gy++){
      const row = [];
      for(let gx=0; gx<size; gx++) row.push(majority(grid, gx, gy));
      next.push(row);
    }
    grid = next;
  }
  return grid;
}
// blast craters: the LAOE strike fiction made literally visible — scorched core,
// ash ring, shallow depression at the center
function carveCraters(terrain, heights, size, count){
  const rand = mulberry32(5066);
  for(let i=0; i<count; i++){
    const cx = Math.floor(rand()*size), cy = Math.floor(rand()*size);
    const r = 4 + Math.floor(rand()*5);
    for(let dy=-r; dy<=r; dy++) for(let dx=-r; dx<=r; dx++){
      const nx=cx+dx, ny=cy+dy;
      if(nx<0 || ny<0 || nx>=size || ny>=size) continue;
      const d = Math.hypot(dx,dy);
      if(d > r) continue;
      if(d < r*0.5){
        terrain[ny][nx] = TERRAIN.SCORCH;
        if(d < r*0.3) heights[ny][nx] = Math.max(0, heights[ny][nx]-1);
      } else {
        terrain[ny][nx] = TERRAIN.ASH;
      }
    }
  }
}
// wreck fields: RUBBLE core with a DEBRIS fringe. Salvage/fuel node placement already
// prefers tiles adjacent to RUBBLE, so clustering it turns scattered single pickups
// into genuine wreck caches with no change to node logic at all.
function carveWrecks(terrain, size, count){
  const rand = mulberry32(6077);
  for(let i=0; i<count; i++){
    const cx = Math.floor(rand()*size), cy = Math.floor(rand()*size);
    const r = 3 + Math.floor(rand()*3);
    for(let dy=-r-2; dy<=r+2; dy++) for(let dx=-r-2; dx<=r+2; dx++){
      const nx=cx+dx, ny=cy+dy;
      if(nx<0 || ny<0 || nx>=size || ny>=size) continue;
      const d = Math.hypot(dx,dy);
      if(d <= r && rand() < 0.6) terrain[ny][nx] = TERRAIN.RUBBLE;
      else if(d <= r+2) terrain[ny][nx] = TERRAIN.DEBRIS;
    }
  }
}
// cracked highway paths crossing the map edge-to-edge, flattened to ROAD_HEIGHT along
// their whole length so they stay fully passable to a bike that can't climb at all
function carveRoads(terrain, heights, size, count){
  const rand = mulberry32(7088);
  for(let i=0; i<count; i++){
    const horizontal = rand() < 0.5;
    let x0, y0, x1, y1;
    if(horizontal){ y0 = Math.floor(rand()*size); y1 = Math.floor(rand()*size); x0 = 0; x1 = size-1; }
    else { x0 = Math.floor(rand()*size); x1 = Math.floor(rand()*size); y0 = 0; y1 = size-1; }
    const steps = size*2;
    for(let s=0; s<=steps; s++){
      const t = s/steps;
      const gx = Math.round(x0+(x1-x0)*t), gy = Math.round(y0+(y1-y0)*t);
      for(let w=-1; w<=1; w++){
        const nx = horizontal ? gx : gx+w, ny = horizontal ? gy+w : gy;
        if(nx<0 || ny<0 || nx>=size || ny>=size) continue;
        terrain[ny][nx] = TERRAIN.ROAD;
        heights[ny][nx] = ROAD_HEIGHT;
      }
    }
  }
}
// shallow pools in local height minima
function carveWater(terrain, heights, size, count){
  const rand = mulberry32(8099);
  let placed = 0, attempts = 0;
  while(placed < count && attempts < size*size){
    attempts++;
    const gx = Math.floor(rand()*size), gy = Math.floor(rand()*size);
    if(heights[gy][gx] !== 0) continue;
    if(terrain[gy][gx] === TERRAIN.RUBBLE || terrain[gy][gx] === TERRAIN.ROAD) continue;
    const r = 1 + Math.floor(rand()*2);
    for(let dy=-r; dy<=r; dy++) for(let dx=-r; dx<=r; dx++){
      const nx=gx+dx, ny=gy+dy;
      if(nx<0 || ny<0 || nx>=size || ny>=size) continue;
      if(Math.hypot(dx,dy) > r) continue;
      if(terrain[ny][nx] === TERRAIN.RUBBLE || terrain[ny][nx] === TERRAIN.ROAD) continue;
      terrain[ny][nx] = TERRAIN.WATER;
    }
    placed++;
  }
}
function buildWorld(){
  const heights = buildHeights(GRID);
  carveRidges(heights, GRID, 5);
  const terrain = buildGroundTypes(GRID);
  carveCraters(terrain, heights, GRID, 6);
  carveWrecks(terrain, GRID, 7);
  carveRoads(terrain, heights, GRID, 3);
  carveWater(terrain, heights, GRID, 10);
  // keep the hub clear and flat so the player doesn't start boxed in
  for(let gy=HUB_LO; gy<=HUB_HI; gy++){
    for(let gx=HUB_LO; gx<=HUB_HI; gx++){
      if(terrain[gy] && terrain[gy][gx] !== undefined){ terrain[gy][gx] = TERRAIN.OPEN; heights[gy][gx] = 0; }
    }
  }
  return { terrain, heights };
}
