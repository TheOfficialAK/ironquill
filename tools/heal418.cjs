// Lost pictures come back by themselves (iq-m5-418; the user, 22 Dec: "the screens randomly go spastic until i close fully
// and reload"). In the real game, in the middle of a contract: a dark screen and a plain one leave the watch alone; then
// what a phone does to a page's canvases is done to it: every canvas the game keeps off the page is wiped (and the chip's
// context lost with them). With the watch held back the words, icons, portraits and heroes must go and stay gone, the
// picture on the user's phone; let go, the game must save, load itself again and stand where it was: the same sheet open,
// the same contract no earlier than it was, the words back, and why written down (src/view/heal.js).
//   node tools/heal418.cjs [port] [shotdir]     OLD=1: a build without heal.js, the first half only
const { chromium } = require('./police/fixedguild.cjs');
const PORT = process.argv[2] || process.env.PORT || '8765', OUT = process.argv[3] || null, OLD = !!process.env.OLD;
(async () => {
  if (OUT) require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(), bad = [];
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.addInitScript(() => { const all = globalThis.__CANVASES = [], mk = document.createElement.bind(document); document.createElement = (k, o) => { const c = mk(k, o); if (String(k).toLowerCase() === 'canvas') all.push(new WeakRef(c)); return c; }; });
  const wait = ms => p.waitForTimeout(ms), shot = async n => { if (OUT) await p.screenshot({path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 60, scale: 'css'}); };
  /* light pixels on the screen: the words, icons and faces are light on dark panels */
  const light = () => p.evaluate(() => { const s = document.getElementById('screen'), t = document.createElementNS('http://www.w3.org/1999/xhtml', 'canvas'); t.width = 402; t.height = 874; const q = t.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(s, 0, 0, 402, 874); const d = q.getImageData(0, 0, 402, 874).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 420) n++; return n; });
  const wipe = () => p.evaluate(() => { let n = 0; if (globalThis.__IQ_GLTEST) globalThis.__IQ_GLTEST.lose(); for (const r of globalThis.__CANVASES){ const c = r.deref(); if (!c || c.isConnected || !c.width) continue; let g = null; try { g = c.getContext('2d'); } catch (e) {} if (!g) continue; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.restore(); n++; } return n; });
  const url = `http://localhost:${PORT}/?dev=1&glhw=1`;
  await p.goto(url); await wait(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(3000);
  await p.evaluate(() => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} q.setSpeed(0); let k = 0; while (!q.run && k++ < 400) q.advance(300);
    for (let i = 0; i < 400 && !q.run.result && !q.run.foes.some(f => f.alive && f.aware); i++) q.step(20); q.hud.modal = null; q.hud.banner = null; });
  await wait(2500);
  const at = () => p.evaluate(() => { const q = window.__iq, r = q.run, m = q.hud.modal; return {seed: r && r.seed, tick: r && r.tick, k: m && m.k, name: m && m.name, day: Math.floor(q.guild.clock/86400), gold: q.guild.gold, looks: (globalThis.__IQ_HEAL || {}).looks, went: (globalThis.__IQ_HEAL || {}).went}; });
  await shot('1-fight-before'); const L0 = await light();
  await p.evaluate(() => { const q = window.__iq; q.hud.open({k: 'ghero', name: Object.keys(q.guild.heroes)[1]}); }); await wait(1500); await shot('2-hero-before'); const H0 = await light(), A0 = await at();
  if (!A0.seed) bad.push('no contract to stand in');
  if (!OLD){      /* sound pictures: the plain screen for a while, then a black one */
    await wait(7000); const s = await at(); if (s.went) bad.push('it refreshed itself on a sound screen'); if (!(s.looks > 1)) bad.push('the watch never looked');
    /* (iq-m5-419) what the game lets go on purpose is never read as lost: every trim and every rest at once, over and over with the watch looking every fifth of a second, here and on the way to the map and back */
    const T0 = await p.evaluate(async () => { const H = globalThis.__IQ_HEAL, M = await import('/src/view/memtrim.js'), q = window.__iq, was = H.every, wait = ms => new Promise(r => setTimeout(r, ms)), m = q.hud.modal; H.every = .2; H.why = null; const n0 = H.looks, px0 = M.REST.px + M.MEMS.px;
      for (let i = 0; i < 12; i++){ if (i === 4) q.hud.open({k: 'realm'}); if (i === 8) q.hud.open({k: 'hallmap'}); M.memTrim('test', 0); M.memRest(-1); await wait(700); }
      q.hud.modal = m; await wait(700); H.every = was; let a = {}; try { a = JSON.parse(localStorage.getItem('ironquill.alive') || '{}'); } catch (e) {}
      return {looks: H.looks - n0, why: H.why, went: H.went, px: M.REST.px + M.MEMS.px - px0, trail: (a.trail || []).length, tex: a.texMB, kept: a.keptMpx}; });
    console.log('let go on purpose, over and over: ' + JSON.stringify(T0)); if (T0.went || T0.why) bad.push('pictures let go on purpose were read as lost: ' + T0.why); if (!(T0.looks > 15 && T0.px > 1e6)) bad.push('the letting go was not tried');
    if (!(T0.trail > 0 && T0.tex > 0 && T0.kept > 0)) bad.push('the memory log is not kept');
    await p.evaluate(() => { globalThis.__DARK = setInterval(() => { const s = document.getElementById('screen'), g = s.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, s.width, s.height); g.restore(); }, 10); }); await wait(7000); await p.evaluate(() => clearInterval(globalThis.__DARK));
    if ((await at()).went) bad.push('a black screen set the refresh off'); await p.evaluate(() => { globalThis.__IQ_HEAL.on = false; }); }
  const n = await wipe(); await wait(2500); await shot('3-hero-lost'); const H1 = await light(); await wait(9000); const H2 = await light();
  await p.evaluate(() => { window.__iq.hud.modal = null; }); await wait(1500); await shot('4-fight-lost'); const L1 = await light();
  console.log(`${n} kept canvases wiped: light pixels on the hero page ${H0} before, ${H1} after, ${H2} nine seconds on; in the fight ${L0} before, ${L1} after`);
  if (!(H2 < H0*.4)) bad.push('the loss was not made: the words are still there');
  if (!OLD){ await p.evaluate(nm => { window.__iq.hud.open({k: 'ghero', name: nm}); }, A0.name); await wait(300);
    const nav = p.waitForEvent('framenavigated', {timeout: 30000}).then(() => 1, () => 0); await p.evaluate(() => { globalThis.__IQ_HEAL.on = true; }); await wait(900); await shot('5-cover').catch(() => {});
    if (!await nav) bad.push('it never refreshed itself: ' + JSON.stringify(await p.evaluate(() => globalThis.__IQ_HEAL))); else { await p.waitForFunction(() => window.__iq && window.__iq.guild && window.__iq.hud && window.__iq.hud.modal && window.__iq.hud.modal.k === 'ghero', null, {timeout: 60000}).catch(() => bad.push('it did not come back to the sheet that was open')); await wait(3500);
      const A1 = await at(), H3 = await light(), log = await p.evaluate(() => JSON.parse(localStorage.getItem('ironquill.heals') || '[]')); await shot('6-hero-healed');
      console.log(`back by itself: ${JSON.stringify(A1)}, before ${JSON.stringify(A0)}; light pixels ${H3}; written down ${JSON.stringify(log)}`);
      if (A1.seed !== A0.seed || !(A1.tick >= A0.tick)) bad.push('the contract is not where it was'); if (A1.name !== A0.name) bad.push('another sheet than the one that was open'); if (A1.gold !== A0.gold && A1.seed !== A0.seed) bad.push('the guild is not as it was');
      if (!(H3 > H0*.7)) bad.push('the words did not come back'); if (log.length !== 1 || !log[0].v || !log[0].why || log[0].up == null || log[0].keptMB == null) bad.push('why was not written down whole');
      await p.evaluate(() => { window.__iq.hud.modal = null; }); await wait(1500); await shot('7-fight-healed'); } }
  if (errs.length) bad.push('page errors: ' + [...new Set(errs)].slice(0, 4).join(' / '));
  await b.close(); for (const t of bad) console.log('FAULT: ' + t); if (!bad.length) console.log('lost pictures checks pass');
})();
