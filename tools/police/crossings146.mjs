// Crossings and the water in the road scenes, the World Builder's own checks (iq-m5-146, the user, 7 Nov: "check for any
// map irregularities, like you see the bridge is just some plank... the World Builder is not doing its job"). Every map a
// scene is played on (sim/scene.js buildArea), in every country, a few seeds each, read from the map data alone (no
// browser):
//   crossing   a road that meets water crosses it on something: a ford the road wades (d.ford), or a structure at each
//              bank (a landing stage, a bridge's stub or a bridge's sides); a ferry's map has its boat's run between its
//              two landings; nobody walks on water (a road cell in the painted river that is neither ford nor deck);
//              the road reaches both edges of the map (never a road ending in nothing)
//   water      the cells the sim calls water and the water the ground paints agree (src/world/streams.js); nothing
//              stands in the water but what belongs there (reeds, a boat, a crossing's piles by the 'crossing' reason);
//              no tree or rock at the water's edge (a crown over the river, a trunk in it)
//   models     what must stand in 3D outdoors is never a flat sprite: a vehicle, a boat, a cart, and any sprite whose
//              model twin exists (the catalogue's as3d); reeds and tall grass drawn as their 3D clumps
//   edges      nothing placed past the map's edge; a fence, a wall or a hedge that runs into the edge is noted
//   propose    what the World Builder would add next (engines propose)
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const LANDS = [{terrain: 'farm', region: 'vellmarch'}, {terrain: 'farm', region: 'heartland'}, {terrain: 'hills', region: 'heartland'}, {terrain: 'marsh', region: 'gloamfen'}, {terrain: 'ash', region: 'cinder'}, {terrain: 'peaks', region: 'frostspine'}, {terrain: 'forest', region: 'vellmarch'}];
const STRUCT = new Set(['landing', 'bridgestub', 'bridgewall']), RUNS = /fence|wall|hedge|paling/;
// what stands in 3D outdoors (a cart is never a sticker beside a 3D cart): sprites of these kinds must have a model
const MUST3D = /^(f_cart|f_wagon|f_orecart|f_hay|f_fence|f_bench|f_well|f_lamp|f_barrels|f_kegs|f_sacks|f_reeds|f_tallgrass|f_stall)/;

async function built(quick){
  const SC = await imp('src/sim/scene.js'), maps = [...new Set(Object.values(SC.SCENES).map(s => s.map))].filter(m => m !== 'bivouac'), out = [];
  if (!maps.includes('base')) maps.push('base');
  for (const m of maps) for (const [li, land] of LANDS.entries()) for (let s = 1; s <= (quick ? 1 : 3); s++){ let d = null; try { d = SC.buildArea(s*6151 + li*31, m, land); } catch (e){ out.push({m, land, s, err: e.message}); continue; } out.push({m, land, s, d}); }
  return out; }

