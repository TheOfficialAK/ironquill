// Feet that never slide (iq-m5-154, the user, 7 Nov: "people movement don't really match the speed, they look almost
// like rollerblading"). The policing's measure of foot slip: every kind of mover, on every surface, followed frame by
// frame (sixty a second) as view/world.js draws it (its drawn place: the sim's tick eased between ticks in dungeons,
// road scenes and raids; view/steady.js posOf and gaitOf in towns, the Guild Quarter and the forward camp) and put
// through the rig's own stride (view/rigdata.js strideStep, strideLegs, the foot rounded once on the screen as
// view/rig.js draws it). A foot on the ground is followed from where it is set down to where it is lifted; its drift in
// screen pixels over that step is the slip. Per kind of mover: the median and the 95th centile; past STRIDE.limit
// (1.5 px) at the 95th fails. The rig as it drew before (the walk's six frames by a clock or by 1.14 tiles a cycle, the
// feet a pixel either side) is measured the same way alongside, for the report.
// The realm map's walkers, riders and mules (view/realmmap.js stepFr): a person's feet sit four map pixels apart in its
// four frames, a horse's hooves two; the cycle C must match, so a foot set down drifts under a pixel or two between
// frames at any pace; the old seven frames a second ran on the spot.
// Run on its own: node tools/police/stride154.mjs [quick]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

const q = (a, p) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p*(s.length - 1) + .5))]; };
/* the meter: one per surface, fed each mover's drawn place each frame */
function meter(RD){
  const per = new Map(), kinds = {};
  const K = k => kinds[k] || (kinds[k] = {now: [], old: [], dist: 0, time: 0, run: 0, walk: 0, v: [], reach: []});
  const OLDW = RD.CYCLES.walk;
  function stanceEnd(L, out){ if (L && L.n >= 3 && L.moved >= 2) out.push(L.drift); }
  return {kinds, feed(id, kind, wx, wy, t, moving, k, oldWalk, fc, crowd){
    let m = per.get(id); if (!m){ m = {st: {ph: (String(id).length*.37) % 1}, a: null, b: null, oa: null, last: null}; per.set(id, m); }
    const KD = K(kind), sx = (wx - wy)*16, sy = (wx + wy)*8;
    if (m.last && Math.hypot(wx - m.last[0], wy - m.last[1]) > RD.STRIDE.jump){ m.a = m.b = m.oa = null; }
    const st = RD.strideStep(m.st, wx, wy, t, moving, k), S = RD.strideLegs(st);
    if (st.on) KD.reach.push(Math.max(Math.abs(S.a.ox)/k, Math.abs(S.b.ox)/k));      // (how far a foot is from the hips across the screen, at a person's size)
    if (m.last && moving){ const d = Math.hypot(wx - m.last[0], wy - m.last[1]); KD.dist += d; KD.time += t - m.last[2]; KD[st.gait]++; if (t - m.last[2] > 0) KD.v.push(st.v); }
    // the stride now: each leg on the ground followed while the stride is whole
    for (const leg of ['a', 'b']){ const l = S[leg], fx = Math.round(sx + l.ox), fy = Math.round(sy + l.oy);
      if (l.down && st.on){ let L = m[leg]; if (!L || !L.down){ L = m[leg] = {x0: fx, y0: fy, bx: sx, by: sy, n: 0, drift: 0, moved: 0, down: true}; }
        L.n++; L.drift = Math.max(L.drift, Math.hypot(fx - L.x0, fy - L.y0)); L.moved = Math.hypot(sx - L.bx, sy - L.by); }
      else if (m[leg] && m[leg].down){ stanceEnd(m[leg], KD.now); m[leg] = null; } }
    // the old rig: the walk's frame by the old phase (a crowd on four of its six frames), the near foot a pixel either side
    if (oldWalk != null){ let i = ((Math.floor((((oldWalk*5.5/(2*Math.PI)) % 1)*6)) % 6) + 6) % 6; if (crowd) i = [0, 0, 2, 3, 3, 5][i];
      const la = OLDW[i].la || [0, 0], fx = Math.round(sx) + la[0]*fc, fy = Math.round(sy) + la[1];
      if (moving && la[1] === 0){ let L = m.oa; if (!L){ L = m.oa = {x0: fx, y0: fy, bx: sx, by: sy, n: 0, drift: 0, moved: 0}; } L.n++; L.drift = Math.max(L.drift, Math.hypot(fx - L.x0, fy - L.y0)); L.moved = Math.hypot(sx - L.bx, sy - L.by); }
      else if (m.oa){ stanceEnd(m.oa, KD.old); m.oa = null; } }
    m.last = [wx, wy, t]; }};
}
const sizeOf = (META, layers, fam) => fam === 'hero' || fam === 'person' ? 25 : fam === 'child' ? 18 : (META[layers && layers[0]] || [0, 0, 0, 28, 0, 28])[5] || 28;

