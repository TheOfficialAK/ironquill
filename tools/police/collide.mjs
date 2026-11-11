// Bodies take up space (iq-m5-065b, the user, 1 Nov: "prevent units from clipping into each other meaning, they can't
// walk through each other and would essentially block a path, but have the AI intelligently move themselves out of the
// way to prevent stuck"). The policing's live pass: real contracts at several grades, quest dungeons, every road scene,
// a raid on the hall, and a town's and the Guild Quarter's crowds, watched tick by tick:
//   - overlap: two bodies further into each other than TOL (sim/bodies.js bodyR, the squeeze of two friends passing
//     counted) for more than HOLD seconds running, outside the last resort's moment (a unit held too long walking
//     through), fails;
//   - stuck: a unit held up by bodies (its step cut, sim/run.js bkT) for more than STUCK seconds out of a fight, or
//     FIGHT seconds in one, fails (the last resort should have freed it long before);
//   - the last resort's count is reported (it should be rare: most give-way is a step aside or a squeeze).
// Run on its own: node tools/police/collide.mjs [n]
import { F } from './lib.mjs';
import { setupFail } from './honest.mjs';      /* a check that cannot set up its case fails (iq-m5-213) */
const imp = p => import(new URL('../../' + p, import.meta.url));
export const TOL = .12, HOLD = .6, STUCK = 7, FIGHT = 16;

/* the sim's bodies, by the rule written in sim/run.js bodyList (kept separate, so a slip there shows here) */
function bodiesOf(run){
  const L = [];
  for (const h of run.heroes) if (h.alive && !h.downed && !h.leap) L.push(h);
  for (const f of run.foes) if (f.alive && !f.hidden && f.kind !== 'cage' && !f.fled) L.push(f);
  const C = run.qnpc; if (C && !C.downed && C.st !== 'caged' && C.alive !== false) L.push(C);
  for (const w of run.npcs || []) if (w.alive && !w.downed && !w.ghost) L.push(w);
  for (const w of run.strangers || []) if (w.alive && !w.downed) L.push(w);
  return L;
}
/* watch one sim run (a contract, a scene or a raid) to its end with stepFn; what it saw */
export async function watchSim(run, stepFn, o){
  const B = await imp('src/sim/bodies.js'), DT = .05, held = new Map(), stuckSeen = new Set(), bad = [], cap = (o && o.cap) || 9000;
  let worst = 0, ticks = 0, pairs = 0;
  while (!run.result && run.t < cap){ stepFn(run); ticks++;
    if (run.fade > 0){ held.clear(); continue; }      // (the fade down a stair: nobody moves, the next floor sets them out anew; iq-m5-079's longer floors caught a hero walking through the escort just then)
    const L = bodiesOf(run), now = new Set();
    for (let i = 0; i < L.length; i++){ const a = L[i];
      for (let j = i + 1; j < L.length; j++){ const b = L[j]; if (a.thruT > run.t || b.thruT > run.t) continue;
        const sq = (a.sqz && a.sqz.id === b.id && a.sqz.until > run.t) || (b.sqz && b.sqz.id === a.id && b.sqz.until > run.t);
        const min = (B.bodyR(a) + B.bodyR(b))*(sq ? B.BODY.squeeze : 1), dx = a.x - b.x, dy = a.y - b.y;
        if (dx > min || dx < -min || dy > min || dy < -min) continue;
        const deep = min - Math.hypot(dx, dy); if (deep <= TOL) continue;
        const k = a.id + ':' + b.id; now.add(k); const t = (held.get(k) || 0) + DT; held.set(k, t); worst = Math.max(worst, t);
        if (t > HOLD && t - DT <= HOLD){ pairs++; bad.push({kind: 'overlap', a: a.name || a.kind || a.id, b: b.name || b.kind || b.id, deep: +deep.toFixed(2), at: +run.t.toFixed(1), x: +a.x.toFixed(1), y: +a.y.toFixed(1)}); } } }
    for (const k of [...held.keys()]) if (!now.has(k)) held.delete(k);
    const fight = run.inFight || (run.scene && run.scene.phase === 'fight') || !!run.raid;
    for (const e of L){ const lim = fight ? FIGHT : STUCK; if ((e.bkT || 0) > lim && e.bkTick >= run.tick - 1){ const k = e.id + '@' + Math.floor(run.t/30); if (!stuckSeen.has(k)){ stuckSeen.add(k); bad.push({kind: 'stuck', a: e.name || e.kind || e.id, t: +e.bkT.toFixed(1), at: +run.t.toFixed(1), x: +e.x.toFixed(1), y: +e.y.toFixed(1), fight}); } } }
  }
  return {bad, worst, ticks, thru: (run.stats && run.stats.thru) || 0, swaps: (run.stats && run.stats.swaps) || 0, done: !!run.result, won: run.result && run.result.won};
}