export async function scenes({quick} = {}){
  const out = [], C = await imp('src/world/catalogue.js'), ST = await imp('src/world/streams.js'), PA = await imp('src/view/propart.js'), { T } = await imp('src/sim/dungeon.js');
  const at = 'src/sim/scene.js', seen = new Set(), say = (sev, t, w = at) => { if (seen.has(t)) return; seen.add(t); out.push(F(sev, 'crossings', t, w)); };
  for (const q of await built(quick)){
    const where = `the ${q.m} map in ${q.land.region}/${q.land.terrain} #${q.s}`;
    if (q.err){ say('error', `${where} would not build: ${q.err}`); continue; }
    const d = q.d, W = d.W, H = d.H, St = d.stream, iw = i => d.tiles[i] === T.WATER, road = d.road || new Uint8Array(W*H), ford = new Set(d.ford || []);
    const objsAt = new Map(); for (const o of d.objs || []) for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) objsAt.set(y*W + x, o);
    const near = (x, y, r, f) => { for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++){ if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const o = objsAt.get(yy*W + xx); if (o && f(o)) return o; } return null; };
    // ---- the crossing
    if (d.line){ let left = false, right = false; for (let y = 0; y < H; y++){ if (road[y*W]) left = true; if (road[y*W + W - 1]) right = true; }
      if (!left || !right) say('error', `${where}: the road does not reach both edges of the map: it ends in nothing.`); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; if (!road[i]) continue;
      if (iw(i)){ // a road cell in the water: a structure at its bank, or the ferry's run
        const run0 = x > 0 && !iw(i - 1), run1 = x < W - 1 && !iw(i + 1); if (!run0 && !run1) continue;
        if (!near(x, y, 2, o => STRUCT.has(o.type))) say('error', `${where}: the road runs into the water at ${x},${y} with nothing to cross on (no ford, landing, bridge or stub).`); }
      else if (St && !ford.has(i) && Math.abs(ST.streamS(St, x + .5, y + .5)) < St.hw - .3 && !objsAt.has(i)) say('error', `${where}: the road at ${x},${y} is in the river as painted, but neither a ford nor a deck: people would walk on the water.`); }
    if (d.crossing === 'ferry'){ const F_ = d.ferry;
      if (!F_) say('error', `${where}: a ferry's map with no ferry.`);
      else { const L = (d.objs || []).filter(o => o.type === 'landing'); if (L.length !== 2) say('error', `${where}: a ferry needs a landing on each bank (${L.length}).`);
        for (const p of [F_.a, F_.b]){ const i = Math.floor(p[1])*W + Math.floor(p[0]); if (!iw(i)) say('error', `${where}: the ferry moored at ${p.map(v => v.toFixed(1)).join(',')} is not afloat.`); }
        if (!d.spots.land || !d.spots.set) say('error', `${where}: the ferry has nowhere to board or land.`); } }
    // ---- the water: the sim's cells and the painted course agree; nothing in it but what belongs there
    if (St) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x, s = Math.abs(ST.streamS(St, x + .5, y + .5)) - St.hw;
      if (s < -.4 && d.tiles[i] === T.FLOOR && !ford.has(i) && !objsAt.has(i)) say('error', `${where}: ${x},${y} is dry ground to the sim but painted as river.`);
      if (s > .5 && iw(i)) say('error', `${where}: ${x},${y} is water to the sim but painted as dry ground.`); }
    for (const p of d.props || []){ const x = Math.floor(p.x), y = Math.floor(p.y), i = y*W + x, E = C.entry(p.type) || {};
      if (x < 0 || y < 0 || x >= W || y >= H){ say('error', `${where}: "${p.type}" stands past the map's edge (${x},${y}).`); continue; }
      const e = d.bank ? d.bank[i] : St ? Math.abs(ST.streamS(St, p.x, p.y)) - St.hw : 9, wet = iw(i) || e < 0;      // (a map from before the banks were kept: from the painted course)
      if (wet && !E.wet && !E.afloat) say('error', `${where}: "${p.type}" stands in the water at ${x},${y}.`);
      else if (!E.wet && E.g === 'nature' && d.bank && e < (E.tree ? 1.5 : .8)) say('error', `${where}: "${p.type}" at the water's edge (${e.toFixed(2)} from it) at ${x},${y}: ${E.tree ? 'its crown over the river' : 'in the bank'}.`);
      if (MUST3D.test(p.type) && !E.as3d) say('error', `${where}: "${p.type}" is a flat sprite where its 3D model is wanted outdoors.`, 'src/world/catalogue.js');
      if (!E.as3d && !E.in3d && E.k === 'sprite' && PA.MODELS[p.type.replace(/^f_/, '')]) say('warn', `${where}: "${p.type}" is drawn flat outdoors though a 3D "${p.type.replace(/^f_/, '')}" exists: give it as3d or say why.`, 'src/world/catalogue.js'); }
    for (const o of d.objs || []){ const E = C.entry(o.type) || {}, w = o.w || 1, h = o.h || 1;
      if (o.x < 0 || o.y < 0 || o.x + w > W || o.y + h > H){ say('error', `${where}: "${o.type}" runs past the map's edge (${o.x},${o.y} ${w}x${h}).`); continue; }
      let inW = false; for (let y = o.y; y < o.y + h; y++) for (let x = o.x; x < o.x + w; x++) if (iw(y*W + x)) inW = true;
      if (inW && !E.afloat && !STRUCT.has(o.type)) say('error', `${where}: "${o.type}" stands in the water at ${o.x},${o.y}.`);
      if (E.g === 'vehicle' && E.k !== 'model') say('error', `${where}: the vehicle "${o.type}" is not a 3D model.`);
      if (RUNS.test(o.type) && (o.x === 0 || o.y === 0 || o.x + w === W || o.y + h === H)) say('warn', `${where}: the ${o.type} at ${o.x},${o.y} runs into the map's edge and stops there.`); }
  }
  return out; }

/* the World Builder proposes (engines propose): what the crossings and the water would want next */
export async function advise({quick} = {}){
  const out = [], C = await imp('src/world/catalogue.js'), byMap = {};
  for (const q of await built(true)){ if (q.err || q.d.sea) continue; const d = q.d,      // (open water, a deck or Gull Rock: no banks for reeds, iq-m5-230)
    m = byMap[q.m] || (byMap[q.m] = {water: 0, reeds: 0, n: 0}); m.n++; m.water += d.tiles.reduce((a, t) => a + (t === 2), 0); m.reeds += (d.props || []).filter(p => /reeds/.test(p.type)).length; }
  const idea = t => out.push(F('idea', 'crossings', t, 'src/sim/scene.js'));
  if (byMap.ferry) idea('The ferry: a ferryman\'s hut by the west landing with a bell on a post to call him over, and a lantern on the rope post for the evening crossings.');
  if (byMap.ford) idea('The ford: a depth post beside the stones (marked in notches, the flood\'s line on it), and a wayside cross on the far bank where travellers give thanks.');
  if (byMap.bridge) idea('The washed-out bridge: carpenters at work on the stub when the Company comes back that way a week later, then a new span (a road works record like the town works).');
  for (const [m, v] of Object.entries(byMap)) if (v.water/v.n > 60 && v.reeds/v.n < 4) idea(`The ${m} map has water (${Math.round(v.water/v.n)} cells) but few reeds (${(v.reeds/v.n).toFixed(1)}): reed beds, ducks on the water and a heron on the bank.`);
  if (C.entry('riverboat')) idea('The decks (iq-m5-230): gulls wheeling over a ship and settling on its yards, a towpath horse on a river\'s bank hauling a barge past, the riverboat\'s cook at a brazier on deck at dusk.');
  if (C.entry('ferryboat')) idea('Boats on the realm map\'s rivers at the scene\'s crossing: the same ferry drawn at the map\'s own ferry when the Company is there (src/world/crossings.js), so the map and the scene agree.');
  return out; }