/* a dungeon's contracts, a road scene and a raid: the sim's units eased between its ticks (60 frames a second at the game's
   pace, PACE 1.5: two frames a tick) */
async function simSurfaces(RD, o, add){
  const R = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), RO = await imp('tools/realopts.mjs'), DR = await imp('src/gfx/atlas-meta.js').catch(() => ({})), META = DR.META || {};
  const tick = .05/1.5, kOf = e => { const lay = e.layers || null, fam = lay ? RD.familyOf(lay) : 'hero'; return Math.max(.35, sizeOf(META, lay, fam)*(e.big || (e.kind === 'boss' ? 2 : 1))/RD.STRIDE.person*(RD.STRIDE.fam[fam] || 1)); };
  const watch = (M, run, stepF, lists, secs, kindOf) => { const prev = new Map(); let n = 0;
    while (!run.result && n++ < secs/tick){ stepF(run); const t = n*tick;
      for (const [arr, side] of lists(run)) for (const e of arr || []){ if (!e || e.alive === false || e.downed || e.kind === 'cage') continue; const p = prev.get(e) || [e.x, e.y, e.anim ? e.anim.walk : 0];
        const mv = Math.hypot(e.x - p[0], e.y - p[1]) > .002, k = kOf(e);
        for (const a of [.5, 1]){ const wx = p[0] + (e.x - p[0])*a, wy = p[1] + (e.y - p[1])*a, ow = p[2] + ((e.anim ? e.anim.walk : 0) - p[2])*a;
          M.feed(side + ':' + e.id, kindOf(e, side), wx, wy, t - tick*(1 - a), mv, k, ow, e.facing || 1, false); }
        prev.set(e, [e.x, e.y, e.anim ? e.anim.walk : 0]); } } };
  // dungeons
  { const M = meter(RD), parties = [[['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']], [['Brann', 'knight'], ['Wren', 'rogue'], ['Odrin', 'warlock'], ['Brynja', 'cleric']]];
    for (const gr of o.grades){ const site = RL.SITES.filter(s => s.grade === gr && !s.dyn)[0], seed = 3100 + gr*31, opts = RO.realOpts(site, seed);
      opts.seed = seed; opts.level = site.level; opts.party = parties[gr % 2].map(([name, cls]) => ({name, cls, lv: site.level}));
      const run = R.newRun(opts); watch(M, run, R.step, r => [[r.heroes, 'h'], [r.foes, 'f'], [r.strangers, 's']], o.secs, (e, s) => s === 'h' ? (run.inFight ? 'heroes in a fight' : 'heroes exploring') : s === 's' ? 'others in the dungeon' : e.layers && RD.GAITS.includes(RD.familyOf(e.layers)) ? 'beasts and crawlers' : 'foes'); }
    add('dungeons', M); }
  // a road scene (a fight on the road)
  try { const SC = await imp('src/sim/scene.js'), M = meter(RD); let made = 0;
    for (const id of ['bandits', 'wolves', 'toll', 'ambush', 'waylay']){ const S = SC.SCENES[id]; if (!S || made >= 2) continue; const c = {luck: 1, branch: S.branches ? S.branches[0] : S.beats && S.beats[0] ? 0 : null, grade: 3, cult: false};
      const run = R.newScene({seed: 977 + made, id, map: S.map, land: S.land || {terrain: 'farm', region: 'vellmarch'}, level: 20, party: [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: 20})), luck: 1, branch: c.branch, grade: 3,
        foes: S.foes ? S.foes(c) : [], npcs: S.npcs ? S.npcs(c) : [], vars: Object.assign({hero: 'Wren', dest: 'Greywater', house: 'House Varrow', rival: 'The Gilded Horn'}, S.vars || {})});
      watch(M, run, R.sceneStep, r => [[r.heroes, 'h'], [r.foes, 'f'], [r.npcs, 'n'], [r.strangers, 's']], 120, (e, s) => s === 'h' ? 'heroes on the road' : 'people and foes on the road'); made++; }
    add('road scenes', M); } catch (e){ add('road scenes', null, e); }
  // a raid on the Guild Quarter
  try { const IT = await imp('src/sim/items.js'), RNG = await imp('src/sim/rng.js'), r = RNG.rng(5), kit = (c, lv) => IT.starterKit(r, c, lv), M = meter(RD);
    const ro = {seed: 2027, level: 20, rooms: {vault: 2, barracks: 1, yard: 1}, vt: 2, defenders: [{name: 'Brann', cls: 'knight', lv: 20, acumen: .74, traits: ['loyal'], post: 'guard', gear: kit('knight', 20)}, {name: 'Brynja', cls: 'cleric', lv: 19, acumen: .7, traits: ['pious'], post: 'sleep', room: 'barracks', gear: kit('cleric', 19)}],
      raiders: [{cls: 'knight', lv: 21}, {cls: 'mage', lv: 20}, {cls: 'ranger', lv: 22}], rival: {name: 'Test', cols: ['#a00', '#ff0']}};
    const run = R.newRaid(ro); watch(M, run, R.raidStep, r => [[r.heroes, 'h'], [r.foes, 'f']], 150, (e, s) => s === 'h' ? 'defenders in a raid' : 'raiders');
    add('a raid', M); } catch (e){ add('a raid', null, e); }
}
/* towns, the Guild Quarter and the forward camp, ticked headless at sixty frames a second as the game ticks them (the
   view's clock), drawn through view/steady.js as view/world.js draws them */
