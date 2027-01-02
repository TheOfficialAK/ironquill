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
/* a garden that floats (sim/meressightmaps.js floatgardens `beds`): what grows on it goes where it goes, never in the water */
const onBed = (d, x, y) => !!(d.sight && d.sight.beds || []).some(([a, b, n]) => x >= a && x < a + n && y >= b && y < b + 3);
const LANDS = [{terrain: 'farm', region: 'vellmarch'}, {terrain: 'farm', region: 'heartland'}, {terrain: 'hills', region: 'heartland'}, {terrain: 'marsh', region: 'gloamfen'}, {terrain: 'ash', region: 'cinder'}, {terrain: 'peaks', region: 'frostspine'}, {terrain: 'forest', region: 'vellmarch'}];
const STRUCT = new Set(['landing', 'bridgestub', 'bridgewall', 'bridgedeck', 'bridgework', 'depthpost']), RUNS = /fence|wall|hedge|paling/;      // (iq-m5-216: the new span, the work in the stream, a ford's depth post)
// what stands in 3D outdoors (a cart is never a sticker beside a 3D cart): sprites of these kinds must have a model
export const MUST3D = /^(f_cart|f_wagon|f_orecart|f_hay|f_fence|f_bench|f_well|f_lamp|f_barrels|f_kegs|f_sacks|f_reeds|f_tallgrass|f_stall)/;

async function built(quick){
  const SC = await imp('src/sim/scene.js'), maps = [...new Set(Object.values(SC.SCENES).map(s => s.map))].filter(m => m !== 'bivouac'), out = [];
  if (!maps.includes('base')) maps.push('base');
  // (iq-m5-216: the ferry played at the realm map's own, its hut across the water: sim/roadcross.js sceneFerry)
  const lands = m => m === 'ferry' ? [...LANDS, ...LANDS.slice(0, 3).map(L => Object.assign({}, L, {ferry: {id: 'f9', name: 'Fenwick Ferry', river: 'the Sallow', w: 9, hut: 'far'}})), Object.assign({}, LANDS[3], {ferry: {id: 'f10', name: 'Test Ferry', river: 'the Sallow', w: 7, hut: 'near'}})] : LANDS;
  for (const m of maps) for (const [li, land] of lands(m).entries()) for (let s = 1; s <= (quick ? 1 : 3); s++){ let d = null; try { d = SC.buildArea(s*6151 + li*31, m, land); } catch (e){ out.push({m, land, s, err: e.message}); continue; } out.push({m, land, s, d}); }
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
      if (wet && !E.wet && !E.afloat && !onBed(d, x, y)) say('error', `${where}: "${p.type}" stands in the water at ${x},${y}.`);
      else if (!E.wet && E.g === 'nature' && d.bank && e < (E.tree ? 1.5 : .8)) say('error', `${where}: "${p.type}" at the water's edge (${e.toFixed(2)} from it) at ${x},${y}: ${E.tree ? 'its crown over the river' : 'in the bank'}.`);
      if (MUST3D.test(p.type) && !E.as3d) say('error', `${where}: "${p.type}" is a flat sprite where its 3D model is wanted outdoors.`, 'src/world/catalogue.js');
      if (!E.as3d && !E.in3d && E.k === 'sprite' && PA.MODELS[p.type.replace(/^f_/, '')]) say('warn', `${where}: "${p.type}" is drawn flat outdoors though a 3D "${p.type.replace(/^f_/, '')}" exists: give it as3d or say why.`, 'src/world/catalogue.js'); }
    for (const o of d.objs || []){ const E = C.entry(o.type) || {}, w = o.w || 1, h = o.h || 1;
      if (o.x < 0 || o.y < 0 || o.x + w > W || o.y + h > H){ say('error', `${where}: "${o.type}" runs past the map's edge (${o.x},${o.y} ${w}x${h}).`); continue; }
      let inW = false; for (let y = o.y; y < o.y + h; y++) for (let x = o.x; x < o.x + w; x++) if (iw(y*W + x)) inW = true;
      if (inW && !E.afloat && !STRUCT.has(o.type) && !onBed(d, o.x, o.y)) say('error', `${where}: "${o.type}" stands in the water at ${o.x},${o.y}.`);
      if (E.g === 'vehicle' && E.k !== 'model') say('error', `${where}: the vehicle "${o.type}" is not a 3D model.`);
      if (RUNS.test(o.type) && o.type !== 'citywall' && (o.x === 0 || o.y === 0 || o.x + w === W || o.y + h === H)) say('warn', `${where}: the ${o.type} at ${o.x},${o.y} runs into the map's edge and stops there.`); }
  }
  out.push(...await pieces(quick));
  return out; }

