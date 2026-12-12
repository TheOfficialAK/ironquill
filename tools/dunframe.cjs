// A busy dungeon fight's frames (iq-m5-404; the user's iPhone 16 Pro on live 401, 12 Dec: "frame rate drops often in
// dungeons": FPS 15, work 21 ms and 9,401 drawing calls a frame in a fight on Grade IV floor 4; 5,428 walking; 12,135 with
// a hero's page open over the dungeon). A veteran guild from the save corpus, five of the Company at about his level,
// a Grade IV contract stepped to a fight with several foes up, at the iPhone 16 Pro's size (402 x 874 at 3x):
//   - the drawing calls of a frame at full speed in the fight (the median; MAX_CALLS at most), split into the world's and
//     the interface's;
//   - the canvases made each second in the fight (MAX_CV at most: a phone has only so much canvas memory);
//   - with a full-screen sheet (a hero's page) open and settled over the fight: the world is not drawn under it
//     (MAX_SHEET_WORLD world calls a frame at most) and the frame's calls stay low;
//   - the frame times at CPU/SLOW (p50 and p95, info: a shared machine's timings wander), and the time the frame's own
//     work took at full speed (WORK p50, MAX_WORK at most).
// PROFILE=1 also prints who made the drawing calls (sampled by the caller's stack) and the walk between fights.
// Usage: node tools/dunframe.cjs [port]   (SITES=cinderfield,ravenscar SLOW=4 SECS=3 MAX_CALLS MAX_CV MAX_WORK MAX_SHEET_WORLD)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), zlib = require('zlib');
const PORT = process.argv[2] || process.env.PORT || '8765', ROOT = path.join(__dirname, '..');
const SITES = (process.env.SITES || 'cinderfield,ravenscar').split(','), SLOW = +(process.env.SLOW || 4), SECS = +(process.env.SECS || 3), PROFILE = !!process.env.PROFILE;
const MAX_CALLS = +(process.env.MAX_CALLS || 4000), MAX_CV = +(process.env.MAX_CV || 60), MAX_WORK = +(process.env.MAX_WORK || 16), MAX_SHEET_WORLD = +(process.env.MAX_SHEET_WORLD || 0);
const LV = +(process.env.LV || 34);
const corpus = label => { const dir = path.join(ROOT, 'tools/savecorpus'), b = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, label + '.json.br')));
  const S = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, b, label + '.json.br'))).toString()), keys = Object.assign({}, S.keys), now = Date.now();
  const restamp = o => { if (!o) return; o.at = now - 5000; if (o.atS != null) o.atS = now - 5000; };
  const rebase = s => { const o = JSON.parse(s); restamp(o); restamp(o.guild); return JSON.stringify(o); };
  keys['ironquill.guild'] = rebase(keys['ironquill.guild']); delete keys['ironquill.m1.run']; delete keys['ironquill.start'];
  return keys; };