async function viewSurfaces(RD, o, add){
  const SD = await imp('src/view/steady.js'), GU = await imp('src/sim/guild.js'), DR = await imp('src/gfx/atlas-meta.js').catch(() => ({})), META = DR.META || {};
  let s = 831; const R0 = Math.random; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; };
  const watchView = (M, V, g, secs, kindOf) => { const dt = 1/60, warm = 4;
    for (let i = 0; i < (secs + warm)/dt; i++){ const t = i*dt; V.tick(g, dt); if (t < warm) continue;
      for (const w of V.walkers.values()){ if (w.away || w.art || w.cart || w.glide || w.seated || (V.inWin && !V.inWin(w.x, w.y, -2))) continue;
        const mv0 = Math.hypot(w.x - w.px, w.y - w.py) > .002, [x, y] = SD.posOf(w, w.x, w.y), mv = SD.gaitOf(w, t, mv0), lay = w.layers, fam = lay ? RD.familyOf(lay) : 'hero';
        const k = Math.max(.35, sizeOf(META, lay, fam)/RD.STRIDE.person*(RD.STRIDE.fam[fam] || 1));
        M.feed(w.id, kindOf(w, fam), x, y, t, mv, k, w.anim ? w.anim.walk : 0, w.facing || 1, fam === 'person' || fam === 'child'); } } };
  try {
    { const CM = await imp('src/view/citymap.js'), M = meter(RD);
      for (const [id, hour] of o.towns){ const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0;
        const c = new CM.CityMap(id); c.sync(g, new Set()); c.ready = true; g.clock = 1800*3 + hour*75; c.cam = c.L.square.slice(); c.setWin();
        watchView(M, c, g, o.townSecs, (w, fam) => RD.GAITS.includes(fam) ? 'animals in town' : w.hero ? 'heroes in town' : 'townsfolk'); }
      add('towns', M); }
    try { const HM = await imp('src/view/hallmap.js'), M = meter(RD), g = GU.newGuild(); const h = new HM.HallMap(); h.sync(g, new Set()); for (const w of h.walkers.values()) w.anim = w.anim || {walk: 0};
      watchView(M, {tick: (g2, dt) => { h.tick(g2, dt); }, walkers: h.walkers}, g, o.townSecs, (w, fam) => RD.GAITS.includes(fam) ? 'animals in the Quarter' : 'the Guild Quarter\'s people'); add('the Guild Quarter', M); }
    catch (e){ add('the Guild Quarter', null, e); }
    try { const CPM = await imp('src/view/campmap.js'), M = meter(RD), g = GU.newGuild(), names = Object.keys(g.heroes).slice(0, 4), camp = {id: 'camp:greywater', place: 'greywater', at: 0};
      g.realm.trip = Object.assign({}, g.realm.trip || {}, {phase: 'home', place: camp.id, party: names, carry: []}); const C = new CPM.CampMap(camp); C.log = []; g.clock = 1800*3 + 17*75; C.sync(g);
      watchView(M, C, g, o.townSecs, (w, fam) => RD.GAITS.includes(fam) ? 'animals at camp' : 'the forward camp\'s people'); add('the forward camp', M); }
    catch (e){ add('the forward camp', null, e); }
  } finally { Math.random = R0; }
}
/* the realm map's walkers and riders: their frames by the map pixels they cover (view/realmmap.js stepFr) against the
   ground their feet move through in those frames, at the paces the roads give (map pixels a second: the hours of a leg
   played at a day to twenty minutes) */
