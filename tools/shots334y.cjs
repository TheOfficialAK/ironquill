// THE PARTY FINDER in the shared pattern (iq-m5-334y): HEROES › FINDER with an ask waiting for your answer, two other
// asks on the wall, one of the Company out on a run, heroes on the queue, free heroes and the last runs; then the same
// guild with nothing waiting (the run out leads), and the request it opens; a guild at rank C.
// node tools/shots334y.cjs <dir> <port> [prefix] [phones]   (run against origin/main with the prefix "before")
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
      for (let k = 0; k < 12; k++){ q.advance(300); if (q.run && !q.run.result) q.step(4000); }
      q.hud.modal = null; q.hud.catchUp = null; q.hud.showResult = null;
      const G = q.guild, R = G.realm, RE = await import('/src/sim/realm.js'), FI = await import('/src/sim/finder.js'), I = await import('/src/sim/items.js'), rng = (await import('/src/sim/rng.js')).rng;
      R.welcomed = true; R.seatAsk = null; R.campAsk = null; R.rank = 'C'; R.renown = Math.max(R.renown, 16000); G.gold = 9000; RE.chart(G);
      if (G.squads) G.squads.list = [];
      const co = G.company.members.filter(n => G.heroes[n]), base = G.heroes[co[1]];
      const more = [['Tamsin Reed', 'cleric', 23], ['Garrick Thorne', 'knight', 22], ['Elske Marrow', 'ranger', 21], ['Hob Wainwright', 'rogue', 20], ['Isolde Fenn', 'mage', 19], ['Corwin Ashe', 'bard', 18]];
      for (const [n, cls, lv] of more){ G.heroes[n] = Object.assign(JSON.parse(JSON.stringify(base)), {name: n, cls, lv, sub: null, gear: I.starterKit(rng(n.length*11), cls, lv), duty: 'party', injuredUntil: 0, graveUntil: 0}); }
      for (const n of co){ G.heroes[n].lv = 24; G.heroes[n].gear = I.starterKit(rng(n.length*7), G.heroes[n].cls, 24); }
      G.heroes['Corwin Ashe'].injuredUntil = G.clock + 600;
      R.trip = {phase: 'home', place: 'hall', party: co.slice(), carry: [], stand: {}, arrived: G.clock, readyAt: G.clock + 40*75, why: 'rests at the hall', events: [], mods: {}}; R.next = null;
      const F = FI.fixFinder(G), live = R.rivals.list.filter(z => z.alive && z.banner), sites = RE.SITES.filter(z => !z.gone && R.sites[z.id] && R.sites[z.id].state === 'charted').sort((a, b) => b.grade - a.grade || (a.id < b.id ? -1 : 1));
      const r1 = live[0], r2 = live[1] || live[0], r3 = live[2] || live[0], s1 = sites[0] || RE.SITES[3], s2 = sites[1] || s1, s3 = sites[2] || s1;
      F.queue = []; FI.putOnFinder(G, 'Tamsin Reed', true); FI.putOnFinder(G, 'Garrick Thorne', false); FI.putOnFinder(G, 'Corwin Ashe', true);
      F.asks = [{id: 9001, from: r1.id, guild: r1.name, col: r1.banner.cols[0], site: s1.id, grade: s1.grade, want: 'heal', lv: 18, fee: 520, at: G.clock, until: G.clock + 6*RE.HOUR, short: true, young: false},
        {id: 9005, from: r2.id, guild: r2.name, col: r2.banner.cols[0], site: s2.id, grade: s2.grade, want: 'front', lv: 20, fee: 610, at: G.clock, until: G.clock + 11*RE.HOUR, short: false, young: true},
        {id: 9006, from: r3.id, guild: r3.name, col: r3.banner.cols[0], site: s3.id, grade: s3.grade, want: 'ranged', lv: 30, fee: 700, at: G.clock, until: G.clock + 15*RE.HOUR, short: false, young: false}];
      F.log = [{id: 9002, name: 'Elske Marrow', guild: r2.name, site: s2.id, won: true, gold: 640, xp: 1200, renown: 1.2, piece: 'Ashwood Longbow of the Long Watch', short: true, at: G.clock - 900},
        {id: 9004, name: 'Hob Wainwright', guild: r1.name, site: s1.id, won: false, fell: true, gold: 120, xp: 0, renown: 0, at: G.clock - 500},
        {id: 9007, name: co[0], guild: r3.name, site: s3.id, won: false, gold: 210, xp: 800, renown: 0, at: G.clock - 200}];
      (R.loans = R.loans || []).push({id: 9003, name: co[co.length - 1], kind: 'finder', from: r1.id, guild: r1.name, col: r1.banner.cols[0], site: s1.id, comp: true, phase: 'job', start: G.clock, end: G.clock + 900, jobEnd: G.clock + 600, inAt: G.clock, outAt: G.clock + 600, path: null});
      R.trip.party = co.filter(n => n !== co[co.length - 1]);
      R.request = {from: r1.id, name: r1.name, col: r1.banner.cols[0], kind: 'finder', by: 'ask', ask: 9001, until: G.clock + 6*RE.HOUR, site: s1.id, grade: s1.grade, want: 'heal', lv: 18, gold: 520, hero: 'Tamsin Reed', picks: ['Tamsin Reed', co[0]], hours: 31, short: true, young: false,
        text: `${r1.name} wants someone who heals of level 18 or better for a run at ${s1.name}. They pay 520 gold and a share of the haul by heads.`};
      window.__req = JSON.stringify(R.request);
      return {heroes: Object.keys(G.heroes).length, queue: F.queue.map(e => e.name).join(','), asks: F.asks.length}; });
    console.log(ph, JSON.stringify(setup));
    const shot = async (name, js) => { await p.evaluate(js); await p.waitForTimeout(1200); await p.screenshot({path: path.join(DIR, `${PRE}${name}-${ph}.png`)}); };
    const reset = `const q = window.__iq; q.hud.modal = null; q.hud.showResult = null; q.hud.sel = null; q.hud.cardOpen = null; q.hud.tipOpen = null; q.hud.note = null;`;
    const pg = (key, n) => `(() => { const m = window.__iq.hud.modal; m.pg = m.pg || {}; m.pg['${key}'] = ${n}; })()`;
    await shot('finder', `(() => { ${reset} q.hud.open({k: 'finder'}); })()`);
    await shot('finder-p2', pg('finder', 1));
    await shot('finder-p3', pg('finder', 2));
    await shot('finder-quiet', `(() => { ${reset} q.guild.realm.request = null; q.hud.open({k: 'finder'}); })()`);
    await shot('finder-quiet-p2', pg('finder', 1));
    await shot('finder-request', `(() => { ${reset} q.guild.realm.request = JSON.parse(window.__req); q.hud.open({k: 'request', prev: {k: 'finder'}}); })()`);
    await c.close(); }
  await b.close(); if (errs.length) console.log('page errors:', errs.slice(0, 5).join('\n')); console.log('shots in', DIR); })();
