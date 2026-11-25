// HEROES and the Muster board in the shared pattern (iq-m5-334r): HEROES on each chip (ALL, READY, HURT) and its second
// page, the Muster board, a squad's card, MOVE for one of its heroes, and a hero's page with CHANGE JOB, with a guild of
// 16 heroes (rank C, two squads, two hurt, one lent, one mending away, heroes at the hall on four jobs).
// node tools/shots334r.cjs <dir> <port> [prefix] [phones]   (run against origin/main on another port for the before: an
// older build draws its own HEROES for each state; the squad's card is skipped there)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = process.argv[2] || 'shots', PORT = process.argv[3] || '19335', PRE = process.argv[4] || '';
const ALL = [['16pro', 402, 874], ['17promax', 440, 956]], PHONES = process.argv[5] ? ALL.filter(p => process.argv[5].split(',').includes(p[0])) : ALL;
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), errs = [];
  for (const [ph, W, H] of PHONES){ const c = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    const setup = await p.evaluate(async () => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
      const q = window.__iq, G = q.guild, R = G.realm, SQ = await import('/src/sim/squads.js'), LO = await import('/src/sim/loans.js'), M = await import('/src/sim/realm.js'), DAY = 1800;
      q.setSpeed(0); R.welcomed = true; R.seatAsk = null; R.campAsk = null; R.rank = 'C'; R.renown = 16000; G.gold = 20000; G.rooms.barracks = 4; G.rooms.yard = 1; G.rooms.forge = 1; G.rooms.tavern = 1;
      for (const n of G.company.members) G.heroes[n].lv = Math.max(G.heroes[n].lv || 1, 26);
      const base = G.heroes[G.company.members[0]], CLS = ['knight', 'cleric', 'ranger', 'rogue', 'mage', 'warlock', 'bard', 'berserker', 'paladin', 'cleric', 'knight', 'ranger'];
      const NM = ['Ada Merrow', 'Bram Tull', 'Dace Fenn', 'Hob Garrow', 'Ilse Varn', 'Corin Ashe', 'Tamsin Rook', 'Ulf Brack', 'Maud Penrose', 'Wynn Hale', 'Edric Stone', 'Pell Marsh'];
      NM.forEach((n, i) => { const h = JSON.parse(JSON.stringify(base)); h.cls = CLS[i]; h.lv = 18 + (i*3) % 12; h.sub = null; h.duty = i < 8 ? 'party' : ['train', 'build', 'guard', 'rest'][i - 8]; h.injuredUntil = 0; h.joined = G.clock; h.gear = {}; G.heroes[n] = h; });
      G.heroes['Hob Garrow'].lv = 29;
      SQ.squadsHour(G, {}); const S = SQ.fixSquads(G);
      if (S.list[1]) S.list[1].order = 'roads'; if (S.list[0]) S.list[0].purse = 2480;
      G.heroes['Edric Stone'].injuredUntil = G.clock + DAY*.4; const sm = S.list[0] && S.list[0].members[1]; if (sm) G.heroes[sm].injuredUntil = G.clock + DAY*.3;
      // one lent to another guild, one mending away from the hall
      { const rv = ((R.rivals || {}).list || [])[0], st = M.SITES.find(s => !s.dyn && s.grade === 2); G.heroes['Pell Marsh'].duty = 'rest'; const L = LO.startLoan(G, {from: rv ? rv.id : 1, guild: rv ? rv.name : 'the Grey Lances', col: rv ? rv.col : '#888', site: st.id, gold: 120}); }
      { R.rejoin = R.rejoin || []; const n = 'Maud Penrose'; G.heroes[n].injuredUntil = G.clock + DAY*.6; R.rejoin.push({name: n, phase: 'mend', from: 'hall', to: 'town', start: G.clock, end: G.clock + DAY*.6, mend: true}); }
      q.advance(1); return {heroes: Object.keys(G.heroes).length, squads: S.list.map(z => `${z.name}:${z.members.length}`), loans: (R.loans || []).map(z => z.name)}; });
    console.log(ph, JSON.stringify(setup));
    const shot = async (name, js) => { await p.evaluate(js); await p.waitForTimeout(1100); await p.screenshot({path: path.join(DIR, `${PRE}${name}-${ph}.png`)}); };
    const open = o => `(() => { const q = window.__iq; q.hud.modal = null; q.hud.open(Object.assign({k: 'roster'}, ${JSON.stringify(o)})); })()`;
    await shot('heroes-all', open({}));
    await shot('heroes-all-p2', `(() => { const m = window.__iq.hud.modal; m.pg = m.pg || {}; m.pg.roster_all = 1; m.pg.roster = 1; })()`);
    await shot('heroes-ready', open({rf: 'ready'}));
    await shot('heroes-hurt', open({rf: 'hurt'}));
    await shot('muster', `(() => { const q = window.__iq; q.hud.modal = null; q.hud.open({k: 'muster', prev: {k: 'roster'}}); })()`);
    if (!PRE.startsWith('before')){
      await shot('squad', `(() => { const q = window.__iq, L = q.guild.squads.list; q.hud.modal = null; q.hud.open({k: 'squad', id: L[0].id, prev: {k: 'muster', prev: {k: 'roster'}}}); })()`);
      await shot('squad-move', `(() => { const q = window.__iq, L = q.guild.squads.list; q.hud.modal = null; q.hud.open({k: 'squad', id: L[0].id, mv: L[0].members[2], prev: {k: 'muster', prev: {k: 'roster'}}}); })()`);
      await shot('hero-job', `(() => { const q = window.__iq; q.hud.modal = null; q.hud.open({k: 'ghero', name: 'Ada Merrow', prev: {k: 'roster'}}); })()`); }
    await c.close(); }
  await b.close(); if (errs.length) console.log('page errors:', errs.slice(0, 5).join('\n')); console.log('shots in', DIR); })();