async function realmSurface(o){
  const RD = await imp('src/view/rigdata.js'), C = RD.STEP_C, rows = [];      // (view/realmmap.js reads them; it wants a browser to load)
  // the feet in each of the four frames (map px, forward): a person (realmart.js person: apart, together, apart, together)
  // and a horse or mule (a hoof a pixel forward or back)
  const FEET = {p: [[1.5, -2.5], [0, 0], [-2.5, 1.5], [0, 0]], h: [[1, -1], [0, 0], [-1, 1], [0, 0]]};
  for (const [kind, v] of [['p', 1.9], ['p', 1.4], ['h', 3.6], ['h', .84]]){ const Cn = C ? C[kind] : null, feet = FEET[kind];
    // the new rule: the frame by the odometer; the old: seven frames a second
    const slip = (frameAt) => { const out = []; let L = null; const dt = 1/60, T = 60;      // (the near foot is down in frames 0 to 2, and swung forward in frame 3)
      for (let i = 0; i < 60*T; i++){ const t = i*dt, x = v*t, f = frameAt(t, x), fx = Math.round(x) + feet[f][0];
        if (f === 3){ if (L && L.n > 2) out.push(L.drift); L = null; continue; }
        if (!L) L = {x0: fx, n: 0, drift: 0}; L.n++; L.drift = Math.max(L.drift, Math.abs(fx - L.x0)); }
      return {step: +q(out, .95).toFixed(1), per: +(out.reduce((a, b) => a + b, 0)/(v*T)).toFixed(2)}; };      // (per: px of drift for each map px covered)
    const now = Cn ? slip((t, x) => Math.floor(x/Cn*4) & 3) : null, old = slip(t => Math.floor(t*7) & 3);
    rows.push({kind: kind === 'p' ? 'walkers' : 'riders and mules', v, now, old}); }
  return rows;
}

export async function measure(o){
  o = Object.assign({grades: [1, 4, 7], secs: 240, towns: [['town', 11], ['highmoor', 12]], townSecs: 30}, o || {});
  const RD = await imp('src/view/rigdata.js'), res = [], errs = [];
  const add = (surface, M, e) => { if (!M){ errs.push([surface, e && e.message]); return; } for (const [kind, K] of Object.entries(M.kinds)) res.push({surface, kind, n: K.now.length, p50: q(K.now, .5), p95: q(K.now, .95), max: q(K.now, 1), old50: q(K.old, .5), old95: q(K.old, .95), oldN: K.old.length, v: q(K.v, .5), run: K.run/Math.max(1, K.run + K.walk), reach99: q(K.reach, .99)}); };
  await simSurfaces(RD, o, add); await viewSurfaces(RD, o, add);
  return {res, errs, realm: await realmSurface(o), RD};
}

