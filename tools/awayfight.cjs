// A fight being watched as the phone goes to another app and comes back (his photo of 26 Dec: a raid replay, paused, left
// for another app; back in the game the replay was gone and its numbers and skill names stood over the quiet hall), in the
// real game at phone size. The page is really hidden and shown again, only its leaving time set back. Prints one line a
// case and "watched fights hold" when every one passes; exits 1 otherwise.
//   replay   a raid replay paused or at 1x, away 45 seconds, 3 minutes or 15 (the start page between): SINCE YOU LEFT over
//            it when there is news, CLOSE back to it, at the moment it was left; left by the MAP, nothing of it hangs on
//   reload   the page ended while away: the game opens on the replay again, as far as it had played, as paused as it was
//   live     a raid on the hall fought as you left: what went by is not shown in a heap; one that ended is told on the sheet
//   scene    a beast's fight watched, paused, away: still there; a page over it a while: its numbers do not pile up
// Usage: node tools/awayfight.cjs [port] [shotdir]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('./police/fixedguild.cjs');
const PORT = process.argv[2] || process.env.PORT || '8765', OUT = process.argv[3] || null, HEAP = 12;
(async () => {
  if (OUT) require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(), fails = [], errs = []; p.on('pageerror', e => errs.push(String(e)));
  const say = (ok, name, r) => { console.log(`${ok ? 'ok  ' : 'BAD '} ${name}: ${JSON.stringify(r)}`); if (!ok) fails.push(name); }, shot = async n => { if (OUT) await p.screenshot({path: `${OUT}/${n}.png`}); };
  const ready = async () => { await p.waitForFunction(() => window.__iq && window.__iq.guild && window.__iq.hud, null, {timeout: 90000}); await p.waitForFunction(() => !__iq.start.on || (__iq.start.info && !__iq.catching && document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter'})) && false), null, {timeout: 120000, polling: 300}); };
  const now = () => p.evaluate(() => { const q = __iq, H = q.hud, R = H.raidRun, v = q.views; return {mode: H.mode, page: H.modal && H.modal.k, replay: !!H.raidAgain, tick: H.raidAgain && R ? R.tick : null, nums: v.hall.nums.length + v.hall.fx.length, scene: v.scene.nums.length, watch: !!H.watchScene}; });
  /* put away and shown again after secs, waited until time away is settled (and the start page left) */
  const away = async (secs, hold) => { await p.evaluate(secs => { const G = __iq.guild, set = h => { Object.defineProperty(document, 'hidden', {value: h, configurable: true}); document.dispatchEvent(new Event('visibilitychange')); };
      set(true); G.leftAt -= secs*1000; if (G.leftAtS) G.leftAtS -= secs*1000; G.at = G.leftAt; globalThis.__HEAP = 0; if (!globalThis.__HF){ globalThis.__HF = 1; const f = () => { const v = __iq.views; globalThis.__HEAP = Math.max(globalThis.__HEAP, v.hall.nums.length, v.scene.nums.length); requestAnimationFrame(f); }; requestAnimationFrame(f); } set(false); }, secs);
    await p.waitForTimeout(1800); await p.waitForFunction(() => !__iq.catching, null, {timeout: 120000}); await ready(); await p.waitForTimeout(700); };
  const close = async () => { const r = await p.evaluate(() => { const H = __iq.hud; if (!(H.modal && H.modal.k === 'away')) return false; const F = H.footInfo; if (!F) return false; F.fn(); return true; }); await p.waitForTimeout(500); return r; };
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await ready();
  await p.evaluate(() => { const q = __iq; q.guild.realm.welcomed = true; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} q.setSpeed(0); for (let i = 0; i < 24*12; i++) q.advance(75); q.hud.modal = null; });
  const raid = () => p.evaluate(() => { const q = __iq, G = q.guild, R = G.realm.raids; if (R) R.protectUntil = 0; for (const h of Object.values(G.heroes)) h.injuredUntil = 0; q.raidSoon(1); for (let i = 0; i < 1440 && !G.realm.raids.live; i++){ if (!G.realm.raids.plan) q.raidSoon(1); q.advance(5); } return G.realm.raids.live ? G.realm.raids.live.start : null; });      /* (their road from home first) */
  const at = await raid(); if (at == null) say(false, 'a raid to watch again', 'none came');
  await p.evaluate(() => { const q = __iq; for (let i = 0; i < 400 && q.guild.realm.raids.live; i++) q.advance(20); });
  /* the replay opened and played at 1x until numbers stand over it */
  const replay = async pause => { await p.evaluate(at => { __iq.hud.modal = null; __iq.hud.onWatchRaid(at); __iq.setSpeed(2); }, at); await p.waitForFunction(() => __iq.hud.raidRun && __iq.hud.raidAgain && __iq.hud.raidRun.tick > 60 && __iq.views.hall.nums.length > 1, null, {timeout: 120000}); await p.evaluate(s => __iq.setSpeed(s), pause ? 0 : 1); await p.waitForTimeout(200); return now(); };
  for (const [secs, pause] of [[180, true], [45, true], [900, true], [180, false]]){ const name = `replay ${pause ? 'paused' : 'at 1x'}, away ${secs} s`, a = await replay(pause); if (secs === 180) await shot(`${pause ? 'paused' : 'playing'}-before`); await away(secs); const s = await now(), had = await close(), z = await now(); if (secs === 180) await shot(`${pause ? 'paused' : 'playing'}-after`);
    say(z.mode === 'hall' && z.replay && (pause ? z.tick === a.tick : z.tick >= a.tick && z.tick < a.tick + 240), name, {before: a, back: s, sheet: had, closed: z});
    await p.evaluate(() => __iq.hud.open({k: 'realm'})); await p.waitForTimeout(400); await p.evaluate(() => __iq.hud.open({k: 'hallmap'})); await p.waitForTimeout(1200); const q = await now(); say(!q.replay && !q.nums, name + ', left by the map', q); if (secs === 180 && pause) await shot('paused-left'); }
  { const a = await replay(true); await p.evaluate(() => { Object.defineProperty(document, 'hidden', {value: true, configurable: true}); document.dispatchEvent(new Event('visibilitychange')); }); await p.reload(); await ready(); await p.waitForTimeout(1500); await p.waitForFunction(() => !__iq.catching, null, {timeout: 120000}); await close(); await p.waitForFunction(() => __iq.hud.raidRun && !__iq.hud.raidRun.catching, null, {timeout: 60000}).catch(() => {}); await p.waitForTimeout(500); const z = await now(), sp = await p.evaluate(() => __iq.hud.speed);
    say(z.mode === 'hall' && z.replay && z.tick === a.tick && sp === 0, 'reload in a paused replay', {before: a, back: z, speed: sp}); await shot('reload'); await p.evaluate(() => __iq.hud.open({k: 'realm'})); await p.waitForTimeout(300); }
  { await p.evaluate(() => __iq.setSpeed(0)); const st = await raid(); await p.evaluate(() => { __iq.hud.open({k: 'hallmap'}); __iq.setSpeed(1); }); await p.waitForFunction(() => __iq.hud.raidRun && __iq.hud.raidRun.tick > 100 && __iq.views.hall.nums.length, null, {timeout: 120000}).catch(() => {});
    const L = () => p.evaluate(() => ({live: !!__iq.guild.realm.raids.live, tick: __iq.hud.raidRun && __iq.hud.raidRun.tick, told: ((__iq.guild.realm.report || {}).raids || []).length, page: __iq.hud.modal && __iq.hud.modal.k, most: globalThis.__HEAP || 0}));
    const a = await L(); await away(40); let z = await L(); say(st != null && a.tick > 100 && z.most <= HEAP, 'a raid live in the hall, away 40 s', {before: a, back: z}); await shot('live'); if (!z.told){ await close(); await away(1500); z = await L(); } await shot('told');
    say(!z.live && z.told > 0 && z.page === 'away' && z.most <= HEAP, 'the raid ended while away, told on the sheet', z); await close(); }
  { await p.evaluate(async () => { __iq.setSpeed(0); __iq.hud.open({k: 'realm'}); await __iq.testBeast('greymaw'); __iq.setSpeed(2); }); await p.waitForFunction(() => __iq.hud.watchScene && __iq.views.scene.nums.length > 1, null, {timeout: 120000}).catch(() => {}); await p.evaluate(() => __iq.setSpeed(0)); await p.waitForTimeout(200);
    const T = () => p.evaluate(() => __iq.sceneRun && __iq.sceneRun.tick), t0 = await T(), a = await now(); await away(180); await close(); const z = await now(), t1 = await T(); say(a.watch && z.mode === 'scene' && Math.abs(t1 - t0) < 5, 'a beast\'s fight paused, away 180 s', {before: a, back: z, tick: [t0, t1]}); await shot('scene');
    await p.evaluate(() => { __iq.setSpeed(1); __iq.hud.open({k: 'handbook'}); }); await p.waitForTimeout(6000); const q = await now(); say(q.scene <= HEAP + 8, 'a page over the fight for 6 s', q); }
  if (errs.length) say(false, 'page errors', errs.slice(0, 4)); await b.close();
  console.log(fails.length ? `watched fights fail: ${fails.join('; ')}` : 'watched fights hold'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('watched fights fail: ' + (e && e.stack || e)); process.exit(1); });
