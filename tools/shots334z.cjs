// RECENT (iq-m5-334z): GUILD › RECENT with entries still open (a pact and a tip declined), answered (a forward camp set
// up), passed (a pact that lapsed, a request the Charter answered when its time ran out) and notes; an open entry read in
// full with TAKE IT UP NOW; a passed one; the pact's card back over the map once taken up again; the Guild screen with
// its RECENT row and the realm feed's. A guild at rank C. node tools/shots334z.cjs <dir> <port> [prefix] [phones]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = process.argv[2] || 'shots', PORT = process.argv[3] || '19339', PRE = process.argv[4] || '';
const ALL = [['16pro', 402, 874], ['17promax', 440, 956]], PHONES = process.argv[5] ? ALL.filter(p => process.argv[5].split(',').includes(p[0])) : ALL;
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), errs = [];
  for (const [ph, W, H] of PHONES){ const c = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    const setup = await p.evaluate(async () => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
      const q = window.__iq; q.setSpeed(0);
      for (let k = 0; k < 12; k++){ q.advance(300); if (q.run && !q.run.result) q.step(4000); }
      q.hud.modal = null; q.hud.catchUp = null; q.hud.showResult = null;
      const G = q.guild, R = G.realm, RE = await import('/src/sim/realm.js'); R.rank = 'C'; R.renown = Math.max(R.renown, 16000); G.gold = 9000; RE.chart(G);
      for (let k = 0; k < 4; k++) q.advance(300);
      const F = await import('/tools/recentfill334z.mjs'); return F.fillRecent(q); });
    console.log(ph, JSON.stringify(setup));
    const shot = async (name, js) => { await p.evaluate(js); await p.waitForTimeout(1200); await p.screenshot({path: path.join(DIR, `${PRE}${name}-${ph}.png`)}); };
    const reset = `const q = window.__iq; q.hud.modal = null; q.hud.showResult = null; q.hud.sel = null; q.hud.cardOpen = null; q.hud.tipOpen = null; q.hud.note = null;`;
    const pg = (key, n) => `(() => { const m = window.__iq.hud.modal; m.pg = m.pg || {}; m.pg['${key}'] = ${n}; })()`;
    const entry = which => `(async () => { ${reset} const RS = await import('/src/sim/recentstate.js'), G = q.guild, L = RS.recentGroups(G); const e = (L['${which}'][0] || {}).e; q.hud.open({k: 'recent', pop: e ? e.n : null, back: 'realm'}); })()`;
    await shot('guild', `(() => { ${reset} q.hud.open({k: 'guild', back: 'realm'}); })()`);
    await shot('recent', `(() => { ${reset} q.hud.open({k: 'recent', prev: {k: 'guild', back: 'realm'}}); })()`);
    await shot('recent-p2', pg('recent', 1));
    await shot('recent-open', entry('open'));
    await shot('recent-passed', entry('passed'));
    await shot('recent-note', entry('notes'));
    await shot('feed', `(() => { ${reset} q.hud.open({k: 'feed', back: 'realm'}); })()`);
    await shot('takeup', `(async () => { ${reset} const RS = await import('/src/sim/recentstate.js'), G = q.guild; const e = RS.recentGroups(G).open.find(x => x.e.k === 'pact').e; const r = RS.takeUp(G, e.n); q.hud.note = {text: r.say, t: 0}; q.hud.open({k: 'realm'}); })()`);
    await shot('recent-after', `(() => { ${reset} q.hud.open({k: 'recent', prev: {k: 'guild', back: 'realm'}}); })()`);
    await c.close(); }
  await b.close(); if (errs.length) console.log('page errors:', errs.slice(0, 5).join('\n')); console.log('shots in', DIR); })();
