// THE STASH, a slot's choices and THE FORGE in the shared pattern (iq-m5-334s): the stash on ALL and on a slot chip, a
// stash piece opened (its card with GIVE TO first), a hero's slot (the best first, grouped, the weaker greyed), and the
// forge's three tabs with a piece chosen and a job's card open, with a guild that has a rich stash (upgrades for several
// heroes, kept pieces, set pieces), a tier III forge, smiths, masters and a queue.
// node tools/shots334s.cjs <dir> <port> [prefix] [phones]   (run against origin/main on another port for the before: an
// older build draws its own stash and forge for each state; the states it does not have are skipped there)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = process.argv[2] || 'shots', PORT = process.argv[3] || '19336', PRE = process.argv[4] || '';
const ALL = [['16pro', 402, 874], ['17promax', 440, 956]], PHONES = process.argv[5] ? ALL.filter(p => process.argv[5].split(',').includes(p[0])) : ALL;
const BEFORE = PRE.startsWith('before');
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), errs = [];
  for (const [ph, W, H] of PHONES){ const c = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    const setup = await p.evaluate(async () => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
      const q = window.__iq, G = q.guild, R = G.realm, I = await import('/src/sim/items.js'), RN = await import('/src/sim/rng.js'), F = await import('/src/sim/forge.js'), S = await import('/src/sim/sets.js'), r = RN.rng(334);
      q.setSpeed(0); G.charter.fitGear = 'none'; R.welcomed = true; R.seatAsk = null; R.campAsk = null; R.rank = 'C'; R.renown = 16000; G.gold = 48000; Object.assign(G.rooms, {barracks: 3, yard: 1, forge: 3, tavern: 1, vault: 2});
      G.materials = Object.assign(G.materials || {}, {scrap: 64, dust: 41, essence: 12, ember: 5});
      const base = G.heroes[G.company.members[0]];
      for (const n of G.company.members){ const h = G.heroes[n]; h.lv = 30; for (const s of ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'trinket']){ for (let k = 0; k < 30; k++){ const it = I.makeItem(r, 24, 0, ['unc', 'rar', 'rar', 'epi'][(s.length + n.length) % 4], {slot: s}); if (I.canUse(h.cls, it, h.lv)){ it.uid = 'i' + (G.nextItem++); h.gear[s] = it; break; } } } }
      [['Ada Merrow', 'knight', 26, 'smith'], ['Bram Tull', 'cleric', 24, 'train'], ['Ilse Varn', 'mage', 22, 'smith']].forEach(([n, cls, lv, duty]) => { const h = JSON.parse(JSON.stringify(base)); h.cls = cls; h.lv = lv; h.sub = null; h.duty = duty; h.injuredUntil = 0; h.joined = G.clock; h.gear = {}; G.heroes[n] = h; });
      q.advance(1); R.trip = Object.assign(R.trip || {}, {phase: 'home', place: 'hall', party: G.company.members.slice(), carry: [], arrived: G.clock, readyAt: G.clock + 20*1800});
      for (const n of ['Ada Merrow', 'Bram Tull', 'Ilse Varn']){ const h = G.heroes[n]; for (const s of ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'trinket']) for (let k = 0; k < 30; k++){ const it = I.makeItem(r, 22, 0, 'rar', {slot: s}); if (I.canUse(h.cls, it, h.lv)){ it.uid = 'i' + (G.nextItem++); h.gear[s] = it; break; } } }
      // the stash: upgrades for several heroes, kept pieces, set pieces and the rest
      G.stash = [];
      const add = (lv, rar, want, o) => { const it = I.makeItem(r, lv, 0, rar, want); it.uid = 'i' + (G.nextItem++); Object.assign(it, o || {}); G.stash.push(it); return it; };
      for (const [s, rar] of [['weapon', 'leg'], ['chest', 'epi'], ['amulet', 'epi'], ['helm', 'rar'], ['ring', 'epi'], ['boots', 'rar'], ['offhand', 'epi'], ['gloves', 'rar']]) add(31, rar, {slot: s});
      add(30, 'epi', {slot: 'trinket'}, {keepFor: 'Ada Merrow'}); add(28, 'rar', {slot: 'helm'}, {keepFor: 'Bram Tull'});
      for (const [id, pc] of [['way', 1], ['way', 2]]){ const sp = I.makeSetPiece(r, 1, 0, id, pc); sp.uid = 'i' + (G.nextItem++); G.stash.push(sp); S.noteFound(G, id, pc, sp.name); }
      for (const [s, rar] of [['weapon', 'unc'], ['chest', 'com'], ['boots', 'unc'], ['ring', 'rar'], ['amulet', 'unc'], ['gloves', 'com'], ['helm', 'unc'], ['weapon', 'rar'], ['offhand', 'unc'], ['trinket', 'rar']]) add(10, rar, {slot: s});
      G.gems = [{id: 'ga', k: 'ruby', t: 0}, {id: 'gb', k: 'ruby', t: 0}, {id: 'gc', k: 'ruby', t: 0}, {id: 'gd', k: 'sapphire', t: 1}, {id: 'ge', k: 'onyx', t: 1, fam: 'undead'}];
      // the forge: smiths, a master, the journeyman, a queue
      const FF = F.fixForge(G); FF.queue = []; F.setJourneyman(G, true); if (!FF.masters.includes('brannoc')) FF.masters.push(Object.keys(F.MASTERS)[0]);
      const wren = Object.keys(G.heroes).find(n => G.heroes[n].cls === 'ranger') || G.company.members[1], ww = G.heroes[wren].gear.weapon;
      if (ww){ ww.rar = ww.rar === 'com' ? 'rar' : ww.rar; F.order(G, 'temper', ww, {who: wren}); }
      F.order(G, 'forge', null, {slot: 'chest', cls: 'cleric'}); const st = G.stash.find(z => z.rar === 'epi'); if (st) F.order(G, 'socket', st);
      const RL = F.fixRoll(G); RL.oathwall = {v: .38, from: 'Hauberk of Oath of the Wall', day: 40}; RL.sunward = {v: .33, from: 'Talisman of Sunward Mercy', day: 61};
      return {trip: R.trip && [R.trip.phase, R.trip.place, (R.trip.party || []).length].join(), away: (await import('/src/sim/company.js')).awayNames(G).join('/'), rj: (R.rejoin || []).length, sq: ((G.squads || {}).list || []).filter(z => z.trip).length, ln: (R.loans || []).length, tp: R.trip && R.trip.place, heroes: Object.keys(G.heroes).length, stash: G.stash.length, queue: FF.queue.length, wren}; });
    console.log(ph, JSON.stringify(setup));
    const shot = async (name, js) => { await p.evaluate(js); await p.waitForTimeout(1100); await p.screenshot({path: path.join(DIR, `${PRE}${name}-${ph}.png`)}); };
    const reset = `const q = window.__iq; q.hud.modal = null; q.hud.sel = null; q.hud.keepMode = null; q.hud.cardOpen = null; q.hud.tipOpen = null; q.hud.note = null;`;
    await shot('stash-all', `(() => { ${reset} q.hud.open({k: 'stash', page: 0}); })()`);
    if (!BEFORE) await shot('stash-armour', `(() => { ${reset} q.hud.open({k: 'stash', page: 0, sf: 'armour'}); })()`);
    // a piece opened: an upgrade for someone (before: the old stash's chosen piece)
    await shot('stash-piece', `(async () => { ${reset} const GL = await import('/src/view/gearlists.js').catch(() => null), G = q.guild, it = GL ? (GL.stashGroups(G, 'all')[0] || [0, 0, 0, [{it: G.stash[0]}]])[3][0].it : G.stash.find(z => z.rar === 'leg') || G.stash[0]; q.hud.open({k: 'stash', page: 0}); q.hud.sel = it.uid; })()`);
    // a hero's slot: the best first, grouped, the weaker greyed
    await shot('slot', `(() => { ${reset} const G = q.guild, n = 'Ada Merrow'; q.hud.open({k: 'ghero', name: n, prev: {k: 'roster'}}); q.hud.modal.pop = {k: 'slot', id: 'helm'}; })()`);
    // the forge
    if (BEFORE){
      await shot('forge-gear', `(() => { ${reset} q.hud.open({k: 'forge', back: 'hallmap', tab: 'items'}); })()`);
      await shot('forge-piece', `(() => { ${reset} const G = q.guild, n = Object.keys(G.heroes).find(k => G.heroes[k].cls === 'ranger'), it = G.heroes[n].gear.weapon || Object.values(G.heroes[n].gear).find(Boolean); q.hud.open({k: 'forge', back: 'hallmap', tab: 'items'}); q.hud.sel = it.uid || it.fid || n + it.slot + it.name; })()`);
      for (const t of ['gems', 'new', 'smiths', 'queue', 'roll', 'sets']) await shot('forge-' + t, `(() => { ${reset} q.hud.open({k: 'forge', back: 'hallmap', tab: '${t}'}); })()`);
    } else {
      await shot('forge-work', `(() => { ${reset} q.hud.open({k: 'forge', back: 'hallmap', tab: 'work'}); })()`);
      await shot('forge-piece', `(() => { ${reset} const G = q.guild, n = G.company.members[0], it = Object.values(G.heroes[n].gear).filter(z => z && z.rar !== 'com' && (z.affixes || []).length > 1).sort((a, b) => b.power - a.power)[0]; q.hud.open({k: 'forge', back: 'hallmap', tab: 'work'}); q.hud.sel = it.uid || it.fid || n + it.slot + it.name; })()`);
      await shot('forge-job', `(() => { const q = window.__iq; q.hud.modal.fj = 'reforge'; })()`);
      await shot('forge-make', `(() => { ${reset} q.hud.open({k: 'forge', back: 'hallmap', tab: 'make'}); })()`);
      await shot('forge-make-p2', `(() => { const m = window.__iq.hud.modal; m.pg = m.pg || {}; m.pg.forge_make = 1; })()`);
      await shot('forge-forge', `(() => { ${reset} q.hud.open({k: 'forge', back: 'hallmap', tab: 'forge'}); })()`);
      await shot('forge-forge-p2', `(() => { const m = window.__iq.hud.modal; m.pg = m.pg || {}; m.pg.forge_forge = 1; })()`); }
    await c.close(); }
  await b.close(); if (errs.length) console.log('page errors:', errs.slice(0, 5).join('\n')); console.log('shots in', DIR); })();
