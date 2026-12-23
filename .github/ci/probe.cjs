// temporary: Turfstead and Merchants' Rise in a real browser at the iPhone 16 Pro's size, and the realm map's work beside the build before
const { spawnSync, spawn } = require('child_process'); const port = process.argv[2];
const VIEWS = [['turfstead', [32, 17], 11], ['turfstead', [48, 17], 15, 3], ['turfstead', [44, 17], 22, 6], ['merchantsrise', [53, 17], 11], ['merchantsrise', [40, 14], 16], ['merchantsrise', [53, 17], 21]];
const INIT = () => { const Q = window.__cost = {ms: 0, frames: 0, draws: 0, tex: 0, cv: 0}; const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = f => raf(t => { const a = performance.now(); try { f(t); } finally { Q.ms += performance.now() - a; Q.frames++; } });
  for (const K of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (K) for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'texImage2D', 'texSubImage2D']){ const o = K.prototype[n]; if (o) K.prototype[n] = function(...a){ Q[n[0] === 't' ? 'tex' : 'draws']++; return o.apply(this, a); }; }
  window.__run = async () => { const Q = window.__cost; Object.assign(Q, {ms: 0, frames: 0, draws: 0, tex: 0}); await new Promise(r => setTimeout(r, 3000)); const f = Q.frames || 1; return {ms: +(Q.ms/f).toFixed(1), fps: +(f/3).toFixed(1), draws: Math.round(Q.draws/f), tex: +(Q.tex/f).toFixed(2)}; }; };
async function look(tag, prt, full){
  const { chromium } = require('playwright'), b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); await p.addInitScript(INIT);
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${prt}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3500);
  await p.evaluate(async () => { const q = window.__iq, M = await import('/src/sim/realm.js'); q.hud.modal = null; const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (M.weatherAt(g).k === 'clear') break; } q.setSpeed(1); });
  const shot = async n => { const f = await p.screenshot({type: 'jpeg', quality: 66}); console.log(`IMG ${tag}-${n} ` + f.toString('base64')); };
  for (const [name, at] of [['map-hrimgard', [1620, 700]], ['map-saltmere', [3200, 1740]]]){ try {
      const r = await p.evaluate(async at => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(2500); q.hud.arrived = null; const m = q.realmMap; m.follow = false; m.glide = null; m.focus(...at); q.zoom(1.5, 'realm'); await wait(5000); return {cam: m.cam, cost: await window.__run()}; }, at);
      console.log(tag, name, JSON.stringify(r)); await shot(name); } catch (e){ console.log(tag, name, String(e).split('\n')[0]); } }
  for (const [i, [id, cam, hour, dig]] of (full ? VIEWS : [['cragfoot', [30, 30], 11]]).entries()){ try { const r = await p.evaluate(async ([id, cam, hour, dig]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), g = q.guild, D = 1800;
      if (dig != null){ g.realm.pu = g.realm.pu || {}; g.realm.pu.dig = {n: dig*3}; } g.clock = (Math.floor(g.clock/D) + 1)*D + hour*D/24; q.advance(1);
      q.hud.watchScene = false; q.hud.open({k: 'town', place: id}); for (let i = 0; i < 200 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === id); i++) await wait(250); await wait(1200);
      q.town.cam = cam; q.zoom(1, 'town'); await wait(1500); for (let i = 0, ok = 0; i < 80 && ok < 4; i++){ await wait(200); ok = q.town.skipped ? 0 : ok + 1; } await wait(400); return {people: q.town.walkers ? q.town.walkers.length : -1, dig: q.town.L.dig && q.town.L.dig.v, cost: await window.__run()}; }, [id, cam, hour, dig]);
      console.log(tag, id, hour, JSON.stringify(r)); if (full) await shot(`${id}-${i}`);
    } catch (e){ console.log(tag, id, String(e).split('\n')[0]); } }
  console.log(tag, 'page errors', errs.length, [...new Set(errs)].slice(0, 6).join(' | ')); await b.close(); }
(async () => {
  const g = spawnSync('sh', ['-c', 'git fetch -q --depth 60 origin claude/new-places-1-m71bcs && git worktree add -q /tmp/before be9c7f3f && git -C /tmp/before log --oneline -1'], {encoding: 'utf8'}); console.log(g.stdout, g.stderr);
  const s = spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/before', stdio: 'ignore', detached: true}); await new Promise(r => setTimeout(r, 1500));
  await look('after', port, true); await look('before', '8766', false); process.kill(-s.pid);
})().catch(e => { console.log('probe', e.stack); });