/* the view's crowds: a town and the Guild Quarter ticked headless (their own clocks), the walkers in view measured */
export async function watchView(map, g, secs, near, sync){
  const B = await imp('src/sim/bodies.js'), C = await imp('src/view/crowd.js'), dt = 1/30, held = new Map(), bad = []; let worst = 0, n = 0, moved = 0;
  const fixed = C.fixedOf, stuck = new Map();
  for (let i = 0; i < secs/dt; i++){ if (sync) sync(); map.tick(g, dt);
    const L = [...map.walkers.values()].filter(w => !w.away && !w.downed && !w.outOfTown && !w.dead && !w.ghost && (!near || near(w)));
    n += L.length; const now = new Set();
    for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++){ const p = L[a], q = L[b]; if ((fixed(p) || p.cart) && (fixed(q) || q.cart)) continue; if (p._thru > 0 || q._thru > 0) continue;
      const sq = (p._sqT > 0 && p._sq === q) || (q._sqT > 0 && q._sq === p), min = (B.bodyR(p) + B.bodyR(q))*(sq ? B.BODY.squeeze : 1), dx = p.x - q.x, dy = p.y - q.y; if (dx > min || dx < -min || dy > min || dy < -min) continue;
      const deep = min - Math.hypot(dx, dy); if (deep <= TOL) continue;
      const k = p.id + ':' + q.id; now.add(k); const t = (held.get(k) || 0) + dt; held.set(k, t); worst = Math.max(worst, t);
      if (t > HOLD && t - dt <= HOLD) bad.push({kind: 'overlap', a: p.id, b: q.id, deep: +deep.toFixed(2), x: +p.x.toFixed(1), y: +p.y.toFixed(1)}); }
    for (const k of [...held.keys()]) if (!now.has(k)) held.delete(k);
    for (const w of L){ if (Math.abs(w.x - w.px) + Math.abs(w.y - w.py) > 1e-4) moved++; const s = (w._bkT || 0); if (s > 3 && !stuck.has(w.id)){ stuck.set(w.id, 1); bad.push({kind: 'stuck', a: w.id, t: +s.toFixed(1)}); } } }
  return {bad, worst, avg: n/(secs/dt), moved};
}