const HOOK = () => { const D = globalThis.__DF = {calls: 0, cv: 0, prof: null, every: 4, k: 0, part: null, parts: {}};
  const who = (n, ln) => String(new Error().stack).split('\n').slice(2, 12).filter(l => !/framemeter\.js|stillframe\.js/.test(l)).slice(0, n).map(l => { const m = l.match(/at (?:(\S+) )?\(?.*\/src\/([^:]+):(\d+)/); return m ? `${m[2]}:${m[1] || '?'}${ln ? ':' + m[3] : ''}` : null; }).filter(Boolean);
  D.who = who;
  const ce = Document.prototype.createElement; Document.prototype.createElement = function(t, o){ if (String(t).toLowerCase() === 'canvas'){ D.cv++; if (D.prof || D.cvw){ const k = who(3, true).join(' < ') || '?'; if (D.prof) D.prof.cv[k] = (D.prof.cv[k] || 0) + 1; if (D.cvw) D.cvw[k] = (D.cvw[k] || 0) + 1; } } return ce.call(this, t, o); };
  const P = CanvasRenderingContext2D.prototype;
  for (const k of ['drawImage', 'fillRect', 'fill', 'stroke', 'fillText', 'putImageData', 'clearRect', 'strokeRect']){ const f = P[k]; if (typeof f !== 'function') continue;
    P[k] = function(...a){ D.calls++; if (D.part) D.parts[D.part] = (D.parts[D.part] || 0) + 1;
      if (D.prof && ++D.k % D.every === 0){ const L = who(3);
        const key = L[0] || '?', key2 = L.slice(0, 2).join(' < '); D.prof.a[key] = (D.prof.a[key] || 0) + D.every; D.prof.b[key2] = (D.prof.b[key2] || 0) + D.every; D.prof.k[k] = (D.prof.k[k] || 0) + D.every; }
      return f.apply(this, a); }; } };
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true});
  await c.addInitScript(HOOK);
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e.message || e).slice(0, 200)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  const keys = corpus('veteran'); await p.evaluate(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, keys);
  await p.reload(); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); await p.waitForTimeout(2500);
  for (let i = 0; i < 20 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1500); }
  const cdp = await c.newCDPSession(p);
  // the frame loop wrapped once: the world's and the interface's calls, and the frame's own work (its drawing, as the meter's WORK)
  await p.evaluate(() => { const q = window.__iq, D = globalThis.__DF, V = q.view, H = q.hud, vd = V.draw, hd = H.draw;
    V.draw = function(...a){ const was = D.part; D.part = 'world'; D.worldN = (D.worldN || 0) + 1; try { return vd.apply(this, a); } finally { D.part = was; } };
    H.draw = function(...a){ const was = D.part; D.part = 'hud'; const t0 = performance.now(); try { return hd.apply(this, a); } finally { D.part = was; D.hudMs = performance.now() - t0; } }; });
  const frames = secs => p.evaluate(secs => new Promise(res => { const D = globalThis.__DF, fr = [], dc = [], dw = [], dh = [], wn = []; let last = performance.now(), c0 = D.calls, w0 = D.parts.world || 0, h0 = D.parts.hud || 0, n0 = D.worldN || 0; const t0 = last;
    const tick = () => { const t = performance.now(); fr.push(t - last); dc.push(D.calls - c0); dw.push((D.parts.world || 0) - w0); dh.push((D.parts.hud || 0) - h0); wn.push((D.worldN || 0) - n0); c0 = D.calls; w0 = D.parts.world || 0; h0 = D.parts.hud || 0; n0 = D.worldN || 0; last = t;
      if (t - t0 < secs*1000) requestAnimationFrame(tick); else { const med = A => { A = A.slice(1).sort((x, y) => x - y); return A[A.length >> 1]; }, F = fr.slice(1).sort((x, y) => x - y);
        res({n: F.length, p50: +F[F.length >> 1].toFixed(1), p95: +F[Math.floor(F.length*.95)].toFixed(1), calls: med(dc), world: med(dw), hud: med(dh), worldDrawn: wn.slice(1).reduce((s, v) => s + v, 0)}); } };
    requestAnimationFrame(tick); }), secs);
  const work = secs => p.evaluate(secs => new Promise(res => { const M = globalThis.__IQ_FM; const S = window.__iq.guild.settings = Object.assign({}, window.__iq.guild.settings || {}, {meter: true});
    setTimeout(() => { const ms = M.ms.slice().sort((a, b) => a - b); S.meter = false; res(ms.length ? +ms[ms.length >> 1].toFixed(1) : null); }, secs*1000); }), secs);
  const prof = async secs => { await p.evaluate(() => { globalThis.__DF.prof = {a: {}, b: {}, k: {}, cv: {}}; }); await p.waitForTimeout(secs*1000);
    return p.evaluate(() => { const P = globalThis.__DF.prof; globalThis.__DF.prof = null; const top = (O, n) => Object.entries(O).sort((a, b) => b[1] - a[1]).slice(0, n); return {a: top(P.a, 22), b: top(P.b, 14), k: top(P.k, 8), cv: top(P.cv, 10)}; }); };
  const cvRate = async secs => { const a = await p.evaluate(() => { const D = globalThis.__DF; D.cvw = {}; return D.cv; }); await p.waitForTimeout(secs*1000);
    const [b, top] = await p.evaluate(() => { const D = globalThis.__DF, W = D.cvw; D.cvw = null; return [D.cv, Object.entries(W).sort((x, y) => y[1] - x[1]).slice(0, 6)]; });
    if (PROFILE) console.log('   canvases made (rate window) by: ' + top.map(([k, n]) => `${k} ${n}`).join(' | '));
    return +((b - a)/secs).toFixed(1); };
  for (const site of SITES){
    // a Grade IV contract with five of the Company at about his level, stepped to a fight with several foes up
    const r = await p.evaluate(async ({site, LV}) => { const q = window.__iq, G = q.guild, names = Object.keys(G.heroes).slice(0, 5); for (const n of names) G.heroes[n].lv = LV;
      G.realm.trip = Object.assign(G.realm.trip || {}, {party: names}); q.hud.modal = null; q.hud.showResult = null;
      let run = null, best = null;
      for (const seed of [41, 57, 73, 89, 101]){ run = q.testRun({seed, site, weather: null}); q.setSpeed(0);
        for (let k = 0; k < 90000 && !run.result; k++){ q.step(1); if (run.inFight && run.foes.filter(f => f.alive && f.aware).length >= 4) break; }
        const up = run.foes.filter(f => f.alive && f.aware).length; if (run.inFight && up >= 4){ best = {seed, up}; break; } }
      if (!best) return null; q.setSpeed(1); q.zoom(null, 'run'); return {seed: best.seed, up: best.up, heroes: run.heroes.length, names: names.join('/') + ' -> ' + run.heroes.map(h => h.name).join('/'), floor: run.floor || 0}; }, {site, LV});
    if (!r){ console.log(`${site.padEnd(11)} no busy fight found (setup)`); bad++; continue; }
    if (PROFILE) console.log(`   party: ${r.names}`);
    await p.waitForTimeout(1500);
    const F = await frames(2), cvs = await cvRate(3), wk = await work(3);
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOW}); const FS = await frames(SECS); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
    const inF = await p.evaluate(() => { const R = window.__iq.run; return {fight: !!R.inFight, up: R.foes.filter(f => f.alive && f.aware).length, fx: (window.__iq.view.fx || []).length, nums: (window.__iq.view.nums || []).length}; });
    console.log(`${site.padEnd(11)} fight (seed ${r.seed}, ${r.heroes} heroes, ${r.up} foes up; at the end ${inF.up} up, ${inF.fx} effects, ${inF.nums} numbers): ${F.calls} drawing calls a frame (world ${F.world}, interface ${F.hud}; at most ${MAX_CALLS}); work p50 ${wk} ms (at most ${MAX_WORK}); ${cvs} canvases made a second (at most ${MAX_CV}); frames p50 ${FS.p50} ms p95 ${FS.p95} ms at CPU/${SLOW} (${FS.n} in ${SECS}s; full speed p50 ${F.p50})`);
    if (F.calls > MAX_CALLS){ bad++; console.log(`   too many drawing calls a frame in a fight: ${F.calls}`); }
    if (wk != null && wk > MAX_WORK){ bad++; console.log(`   the frame's work too long in a fight: ${wk} ms`); }
    if (cvs > MAX_CV){ bad++; console.log(`   too many canvases made in a fight: ${cvs} a second`); }
    if (PROFILE){ const P = await prof(2); console.log('   by caller: ' + P.a.map(([k, n]) => `${k} ${n}`).join(' | ')); console.log('   by caller < its caller: ' + P.b.map(([k, n]) => `${k} ${n}`).join(' | ')); console.log('   by call: ' + P.k.map(([k, n]) => `${k} ${n}`).join(' | ')); console.log('   canvases made by: ' + P.cv.map(([k, n]) => `${k} ${n}`).join(' | '));
      const why = await p.evaluate(async () => { try { const F = await import(new URL('src/gfx/font.js', location.href).href); return JSON.stringify(F.RUNS.why) + ' kept ' + F.RUNS.made + ' hit ' + F.RUNS.hit; } catch (e){ return 'n/a ' + e.message; } }); console.log('   text written letter by letter, by why (since the start): ' + why); }
    // a hero's page over the fight, settled: the world stands still under it
    await p.evaluate(() => { const q = window.__iq; q.hud.open({k: 'hero', id: q.run.heroes[0].id}); }); await p.waitForTimeout(1500);
    const FH = await frames(2);
    console.log(`${''.padEnd(11)} hero's page open: ${FH.calls} drawing calls a frame (world ${FH.world} over ${FH.worldDrawn} world draws in 2s, at most ${MAX_SHEET_WORLD} a frame; interface ${FH.hud}); full speed p50 ${FH.p50} ms`);
    if (FH.world > MAX_SHEET_WORLD){ bad++; console.log(`   the dungeon drawn under a full-screen sheet: ${FH.world} calls a frame`); }
    if (PROFILE){ const P = await prof(2); console.log('   by caller (sheet): ' + P.a.slice(0, 14).map(([k, n]) => `${k} ${n}`).join(' | ')); }
    await p.evaluate(() => { window.__iq.hud.modal = null; }); await p.waitForTimeout(800);
    const FB = await frames(1); if (FB.world < 50){ bad++; console.log(`   the dungeon not drawn again once the sheet closed: ${FB.world} world calls a frame`); }
    if (PROFILE){ // the walk: steps on till the fight is over and they walk
      const w = await p.evaluate(() => { const q = window.__iq, R = q.run; q.setSpeed(0); for (let k = 0; k < 40000 && !R.result && R.inFight; k++) q.step(1); for (let k = 0; k < 600 && !R.result; k++) q.step(1); q.setSpeed(1); return {fight: !!R.inFight, result: !!R.result}; });
      await p.waitForTimeout(1200); const FW = await frames(2), wkW = await work(2); console.log(`${''.padEnd(11)} walking (${w.fight ? 'still in a fight' : 'out of fight'}): ${FW.calls} calls a frame (world ${FW.world}, interface ${FW.hud}); work p50 ${wkW} ms`);
      const P = await prof(2); console.log('   by caller (walk): ' + P.a.slice(0, 16).map(([k, n]) => `${k} ${n}`).join(' | ')); }
  }
  if (errs.length){ bad++; console.log('page errors: ' + errs.slice(0, 4).join(' / ')); }
  await b.close();
  console.log(bad ? `dungeon frame checks FAIL: ${bad} problem(s)` : 'dungeon frame checks pass');
})();
