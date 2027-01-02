/* Raids fought with their wits (the user, 29 Dec: "raids need to have smart battle AI so it not just spamming of attacks").
   A dozen kinds of raid from fixed seeds, begun as the game begins them, each played out and read the same way for both
   sides: how many go for one and the same foe, how many big skills are thrown the moment they are ready, blasts spent on
   one or two, healers and shooters left alone with a blade on them, a line kept between them and the enemy. */
import { F, ROOT } from './lib.mjs';
const NAME = 'raids fought with their wits', AT = 'src/sim/captains.js', imp = f => import((globalThis.__WITS_ROOT || ROOT) + '/src/' + f);
const CLS = ['knight', 'ranger', 'mage', 'cleric', 'paladin', 'rogue', 'berserker', 'warlock', 'bard'];
/* a guild of n heroes of one level in the gear usual at that level; a rival of m */
export async function hallOf(n, lv, s, rank = 'B'){ const G = await imp('sim/guild.js'), V = await imp('sim/vault.js'), I = await imp('sim/items.js'), {rng, hashSeed} = await imp('sim/rng.js'), S = await imp('sim/subclasses.js');
  const g = G.newGuild(), r = rng(hashSeed('witskit', s)); g.realm.seed = hashSeed('wits', s) >>> 0; g.realm.rank = rank; V.fixVault(g); for (const k of ['forge', 'armoury', 'infirmary', 'yard', 'tavern', 'archive', 'trophy']) g.rooms[k] = 3; g.rooms.vault = 3; g.rooms.barracks = 5; g.clock = 60*1200;
  for (let i = Object.keys(g.heroes).length; i < n; i++) g.heroes['Hero' + i] = {cls: CLS[i % CLS.length], lv, xp: 0, perks: [], acumen: .35 + .1*(i*7 % 6), traits: ['brave'], gear: {}, mood: 0, duty: 'party'};
  for (const h of Object.values(g.heroes)){ h.lv = lv; h.gear = I.starterKit(r, h.cls, lv, lv < 12 ? null : lv < 24 ? 'unc' : lv < 40 ? 'rare' : 'epic'); h.sub = lv >= 10 && S.SUBS_OF && S.SUBS_OF[h.cls] ? [].concat(S.SUBS_OF[h.cls])[0] : null; if (h.sub && typeof h.sub === 'object') h.sub = h.sub.id; } return g; }
