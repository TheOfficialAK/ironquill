// Screenshots of the town happenings (view/townstage.js) at phone size: each one staged on demand with
// __iq.testHappen(id, opts) in Greywater, watched for a while, then captured. Needs the local server
// (python3 -m http.server 8765, or PORT=...) and Playwright. Usage: node tools/townshots.cjs <outdir> [id,id,...]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/town', PORT = process.env.PORT || 8765, ONLY = process.argv[3] ? process.argv[3].split(',') : null;
/* [file, event, opts, seconds to watch, hour of day to set] */
const SHOTS = [
  ['brawl', 'brawl', {luck: 1}, 9, 21.5], ['brawl-lost', 'brawl', {luck: -1}, 12, 21.5], ['chase-thief', 'thief', {luck: 1}, 6, 11], ['horse', 'horse', {luck: -1}, 7, 10],
  ['fire', 'fire', {at: 'town', dur: 2.5, k0: .15}, 14, 15], ['chimney', 'bucket', {}, 14, 11], ['preacher', 'preacher', {at: 'town', dur: 3}, 9, 11], ['heckle', 'heckle', {luck: 1}, 12, 11],
  ['procession', 'procession', {at: 'town', dur: 1.5}, 14, 12], ['meet-child', 'child', {}, 6, 10], ['meet-swindle', 'swindle', {luck: 1}, 9, 11], ['market', 'market', {at: 'town', dur: 8}, 8, 9],
  ['circus', 'circus', {at: 'town', dur: 7}, 10, 15], ['lanterns', 'lanterns', {at: 'town', dur: 4}, 10, 20.5], ['execution', 'execution', {at: 'town', dur: 1.5}, 14, 12], ['flood', 'flood', {at: 'town', dur: 9, k0: .3}, 8, 13],
  ['storm', 'storm', {at: 'town', dur: 8}, 14, 13], ['fever', 'fever', {at: 'town', dur: 10}, 8, 10], ['tourney', 'tourney', {at: 'town', dur: 5}, 9, 12], ['saintsday', 'saintsday', {at: 'town', dur: 11}, 8, 20], ['bout', 'bout', {luck: 1}, 9, 12]
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  for (const [file, id, o, secs, hour] of SHOTS){ if (ONLY && !ONLY.includes(file)) continue;
    const key = await p.evaluate(async ([id, o, hour]) => { const q = window.__iq, G = q.guild, DAY = 1800;
      q.setSpeed(1); G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place: 'town', party: Object.keys(G.heroes).slice(0, 4), carry: [], arrived: G.clock, readyAt: G.clock + 20*DAY});
      for (const h of Object.values(G.heroes)){ h.duty = 'rest'; h.injuredUntil = 0; }
      const day = Math.floor(G.clock / DAY) + 1; G.clock = day*DAY + hour*DAY/24; G.realm.lastHour = Math.floor(G.clock/(DAY/24)); G.realm.lastDay = Math.floor(G.clock/DAY);
      q.hud.open({k: 'town'}); await new Promise(r => setTimeout(r, 2500)); const t = q.town; t.stage.tests.length = 0; for (const [k, A] of t.stage.acts){ t.stage.end(A); t.stage.acts.delete(k); }
      return q.testHappen(id, o); }, [id, o, hour]);
    // wait for whoever is involved to get there (they walk), then watch it for a while
    for (let i = 0; i < 140; i++){ const ok = await p.evaluate(k => { const A = window.__iq.town.stage.acts.get(k); return !A || A.ready; }, key); if (ok) break; await p.waitForTimeout(500); }
    await p.waitForTimeout(secs*1000);
    await p.screenshot({path: `${OUT}/${file}.png`}); console.log('shot', file, key);
  }
  // the realm card's chip when the Company's town has something going on
  if (!ONLY || ONLY.includes('realm-chip')){ await p.evaluate(async () => { const q = window.__iq, G = q.guild, L = G.life, h = G.clock/75;
      L.happen.push({ev: 'brawl', at: 'street', place: 'town', h0: h - .05, dur: 1, svc: 'tavern', dk: 'square', d: 'the square', text: 'A drunk farmer takes a swing at Brann in the tavern and ends up in the horse trough.', v: 3, luck: 1, hero: 'Brann'});
      q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 2500)); });
    await p.screenshot({path: `${OUT}/realm-chip.png`}); console.log('shot realm-chip'); }
  if (errs.length) console.log('errors:', [...new Set(errs)].slice(0, 12).join('\n'));
  await b.close();
})();
