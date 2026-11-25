// A town's SERVICES in the shared pattern (iq-m5-334x): the services list in person (Highmoor, the Company there, one of
// them hurt) and by courier (Saltmere, an order in hand), and three service sheets (a shop by courier, the tavern and the
// temple in person), with a guild at rank C.
// node tools/shots334x.cjs <dir> <port> [prefix] [phones]   (run against origin/main with the prefix "before")
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = process.argv[2] || 'shots', PORT = process.argv[3] || '19337', PRE = process.argv[4] || '';
const ALL = [['16pro', 402, 874], ['17promax', 440, 956]], PHONES = process.argv[5] ? ALL.filter(p => process.argv[5].split(',').includes(p[0])) : ALL;
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), errs = [];
  for (const [ph, W, H] of PHONES){ const c = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    const setup = await p.evaluate(async () => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
      const q = window.__iq; q.setSpeed(0);
      for (let k = 0; k < 20; k++){ q.advance(300); if (q.run && !q.run.result) q.step(4000); }
      q.hud.modal = null; q.hud.catchUp = null;
      const G = q.guild, R = G.realm, M = await import('/src/sim/realm.js'), I = await import('/src/sim/items.js'), rng = (await import('/src/sim/rng.js')).rng;
      R.welcomed = true; R.seatAsk = null; R.campAsk = null; R.rank = 'C'; R.renown = Math.max(R.renown, 16000); G.gold = 9000; G.rooms.maproom = 3; G.rooms.barracks = 3; M.chart(G);
      for (const [n, h] of Object.entries(G.heroes)){ h.lv = 24; h.gear = I.starterKit(rng(n.length*7), h.cls, 24); }
      const L = (await import('/src/sim/life.js')).fixLife(G);
      L.places.highmoor = Object.assign(L.places.highmoor || {}, {visits: 1, regard: 35, price: 1, fest: -1, last: 0, name: 'Highmoor'});
      L.places.saltmere = Object.assign(L.places.saltmere || {}, {visits: 2, regard: 12, price: 1, fest: -1, last: 0, name: 'Saltmere'});
      const party = (G.company.members || Object.keys(G.heroes).slice(0, 4)).slice(); G.heroes[party[2]].injuredUntil = G.clock + 900;
      R.trip = {phase: 'home', place: 'highmoor', party: party.filter((n, i) => i !== 2), carry: [party[2]], stand: {}, arrived: G.clock, readyAt: G.clock + 40*75, why: 'stays in Highmoor', events: [], mods: {}};
      R.next = null; q.advance(80); q.advance(80);
      const S = await import('/src/sim/services.js'), it = S.shelf(G, 'saltmere', 'market')[0];
      q.hud.basket = {place: 'saltmere', lines: [{k: 'draughts', n: 4}]}; if (it) q.hud.basket.lines.push({k: 'item', svc: 'market', uid: it.uid, name: it.name});
      return {gold: G.gold, svcs: S.servicesAt('highmoor', G).map(s => s.svc).join(','), salt: S.servicesAt('saltmere', G).map(s => s.svc).join(',')}; });
    console.log(ph, JSON.stringify(setup));
    const shot = async (name, js) => { await p.evaluate(js); await p.waitForTimeout(1400); await p.screenshot({path: path.join(DIR, `${PRE}${name}-${ph}.png`)}); };
    const reset = `const q = window.__iq; q.hud.modal = null; q.hud.sel = null; q.hud.cardOpen = null; q.hud.tipOpen = null; q.hud.note = null;`;
    await p.evaluate(() => { window.__iq.hud.open({k: 'svcs', place: 'highmoor', via: 'person', back: 'town'}); });
    await p.evaluate(() => new Promise(r => { let n = 0; const f = () => window.__iq.townReady('town') || n++ > 900 ? r() : setTimeout(f, 100); f(); })); await p.waitForTimeout(1500);
    const pg = (key, n) => `(() => { const m = window.__iq.hud.modal; m.pg = m.pg || {}; m.pg['${key}'] = ${n}; })()`;
    await shot('svcs-person', `(() => { ${reset} q.hud.open({k: 'svcs', place: 'highmoor', via: 'person', back: 'town'}); })()`);
    await shot('svcs-person-p2', pg('svcs', 1));
    await shot('svcs-courier', `(() => { ${reset} q.hud.open({k: 'svcs', place: 'saltmere', via: 'courier', back: 'town'}); })()`);
    await shot('svcs-courier-p2', pg('svcs', 1));
    await shot('svc-market-courier', `(() => { ${reset} q.hud.open({k: 'svc', place: 'saltmere', svc: 'market', via: 'courier', back: 'town'}); })()`);
    await shot('svc-tavern', `(() => { ${reset} q.hud.open({k: 'svc', place: 'highmoor', svc: 'tavern', via: 'person', back: 'town'}); })()`);
    await shot('svc-temple', `(() => { ${reset} q.hud.open({k: 'svc', place: 'highmoor', svc: 'temple', via: 'person', back: 'town'}); })()`);
    await shot('svc-temple-p2', pg('svc', 1));
    await c.close(); }
  await b.close(); if (errs.length) console.log('page errors:', errs.slice(0, 5).join('\n')); console.log('shots in', DIR); })();