const foeGuild = (m, lv) => ({id: 9001, name: 'The Test Hand', alive: true, rank: 'B', style: 'raider', banner: {cols: ['#a33', '#222']}, heroes: Array.from({length: m}, (_, i) => ({cls: CLS[i % CLS.length], lv, name: 'Raider' + i}))});
/* [name, inputs]: every kind of raid, small to large */
export async function cases(only){ const V = await imp('sim/vault.js'), MR = await imp('sim/monraid.js'), Re = await imp('sim/realm.js'), Ri = await imp('sim/rivals.js'), Wb = await imp('sim/warband.js'), out = [], want = k => !only || only.split(',').some(x => k.startsWith(x));
  await imp('sim/run.js'); const at = g => g.clock + 13*Re.HOUR;
  const start = (g, P) => { g.realm.raids.plan = Object.assign({at: at(g), seen: g.clock, tries: 0}, P); return V.raidAhead(g, at(g)); };
  for (const [k, n, m, lv, s] of [['guild small', 10, 8, 14, 1], ['guild middle', 20, 26, 28, 2], ['guild large', 34, 70, 45, 3], ['guild late', 34, 60, 70, 4]]) if (want(k)){ const g = await hallOf(n, lv, s), q = foeGuild(m, lv); g.realm.rivals = g.realm.rivals && g.realm.rivals.list ? g.realm.rivals : {list: []}; g.realm.rivals.list.push(q); out.push([k, start(g, {by: q.id, name: q.name, cols: q.banner.cols}), g]); }
  for (const [k, n, lv, s] of [['cult small', 12, 20, 5], ['cult large', 26, 50, 6]]) if (want(k)){ const g = await hallOf(n, lv, s); if (n > 20) g.realm.cult && (g.realm.cult.assaults = 6); out.push([k, start(g, {by: 'cult', cult: true, name: 'The Ashen Cult', cols: ['#7a2f2a', '#d8803a']}), g]); }
  for (const [k, n, lv, s, gr] of [['horde small', 14, 18, 7, 2], ['horde middle', 26, 36, 8, 4], ['horde large', 46, 60, 9, 6]]) if (want(k)){ const g = await hallOf(n, lv, s), L = Re.SITES.filter(z => !z.dyn && !z.north && z.grade === gr && z.node), z = L[s % L.length]; g.realm.sites[z.id] = Object.assign({state: 'charted'}, g.realm.sites[z.id], {visits: 1, last: 0});
    const day = Math.floor(at(g)/Re.DAY); out.push([k, start(g, {mon: true, harsh: true, by: 'mon', site: z.id, name: 'The horde', cols: ['#8fae5a', '#3c4a2a'], horde: MR.hordeOf(g, z, day)}), g]); }
  for (const [k, kind, n, lv, s] of [['beast', 'greymaw', 18, 34, 10]]) if (want(k)){ const g = await hallOf(n, lv, s), GB = await imp('sim/gatebeast.js'), H = MR.hordeOf(g, Re.SITES.find(z => z.grade === 4 && z.node), 1); out.push([k, start(g, {mon: true, beast: 'none', kind, by: 'mon', name: 'Greymaw', cols: ['#888', '#444'], horde: Object.assign(H, {master: 'Greymaw', lv, match: 8})})]); void GB; }
  for (const [k, seed, n] of [['our band small', 9276, 4], ['our band large', 4100, 12]]) if (want(k)){ const g = await hallOf(Math.max(n, 4), 20, seed); g.realm.seed = seed; Ri.freshRivals(g.realm); const q = g.realm.rivals.list.filter(z => z.alive && z.heroes.length >= (n > 6 ? 14 : 5))[0], I = await imp('sim/items.js'), {rng, hashSeed} = await imp('sim/rng.js'), r = rng(hashSeed('witsband', seed)), lv = Math.max(1, Math.round(Ri.avgLv(q))); for (const h of Object.values(g.heroes)){ h.lv = lv; h.gear = I.starterKit(r, h.cls, lv); }
    out.push([k, Wb.raidInputs(g, q, {names: Object.keys(g.heroes).slice(0, n)}, 3*Re.DAY + 13*Re.HOUR)]); }
  return out; }