/* the crossings' proposals of iq-m5-146, built (iq-m5-216): every ferry has its hut and its two bells on dry ground off
   the road, the near bell rung (the boat waiting at the far landing until it is), the hut on the bank the realm map's
   ferry has it; every ford its depth post in the water by the stones and a wayside cross on dry ground beside the road;
   the washed-out bridge being mended has the work in the stream and its timber on the bank, the mended one a span of
   deck from stub to stub with no water on its road; and every piece a 3D model in its four facings with a catalogue entry */
async function pieces(quick){
  const out = [], C = await imp('src/world/catalogue.js'), PA = await imp('src/view/propart.js'), { T } = await imp('src/sim/dungeon.js');
  const at = 'src/sim/scene.js', seen = new Set(), say = (sev, t, w = at) => { if (seen.has(t)) return; seen.add(t); out.push(F(sev, 'crossings', t, w)); };
  for (const id of ['ferryhut', 'ferrybell', 'depthpost', 'waycross', 'bridgedeck', 'bridgework', 'banktimber']){ const E = C.entry(id);
    if (!E){ say('error', `"${id}" has no catalogue entry.`, 'src/world/catalogue.js'); continue; }
    if (E.k !== 'model' || !PA.MODELS[id]) say('error', `"${id}" is not a 3D model.`, 'src/view/propart.js');
    else for (let r = 0; r < 4; r++){ const md = PA.buildModel(id, C.faced(0, r)), [w, h] = C.footOf(id, C.faced(0, r)); if (md.w !== w || md.h !== h) say('error', `"${id}" turned ${r} is ${md.w}x${md.h}, its footprint ${w}x${h}.`, 'src/view/propart.js'); } }
  const n = {ferry: 0, ford: 0, mend: 0, mended: 0};
  for (const q of await built(quick)){ if (q.err || !q.d) continue; const d = q.d, W = d.W, where = `the ${q.m} map in ${q.land.region}/${q.land.terrain} #${q.s}${q.land.ferry ? ' (the hut ' + q.land.ferry.hut + ')' : ''}`;
    const cells = o => { const L = []; for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) L.push(y*W + x); return L; };
    const dryOf = (o, m) => cells(o).every(i => d.tiles[i] === T.FLOOR && (!d.bank || d.bank[i] >= m)), offRoad = o => cells(o).every(i => !d.road[i]);
    const of = t => (d.objs || []).filter(o => o.type === t);
    if (q.m === 'ferry'){ n.ferry++; const H = of('ferryhut'), Bl = of('ferrybell'), F_ = d.ferry || {};
      if (H.length !== 1) say('error', `${where}: ${H.length} ferryman's huts (one by a landing).`);
      if (Bl.length !== 2) say('error', `${where}: ${Bl.length} ferry bells (one at each landing).`);
      for (const o of [...H, ...Bl]){ if (!dryOf(o, o.type === 'ferryhut' ? .9 : .3)) say('error', `${where}: the ${o.type} at ${o.x},${o.y} is not on dry ground back from the water.`); if (!offRoad(o)) say('error', `${where}: the ${o.type} at ${o.x},${o.y} stands on the road.`); }
      if (!F_.call || !F_.bell || !Bl.some(o => o.live)) say('error', `${where}: no bell is rung to call the ferryman (d.ferry.call).`);
      if (H[0] && q.land.ferry){ const west = H[0].x < F_.a[0]; if (west !== (q.land.ferry.hut === 'near')) say('error', `${where}: the hut stands on the ${west ? 'near' : 'far'} bank, the realm map's ferry has it on the ${q.land.ferry.hut}.`); }
      if (q.land.ferry && F_.name !== q.land.ferry.name) say('error', `${where}: the scene's ferry is not named for the map's (${F_.name}).`); }
    if (q.m === 'ford'){ n.ford++; const P = of('depthpost'), X = of('waycross'), ford = new Set(d.ford || []);
      if (P.length !== 1) say('error', `${where}: ${P.length} depth posts at the ford (one).`);
      for (const o of P){ const i = o.y*W + o.x; if (d.tiles[i] !== T.WATER) say('error', `${where}: the depth post at ${o.x},${o.y} is not in the water.`); let nb = false; for (let dy = -3; dy <= 3; dy++) for (let dx = -2; dx <= 2; dx++) if (ford.has((o.y + dy)*W + o.x + dx)) nb = true; if (!nb) say('error', `${where}: the depth post at ${o.x},${o.y} is not by the ford's stones.`); }
      if (X.length !== 1) say('error', `${where}: ${X.length} wayside crosses at the ford (one).`);
      for (const o of X) if (!dryOf(o, .9) || !offRoad(o)) say('error', `${where}: the wayside cross at ${o.x},${o.y} is not on dry ground beside the road.`); }
    if (q.m === 'bridgemend'){ n.mend++; const Wk = of('bridgework'), Ts = of('banktimber');
      if (Wk.length !== 1) say('error', `${where}: no work in the stream while the bridge is mended.`); for (const o of Wk) if (!cells(o).some(i => d.tiles[i] === T.WATER)) say('error', `${where}: the bridge's new bent at ${o.x},${o.y} is not in the stream.`);
      for (const o of Ts) if (!dryOf(o, .9)) say('error', `${where}: the timber at ${o.x},${o.y} is not on dry ground.`); if (!Ts.length) say('warn', `${where}: no timber stacked on the bank for the mending.`);
      if (of('bridgestub').length !== 2) say('error', `${where}: the stubs are not both standing while it is mended.`); }
    if (q.m === 'newbridge'){ n.mended++; const S2 = of('bridgestub');
      if (S2.length !== 2 || S2.some(o => (C.lookOf(o.v) & 2) !== 2)) say('error', `${where}: the stubs are not mended (bridgestub look 2).`);
      if (!of('bridgedeck').length) say('error', `${where}: no new span between the stubs.`);
      for (let i = 0; i < d.road.length; i++) if (d.road[i] && d.tiles[i] === T.WATER) say('error', `${where}: the road is still in the water at ${i % W},${Math.floor(i/W)} on the mended bridge.`);
      if ((d.ford || []).length) say('error', `${where}: the ford is still used with the bridge mended.`); } }
  out.push(F('info', 'crossings', `The crossings' pieces (iq-m5-216): ferries ${n.ferry}, fords ${n.ford}, bridges being mended ${n.mend} and mended ${n.mended} built and held.`, at));
  return out; }

