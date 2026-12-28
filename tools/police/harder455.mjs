// the harder dungeons (the endgame plan's part B; src/sim/harder.js): one in each late country, a class above the high ones.
//   their floors   every stair down held by a pair of different kinds; a great hall's host drawn up in ranks, its first rank
//                  the one that meets the party, reachable, and never more of it awake at once than HARD.most
//   both sides     (459) its ranks come round the party by both sides, and nobody goes round for ever
//   their master   changes its own floor twice, and what it breaks up always leaves a way through
//   alike          the same seed lays the same floor and the same host
//   no more pay    a host shares its floor's usual pay; the high dungeons' own rate of it, never a higher one
// Its canary (canary()): a host that wakes all at once, a lone keeper, a host by one side only and a floor broken up with no way through.
import { F, ROOT } from './lib.mjs';
const A = 'the harder dungeons', imp = p => import(ROOT + '/' + p);
const CLS = ['paladin', 'ranger', 'mage', 'berserker', 'cleric', 'rogue'];
/* what is wrong in a set of facts (pure: the check and the canary share it) */
export function judge(L, awake){ const out = [];
  for (const o of L){
    if (o.pair && (o.pair.length < 2 || new Set(o.pair).size < 2)) out.push(`${o.id}: a stair down is held by ${o.pair.join(' and ') || 'nobody'}, not by two of different kinds.`);
    if (o.host && o.first === 0) out.push(`${o.id}: its host has no first rank to meet.`);
    if (o.host && !o.back) out.push(`${o.id}: its host stands in one rank, with none behind it.`);
    if (o.up > awake) out.push(`${o.id}: ${o.up} of its host awake at once, over ${awake}.`);
    if (o.sides && o.sides.size < 2) out.push(`${o.id}: its host came on by one side only, so the fight bunches into one pile.`);
    if (o.lost) out.push(`${o.id}: ${o.lost} of its host still going round after its time.`);
    if (o.near < o.wake) out.push(`${o.id}: its host is drawn up ${o.near.toFixed(1)} paces from the doorway, so the fight jams there and never reaches the hall.`);
    if (o.blind) out.push(`${o.id}: a party come in behind its host stands among the back ranks and none turns on them.`);
    if (o.same === false) out.push(`${o.id}: the same seed lays another floor.`);
    if (o.bands != null && o.bands !== 2) out.push(`${o.id}: its master changes the floor ${o.bands} times, not twice.`);
    if (o.shut) out.push(`${o.id}: its master breaks up the floor with no way through.`); }
  return out; }
