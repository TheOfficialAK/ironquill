// Screenshots for iq-m5-082 (heroes, people and gear redrawn; loot on the floor) at phone size (402x874 at 3x): the Company
// in a fight in gear of every rarity, a town street with its people, a legendary piece lying on a dungeon floor glowing
// and then picked up, the hero page and the Heroes list's portraits.
// Usage: node tools/shots82.cjs <outdir> [port] [prefix] [only,names]   (serve the folder first)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots82', PORT = process.argv[3] || '8802', PRE = process.argv[4] || '', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq; globalThis.__IQ_RIG_NOBUDGET = true; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; const R = await import('/src/sim/realm.js');
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  const want = n => !ONLY || ONLY.includes(n);
  const shot = async n => { await p.screenshot({path: `${OUT}/${PRE}${n}.png`}); console.log('wrote', n); };
  // dress the founders and two more in gear of a rarity (legendary and ancestral pieces are the uniques)
  const dress = (rar, band) => p.evaluate(async ([rar, band]) => { const q = window.__iq, I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), g = q.guild, r = R.rng(77);
    const K = {paladin: ['mace', 'shield'], ranger: ['bow', 'quiver'], mage: ['staff', 'tome'], berserker: ['axe', 'hatchet'], knight: ['sword', 'shield'], rogue: ['dagger', 'dagger'], warlock: ['staff', 'tome'], cleric: ['mace', 'shield'], bard: ['sword', 'lute']};
    const A = {paladin: 'plate', knight: 'plate', berserker: 'leather', ranger: 'leather', rogue: 'leather', bard: 'leather', mage: 'cloth', warlock: 'cloth', cleric: 'cloth'};
    const pw = band === 3 ? 600 : band === 2 ? 300 : 120;
    for (const [n, h] of Object.entries(g.heroes)){ const k = K[h.cls] || K.knight, a = A[h.cls] || 'plate', mk = want => Object.assign(I.makeItem(r, 60, 1, rar, want), {power: pw});
      h.gear = {weapon: mk({slot: 'weapon', kind: k[0]}), offhand: mk({slot: 'offhand', kind: k[1]}), helm: mk({slot: 'helm', kind: a}), chest: mk({slot: 'chest', kind: a}), gloves: mk({slot: 'gloves', kind: a}), boots: mk({slot: 'boots', kind: a})};
      if (rar === 'anc' && h.cls === 'berserker') h.gear.weapon = Object.assign(I.kingsbane(r, 90), {power: pw}); } }, [rar, band]);
  const fight = async (name, rar, band, site) => { await dress(rar, band);
    await p.evaluate(async ([site]) => { const q = window.__iq; q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
      q.testRun({seed: 4243, site, weather: null, pzAvoid: []}); const run = q.run; q.guild.clock = Math.floor(q.guild.clock/1800)*1800 + 1800*12/24;
      for (let k = 0; k < 400 && !run.inFight; k++) q.step(1); for (let k = 0; k < 12; k++) q.step(1); q.zoom(2.4, 'run'); }, [site]);
    await p.waitForTimeout(1200);
    await p.waitForTimeout(700); await shot(name); };
  if (want('fight_unc')) await fight('fight_unc', 'unc', 1, 'millers');
  if (want('fight_rar')) await fight('fight_rar', 'rar', 2, 'sexton');
  if (want('fight_epi')) await fight('fight_epi', 'epi', 2, 'hollowoak');
  if (want('fight_leg')) await fight('fight_leg', 'leg', 3, 'coldiron');
  if (want('fight_anc')) await fight('fight_anc', 'anc', 3, 'emberforge');
  // a legendary piece on the floor, glowing, then picked up
  if (want('drop')){ await dress('rar', 2);
    await p.evaluate(async () => { const q = window.__iq, I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'); q.hud.modal = null; q.guild.realm.trip = null;
      q.testRun({seed: 4244, site: 'millers', weather: null, pzAvoid: []}); const run = q.run; q.guild.clock = Math.floor(q.guild.clock/1800)*1800 + 1800*12/24;
      for (let k = 0; k < 6; k++) q.step(1); for (const f of run.foes) f.x = f.y = -99;
      const L = run.heroes[0], mk = (rar, slot, kind, dx, dy) => Object.assign(I.makeItem(R.rng(5 + dx*7 + dy), 60, 1, rar, {slot, kind}), {id: 9000 + Math.round(dx*10 + dy), x: L.x + dx, y: L.y + dy, taken: false, power: 600});
      run.drops.push(mk('leg', 'weapon', 'sword', 2.4, -.6), mk('anc', 'weapon', 'axe', 3.2, .8), mk('epi', 'offhand', 'shield', 1.6, 1.6), mk('rar', 'helm', 'plate', 3.6, -1.6));
      for (const h of run.heroes){ h.x = L.x - 1.2 + run.heroes.indexOf(h)*.5; h.y = L.y + .4; } run.goal = null; q.zoom(2.4, 'run'); });
    await p.waitForTimeout(1200);
    await p.waitForTimeout(800); await shot('drop_lying');
    await p.evaluate(() => { const q = window.__iq; for (let k = 0; k < 40; k++) q.step(1); });
    await p.waitForTimeout(250); await shot('drop_pickup');
    await p.evaluate(() => { const q = window.__iq; for (let k = 0; k < 60; k++) q.step(1); });
    await p.waitForTimeout(250); await shot('drop_after'); }
  // a town street: the Company in Greywater among its people
  if (want('town')){ await dress('epi', 2);
    await p.evaluate(async () => { const q = window.__iq, G = q.guild, DAY = 1800; q.run = null; q.setSpeed(1);
      G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place: 'town', party: Object.keys(G.heroes).slice(0, 4), carry: [], arrived: G.clock, readyAt: G.clock + 20*DAY});
      for (const h of Object.values(G.heroes)){ h.duty = 'rest'; h.injuredUntil = 0; }
      const day = Math.floor(G.clock / DAY) + 1; G.clock = day*DAY + 11*DAY/24; G.realm.lastHour = Math.floor(G.clock/(DAY/24)); G.realm.lastDay = Math.floor(G.clock/DAY);
      q.hud.open({k: 'town'}); });
    await p.waitForTimeout(6000); await p.evaluate(() => window.__iq.zoom(2.4)); await p.waitForTimeout(2500); await shot('town'); }
  if (errs.length) console.log('page errors:', errs.slice(0, 8).join('\n'));
  await b.close();
})();
