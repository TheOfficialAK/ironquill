// Shots of each tab for the UI redesign's second build, the new tab bar (iq-m5-172, the user's A1: COMPANY · HEROES ·
// MAP · HALL · GUILD): COMPANY in a dungeon, on the road and in a town; HEROES with its STASH, TAVERN and RELICS tabs;
// MAP; HALL with its card; GUILD. Run it on this checkout and on an older one to pair before and after: an older build
// has no tabTo, so the same screens are opened the old way (ADVENTURE, the realm map, FIND THE COMPANY, STASH, the hall).
// Usage: python3 -m http.server <port> (in the checkout), then node tools/shots172.cjs <dir> [port] [prefix]
// PHONE= picks the phone (default iPhone 17 Pro). Prints each screen's sheet, its bar and the tab lit.
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots172', PORT = process.argv[3] || process.env.PORT || 8765, PRE = process.argv[4] || '';
const PHONES = {'iPhone 17 Pro': [402, 874, 3, 62, 34], 'iPhone SE': [375, 667, 2, 20, 0]};
// t(n, old): the tab's own tap where the build has it, else the old way to the same screen
const T = `const t = (n, old) => q.hud.tabTo ? q.hud.tabTo(n) : old();`;
const STATES = [
  ['company_dungeon', `${T} t('company', () => { q.hud.modal = null; q.hud.showResult = null; }); await w(900);`],
  ['heroes', `${T} t('heroes', () => q.hud.open({k: 'roster'}));`],
  ['heroes_stash', `q.hud.open({k: 'stash', page: 0}); q.hud.sel = null;`],
  ['heroes_tavern', `q.hud.open({k: 'recruits'});`],
  ['heroes_relics', `q.hud.open({k: 'relics'});`],
  ['map', `${T} t('map', () => q.hud.open({k: 'realm'})); await w(1200);`],
  ['hall', `${T} t('hall', () => q.hud.open({k: 'hallmap'})); await w(1800);`],
  ['hall_build', `q.hud.open(q.hud.tabTo ? {k: 'build', back: 'hallmap'} : {k: 'guild', tab: 'hall', back: 'hallmap'});`],
  ['guild', `${T} t('guild', () => q.hud.open({k: 'guild', tab: 'hall', back: 'hallmap'}));`],
  ['company_road', `const G = q.guild, RE = await import('/src/sim/realm.js'), CO = await import('/src/sim/company.js'), s = RE.SITES.find(z => !RE.blocked(G, z) && z.id !== 'sexton') || RE.SITES[0], path = CO.pathBetween('hall', s.id, G);
    window.__was = window.__was || JSON.stringify(G.realm.trip); G.realm.trip = {phase: 'out', kind: 'contract', site: s.id, party: G.company.members.slice(), carry: [], stand: {}, start: G.clock - 75, end: G.clock + 75*Math.max(3, CO.legHours(G, path)), events: [], mods: {}, path, legs: path.legs || null, seed: 1};
    ${T} t('company', () => { q.hud.open({k: 'realm'}); q.hud.onFindCompany && q.hud.onFindCompany(); }); await w(2500);`],
  ['company_town', `const G = q.guild; G.realm.trip = {phase: 'home', place: 'town', party: G.company.members.slice(), carry: [], stand: {}, start: G.clock - 3000, arrived: G.clock, readyAt: G.clock + 20*75, events: [], mods: {}, why: 'rests at the Drowned Lantern'};
    ${T} t('company', () => q.hud.open({k: 'town'})); let n = 0; while (!q.townReady('town') && n++ < 900) await w(100); await w(1500);`],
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
    try { const R = await import('/src/sim/relics.js'); R.fixRelics(G); if (!G.relics.owned.length && R.gainRelic) R.gainRelic(G, Object.keys(R.RELICS)[0], 'a test'); } catch (e) {} });
  for (const [name, js] of STATES){
    const r = await p.evaluate(async js => { const q = window.__iq, w = ms => new Promise(r => setTimeout(r, ms)); q.hud.note = null;
      await (new Function('q', 'w', 'return (async () => {' + js + '})()'))(q, w); await w(900);
      const F = q.hud.footInfo; return {k: q.hud.modal && q.hud.modal.k, mode: q.hud.mode, bar: F && F.of === q.hud.modal ? F.label : null, tab: q.hud.navLit || null}; }, js);
    await p.screenshot({path: `${OUT}/${PRE}${name}.png`});
    console.log(name.padEnd(16), (r.k || '-').padEnd(9), r.mode.padEnd(6), ' bar:', r.bar || '-', ' tab:', r.tab || '-');
  }
  await p.evaluate(() => { const q = window.__iq; if (window.__was) q.guild.realm.trip = JSON.parse(window.__was); });
  console.log(errs.length ? 'errors ' + errs.join('\n') : 'no page errors');
  await b.close();
})();
