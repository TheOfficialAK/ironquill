// Events on water journeys (iq-m5-239): the water's own events, their scenes on a deck or a quay, and where they fall.
//   data  every water event has its scene on a deck or quay map, its slots (river, sea, landing), plain words and a tip;
//         the rate is the road's half or less; each deck map, river and sea: the only floor is the deck, the gangway and
//         the quay, every spot stands on open floor, the deck is one walkable whole, the hull inside the map
//   sim   journeys afloat played from many clocks: only the water's own events on legs afloat, at shares inside the leg
//         they fall on, a ship's only the sea's or the quay's, none at all on a journey all on foot; the road's events
//         unchanged by them (their own stream)
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const at = 'src/sim/events.js';

export async function data(){
  const out = [], E = await imp('src/sim/events.js'), SC = await imp('src/sim/scene.js'), { T } = await imp('src/sim/dungeon.js'), TP = await imp('src/view/tips.js');
  const W = E.EVENTS.filter(e => e.at === 'water'), ON = new Set(['river', 'sea', 'landing']);
  if (W.length < 8) out.push(F('error', 'water', `Only ${W.length} events on the water.`, at));
  for (const e of W){ const S = SC.SCENES[e.id];
    if (!S) out.push(F('error', 'water', `The water's event "${e.id}" has no scene.`, at));
    else if (!['riverdeck', 'shipdeck', 'quay'].includes(S.map)) out.push(F('error', 'water', `The water's event "${e.id}" plays on "${S.map}", not a deck or a quay.`, 'src/sim/scene.js'));
    if (!e.on || !e.on.length || e.on.some(o => !ON.has(o))) out.push(F('error', 'water', `The water's event "${e.id}" says nowhere it can fall (river, sea, landing).`, at));
    if (S && e.on && e.on.includes('landing') !== (S.map === 'quay')) out.push(F('error', 'water', `"${e.id}": an event on the quay plays on the quay map, one on deck on a deck.`, at));
    if (!e.cool) out.push(F('error', 'water', `"${e.id}" has no cool-down.`, at)); }
  if (!(E.WATER.perHour <= .06 && E.WATER.cap <= .6)) out.push(F('error', 'water', `The water's rate (${E.WATER.perHour} an hour, at most ${E.WATER.cap} a journey) is past half the road's.`, at));
  const tip = TP.tipOf ? TP.tipOf('waterEvents') : null; if (!tip || !tip.how) out.push(F('error', 'water', 'No tip with a HOW for the water\'s events (waterEvents).', 'src/view/tips.js'));
  for (const map of ['riverdeck', 'shipdeck', 'quay']) for (const water of ['river', 'sea']) for (const seed of [1, 77, 4021]){
    const d = SC.buildArea(seed, map, {terrain: 'farm', region: 'heartland', water}), V = d.vessel, where = `the ${map} map (${water}) #${seed}`;
    if (!V){ out.push(F('error', 'water', `${where}: no vessel.`, 'src/sim/deckmap.js')); continue; }
    if (V.x < 0 || V.y < 0 || V.x + V.w > d.W || V.y + V.h > d.H) out.push(F('error', 'water', `${where}: the hull runs past the map's edge.`, 'src/sim/deckmap.js'));
    const [x0, y0, x1, y1] = V.deck, onDeck = (x, y) => x >= x0 && x < x1 && y >= y0 && y < y1, gang = (x, y) => V.quay != null && x === V.quay && Math.abs(y + .5 - (y0 + (y1 - y0)/2)) <= 1, land = x => V.quay != null && x < V.quay;
    let n = 0; const seen = new Uint8Array(d.W*d.H), q = [];
    for (let y = 0; y < d.H; y++) for (let x = 0; x < d.W; x++){ const i = y*d.W + x; if (d.tiles[i] !== T.FLOOR) continue; n++;
      if (!onDeck(x, y) && !gang(x, y) && !land(x)) out.push(F('error', 'water', `${where}: ${x},${y} is floor out on the water.`, 'src/sim/deckmap.js')); }
    for (const [k, p] of Object.entries(d.spots)){ if (!Array.isArray(p) || typeof p[0] !== 'number') continue; const i = Math.floor(p[1])*d.W + Math.floor(p[0]);
      if (d.tiles[i] !== T.FLOOR || d.block[i]) out.push(F('error', 'water', `${where}: the spot "${k}" is not on open floor.`, 'src/sim/deckmap.js')); }
    const s0 = d.spots.start, i0 = Math.floor(s0[1])*d.W + Math.floor(s0[0]); q.push(i0); seen[i0] = 1; let reach = 0;
    while (q.length){ const i = q.pop(); reach++; const x = i % d.W, y = (i/d.W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const xx = x + dx, yy = y + dy, j = yy*d.W + xx; if (xx < 0 || yy < 0 || xx >= d.W || yy >= d.H || seen[j] || d.tiles[j] !== T.FLOOR || d.block[j]) continue; seen[j] = 1; q.push(j); } }
    let open = 0; for (let i = 0; i < d.W*d.H; i++) if (d.tiles[i] === T.FLOOR && !d.block[i]) open++;
    if (reach !== open) out.push(F('error', 'water', `${where}: ${open - reach} cells of open floor cannot be reached from where the Company starts.`, 'src/sim/deckmap.js')); }
  return out; }

