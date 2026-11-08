// Shots of six sheets for the UI redesign's first build, "one way out" (iq-m5-162): the hero page in a dungeon, the
// stash, the Treasury opened from the Guild screen, a room from the hall map, the quest log from the realm card and a
// town's services. Run it on this checkout and on an older one (the same states) to pair before and after.
// Usage: python3 -m http.server <port> (in the checkout), then node tools/shots162.cjs <dir> [port] [prefix]
// PHONE= picks the phone (default iPhone 17 Pro). Prints each sheet's bar and the tab lit when the build has them.
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots162', PORT = process.argv[3] || process.env.PORT || 8765, PRE = process.argv[4] || '';
const PHONES = {'iPhone 17 Pro': [402, 874, 3, 62, 34], 'iPhone SE': [375, 667, 2, 20, 0]};
const STATES = [
  ['hero', `q.hud.open({k: 'hero', id: q.run.heroes[0].id});`],
  ['stash', `q.hud.open({k: 'stash', page: 0}); q.hud.sel = null;`],
  ['treasury', `q.hud.open({k: 'hallmap'}); await w(400); const G = {k: 'guild', tab: 'hall', back: 'hallmap'}; q.hud.open(G); await w(300); q.hud.open({k: 'treasury', prev: G});`],
  ['room', `q.hud.open({k: 'hallmap'}); await w(600); q.hud.open({k: 'room', id: 'tavern', back: 'hallmap'});`],
  ['quests', `q.hud.open({k: 'realm'}); await w(600); q.hud.open({k: 'quests', back: 'realm'});`],
  ['services', `q.hud.open({k: 'realm'}); await w(300); Object.assign(q.guild.realm.trip, {place: 'hall'}); q.hud.basket = null; q.hud.open({k: 'svcs', place: 'highmoor', via: 'courier', back: 'realm'});`],
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const phone = process.env.PHONE || 'iPhone 17 Pro', [w, h, dpr, top, bot] = PHONES[phone];
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: dpr, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 120000});
  await p.addStyleTag({content: `#safe{height:${top}px !important} #safeb{height:${bot}px !important}`});
  await p.evaluate(() => { window.dispatchEvent(new Event('resize')); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} });
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true; let k = 0; while (!q.run && k++ < 300) q.advance(300);
    while (q.run && !q.run.result) q.step(200); let j = 0; while ((!q.run || q.run.result) && j++ < 600) q.advance(300); q.step(600); q.hud.modal = null; q.hud.showResult = null; });
  for (const [name, js] of STATES){
    const r = await p.evaluate(async js => { const q = window.__iq, w = ms => new Promise(r => setTimeout(r, ms)); q.hud.note = null;
      await (new Function('q', 'w', 'return (async () => {' + js + '})()'))(q, w); await w(900);
      const F = q.hud.footInfo; return {k: q.hud.modal && q.hud.modal.k, bar: F && F.of === q.hud.modal ? F.label : null, tab: q.hud.navLit || null}; }, js);
    await p.screenshot({path: `${OUT}/${PRE}${name}.png`});
    console.log(name.padEnd(9), r.k, ' bar:', r.bar || '-', ' tab:', r.tab || '-');
  }
  if (errs.length) console.log('errors', errs);
  await b.close();
})();
