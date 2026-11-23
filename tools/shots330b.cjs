// Screenshots for iq-m5-330b (parties together) at phone size (402x874 at 3x):
//   lobby          the Party Finder's waiting room: a joint run the guild hosts (its partner and an invited guild, READY or
//                  ON THE WAY, the countdown, INVITE, SET OUT, CALL IT OFF) and another guild's listing the Company joined
//   lobby2         the same sheet's next page, when it needs one
//   raid_in        a guild raid's first floor: the Company and two other guilds' parties going in together, the wing's party in front
//   raid_fight     the same raid in a fight, every party at it
//   raid_wide      the same, zoomed out: the floor laid for the crowd
//   joint_fight    a joint run: the Company and one guild's party in a fight on the same floor
// Usage: node tools/shots330b.cjs <outdir> [port] [names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots330b', PORT = process.argv[3] || '19431', ONLY = process.argv[4] ? new Set(process.argv[4].split(',')) : null;
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 180000}); await p.waitForTimeout(1500);
  await p.addStyleTag({content: '#safe{height:62px !important} #safeb{height:34px !important}'});
  await p.evaluate(() => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} q.setSpeed(0); q.hud.modal = null; q.guild.realm.welcomed = true; });
  const shot = async (n, info) => { if (ONLY && !ONLY.has(n)) return; await p.waitForTimeout(700); await p.screenshot({path: `${OUT}/${n}.png`}); console.log('wrote', n, info ? JSON.stringify(info) : ''); };
  // the lobby
  if (!ONLY || ONLY.has('lobby') || ONLY.has('lobby2')){
    const info = await p.evaluate(async () => { const q = window.__iq, g = q.guild, W = await import('/src/sim/waitroom.js'), T = await import('/src/sim/together.js'), R = await import('/src/sim/realm.js');
      g.realm.rank = 'C'; for (const h of Object.values(g.heroes)) h.lv = Math.max(h.lv || 1, 30);
      const L = (g.realm.rivals || {}).list || []; L.forEach((z, i) => { z.alive = true; z.cult = false; z.trip = i === 2 ? {site: 'x', start: g.clock || 0, end: (g.clock || 0) + 5*3600*20, joint: 0} : null; z.stand = i < 4 ? 60 : z.stand; for (const h of z.heroes || []) h.lv = 30 + (i % 3); });
      const S = W.jointSites(g, 4); let why = 'no site'; for (const s of S){ why = W.hostJoint(g, s.id); if (!why) break; }
      const TT = T.fixTogether(g), mine = TT.room.find(x => x.host === 'us'); if (mine){ const c = W.inviteChoices(g, mine.n); if (c[0]) W.invite(g, mine.n, c[0].id); }
      const q2 = L.find(z => z.id !== (mine && mine.partner)); if (q2){ const s2 = S.find(s => !mine || s.id !== mine.site) || S[0]; TT.room.push({n: ++TT.n, k: 'joint', host: q2.id, name: q2.name, col: ((q2.banner || {}).cols || ['#8a6a3a'])[0], site: s2.id, at: s2.id, sets: (g.clock || 0) + 14*3600/20*20, grade: s2.grade, lv: s2.level, heroes: T.allyParty(g, q2, 4), ours: {company: false, squads: [], sent: []}, made: g.clock || 0}); }
      q.hud.open({k: 'waitroom', back: 'hallmap'}); return {why, listings: TT.room.length}; });
    await shot('lobby', info);
    await p.evaluate(() => { const q = window.__iq; q.hud.modal.pg = Object.assign({}, q.hud.modal.pg || {}, {waitroom_list: 1}); }); await shot('lobby2');
    await p.evaluate(() => { window.__iq.hud.modal = null; }); }
  // a guild raid and a joint run, real heroes on the same floors
  const raid = async (k, name, wantFight, wide) => {
    const got = await p.evaluate(async ([k, wantFight]) => { const q = window.__iq, g = q.guild, R = await import('/src/sim/realm.js'), TR = await import('/src/sim/trip.js'), P = await import('/src/sim/parties.js');
      q.hud.modal = null; g.realm.trip = null; for (const h of Object.values(g.heroes)){ h.injuredUntil = 0; h.grave = 0; h.lv = Math.max(h.lv || 1, 50); }
      const site = R.SITES.filter(s => s.grade === 5 && !s.dyn && TR.isGreat(s))[0], L = (g.realm.rivals || {}).list || [];
      const allies = L.slice(0, k).map(z => ({id: z.id, name: z.name, cols: (z.banner || {}).cols || null, heroes: z.heroes.slice(0, 4).map(h => ({name: h.name, cls: h.cls, lv: site.level}))}));
      const graid = k > 1 ? {name: `The Deep Wards of ${site.name}`, wings: ['the Lamp Hall', 'the West Gallery', 'the Bell Wing'], parties: allies.map(a => ({id: a.id, name: a.name})), fell: 0, round: false, shut: false, together: true} : null;
      const run = q.testRun({seed: 5150 + k, site: site.id, allies, graid, crowd: P.crowdOf(4 + 4*k), meet: null, quest: null, weather: null, pzAvoid: []}); q.zoom(2.2, 'run');
      for (let n = 0; n < 60*20*6; n++){ q.step(1); if (run.result) break; if (!wantFight && run.t > 6) break; if (wantFight && run.inFight && run.foes.filter(f => f.alive && f.aware).length >= 4 && run.t > 10){ q.step(20); break; } }
      return {heroes: run.heroes.length, allies: run.heroes.filter(h => h.ally != null).length, t: Math.round(run.t), floor: run.floorIdx, W: run.d.W, way: (run.d.widths || {}).way, fight: !!run.inFight, log: run.log.slice(-3).map(l => l.text)}; }, [k, wantFight]);
    if (wide) await p.evaluate(() => window.__iq.zoom(1.1, 'run'));
    await shot(name, got); };
  if (!ONLY || ONLY.has('raid_in')) await raid(2, 'raid_in', false, false);
  if (!ONLY || ONLY.has('raid_fight') || ONLY.has('raid_wide')){ await raid(2, 'raid_fight', true, false); if (!ONLY || ONLY.has('raid_wide')){ await p.evaluate(() => window.__iq.zoom(1.1, 'run')); await shot('raid_wide'); } }
  if (!ONLY || ONLY.has('joint_fight')) await raid(1, 'joint_fight', true, false);
  if (errs.length) console.log('page errors:', errs.slice(0, 8).join('\n'));
  await b.close();
})();
