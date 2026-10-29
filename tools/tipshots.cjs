// Tooltip screenshots (the user, 30 Oct: every item, resource, building, service, stat and term explains what it is and
// what it is for in a brief popup). Opens a screen, finds a tap target that has a tip, opens it, and takes a picture on
// a 402x874 phone (the iPhone 17 Pro shape). Needs the local server and Playwright.
// Usage: PORT=8765 node tools/tipshots.cjs <outdir> [name,name]   (writes <outdir>/<name>.png; the hb_ shots are the Guild's Handbook)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/tipshots', ONLY = process.argv[3] ? new Set(process.argv[3].split(',')) : null, PORT = process.env.PORT || 8765;
/* [name, set the screen up, which tip target to open (h => test)] */
const SHOTS = [
  ['item', `const G = q.guild; if (!G.stash.length){ const it = Object.values(G.heroes)[0].gear.weapon; G.stash.push(Object.assign({}, it, {uid: 'tipshot', rar: 'epi', name: 'Longsword of the Pale Watch'})); } q.hud.open({k: 'stash', page: 0}); q.hud.sel = null;`, `h => h.tip && h.tip.item`],
  ['gem', `const G = q.guild; G.rooms.forge = 3; G.gems = [{id: 'a', k: 'ruby', t: 1}, {id: 'b', k: 'onyx', t: 2, fam: 'undead'}]; q.hud.open({k: 'forge', back: 'hallmap', tab: 'gems'});`, `h => h.tip && h.tip.gem`],
  ['relic', `const R = await import('/src/sim/relics.js'); R.gainRelic(q.guild, 'lantern', 'The Company brought it out of Sexton\\'s Cellar'); q.hud.open({k: 'relics', back: 'realm'});`, `h => h.tip === 'relic:lantern'`],
  ['skill', `q.hud.open({k: 'ghero', name: Object.keys(q.guild.heroes)[0], back: 'realm'});`, `h => typeof h.tip === 'string' && h.tip.startsWith('skill:')`],
  ['service', `q.hud.open({k: 'svcs', place: 'town', via: 'courier', back: 'hallmap'});`, `h => h.tip === 'svc:tavern'`],
  ['standing', `q.hud.open({k: 'town'}); for (let i = 0; i < 40 && (q.hud.arriving || !q.hud.hits.some(h => String(h.tip).startsWith('standing:'))); i++) await new Promise(r => setTimeout(r, 250));`, `h => typeof h.tip === 'string' && /^p?standing:/.test(h.tip)`],
  ['renown', `q.hud.open({k: 'guild', tab: 'hall'});`, `h => h.tip === 'renown'`],
  ['charter', `q.hud.open({k: 'guild', tab: 'charter'});`, `h => h.tip === 'purse:' + q.guild.charter.purse`],
  ['gold', `q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 600));`, `h => h.tip === 'gold'`],
  ['vault', `q.hud.open({k: 'vault', back: 'hallmap'});`, `h => h.tip === 'homeAdvantage'`],
  ['ledger', `q.hud.open({k: 'ledger', back: 'hallmap', tab: 'season'});`, `h => typeof h.tip === 'string' && /^(in|out):/.test(h.tip)`],
  ['site', `q.hud.open({k: 'site', id: 'sexton', back: 'realm'});`, `h => h.tip === 'deathmark' || h.tip === 'boss'`],
  // iq-m5-044: tips with their HOW and handbook line, and the Guild's Handbook itself (a pick of null: no tip, the sheet alone)
  ['curio', `q.hud.open({k: 'curios', back: 'hallmap'});`, `h => h.tip && typeof h.tip === 'object' && h.tip.how && /curio|Not found/i.test(h.tip.title + h.tip.forWhat)`],
  ['curioset', `q.hud.open({k: 'curios', back: 'hallmap'});`, `h => typeof h.tip === 'string' && h.tip.startsWith('curioset:')`],
  ['bestiary', `q.hud.open({k: 'board', tab: 'beasts', back: 'hallmap'});`, `h => h.tip === 'bestiary'`],
  ['endmark', `q.hud.open({k: 'guild', tab: 'journal', back: 'hallmap'});`, `h => typeof h.tip === 'string' && h.tip.startsWith('end:')`],
  ['hb_button', `q.hud.open({k: 'guild', tab: 'hall', back: 'hallmap'});`, `h => h.tip === 'handbook'`],
  ['hb_contents', `q.hud.open({k: 'guild', tab: 'hall', back: 'hallmap'}); q.hud.open({k: 'handbook', prev: q.hud.modal});`, null],
  ['hb_contents2', `q.hud.open({k: 'handbook', back: 'hallmap'}); q.hud.modal.pg = {hb_contents: 1};`, null],
  ['hb_play', `q.hud.open({k: 'handbook', page: 'play', back: 'hallmap'});`, null],
  ['hb_curios', `q.hud.open({k: 'handbook', page: 'curios', back: 'hallmap'});`, null],
  ['hb_endgame', `q.hud.open({k: 'handbook', page: 'endgame', back: 'hallmap'});`, null],
  ['hb_fromtip', `q.hud.open({k: 'curios', back: 'hallmap'}); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); q.hud.openHandbook('curios');`, null]
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1200);
  await p.addStyleTag({content: '#safe{height:62px !important} #safeb{height:34px !important}'});
  await p.evaluate(() => { window.dispatchEvent(new Event('resize')); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} }); await p.waitForTimeout(1300);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300);
    while (q.run && !q.run.result) q.step(200); let j = 0; while ((!q.run || q.run.result) && j++ < 600) q.advance(300); q.step(600); q.hud.modal = null; q.hud.showResult = null; });
  for (const [name, js, pick] of SHOTS){ if (ONLY && !ONLY.has(name)) continue;
    const r = await p.evaluate(async ([js, pick]) => { const q = window.__iq; q.hud.note = null; q.hud.tipClose();
      await (new Function('q', 'return (async () => {' + js + '})()'))(q);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      if (!pick){ await new Promise(r => setTimeout(r, 450)); return {sheet: q.hud.modal && q.hud.modal.k, page: q.hud.modal && q.hud.modal.page}; }
      const want = (new Function('q', 'return ' + pick))(q), h = q.hud.hits.find(z => { try { return want(z); } catch (e) { return false; } });
      if (!h) return {missing: true, tips: q.hud.hits.filter(z => z.tip).map(z => typeof z.tip === 'string' ? z.tip : z.tip.item ? 'item' : z.tip.gem ? 'gem' : 'other')};
      q.hud.tip(h.tip, h); await new Promise(r => setTimeout(r, 250)); return {title: q.hud.tipOpen && q.hud.tipOpen.t.title, how: !!(q.hud.tipOpen && q.hud.tipOpen.t.how), page: q.hud.tipOpen && q.hud.tipOpen.t.page}; }, [js, pick]);
    console.log(name.padEnd(9), JSON.stringify(r).slice(0, 400));
    await p.screenshot({path: `${OUT}/${name}.png`}); }
  if (errs.length) console.log('page errors', errs.slice(0, 5));
  await b.close();
})();