const WIDE = new Set(['shockwave', 'splash', 'chain', 'whirl', 'multi', 'line', 'meteors', 'zone', 'vortex', 'roomshot', 'spirits', 'blast']), BLOW = new Set([...WIDE, 'strike', 'dot', 'dash', 'leapin', 'judge', 'flurry', 'bloodprice', 'hook', 'detonate']);
/* one raid played and read. Every tenth of a second or so; side 0 the hall's, side 1 the raiders' */
export const BACK = new Set(['cleric', 'mage', 'ranger', 'warlock', 'bard']);
export async function read(I, cap = 14000){ const R = await imp('sim/run.js'), {TAC} = await imp('sim/tactics.js'), run = R.newRaid(JSON.parse(JSON.stringify(I)));
  const S = [0, 1].map(() => ({pile: 0, pileN: 0, most: 0, big: 0, hasty: 0, blast: 0, thin: 0, lone: 0, back: 0, guarded: 0, heap: 0, heapN: 0}));
  const sideOf = e => run.heroes.includes(e) ? 0 : 1, up = e => e.alive !== false && !e.downed && e.hp > 0 && !e.gone && !e.fled && e.phase !== 'out' && !e.res, isBack = e => BACK.has(e.cls) || !!(e.k && e.k.proj), ready = new Map(); let n = 0, fight = 0, last = -9;
  const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), hp0 = new Map(), bigs = []; let met = null, placesN = 0, places = 0;
  while (!run.result && n++ < cap){
    const cds = new Map(); for (const e of [...run.heroes, ...run.foes]) if (e.skills) for (const q of e.skills) cds.set(e.id + ':' + sideOf(e) + ':' + q.id, q.cdT);
    R.raidStep(run);
    const A = run.heroes.filter(up), B = run.foes.filter(up), sides = [A, B];
    for (const e of [...A, ...B]){ const w = e.id + ':' + sideOf(e); if (hp0.has(w) && e.hp < hp0.get(w)) last = run.t; hp0.set(w, e.hp); }
    if (run.t - last > 1.5) continue; fight++; if (met == null && A.some(e => B.some(f => far(e, f) < 2.3))) met = run.t;
    // big blows: how long one was held once it was ready and there was somebody to use it on; one that catches three or more, or goes at a leader, had its reason at once
    for (let s = 0; s < 2; s++) for (const e of sides[s]) if (e.skills){ const near = sides[1 - s].filter(f => far(e, f) < 8);
      for (const q of e.skills){ if (!(q.cd >= TAC.bigCd) || !BLOW.has(q.kind)) continue; const id = e.id + ':' + s + ':' + q.id, was = cds.get(id); if (was == null) continue;
        if (q.cdT > was + 1){ const t0 = ready.get(id), c = e.target && up(e.target) ? e.target : e, knot = sides[1 - s].filter(f => far(c, f) < 3 || far(e, f) < 3).length; S[s].big++; bigs.push({t: run.t, x: e.x, y: e.y}); if ((t0 == null || run.t - t0 <= 1) && knot < 3 && !(c !== e && (c.kit || c.lt || c.master || c.emeritus))) S[s].hasty++; ready.delete(id); if (WIDE.has(q.kind)){ S[s].blast++; if (knot < 3) S[s].thin++; } }
        else if (q.cdT <= 0 && near.length){ if (!ready.has(id)) ready.set(id, run.t); } else if (q.cdT > 0 || !near.length) ready.delete(id); } }
    if (n % 4) continue;
    // the first minute from first contact: how many places it is fought at, seven paces and more apart (blades that have met)
    if (met != null && run.t - met < 60){ const G = []; for (const e of A) if (!isBack(e) && B.some(f => far(e, f) < 2.3)){ const g = G.filter(L => L.some(o => far(o, e) < 7)); const L = [e].concat(...g); for (const o of g) G.splice(G.indexOf(o), 1); G.push(L); } if (G.length){ placesN++; if (G.length > 1) places++; } }
    for (let s = 0; s < 2; s++){ const us = sides[s], them = sides[1 - s], eng = us.filter(e => e.target && them.includes(e.target) && far(e, e.target) < 9), by = new Map(); if (!us.length || !them.length) continue;
      for (const e of eng) by.set(e.target, (by.get(e.target) || 0) + 1);
      if (them.length >= 6 && by.size){ const [t, c] = [...by].sort((a, b) => b[1] - a[1])[0]; S[s].heapN++; if (c > 8 && !(t.kit || t.lt || t.great)) S[s].heap++; }
      const reach = them.filter(f => us.some(e => far(e, f) < 7)).length; if (eng.length >= 4 && reach >= 3){ const top = Math.max(...by.values()); S[s].pile += top/eng.length; S[s].pileN++; S[s].most = Math.max(S[s].most, top); }
      const backs = us.filter(isBack), fronts = us.filter(e => !isBack(e)), blades = them.filter(e => !isBack(e)); if (fronts.length >= 2 && blades.length >= 2) for (const e of backs){ const b = blades.filter(f => far(e, f) < 2.2); S[s].back++; if (!b.length){ if (blades.some(f => far(e, f) < 9)) S[s].guarded++; else S[s].back--; } else if (!fronts.some(f => far(f, e) < 3)) S[s].lone++; } } }
  const c = (a, b) => b ? Math.round(100*a/b) : null, side = (q, i) => ({heap: c(q.heap, q.heapN), orders: run.raid.cap ? run.raid.cap[i].orders || 0 : 0, pile: c(q.pile, q.pileN), most: q.most, hasty: c(q.hasty, q.big), big: q.big, thin: c(q.thin, q.blast), alone: c(q.lone, q.back), line: c(q.guarded, q.back)});
  const first = bigs.filter(b => met != null && b.t - met < 60), same = first.filter((b, i) => first.some((a, j) => j < i && b.t - a.t < .9 && far(a, b) < 6)).length;
  return {places: c(places, placesN), early: bigs.filter(b => met != null && b.t - met < 3).length, atonce: c(same, first.length), secs: Math.round(run.t), fight: Math.round(fight*R.DT), won: !!(run.result && run.result.won), done: !!run.result, n: [run.heroes.length, run.foes.length], us: side(S[0], 0), them: side(S[1], 1)}; }
