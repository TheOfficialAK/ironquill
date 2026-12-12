// Busy scenes' frames (iq-m5-404; the user's iPhone 16 Pro on live 401, 12 Dec: "frame rate drops often in dungeons":
// FPS 15, work 21 ms and 9,401 drawing calls a frame in a fight on Grade IV floor 4, 12,135 with a hero's page open over
// it; then, the same day: "ensure the learning are used for all instances and battles even intending towers, arenas etc").
// A veteran guild from the save corpus at the iPhone 16 Pro's size (402 x 874 at 3x), each scene set up busy:
//   dungeon fights at two Grade IV sites, a tower warden's floor (the Unending's spire), the Guild Tourney's bout in
//   Highmoor's oval, a raid on the Guild Quarter, the Ashfall War, a night's camp of six and the Guild Quarter itself;
// and in each:
//   - the drawing calls of a frame at full speed (the median; MAX_CALLS at most), the interface's apart (hud.draw) and
//     the rest (the scene, its bakes and the frame's own composite);
//   - the canvases made each second (MAX_CV at most: a phone has only so much canvas memory);
//   - the time the frame's own work took at full speed (the meter's WORK p50, MAX_WORK at most: the check's machine draws
//     in software, where filling pixels is most of the time, so this only catches a large regression; the calls and the
//     canvases are what a phone feels) and the frame times at
//     CPU/SLOW (p50 and p95, info: a shared machine's timings wander);
//   - with a full-screen sheet (a hero's page) open and settled: the scene is not drawn under it (MAX_SHEET_WORLD calls a
//     frame at most outside the interface: the frame's composite) and is drawn again once it closes.
// PROFILE=1 also prints who made the drawing calls (sampled by the caller's stack) and who made canvases.
// Usage: node tools/sceneframe.cjs [port]   (SCENES=dungeon:cinderfield,dungeon:ravenscar,tower,hall,camp,arena,war,raid
//   SLOW=4 SECS=3 MAX_CALLS MAX_CV MAX_WORK MAX_SHEET_WORLD)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), zlib = require('zlib');
const PORT = process.argv[2] || process.env.PORT || '8765', ROOT = path.join(__dirname, '..');
const SCENES = (process.env.SCENES || 'dungeon:cinderfield,dungeon:ravenscar,tower,hall,camp,arena,war,raid').split(','), SLOW = +(process.env.SLOW || 4), SECS = +(process.env.SECS || 3), PROFILE = !!process.env.PROFILE, INFO = !!process.env.INFO;
const MAX_CALLS = +(process.env.MAX_CALLS || 4000), MAX_CV = +(process.env.MAX_CV || 120), MAX_WORK = +(process.env.MAX_WORK || 24), MAX_SHEET_WORLD = +(process.env.MAX_SHEET_WORLD || 40);
const LV = +(process.env.LV || 34);
const corpus = label => { const dir = path.join(ROOT, 'tools/savecorpus'), b = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, label + '.json.br')));
  const S = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, b, label + '.json.br'))).toString()), keys = Object.assign({}, S.keys), now = Date.now();
  const restamp = o => { if (!o) return; o.at = now - 5000; if (o.atS != null) o.atS = now - 5000; };
  const rebase = s => { const o = JSON.parse(s); restamp(o); restamp(o.guild); return JSON.stringify(o); };
  keys['ironquill.guild'] = rebase(keys['ironquill.guild']); delete keys['ironquill.m1.run']; delete keys['ironquill.start'];
  return keys; };
