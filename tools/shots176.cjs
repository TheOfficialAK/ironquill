// Shots for the UI redesign's third build, one place for each thing (iq-m5-176, the user's C1 and D1): the Guild screen as
// tiles, the one quest book and its four tabs, a town's QUESTS HERE, the Guild Board's four parts as sheets of their own,
// the Charter, the banner with the name, the household, couriers and the Treasury's front. Run it on this checkout and on
// an older one to pair before and after: an older build (no GUILD_TILES) opens the same things the old way (the Guild
// screen's tabs, the Guild Board's tabs, the journal's pages).
// Usage: python3 -m http.server <port> (in the checkout), then node tools/shots176.cjs <dir> [port] [prefix]
// PHONE= picks the phone (default iPhone 17 Pro). Prints each screen's sheet, its bar and the tab lit.
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots176', PORT = process.argv[3] || process.env.PORT || 8765, PRE = process.argv[4] || '';
const PHONES = {'iPhone 17 Pro': [402, 874, 3, 62, 34], 'iPhone SE': [375, 667, 2, 20, 0]};
// o(now, old): this build's sheet where it has the tiles, else the old way to the same thing
const O = `const S = await import('/src/view/sheets.js'), NEW = !!S.GUILD_TILES, o = (now, old) => q.hud.open(NEW ? now : old);`;
const STATES = [
  ['guild', `${O} q.hud.tabTo('guild');`],
  ['charter', `${O} o({k: 'charter', prev: {k: 'guild'}}, {k: 'guild', tab: 'charter'});`],
  ['banner', `${O} o({k: 'banner', prev: {k: 'guild'}}, {k: 'banner', prev: {k: 'guild', tab: 'charter'}});`],
  ['household', `${O} o({k: 'household', prev: {k: 'guild'}}, {k: 'guild', tab: 'household'});`],
  ['couriers', `${O} o({k: 'couriers', prev: {k: 'guild'}}, {k: 'guild', tab: 'couriers'});`],
  ['treasury', `${O} o({k: 'treasury', prev: {k: 'guild'}}, {k: 'treasury', prev: {k: 'guild'}});`],
  ['book_quests', `${O} q.hud.journalPage = 'quests'; o({k: 'quests', back: 'realm'}, {k: 'quests', back: 'realm'});`],
  ['book_story', `${O} q.hud.journalPage = 'story'; o({k: 'quests', page: 'story', prev: {k: 'guild'}}, {k: 'guild', tab: 'journal'});`],
  ['book_legends', `${O} q.hud.journalPage = 'legends'; o({k: 'quests', page: 'legends', prev: {k: 'guild'}}, {k: 'guild', tab: 'journal'});`],
  ['book_endgame', `${O} q.hud.journalPage = 'story'; o({k: 'quests', page: 'endgame', prev: {k: 'guild'}}, {k: 'guild', tab: 'journal'}); if (!NEW) q.hud.modal.pg = {journal: 9};`],
  ['notices', `${O} o({k: 'notices', prev: {k: 'guild'}}, {k: 'board', prev: {k: 'guild'}});`],
  ['wall', `${O} o({k: 'wall', prev: {k: 'guild'}}, {k: 'board', tab: 'wall', prev: {k: 'guild'}});`],
  ['bestiary', `${O} o({k: 'bestiary', prev: {k: 'guild'}}, {k: 'board', tab: 'beasts', prev: {k: 'guild'}});`],
  ['houses', `${O} o({k: 'houses', prev: {k: 'guild'}}, {k: 'board', tab: 'houses', prev: {k: 'guild'}});`],
  ['others', `${O} o({k: 'ranks', prev: {k: 'guild'}}, {k: 'ranks', prev: {k: 'guild'}});`],
  ['town_quests', `const G = q.guild; G.realm.trip = {phase: 'home', place: 'town', party: G.company.members.slice(), carry: [], stand: {}, start: G.clock - 3000, arrived: G.clock, readyAt: G.clock + 20*75, events: [], mods: {}, why: 'rests at the Drowned Lantern'};
    q.hud.open({k: 'town'}); let n = 0; while (!q.townReady('town') && n++ < 900) await w(100); await w(1200); ${O} o({k: 'quests', place: 'town', back: 'town'}, {k: 'life', place: 'town', tab: 'quests', back: 'town'});`],
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const phone = process.env.PHONE || 'iPhone 17 Pro', [w, h, dpr, top, bot] = PHONES[phone];
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']}), c = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: dpr, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.addStyleTag({content: `#safe{height:${top}px !important} #safeb{height:${bot}px !important}`});
  await p.evaluate(() => { window.dispatchEvent(new Event('resize')); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} });
  // a contract under way to watch, with a few relics and pieces in the stash so the tabs have something to show
  await p.evaluate(async () => { const q = window.__iq, G = q.guild; q.setSpeed(0); G.realm.welcomed = true; let k = 0; while (!q.run && k++ < 300) q.advance(300);
    while (q.run && !q.run.result) q.step(200); let j = 0; while ((!q.run || q.run.result) && j++ < 600) q.advance(300); q.step(600); q.hud.modal = null; q.hud.showResult = null;
    for (let h = 0; h < 24*12; h++) q.advance(75); q.hud.modal = null; q.hud.showResult = null;      // (some days on: the wall, the feed and the story have something to show)
    try { const A = await import('/src/sim/arcs.js'); A.fixArcs(G); A.arcDay(G); } catch (e) {} });
  for (const [name, js] of STATES){
    const r = await p.evaluate(async js => { const q = window.__iq, w = ms => new Promise(r => setTimeout(r, ms)); q.hud.note = null;
      await (new Function('q', 'w', 'return (async () => {' + js + '})()'))(q, w); await w(900);
      const F = q.hud.footInfo; return {k: q.hud.modal && q.hud.modal.k, mode: q.hud.mode, bar: F && F.of === q.hud.modal ? F.label : null, tab: q.hud.navLit || null}; }, js);
    await p.screenshot({path: `${OUT}/${PRE}${name}.png`});
    console.log(name.padEnd(14), (r.k || '-').padEnd(9), r.mode.padEnd(6), ' bar:', r.bar || '-', ' tab:', r.tab || '-');
  }
  console.log(errs.length ? 'errors ' + errs.join('\n') : 'no page errors');
  await b.close();
})();