/* what a fight slipping back into spamming looks like: [case, side, reading, the most it may be, in words]. Raids before
   29 Dec stood well past every one of these (the canary plays one) */
const BARS = [['guild large', 'them', 'heap', 58, 'of the time more than eight raiders are on one defender, though others stand'], ['guild large', 'them', 'pile', 60, 'of the raiders in the fight are on the same foe'],
  ['guild large', 'them', 'hasty', 18, 'of the big skills go the moment they are ready, for no reason'], ['guild middle', 'them', 'heap', 42, 'of the time more than eight raiders are on one defender, though others stand']];
/* and what it looks like from above in the first minute (the user judges by watching): fought at two places or more, no
   rush of big skills as the lines meet, one or two at a time at one place */
const SEEN = [['places', 35, 1, 'of the first minute is fought at two places or more, with open ground between'], ['early', 4, 0, 'big skills in the first three seconds of contact'], ['atonce', 18, 0, 'of the big skills land on top of another one']];
function judge(k, r, say){ if (k === 'guild large') for (const [w, bar, least, words] of SEEN) if (r[w] != null && (least ? r[w] < bar : r[w] > bar)) say(`${k}: ${r[w]}${w === 'early' ? '' : '%'} ${words} (${least ? 'at least' : 'at most'} ${bar}).`);
  for (const [c, side, w, most, words] of BARS) if (c === k && r[side][w] > most) say(`${k}: ${r[side][w]}% ${words} (at most ${most}%).`);
  if (!r.us.orders || !r.them.orders) say(`${k}: a side has no captain giving orders.`); }
/* the gate (29 Dec, Alastair: "heroes walking past raiders when leaving", "heroes (melee) purposely standing behind the gates"):
   nobody sets out once raiders are near or here, the next stop kept; a squad on the last of the road home strikes from
   behind; the last two raiders, shooting from outside, have a blade on them within the half minute */
