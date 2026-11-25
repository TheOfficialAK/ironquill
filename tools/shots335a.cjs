// THE TREASURY in the shared pattern (iq-m5-335a): a late guild (rank A) with something under way in most items, each
// tab and its pages, an item's page; and the Charter's Heat dial (its steps and modifiers a thumb's tap). Prints each
// list's page count. node tools/shots335a.cjs <dir> <port> [prefix] [phones]   (run against origin/main with "before")
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = process.argv[2] || 'shots', PORT = process.argv[3] || '19338', PRE = process.argv[4] || '';
const ALL = [['16pro', 402, 874], ['17promax', 440, 956]], PHONES = process.argv[5] ? ALL.filter(p => process.argv[5].split(',').includes(p[0])) : ALL;
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), errs = [];
  for (const [ph, W, H] of PHONES){ const c = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    const setup = await p.evaluate(async () => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
      const q = window.__iq; q.setSpeed(0);
      for (let k = 0; k < 6; k++){ q.advance(300); if (q.run && !q.run.result) q.step(4000); }
      q.hud.modal = null; q.hud.catchUp = null; q.hud.showResult = null;
      const G = q.guild, R = G.realm; R.welcomed = true; R.seatAsk = null; R.campAsk = null;
      const FO = await import('/src/sim/forge.js'), WK = await import('/src/sim/works.js'), CH = await import('/src/sim/chapter.js'), GA = await import('/src/sim/games.js'), CU = await import('/src/sim/cult.js'), TO = await import('/src/sim/town.js');
      G.realm.rank = 'A'; G.realm.renown = 260000; G.gold = 2500000; (await import('/src/sim/ledger.js')).books(G).bal = G.gold; FO.fixForge(G).masters = ['hulda', 'brannoch', 'odo', 'ysolde']; G.rooms.chapel = 3; G.charter.stewardBuilds = false;
      const L = G.life.places; for (const id of ['town', 'highmoor', 'saltmere', 'millbrook', 'reedmarsh', 'cinderhold']) L[id] = Object.assign({visits: 3, regard: 20, price: 1, fest: -1, last: -1}, L[id] || {});
      const hs = Object.keys(G.heroes); G.heroes[hs[0]].scars = ['scar_haunted', 'scar_touched']; G.heroes[hs[1]].scars = ['scar_jaw'];
      WK.fundWork(G, 'town', 'gatehouse', 'you'); WK.afterRaid(G, 'millbrook'); WK.afterRaid(G, 'cinderhold'); WK.fundWork(G, 'cinderhold', 'rebuild', 'you'); CH.buyChapter(G, 'saltmere', 'you');
      FO.orderCommission(G, 'hulda', hs[0], 'weapon', 'you'); GA.hostGames(G, 'highmoor', 'you'); CU.giveCrusade(G, 40000, 'you'); TO.beginScarCare(G, hs[1], 'scar_jaw', 'hall', 'you');
      for (let k = 0; k < 3; k++) q.advance(75); const AU = await import('/src/sim/auction.js'); const lot = AU.lotsFor(G)[0]; if (lot) AU.setBid(G, lot.id, lot.reserve*2, 'you');
      const V = await import('/src/sim/villages.js'), RD = await import('/src/sim/roads.js'), MO = await import('/src/sim/monuments.js'), WI = await import('/src/sim/wings.js'), ES = await import('/src/sim/estates.js'), LV = await import('/src/sim/livery.js');
      const TR = await import('/src/sim/trainers.js'), SQ = await import('/src/sim/squires.js'), SC = await import('/src/sim/scholars.js'), VE = await import('/src/sim/ventures.js'), HUB = await import('/src/sim/treasuryhub.js'), WS = await import('/src/sim/wishes.js'), CO = await import('/src/sim/company.js');
      G.realm.dyn.raids = (G.realm.dyn.raids || []).concat([{day: 1, place: 'saltmere', held: true}]); G.realm.houses.rep.varrow = 1000; G.realm.houses.rep.morrandt = 1000; G.realm.houses.titles = {morrandt: 2};
      const used = RD.usedStretches(G), C = CO.fixCompany(G).members; V.foundVillage(G, 0, null, 'you'); if (used[0]) RD.fundRoad(G, used[0].id, 'pave', 'you'); MO.fundMemorial(G, 'you'); WI.buildWing(G, 'library', 'you');
      ES.buyEstate(G, 'town', 'farm', 'you'); LV.setColours(G, 'crimson', 'you'); TR.hireTrainer(G, G.heroes[C[0]].cls, 'you'); SQ.takeSquire(G, C[0], 'you'); SC.orderStudy(G, 'undead', 'you'); VE.backVenture(G, 0, 'large', 'you'); HUB.doPatron(G, 'varrow', 'gift', 'you');
      const d = Math.floor(G.clock/1800) + 1; WS.fixWishes(G).push({id: C[1] + ':a', hero: C[1], kind: 'house', day: d, until: d + 30, cost: WS.wishCost(G, 'house'), state: 'open'});
      q.advance(75); G.charter.stewardBuilds = true; G.charter.purse = 'Build'; return {rank: R.rank, gold: G.gold}; });
    console.log(ph, JSON.stringify(setup));
    const pages = {};
    const shot = async (name, js, key) => { await p.evaluate(js); await p.waitForTimeout(900); await p.screenshot({path: path.join(DIR, `${PRE}${name}-${ph}.png`)});
      if (key){ const n = await p.evaluate(() => globalThis.__PG || 1); pages[name] = n; } };
    const reset = `const q = window.__iq; q.hud.modal = null; q.hud.showResult = null; q.hud.sel = null; q.hud.cardOpen = null; q.hud.tipOpen = null; q.hud.note = null; globalThis.__PG = 1; const hu = q.hud; if (!hu.__pw){ const P0 = hu.pager.bind(hu); hu.pager = (...a) => { globalThis.__PG = Math.max(globalThis.__PG || 1, a[5]); return P0(...a); }; hu.__pw = true; }`;
    for (const t of ['books', 'world', 'company', 'holdings', 'power']){
      await shot(`tre-${t}`, `(() => { ${reset} q.hud.open({k: 'treasury', tab: '${t}', back: 'hallmap'}); })()`, 'treasury_' + t);
      if ((pages[`tre-${t}`] || 1) > 1) for (let k = 1; k < pages[`tre-${t}`]; k++) await shot(`tre-${t}-p${k + 1}`, `(() => { const m = window.__iq.hud.modal; m.pg = m.pg || {}; m.pg['treasury_${t}'] = ${k}; })()`); }
    await shot('tre-item-wings', `(() => { ${reset} q.hud.open({k: 'treasury', tab: 'holdings', back: 'hallmap', pop: 'wings'}); })()`, 'treasury_pop_wings');
    await shot('tre-item-works', `(() => { ${reset} q.hud.open({k: 'treasury', tab: 'world', back: 'hallmap', pop: 'works'}); })()`, 'treasury_pop_works');
    await shot('charter-heat', `(() => { ${reset} q.hud.open({k: 'charter', tab: 'fight', back: 'hallmap'}); })()`);
    console.log(ph, 'pages', JSON.stringify(pages));
    await c.close(); }
  await b.close(); if (errs.length) console.log('page errors:', errs.slice(0, 5).join('\n')); console.log('shots in', DIR); })();
