// Shots of the north's set pieces (M6.7, iq-m5-352, view/townstage4.js) at phone size (iPhone 16 Pro): each of the 26
// staged on demand with __iq.testHappen(act, {at: 'sig'}) in its own place (a guild at rank C, the north open), watched a
// while, then captured. Needs the local server and Playwright. Usage: node tools/northpieces352.cjs <outdir> [port] [acts]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/north352/pieces', PORT = process.argv[3] || process.env.PORT || 8872, ONLY = process.argv[4] ? process.argv[4].split(',') : null;
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  const SHOTS = await p.evaluate(async () => { const N = await import('/src/sim/northplaces.js'); return N.NORTH_SIGS.map(S => ['piece_' + S.place + '_' + S.act, S.act, S.place, {dur: S.when === 'night' ? 3 : 2.5, k0: .2}, 8, S.when === 'night' ? 22 : 11]); });
  for (const [file, id, place, o, secs, hour] of SHOTS){ if (ONLY && !ONLY.includes(file) && !ONLY.includes(id)) continue;
    const key = await p.evaluate(async ([id, place, o, hour]) => { const q = window.__iq, G = q.guild, DAY = 1800;
      // a fair, a caravan's camp, a war camp or a new village: the first of its kind the realm has (days passed until one stands)
      if (/^(fair|caravan|war|village)$/.test(place)){ const dyn = () => ((G.realm.dyn && G.realm.dyn.places) || []).find(p => p.dyn === place); for (let i = 0; i < 90 && !dyn(); i++) q.advance(DAY); if (!dyn()) return null; place = dyn().id; }
      G.realm.rank = 'C'; G.realm.welcomed = true; (await import('/src/sim/changes.js')).syncDyn(G); q.setSpeed(1); G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place, party: Object.keys(G.heroes).slice(0, 4), carry: [], arrived: G.clock, readyAt: G.clock + 20*DAY});
      for (const h of Object.values(G.heroes)){ h.duty = 'rest'; h.injuredUntil = 0; }
      const day = Math.floor(G.clock / DAY) + 1; G.clock = day*DAY + hour*DAY/24; G.realm.lastHour = Math.floor(G.clock/(DAY/24)); G.realm.lastDay = Math.floor(G.clock/DAY);
      q.hud.open({k: 'town', place}); await new Promise(r => setTimeout(r, 4000)); const t = q.town; t.stage.tests.length = 0; for (const [k, A] of t.stage.acts){ t.stage.end(A); t.stage.acts.delete(k); }
      return q.testHappen(id, Object.assign({at: 'sig'}, o)); }, [id, place, o, hour]);
    if (!key){ console.log('no', place, 'for', file); continue; }
    for (let i = 0; i < 120; i++){ const ok = await p.evaluate(k => { const A = window.__iq.town.stage.acts.get(k); return !A || A.ready; }, key); if (ok) break; await p.waitForTimeout(500); }
    await p.waitForTimeout(secs*1000);
    // the set piece low on the screen, clear of the Company's card at the top
    await p.evaluate(k => { const t = window.__iq.town, A = t.stage.acts.get(k); if (!A) return; const f = A.focus || A.spot; t.stage.follow = false; t.cam = [f[0] - 2.4, f[1] - 2.4]; }, key); await p.waitForTimeout(700);
    const st = await p.evaluate(k => { const A = window.__iq.town.stage.acts.get(k); return A ? {cast: A.all.size, objs: A.objs.length, lights: A.lights.length, place: window.__iq.town.place} : null; }, key);
    await p.screenshot({path: `${OUT}/${file}.png`}); console.log('shot', file, key, JSON.stringify(st));
  }
  if (errs.length) console.log('errors:', [...new Set(errs)].slice(0, 12).join('\n'));
  await b.close();
})();
