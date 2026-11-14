// Shots of waiting monsters (iq-m5-281): Brackley Fort at 23:00 in fog, the same contract and the same tick in two builds.
//   far   a foe not yet stirred in the party's light that one hero has in a line of sight but well past that hero's sight,
//         and no hero both near and in its line (the user's case: the old drawing showed it standing there; the new does not)
//   near  a foe waiting within the party's sight (the lair's master and its guard before the party comes for them),
//         posed at its post
// The sim is stepped the same in both (q.step), so the frames pair up; the new build's eased alpha is settled first
// (view/waitfoes.js waitStep, the tool only). Phone shape 402x874 at 2x.
// Usage: node tools/shots281.cjs <dir> <port> [prefix] [seed]
const { chromium } = require('playwright');
const fs = require('fs');
const DIR = process.argv[2], PORT = process.argv[3] || 8765, PRE = process.argv[4] || 'after', SEED = +(process.argv[5] || 1281);
(async () => {
  fs.mkdirSync(DIR, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  const seed = await p.evaluate(async seed => { const q = window.__iq; q.setSpeed(0); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, run: 1})); } catch (e) {} q.guild.realm.welcomed = true;
    const DAY = 1800; q.guild.clock = Math.floor((q.guild.clock || 0)/DAY)*DAY + DAY*23/24; q.hud.modal = null;
    globalThis.process = globalThis.process || {env: {}};      /* (tools/realopts.mjs reads the environment) */
    const RO = await import('/tools/realopts.mjs'), RL = await import('/src/sim/realm.js'), site = RL.SITES.find(s => s.id === 'brackley');
    const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
    const start = sd => q.testRun(Object.assign(RO.realOpts(site, sd, 1), {seed: sd, site: 'brackley', weather: {k: 'fog', strength: 1}, guild: undefined, party}));      // the director's roster from the seed and the founders at the site's level, no guild (tools/realopts.mjs): the same contract in any build
    for (let k = 0; k < 60; k++, seed++){ const RN = await import('/src/sim/run.js'), o = RO.realOpts(site, seed, 1); if ((o.monsters.list || []).some(m => m.fam === 'cultist')) break; }      // a contract with the Cult's own in it (looked for without starting one: a start takes from the guild's stores)
    window.__shot281 = {start, seed}; start(seed); q.hud.modal = null; q.hud.toast = null; return seed; }, SEED);
  console.log('seed', seed);
  for (const k of ['far', 'near']){
    const at = await p.evaluate(async kind => { const q = window.__iq, PA = await import('/src/sim/path.js'), run = () => q.run;
      const reach = (r, f) => { const sight = (r.wx || {sight: 1}).sight, light = Math.min(1, sight + ((r.torchT || 0) > r.t ? .25 : 0)); return Math.max((f.boss ? 7 : 5.2)*sight, 5.5*light + .3); };
      const waitingF = f => f.alive && !f.aware && !f.dormant && f.kind !== 'cage', H = () => run().heroes.filter(h => h.alive && !h.downed);
      const test = kind === 'far' ? () => !run().inFight && run().tick > 300 && run().foes.find(f => waitingF(f) && f.m && f.m.fam === 'cultist' && run().visible[Math.floor(f.y)*run().d.W + Math.floor(f.x)] && H().some(h => PA.los(run().d, h.x, h.y, f.x, f.y) && Math.hypot(h.x - f.x, h.y - f.y) > reach(run(), f) + 1)
          && !H().some(h => Math.hypot(h.x - f.x, h.y - f.y) < reach(run(), f) + .5 && PA.los(run().d, f.x, f.y, h.x, h.y)))
        : () => !run().inFight && run().foes.find(f => waitingF(f) && H().some(h => Math.hypot(h.x - f.x, h.y - f.y) < reach(run(), f) - .5 && PA.los(run().d, f.x, f.y, h.x, h.y)));
      const S = window.__shot281; for (let tries = 0; tries < (kind === 'far' ? 40 : 1); tries++){      // (far: contract after contract, the same in any build, until one shows it)
        let i = 0; while (i++ < 60000 && !run().result && !test()) q.step(1); if (!run().result && test()) break; if (kind !== 'far') return null; S.seed++; S.start(S.seed); q.hud.modal = null; q.hud.toast = null; }
      if (run().result || !test()) return null;
      q.view.fx.length = 0; q.view.nums.length = 0;      /* (the effects of every tick stepped at once cleared: the frame as a player would see it) */
      try { const W = await import('/src/view/waitfoes.js'); for (let j = 0; j < 12; j++) for (const f of q.run.foes) W.waitStep(q.run, f, .25); } catch (e) {}
      return run().tick; }, k);
    if (at == null){ console.log(`no ${k} moment found`); continue; }
    await p.waitForTimeout(2500);
    const info = await p.evaluate(async () => { const q = window.__iq, r = q.run, PA = await import('/src/sim/path.js'); let W = null; try { W = await import('/src/view/waitfoes.js'); } catch (e) {}
      const H = r.heroes.filter(h => h.alive && !h.downed), old = f => r.visible[Math.floor(f.y)*r.d.W + Math.floor(f.x)] && H.some(h => PA.los(r.d, h.x, h.y, f.x, f.y));
      return r.foes.filter(f => f.alive && !f.aware && !f.dormant && (W ? W.waitAlpha(f) > W.WAIT.min : old(f))).map(f => `${f.name} at ${Math.min(...H.map(h => Math.hypot(h.x - f.x, h.y - f.y))).toFixed(1)} tiles${W ? ' alpha ' + W.waitAlpha(f).toFixed(2) + (W.waitPose(r, f, q.view && 0 || 0) ? '' : '') : ''} room ${f.room >= 0 ? r.d.rooms[f.room].type : '-'}`).join('; ') || 'none drawn'; });
    await p.screenshot({path: `${DIR}/${PRE}-${k}.png`}); console.log(`${PRE}-${k}.png  tick ${at}  waiting foes drawn: ${info}`); }
  if (errs.length) console.log('page errors:', errs.slice(0, 3).join(' | '));
  await b.close(); })();
