// Furniture that spans cells (U9 in R1; the user: "if it's a seat it should be a bench, not 2 single chairs; if a counter
// should be continuous it should be, not multiple cubes of table"). Every surface the World Builder furnishes is built and
// searched for a straight line of two or more of the same one-cell seat, table, counter, desk or bookcase where a long
// piece exists for it (src/world/place.js SPAN): such a line is laid again as long pieces by the placer's longest fit
// (spanRuns), so any left is a fault. Left apart on purpose, with their reasons:
//   - chairs and settles facing each other across a table, or back to back at two tables: two seats, not a bench (only
//     seats side by side facing the same way make a bench)
//   - stools along a bar: a bar has stools (the plan, section 6)
//   - barrels, kegs, crates and sacks, beds and bunks, anvils: real separate things, never in SPAN
// Surfaces: every lasting town and city, the Guild Quarter at ranks F, C and S, every road scene and camp in five countries.
// canary(): a bar of three counter cubes and two chairs side by side must be caught, two chairs back to back must not.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'furniture that spans cells', AT = 'src/world/place.js';

/* the lines among a surface's one-cell pieces (pure: each {t, f, x, y}, f the facing or null) */
export function spanFaults(items, name, SPAN, SEATED){ const out = [], at = new Map();
  for (const q of items) if (SPAN[q.t]) at.set(q.x + ',' + q.y, q);
  const D = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  for (const [dx, dy] of [[1, 0], [0, 1]]) for (const q of at.values()){
    const same = e => e && e.t === q.t && e.f === q.f && (!SEATED.has(q.t) || (q.f != null && (dx ? D[q.f][0] === 0 : D[q.f][1] === 0)));
    if (!same(q) || same(at.get((q.x - dx) + ',' + (q.y - dy)))) continue; let n = 1; while (same(at.get((q.x + dx*n) + ',' + (q.y + dy*n)))) n++;
    if (n >= 2) out.push(F('error', NAME, `${name}: ${n} one-cell ${q.t} in a line from (${q.x}, ${q.y}) ${dx ? 'along x' : 'along y'}; lay it as one long piece (world/place.js spanRuns).`, AT)); }
  return out; }
/* (a desk and its chair kept single on purpose, each sat at facing its room's door: nospan, view/hallmap.js deskChairs) */
const itemsOf = (props, objs, C) => { const L = [];
  for (const p of props || []) if (!p.r3 && !p.nospan) L.push({t: p.type, f: p.face != null ? p.face : null, x: Math.floor(p.x), y: Math.floor(p.y)});
  for (const o of objs || []) if ((o.w || 1) === 1 && (o.h || 1) === 1 && !o.nospan) L.push({t: o.type, f: C.frontOf(o.type, o.v), x: o.x, y: o.y});
  return L; };

export async function world({quick} = {}){ const out = [], PL = await imp('src/world/place.js'), C = await imp('src/world/catalogue.js'), SEATED = new Set(['chair', 'settle']);
  const CM = await imp('src/view/citymap.js'), HM = await imp('src/view/hallmap.js'), GU = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), W = await imp('src/sim/world.js');
  const now0 = Date.now; Date.now = () => 1.7e12; let n = 0, laid = 0;
  try { const g = GU.newGuild(), ids = W.PLACES.filter(p => !p.dyn && !p.hid).map(p => p.id);
    for (const id of quick ? ids.slice(0, 6) : ids){ let c; try { c = new CM.CityMap(id); c.sync(g, new Set()); } catch (e){ out.push(F('error', NAME, `Could not build ${id}: ${e.message}`, 'src/view/citymap.js')); continue; }
      const objs = (c.L.d.objs || []).concat(c.L.objs || []); laid += objs.filter(o => /^(backbench|pew|logseat|barcounter|shopcounter|countdesk|bookcase|feastbench|feasttable)\d/.test(o.type)).length;
      out.push(...spanFaults(itemsOf(c.L.d.props, objs, C), id, PL.SPAN, SEATED)); n++; }
    for (const rank of ['F', 'C', 'S']){ const g2 = GU.newGuild(); g2.realm.rank = rank; g2.rank = rank; for (const id of Object.keys(H.ROOMS)) g2.rooms[id] = {F: 1, C: 3, S: 5}[rank] > H.maxTier(id) ? H.maxTier(id) : {F: 1, C: 3, S: 5}[rank];
      const hm = new HM.HallMap(); hm.sync(g2, new Set()); out.push(...spanFaults(itemsOf(hm.L.d.props, (hm.L.d.objs || []).concat(hm.objs || []), C), `the Quarter at rank ${rank}`, PL.SPAN, SEATED)); n++; }
    // the road scenes and the camps (sim/scene.js buildArea): every map in five countries, two seeds
    const SC = await imp('src/sim/scene.js'), maps = [...new Set(Object.values(SC.SCENES).map(q => q.map))]; if (!maps.includes('base')) maps.push('base'); if (!maps.includes('bivouac')) maps.push('bivouac');
    const LANDS = [{terrain: 'farm', region: 'vellmarch'}, {terrain: 'marsh', region: 'gloamfen'}, {terrain: 'ash', region: 'cinder'}, {terrain: 'peaks', region: 'frostspine'}, {terrain: 'wood', region: 'heartland'}];
    for (const m of maps) for (const land of LANDS) for (const sd of quick ? [1] : [1, 2]){ let d; try { d = SC.buildArea(sd*7331 + m.length*17, m, land); } catch (e){ continue; } if (!d) continue;
      out.push(...spanFaults(itemsOf(d.props, d.objs, C), `the ${m} scene (${land.region})`, PL.SPAN, SEATED)); n++; } }
  finally { Date.now = now0; }
  out.push(F('info', NAME, `${n} surfaces built and searched; ${laid} long pieces laid in the towns.`, AT));
  return out; }

export async function canary(){ const PL = await imp('src/world/place.js'), SEATED = new Set(['chair', 'settle']);
  const bar = spanFaults([0, 1, 2].map(k => ({t: 'counter', f: null, x: 10 + k, y: 4})), 'a canary', PL.SPAN, SEATED).length > 0;
  const side = spanFaults([{t: 'chair', f: 0, x: 3, y: 3}, {t: 'chair', f: 0, x: 4, y: 3}], 'a canary', PL.SPAN, SEATED).length > 0;
  const back = spanFaults([{t: 'chair', f: 3, x: 3, y: 3}, {t: 'chair', f: 1, x: 4, y: 3}], 'a canary', PL.SPAN, SEATED).length === 0;
  return bar && side && back; }
