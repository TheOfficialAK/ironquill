// Screenshots for iq-m5-084 (FIND THE COMPANY, the user, 3 Nov: "tap to bring us to where the company is ... instead of
// having to pan all the way back"): the button on the realm map (the Company on the road, the map dragged far away),
// after a tap (the map back on the Company, the card offering its town), on the HEROES page beside THE COMPANY, in a town
// the Company is not in, and in the hall while the Company is away. Every phone shape the UI audit uses, or one of them.
// Usage: node tools/shots84.cjs <outdir> [port] [phone]   (serve the folder first; phone: pro, se, max, small)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots84', PORT = process.argv[3] || process.env.PORT || '8898', ONE = process.argv[4] || null;
const PHONES = {pro: [402, 874, 3], se: [375, 667, 2], max: [440, 956, 3], small: [360, 780, 3]};
const DAY = 1800, HOUR = 75;
const SHOTS = [
  // the Company in Saltmere; the map dragged off to the far north
  ['realm-far', `const g = q.guild, party = g.company.members.filter(n => g.heroes[n]).slice(0, 4); for (const n of party) g.heroes[n].injuredUntil = 0;
    g.realm.trip = {phase: 'home', place: 'saltmere', party, carry: [], stand: {}, arrived: g.clock, readyAt: g.clock + 30*${HOUR}, restUntil: g.clock + 20*${HOUR}, events: [], mods: {}, why: 'stays in Saltmere to restock for the road'};
    q.hud.open({k: 'realm'}); await wait(900); q.realm.cam = [600, 500]; q.realm.follow = false; await wait(900);`],
  ['realm-found', `const h = q.hud.hits.find(z => z.tip === 'findCompany'); h.fn(); await wait(2200);`],
  ['heroes', `q.hud.findCard = null; q.hud.open({k: 'roster', back: 'realm'}); await wait(900);`],
  ['town-away', `q.hud.open({k: 'town', place: 'town'}); for (let i = 0; i < 60 && !(q.town && q.town.ready); i++) await wait(250); await wait(1800);`],
  ['town-found', `const h = q.hud.hits.find(z => z.tip === 'findCompany'); h.fn(); await wait(2200);`],
  ['hall-away', `q.hud.findCard = null; q.hud.open({k: 'hallmap'}); await wait(2000);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  for (const [ph, [w, h, dpr]] of Object.entries(PHONES)){ if (ONE && ONE !== ph) continue;
    const c = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: dpr, hasTouch: true, isMobile: true}), p = await c.newPage();
    const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
    await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
      q.setSpeed(0); for (let k = 0; k < 40; k++){ q.advance(300); if (q.run && !q.run.result){ q.step(4000); } } q.hud.modal = null; q.hud.catchUp = null; q.hud.note = null; });
    for (const [name, js] of SHOTS){
      try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.hud.note = null; await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
        await p.screenshot({path: `${OUT}/${ph}-${name}.png`}); console.log(ph, name, 'ok'); }
      catch (e){ console.log(ph, name, 'error', String(e.stack || e).split('\n').slice(0, 4).join(' | ')); } }
    if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
    await c.close(); }
  await b.close();
})();