/* the washed-out bridge remembered, and the ferry the map's own (iq-m5-216), on the sim: a guild played some days with a
   wash-out forced on the road from the hall to Greywater; the record mended after its days; the road's events that pass
   it ('bridgemend' while it is down, then 'newbridge' once, then nothing: no bridge washes out there again); every map
   ferry met by the ferryman there under its own name, its scene's river as broad as the map's lets it be; a new guild
   (as a save from before) has no records */
export async function sim({quick} = {}){
  const out = [], at = 'src/sim/roadcross.js', RC = await imp('src/sim/roadcross.js'), EV = await imp('src/sim/events.js'), RE = await imp('src/sim/realm.js'), TR = await imp('src/sim/travel.js'), SC = await imp('src/sim/scene.js'), ST = await imp('src/world/streams.js'), { player } = await imp('tools/police/sim.mjs');
  const err = t => out.push(F('error', 'crossings', t, at));
  const {g, advance} = await player(9161); advance(RE.HOUR);
  if (RC.washouts(g).length) err('A new guild already has a washed-out bridge recorded.');
  const P = TR.planTrip(g, 'hall', 'town', false); if (!P){ err('No road from the hall to Greywater to test on.'); return out; }
  const path = Object.assign(P.pts.map(p => p.slice()), {legs: P.legs, hours: P.hours}), mid = RE.along(path, .5), party = Object.keys(g.heroes).slice(0, 4);
  const w = RC.noteWash(g, {x: mid[0], y: mid[1]}), day0 = RE.dayNo(g);
  const plan = () => { const c = EV.crossCtx(g, party, path), o = [{id: 'bridge', at: .5, mf: .5, res: {text: '', fx: {detour: 1.5}}, detour: 1.5}]; EV.placeCrossings(g, c, o, path, () => .5); return o; };
  let o = plan(); if (o.some(e => e.id === 'bridge')) err('A bridge washed out again where one is being mended.');
  if (!o.some(e => e.id === 'bridgemend')) err('The Company passing a bridge being mended does not meet it so (no "bridgemend").');
  const days = quick ? 8 : 11; for (let h = 0; h < days*24; h++) advance(RE.HOUR);
  if (RC.washState(g, w) !== 'mended') err(`The bridge washed out on day ${day0} is not mended by day ${RE.dayNo(g)} (${RC.washState(g, w)}).`);
  const met = (g.ev && g.ev.count) || {}, inPlay = w.seen != null;      // (the Company may have come that way again in play: met being mended, then crossed new)
  o = plan(); const nb = o.find(e => e.id === 'newbridge'); if (!nb && !inPlay) err('The Company passing the mended bridge does not cross it new (no "newbridge").');
  else if (nb && (!/stands again/.test(nb.res.text) || /\{near\}/.test(nb.res.text))) err(`The mended bridge's line reads badly: "${nb.res.text}".`);
  if (nb) RC.sawMended(g, nb.washKey); o = plan(); if (o.some(e => (e.id === 'newbridge' || e.id === 'bridgemend') && nb && e.washKey === nb.washKey || e.id === 'bridge' && e.wash && Math.hypot(e.wash.x - w.x, e.wash.y - w.y) < 1)) err('The mended bridge, once crossed, is met again (or washes out there again).')      /* (only this bridge: another may wash out on the road in play) */;
  for (const f of RC.washFaults(g)) err(f);
  for (const c of RC.mapFerries()){ const [a, b] = c.road.split('|'), Q = TR.planTrip(g, a, b, false); if (!Q){ err(`No road over the ferry ${c.id} to test on.`); continue; }
    const pth = Object.assign(Q.pts.map(p => p.slice()), {legs: Q.legs, hours: Q.hours});
    if (!RC.ferriesOn(g, pth).some(q => q.id === c.id)){ err(`The road ${c.road} goes over the ferry ${c.id}, but the sim does not find it on the way.`); continue; }
    const ctx = EV.crossCtx(g, party, pth), e = [{id: 'ferryman', at: .1, mf: .1, res: {text: '', fx: {}}, detour: 0}]; EV.placeCrossings(g, ctx, e, pth, () => .5);
    const N = RC.ferryName(c); if (!e[0].ferry || e[0].ferry.name !== N.name){ err(`The ferryman on ${c.road} is not played at ${N.name}.`); continue; }
    const d = SC.buildArea(4242, 'ferry', {terrain: 'marsh', region: 'gloamfen', ferry: e[0].ferry}); if (!d.stream || Math.abs(d.stream.hw - ST.ferryHw(c.w)) > 1e-6 || d.ferry.name !== N.name) err(`The scene's ferry at ${N.name} is not the map's (its name or its breadth).`); }
  if (EV.eventById('ferryman').need({ferries: []})) err('The ferryman can be met where the road has no ferry.');
  out.push(F('info', 'crossings', `The washed-out bridge on day ${day0}: mended by day ${day0 + RC.WASH.mend}, crossed new once${inPlay ? ` (in play, on day ${w.seen}; met while mended ${met.bridgemend || 0} times)` : ''}; ${RC.mapFerries().length} map ferries met under their own names.`, at));
  return out; }