export async function gate(say, bent = {}){ const V = await imp('sim/vault.js'), R = await imp('sim/run.js'), C = await imp('sim/classes.js'), GS = await imp('sim/gateshut.js'), T = await imp('sim/trip.js'), {HOUR} = await imp('sim/realm.js');
  const g = await hallOf(20, 28, 2), q = foeGuild(26, 28), old = GS.SHUT.before; (g.realm.rivals || {}).list ? g.realm.rivals.list.push(q) : g.realm.rivals = {list: [q]}; g.realm.raids.plan = {at: g.clock + HOUR, seen: g.clock, tries: 0, by: q.id, name: q.name, cols: q.banner.cols};
  if (bent.open) GS.SHUT.before = 0; for (let i = 0; i < 12; i++){ g.realm.trip = Object.assign({phase: 'home', place: 'hall'}, g.realm.trip, {readyAt: 0, restUntil: null}); T.tripStep(g); } GS.SHUT.before = old;
  if (g.realm.trip.phase !== 'home') say('The Company sets out an hour before raiders reach the gate.');
  const names = Object.keys(g.heroes).filter(n => /^Hero1\d$/.test(n)).slice(0, 4), at = g.clock + 13*HOUR; g.realm.trip = {phase: 'home', place: 'hall', party: []}; (g.squads = g.squads || {}).list = [{id: 1, name: 'The Test Watch', members: names, trip: {phase: 'back', party: names, recalled: true, turn: at - HOUR, end: at + 20, start: 0}}]; g.realm.raids.plan.at = at;
  const I = V.raidAhead(g, at), out = new Set((await imp('sim/company.js')).awayNames(g)), late = (I.late || []).find(p => p.name === 'The Test Watch'); if (!late || late.heroes.length !== 4 || names.some(n => !out.has(n))) say('A squad on the last of the road home is not coming up it behind the raiders.');
  else { I.defenders = I.defenders.filter(d => !out.has(d.name)); if (bent.never) delete I.late; const run = R.newRaid(JSON.parse(JSON.stringify(I))); let seen = null, hit = false; while (!run.result && run.t < 160){ R.raidStep(run); for (const h of run.heroes) if (h.late){ if (seen == null) seen = [run.t, h.y]; if (h.target) hit = true; } }
    if (!seen || seen[0] < 19 || seen[1] < run.d.raid.gate.y || !hit) say('A squad home in the middle of a raid does not come at the raiders from the road.'); }
  const [[, J]] = await cases('guild small'), run = R.newRaid(JSON.parse(JSON.stringify(J))), G = run.d.raid.gate, gx = G.x + G.w/2; while (run.t < 6) R.raidStep(run); const L = run.foes.filter(f => f.alive), keep = L.filter(f => C.isBack(f)).slice(0, 2); for (const f of L) if (!keep.includes(f)){ f.hp = 0; f.alive = false; }
  let met = false; while (!run.result && run.t < 46 && !met && !bent.stay){ keep.forEach((f, i) => { f.x = gx + i*1.6; f.y = G.y + 2.5; f.hp = Math.max(f.hp, f.maxHp*.5); }); R.raidStep(run); met = run.heroes.some(h => !h.downed && !h.res && C.isFront(h) && keep.some(f => Math.hypot(h.x - f.x, h.y - f.y) < 2)); }
  if (!met) say('Two raiders shoot from outside the gate and no blade of the hall goes out to them.'); }
/* 2 Jan, the user, of a small raid: "the melee group went out but rushed past the raiders.. lol": how often one of the hall's
   own, outside the gate, comes within two paces of a raider who still stands, neither stops to strike nor makes for them, and
   runs on three paces and more */
export async function ranPast(I, cap = 1600){ const R = await imp('sim/run.js'), run = R.newRaid(JSON.parse(JSON.stringify(I))), G = run.d.raid.gate, W = new Map(), up = u => u.alive !== false && !u.downed && u.hp > 0 && !u.res && !u.safe && !u.gone; let n = 0;
  for (let k = 0; !run.result && k < cap; k++){ R.raidStep(run); if (k % 2) continue;
    for (const u of run.heroes) if (up(u) && u.y > G.y + .5 && u.x < run.d.raid.zoneX) for (const f of run.foes) if (up(f)){ const d = Math.hypot(u.x - f.x, u.y - f.y), i = u.id + ':' + f.id, w = W.get(i);
      if (u.target === f && d < 3 || u.anim.atk > 0 || u.anim.cast > 0 || u.stunT > run.t) W.delete(i);
      else if (!w){ if (d < 2 && Math.hypot(u.x - u.px, u.y - u.py) > .06) W.set(i, {x: u.x, y: u.y, t: run.t}); }
      else if (d > 4){ W.delete(i); if (Math.hypot(u.x - w.x, u.y - w.y) > 3 && run.t - w.t < 4) n++; } } }
  return n; }