export async function check(o){
  const out = [], at = 'src/view/rig.js', {res, errs, realm, RD} = await measure(o), LIM = RD.STRIDE.limit;
  if (!RD.STRIDE || !RD.STRIDE.on) out.push(F('error', 'stride', 'The rig\'s stride is switched off (view/rigdata.js STRIDE.on): the feet go by the old clock and slide.', 'src/view/rigdata.js'));
  for (const r of res){ if (r.n < 6) continue;
    if (r.p95 > LIM) out.push(F('error', 'stride', `${r.surface}, ${r.kind}: a planted foot drifts ${r.p95.toFixed(1)} px a step at the 95th centile (limit ${LIM}).`, at, 'drive the step by the ground the drawn place covers (view/rigdata.js strideStep), the foot rounded once on the screen'));
    if (r.reach99 > RD.STRIDE.reach) out.push(F('error', 'stride', `${r.surface}, ${r.kind}: a foot is ${r.reach99.toFixed(1)} px from the hips across the screen at the 99th centile (at most ${RD.STRIDE.reach}): the legs would be drawn splayed.`, 'src/view/rigdata.js', 'lift a foot left too far behind sooner (strideStep reach)'));
    out.push(F('info', 'stride', `${r.surface}, ${r.kind}: ${r.n} steps at about ${(r.v*1.6).toFixed(1)} m/s (${r.v.toFixed(2)} tiles a second; run ${Math.round(r.run*100)}% of the time): a foot's drift ${r.p50.toFixed(1)} px a step (95th ${r.p95.toFixed(1)}, worst ${r.max.toFixed(1)}); the old rig ${r.old50.toFixed(1)} (95th ${r.old95.toFixed(1)}); the feet at most ${r.reach99.toFixed(1)} px from the hips (99th).`, at)); }
  for (const [s, m] of errs) out.push(F(/document/.test(m || '') ? 'info' : 'warn', 'stride', `The stride check could not build ${s} here${/document/.test(m || '') ? ' (it wants a browser; its walkers go by the same view/steady.js and rig as a town\'s)' : ''}: ${m}`, at));
  for (const r of realm){ if (r.now == null){ out.push(F('error', 'stride', 'The realm map\'s walkers have no stride by the ground (view/realmmap.js STEP_C, stepFr).', 'src/view/realmmap.js')); break; }
    if (r.now.step > 2.5 || r.now.per > .8) out.push(F('error', 'stride', `The realm map's ${r.kind} at ${r.v} map px a second: a foot drifts ${r.now.step} px a step, ${r.now.per} px for each pixel covered (limits 2.5 and 0.8 on four frames).`, 'src/view/realmmap.js'));
    out.push(F('info', 'stride', `The realm map's ${r.kind} at ${r.v} map px a second: a foot's drift ${r.now.step} px a step at the 95th centile, ${r.now.per} px for each pixel covered (the old seven frames a second: ${r.old.step} a step, ${r.old.per} a pixel).`, 'src/view/realmmap.js')); }
  // the gaits and cadences: believable at the speeds the game moves people
  for (const [what, v] of [['a townsperson (1.4 tiles a second)', 1.4], ['a hero exploring (1.9)', 1.94], ['a hero in a fight (2.8)', 2.84], ['a slow stroll (0.6)', .6]]){
    const gait = v > RD.STRIDE.toRun ? 'run' : 'walk', S = RD.stepLen(gait, v), cad = v/S, A = RD.STRIDE[gait].beta*S*22.6;
    if (cad > 5.5 || cad < 1) out.push(F('error', 'stride', `${what}: ${cad.toFixed(1)} steps a second is not a believable cadence.`, 'src/view/rigdata.js'));
    if (A > 7.5) out.push(F('error', 'stride', `${what}: the feet reach ${A.toFixed(1)} px from the hips across the screen, too far for the figure's legs.`, 'src/view/rigdata.js'));
    out.push(F('info', 'stride', `${what}: ${gait === 'run' ? 'runs' : 'walks'}, ${S.toFixed(2)} tiles a step (${(S*22.6).toFixed(0)} px across the screen), ${cad.toFixed(1)} steps a second, the feet up to ${A.toFixed(1)} px either side.`, 'src/view/rigdata.js')); }
  return out;
}

if (import.meta.url === 'file://' + process.argv[1]){
  const quick = process.argv[2] === 'quick', r = await check(quick ? {grades: [2], secs: 120, towns: [['town', 11]], townSecs: 15} : {});
  for (const f of r) console.log(f.sev || f.severity || '', f.msg || f.message || JSON.stringify(f));
}