/* the World Builder proposes (engines propose): what the crossings and the water would want next */
export async function advise({quick} = {}){
  const out = [], C = await imp('src/world/catalogue.js'), byMap = {};
  for (const q of await built(true)){ if (q.err || q.d.sea) continue; const d = q.d,      // (open water, a deck or Gull Rock: no banks for reeds, iq-m5-256)
    m = byMap[q.m] || (byMap[q.m] = {water: 0, reeds: 0, n: 0}); m.n++; m.water += d.tiles.reduce((a, t) => a + (t === 2), 0); m.reeds += (d.props || []).filter(p => /reeds/.test(p.type)).length; }
  const idea = t => out.push(F('idea', 'crossings', t, 'src/sim/scene.js'));
  if (byMap.ferry) idea('The ferry: a lantern on the rope post for the evening crossings, lit from dusk, and the ferryman\'s smoke and a lamp in his hut\'s window at night.');      // (the hut, the bells, the ford's depth post and cross, the bridge mended and the map's own ferry: built in iq-m5-216)
  if (byMap.newbridge) idea('The mended bridge: the realm map could show the washed-out stretch\'s works too (a gap in the road while it is out, scaffolding while it is mended), as the Treasury\'s road works are shown.');
  for (const [m, v] of Object.entries(byMap)) if (v.water/v.n > 60 && v.reeds/v.n < 4) idea(`The ${m} map has water (${Math.round(v.water/v.n)} cells) but few reeds (${(v.reeds/v.n).toFixed(1)}): reed beds, ducks on the water and a heron on the bank.`);
  if (C.entry('riverboat')) idea('The decks (iq-m5-256): gulls wheeling over a ship and settling on its yards, a towpath horse on a river\'s bank hauling a barge past, the riverboat\'s cook at a brazier on deck at dusk.');
  return out; }
