// temporary: Orrinsrest and The Guildmoot in a real browser at the iPhone 16 Pro's size, and the realm map's work beside the build before
const { spawnSync, spawn } = require('child_process'); const port = process.argv[2];
const VIEWS = [['orrinsrest', [52, 14], 11], ['orrinsrest', [52, 28], 16], ['orrinsrest', [50, 14], 23], ['guildmoot', [50, 13], 11, 1], ['guildmoot', [58, 12], 15, 1], ['guildmoot', [50, 13], 23, 1]];
const INIT = () => { const Q = window.__cost = {ms: 0, frames: 0, draws: 0, tex: 0}; const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = f => raf(t => { const a = performance.now(); try { f(t); } finally { Q.ms += performance.now() - a; Q.frames++; } });
  window.__run = async () => { const Q = window.__cost; Object.assign(Q, {ms: 0, frames: 0}); await new Promise(r => setTimeout(r, 3000)); const f = Q.frames || 1; return {ms: +(Q.ms/f).toFixed(1), fps: +(f/3).toFixed(1)}; }; };
async function look(prt){
  const { chromium } = require('playwright'), b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); await p.addInitScript(INIT);
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${prt}/?dev=1&gl=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3500);
  await p.evaluate(async () => { const q = window.__iq, M = await import('/src/sim/realm.js'); q.hud.modal = null; const g = q.guild; g.realm.welcomed = true; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (M.weatherAt(g).k === 'clear') break; } q.setSpeed(1); });
  const shot = async n => console.log(`IMG ${n} ` + (await p.screenshot({type: 'jpeg', quality: 66})).toString('base64'));
  for (const [i, [id, cam, hour, own]] of VIEWS.entries()){ try { const r = await p.evaluate(async ([id, cam, hour, own]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), g = q.guild, D = 1800, MO = await import('/src/sim/moot.js');
      g.clock = (Math.floor(g.clock/D) + 1)*D + hour*D/24; if (g.realm.trip) Object.assign(g.realm.trip, {phase: 'home', place: own ? id : g.realm.trip.place, readyAt: 1e12, restUntil: 1e12});
      if (own){ const T = MO.mootTents(g); if (T[2]) (g.realm.war = g.realm.war || {}).log = [{ours: 1, by: T[2].id, at: g.clock}]; if (T.length > 1) T[T.length - 1].q.stand = -80; } q.advance(1);
      q.hud.watchScene = false; q.hud.open({k: 'town', place: id}); for (let i = 0; i < 200 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === id); i++) await wait(250); await wait(1200);
      q.town.follow = null; q.town.followId = null; q.town.cam = cam; q.zoom(1, 'town'); await wait(1500); for (let i = 0, ok = 0; i < 80 && ok < 4; i++){ await wait(200); ok = q.town.skipped ? 0 : ok + 1; } await wait(5000);
      const W = [...(q.town.walkers.values ? q.town.walkers.values() : q.town.walkers)], own2 = W.filter(w => w.moot || w.airs != null); return {tents: MO.mootTents(g).map(t => [t.look, t.stand]), hands: own2.length, out: own2.filter(w => !w.bgone && !w.away).length, doing: own2.map(w => w.task ? w.task.act : w.path && w.path.length ? 'walks' : '-').join(), cost: await window.__run()}; }, [id, cam, hour, own]);
      console.log('look', id, hour, JSON.stringify(r)); await shot(`${id}${i}`); } catch (e){ console.log('look', id, String(e).split('\n')[0]); } }
  for (const [n, x, y] of [['maporrin', 1560, 1090], ['mapmoot', 2900, 2510]]) try { await p.evaluate(async ([x, y]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), g = q.guild; g.clock = (Math.floor(g.clock/1800) + 1)*1800 + 11*75; q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(2500); q.setSpeed(0); q.hud.arrived = null; q.hud.banner = null; const m = q.realmMap; m.follow = false; m.glide = null; if (m.clouds) m.clouds.length = 0; m.focus(x, y); q.zoom(2.2, 'realm'); await wait(9000); }, [x, y]); await shot(n); } catch (e){ console.log('look', n, String(e).split('\n')[0]); }
  console.log('page errors', errs.length, [...new Set(errs)].slice(0, 6).join(' | ')); await b.close(); }
(async () => {
  await look(port); const g = spawnSync('sh', ['-c', 'git fetch -q --depth 80 origin claude/new-places-1-m71bcs && git worktree add -q /tmp/before 9f67e7f9 && git -C /tmp/before log --oneline -1'], {encoding: 'utf8'}); console.log(g.stdout, g.stderr);
  const s = spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/before', stdio: 'ignore', detached: true}); await new Promise(r => setTimeout(r, 1500));
  const R = (tag, args, env) => { const r = spawnSync('node', args, {encoding: 'utf8', env: Object.assign({}, process.env, env), timeout: 300000}); console.log(tag, (r.stdout || '').trim().split('\n').slice(-14).join('\n' + tag + ' '), (r.stderr || '').slice(-300)); };
  for (const k of [1, 2]) for (const [n, q] of [['before', '8766'], ['after', port]]) R(`map ${n} ${k}`, ['tools/sceneframe.cjs', q], {SCENES: 'realm,realm@night', PORT: q});
  R('towns', ['tools/sceneframe.cjs', port], {SCENES: 'town:orrinsrest,town:guildmoot,town:turfstead,town:coldwater', PORT: port}); process.kill(-s.pid); process.exit(0);
})().catch(e => { console.log('probe', e.stack); process.exit(0); });
