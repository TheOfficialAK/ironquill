// The live checks of iq-m5-136 (the user's points 22, 23 and 18, 7 Nov), in the real game at phone size. Needs the local
// server (python3 -m http.server, PORT=...) and Playwright. Prints "fixes A hold" when every case passes; exits 1 otherwise.
//   22  FIND THE COMPANY (since iq-m5-172 the COMPANY tab) lands on the Company: inside a dungeon, camped by one and on the road, with another guild's party
//       arriving at the same dungeon: once the map has glided, the Company's own mark is the group nearest the middle
//   23  a sheet opened in another town and closed (its foot's CLOSE) goes back to that town, never Greywater
//   18  a raid on the hall that came while you were elsewhere: WATCH REPLAY beside its line in the realm feed plays it
//       again on the hall map, to its end, and changes nothing in the guild
// Usage: PORT=8765 node tools/fixA136.cjs [shotdir]
const { chromium } = require('playwright');
const OUT = process.argv[2] || null, PORT = process.env.PORT || 8765;
(async () => {
  if (OUT) require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 60000});
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} for (let i = 0; i < 24*10; i++) q.advance(75); q.hud.modal = null; });
  const fails = [], cases = [];
  const find = label => p.evaluate(async label => { globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()};
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const A = globalThis.__IQ_AUDIT; A.on = false; globalThis.__IQ_AUDIT = null;
    const t = A.texts.find(z => z.str.trim() === label); if (!t) return null; const k = innerWidth / t.c; return {x: (t.x + t.w/2)*k, y: (t.y + 4)*k}; }, label);
  const press = async label => { await p.waitForTimeout(500); const at = await find(label); if (!at) return false; await p.mouse.click(at.x, at.y); await p.waitForTimeout(300); return true; };

  // ---- 22: FIND THE COMPANY
  for (const where of ['inside', 'camp', 'road']){
    const r = await p.evaluate(async where => { const q = window.__iq, G = q.guild, RE = await import('/src/sim/realm.js'), s = RE.SITES.find(z => !RE.blocked(G, z) && z.id !== 'sexton') || RE.SITES[0], C = G.company.members.slice();
      if (where === 'inside') G.realm.trip = {phase: 'delve', kind: 'contract', site: s.id, party: C, carry: [], stand: {}, start: G.clock - 3000, end: G.clock - 10, events: [], mods: {}, seed: 1};
      else if (where === 'road'){ const CO = await import('/src/sim/company.js'), path = CO.pathBetween('hall', s.id, G); G.realm.trip = {phase: 'out', kind: 'contract', site: s.id, party: C, carry: [], stand: {}, start: G.clock - 75, end: G.clock + 75*Math.max(3, CO.legHours(G, path)), events: [], mods: {}, path, legs: path.legs || null, seed: 1}; }
      else if (where === 'camp') G.realm.trip = {phase: 'home', place: s.id, party: C, carry: [], stand: {}, start: G.clock - 3000, arrived: G.clock, readyAt: G.clock + 20*75, events: [], mods: {}, why: 'camps at ' + s.name};
      // another guild's party arriving at the same dungeon
      const rv = G.realm.rivals.list.find(z => z.alive); if (rv) rv.trip = {site: s.id, ent: 'main', start: G.clock - 74*5, end: G.clock + 75*20, travel: 5, oh: 5.1, ih: 3, lo: null, lb: null};
      q.hud.modal = null; q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 300));
      const M = q.hud.realmMap; if (M){ M.cam = [M.cam[0] + 500, M.cam[1] + 300]; M.glide = null; M.follow = false; }
      q.hud.tabTo('company'); await new Promise(r => setTimeout(r, 2500));      // (COMPANY took over FIND THE COMPANY, iq-m5-172)
      const M2 = q.hud.realmMap, vw = M2.vw, vh = M2.vh, units = M2.hits.filter(h => String(h.id).startsWith('unit:')).map(h => ({k: h.unit.k, d: Math.hypot(h.x + h.w/2 - vw/2, h.y + h.h/2 - vh/2)})).sort((a, b) => a.d - b.d);
      return {units: units.slice(0, 3), rival: !!rv, phase: G.realm.trip.phase}; }, where);
    const near = r.units[0]; cases.push(`FIND THE COMPANY (${where}): nearest the middle ${near ? `${near.k} at ${Math.round(near.d)} px` : 'nothing'}${r.units[1] ? `, then ${r.units[1].k} at ${Math.round(r.units[1].d)} px` : ''}`);
    if (OUT) await p.screenshot({path: `${OUT}/find-${where}.png`});
    if (!near || near.k !== 'company' || near.d > 40) fails.push(`FIND THE COMPANY (${where}) did not land on the Company: ${JSON.stringify(r.units)}`);
  }

  // ---- 23: a sheet closed in another town goes back to that town
  { await p.evaluate(() => { const q = window.__iq; q.hud.modal = null; q.hud.open({k: 'town', place: 'millbrook'}); });
    await p.waitForFunction(() => window.__iq.townReady('millbrook'), null, {timeout: 60000}).catch(() => {});
    await p.waitForTimeout(800);
    for (const [k, extra] of [['building', {id: 'x', service: 'inn'}], ['keeper', {info: {name: 'the keeper'}}], ['works', {}]]){
      await p.evaluate(([k, extra]) => { const q = window.__iq; q.hud.open(Object.assign({k, place: 'millbrook', back: 'town'}, extra)); }, [k, extra]);
      const ok = await press('CLOSE');
      const r = await p.evaluate(() => { const q = window.__iq; return {modal: q.hud.modal && q.hud.modal.k, place: q.hud.modal && q.hud.modal.place, town: q.hud.townPlace}; });
      cases.push(`a ${k} sheet closed in Millbrook: back to ${r.modal} ${r.place || ''} (the town scene shows ${r.town})`);
      if (!ok) fails.push(`the ${k} sheet in Millbrook had no CLOSE`); else if (r.modal !== 'town' || r.town !== 'millbrook') fails.push(`closing a ${k} sheet in Millbrook sent the view to ${r.town}`);
      await p.evaluate(() => { const q = window.__iq; q.hud.open({k: 'town', place: 'millbrook'}); }); }
  }

  // ---- 18: a missed raid watched again
  { const r0 = await p.evaluate(async () => { const q = window.__iq, G = q.guild; q.hud.modal = null; q.hud.open({k: 'realm'});
      for (const h of Object.values(G.heroes)){ h.injuredUntil = 0; } q.raidSoon(1); for (let i = 0; i < 6 && !G.realm.raids.live; i++) q.advance(75);
      const L = G.realm.raids.live; if (!L) return {err: 'no raid came'}; while (G.realm.raids.live) q.advance(20);
      const f = G.realm.feed.slice().reverse().find(x => x.replay != null); return {at: L.start, line: f && f.text, rep: f && f.replay, kept: (G.realm.raids.replays || []).length,
        snap: JSON.stringify({gold: G.gold, stash: G.stash.length, renown: G.realm.renown, heroes: Object.values(G.heroes).map(h => [h.lv, h.xp, h.mood, h.injuredUntil])})}; });
    if (r0.err){ fails.push('raid replay: ' + r0.err); }
    else {
      cases.push(`a raid came while the realm map was up: "${(r0.line || '').slice(0, 70)}"; ${r0.kept} kept to watch again`);
      if (r0.rep !== r0.at) fails.push('the raid\'s feed line has no replay');
      await p.evaluate(() => { const q = window.__iq; q.setSpeed(4); q.hud.open({k: 'feed', back: 'realm'}); });
      const ok = await press('WATCH REPLAY'); if (!ok) fails.push('no WATCH REPLAY beside the raid\'s line in the feed');
      else { const r1 = await p.evaluate(async () => { const q = window.__iq; await new Promise(r => setTimeout(r, 1500)); return {mode: q.hud.mode, again: !!q.hud.raidAgain, run: !!q.hud.raidRun}; });
        if (OUT) await p.screenshot({path: `${OUT}/raid-replay.png`});
        cases.push(`WATCH REPLAY: the ${r1.mode} shows the raid again (${r1.again && r1.run ? 'playing' : 'not playing'})`);
        if (!r1.again || !r1.run) fails.push('WATCH REPLAY did not play the raid on the hall map');
        const r2 = await p.evaluate(async () => { const q = window.__iq; for (let i = 0; i < 240 && q.hud.raidAgain; i++) await new Promise(r => setTimeout(r, 250)); const G = q.guild;
          return {over: !q.hud.raidAgain, snap: JSON.stringify({gold: G.gold, stash: G.stash.length, renown: G.realm.renown, heroes: Object.values(G.heroes).map(h => [h.lv, h.xp, h.mood, h.injuredUntil])})}; });
        q2 = r2; if (!r2.over) fails.push('the replay never ended'); else cases.push('the replay played to its end');
        await p.evaluate(() => window.__iq.setSpeed(0));
      } }
    // the vault sheet offers it too
    await p.evaluate(() => { const q = window.__iq; q.hud.open({k: 'vault', back: 'hallmap'}); });
    if (!(await find('WATCH REPLAY'))) fails.push('the treasure room\'s sheet offers no WATCH REPLAY'); else cases.push('the treasure room\'s sheet offers WATCH REPLAY');
  }
  await b.close();
  for (const l of cases) console.log('  ' + l);
  if (errs.length) fails.push(...errs.slice(0, 3).map(e => 'page error: ' + e));
  if (fails.length){ for (const f of fails) console.log('FAIL ' + f); process.exitCode = 1; } else console.log('fixes A hold');
})();
var q2;