export async function live(o){
  o = o || {}; const out = [], at = 'src/sim/run.js', R = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), QT = await imp('tools/questtest.mjs');
  const GU = await imp('src/sim/guild.js'), TR = await imp('src/sim/trip.js'), SC = await imp('src/sim/scene.js'), n = o.n || 2;
  const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0;      // (the realm's seed takes the clock: pinned, so the check plays the same contracts every time)
  const tally = {runs: 0, overlap: 0, stuck: 0, thru: 0, swaps: 0, worst: 0};
  const judge = (W, what) => { tally.runs++; tally.thru += W.thru; tally.swaps += W.swaps; tally.worst = Math.max(tally.worst, W.worst);
    for (const b of W.bad){ tally[b.kind]++; if (tally[b.kind] > 12) continue;
      out.push(F('error', 'bodies', b.kind === 'overlap' ? `${what}: ${b.a} and ${b.b} stood ${b.deep} tiles inside each other for over ${HOLD} s.` : `${what}: ${b.a} was held up by bodies for ${b.t} s${b.fight ? ' in a fight' : ''}.`, at, `at ${b.at} s, ${b.x},${b.y}`)); } };
  // real contracts as the game builds them, the founders' line-up and a melee-heavy one (more bodies at the front)
  const LINES = [[['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']], [['Ada', 'knight'], ['Bo', 'rogue'], ['Cy', 'berserker'], ['Di', 'cleric']]];
  for (const gr of o.grades || [1, 3, 5, 8]){ const pool = RL.SITES.filter(s => s.grade === gr && !s.dyn);
    for (let s = 0; s < n; s++){ const site = pool[s % pool.length], seed = 4100 + gr*67 + s*41, opts = TR.contractOpts(g, site), line = LINES[s % 2];
      opts.seed = seed; opts.level = site.level; opts.party = line.map(([name, cls]) => ({name, cls, lv: site.level}));
      judge(await watchSim(R.newRun(opts), R.step), `A grade ${gr} contract at ${site.name} (seed ${seed})`); } }
  for (const gr of o.qgrades || [1, 5]){ const site = RL.SITES.filter(q => q.grade === gr && !q.dyn)[1];
    for (const kind of ['rescue', 'escort']) judge(await watchSim(QT.questRun(site, kind, 500 + gr), R.step), `A grade ${gr} ${kind} quest dungeon`); }
  // others met inside a dungeon, every kind (sim/meet.js, iq-m5-067): the strangers are bodies too
  { const RO = await imp('tools/realopts.mjs'), site = RL.siteById('brackley') || RL.SITES[0];
    for (const kind of ['help', 'trade', 'ask', 'race', 'turn']){ const M = {kind, who: 'hunter', id: null, name: 'Corvin Ash', cols: null, n: 2, lv: site.level, floor: 0, temper: kind}, seed = 531;
      const run = R.newRun(Object.assign({seed, party: LINES[0].map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, RO.realOpts(site, seed, 1), {meet: M}));
      judge(await watchSim(run, R.step), `A ${kind} meeting at ${site.name}`); } }
  // what happens beyond the dungeon, watched (sim/beyond.js, view/beyondscene.js)
  { const BS = await imp('src/view/beyondscene.js'), party = LINES[0].map(([name, cls]) => ({name, cls, lv: 30}));
    for (const e of [{id: 1, kind: 'squad', seed: 3, party, lv: 30, grade: 4, fam: 'construct', won: true}, {id: 3, kind: 'lend', seed: 5, party, lv: 30, grade: 2, won: true, rival: 'the Silver Keys'},
      {id: 4, kind: 'rescue', seed: 6, party, lv: 30, grade: 3, won: true, by: 'bearers'}, {id: 5, kind: 'cultraid', seed: 7, party, lv: 30, grade: 4, won: true}]){
      const sc = BS.beyondScene(e); if (!sc || !sc.o) continue; judge(await watchSim(R.newScene(sc.o), R.sceneStep, {cap: 400}), `Beyond the dungeon: ${e.kind}`); } }
  // every road scene once (its first branch)
  for (const [id, S] of Object.entries(SC.SCENES)){ const branch = S.branches ? S.branches[0] : S.beats && S.beats[0] ? 0 : null, c = {luck: 1, branch, grade: 3};
    const party = LINES[0].map(([name, cls]) => ({name, cls, lv: 20}));
    let run; try { run = R.newScene({seed: 131 + id.length*29, id, map: S.map, land: S.land || {terrain: 'farm', region: 'vellmarch'}, level: 20, party, luck: 1, branch, grade: 3, foes: S.foes ? S.foes(c) : [], npcs: S.npcs ? S.npcs(c) : [],
      vars: Object.assign({hero: party[1].name, dest: 'Greywater', house: 'House Varrow', rival: 'The Gilded Horn'}, S.vars || {})}); } catch (e){ continue; }
    judge(await watchSim(run, R.sceneStep, {cap: 400}), `Road scene ${id}`); }
  // a raid on the hall (raiddet's)
  { const IT = await imp('src/sim/items.js'), RG = await imp('src/sim/rng.js'), r = RG.rng(5), kit = (c, lv) => IT.starterKit(r, c, lv);
    for (const seed of [101, 2027]){ const o2 = {seed, level: 20, rooms: {vault: 2, barracks: 1, yard: 1}, vt: 2,
      defenders: [{name: 'Brann', cls: 'knight', lv: 20, acumen: .74, traits: ['loyal'], post: 'guard', gear: kit('knight', 20)}, {name: 'Brynja', cls: 'cleric', lv: 19, acumen: .7, traits: ['pious'], post: 'sleep', room: 'barracks', gear: kit('cleric', 19)},
        {name: 'Wren', cls: 'ranger', lv: 21, acumen: .78, traits: ['vigilant'], post: 'home', room: 'yard', gear: kit('ranger', 21)}],
      raiders: [{cls: 'knight', lv: 21}, {cls: 'mage', lv: 20}, {cls: 'cleric', lv: 19}, {cls: 'ranger', lv: 22}], rival: {name: 'Test', cols: ['#a00', '#ff0']}};
      judge(await watchSim(R.newRaid(o2), R.raidStep, {cap: 700}), `A raid on the hall (seed ${seed})`); } }
  out.push(F('info', 'bodies', `Sim runs watched: ${tally.runs}; overlaps past ${HOLD} s: ${tally.overlap}; held up too long: ${tally.stuck}; the last resort (walked through): ${tally.thru}; squeezed past a friend: ${tally.swaps}; the longest overlap: ${tally.worst.toFixed(2)} s.`, at));
  // the view's crowds: Highmoor's busiest street, Greywater, and the Guild Quarter
  if (o.view !== false){ const CM = await imp('src/view/citymap.js'), HM = await imp('src/view/hallmap.js'), C = await imp('src/view/crowd.js');
    // (the views walk by Math.random and time errands and marks by performance.now: both seeded here, the clock a frame a
    // tick, so a crowd that fails fails again the same way, iq-m5-156; it once failed in one run in five, never to be seen twice)
    const R0 = Math.random, P0 = performance.now.bind(performance); let fake = 1e6, sd = (o.viewSeed || 4)*7919;
    Math.random = () => { sd |= 0; sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
    performance.now = () => fake; const tickClock = () => { fake += 1000/30; };
    const vt = {places: 0, overlap: 0, stuck: 0}; C.crowdStats.thru = 0; C.crowdStats.gave = 0;
    try {
    for (const id of o.towns || ['greywater', 'highmoor']){ let c; try { c = new CM.CityMap(id); let k = 0; while (c.step && !c.ready && k++ < 800){ fake += 1000; c.step(50); } c.sync(g, false); c.ready = true; } catch (e){ out.push(setupFail('bodies', `The crowd check could not build ${id}: ${e.message}`, 'src/view/crowd.js')); continue; }
      // the camera on the square, as a phone shows it (citymap.js win), so only those in view walk their streets
      const sq = c.L.square || [c.L.d.W/2, c.L.d.H/2]; c.cam = [sq[0], sq[1]]; c.setWin();
      const W = await watchView(c, g, o.secs || 90, w => c.inWin(w.x, w.y, 0), () => { tickClock(); c.sync(g, false); }); vt.places++;
      for (const b of W.bad){ vt[b.kind]++; if (vt[b.kind] > 8) continue; out.push(F('error', 'bodies', b.kind === 'overlap' ? `In ${id}: ${b.a} and ${b.b} stood ${b.deep} tiles inside each other for over ${HOLD} s.` : `In ${id}: ${b.a} was held up by the crowd for ${b.t} s.`, 'src/view/crowd.js', `${b.x},${b.y}`)); }
      out.push(F('info', 'bodies', `${id}: about ${W.avg.toFixed(0)} people in view, the longest overlap ${W.worst.toFixed(2)} s.`, 'src/view/crowd.js')); }
    try { const h = new HM.HallMap(); h.sync(g, new Set()); const W = await watchView(h, g, o.secs || 90, null, () => { tickClock(); h.sync(g, new Set()); }); vt.places++;
      for (const b of W.bad){ vt[b.kind]++; if (vt[b.kind] > 8) continue; out.push(F('error', 'bodies', b.kind === 'overlap' ? `In the Guild Quarter: ${b.a} and ${b.b} stood ${b.deep} tiles inside each other for over ${HOLD} s.` : `In the Guild Quarter: ${b.a} was held up for ${b.t} s.`, 'src/view/crowd.js', `${b.x},${b.y}`)); }
      out.push(F('info', 'bodies', `The Guild Quarter: about ${W.avg.toFixed(0)} people, the longest overlap ${W.worst.toFixed(2)} s.`, 'src/view/crowd.js')); }
    catch (e){ out.push(setupFail('bodies', `The crowd check could not build the Guild Quarter: ${e.message}`, 'src/view/crowd.js')); }
    } finally { Math.random = R0; performance.now = P0; }
    out.push(F('info', 'bodies', `Crowds watched: ${vt.places}; overlaps past ${HOLD} s: ${vt.overlap}; held up too long: ${vt.stuck}; stepped aside: ${C.crowdStats.gave}; slipped through (last resort): ${C.crowdStats.thru}.`, 'src/view/crowd.js')); }
  return out;
}

if (import.meta.url === 'file://' + process.argv[1]){
  const r = await live({n: +(process.argv[2] || 2), view: process.argv[3] !== 'noview'}); for (const f of r) console.log(f.sev, f.text, f.fix || '');
}
