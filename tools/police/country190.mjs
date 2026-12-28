// The new country (iq-m5-187, the epic quests' E3; choice 2A: the continent grows a northern band and nothing existing
// moves). The World Builder's and the logic engine's checks on it, from the data alone (no browser):
//   hours      every older journey takes the hours, fare and legs it took before the band (a fingerprint of 793
//              journeys between the hall, the older places and the lasting sites, under four guilds' weather, stables
//              and purses: tools/police/northhours.base.json, written from the build before, refreshed 14 Dec for iq-m5-407's roadside dungeons reached from either end (none longer); tools/northhours.mjs
//              compares every pair against a whole older tree); every new way a spur off the older graph, never two
//              older nodes joined; south of the band's edge every region lookup reads only the five older regions
//   trails     on dry ground (off rivers, lakes and the sea), joined at their trailheads, walked on foot (never a
//              coach, boat or ship), slower than a road over the same ground; Karrowdeep's gates on the map, never a way
//   places     Cragfoot, Fernhythe and Larkspire laid out by the placer with their services (the world layer's
//              'places as built' checks them with every place); Larkspire in the weald style among its giant trees,
//              tree-halls, walkways, lantern posts and falls
//   hidden     Larkspire in no list a guild reads until it is reached, and in PLACES once it is
//   models     the new models in all four facings, footprints as the catalogue's, heights in people by their scale rule
//   flora      the three new countries in the one nature table, sceneFlora's land words
import { F } from './lib.mjs';
import { readFileSync } from 'node:fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const segD = (x, y, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - x1)*dx + (y - y1)*dy)/l2)); return Math.hypot(x - x1 - t*dx, y - y1 - t*dy); };

