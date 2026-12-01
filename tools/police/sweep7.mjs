// R7, the visual sweep (VS1; the user, 13 Nov: "there should be many such visual irregularity so best to do a sweep"): each
// kind of fault the sweep found on a surface gets its check here.
//   inside   nobody stands inside a piece of furniture: a town ticked an evening and a day (and the Guild Quarter at ranks
//            F, C and S), everyone not climbing a stair, sat, abed or an animal, more than .3 of a cell into a solid cell,
//            is a fault (found: tavern patrons in a candelabra set on their spot after the room was laid, view/citymap.js)
//   warm     a fire is warmed at from a pace off: no use spot leans into a fire (found: a woman drawn in a tavern's fire pit,
//            world/uses.js useSpots)
// canary(): a walker deep in a solid cell must be caught and one against its edge not; a spot leaning into a fire caught.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'the sweep: nobody inside furniture', AT = 'src/view/citymap.js';
const BEAST = /^(dog|hen|cat|goat|pig|sheep|horse|cow|duck|goose|shorse)/;
/* the walkers well inside a solid cell (pure: walkers {id, name, x, y, ...}, d {W, block}) */
export function insideOf(walkers, d){ const out = [];
  for (const w of walkers){ if (w.seated || w.bedAt || w.inBed || w.beast || BEAST.test(w.id || '') || w.pubAct === 'up' || w.upstairs || (w.job && w.job.act === 'sleep')) continue;      /* (climbing an inn's stair, asleep up on a loft's deck: meant) */
    const fx = w.x % 1, fy = w.y % 1; if (Math.min(fx, 1 - fx, fy, 1 - fy) <= .3) continue;
    if (d.block && d.block[Math.floor(w.y)*d.W + Math.floor(w.x)]) out.push(w); }
  return out; }
const objAt = (L, x, y) => { const O = ((L.d && L.d.objs) || []).concat(L.objs || []).find(o => x >= o.x && x < o.x + (o.w || 1) && y >= o.y && y < o.y + (o.h || 1)); if (O) return O.type;
  const P = ((L.d && L.d.props) || []).find(p => Math.floor(p.x) === x && Math.floor(p.y) === y); return P ? P.type : 'something solid'; };
export async function world({quick} = {}){ const out = [], CM = await imp('src/view/citymap.js'), GU = await imp('src/sim/guild.js'), US = await imp('src/world/uses.js');
  const now0 = Date.now; Date.now = () => 1.7e12; let g; try { g = GU.newGuild(); } finally { Date.now = now0; } let n = 0, seen = 0;
  for (const place of quick ? ['greywater', 'saltmere'] : ['greywater', 'highmoor', 'saltmere', 'cinderhold', 'millbrook', 'hrimgard']){
    const c = new CM.CityMap(place); c.sync(g, new Set()); const d = c.L.d, said = new Set();
    for (let s = 0; s < 400; s++){ g.clock += 9; c.tick(g, .25); if (s % 20) continue; const ws = [...c.walkers.values()]; seen += ws.length;
      for (const w of insideOf(ws, d)){ const k = (w.name || w.id) + '@' + Math.floor(w.x) + ',' + Math.floor(w.y); if (said.has(k)) continue; said.add(k);
        out.push(F('error', NAME, `${place}: ${w.name || w.id} stood inside the ${objAt(c.L, Math.floor(w.x), Math.floor(w.y))} at (${w.x.toFixed(1)}, ${w.y.toFixed(1)}).`, AT)); } } n++; }
  // the Guild Quarter at ranks F, C and S
  const HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js');
  for (const rank of quick ? ['C'] : ['F', 'C', 'S']){ const now1 = Date.now; Date.now = () => 1.7e12; let q; try { q = GU.newGuild(); } finally { Date.now = now1; } q.realm.rank = rank; q.rank = rank;
    for (const id of Object.keys(H.ROOMS)) q.rooms[id] = Math.min(H.maxTier(id), {F: 1, C: 3, S: 5}[rank]);
    const hm = new HM.HallMap(); hm.sync(q, new Set()); const d = hm.L.d, said = new Set();
    for (let s = 0; s < 600; s++){ q.clock += 9; hm.tick(q, .25); if (s % 20) continue; const ws = [...hm.walkers.values()]; seen += ws.length;
      for (const w of insideOf(ws, d)){ const k = (w.name || w.id) + '@' + Math.floor(w.x) + ',' + Math.floor(w.y); if (said.has(k)) continue; said.add(k);
        out.push(F('error', NAME, `the Quarter at rank ${rank}: ${w.name || w.id} stood inside the ${objAt({d, objs: hm.objs}, Math.floor(w.x), Math.floor(w.y))}.`, 'src/view/hallmap.js')); } } n++; }
  // a fire warmed at from a pace off
  for (const type of ['firepit', 'campfire']){ const sp = US.useSpots ? US.useSpots({type, x: 5, y: 5, w: 1, h: 1}, () => true) : []; if (sp.some(q => q.lean)) out.push(F('error', NAME, `A ${type}'s use spot leans into the fire.`, 'src/world/uses.js useSpots')); }
  out.push(F('info', NAME, `${n} towns and Quarters ticked a day, ${seen} walkers looked at.`, AT));
  return out; }
export async function canary(){ const d = {W: 10, block: new Uint8Array(100)}; d.block[55] = 1;
  const deep = insideOf([{id: 'a', x: 5.5, y: 5.5}], d).length === 1, edge = insideOf([{id: 'b', x: 5.1, y: 5.5}], d).length === 0;
  return deep && edge; }
