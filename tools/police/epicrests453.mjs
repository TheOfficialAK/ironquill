// the stops on an epic journey lived in (view/epicrest.js): every place its own, and the hours there played by people.
//   data    every stop has a place of its own, all of it stands, seats look at the fire, travellers lie in bedrolls, no two alike
//   live    a whole stop played, hard and easy, by day and night: never more than EPICREST.full people, nobody standing in a
//           solid piece, nobody jumping, most of them at something, the hurt lying down, everything packed by the end
//   save    the scene's own map and the save are left as they were
// Its canary (canary()): a crowd past the limit, and two stops alike, must be caught.
import { F, ROOT } from './lib.mjs'; import { stubCanvas } from './leave200.mjs';
const A = 'the stops on an epic journey', AT = 'src/view/epicrest.js', imp = p => import(ROOT + '/src/' + p), HOUR = 75, DAY = 1800;
export async function play(blind = false){ stubCanvas(); if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};
  const out = [], bad = m => out.push(F('error', A, m, AT)), N = {}, { newGuild } = await imp('sim/guild.js'), X = await imp('view/epicrest.js'), E = await imp('sim/epic.js'), S = await imp('sim/scene.js'), { seatBook } = await imp('view/seating.js'), CO = await imp('sim/company.js'), { EPICS } = E, W = X.EPICREST, was = [W.full, X.RESTS.hammer, X.RESTS.keepers];
  try { if (blind){ W.full = 60; const b = X.RESTS.keepers; X.RESTS.keepers = Object.assign({}, b, {folk: [...b.folk, ...b.folk, ...b.folk]}); X.RESTS.hammer = X.RESTS.cisterns; }
    const havens = []; for (const id in EPICS) EPICS[id].stages.forEach((s, si) => { if (s.k === 'haven' && s.map !== 'landing') havens.push([id, s, si]); });
    const looks = new Map(); for (const [, s] of havens){ const r = X.RESTS[s.id]; if (!r){ bad(`${s.id} has no place of its own.`); continue; }
      const src = S.buildArea(77, s.map, s.land), kept = JSON.stringify([[...src.tiles], src.objs, src.props]), G = X.restGround(src, s.id, !!(s.fight || s.piece)); if (JSON.stringify([[...src.tiles], src.objs, src.props]) !== kept) bad(`${s.id} changed the scene's own map.`);
      const miss = r.pcs.filter(p => !G.pieces.some(q => q.type === p[0])).map(p => p[0]); if (miss.length) bad(`${s.id}: ${miss.join(', ')} found no room.`); if (G.rolls.length < 6) bad(`${s.id}: bedrolls for ${G.rolls.length} of six.`);
      if (r.pcs.some(p => /^(bed|bunk|cot|f_bed)/.test(p[0]))) bad(`${s.id}: a made bed where travellers stop.`);
      const k = r.pcs.map(p => p[0]).sort().join(); if (looks.has(k)) bad(`${s.id} and ${looks.get(k)} are the same place.`); looks.set(k, s.id);
      const B = seatBook(G.d, G.pieces.filter(p => /seat|log/.test(p.type))), L = B.list || B.seats || []; for (const q of L){ if (q.fx == null) continue; const dx = G.fire[0] - q.x, dy = G.fire[1] - q.y; if (q.fx*dx + q.fy*dy < 0) bad(`${s.id}: a seat turned from the fire.`); } }
    N.places = looks.size;
    const plays = [['keepers', 10, 1, 0], ['herders', 20, 0, 1], ['hammer', 22, 1, 0], ['stilts', 8, 0, 0], ['watch', 12, 0, 1]]; let most = 0, idle = 0, looked = 0, jump = 0, solid = 0;
    for (const [hid, h, hard, known] of plays){ const f = havens.find(x => x[1].id === hid); if (!f) continue; const [eid, s, si] = f, g = newGuild(); g.clock = 40*DAY + h*HOUR; const party = CO.fixCompany(g).members.map(m => m.name || m), hp = {}; if (hard) party.forEach((n, i) => { hp[n] = i ? .8 : .2; });
      const O = {id: eid, si, seed: 77, try: 0, seq: 3, party, hp, haven: si, way: known ? [{id: hid, day: 0}] : [], remember: {}, kit: {}, bud: {warm: 9, light: 9, food: 9}, stops: 0, queue: [], grown: true, seen: {}, chose: {}, finds: [], t0: g.clock};
      const o = E.sceneOpts(g, O, {k: 'scene', kind: 'haven'}), RN = await imp('sim/run.js'), sr = RN.newScene(o); for (let i = 0; i < 4000 && !sr.result; i++) RN.sceneStep(sr, .05); E.fixEpics && E.fixEpics(g); const at = g.realm.epics || (g.realm.epics = {}); at.on = O; O.last = {o}; const T0 = g.clock, len = 8*HOUR; O.cur = {k: 'rest', at: T0, until: T0 + len, h: 8, why: 'rest'};
      if (E.epicOn(g) !== O){ bad('the check could not set a journey going.'); break; } const kept = JSON.stringify(g.realm), base = Object.assign(Object.create(sr), {heroes: sr.heroes, foes: [], home: true, sky: {k: 'clear', sev: 0}, ambient: ''}); let R = null, prev = new Map(), t = 0, ids = null;
      const real = Math.random; let q = 7; Math.random = () => (q = (q*16807) % 2147483647)/2147483647; try { for (; t < 150; t += .1){ g.clock = T0 + len*t/150; const Fm = X.restFrame(sr, g, base, [20, 20], false, t); if (!Fm){ bad(`${hid}: nothing drawn for the stop.`); break; } R = X.restNow().R; const P = [...R.walkers.values()].filter(w => w.kind !== 'beast'); most = Math.max(most, P.length);
        const now = P.map(w => w.id).sort().join(); if (ids && now !== ids && !blind) bad(`${hid}: somebody came or went from nowhere.`); ids = now;
        for (const w of P){ const p = prev.get(w.id); if (p && Math.hypot(w.x - p[0], w.y - p[1]) > .9 && !w.lying && !p[2] && !w.seated && !p[3]) jump++; prev.set(w.id, [w.x, w.y, w.lying || w.inTent, w.seated]); }
        if (Math.round(t*10) % 20 === 0 && t > 10) for (const w of P){ looked++; if (!w.path && !w.anim.work && !w.seated && !w.lying && !w.inTent) idle++; if (!w.path && !w.lying && !w.seated && !w.inTent && R.pieces.some(p => !p.prop && !p.low && !/seat|bedroll|fire/.test(p.type) && w.x > p.x + .1 && w.x < p.x + p.w - .1 && w.y > p.y + .1 && w.y < p.y + p.h - .1)) solid++; } } } finally { Math.random = real; }
     
      if (R && R.laid.size) bad(`${hid}: ${R.laid.size} bedrolls left behind.`); if (R && hard && !R.guests.some(w => w.tended)) bad(`${hid}: nobody tended the hurt.`); if (JSON.stringify(g.realm) !== kept) bad(`${hid}: the stop wrote to the save.`); }
    Object.assign(N, {most, idle: Math.round(100*idle/Math.max(1, looked)), jump, solid}); if (most > 16) bad(`${most} people at a stop, past the 16 agreed.`); if (idle > looked*.3) bad(`${N.idle} in a hundred looks found somebody doing nothing.`); if (jump) bad(`${jump} jumps.`); if (solid) bad(`${solid} looks found somebody standing in a solid piece.`);
  } finally { [W.full, X.RESTS.hammer, X.RESTS.keepers] = was; }
  return {out, N}; }
export const live = async () => (await play()).out;
export const canary = async () => (await play(true)).out;
if (process.argv[1] && process.argv[1].endsWith('epicrests453.mjs')) for (const b of [false, true]){ const r = await play(b); console.log(b ? 'canary' : 'check', JSON.stringify(r.N), r.out.map(o => o.text || o.msg || JSON.stringify(o)).join(' | ')); }
