// Screenshots for iq-m5-137 (the user's points 2, 3, 6, 13, 19 of 7 Nov) at phone size (402x874 at 3x):
//   prop_<where>_before / _after  the people's proportions in a dungeon, a town and the hall, the same frame drawn with
//                                 view/rigdata.js PROP off and on (view/rig.js rigReset makes every figure again)
//   torch, lantern                the party's light held in the bearer's hand (a barrow: a torch; a mine: a lantern)
//   paladin_<skill>               the reworked Paladin's skills mid-cast
//   trophies                      the trophy hall's mounted heads, pedestals and centrepiece
// Usage: node tools/shots137.cjs <outdir> [port] [only,names]   (serve the folder first)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots137', PORT = process.argv[3] || '19300', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const want = n => !ONLY || ONLY.some(o => n.startsWith(o));
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq; globalThis.__IQ_RIG_NOBUDGET = true; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; q.guild.realm.welcomed = true; const R = await import('/src/sim/realm.js');
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; }
    const I = await import('/src/sim/items.js'), RN = await import('/src/sim/rng.js'), r = RN.rng(77);
    const K = {paladin: ['mace', 'shield'], ranger: ['bow', 'quiver'], mage: ['staff', 'tome'], berserker: ['axe', 'hatchet']}, A = {paladin: 'plate', berserker: 'leather', ranger: 'leather', mage: 'cloth'};
    for (const h of Object.values(g.heroes)){ const kk = K[h.cls] || K.paladin, a = A[h.cls] || 'plate', mk = w => Object.assign(I.makeItem(r, 40, 1, 'epi', w), {power: 300}); h.lv = 30;
      h.gear = {weapon: mk({slot: 'weapon', kind: kk[0]}), offhand: mk({slot: 'offhand', kind: kk[1]}), helm: mk({slot: 'helm', kind: a}), chest: mk({slot: 'chest', kind: a}), gloves: mk({slot: 'gloves', kind: a}), boots: mk({slot: 'boots', kind: a})}; } });
  const shot = async n => { await p.screenshot({path: `${OUT}/${n}.png`}); console.log('wrote', n); };
  const prop = async on => { await p.evaluate(async on => { globalThis.__IQ_RIGERR = globalThis.__IQ_RIGERR || []; const RD = await import('/src/view/rigdata.js'), RG = await import('/src/view/rig.js'); RD.PROP.on = on; RG.rigReset(); }, on); await p.waitForTimeout(900);
    if (process.env.DEBUG) console.log(await p.evaluate(async () => { const RG = await import('/src/view/rig.js'); return JSON.stringify([RG.rigStats(), (globalThis.__IQ_RIGERR || []).slice(0, 2)]); })); };
  const pair = async name => { await prop(false); await shot(name + '_before'); await prop(true); await shot(name + '_after'); };
  const dungeon = (site, seed) => p.evaluate(async ([site, seed]) => { const q = window.__iq; q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
    q.testRun({seed, site, weather: null, pzAvoid: []}); q.guild.clock = Math.floor(q.guild.clock/1800)*1800 + 1800*12/24; for (let k = 0; k < 30; k++) q.step(1); q.zoom(2.6, 'run'); }, [site, seed]);
  if (want('prop_dungeon')){ await dungeon('millers', 4245); await p.waitForTimeout(1000); await pair('prop_dungeon'); }
  if (want('torch')){ await dungeon('millers', 4245); await p.evaluate(() => { const q = window.__iq, run = q.run, L = run.heroes[1]; q.view.torchBy = L.id; run.torchT = run.t + 60; q.step(30); q.zoom(3.2, 'run'); }); await p.waitForTimeout(900); await shot('torch'); }
  if (want('lantern')){ await dungeon('emberdeep', 4247); await p.evaluate(() => { const q = window.__iq; q.run.torchT = 0; q.step(30); q.zoom(3.2, 'run'); }); await p.waitForTimeout(900); await shot('lantern'); }
  if (want('paladin')){ const skills = ['p_smite', 'p_charge', 'p_radiant', 'p_storm', 'p_consec', 'p_hammer', 'p_light', 'p_lay'];
    for (const sid of skills){ if (!want('paladin_' + sid) && ONLY && !ONLY.includes('paladin')) continue;
      await dungeon('millers', 4245);
      await p.evaluate(sid => { const q = window.__iq, run = q.run; for (let k = 0; k < 900 && !run.inFight; k++) q.step(1); q.step(8);
        const pal = run.heroes.find(h => h.cls === 'paladin'), f = run.foes.filter(f => f.alive).sort((a, b) => Math.hypot(a.x - pal.x, a.y - pal.y) - Math.hypot(b.x - pal.x, b.y - pal.y))[0] || {x: pal.x + 2, y: pal.y};
        const fr = run.heroes.find(h => h !== pal); if (/p_lay/.test(sid)){ fr.downed = true; fr.hp = 0; }
        const tg = /p_light|p_lay/.test(sid) ? fr : f; q.setSpeed(0); run.events.length = 0; run.events.push({type: 'skill', id: pal.id, name: ({p_smite: 'Radiant Smite', p_charge: 'Crusader\'s Charge', p_radiant: 'Radiant Strike', p_storm: 'Divine Storm', p_consec: 'Consecration', p_hammer: 'Hammer of Judgement', p_light: 'Holy Light', p_lay: 'Lay on Hands'})[sid], sid, x: pal.x - (sid === 'p_charge' ? 2 : 0), y: pal.y, tx: tg.x, ty: tg.y}); q.view.ingest(run); run.events.length = 0;
        const cam = q.view; cam.cam = [pal.x, pal.y]; q.zoom(2.8, 'run'); }, sid).catch(e => console.log('cast', sid, e.message));
      await p.waitForTimeout(sid === 'p_storm' || sid === 'p_consec' ? 420 : 300); await shot('paladin_' + sid); } }
  if (want('trophies') || want('prop_hall')){
    await p.evaluate(async () => { const q = window.__iq, g = q.guild, V = await import('/src/sim/vault.js'), R = await import('/src/sim/realm.js'), M = await import('/src/sim/monsters.js'); V.fixVault(g);
      const fams = ['beast', 'troll', 'undead', 'demon', 'fey', 'construct', 'drowned', 'brood', 'crone', 'giant', 'barrow', 'wraith', 'lurker', 'sylvan', 'fungal', 'gloom', 'bound', 'cultist'];
      g.trophies = fams.map((f, i) => ({site: 'x' + i, name: 'The head of a ' + f, grade: 1 + (i % 8), day: i, fam: f, look: 'fam:' + f}));
      g.trophies.push({site: 'hunt:1', name: 'A cave bear', grade: 6, day: 30, look: 'hunt:bear'}, {site: 'hunt:2', name: 'A white wolf', grade: 6, day: 31, look: 'hunt:wolf'}, {site: 'hunt:3', name: 'An old tusker', grade: 7, day: 32, look: 'hunt:boar'}, {site: 'laurel:1', name: 'The Champion\'s Laurel', grade: 5, day: 33, look: 'laurel'});
      g.trophies.push({site: 'gc', name: 'The Gravecaller', grade: 1, day: 1}, {site: 'sn', name: 'The Sentinel', grade: 2, day: 2, look: 'sentinel'}, {site: 'bs', name: 'The Warden', grade: 8, day: 40, named: true, fam: 'barrow', look: 'boss'});
      for (const id of ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard']) g.rooms[id] = 3; g.realm.rank = 'A';
      const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 11*D/24; q.advance(1); g.realm.rank = 'A'; q.run = null;
      q.hud.modal = null; q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 900)); const rm = q.hall.L.rooms.trophy; q.hall.cam = [rm.x + rm.w/2, rm.y + rm.h/2 - .5]; q.zoom(2.4, 'hall'); q.setSpeed(1); await new Promise(r => setTimeout(r, 3000)); q.setSpeed(0); });
    if (want('trophies')) await shot('trophies');
    if (want('prop_hall')){ await p.evaluate(async () => { const q = window.__iq, G = q.guild, DAY = 1800; G.realm.welcomed = true;
        G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place: 'hall', party: Object.keys(G.heroes).slice(0, 4), carry: [], arrived: G.clock, readyAt: G.clock + 20*DAY}); for (const h of Object.values(G.heroes)){ h.duty = 'rest'; h.injuredUntil = 0; }
        G.clock = (Math.floor(G.clock / DAY) + 1)*DAY + 13*DAY/24; q.hud.modal = null; q.hud.open({k: 'hallmap'}); q.setSpeed(1); await new Promise(r => setTimeout(r, 7000)); q.setSpeed(0);
        const ws = [...q.hall.walkers.values()].filter(w => !w.staff && !w.animal && w.cls), w = ws[0] || [...q.hall.walkers.values()][0]; if (w) q.hall.cam = [w.x, w.y]; q.zoom(2.8, 'hall'); }); await p.waitForTimeout(900); await pair('prop_hall'); } }
  if (want('prop_town')){
    await p.evaluate(async () => { const q = window.__iq, G = q.guild, DAY = 1800; q.run = null; q.setSpeed(1);
      G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place: 'town', party: Object.keys(G.heroes).slice(0, 4), carry: [], arrived: G.clock, readyAt: G.clock + 20*DAY});
      for (const h of Object.values(G.heroes)){ h.duty = 'rest'; h.injuredUntil = 0; }
      const day = Math.floor(G.clock / DAY) + 1; G.clock = day*DAY + 11*DAY/24; G.realm.lastHour = Math.floor(G.clock/(DAY/24)); G.realm.lastDay = Math.floor(G.clock/DAY); q.hud.modal = null; q.hud.open({k: 'town'}); });
    await p.waitForTimeout(6000); await p.evaluate(() => { window.__iq.zoom(2.8); window.__iq.setSpeed(0); }); await p.waitForTimeout(2000); await pair('prop_town'); }
  if (errs.length) console.log('page errors:', errs.slice(0, 8).join('\n'));
  await b.close();
})();