export async function country({quick} = {}){
  const out = [], W = await imp('src/sim/world.js'), R = await imp('src/sim/realm.js'), TR = await imp('src/sim/travel.js'), RL = await imp('src/sim/roadline.js'), RU = await imp('src/world/rules.js');
  // hours: the fingerprint against the build before
  try { const NH = await imp('tools/northhours.mjs'), base = JSON.parse(readFileSync(new URL('./northhours.base.json', import.meta.url), 'utf8')), now = await NH.table(new URL('../../', import.meta.url).pathname);
    const moved = Object.entries(base).filter(([k, v]) => JSON.stringify(now[k]) !== JSON.stringify(v));
    for (const [k, v] of moved.slice(0, 8)) out.push(F('error', 'world', `The journey ${k.replace('>', ' to ')} changed: ${JSON.stringify(v)} before, ${JSON.stringify(now[k])} now.`, 'tools/police/northhours.base.json', 'Nothing in the new country may change an older journey (choice 2A): keep the new ways spurs and the band\'s regions north of its edge.'));
    out.push(F(moved.length ? 'error' : 'info', 'world', `${Object.keys(base).length} older journeys compared with the build before the band: ${moved.length ? moved.length + ' moved' : 'every one unchanged (hours, fares and legs)'}.`, 'tools/northhours.mjs')); }
  catch (e){ out.push(F('error', 'police', `The journeys' fingerprint failed: ${e.message}`, String(e.stack).split('\n')[1] || '')); }
  // every new way a spur: its nodes beyond the first never on the older graph
  const old = new Set(R.ROADS.flat().concat(W.COACH_LINES.filter(l => !l.some(n => W.NORTH_NODES[n])).flat(), W.RIVERS.filter(r => !r.north).flatMap(r => r.landings), W.SEA_LANES.filter(s => !s.north).flatMap(s => s.ports)));
  /* (the north's land and places, M6.7: its own ways join each other and the older roads at their gateways by design; what
     keeps every older journey as it was there is the planner's rule that a journey between older places never takes them,
     held by tools/police/north352.mjs, so the spur rule here is the epics' older ways' only) */
  const N7 = new Set([...(W.NORTH7_ROADS || []).map(r => r.ways.join('>')), ...(W.NORTH7_TRAILS || []).map(t => t.ways.join('>'))]);
  for (const way of R.NORTH_WAYS){ if (N7.has(way.join('>'))) continue; const inOld = way.filter(n => old.has(n)), fromNorth = R.NORTH_WAYS.some(o => o !== way && o.includes(way[0]));
    if (inOld.length > 1 || (inOld.length === 1 && inOld[0] !== way[0]) || (!inOld.length && !fromNorth)) out.push(F('error', 'world', `The new way ${way.join(' > ')} joins the older roads at ${inOld.join(', ') || 'nothing'}: every new way leaves the older graph at one node, its first.`, 'src/sim/world.js NORTH_ROADS, TRAILS'));
    for (const n of way) if (!R.NODES[n]) out.push(F('error', 'world', `The new way ${way.join(' > ')} names ${n}, which is no node.`, 'src/sim/world.js NORTH_NODES')); }
  for (const rd of R.ROADS) for (const n of rd) if (W.NORTH_NODES[n]) out.push(F('error', 'world', `The older roads (sim/realm.js ROADS, which the realm's draws read) take in the new node ${n}.`, 'src/sim/realm.js ROADS'));
  // the older lands read only the older regions
  { const OLD = Object.entries(W.REGIONS).filter(([, q]) => !q.north && !q.land); let bad = 0; for (let y = 0; y <= 3400 && bad < 3; y += 50) for (let x = 0; x <= 4400; x += 50){ let best = null, bd = Infinity; for (const [k, q] of OLD){ const d = Math.hypot(x - q.at[0], y - q.at[1])/q.reach; if (d < bd){ bd = d; best = k; } }
      if (W.nearRegion(x, y) !== best){ bad++; out.push(F('error', 'world', `At ${x},${y} (south of the band's edge) the region reads ${W.nearRegion(x, y)}, where it always read ${best}.`, 'src/sim/world.js regionsAt')); } } }
  // trails: dry ground, trailheads, on foot, slower than roads
  const coastAt = RU.coastLine(W.COAST), rivers = RU.realmRivers(W.RIVERS, coastAt, R.MAP_H);
  for (const T of W.TRAILS){ for (let i = 0; i + 1 < T.ways.length; i++){ const p = RL.roadLine(T.ways[i], T.ways[i + 1]); let wet = null;
      const ends = [T.ways[i], T.ways[i + 1]].map(n => R.NODES[n]);
      for (const [x, y] of p){ if (ends.some(([ex, ey]) => Math.hypot(x - ex, y - ey) < 40)) continue;      /* (a town's own streets and bridge round its node) */ if (x > coastAt(y) - 10) wet = 'the sea'; else if (W.LAKES.some(([lx, ly, a, b]) => Math.hypot((x - lx)/a, (y - ly)/b) < 1)) wet = 'a lake';
        else for (const rv of rivers) for (let j = 0; j + 1 < rv.pts.length; j++) if (segD(x, y, ...rv.pts[j], ...rv.pts[j + 1]) < RU.riverHalfAt(rv, j)) wet = rv.name; if (wet) break; }
      if (wet) out.push(F('error', 'world', `${T.name} runs into ${wet} between ${T.ways[i]} and ${T.ways[i + 1]}.`, 'src/sim/world.js TRAILS')); }
    const g = {realm: {seed: 7, stable: 3, rank: 'C'}, clock: 75*9, gold: 900, charter: {purse: 'Arm'}}, P = TR.planTrip(g, T.ways[0], T.ways[T.ways.length - 1], true, 1);
    if (!P) out.push(F('error', 'world', `${T.name} cannot be walked from ${T.ways[0]}.`, 'sim/travel.js'));
    else if (T.moving){ /* (a moving town's track: its mooring is also a landing, so the quickest plan may take the boat, M6.7) */ }
    else { if (P.legs.some(L => L.mode !== 'foot' && L.mode !== 'camp')) out.push(F('error', 'world', `${T.name} is travelled ${P.legs.map(L => L.mode).join(', ')}: a trail is walked, never by coach, boat or ship.`, 'sim/travel.js'));
      const len = R.pathLen(T.ways.map(n => R.NODES[n])); if (!T.sled && P.hours < len/95*1.1) out.push(F('error', 'world', `${T.name} takes ${P.hours} hours with the best mounts for ${Math.round(len)} map pixels: a trail is slower than a road and no mount quickens it.`, 'sim/travel.js TRAIL_GOING')); } }
  for (const [k, id] of Object.entries(W.TRAILHEADS)){ const P = W.placeById(id); if (!P){ out.push(F('error', 'world', `The trailhead of ${k} is ${id}, which is no place.`, 'src/sim/world.js TRAILHEADS')); continue; }
    if (!R.NORTH_WAYS.some(w => w[0] === P.node || w.includes(P.node))) out.push(F('error', 'world', `${P.name}, the trailhead of ${k}, starts no trail.`, 'src/sim/world.js TRAILS')); }
  for (const [k, pt] of Object.entries(W.KARROW)) if (!R.NODES[k === 'west' ? 'k_west' : 'k_east'] || R.NODES[k === 'west' ? 'k_west' : 'k_east'] !== pt) out.push(F('error', 'world', `Karrowdeep's ${k} gate is not the node its trail climbs to.`, 'src/sim/world.js KARROW'));
  if (R.ROADS.concat(R.NORTH_WAYS).some(w => w.includes('k_west') && w.includes('k_east'))) out.push(F('error', 'world', 'A way joins Karrowdeep\'s two gates: the under-kingdom is never a way on the map.', 'src/sim/world.js'));
  // hidden until reached
  { const G = await imp('src/sim/guild.js'), CH = await imp('src/sim/changes.js'), S = await imp('src/sim/services.js'), g = G.newGuild();
    const listed = () => W.PLACES.some(p => p.id === 'larkspire');
    if (listed()) out.push(F('error', 'world', 'Larkspire is listed for a new guild: nothing may offer it, send anyone there or name it until it is reached.', 'src/sim/changes.js syncDyn'));
    if ((S.knownPlaces(g) || []).some(p => (p.id || p) === 'larkspire')) out.push(F('error', 'world', 'Larkspire is among the known places before it is reached.', 'src/sim/services.js knownPlaces'));
    g.realm.epics = {reached: {larkspire: true}}; CH.syncDyn(g); if (!listed()) out.push(F('error', 'world', 'Larkspire is not listed once reached: it is a lasting place from then on.', 'src/sim/changes.js syncDyn'));
    delete g.realm.epics; CH.syncDyn(g); if (listed()) out.push(F('error', 'world', 'Larkspire stays listed for a guild that has not reached it.', 'src/sim/changes.js syncDyn')); }
  // the places as laid out: their own things
  { const CM = await imp('src/view/citymap.js'); for (const id of ['cragfoot', 'fernhythe', 'larkspire']){ const L = CM.buildCity(id), objs = L.objs || L.d.objs || [], n = t => objs.filter(o => o.type === t).length, P = W.placeById(id) || W.HIDDEN_PLACES.find(q => q.id === id);
      for (const s of P.services) if (!L.bld.some(b => b.svc === s) && !['board'].includes(s)) out.push(F('warn', 'world', `${P.name} has no building for its ${s}.`, 'view/citymap.js'));
      if (id === 'larkspire'){ const want = {gianttree: 4, treehall: 2, lanternpost: 10, walkway: 2, waterfall: 1}; for (const [t, k] of Object.entries(want)) if (n(t) < k) out.push(F('error', 'world', `Larkspire has ${n(t)} ${t} (wants at least ${k}): the city among its giant trees, its halls, walkways, lanterns and falls.`, 'view/citymap.js weald'));
        const roofs = L.bld.filter(b => b.spec).map(b => b.spec.roofMat); if (roofs.some(r => r !== 'leafshingle')) out.push(F('error', 'world', `Larkspire has roofs not of leaf shingles: ${[...new Set(roofs)].join(', ')}.`, 'src/world/rules.js PLACE_STYLE.weald'));
        out.push(F('info', 'world', `Larkspire: ${L.bld.filter(b => b.spec).length} buildings, ${n('gianttree')} giant trees, ${n('treehall')} tree-halls, ${n('walkway')} walkway spans, ${n('lanternpost')} lantern posts, ${n('waterfall')} falls.`, 'view/citymap.js')); }
      else out.push(F('info', 'world', `${P.name}: ${L.bld.filter(b => b.spec).length} buildings (${P.services.join(', ')}).`, 'view/citymap.js')); } }
  // the models
  { const NM = await imp('tools/northmodels.mjs'), {out: bad, rows} = NM.modelFaults(); for (const b of bad) out.push(F('error', 'world', `The new country's model ${b}.`, 'src/view/propart.js', 'Build it to its scale rule and footprint.'));
    out.push(F('info', 'world', `${rows.length} new models in four facings: ${rows.map(r => r.replace(/\s+/g, ' ')).slice(0, 14).join('; ')}.`, 'tools/northmodels.mjs')); }
  // the one nature table
  for (const c of ['alpine', 'glacier', 'weald', 'under']){ const N = RU.NATURE[c]; if (!N){ out.push(F('error', 'world', `The nature table has no ${c}.`, 'src/world/rules.js NATURE')); continue; }
    const C = await imp('src/world/catalogue.js'); for (const [id] of N.trees.map(t => [RU.SPECIES[t[0]] ? RU.SPECIES[t[0]].sprite : t[0]]).concat(N.under)) if (!C.CATALOGUE[id]) out.push(F('error', 'world', `The ${c} country grows "${id}", which the catalogue does not know.`, 'src/world/rules.js NATURE')); }
  for (const land of ['fells', 'snow', 'weald', 'under']){ const f = RU.sceneFlora(land, {land: true}); if (!f || !Array.isArray(f.trees) || !Array.isArray(f.under)) out.push(F('error', 'world', `sceneFlora('${land}', {land: true}) gives nothing.`, 'src/world/rules.js sceneFlora')); }
  if (JSON.stringify(RU.sceneFlora('snow').under) === JSON.stringify(RU.sceneFlora('snow', {land: true}).under)) out.push(F('error', 'world', 'The Frostspine\'s road scenes and the high snow read the same table: a land\'s snow is the glacier\'s.', 'src/world/rules.js sceneFlora'));
  return out; }

export async function advise(){
  return [F('info', 'advise', 'The new country could take: a shepherd and his flock on the High Fells\' meadows in summer; ice-fishers\' huts out on the Rimefields\' mere in winter; deer at the Deepweald\'s edge at dusk; smoke from Fernhythe\'s charcoal clamps drifting over the trees (each the realm map\'s live layer, cosmetic).', 'view/realmmap.js')]; }
