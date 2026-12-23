// temporary: the towns' edges in a real browser at the iPhone 16 Pro's size, look and work beside the build before
const { spawnSync, spawn } = require('child_process'); const port = process.argv[2];
const VIEWS = [['town', 'W', 11], ['saltmere', 'E', 11], ['cinderhold', 'N', 11], ['reedmarsh', 'S', 11], ['coldwater', 'W', 11, 1], ['millbrook', 'S', 11], ['halfspan', 'W', 11], ['highmoor', 'S', 22], ['whalesend', 'E', 11], ['starfall', 'W', 11], ['driftholm', 'S', 11]];
const INIT = () => { const Q = window.__cost = {ms: 0, frames: 0, draws: 0, tex: 0, cv: 0}; const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = f => raf(t => { const a = performance.now(); try { f(t); } finally { Q.ms += performance.now() - a; Q.frames++; } });
  for (const K of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (K) for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'texImage2D', 'texSubImage2D']){ const o = K.prototype[n]; if (o) K.prototype[n] = function(...a){ Q[n[0] === 't' ? 'tex' : 'draws']++; return o.apply(this, a); }; }
  const ce = document.createElement.bind(document); document.createElement = (n, ...a) => { if (String(n).toLowerCase() === 'canvas') Q.cv++; return ce(n, ...a); }; };
async function look(tag, prt, shots){
  const { chromium } = require('playwright'), b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); await p.addInitScript(INIT);
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${prt}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3500);
  await p.evaluate(async () => { const q = window.__iq, M = await import('/src/sim/realm.js'); q.hud.modal = null; const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (M.weatherAt(g).k === 'clear') break; } q.setSpeed(1); });
  for (const [id, side, hour, winter] of VIEWS){ try { const r = await p.evaluate(async ([id, side, hour, winter]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms));
      const g = q.guild, D = 1800, dayNow = Math.floor(g.clock/D) + 1, day = winter ? Math.ceil(dayNow/336)*336 - 40 : dayNow; g.clock = day*D + hour*D/24; q.advance(1);
      q.hud.watchScene = false; q.hud.open({k: 'town', place: id}); for (let i = 0; i < 200 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === id); i++) await wait(250); await wait(1200);
      const d = q.town.L.d, W = d.W, H = d.H, n = side === 'N' || side === 'S' ? W : H, at = k => side === 'N' ? k : side === 'S' ? (H - 1)*W + k : side === 'W' ? k*W : k*W + W - 1;
      let best = [0, 0], a = -1; for (let k = 0; k <= n; k++){ const t = k < n && (d.tiles[at(k)] === 2 || d.tiles[at(k)] === 1 && d.fk[at(k)] !== 4 && d.fk[at(k)] !== 5); if (t){ if (a < 0) a = k; } else if (a >= 0){ if (k - a > best[1] - best[0]) best = [a, k]; a = -1; } }
      const m = best[1] ? (best[0] + best[1])/2 : n/2, cam = {N: [m, 2], S: [m, H - 2], W: [2, m], E: [W - 2, m]}[side];
      const settle = async () => { await wait(1500); for (let i = 0, ok = 0; i < 80 && ok < 4; i++){ await wait(200); ok = q.town.skipped ? 0 : ok + 1; } await wait(400); };
      const cost = async () => { const Q = window.__cost; Object.assign(Q, {ms: 0, frames: 0, draws: 0, tex: 0, cv: 0}); await wait(3000); const f = Q.frames || 1; return {ms: +(Q.ms/f).toFixed(1), fps: +(f/3).toFixed(1), draws: Math.round(Q.draws/f), tex: +(Q.tex/f).toFixed(2), cv: Q.cv}; };
      q.town.cam = [W/2, H/2]; q.zoom(1, 'town'); await settle(); const mid = await cost(); q.town.cam = cam; await settle(); const edge = await cost(); return {run: best, cam, mid, edge}; }, [id, side, hour, winter]);
      console.log(tag, id, JSON.stringify(r)); if (shots || id === 'town' || id === 'saltmere'){ const f = await p.screenshot({type: 'jpeg', quality: 62}); console.log(`IMG ${tag}-${id} ` + f.toString('base64')); }
      if (shots && (id === 'cinderhold' || id === 'highmoor')){ await p.evaluate(async () => { window.__iq.zoom(.6, 'town'); await new Promise(r => setTimeout(r, 6000)); }); const f = await p.screenshot({type: 'jpeg', quality: 62}); console.log(`IMG ${tag}-${id}-far ` + f.toString('base64')); }
    } catch (e){ console.log(tag, id, String(e).split('\n')[0]); } }
  console.log(tag, 'page errors', errs.length, [...new Set(errs)].slice(0, 6).join(' | ')); await b.close(); }
(async () => {
  const g = spawnSync('sh', ['-c', 'git fetch -q --depth 60 origin claude/new-places-1-m71bcs && git worktree add -q /tmp/before 8632214e && git -C /tmp/before log --oneline -1'], {encoding: 'utf8'}); console.log(g.stdout, g.stderr);
  const s = spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/before', stdio: 'ignore', detached: true}); await new Promise(r => setTimeout(r, 1500));
  await look('after', port, true); await look('before', '8766', false); process.kill(-s.pid);
})().catch(e => { console.log('probe', e.stack); });
