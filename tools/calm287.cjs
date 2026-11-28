// Battery saver (iq-m5-287): the game's own work a drawn frame (its frame() timed) on each surface, the battery saver on
// and off in turn in one page (the machine is shared, so like is compared with like in the same moments), and with
// PROFILE=1 where a frame's time goes (a CPU profile of each surface with the saver off, self time by function).
// The surfaces: a dungeon fight (a lit dungeon), a dungeon's quiet walk (quiet), a town at dusk, the Guild Quarter, the realm map.
// Usage: node tools/calm287.cjs <port> [frames a turn] [rounds] [surfaces]   (SLOW=4 the CPU slowed like a phone, the
// default; DSF=3 the screen's pixel ratio, the default, as an iPhone Pro; PROFILE=1 the profile too)
const { chromium } = require('playwright');
const PORT = process.argv[2] || '18620', NF = +(process.argv[3] || 90), ROUNDS = +(process.argv[4] || 3), ONLY = process.argv[5] ? process.argv[5].split(',') : null;
(async () => {
  // the browser's own processes, found by a profile folder of this run's own, so their CPU time can be read (/proc): the
  // work a frame costs whatever else the machine is doing (a frame's wall time on a shared machine swings by half)
  const fs = require('fs'), os = require('os'), path = require('path'), DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'calm287-'));
  const c = await chromium.launchPersistentContext(DIR, {viewport: {width: 402, height: 874}, deviceScaleFactor: +(process.env.DSF || 3), hasTouch: true, isMobile: true}), b = {close: () => c.close()}, p = c.pages()[0] || await c.newPage();
  const cpu = () => { const P = new Map(), root = new Set();
    for (const d of fs.readdirSync('/proc')){ if (!/^\d+$/.test(d)) continue; try { const f = fs.readFileSync(`/proc/${d}/stat`, 'utf8').split(') ')[1].split(' '); P.set(d, {pp: f[1], t: +f[11] + +f[12]}); if (fs.readFileSync(`/proc/${d}/cmdline`, 'utf8').includes(DIR)) root.add(d); } catch (e) {} }
    let t = 0; const by = {}; for (const [d, q] of P){ let x = d, n = 0; while (x && !root.has(x) && n++ < 12) x = (P.get(x) || {}).pp; if (x && root.has(x)){ t += q.t; let ty = 'browser'; try { const m = fs.readFileSync(`/proc/${d}/cmdline`, 'utf8').match(/--type=([a-z-]+)/); if (m) ty = m[1]; } catch (e) {} by[ty] = (by[ty] || 0) + q.t*10; } }
    cpu.by = by; return t*10; };      /* (ms: the browser and every process under it, utime and stime in ticks of 10 ms) */
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.addInitScript(() => { const raf = window.requestAnimationFrame.bind(window); globalThis.__calmT = []; window.requestAnimationFrame = cb => raf(t => { const t0 = performance.now(); cb(t); if (cb.name === 'frame') globalThis.__calmT.push(performance.now() - t0); }); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true;
    q.guild.rooms = Object.assign(q.guild.rooms || {}, {forge: 1, barracks: 1, tavern: 1, infirmary: 1}); });
  const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: +(process.env.SLOW || 4)});
  const at = hour => `g.clock = 100*DAY + Math.round(${hour}*75); g.realm.lastHour = Math.floor(g.clock/75); g.realm.lastDay = Math.floor(g.clock/DAY);`;
  const SURF = {
    fight: `q.hud.watchScene = false; q.hud.modal = null; const run = q.testRun({seed: 4400, site: 'palewatch'}); for (let k = 0; k < 60000 && !run.inFight && !run.result; k++) q.step(1); q.hud.modal = null; q.hud.toast = null; q.setSpeed(1); await wait(1500);`,
    quiet: `q.hud.watchScene = false; q.hud.modal = null; const run = q.testRun({seed: 4400, site: 'palewatch'}); for (let k = 0; k < 400 && !run.inFight && !run.result; k++) q.step(1); q.hud.modal = null; q.hud.toast = null; q.setSpeed(1); await wait(1500);`,      /* (iq-m5-338c) a dungeon's quiet corridor, the party walking before its first fight */
    town: `${at(19.4)} q.hud.watchScene = false; g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: 'town', party: Object.keys(g.heroes).slice(0, 4), carry: [], arrived: g.clock, readyAt: g.clock + 20*DAY});
      q.hud.open({k: 'town', place: 'town'}); for (let i = 0; i < 240 && !(q.town && q.town.ready && q.town.place === 'town' && q.hud.arriving == null); i++) await wait(250); q.town.cam = q.town.L.square.slice(); q.setSpeed(1); await wait(2500);`,
    hall: `${at(19.4)} q.hud.watchScene = false; q.hud.modal = null; { const V = await import('/src/sim/vault.js'), R = V.fixVault(g); R.live = null; R.plan = null; R.protectUntil = 1e12; if (g.realm.cult) g.realm.cult.threat = 0; } q.hud.open({k: 'hallmap'}); await wait(800); const H = q.hall; for (let i = 0; i < 60 && !(H.L && H.closed); i++) await wait(150); q.setSpeed(1); await wait(2000);`,
    realm: `${at(12)} q.hud.modal = null; q.hud.watchScene = false; q.hud.open({k: 'realm'}); const M = q.realm; M.cam = [2250, 1950]; M.follow = false; M.glide = null; await wait(400); for (let k = 0; k < 60 && !M.warm; k++) await wait(150); q.setSpeed(1); await wait(1500);`};
  const turn = async saver => { await p.evaluate(async ({saver}) => { const q = window.__iq; q.guild.settings = Object.assign(q.guild.settings || {}, {full: !saver});
      for (let f = 0; f < 15; f++) await new Promise(r => requestAnimationFrame(r)); globalThis.__calmT.length = 0; globalThis.__IQ_LIGHT = {n: 0, ms: 0, max: 0, all: []}; }, {saver});
    const c0 = cpu(), b0 = cpu.by, o = await p.evaluate(async ({NF, COUNT}) => { const P = CanvasRenderingContext2D.prototype, di = P.drawImage, fr = P.fillRect, W = {calls: 0, px: 0, fill: 0};
      if (COUNT){ P.drawImage = function(...a){ W.calls++; const im = a[0]; W.px += a.length >= 9 ? Math.abs(a[7]*a[8]) : a.length >= 5 ? Math.abs(a[3]*a[4]) : (im.width || 0)*(im.height || 0); return di.apply(this, a); };
        P.fillRect = function(...a){ W.fill += Math.abs(a[2]*a[3]); return fr.apply(this, a); }; }
      try { for (let f = 0; f < NF; f++) await new Promise(r => requestAnimationFrame(r)); } finally { P.drawImage = di; P.fillRect = fr; }
      const T = globalThis.__calmT.slice(), L = globalThis.__IQ_LIGHT, n = Math.max(1, T.length); return {T, light: L.n ? L.ms/L.n : 0, rays: (L.rays || 0)/n, calls: W.calls/n, px: W.px/n, fill: W.fill/n}; }, {NF, COUNT: !!process.env.COUNT}), c1 = cpu();
    o.cpu = (c1 - c0)/Math.max(1, o.T.length); o.by = Object.fromEntries(Object.entries(cpu.by).map(([k, v]) => [k, (v - (b0[k] || 0))/Math.max(1, o.T.length)])); if (process.env.BYPROC) console.log(saver ? 'saver' : 'full ', JSON.stringify(Object.fromEntries(Object.entries(o.by).map(([k, v]) => [k, +v.toFixed(1)])))); return o; };
  const stat = A => { const s = A.slice().sort((a, b) => a - b); return {med: s[Math.floor(s.length/2)], mean: s.reduce((a, v) => a + v, 0)/s.length, p90: s[Math.floor(s.length*.9)]}; };
  for (const [name, js] of Object.entries(SURF)){ if (ONLY && !ONLY.includes(name)) continue;
    await p.evaluate(new Function(`return (async () => { const q = window.__iq, g = q.guild, DAY = 1800, wait = ms => new Promise(r => setTimeout(r, ms)); ${js} })()`));
    if (process.env.WARM) await p.waitForTimeout(+process.env.WARM);      /* (iq-m5-338c) the first seconds' baking left out of the profile */
    if (process.env.PROFILE){ await p.evaluate(() => { window.__iq.guild.settings = Object.assign(window.__iq.guild.settings || {}, {full: true}); });
      await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {interval: 500}); await cdp.send('Profiler.start'); await p.waitForTimeout(5000);
      const {profile} = await cdp.send('Profiler.stop'); const self = new Map(), dt = profile.timeDeltas, byId = new Map(profile.nodes.map(n => [n.id, n]));
      let tot = 0; for (let i = 0; i < profile.samples.length; i++){ const n = byId.get(profile.samples[i]), cf = n.callFrame, k = (cf.functionName || '(anon)') + ' ' + (cf.url || '').replace(/^.*\/src\//, '') + ':' + (cf.lineNumber + 1); self.set(k, (self.get(k) || 0) + (dt[i] || 0)); tot += dt[i] || 0; }
      const top = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 18);
      console.log(`-- ${name}: self time over ${(tot/1000).toFixed(0)} ms`); for (const [k, v] of top) console.log(`   ${(v/tot*100).toFixed(1).padStart(5)}%  ${k}`);
      // the natives' callers: the JS function under each sample of drawImage, closePath, fillRect and the rest
      const parent = new Map(); for (const n of profile.nodes) for (const ch of n.children || []) parent.set(ch, n);
      const by = new Map(); for (let i = 0; i < profile.samples.length; i++){ let n = byId.get(profile.samples[i]); const nm = n.callFrame.functionName; if (n.callFrame.url) continue; if (nm === '(program)' || nm === '(idle)' || nm === '(garbage collector)') continue;
        let up = parent.get(n.id); while (up && !up.callFrame.url) up = parent.get(up.id); const k = nm + ' <- ' + (up ? (up.callFrame.functionName || '(anon)') + ' ' + up.callFrame.url.replace(/^.*\/src\//, '') + ':' + (up.callFrame.lineNumber + 1) : '?'); by.set(k, (by.get(k) || 0) + (dt[i] || 0)); }
      for (const [k, v] of [...by.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14)) console.log(`   ${(v/tot*100).toFixed(1).padStart(5)}%  ${k}`);
      // inclusive time by JS function (each sample counted once per function on its stack)
      const inc = new Map(); for (let i = 0; i < profile.samples.length; i++){ const seen = new Set(); let n = byId.get(profile.samples[i]); while (n){ const cf = n.callFrame; if (cf.url){ const k = (cf.functionName || '(anon)') + ' ' + cf.url.replace(/^.*\/src\//, '') + ':' + (cf.lineNumber + 1); if (!seen.has(k)){ seen.add(k); inc.set(k, (inc.get(k) || 0) + (dt[i] || 0)); } } n = parent.get(n.id); } }
      console.log('   inclusive:'); for (const [k, v] of [...inc.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(`   ${(v/tot*100).toFixed(1).padStart(5)}%  ${k}`); }
    if (process.env.BREAK){ const r = await p.evaluate(async ([NF, process_SRC]) => { const q = window.__iq, P = CanvasRenderingContext2D.prototype, di = P.drawImage, acc = {}, V = q.views, wc = q.worldCanvas, main = document.getElementById('screen');
        const tag = cv => cv === main ? 'screen' : cv === wc ? 'world' : cv === q.view.light || cv === V.town.light || cv === V.hall.light ? 'light' : cv === q.view.lightLo || cv === V.town.lightLo || cv === V.hall.lightLo ? 'lightLo' : cv.width*cv.height > 300000 ? 'big other' : 'small other';
        P.drawImage = function(...a){ const t0 = performance.now(); const r = di.apply(this, a); const src = a[0], k = tag(this.canvas) + (process_SRC && tag(this.canvas) === 'world' ? ' <- ' + (src === q.view.lightLo || src === V.town.lightLo || src === V.hall.lightLo ? 'lightLo' : src === q.view.light || src === V.town.light || src === V.hall.light ? 'light' : (src.width || 0) + 'x' + (src.height || 0)) : ''); const e = acc[k] || (acc[k] = {ms: 0, n: 0, px: 0}); e.ms += performance.now() - t0; e.n++; e.px += a.length >= 9 ? Math.abs(a[7]*a[8]) : a.length >= 5 ? Math.abs(a[3]*a[4]) : (src.width || 0)*(src.height || 0); return r; };
        const WP = Object.getPrototypeOf(q.view), wd = WP.draw, wl = WP.drawLabels, hd = q.hud.draw, sec = {world: 0, labels: 0, hud: 0};
        WP.draw = function(...a){ const t0 = performance.now(); try { return wd.apply(this, a); } finally { sec.world += performance.now() - t0; } };
        WP.drawLabels = function(...a){ const t0 = performance.now(); try { return wl.apply(this, a); } finally { sec.labels += performance.now() - t0; } };
        q.hud.draw = function(...a){ const t0 = performance.now(); try { return hd.apply(this, a); } finally { sec.hud += performance.now() - t0; } };
        globalThis.__IQ_LIGHT = {n: 0, ms: 0, max: 0, all: []};
        globalThis.__calmT.length = 0; for (let f = 0; f < NF; f++) await new Promise(r => requestAnimationFrame(r)); P.drawImage = di; WP.draw = wd; WP.drawLabels = wl; delete q.hud.draw;
        const LI = globalThis.__IQ_LIGHT, nn = globalThis.__calmT.length; acc['= world draw'] = {ms: sec.world, n: nn}; acc['= labels'] = {ms: sec.labels, n: nn}; acc['= hud'] = {ms: sec.hud, n: nn};
        acc['= light pass'] = {ms: LI.ms, n: LI.n}; acc['= moving lights'] = {ms: LI.dyn || 0, n: LI.n}; acc['= unit light'] = {ms: LI.ul || 0, n: LI.n}; acc['= light shadows'] = {ms: LI.shadow || 0, n: LI.n}; const n = globalThis.__calmT.length, tot = globalThis.__calmT.reduce((a, v) => a + v, 0);
        return {frame: tot/n, by: Object.fromEntries(Object.entries(acc).sort((x, y) => y[1].ms - x[1].ms).slice(0, 18).map(([k, v]) => [k, [+(v.ms/n).toFixed(2), +(v.n/n).toFixed(1), +((v.px || 0)/n/1e6).toFixed(3)]]))}; }, [NF, !!process.env.SRC]);
      console.log(`-- ${name} drawImage by target (ms a frame, calls a frame, million pixels a frame), frame ${r.frame.toFixed(1)} ms:`, JSON.stringify(r.by)); }
    const A = {full: [], saver: [], lf: [], ls: [], cf: [], cs: [], wf: [], ws: []};
    await turn(false); await turn(true);      /* (a turn of each first, not counted: the floor's rock, walls and lights are still being baked in their first seconds) */
    for (let r = 0; r < ROUNDS; r++) for (const sv of r % 2 ? [true, false] : [false, true]){ const o = await turn(sv); A[sv ? 'saver' : 'full'].push(...o.T); A[sv ? 'ls' : 'lf'].push(o.light); A[sv ? 'cs' : 'cf'].push(o.cpu); A[sv ? 'ws' : 'wf'].push(o); }
    const F = stat(A.full), S = stat(A.saver), avg = X => X.reduce((a, v) => a + v, 0)/X.length, lf = avg(A.lf), ls = avg(A.ls), cf = avg(A.cf), cs = avg(A.cs);
    if (process.env.COUNT){ const w = (X, k) => avg(X.map(o => o[k])); console.log(`${name.padEnd(6)} work a frame: rays cast full ${w(A.wf, 'rays').toFixed(0)}, saver ${w(A.ws, 'rays').toFixed(0)}; drawImage calls ${w(A.wf, 'calls').toFixed(0)} / ${w(A.ws, 'calls').toFixed(0)}; pixels drawn by them ${(w(A.wf, 'px')/1e6).toFixed(2)} / ${(w(A.ws, 'px')/1e6).toFixed(2)} M; filled ${(w(A.wf, 'fill')/1e6).toFixed(2)} / ${(w(A.ws, 'fill')/1e6).toFixed(2)} M`); }
    console.log(`${name.padEnd(6)} CPU a frame (the browser's processes) full ${cf.toFixed(1)} ms, saver ${cs.toFixed(1)} ms (${((1 - cs/cf)*100).toFixed(0)}% less);  wall: full quality  med ${F.med.toFixed(1)} mean ${F.mean.toFixed(1)} p90 ${F.p90.toFixed(1)} ms (light ${lf.toFixed(1)})   battery saver  med ${S.med.toFixed(1)} mean ${S.mean.toFixed(1)} p90 ${S.p90.toFixed(1)} ms (light ${ls.toFixed(1)})   ${((1 - S.mean/F.mean)*100).toFixed(0)}% less`); }
  if (errs.length) console.log('page errors:', errs.slice(0, 4).join(' | '));
  await b.close(); })();