/* and "also too many heroes called back": a squad called home stands beside those at home, never in the place of one sent to the shelter */
const few = async s => { const [[, I]] = await cases('guild middle'); return Object.assign(I, {raiders: I.raiders.slice(0, 4), seed: (I.seed + s*991 + 4) >>> 0, late: null, riders: null}); };
export async function called(say, bent = {}){ const {HOUR, gradeOfLevel, capRarity} = await imp('sim/realm.js'), RC = await imp('sim/raidcall.js'), V = await imp('sim/vault.js'), {lootKit} = await imp('sim/items.js'), {rng} = await imp('sim/rng.js'), r = rng(5), g = await hallOf(40, 30, 1, 'C');
  const N = Object.keys(g.heroes), foe = ['knight', 'cleric', 'ranger', 'berserker', 'mage', 'rogue', 'paladin', 'warlock']; N.forEach(n => { const h = g.heroes[n]; h.gear = lootKit(r, h.cls, h.lv, gradeOfLevel(h.lv), capRarity); });
  g.realm.rivals = {list: [{id: 9001, name: 'The Test Hand', alive: true, rank: 'C', style: 'raider', banner: {cols: ['#a33', '#222']}, grudge: 0, rep: 0, heroes: Array.from({length: 14}, (_, k) => ({name: 'Foe' + k, cls: foe[k % 8], lv: 33 - Math.floor(k/4)}))}]};
  (await imp('sim/company.js')).fixCompany(g).members = N.slice(0, 4); g.squads = {list: [], n: 0}; for (let k = 4; k + 5 <= 34; k += 5) g.squads.list.push({id: k, name: 'Squad ' + k, members: N.slice(k, k + 5), lead: N[k], trip: null, order: null});
  const P = g.realm.raids.plan = {at: g.clock + 13*HOUR, seen: g.clock, tries: 0, by: 9001, name: 'The Test Hand', cols: ['#a33', '#222']}, out = RC.raidCall(g, P, () => {}), come = new Set(out.called.flatMap(c => g.squads.list.find(q => q.id === c.id).members));
  if (!out.called.length) return say('The Steward calls nobody home though those at the hall are far too few.');
  const D = V.raidDefenders(g, 13, N.slice(0, 4).concat(g.squads.list.flatMap(q => q.members).filter(n => !come.has(n))), 1, [], bent.shelter ? null : P.hands);
  if (D.some(d => d.res)) say('Heroes at home go to the shelter while a squad called home stands in their place.'); }
export async function sim(){ const out = [], say = m => out.push(F('error', NAME, m, AT)); await gate(say); await called(say); { let n = 0; for (const s of [0, 1]) n += await ranPast(await few(s)); if (n > 1) say(`Blades sent out of the gate run past a raider who stands beside them (${n} times).`); }
  for (const [k, I] of await cases()) if (!(I.wits > 1)) say(`${k}: this raid begins without its captains.`);
  for (const [k, I] of await cases('guild middle,guild large')) judge(k, await read(I, 5000), say);
  out.push(F('info', NAME, 'Raids of every kind begin with captains; targets shared out, big skills kept for a reason.', AT)); return out; }
export async function canary(){ const why = [], [[k, I]] = await cases('guild large'); delete I.wits; judge(k, await read(I, 5000), m => why.push(m)); await gate(m => why.push(m), {open: true, never: true, stay: true}); await called(m => why.push(m), {shelter: true}); { let n = 0; for (const s of [0, 1]) n += await ranPast(Object.assign(await few(s), {wits: 1})); if (n > 1) why.push('Blades run past a raider.'); }
  return ['run past', 'stands in their place', 'sets out an hour', 'middle of a raid', 'no blade of the hall', 'more than eight', 'same foe', 'big skills go', 'no captain', 'two places', 'three seconds', 'on top of another'].every(w => why.some(m => m.includes(w))) ? null : 'A raid fought the old way, all on one and every big skill at once, passes the check: ' + why.join(' '); }
if (process.argv[1] && process.argv[1].endsWith('raidwits.mjs')){ if (process.argv[2] === 'check'){ for (const f of await sim()) console.log(JSON.stringify(f)); } else if (process.argv[2] === 'canary') console.log('canary:', await canary() || 'caught'); else for (const [k, I] of await cases(process.argv[2])){ const t = Date.now(), r = await read(I); console.log(k.padEnd(15), JSON.stringify(r), Date.now() - t + 'ms'); } }