export async function live(){ const { newRun, step, stageBoss } = await imp('src/sim/run.js'), { SITES } = await imp('src/sim/realm.js'), { realOpts } = await imp('tools/realopts.mjs'), { HARD } = await imp('src/sim/harder.js'), { passable, los } = await imp('src/sim/path.js');
  const L = [], sites = SITES.filter(s => s.late && s.wits >= HARD.wits), mk = (s, i) => { const seed = 7919*i + 8, o = realOpts(s, seed, i); o.big = 2; return newRun(Object.assign({seed, party: CLS.map((cls, k) => ({name: 'Hero ' + k, cls, lv: 95}))}, o)); };
  const sum = run => run.foes.map(f => [f.kind, f.x.toFixed(2), f.y.toFixed(2), f.hostW].join()).join(';'); let hosts = 0, behind = 0;
  for (const s of sites){ const sides = new Set(); let met = false;
    for (let i = 1; i <= 2; i++){ const run = mk(s, i), H = run.foes.filter(f => f.hostW != null), o = {id: s.id, pair: run.foes.filter(f => f.lt).map(f => f.kit), host: H.length, first: H.filter(f => f.hostW === 0).length, back: H.some(f => f.hostW > 0), up: 0, wake: HARD.wake, near: run.host ? Math.min(...H.map(f => Math.hypot(f.x - run.host.mouth[0], f.y - run.host.mouth[1]))) : undefined};
      if (i === 1) o.same = sum(run) === sum(mk(s, 1));
      if (H.length){ hosts++; const M = run.host.mouth, f = H.filter(q => q.hostW === 0).sort((a, b) => Math.hypot(a.x - M[0], a.y - M[1]) - Math.hypot(b.x - M[0], b.y - M[1]))[0] || H[0], D = Math.hypot(M[0] - f.x, M[1] - f.y) || 1, X = f.x + (M[0] - f.x)/D*3, Y = f.y + (M[1] - f.y)/D*3;
        run.heroes.forEach((h, k) => { h.x = h.px = X + (k % 2)*.6; h.y = h.py = Y + (k >> 1)*.5; h.hp = h.maxHp = 1e6; });      // (set down before its first rank on the doorway's side, as they come in, and kept standing, to see the ranks called)
        for (let n = 0; n < 20*50 && !run.result; n++){ step(run); met = true; for (const q of H) if (q.alive && q.wing){ sides.add(q.wing.side); if (run.t > q.wing.until + 1 && q.still === 'coming round by the side' && run.t - q.stillT < .2) o.lost = (o.lost || 0) + 1; } o.up = Math.max(o.up, H.filter(q => q.alive && q.aware).length); } }
      L.push(o); }
    if (met) L.push({id: s.id, sides});
    for (let i = 1; i <= 3; i++){ /* come in behind it, by another way: whoever stands there turns on them (458: a party walked past the back ranks of a host of forty and none looked round) */
      const run = mk(s, i), H = run.foes.filter(f => f.hostW != null), d = run.d; if (!H.length) continue; let at = null;
      for (const b of H.filter(f => f.hostW > 0)) for (let k = 0; k < 16 && !at; k++){ const x = b.x + Math.cos(k*.3927)*3, y = b.y + Math.sin(k*.3927)*3;
        if (passable(d, Math.floor(x), Math.floor(y)) && los(d, b.x, b.y, x, y) && !run.foes.some(f => f.alive && f.hostW === 0 && Math.hypot(f.x - x, f.y - y) < 6.2)) at = [x, y]; }      // (a place near its back ranks and out of its first rank's sight)
      if (!at) continue; behind++;
      for (let n = 0; n < 20*2 && !run.host.on; n++){ run.heroes.forEach((h, k) => { h.x = h.px = at[0] + (k % 2)*.2; h.y = h.py = at[1] + (k >> 1)*.2; h.hp = h.maxHp = 1e6; }); step(run); }
      L.push({id: s.id, blind: !run.host.on}); }
    const run = mk(s, 1), f = stageBoss(run, 'warden'), o = {id: s.id, bands: 0}, had = new Set(), rm = run.d.rooms[f.room];      /* (the party mended every step, never given a giant's health: a blow that goes by health would fell the master in one) */
    for (let n = 0; n < 20*60 && f.alive && !run.result; n++){ for (const h of run.heroes) if (h.alive !== false) h.hp = h.maxHp; if (n === 200) f.hp = f.maxHp*.6; if (n === 700) f.hp = Math.min(f.hp, f.maxHp*.3); step(run); if (f.mech && !had.has(f.mech.remade || 0)){ had.add(f.mech.remade || 0); if (f.mech.remade){ o.bands = f.mech.remade;
      const Z = (run.zones || []).filter(z => z.t > 0 || z.shape), wide = (rm.w >= rm.h) === (f.mech.remade === 1); for (const p of [1/3, 2/3]){ let open = false; const across = wide ? rm.h : rm.w; for (let v = 1; v < across - 1; v += .5){ const x = rm.x + (wide ? rm.w*p : v), y = rm.y + (wide ? v : rm.h*p); if (!Z.some(z => Math.hypot(z.x - x, z.y - y) < (z.r || 0) + .2)) open = true; } if (!open) o.shut = true; } } } }
    L.push(o); }
  const out = judge(L, HARD.most).map(t => F('error', A, t, 'src/sim/harder.js')); if (!hosts) out.push(F('error', A, 'no host met on any floor looked at: the check could not be set up.', 'src/sim/harder.js')); if (!behind) out.push(F('error', A, 'no floor with a place behind a host: the check could not be set up.', 'src/sim/harder.js'));
  if (!out.length) out.push(F('info', A, `${sites.length} dungeons, ${L.length} floors and masters looked at, ${hosts} hosts (${behind} come upon from behind), at most ${Math.max(...L.map(o => o.up || 0))} of one awake at once`));
  return out; }
export const canary = () => { const L = judge([{id: 'a', pair: ['sentinel'], host: 40, first: 40, back: false, up: 40, near: 2, wake: 9, sides: new Set([1]), lost: 3}, {id: 'b', bands: 1, shut: true}, {id: 'c', blind: true}], 24); return ['held by', 'one rank', 'awake at once', 'jams there', 'one side only', 'still going round', 'not twice', 'no way through', 'none turns on them'].every(w => L.some(t => t.includes(w))); };
if (process.argv[1] && process.argv[1].endsWith('harder455.mjs')) console.log('canary', canary(), (await live()).map(o => o.text || o.msg || JSON.stringify(o)).join(' | ').slice(0, 1500));