export async function sim(){
  const out = [], E = await imp('src/sim/events.js'), G = await imp('src/sim/guild.js'), WID = new Set(E.EVENTS.filter(e => e.at === 'water').map(e => e.id)), SEA = new Set(E.EVENTS.filter(e => e.at === 'water' && (e.on.includes('sea') || e.on.includes('landing'))).map(e => e.id));
  const g = G.newGuild(); g.realm.seed = 9113; const party = Object.keys(g.heroes).slice(0, 4), dest = {id: 'greywater', name: 'Greywater'};
  const pts = L => Object.assign([[300, 300], [340, 310], [380, 330]], L);      // (a journey's points with its legs, as sim/company.js pathBetween gives them)
  const PATHS = {foot: pts({legs: [{mode: 'foot', t0: 0, t1: 1, l0: 0, l1: 1}], hours: 8}), river: pts({legs: [{mode: 'foot', t0: 0, t1: .2, l0: 0, l1: .2}, {mode: 'boat', t0: .2, t1: 1, l0: .2, l1: 1}], hours: 14}),
    sea: pts({legs: [{mode: 'ship', t0: 0, t1: 1, l0: 0, l1: 1}], hours: 30})};
  const got = {foot: 0, river: 0, sea: 0}, runs = 300;
  for (const [k, P] of Object.entries(PATHS)) for (let n = 0; n < runs; n++){ g.clock = 86400*3 + n*3607; g.ev = null;
    const ev = E.roadEvents(g, dest, 'out', party, P);
    for (const e of ev){ const w = WID.has(e.id);
      if (k === 'foot' && w) out.push(F('error', 'water', `A journey all on foot met "${e.id}" from the water.`, at));
      if (k === 'sea' && !w && !String(e.id).startsWith('arc:')) out.push(F('error', 'water', `A journey all at sea met the road's "${e.id}".`, at));
      if (w){ got[k]++; const L = P.legs.find(l => e.at >= l.t0 && e.at <= l.t1); if (!L || (L.mode !== 'boat' && L.mode !== 'ship')) out.push(F('error', 'water', `"${e.id}" falls at ${e.at.toFixed(2)}, not on a leg afloat.`, at));
        if (k === 'sea' && !SEA.has(e.id)) out.push(F('error', 'water', `A ship met the river's "${e.id}".`, at)); } } }
  const rate = (got.river/runs)/(14*.8 + 1.5), rateS = (got.sea/runs)/(30 + 1.5);
  if (!got.river || !got.sea) out.push(F('error', 'water', `The water's events never happened on ${!got.river ? 'a riverboat' : 'a ship'} in ${runs} journeys.`, at));
  else out.push(F('info', 'water', `Afloat: ${got.river} events in ${runs} river journeys (about ${(rate*100).toFixed(1)}% an hour), ${got.sea} in ${runs} sea journeys (about ${(rateS*100).toFixed(1)}% an hour, capped a journey).`, at));
  return out; }
