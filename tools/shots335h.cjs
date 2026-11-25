// Screenshots for iq-m5-335h at phone size (the iPhone 16 Pro 402x874, deviceScaleFactor 1): the Guild screen's running
// sheets in the shared menu pattern:
//   ledger       THE LEDGER this week: the net and the balance first, MONEY IN and MONEY OUT, largest first
//   ledger_month the same for THIS MONTH
//   household    THE HOUSEHOLD: who and the wages first, EMPLOYED, NONE HIRED YET, LATER
//   household_hands the same with hiring in your hands (HIRE, LET GO)
//   couriers     COURIERS: on the road first, then the towns to send to
//   ranks        OTHER GUILDS: your guild first, then by standing
//   houses       NOBLE HOUSES: the houses' favour and the next step, then the Cult and the crusade fund
//   hunts_map    HUNTS opened from the map (the MAP tab lit)
// Usage: node tools/shots335h.cjs <outdir> [port] [names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots335h', PORT = process.argv[3] || '19335', ONLY = process.argv[4] ? new Set(process.argv[4].split(',')) : null;
const wait = ms => new Promise(r => setTimeout(r, ms));
const GROW = `const q = window.__iq, G = q.guild; if (!window.__grown){ window.__grown = 1; const H = await import('/src/sim/household.js'); G.realm.rank = 'C'; G.realm.renown = 16000;
  for (const r of ['barracks', 'tavern', 'infirmary', 'forge', 'archive', 'maproom', 'chapel', 'yard']) G.rooms[r] = 2; G.gold = 20000; G.charter.stewardBuilds = true;
  for (const r of H.ROLE_ORDER) for (let i = H.countOf(G, r); i < Math.max(0, H.wantOf(G, r) - (r === 'scout' ? 2 : 0)); i++) H.hireHelper(G, r, 'steward');
  for (let h = 0; h < 24*12; h++) q.advance(75); } q.setSpeed(0); q.hud.modal = null; q.hud.note = null;`;
const SHOTS = [
  ['ledger', GROW + ` q.hud.open({k: 'ledger', prev: {k: 'guild'}});`],
  ['ledger_month', GROW + ` q.hud.open({k: 'ledger', prev: {k: 'guild'}, tab: 'season'});`],
  ['household', GROW + ` G.charter.stewardBuilds = true; q.hud.open({k: 'household', prev: {k: 'guild'}});`],
  ['household_hands', GROW + ` G.charter.stewardBuilds = false; q.hud.open({k: 'household', prev: {k: 'guild'}});`],
  ['couriers', GROW + ` const C = await import('/src/sim/couriers.js'); if (!C.couriersOut(G).length) C.sendCourier(G, 'highmoor', [{k: 'draughts', n: 2}], 'you'); q.advance(75*3); q.hud.open({k: 'couriers', prev: {k: 'guild'}});`],
  ['ranks', GROW + ` const L = G.realm.rivals.list.filter(z => z.alive); L.forEach((z, i) => { z.stand = [-70, -30, 0, 30, 70][i % 5]; }); q.hud.open({k: 'ranks', prev: {k: 'guild'}});`],
  ['houses', GROW + ` const H = G.realm.houses; H.rep = {varrow: 640, ashcombe: 180, morrandt: 20}; H.patron = {ashcombe: {site: 'thornfield', until: G.clock + 4000, posted: 3}}; q.hud.open({k: 'houses', prev: {k: 'guild'}});`],
  ['hunts_map', GROW + ` q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 600)); q.hud.open({k: 'hunts', back: 'realm'}); await new Promise(r => setTimeout(r, 600)); return {lit: q.hud.navLit};`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000}); await p.waitForTimeout(2000);
  await p.addStyleTag({content: '#safe{height:62px !important} #safeb{height:34px !important}'});
  await p.evaluate(() => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} q.setSpeed(0); q.hud.modal = null; q.guild.realm.welcomed = true; });
  for (const [n, js] of SHOTS){ if (ONLY && !ONLY.has(n)) continue;
    const info = await p.evaluate(new Function(`return (async () => { ${js} })()`)); await wait(900);
    await p.screenshot({path: `${OUT}/p16_${n}.png`}); console.log('wrote', n, JSON.stringify(info || {})); }
  if (errs.length) console.log('page errors:', errs.slice(0, 8).join('\n'));
  await c.close(); await b.close();
})();
