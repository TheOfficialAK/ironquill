// Shots for every other counter as a place (iq-m5-208): the temple (with a wounded hero), a shrine, the apothecary, the
// stables, the smithy, the jeweller, the library, Greywater's temple and stables, and a counter by courier.
// Usage: python3 -m http.server <port>, then node tools/shots210.cjs <dir> [port] [prefix] [names]   (PHONE= iPhone SE)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots210', PORT = process.argv[3] || process.env.PORT || 8765, PRE = process.argv[4] || '', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const PHONES = {'iPhone 17 Pro': [402, 874, 3, 62, 34], 'iPhone SE': [375, 667, 2, 20, 0]};
const STAY = place => `const G = q.guild; G.realm.trip = {phase: 'home', place: '${place}', party: G.company.members.slice(), carry: [], stand: {}, start: G.clock - 3000, arrived: G.clock, readyAt: G.clock + 20*75, events: [], mods: {}, why: 'rests'}; G.realm.renown = Math.max(G.realm.renown || 0, 3000); const RL = await import('/src/sim/realm.js'); for (const s of RL.SITES) if (!s.gone && s.grade <= 3) G.realm.sites[s.id] = Object.assign(G.realm.sites[s.id] || {}, {state: 'charted'});`;
const HURT = `const G2 = q.guild, n0 = G2.company.members[1]; G2.heroes[n0].injuredUntil = G2.clock + 600;`;
const STATES = [
  ['temple', `${STAY('highmoor')} ${HURT} q.hud.open({k: 'svc', place: 'highmoor', svc: 'temple', via: 'person'});`],
  ['shrine', `${STAY('millbrook')} ${HURT} q.hud.open({k: 'svc', place: 'millbrook', svc: 'shrine', via: 'person'});`],
  ['apothecary', `${STAY('highmoor')} q.hud.open({k: 'svc', place: 'highmoor', svc: 'apothecary', via: 'person'});`],
  ['stables', `${STAY('highmoor')} q.hud.open({k: 'svc', place: 'highmoor', svc: 'stables', via: 'person'});`],
  ['smithy', `${STAY('highmoor')} q.hud.open({k: 'svc', place: 'highmoor', svc: 'smithy', via: 'person'});`],
  ['jeweller', `${STAY('highmoor')} q.hud.open({k: 'svc', place: 'highmoor', svc: 'jeweller', via: 'person'});`],
  ['library', `${STAY('highmoor')} q.hud.open({k: 'svc', place: 'highmoor', svc: 'library', via: 'person'});`],
  ['gw_temple', `${STAY('town')} ${HURT} q.hud.open({k: 'temple'});`],
  ['gw_stables', `${STAY('town')} q.hud.open({k: 'stables'});`],
  ['courier_apoth', `${STAY('highmoor')} q.hud.open({k: 'svc', place: 'saltmere', svc: 'apothecary', via: 'courier'});`],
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
  await p.evaluate(async () => { const q = window.__iq, G = q.guild; q.setSpeed(0); G.realm.welcomed = true; for (let h = 0; h < 24*6; h++) q.advance(75); q.hud.modal = null; q.hud.showResult = null; });
  for (const [name, js] of STATES){ if (ONLY && !ONLY.includes(name)) continue;
    const r = await p.evaluate(async js => { const q = window.__iq, w = ms => new Promise(r => setTimeout(r, ms)); q.hud.note = null; q.hud.cardOpen = null; q.hud.tipOpen = null;
      await (new Function('q', 'w', 'return (async () => {' + js + '})()'))(q, w); await w(900);
      return {k: q.hud.modal && q.hud.modal.k}; }, js);
    await p.screenshot({path: `${OUT}/${PRE}${name}.png`});
    console.log(name.padEnd(14), r.k || '-');
  }
  console.log(errs.length ? 'errors ' + errs.join('\n') : 'no page errors');
  await b.close();
})();
