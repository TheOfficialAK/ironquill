// Time away, checked in the real game (iq-m5-072, the user, 2 Nov): a guild some days in is sent away for half an hour,
// an hour, a day, three days and a week; for each, the realm must live no more than the rule allows (src/sim/awaytime.js
// awayLived), nothing but the WHILE YOU WERE AWAY cover may be drawn while it is settled (no visible fast-forward), a
// road scene or raid under way must stand at the present when the cover lifts, and Since you left must open. Prints the
// settling time for each and "away checks pass" when all hold. Shots (the cover and the sheet) go to the folder given.
// Usage: node tools/awaycheck.cjs [shotdir] [port]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('./police/fixedguild.cjs');
const OUT = process.argv[2] || '/tmp/awaycheck', PORT = process.argv[3] || process.env.PORT || '8765';
const CASES = [['30min', 1800], ['1hour', 3600], ['1day', 86400], ['3days', 3*86400], ['7days', 7*86400], ['mid-contract', 86400, true], ['mid-contract-long', 86400, 200]];      // the last two leave in the middle of a contract (the last one longer than is played unseen)      // the last leaves in the middle of a contract
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
    q.setSpeed(0); for (let k = 0; k < 140; k++){ q.advance(300); if (q.run && !q.run.result) q.step(4000); } q.hud.modal = null; q.setSpeed(1); q.hud.open({k: 'realm'}); });
  await p.waitForTimeout(800);
  const fails = [];
  for (const [name, secs, mid] of CASES){
    // (the last case waits only on a contract that has long to go: the one the case before left is played out and the next
    // one met at its door, 440; it could end within the case's own few hundred ticks, and no other begin in time)
    if (mid === 200) await p.evaluate(() => { const q = window.__iq, old = q.run; for (let k = 0; k < 800 && (!q.run || q.run.result || q.run === old); k++){ if (q.run && !q.run.result) q.step(4000); q.advance(300); } });
    if (mid) await p.evaluate(() => { const q = window.__iq; for (let k = 0; k < 400 && !(q.run && !q.run.result); k++) q.advance(60); if (q.run && !q.run.result) q.step(300); });
    await p.evaluate(n => { globalThis.__IQ_AWAY_TICKS = typeof n === 'number' ? n : 0; }, mid);
    await p.evaluate(() => { if (globalThis.__AWF) return; globalThis.__AWF = {n: 0}; const f = () => { globalThis.__AWF.n++; requestAnimationFrame(f); }; requestAnimationFrame(f); });      // frames counted
    const f0 = await p.evaluate(() => globalThis.__AWF.n);
    const r0 = await p.evaluate(async secs => { const q = window.__iq, M = await import('/src/sim/awaytime.js'); globalThis.__IQ_AWAY = {};
      const clock0 = q.guild.clock; q.away(secs); return {clock0, lived: M.awayLived(secs), cap: M.AWAY_CAP}; }, secs);
    // wait while the catch-up is under way, by frames rather than the clock (iq-m5-180): it settles AWAY_BUDGET ms a frame,
    // so a loaded machine takes longer in seconds but not in frames; only STUCK frames in a row with nothing settled (or
    // the hard cap) mean it never finishes. (Until iq-m5-180 __iq.catching sat inside a comment, so this waited 0.4 s.)
    const STUCK = 300, w0 = Date.now(); let lastLeft = Infinity, at = 0, wait = null;
    for (;;){ const s = await p.evaluate(() => { const q = window.__iq, A = globalThis.__IQ_AWAY, C = q.catching; return {busy: !!C || !!(A.begin && !A.end), left: C ? C.left : 0, n: globalThis.__AWF.n}; });
      if (!s.busy) break;
      if (s.left < lastLeft - 1e-9){ lastLeft = s.left; at = s.n; }
      else if (s.n - at > STUCK){ wait = `${STUCK} frames in a row with nothing settled (${(s.left/3600).toFixed(2)} sim h left)`; break; }
      if (Date.now() - w0 > 20*60e3){ wait = 'still settling after 20 minutes'; break; }
      await p.waitForTimeout(25); }
    await p.waitForTimeout(400);
    // (a raid under way is caught up behind its own dark cover a slice a frame, main.js raidView RAID_CATCH: the cover is
    // only lifted once it stands at the present, so it is measured then, RAID_WARM.max seconds at most)
    for (let k = 0; k < 160 && await p.evaluate(() => !!(window.__iq.raidRun && window.__iq.raidRun.catching)); k++) await p.waitForTimeout(50);
    const r = await p.evaluate(() => { const q = window.__iq, A = globalThis.__IQ_AWAY, g = q.guild, Rp = g.realm.report || {}, DT = .05;
      const sr = q.sceneRun, rr = q.raidRun, L = g.realm.raids && g.realm.raids.live;
      return {settleMs: A.end && A.begin ? A.end.t - A.begin.t : null, livedClock: A.end ? A.end.clock - A.begin.from : null, end: A.begin && A.begin.end, clock: A.end && A.end.clock, world: A.world || 0,
        sheet: q.hud.modal && q.hud.modal.k, opened: !!(A.end && A.end.opened), shouldOpen: !!(A.end && (A.end.lived > 600 || Rp.inside || Rp.door || (Rp.log || []).length || (Rp.levels || []).length)), ticks: A.ticks || 0, inside: !!Rp.inside, door: !!Rp.door, days: Rp.days, contracts: (Rp.log || []).length, levels: (Rp.levels || []).map(([n, a, z]) => `${n} ${a}>${z}`).join(', '), hours: Rp.hours, livedH: Rp.lived,
        raidBehind: L && rr && !rr.result ? Math.floor(Math.max(0, g.clock - L.start)/DT) - rr.tick : 0}; });
    const PACE = 1.5, allowed = r0.lived*PACE;
    const frames = await p.evaluate(f0 => globalThis.__AWF.n - f0, f0);
    if (r.livedClock == null) fails.push(`${name}: time away never finished${wait ? ` (${wait})` : ''}`);
    else if (r.livedClock > allowed + 1e-3 + 0.05) fails.push(`${name}: the realm lived ${(r.livedClock/PACE/3600).toFixed(3)} h, the rule allows ${(r0.lived/3600).toFixed(3)} h`);
    if (r0.lived > r0.cap + 1e-6) fails.push(`${name}: the rule's own worth passes its cap`);
    if (r.world) fails.push(`${name}: a scene was drawn ${r.world} times while time away was being settled (a visible fast-forward)`);
    if (mid === 200 && !r.inside) fails.push(`${name}: a contract longer than is played unseen did not wait for you`);
    if (r.raidBehind > 40) fails.push(`${name}: the raid under way was ${r.raidBehind} ticks behind the present when the cover lifted`);
    if (r.shouldOpen && !r.opened) fails.push(`${name}: Since you left did not open`);
    if (r.opened && r.sheet !== 'away') console.log(`  (${name}: Since you left opened, and ${r.sheet ? 'the ' + r.sheet + ' sheet' : 'a scene'} was showing ${'0.4 s'} later)`);
    await p.screenshot({path: `${OUT}/${name}-since.png`});
    console.log(`${name.padEnd(6)} away ${(secs/3600).toFixed(1)} h: lived ${(r0.lived/3600).toFixed(2)} h (clock ${(r.livedClock/PACE/3600).toFixed(2)} h), ${r.days} in-game day(s), ${r.contracts} contract(s), levels ${r.levels || 'none'}; settled in ${r.settleMs == null ? '-' : Math.round(r.settleMs)} ms over ${frames} frames${r.ticks ? ` (${r.ticks} ticks of the contract under way)` : ""}${r.inside ? '; still in the dungeon' : ''}${r.door ? '; at a dungeon door' : ''}`);
    await p.evaluate(() => { window.__iq.hud.open({k: 'realm'}); }); await p.waitForTimeout(500);
  }
  // the cover as it looks while a long absence settles (it rarely shows for long: held here for the shot)
  await p.evaluate(() => { window.__iq.hud.catchUpTest = {left: 5400, total: 16200, real: 3*86400, log: []}; }); await p.waitForTimeout(400);
  await p.screenshot({path: `${OUT}/cover.png`}); await p.evaluate(() => { window.__iq.hud.catchUpTest = null; });
  // (iq-m5-216) time away by the server's clock: a save left two hours ago is opened with the phone's clock as it was,
  // moved on three days, moved back a day, an older save stamped by the device only, and offline (the clock's HEAD
  // request refused): by the server it is two hours every time; offline the device's clock, capped at a day, and the
  // save light's line says so
  { await p.evaluate(() => window.__iq.save && window.__iq.save());
    const dump = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
    const H2 = 2*3600e3, DAY = 86400e3;
    const CLOCKS = [['honest', 0, true, true, [7200, 240]], ['phone +3 days', 3*DAY, true, true, [7200, 240]], ['phone -1 day', -DAY, true, true, [7200, 240]],
      ['device stamp only, +3 days', 3*DAY, false, true, [7200, 240]], ['offline, +3 days', 3*DAY, true, false, [86400, 5], true], ['offline, honest', 0, true, false, [7200, 240], true]];
    for (const [name, shift, withS, online, [want, tol], noted] of CLOCKS){
      const real = Date.now(), g = JSON.parse(dump['ironquill.guild']); g.at = real - H2; g.atS = withS ? real - H2 : null; g.leftAt = null;
      const store = Object.assign({}, dump, {'ironquill.guild': JSON.stringify(g)});
      const c2 = await b.newContext({viewport: {width: 402, height: 874}}), p2 = await c2.newPage(); const e2 = []; p2.on('pageerror', e => e2.push(String(e)));
      await c2.addInitScript(([store, shift]) => { if (!sessionStorage.getItem('aw216')){ localStorage.clear(); for (const k in store) localStorage.setItem(k, store[k]); sessionStorage.setItem('aw216', '1'); }
        globalThis.__IQ_AWAY = {}; if (shift){ const D = Date; class FD extends D { constructor(...a){ if (a.length) super(...a); else super(D.now() + shift); } static now(){ return D.now() + shift; } } globalThis.Date = FD; } }, [store, shift]);
      if (!online) await p2.route('**/*', r => r.request().method() === 'HEAD' ? r.abort() : r.continue());
      await p2.goto(`http://localhost:${PORT}/?dev=1`);
      /* (until the game is up and has counted the time away, a minute at most, never a fixed wait: a loaded machine boots it slower) */
      await p2.waitForFunction(() => window.__iq && globalThis.__IQ_AWAY && globalThis.__IQ_AWAY.begin, null, {timeout: 60000}).catch(() => {}); await p2.waitForTimeout(1000);
      const R = await p2.evaluate(async () => { const A = globalThis.__IQ_AWAY || {}, H = await import('/src/view/header.js'), q = window.__iq; if (!q) return {real: 0, src: 'the game never came up', where: ''}; return {real: A.begin ? A.begin.real : 0, src: q.clock && q.clock.src, where: H.saveState(q.hud, null).where}; });
      const ok = Math.abs(R.real - want) <= tol, says = /device's clock/.test(R.where);
      console.log(`clock: ${name.padEnd(28)} read ${R.src}, away counted ${(R.real/3600).toFixed(2)} h (want ${(want/3600).toFixed(2)} h)${says ? '; the save light says the device clock was used' : ''}`);
      if (!ok) fails.push(`clock ${name}: away counted ${Math.round(R.real)} s, wanted ${want} s`);
      if (online && R.src !== 'server') fails.push(`clock ${name}: the server's clock was not read (${R.src})`);
      if (noted && !says) fails.push(`clock ${name}: the save light's line does not say the device's clock was used`);
      if (!noted && says) fails.push(`clock ${name}: the save light says the device's clock was used though the server's was read`);
      if (e2.length) fails.push(`clock ${name}: page errors: ${[...new Set(e2)].slice(0, 3).join(' | ')}`);
      await c2.close(); } }
  if (errs.length) fails.push('page errors: ' + [...new Set(errs)].slice(0, 5).join(' | '));
  console.log(fails.length ? 'AWAY CHECKS FAIL:\n' + fails.join('\n') : 'away checks pass');
  await b.close();
})();
