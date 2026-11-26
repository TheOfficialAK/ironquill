// THE WAITING ROOM's CALLS (iq-m5-337a): the list in the shared menu pattern with a call from a Neutral guild, a rival's
// hunt and a joint run, a Hollow Rift and a guild raid's dungeon, and the cards of a call and a hunt; at rank B.
// node tools/shots337a.cjs <dir> <port> [phones]
const { chromium } = require('playwright');
const fs = require('fs');
const DIR = process.argv[2] || 'shots', PORT = process.argv[3] || '8765';
const ALL = [['16pro', 402, 874], ['17promax', 440, 956]], PHONES = process.argv[4] ? ALL.filter(p => process.argv[4].split(',').includes(p[0])) : ALL;
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), errs = [];
  for (const [ph, W, H] of PHONES){ const c = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    await p.evaluate(async () => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
      const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true; let k = 0; while (!q.run && k++ < 300) q.advance(300);
      while (q.run && !q.run.result) q.step(200); let j = 0; while ((!q.run || q.run.result) && j++ < 600) q.advance(300); q.step(600); q.hud.modal = null; q.hud.showResult = null; q.hud.catchUp = null;
      const G = q.guild, R = G.realm, TG = await import('/src/sim/together.js'), RE = await import('/src/sim/realm.js'), BE = await import('/src/sim/beasts.js');
      R.welcomed = true; R.rank = 'B'; R.trip = Object.assign(R.trip || {}, {phase: 'home', place: 'town', party: G.company.members.slice()}); R.next = null;
      const T = TG.fixTogether(G), B = BE.fixBeasts(G), L = R.rivals.list.filter(z => z.alive && !z.cult && z.heroes.length >= 4), r0 = L[0], r1 = L[1] || L[0];
      r1.stand = 5; const s = RE.SITES.find(z => z.grade === 3 && !z.dyn);
      B.list = B.list.filter(b => b.id !== 991); B.list.push({id: 991, kind: 'mirecoil', tier: 'lesser', born: 1, region: 'gloamfen', since: 1, stay: 14, next: 9, phase: 'roam', near: 'reedmarsh', from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: [], learned: 1, answer: 'shot', remember: 0, tries: 1, passed: true, offered: 0, claim: 950});
      T.room = [{n: 950, k: 'hunt', host: r0.id, name: r0.name, col: r0.banner.cols[0], beast: 991, kind: 'mirecoil', at: 'reedmarsh', sets: G.clock + 30*RE.HOUR, grade: 4, lv: 36, heroes: TG.allyParty(G, r0, 4), ours: {company: false, squads: [], sent: []}},
        {n: 1000001, k: 'joint', host: r1.id, name: r1.name, col: r1.banner.cols[0], site: s.id, at: s.id, sets: G.clock + 22*RE.HOUR, grade: s.grade, lv: s.level, heroes: TG.allyParty(G, r1, 4), ours: {company: false, squads: [], sent: []}, board: true}];
      T.calls = [{n: 990, k: 'hold', id: r1.id, name: r1.name, place: 'reedmarsh', hours: 9, day: 99, at: G.clock, until: G.clock + 20*RE.HOUR, answer: null, open: true}];
      const rift = RE.SITES.find(z => z.grade <= 4 && !z.dyn && z.id !== s.id); if (rift && !RE.SITES.some(z => z.dyn === 'rift')){ RE.SITES.push(Object.assign({}, rift, {id: 'rift_shot', name: 'The Hollow Rift by the Ford', dyn: 'rift', rift: {mods: ['cursed', 'hunted'], hard: false}, until: Math.floor(G.clock/1800) + 3})); R.sites.rift_shot = {state: 'charted'}; } });
    const shot = async (name, js) => { await p.evaluate("window.__iq.hud.showResult = null"); await p.evaluate(js); await p.waitForTimeout(500); await p.screenshot({path: `${DIR}/${ph}-${name}.png`}); };
    await shot('calls', "window.__iq.hud.open({k: 'waitroom', tab: 'calls'})");
    await shot('callcard', "window.__iq.hud.open({k: 'waitroom', tab: 'calls', pop: {k: 'call', key: 'call:990'}})");
    await shot('huntcard', "window.__iq.hud.open({k: 'waitroom', tab: 'calls', pop: {k: 'call', key: 'room:950'}})");
    await shot('riftcard', "window.__iq.hud.open({k: 'waitroom', tab: 'calls', pop: {k: 'call', key: 'rift:rift_shot'}})");
    await shot('steward', "window.__iq.guild.charter.calls = 'steward'; window.__iq.hud.open({k: 'waitroom', tab: 'calls'})");
    await c.close(); }
  await b.close(); if (errs.length) console.log('page errors:\n' + errs.join('\n')); else console.log('shots taken, no page errors'); })();