const HOOK = () => { const D = globalThis.__DF = {calls: 0, cv: 0, prof: null, cvw: null, every: 4, k: 0, part: null, parts: {}};
  const who = (n, ln) => String(new Error().stack).split('\n').slice(2, 12).filter(l => !/framemeter\.js|stillframe\.js/.test(l)).slice(0, n).map(l => { const m = l.match(/at (?:(\S+) )?\(?.*\/src\/([^:]+):(\d+)/); return m ? `${m[2]}:${m[1] || '?'}${ln ? ':' + m[3] : ''}` : null; }).filter(Boolean);
  const ce = Document.prototype.createElement; Document.prototype.createElement = function(t, o){ if (String(t).toLowerCase() === 'canvas'){ D.cv++; if (D.prof || D.cvw){ const k = who(3, true).join(' < ') || '?'; if (D.prof) D.prof.cv[k] = (D.prof.cv[k] || 0) + 1; if (D.cvw) D.cvw[k] = (D.cvw[k] || 0) + 1; } } return ce.call(this, t, o); };
  const P = CanvasRenderingContext2D.prototype;
  for (const k of ['drawImage', 'fillRect', 'fill', 'stroke', 'fillText', 'putImageData', 'clearRect', 'strokeRect']){ const f = P[k]; if (typeof f !== 'function') continue;
    P[k] = function(...a){ D.calls++; if (D.part) D.parts[D.part] = (D.parts[D.part] || 0) + 1;
      if (D.prof && ++D.k % D.every === 0){ const L = who(3); const key = L[0] || '?', key2 = L.slice(0, 2).join(' < '), kl = who(2, true)[0] || '?'; D.prof.l[kl] = (D.prof.l[kl] || 0) + D.every; D.prof.a[key] = (D.prof.a[key] || 0) + D.every; D.prof.b[key2] = (D.prof.b[key2] || 0) + D.every; D.prof.k[k] = (D.prof.k[k] || 0) + D.every; }
      return f.apply(this, a); }; } };
/* each scene's set-up, run in the page (q is window.__iq, wait(ms) waits): it returns a line about what was set up, or null */
const SETUP = {
  dungeon: site => `const G = q.guild, names = Object.keys(G.heroes).slice(0, 5); for (const n of names) G.heroes[n].lv = ${LV};
    G.realm.trip = Object.assign(G.realm.trip || {}, {party: names}); q.hud.modal = null; q.hud.showResult = null; let run = null, best = null;
    for (const seed of [41, 57, 73, 89, 101]){ run = q.testRun({seed, site: '${site}', weather: null}); q.setSpeed(0);
      for (let k = 0; k < 90000 && !run.result; k++){ q.step(1); if (run.inFight && run.foes.filter(f => f.alive && f.aware).length >= 4) break; }
      const up = run.foes.filter(f => f.alive && f.aware).length; if (run.inFight && up >= 4){ best = {seed, up}; break; } }
    if (!best) return null; q.setSpeed(1); q.zoom(null, 'run'); return 'seed ' + best.seed + ', ' + run.heroes.length + ' heroes, ' + best.up + ' foes up';`,
  // a warden's floor of the Unending's spire (as tools/shotsR10tower.cjs), stepped into the fight
  tower: () => `const C = await import('/src/sim/climb.js'), M = await import('/src/sim/monsters.js');
    q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
    const S = C.climbStages('spire', 70, 70).find(s => s.k === 'master'), seed = 4711, grade = Math.min(8, S.grade);
    const site = {id: 'frame:spire70', grade, kind: 'mine', terrain: 'peaks', fams: S.fams, set: S.set};
    let final = M.bossSpec(Object.assign({}, site, {family: S.boss.fam, fams: [S.boss.fam].concat(S.fams)})); final = Object.assign({}, final, {name: S.boss.name}, S.boss.art ? {layers: [S.boss.art], size: S.boss.size} : S.boss.mirror ? {mirror: true, size: 1} : {});
    const run = q.testRun({seed, site: 'palewatch', grade, floors: 1, weather: null, pzAvoid: [], monsters: M.epicRoster(S.fams, grade, seed), bosses: {final, lts: []}, finalBoss: 'boss', deathmark: true, where: {kind: 'mine', set: S.set, terrain: 'peaks', band: S.band}});
    q.setSpeed(0); const B = run.foes.find(f => f.boss || f.kit); if (!B) return null; run.arena = run.arena || true;
    for (const f of run.foes) if (Math.hypot(f.x - B.x, f.y - B.y) < 9){ f.aware = true; f.dormant = false; }
    for (const [k, h] of run.heroes.entries()){ h.x = B.x - 3.5 - (k % 2); h.y = B.y + 2.5 + (k >> 1); }
    for (let k = 0; k < 4000 && !run.result && !run.inFight; k++) q.step(1); for (let k = 0; k < 60; k++) q.step(1);
    q.setSpeed(1); q.zoom(null, 'run'); return 'spire 70, ' + B.name + ', ' + run.foes.filter(f => f.alive && f.aware).length + ' foes up, ' + run.heroes.length + ' heroes';`,
  // the Guild Tourney's first bout watched in Highmoor's oval (as tools/shots349.cjs)
  arena: () => `const g = q.guild, TY = await import('/src/sim/tourney.js'), {loansHour} = await import('/src/sim/loans.js'), R = await import('/src/sim/realm.js'), IT = await import('/src/sim/items.js'), {rng} = await import('/src/sim/rng.js');
    q.run = null; g.realm.trip = null; g.realm.rank = 'B'; g.rank = 'B'; const r = rng(349), CLS = ['knight', 'ranger', 'mage', 'cleric', 'paladin', 'rogue'];
    for (let i = 0; i < 6; i++){ const n = ['Aldwin Marsh', 'Tamsin Vey', 'Corran Holt', 'Ysolde Fenn', 'Bertram Lusk', 'Elsbet Crane'][i]; g.heroes[n] = {name: n, cls: CLS[i], lv: 30, xp: 0, perks: [], acumen: .6, traits: [], gear: IT.starterKit(r, CLS[i], 30), mood: 0, duty: 'train'}; }
    g.realm.tourney = null; const D = R.DAY, H = R.HOUR, s0 = TY.seasonNo(R.dayNo(g)) + 1; g.clock = (s0*TY.TOURNEY.season + TY.TOURNEY.herald - 1)*D + 8*H;
    for (let h = 0; h < 10*24 && !(g.realm.tourney && g.realm.tourney.cur && g.realm.tourney.cur.show); h++){ g.clock += H; if (h % 24 === 0) TY.tourneyDay(g); loansHour(g); TY.tourneyHour(g); }
    const C = g.realm.tourney && g.realm.tourney.cur; if (!C || !C.show) return null; C.show[0].start = g.clock; for (let k = 1; k < C.show.length; k++) C.show[k].start = C.show[k - 1].start + C.show[k - 1].time + TY.TOURNEY.gap;
    q.hud.modal = null; q.hud.watchScene = false; q.hud.open({k: 'realm'}); q.setSpeed(1); await wait(2500); q.hud.watchScene = true; q.hud.modal = null; await wait(9000);
    return q.hud.mode === 'scene' ? 'the first of ' + C.show.length + ' bouts, watched' : null;`,
  // a raid on the Guild Quarter, watched (as tools/raidhallshots.cjs): ten raiders at 40 against eight at 30
  raid: () => `const g = q.guild, IT = await import('/src/sim/items.js'), RG = await import('/src/sim/rng.js'), r = RG.rng(3), kit = (c, lv) => IT.starterKit(r, c, lv);
    q.run = null; g.realm.trip = null; g.realm.seatAsk = null; g.realm.welcomed = true; g.realm.rank = 'B'; q.hud.watchScene = false;
    const names = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Sela', 'Tor', 'Ilsa', 'Garr'], cls = ['knight', 'ranger', 'mage', 'berserker', 'cleric', 'paladin', 'rogue', 'bard'];
    const inputs = {seed: 4242, level: 30, rank: 'B', rooms: {vault: 3, barracks: 3, yard: 3, tavern: 3, archive: 3, trophy: 3, chapel: 3, infirmary: 3, forge: 3, armoury: 3, maproom: 2}, vt: 3, scouted: true, wardens: [{name: 'Gareth', cls: 'knight', lv: 28, post: 'gate', room: 'gate', role: 'warden', k: .6}],
      defenders: names.map((n, i) => ({name: n, cls: cls[i], lv: 30, acumen: .7, post: i ? 'home' : 'guard', room: 'great', gear: kit(cls[i], 30)})),
      raiders: ['knight', 'berserker', 'mage', 'ranger', 'cleric', 'rogue', 'knight', 'paladin', 'berserker', 'warlock'].map(cl => ({cls: cl, lv: 40})), rival: {name: 'The Iron Pact', cols: ['#a02020', '#e0c040']}};
    const RR = g.realm.raids || (g.realm.raids = {}); RR.replays = (RR.replays || []).concat([{at: 777000, day: 1, name: 'The Iron Pact', cols: inputs.rival.cols, won: false, inputs}]);
    q.hud.modal = null; q.hud.onWatchRaid(777000); q.setSpeed(4);
    let up = 0; for (let k = 0; k < 160; k++){ await wait(150); const rr = q.raidRun; if (!rr || !rr.raid) continue; const fo = (rr.foes || []).filter(f => f.alive && f.aware).length; up = fo; if (rr.inFight && fo >= 3) break; }
    q.setSpeed(1); const rr = q.raidRun; return rr && rr.raid ? 'raid on the Quarter, ' + (rr.inFight ? 'in a fight, ' : '') + up + ' raiders up' : null;`,
  // the Ashfall War watched, a minute and a half in
  war: () => `q.run = null; q.hud.modal = null; q.hud.watchScene = false; const W = q.testWar(7919, {t: 90}); q.setSpeed(1); await wait(2500);
    return q.hud.war || W ? 'the Ashfall War, 90 s in' : null;`,
  // a night's camp of six in tents by the road (as tools/camp285.cjs)
  camp: () => `const g = q.guild, D = await import('/src/sim/realm.js'); q.run = null; q.hud.watchScene = false; q.hud.modal = null;
    const day = Math.floor(g.clock/D.DAY) + 1; g.clock = day*D.DAY + 23.5*D.HOUR; g.realm.lastHour = Math.floor(g.clock/D.HOUR) - 1; g.realm.lastDay = Math.floor(g.clock/D.DAY);
    q.testCamp({loc: 'meadow', n: 6, kit: {shelter: 'tent', fire: 2, banner: true, cart: 'wagon', mules: 2}, wx: 'clear'}); q.setSpeed(1); await wait(2500);
    return q.hud.mode === 'bivouac' ? 'six in tents at night' : null;`,
  // the Guild Quarter, its people about
  hall: () => `q.run = null; q.hud.watchScene = false; q.hud.modal = null; q.guild.realm.trip = null; q.setSpeed(1); q.hud.open({k: 'hallmap'}); await wait(10000);
    return q.hud.mode === 'hall' ? 'the Guild Quarter by day' : null;`};
(async () => {
  const b = await chromium.launch(); let bad = 0; const rows = [];
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true});
  await c.addInitScript(HOOK);
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e.message || e).slice(0, 200)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  const keys = corpus('veteran'); await p.evaluate(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, keys);
  await p.reload(); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); await p.waitForTimeout(2500);
  for (let i = 0; i < 20 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1500); }
  await p.evaluate(() => { const g = window.__iq.guild; g.realm.welcomed = true; setInterval(() => { const A = g.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; }, 300); });
  const cdp = await c.newCDPSession(p);
  // the interface's calls apart (hud.draw); the rest of the frame is the scene's, its bakes and the frame's composite
  await p.evaluate(() => { const H = window.__iq.hud, D = globalThis.__DF, hd = H.draw; H.draw = function(...a){ const was = D.part; D.part = 'hud'; try { return hd.apply(this, a); } finally { D.part = was; } }; });
  const frames = secs => p.evaluate(secs => new Promise(res => { const D = globalThis.__DF, fr = [], dc = [], dh = []; let last = performance.now(), c0 = D.calls, h0 = D.parts.hud || 0; const t0 = last;
    const tick = () => { const t = performance.now(); fr.push(t - last); dc.push(D.calls - c0); dh.push((D.parts.hud || 0) - h0); c0 = D.calls; h0 = D.parts.hud || 0; last = t;
      if (t - t0 < secs*1000) requestAnimationFrame(tick); else { const med = A => { A = A.slice(1).sort((x, y) => x - y); return A[A.length >> 1]; }, F = fr.slice(1).sort((x, y) => x - y), W = dc.map((v, i) => v - dh[i]);
        res({n: F.length, p50: +F[F.length >> 1].toFixed(1), p95: +F[Math.floor(F.length*.95)].toFixed(1), calls: med(dc), hud: med(dh), world: med(W)}); } };
    requestAnimationFrame(tick); }), secs);
  const work = secs => p.evaluate(secs => new Promise(res => { const M = globalThis.__IQ_FM; const S = window.__iq.guild.settings = Object.assign({}, window.__iq.guild.settings || {}, {meter: true});
    setTimeout(() => { const ms = M.ms.slice().sort((a, b) => a - b); S.meter = false; res(ms.length ? +ms[ms.length >> 1].toFixed(1) : null); }, secs*1000); }), secs);
  const prof = async secs => { await p.evaluate(() => { const D = globalThis.__DF; D.prof = {a: {}, b: {}, k: {}, cv: {}, l: {}, f: 0}; const P = D.prof, tick = () => { if (D.prof !== P) return; P.f++; requestAnimationFrame(tick); }; requestAnimationFrame(tick); }); await p.waitForTimeout(secs*1000);
    return p.evaluate(() => { const P = globalThis.__DF.prof; globalThis.__DF.prof = null; const f = Math.max(1, P.f), top = (O, n) => Object.entries(O).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => [k, Math.round(v/f)]); return {a: top(P.a, 18), k: top(P.k, 6), cv: top(P.cv, 6), l: top(P.l, 26)}; }); };
  const cvRate = async secs => { const a = await p.evaluate(() => { const D = globalThis.__DF; D.cvw = {}; return D.cv; }); await p.waitForTimeout(secs*1000);
    const [b2, top] = await p.evaluate(() => { const D = globalThis.__DF, W = D.cvw; D.cvw = null; return [D.cv, Object.entries(W).sort((x, y) => y[1] - x[1]).slice(0, 5)]; });
    return {rate: +((b2 - a)/secs).toFixed(1), top}; };
  for (const sc of SCENES){ const [kind, arg] = sc.split(':'), label = (arg ? kind + ' ' + arg : kind).padEnd(19);
    if (!SETUP[kind]){ console.log(`${label} no such scene`); bad++; continue; }
    let r = null; try { r = await p.evaluate(`(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); ${SETUP[kind](arg)} })()`); } catch (e) { r = null; console.log(`${label} set-up error: ${String(e.message || e).slice(0, 160)}`); }
    if (!r){ console.log(`${label} could not be set up busy (setup)`); bad++; continue; }
    await p.waitForTimeout(1500);
    const lru = () => p.evaluate(async () => (await import('/src/gfx/lru.js')).cacheStats());
    const F = await frames(2), L0 = PROFILE ? await lru() : null, CV = await cvRate(3), L1 = PROFILE ? await lru() : null, wk = await work(3);
    if (PROFILE){ const d = L1.map(c => { const o = L0.find(x => x.name === c.name) || {drops: 0}; return [c.name, c.drops - o.drops, Math.round(c.px/1e3) + 'k/' + Math.round(c.budget/1e3) + 'k']; }).filter(r => r[1] > 0); console.log('   caches letting go in 3 s: ' + (d.map(r => r.join(' ')).join(' | ') || 'none')); }
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOW}); const FS = await frames(SECS); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
    console.log(`${label} ${r}: ${F.calls} drawing calls a frame (scene ${F.world}, interface ${F.hud}; at most ${MAX_CALLS}); work p50 ${wk} ms (at most ${MAX_WORK}); ${CV.rate} canvases made a second (at most ${MAX_CV}); frames p50 ${FS.p50} ms p95 ${FS.p95} ms at CPU/${SLOW} (full speed p50 ${F.p50})`);
    if (F.world < 50){ bad++; console.log(`   the scene itself not drawn: ${F.world} calls a frame outside the interface`); }
    const row = {scene: label.trim(), calls: F.calls, scene_: F.world, hud: F.hud, work: wk, cv: CV.rate};
    if (F.calls > MAX_CALLS){ bad++; console.log(`   too many drawing calls a frame: ${F.calls}`); }
    if (wk != null && wk > MAX_WORK){ bad++; console.log(`   the frame's work too long: ${wk} ms`); }
    if (CV.rate > MAX_CV){ bad++; console.log(`   too many canvases made: ${CV.rate} a second, by ${CV.top.map(([k, n]) => k + ' ' + n).join(' | ')}`); }
    if (PROFILE && CV.top.length) console.log('   canvases made in the 3 s: ' + CV.top.map(([k, n]) => k + ' ' + n).join(' | '));
    if (PROFILE){ const P = await prof(2); console.log('   (a frame) by caller: ' + P.a.map(([k, n]) => `${k} ${n}`).join(' | ')); console.log('   by line: ' + P.l.map(([k, n]) => `${k} ${n}`).join(' | ')); console.log('   by call: ' + P.k.map(([k, n]) => `${k} ${n}`).join(' | ')); console.log('   canvases made by: ' + P.cv.map(([k, n]) => `${k} ${n}`).join(' | ')); }
    // a hero's page settled over it (the arena's bout is watched only while no sheet is open: it has none)
    if (kind !== 'arena'){
      // the hero's page in a dungeon; elsewhere the first full-screen sheet among a hero's page, the Company and the guild
      let ok = false, cov = null, which = null;
      for (const pick of ['hero', 'ghero', 'company', 'guild', 'ledger']){
        const opened = await p.evaluate(pick => { const q = window.__iq, H = q.hud; if (window.__dfPrev === undefined) window.__dfPrev = H.modal; const prev = window.__dfPrev;
          if (pick === 'hero'){ if (!(H.mode === 'run' && q.run && !q.run.result)) return false; H.open({k: 'hero', id: q.run.heroes[0].id}); }
          else H.open(pick === 'ghero' ? {k: 'ghero', name: Object.keys(q.guild.heroes)[0], prev} : {k: pick, prev}); return !!H.modal; }, pick);
        if (!opened) continue; ok = true; which = pick; await p.waitForTimeout(1500); cov = await p.evaluate(() => window.__iq.hud.coversScene ? window.__iq.hud.coversScene() : null);
        if (cov !== false) break; await p.evaluate(() => { window.__iq.hud.modal = window.__dfPrev || null; }); await p.waitForTimeout(300); }
      const FH = await frames(2); row.sheet = FH.calls; row.sheetScene = FH.world;
      if (PROFILE && ok){ const P = await prof(1); console.log('   sheet by line: ' + P.l.map(([k, n]) => `${k} ${n}`).join(' | ')); }
      console.log(`${''.padEnd(19)} the ${which || 'no'} sheet open${ok ? '' : ' (did not open)'}${cov === false ? ' (none of them covers the screen here)' : ''}: ${FH.calls} drawing calls a frame (scene ${FH.world}, at most ${MAX_SHEET_WORLD}; interface ${FH.hud}); full speed p50 ${FH.p50} ms`);
      if (cov !== false && FH.world > MAX_SHEET_WORLD){ bad++; console.log(`   the scene drawn under a full-screen sheet: ${FH.world} calls a frame`); }
      await p.evaluate(() => { window.__iq.hud.modal = window.__dfPrev || null; window.__dfPrev = undefined; }); await p.waitForTimeout(900);
      const FB = await frames(1); if (FB.world < 50){ bad++; console.log(`   the scene not drawn again once the sheet closed: ${FB.world} calls a frame`); } }
    rows.push(row);
    await p.evaluate(() => { const q = window.__iq; q.hud.modal = null; q.hud.watchScene = false; if (q.endWar) q.endWar(); q.setSpeed(1); });
  }
  if (INFO) console.log('ROWS ' + JSON.stringify(rows));
  if (errs.length){ bad++; console.log('page errors: ' + errs.slice(0, 4).join(' / ')); }
  await b.close();
  console.log(bad ? `scene frame checks FAIL: ${bad} problem(s)` : 'scene frame checks pass');
})();
