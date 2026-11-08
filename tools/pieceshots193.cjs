// Shots of the third batch's set pieces (iq-m5-193, view/townstage3.js) at phone size: each staged on demand with
// __iq.testHappen(id, {at: 'sig'}) in its own town (else Greywater), watched a while, then captured. Needs the local
// server (python3 -m http.server <port>) and Playwright. Usage: node tools/pieceshots193.cjs <outdir> [port] [names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/pieces193', PORT = process.argv[3] || process.env.PORT || 8765, ONLY = process.argv[4] ? process.argv[4].split(',') : null;
/* [file, piece, place, opts, seconds to watch, hour of day] */
const SHOTS = [
  ['piece_furnace', 'furnace', 'cinderhold', {dur: 5, k0: .3}, 14, 21], ['piece_holmgang', 'holmgang', 'hrimgard', {dur: 1.5, k0: .1}, 12, 12],
  ['piece_militia', 'militia', 'town', {dur: 2.5, k0: .1}, 10, 10], ['piece_moontide', 'moontide', 'gullhaven', {dur: 5, k0: .2}, 12, 22],
  ['piece_mummers', 'mummers', 'fair', {dur: 2.5, k0: .35}, 12, 18], ['piece_beastshow', 'beastshow', 'fair', {dur: 1.5, k0: .3, v: 1}, 10, 14],
  ['piece_hedgelay', 'hedgelay', 'thornby', {dur: 6, k0: .2}, 10, 11], ['piece_drovers', 'drovers', 'thornby', {dur: 6, k0: .05}, 30, 18],
  ['piece_thatchbee', 'thatchbee', 'fenwick', {dur: 5, k0: .2}, 10, 11], ['piece_lowwater', 'lowwater', 'reedmarsh', {dur: 5, k0: .25}, 12, 10],
  ['piece_signon', 'signon', 'caravan', {dur: 2.5, k0: .2}, 10, 11], ['piece_sortie', 'sortie', 'war', {dur: 2, k0: .2}, 10, 9],
  ['piece_firstyear', 'firstyear', 'village', {dur: 5, k0: .7}, 10, 11], ['piece_eggs', 'eggs', 'gullhaven', {dur: 2.5, k0: .2}, 10, 11],
  ['piece_beggarking', 'beggarking', 'highmoor', {dur: 2.5, k0: .2}, 10, 22], ['piece_challenge', 'challenge', 'millbrook', {dur: 1.5, k0: .1}, 10, 12]
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  for (const [file, id, place, o, secs, hour] of SHOTS){ if (ONLY && !ONLY.includes(file) && !ONLY.includes(id)) continue;
    const key = await p.evaluate(async ([id, place, o, hour]) => { const q = window.__iq, G = q.guild, DAY = 1800;
      // a fair, a caravan's camp, a war camp or a new village: the first of its kind the realm has (days passed until one stands)
      if (/^(fair|caravan|war|village)$/.test(place)){ const dyn = () => ((G.realm.dyn && G.realm.dyn.places) || []).find(p => p.dyn === place); for (let i = 0; i < 90 && !dyn(); i++) q.advance(DAY); if (!dyn()) return null; place = dyn().id; }
      q.setSpeed(1); G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place, party: Object.keys(G.heroes).slice(0, 4), carry: [], arrived: G.clock, readyAt: G.clock + 20*DAY});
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
