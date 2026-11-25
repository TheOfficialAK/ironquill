// The hero page and its portrait (iq-m5-334h): a founder's page, a hero with many traits and honours, a recruit at the
// hall, on the iPhone 16 Pro and the 17 Pro Max, and a talk card and a quest card with their portraits.
// node tools/shots334h.cjs <dir> <port> [prefix]   (run against an older checkout on another port for the before)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = process.argv[2] || 'shots', PORT = process.argv[3] || '19734', PRE = process.argv[4] || '';
const PHONES = [['16pro', 402, 874], ['17promax', 440, 956]];
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), errs = [];
  for (const [ph, W, H] of PHONES){ const c = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} const q = window.__iq, g = q.guild; q.setSpeed(0); g.realm.welcomed = true;
      const W = g.heroes.Wren || g.heroes[Object.keys(g.heroes)[1]];
      // a hero with many traits and honours, and a recruit at the hall (copies of a founder's record under new names)
      const base = JSON.parse(JSON.stringify(W));
      g.heroes['Hesta Marl'] = Object.assign(JSON.parse(JSON.stringify(base)), {cls: 'cleric', lv: 34, xp: 1200, traits: ['brave', 'curious', 'cautious'], scars: [], mood: -.4, stress: .55, drilled: 6, duty: 'party',
        earned: {honours: [{k: 'deathmark'}, {k: 'shield'}], fear: {k: 'dark', t: 0}, kept: 'steadfast', found: {}, deeds: {}}, scrip: {stamps: ['a', 'b'], badge: true}});
      g.heroes['Tobin Ashe'] = Object.assign(JSON.parse(JSON.stringify(base)), {cls: 'rogue', lv: 6, xp: 40, traits: ['curious'], scars: [], mood: .6, stress: .1, duty: 'train', earned: null, scrip: null}); });
    const shot = async (name, js) => { await p.evaluate(js); await p.waitForTimeout(900); await p.screenshot({path: path.join(DIR, `${PRE}${name}-${ph}.png`)}); };
    await shot('founder', () => { const q = window.__iq; q.hud.modal = null; q.hud.open({k: 'ghero', name: q.guild.heroes.Wren ? 'Wren' : Object.keys(q.guild.heroes)[1]}); });
    await shot('traits', () => { const q = window.__iq; q.hud.modal = null; q.hud.open({k: 'ghero', name: 'Hesta Marl'}); });
    await shot('recruit', () => { const q = window.__iq; q.hud.modal = null; q.hud.open({k: 'ghero', name: 'Tobin Ashe'}); });
    await c.close(); }
  await b.close(); if (errs.length) console.log('page errors:', errs.slice(0, 5).join('\n')); console.log('shots in', DIR); })();
