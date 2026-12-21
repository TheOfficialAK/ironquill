// Camps' placement (place5, 21 Dec; the user: "All items"): the Company's camps (src/sim/scene.js 'bivouac', every kit and
// country, and the forward camp 'base') and the pieces dressed round them (src/view/campwatch.js dressRoad, another guild's
// camp across the road included), read by the open-world atlas's rows (zone 'world', src/world/placerules.js). The camps
// are laid by hand and soft (CAMP_LAY): a breach is fixed in the layout, never moved, so the check asks for none. Errors:
// a breach of a row (a fallen log with no way round it, a bedroll in front of a seat, a stool facing a fence), something
// standing on another's cell, a seat facing the side of a thing that is neither what it is sat at nor another seat (a log
// is sat from either side), and a dressing piece that breaks its row.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
export const CAMP_KITS = [{shelter: 'roll', n: 4}, {shelter: 'tarp', n: 4, cart: 'cart', mules: 1}, {shelter: 'tent', n: 6, cart: 'wagon', mules: 2, banner: true, fire: 2},
  {shelter: 'roll', n: 6, hurt: 2, banner: true}, {shelter: 'roll', n: 4, site: 0}, {shelter: 'tent', n: 4, loc: 'snow', snow: true}, {shelter: 'tent', n: 6, cart: 'wagon', banner: true, grand: true, stable: 3},
  ...['fen', 'coast', 'mountain', 'cinder'].map(loc => ({shelter: 'tarp', n: 6, cart: 'cart', mules: 1, banner: true, loc}))];
export async function world({quick} = {}){
  const out = [], SC = await imp('src/sim/scene.js'), P = await imp('src/world/place.js'), C = await imp('src/world/catalogue.js'), PR = await imp('src/world/placerules.js'), CW = await imp('src/view/campwatch.js');
  const say = (t, where, fix) => { if (out.length < 40) out.push(F('error', 'world', t, where, fix || 'Fix the camp\'s own layout in src/sim/scene.js (the camps are soft: a breach is never moved, so lay the piece where its row allows).')); };
  const seeds = quick ? [11, 4097] : [11, 4097, 77, 901, 2306], was = P.LEDGERS.on; P.LEDGERS.on = true; let camps = 0, pieces = 0, seats = 0, dressed = 0;
  try {
    const areas = [];
    for (const K of CAMP_KITS) for (const s of seeds){ const camp = {kit: {shelter: K.shelter, fire: K.fire || 1, banner: !!K.banner, cart: K.cart || null, mules: K.mules || 0, grand: !!K.grand, stable: K.stable || 0}, loc: K.loc || 'meadow', n: K.n, hurt: K.hurt || 0, site: K.site != null ? K.site : -1, snow: !!K.snow};
      areas.push({at: `the ${camp.loc} camp (${K.shelter}, ${K.n}, seed ${s})`, mk: () => SC.buildArea(s, 'bivouac', {terrain: 'grass', region: K.snow ? 'frostspine' : 'vellmarch', camp}), road: true}); }
    for (const s of seeds) areas.push({at: `the forward camp (seed ${s})`, mk: () => SC.buildArea(s, 'base', {terrain: 'grass', region: 'vellmarch'})});
    for (const A of areas){ P.LEDGERS.list.length = 0; const d = A.mk(), W = d.W, at = A.at; camps++;
      for (const l of P.LEDGERS.list) for (const b of l.breaches || []) say(`${at}: the ${b.id} at ${b.x},${b.y} breaks its atlas row (${b.why}).`, 'src/sim/scene.js');
      const owner = new Map(), things = [];
      for (const o of d.objs || []) if (!o.hung && !o.walk && PR.parts(o.type)){ const cells = []; for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) cells.push([x, y]); things.push({id: o.type, cells, f: o.face != null ? o.face : C.frontOf(o.type, o.v | 0)}); }
      for (const t0 of things){ pieces++; for (const [x, y] of t0.cells){ const k = y*W + x, o = owner.get(k); if (o && o !== t0) say(`${at}: ${t0.id} stands on ${o.id} at ${x},${y}.`, 'src/sim/scene.js'); else owner.set(k, t0); } }
      for (const t0 of things){ if (!PR.SEATY.test(t0.id) || t0.f == null || !C.DIRS[t0.f]) continue; seats++; const [dx, dy] = C.DIRS[t0.f];
        const bad = (x, y) => { const o = owner.get(y*W + x); return o && o !== t0 && !PR.FOCUSY.test(o.id) && !PR.SEATY.test(o.id) && !/cookpot|spit|well/.test(o.id) ? o : null; };
        if (/^logseat/.test(t0.id) && t0.cells.every(([x, y]) => !bad(x - dx, y - dy))) continue;
        for (const [x, y] of t0.cells){ const o = bad(x + dx, y + dy); if (o){ say(`${at}: the ${t0.id} at ${x},${y} faces the side of a ${o.id}.`, 'src/sim/scene.js', 'Turn the seat to the fire or the open ground (src/sim/scene.js).'); break; } } }
      if (A.road){ P.LEDGERS.list.length = 0; for (const rival of [false, true]) dressed += CW.dressRoad(d, at + rival, rival).length;
        for (const l of P.LEDGERS.list) for (const b of l.breaches || []) say(`${at}: the dressing's ${b.id} at ${b.x},${b.y} breaks its atlas row (${b.why}).`, 'src/view/more/camp.js', 'campDress lays through the placer with zone \'world\': refuse, never keep, a piece its row will not take.'); } }
  } finally { P.LEDGERS.on = was; }
  if (!out.length) out.push(F('info', 'world', `camps' placement: ${camps} camps, ${pieces} standing pieces, ${seats} seats, ${dressed} dressing pieces: no atlas row broken, none on another, no seat facing a thing's side.`, 'tools/police/place5.mjs'));
  return out; }
