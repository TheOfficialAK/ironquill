// Shots of Alastair, Master Emeritus, and his family (iq-m5-321): the family at the high table and Alastair with Osric in
// the great hall; their house beyond the east wall by night (walls down at the usual zoom, and closer); Jovane exploring
// near her mother with Hesta by them; Alastair taking up Dawnwarden and running off to a hunt with the squads, his helm on;
// a strip of his three casts and his presence in a raid on the hall and in a great beast's fight. Phone size at
// deviceScaleFactor 2. Needs Playwright and a local server.   node tools/shots321.cjs <dir> [port] [names]
// (names: hall,house,jovane,run,raid,beast)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/alastair321', PORT = process.argv[3] || process.env.PORT || '19682', ONLY = (process.argv[4] || 'hall,house,jovane,run,raid,beast').split(',');
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  const shot = async (name, clip) => { await p.screenshot(Object.assign({path: `${OUT}/${name}.png`}, clip ? {clip} : {})); console.log('shot', name); };
  const quarter = () => p.evaluate(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild, H = await import('/src/sim/hall.js'), R = await import('/src/sim/realm.js'), HH = await import('/src/sim/household.js');
    for (const id of Object.keys(H.ROOMS)) g.rooms[id] = 4; g.realm.rank = 'B'; g.project = null; g.realm.welcomed = true;
    const L = HH.fixHousehold(g), roles = ['novice', 'porter', 'cook', 'clerk', 'courier', 'scout', 'aide', 'apprentice', 'groom', 'gardener']; L.list.length = 0;
    for (let k = 0; k < 14; k++) L.list.push({id: L.n++, name: ['Ada', 'Bram', 'Cora', 'Dun', 'Elsie', 'Finn', 'Greta', 'Hal', 'Ivy', 'Jory', 'Kit', 'Lena', 'Milo', 'Nan'][k] + ' Reed', role: roles[k % roles.length], since: 1, state: 'home', by: 'you'});
    for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY;
    setInterval(() => { const A = g.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; }, 300);
    q.advance(1); q.setSpeed(1); q.hud.open({k: 'hallmap'}); await wait(3000); });
  const at = (hour, settle) => p.evaluate(async ([hour, settle]) => { const q = window.__iq, g = q.guild, H = q.hall, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    const want = Math.floor(g.clock/R.DAY)*R.DAY + (hour - 1)*75; g.clock = want > g.clock ? want : want + R.DAY; q.setSpeed(0);
    const away = new Set(Object.keys(g.heroes).filter(n => !H.walkers.has(n))); for (let k = 0; k < (settle || 600); k++){ g.clock += .15; if (k % 5 === 0) H.sync(g, away); H.tick(g, .1); }
    q.setSpeed(1); await wait(2500); }, [hour, settle]);
  const on = (id, z, card, dx, dy) => p.evaluate(async ([id, z, card, dx, dy]) => { const q = window.__iq, H = q.hall, w = H.walkers.get(id), wait = ms => new Promise(r => setTimeout(r, ms)); if (!w) return null;
    q.zoom(z, 'hall'); H.cam = [w.x + (dx || 0), w.y + .5 + (dy || 0)]; await wait(1600); let I = null; if (card){ q.hud.onNpc(id); await wait(900); I = H.personInfo(id, q.guild); }
    return {name: w.name, doing: H.doingOf(w), card: I && I.now, sword: H.sword}; }, [id, z, card, dx, dy]);
  const until = (what) => p.evaluate(async (what) => { const q = window.__iq, g = q.guild, H = q.hall; q.setSpeed(0); const away = new Set(Object.keys(g.heroes).filter(n => !H.walkers.has(n)));
    const A = () => H.walkers.get('f_alastair'), ok = () => { const a = A(); if (!a) return false; const J = H.walkers.get('f_jasmine'), V = H.walkers.get('f_jovane'); if (what === 'meal') return a.seated && a.job && a.job.meal && !a.glide && (!J || (J.seated && J.job && J.job.meal)) && (!V || V.seated); if (what === 'osric') return a.seated && !a.glide && /Osric/.test((a.job && a.job.words) || ''); return true; };
    let k = 0; for (; k < 9000 && !ok(); k++){ g.clock += .15; if (k % 5 === 0) H.sync(g, away); H.tick(g, .1); } q.setSpeed(1); await new Promise(r => setTimeout(r, 1500)); return k; }, what);
  const close = () => p.evaluate(() => { const q = window.__iq; q.hud.npc = null; });
  await quarter();
  if (ONLY.includes('hall')){ await at(12.5, 300); console.log('waited', await until('meal')); console.log('dinner', JSON.stringify(await on('f_alastair', 1.2, false))); await shot('hall_hightable');
    await at(9.2, 300); console.log('waited', await until('osric')); const r = await on('f_alastair', 1.5, true, 0, 1.2); console.log('osric', JSON.stringify(r)); await shot('hall_with_osric'); await close(); }
  if (ONLY.includes('house')){ await at(23.5, 700); const H = await p.evaluate(async () => { const q = window.__iq, H = q.hall, Q = H.L.rooms.quarters; if (!Q) return null; q.zoom(1, 'hall'); H.cam = [Q.x + Q.w/2, Q.y + Q.h/2 + 1]; await new Promise(r => setTimeout(r, 2000)); return {beds: [...H.walkers.values()].filter(w => w.downed && H.inRoom([w.x, w.y], 'quarters')).map(w => w.name)}; });
    console.log('house', JSON.stringify(H)); await shot('house_night_usual');
    await p.evaluate(async () => { const q = window.__iq, H = q.hall, Q = H.L.rooms.quarters; q.zoom(1.8, 'hall'); H.cam = [Q.x + 4, Q.y + 3]; await new Promise(r => setTimeout(r, 1800)); }); await shot('house_night_close');
    await at(10, 500); await p.evaluate(async () => { const q = window.__iq, H = q.hall, Q = H.L.rooms.quarters; q.zoom(1.8, 'hall'); H.cam = [Q.x + Q.w/2, Q.y + Q.h/2 + 1]; await new Promise(r => setTimeout(r, 1800)); }); await shot('house_day_close');
    await p.evaluate(async () => { const q = window.__iq, H = q.hall, Q = H.L.rooms.quarters; q.zoom(.6, 'hall'); H.cam = [Q.x + Q.w/2, Q.y + Q.h/2]; await new Promise(r => setTimeout(r, 2200)); }); await shot('house_whole'); }
  if (ONLY.includes('jovane')){ for (const [h, n] of [[10.6, 'a'], [15, 'b'], [16.6, 'c']]){ await at(h, 500); const r = await on('f_jovane', 1.6, true); console.log('jovane', n, JSON.stringify(r)); await shot('jovane_exploring_' + n); await close(); } }
  if (ONLY.includes('run')){ await at(10.4, 500);
    const r = await p.evaluate(async () => { const q = window.__iq, g = q.guild, H = q.hall, wait = ms => new Promise(r => setTimeout(r, ms)); g.realm.beasts = g.realm.beasts || {}; g.realm.beasts.hunt = {id: 'test', called: [{id: 1, names: []}]};
      q.zoom(1.6, 'hall'); const A = H.walkers.get('f_alastair'); H.cam = [A.x, A.y + .5]; await wait(1200); return {sword: H.sword, a: [A.x, A.y]}; });
    console.log('call', JSON.stringify(r));
    for (let k = 0; k < 8; k++){ const s = await p.evaluate(async () => { const H = window.__iq.hall, A = H.walkers.get('f_alastair'); if (!A) return null; H.cam = [A.x, A.y + .5]; await new Promise(r => setTimeout(r, 700)); return {doing: H.doingOf(A), armed: !!A.armed, helm: !!(A.gear && A.gear.helm)}; });
      if (!s) break; console.log('run', k, JSON.stringify(s)); if (k === 1 || k === 4 || k === 7) await shot('sword_run_' + k); }
    await p.evaluate(() => { const g = window.__iq.guild; g.realm.beasts.hunt = null; }); }
  /* his casts caught by his cooldowns jumping (the events last one step only): a shot a moment into each, and one of his presence */
  const watchCasts = async (pre, which, secs) => { const got = {}; let last = null;
    for (let k = 0; k < secs*8; k++){ const st = await p.evaluate(which => { const q = window.__iq, r = which === 'raid' ? q.raidRun : q.sceneRun; if (!r) return null; const A = r.heroes.find(h => h.emeritus); if (!A) return null;
        return {cd: A.skills.map(s => s.cdT), rose: !!A.emRose, leap: !!A.leap, down: !!A.downed, fight: r.foes.some(f => f.alive && Math.hypot(f.x - A.x, f.y - A.y) < 4)}; }, which);
      if (!st) break;
      if (!got.aura && st.fight && !st.down){ got.aura = 1; await shot(pre + '_aura'); }
      if (last){ const ids = ['wake', 'rise', 'sky']; for (let i = 0; i < 3; i++) if (st.cd[i] > last.cd[i] + .5 && !got[ids[i]]){ got[ids[i]] = 1; await p.waitForTimeout(ids[i] === 'sky' ? 260 : 200); await shot(pre + '_' + ids[i]); if (ids[i] === 'sky'){ await p.waitForTimeout(700); await shot(pre + '_sky_land'); } } }
      last = st; if (got.wake && got.sky && got.aura && (got.rise || k > secs*4)) break; await p.waitForTimeout(110); }
    return got; };
  if (ONLY.includes('raid')){
    const at0 = await p.evaluate(async () => { const q = window.__iq, g = q.guild, V = await import('/src/sim/vault.js'), A = await import('/src/sim/alastair.js'), H = await import('/src/sim/hall.js');
      const defs = V.raidDefenders(g, 11, Object.keys(g.heroes).slice(1)).concat([A.emeritusParty(g, H.guildLevel(g))]), W = V.wardensAt(g, 11, false), lv = H.guildLevel(g) + 6;
      const raiders = Array.from({length: 9}, (_, i) => Object.assign({cls: ['knight', 'ranger', 'mage', 'cleric', 'berserker', 'rogue'][i % 6], lv, name: 'Raider ' + (i + 1)}, i < 2 ? {ltK: A.EM.raid.ltK} : {}));
      const inputs = {seed: 32101, level: H.guildLevel(g), rank: 'B', rooms: {...g.rooms}, hall: V.hallTre(g), vt: 1, defenders: defs, wardens: W, raiders, rival: {id: 9, name: 'The Grey Wolves', cols: ['#5a6a7a', '#e8e0c8']}, scouted: true, potions: 4, home: V.homeAdvantage(g, null, 11), emeritus: {held: 0, n: 3}};
      const R = g.realm.raids = g.realm.raids || {}; R.replays = R.replays || []; const at = (g.clock || 0) - 10; R.replays.push({at, day: 1, name: 'The Grey Wolves', cols: ['#5a6a7a', '#e8e0c8'], inputs}); q.hud.onWatchRaid(at); return at; });
    await p.waitForTimeout(1500); await p.evaluate(() => { const q = window.__iq, r = q.raidRun; if (!r) return; const A = r.heroes.find(h => h.emeritus); q.zoom(1.5, 'hall'); if (A && q.hud.onRaidFollow) q.hud.onRaidFollow(A.id); });
    console.log('raid heroes', JSON.stringify(await p.evaluate(() => { const r = window.__iq.raidRun; return r ? r.heroes.map(h => [h.name, h.cls, Object.keys(h.gear || {}).length, !!h.emeritus, h.warden ? 'w' : '', (h.skills || []).map(k => k.id + ':' + (k.cdT || 0).toFixed(1)).join(',')]) : 'none'; })));
    await shot('raid_start'); const got = await watchCasts('raid', 'raid', 60);
    console.log('raid casts', JSON.stringify(got), at0); }
  if (ONLY.includes('beast')){ await p.evaluate(async () => { const q = window.__iq; await q.testBeast('greymaw', 'bf_ravine', 'frostspine', 8, 'clear', 4321, true); });
    await p.waitForTimeout(2500); await p.evaluate(() => window.__iq.zoom && window.__iq.zoom(1.3, 'scene'));
    await shot('beast_start'); const got = await watchCasts('beast', 'beast', 150);
    console.log('beast casts', JSON.stringify(got)); }
  await b.close();
})();
