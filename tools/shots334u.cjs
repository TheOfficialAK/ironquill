// THE QUEST BOOK, THE CHARTER and the forge's WORK list in the shared pattern (iq-m5-334u): each quest book tab (QUESTS,
// COMMISSIONS, THE STORY, LEGENDS, THE END GAME), the Charter's three tabs (HOW WE FIGHT, MONEY, WORK) and the forge's
// WORK list (the Company's pieces first, and ALL), with a guild some weeks in: quests pursued, in hand, offered, with a
// choice waiting and done, commissions on the board, a big stash and a tier III forge.
// node tools/shots334u.cjs <dir> <port> [prefix] [phones]   (run against origin/main on another port with the prefix
// "before": the old build draws its own book, Charter pages and forge; states it does not have are skipped there)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = process.argv[2] || 'shots', PORT = process.argv[3] || '19337', PRE = process.argv[4] || '';
const ALL = [['16pro', 402, 874], ['17promax', 440, 956]], PHONES = process.argv[5] ? ALL.filter(p => process.argv[5].split(',').includes(p[0])) : ALL;
const BEFORE = PRE.startsWith('before');
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), errs = [];
  for (const [ph, W, H] of PHONES){ const c = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    const setup = await p.evaluate(async () => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
      const q = window.__iq; q.setSpeed(0);
      // some weeks of play: the story under way, commissions on the board
      for (let k = 0; k < 60; k++){ q.advance(300); if (q.run && !q.run.result) q.step(4000); }
      q.hud.modal = null; q.hud.catchUp = null;
      const G = q.guild, R = G.realm, I = await import('/src/sim/items.js'), RN = await import('/src/sim/rng.js'), F = await import('/src/sim/forge.js'), L = await import('/src/sim/life.js'), QL = await import('/src/sim/questlog.js'), CM = await import('/src/sim/commissions.js'), r = RN.rng(334);
      G.charter.fitGear = 'none'; R.welcomed = true; R.seatAsk = null; R.campAsk = null; R.rank = 'C'; R.renown = Math.max(R.renown, 16000); G.gold = 48000; Object.assign(G.rooms, {barracks: 3, yard: 1, forge: 3, tavern: 1, vault: 2});
      G.materials = Object.assign(G.materials || {}, {scrap: 64, dust: 41, essence: 12, ember: 5});
      // quests: in hand (one pursued), offered, a choice waiting, done and lapsed
      const lf = L.fixLife(G), Hh = Math.floor(G.clock/75), pop = L.population('town'), giv = i => (pop.filter(p => p.head)[i] || pop[i]).id;
      lf.quests.push({id: 991, kind: 'letter', name: 'A Letter to Deliver', giver: giv(0), place: 'town', steps: [{k: 'visit', place: 'saltmere'}], step: 0, state: 'open', start: Hh, until: Hh + 200, by: 'you', text: 'A sealed letter for someone in Saltmere.', words: {place: 'Greywater', place2: 'Saltmere'}, terms: {gold: 120}, beats: [{h: Hh, text: 'The guild takes the letter.'}]},
        {id: 992, kind: 'letter', name: 'Word to Millbrook', giver: giv(1), place: 'town', steps: [{k: 'visit', place: 'millbrook'}], step: 0, state: 'offered', start: Hh, until: Hh + 90, text: 'A message for the miller.', words: {place: 'Greywater', place2: 'Millbrook'}, terms: {gold: 60}, beats: []},
        {id: 993, kind: 'feud', name: 'Bad Blood', giver: giv(2), place: 'town', steps: [{k: 'talk', npc: giv(3)}, {k: 'talk', npc: giv(2)}], step: 1, state: 'open', start: 0, until: 1e9, by: 'you', text: 'An old feud in Greywater is about to turn to blood.', other: giv(3), words: {place: 'Greywater'}, terms: {gold: 0}, beats: [{h: 10, text: 'The guild hears both sides.'}], ask: {at: Hh, def: 'peace'}},
        {id: 994, kind: 'letter', name: 'The Tanner\'s Debt', giver: giv(4), place: 'town', steps: [{k: 'visit', place: 'saltmere'}], step: 0, state: 'done', start: 0, until: 1e9, text: 'A debt collected.', words: {place: 'Greywater', place2: 'Saltmere'}, terms: {gold: 40}, beats: []},
        {id: 995, kind: 'letter', name: 'A Parcel for Coldwater', giver: giv(5), place: 'town', steps: [{k: 'visit', place: 'coldwater'}], step: 0, state: 'lapsed', start: 0, until: 1, text: 'A parcel.', words: {place: 'Greywater', place2: 'Coldwater'}, terms: {gold: 30}, beats: []});
      QL.pursueQuest(G, 'life:991');
      try { const d = Math.floor(G.clock/1800); for (let k = 0; k < 3; k++){ CM.commissionsDay(G); } } catch (e) {}
      // the Company's gear and three heroes at home, then a big stash
      for (const n of G.company.members){ const h = G.heroes[n]; h.lv = Math.max(h.lv, 30); for (const s of ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'trinket']){ for (let k = 0; k < 30; k++){ const it = I.makeItem(r, 24, 0, ['unc', 'rar', 'rar', 'epi'][(s.length + n.length) % 4], {slot: s}); if (I.canUse(h.cls, it, h.lv)){ it.uid = 'i' + (G.nextItem++); h.gear[s] = it; break; } } } }
      const base = G.heroes[G.company.members[0]];
      [['Ada Merrow', 'knight', 26, 'smith'], ['Bram Tull', 'cleric', 24, 'train'], ['Ilse Varn', 'mage', 22, 'smith'], ['Dace Holm', 'ranger', 25, 'train'], ['Gale Orr', 'bard', 23, 'build']].forEach(([n, cls, lv, duty]) => { const h = JSON.parse(JSON.stringify(base)); h.cls = cls; h.lv = lv; h.sub = null; h.duty = duty; h.injuredUntil = 0; h.joined = G.clock; h.gear = {}; G.heroes[n] = h;
        for (const s of ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'trinket']) for (let k = 0; k < 30; k++){ const it = I.makeItem(r, 22, 0, 'rar', {slot: s}); if (I.canUse(h.cls, it, h.lv)){ it.uid = 'i' + (G.nextItem++); h.gear[s] = it; break; } } });
      R.trip = Object.assign(R.trip || {}, {phase: 'home', place: 'hall', party: G.company.members.slice(), carry: [], arrived: G.clock, readyAt: G.clock + 20*1800});
      G.stash = []; const slots = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'trinket'];
      for (let k = 0; k < 40; k++){ const it = I.makeItem(r, 20 + k % 12, 0, ['rar', 'epi', 'rar', 'leg'][k % 4], {slot: slots[k % slots.length]}); it.uid = 'i' + (G.nextItem++); G.stash.push(it); }
      const FF = F.fixForge(G); FF.queue = []; F.setJourneyman(G, true);
      const ww = G.heroes[G.company.members[1]].gear.weapon; if (ww){ ww.rar = ww.rar === 'com' ? 'rar' : ww.rar; F.order(G, 'temper', ww, {who: G.company.members[1]}); }
      const log = QL.questLog(G); return {quests: log.map(e => e.group + ':' + e.title).join(' | '), comm: CM.commBoard(G).length, stash: G.stash.length, heroes: Object.keys(G.heroes).length}; });
    console.log(ph, JSON.stringify(setup));
    const shot = async (name, js) => { await p.evaluate(js); await p.waitForTimeout(1100); await p.screenshot({path: path.join(DIR, `${PRE}${name}-${ph}.png`)}); };
    const reset = `const q = window.__iq; q.hud.modal = null; q.hud.sel = null; q.hud.cardOpen = null; q.hud.tipOpen = null; q.hud.note = null;`;
    const pg = (key, n) => `(() => { const m = window.__iq.hud.modal; m.pg = m.pg || {}; m.pg['${key}'] = ${n}; })()`;
    // the quest book
    await shot('book-quests', `(() => { ${reset} q.hud.open({k: 'quests', back: 'realm'}); })()`);
    await shot('book-quests-p2', pg('quests', 1));
    if (!BEFORE) await shot('book-comm', `(() => { ${reset} q.hud.open({k: 'quests', back: 'realm', tab: 'comm'}); })()`);
    for (const t of ['story', 'legends', 'endgame']) await shot('book-' + t, `(() => { ${reset} q.hud.open({k: 'quests', back: 'realm', tab: '${t}'}); })()`);
    // the Charter
    if (BEFORE){ await shot('charter-p1', `(() => { ${reset} q.hud.open({k: 'charter', back: 'realm', prev: {k: 'guild'}}); })()`);
      for (let i = 1; i < 4; i++) await shot('charter-p' + (i + 1), pg('charter', i)); }
    else for (const t of ['fight', 'money', 'work']){ await shot('charter-' + t, `(() => { ${reset} q.hud.open({k: 'charter', back: 'realm', prev: {k: 'guild'}, ct: '${t}'}); })()`);
      await shot('charter-' + t + '-p2', pg('charter_' + t, 1)); }
    // the forge's WORK list
    if (BEFORE){ await shot('forge-work', `(() => { ${reset} q.hud.open({k: 'forge', back: 'hallmap', tab: 'work'}); })()`); await shot('forge-work-p2', pg('forge_work_all', 1)); }
    else { await shot('forge-work', `(() => { ${reset} q.hud.open({k: 'forge', back: 'hallmap', tab: 'work'}); })()`); await shot('forge-work-p2', pg('forge_work_all_co', 1));
      await shot('forge-work-all', `(() => { ${reset} q.hud.open({k: 'forge', back: 'hallmap', tab: 'work', fw: 'all'}); })()`); }
    await c.close(); }
  await b.close(); if (errs.length) console.log('page errors:', errs.slice(0, 5).join('\n')); console.log('shots in', DIR); })();
