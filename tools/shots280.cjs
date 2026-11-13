// iq-m5-280, phone-sized (the user, 13 Nov: a DISMISS button on a hero's own page to let a hero go for good): the hero
// page's foot with DISMISS (allowed), DISMISS greyed with why (the hero mending away), the card held halfway, and the
// Quarter a moment after a hero was let go (walking out by the gate).
// Usage: node tools/shots280.cjs <outdir> [port] [prefix]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots280', PORT = process.argv[3] || process.env.PORT || '8792', PRE = process.argv[4] || '';
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});      // (the start page goes by itself under automation)
  const set = async (kind) => p.evaluate(async kind => { const q = window.__iq, G = q.guild, R = await import('/src/sim/realm.js'), D = await import('/src/sim/dismiss.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    q.setSpeed(0); G.realm.trip = {phase: 'home', place: 'hall', party: G.company.members.slice(), carry: [], stand: {}, kind: 'move', readyAt: G.clock + 30*R.DAY};
    for (const z of (G.squads || {}).list || []) z.trip = null; G.realm.loans = []; G.realm.rejoin = []; G.realm.raids = Object.assign({}, G.realm.raids, {plan: null, live: null});
    let n = Object.keys(G.heroes).find(k => !G.company.members.includes(k));
    if (!n){ const H = await import('/src/sim/hall.js'); n = 'Halvard Moor'; G.heroes[n] = Object.assign(JSON.parse(JSON.stringify(G.heroes[G.company.members[1]])), {duty: 'party'}); G.bonds['Brann|' + n] = .5; }
    q.hud.modal = null; q.hud.note = null; q.hud.holding = null;
    if (kind === 'gone'){ G.realm.welcomed = true; G.gold = Math.max(G.gold || 0, 500); q.hud.open({k: 'hallmap'}); q.zoom(1.4, 'hall'); q.setSpeed(1); await wait(3000); const H = q.hall, w0 = H.walkers.get(n); if (w0) H.cam = [w0.x, w0.y];
      D.dismissHero(G, n); q.hud.note = null; let st = 'no walker'; for (let i = 0; i < 40; i++){ await wait(150); const w = H.walkers.get(n); if (w){ H.cam = [w.x, w.y]; st = w.leave ? 'walking out: ' + (w.leave.words || w.leave.grp.who) : 'there'; if (i > 12) break; } else { st = 'gone'; break; } } q.setSpeed(0); return n + ' ' + st; }
    if (kind === 'no') G.realm.rejoin = [{name: n, phase: 'mend', from: 'hall', to: 'saltmere', start: G.clock, end: G.clock + 9000, path: []}];
    q.hud.open({k: 'ghero', name: n, prev: {k: 'roster', prev: {k: 'hallmap'}}, pg: {gh: 99}});
    if (kind === 'hold'){ q.hud.modal.pop = {k: 'dismiss'}; G.gold = Math.max(G.gold || 0, 500); await wait(200); q.hud.holding = {t0: performance.now() + 700 - 1000, key: 'dismiss:' + n, secs: 2, fn: () => {}, done: false}; }      /* (half held when the shot is taken; nothing happens when it fills) */
    await wait(900); return n; }, kind);
  for (const k of ['allowed', 'no', 'hold', 'gone']){ const n = await set(k); console.log(k, n); await p.screenshot({path: `${OUT}/${PRE}${k}.png`}); }
  await b.close();
})();
