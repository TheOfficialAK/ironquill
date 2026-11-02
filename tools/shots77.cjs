// iq-m5-076b, phone-sized: Fenwick's works sheet (the gatehouse and craft hall offered again), Greywater's tavern open in
// a storm (no rain inside), and a hero who chose the tavern going up its stair, with the follow card once upstairs.
// The clock is only ever moved forward. Usage: node tools/shots77.cjs <outdir> [port] [views]  views: works,storm,stair
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots77', PORT = process.argv[3] || process.env.PORT || '8877', VIEWS = (process.argv[4] || 'works,storm,stair').split(',');
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 440, height: 956}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const shot = async name => { await p.screenshot({path: `${OUT}/${name}.png`}); console.log('shot', name); };
  if (VIEWS.includes('works')){
    await p.evaluate(async () => { const q = window.__iq, g = q.guild; g.realm.rank = 'C'; g.gold = 200000; q.hud.modal = null; q.hud.open({k: 'works', place: 'fenwick'}); await new Promise(r => setTimeout(r, 1200)); });
    await shot('fenwick_works'); }
  // a storm day: the clock forward a day at a time until the realm's weather is a storm, then 14:00
  if (VIEWS.includes('storm') || VIEWS.includes('stair')) await p.evaluate(async () => { const q = window.__iq, g = q.guild, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    for (let k = 0; k < 400 && R.weatherAt(g).k !== 'storm'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY;
    g.clock = Math.floor(g.clock/R.DAY)*R.DAY + 14*75;
    // the Company staying in Greywater, so its heroes walk the town and choose their lodging
    const party = (g.company && g.company.members || Object.keys(g.heroes)).slice(0, 4); g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: 'town', party, carry: [], arrived: g.clock, readyAt: g.clock + 30*R.DAY});
    q.setSpeed(1); q.hud.modal = null; q.hud.open({k: 'town', place: 'town'}); q.zoom(.8, 'town');
    for (let i = 0; i < 240 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250); });
  if (VIEWS.includes('storm')){
    console.log(await p.evaluate(async () => { const q = window.__iq, t = q.town, B = t.bySvc.tavern[0], idx = t.closed.indexOf(B); t.cam = [B.x + B.w/2, B.y + B.h/2]; q.zoom(2.2, 'town'); await new Promise(r => setTimeout(r, 3000)); t.openFor = () => new Set([idx]); return B.name; }));
    await p.waitForTimeout(5000); await shot('tavern_storm'); }
  if (VIEWS.includes('stair')){
    const who = await p.evaluate(async () => { const q = window.__iq, t = q.town, wait = ms => new Promise(r => setTimeout(r, ms));
      const hs = [...t.walkers.values()].filter(w => w.hero && w.company); if (!hs.length) return 'no heroes';
      const picks = hs.map(w => [w, t.lodgeFor(w)]), tav = picks.filter(([w, L]) => L && L.svc === 'tavern').map(([w]) => w); const go = tav.length ? tav : hs, L = t.lodgeFor(go[0]), idx = t.closed.indexOf(L); t.openFor = () => new Set([idx]);
      const sync0 = t.sync.bind(t); t.sync = (g, a) => { sync0(g, a); t.life = Object.assign({}, t.life || {}); for (const w of hs) t.life[w.name] = {act: 'sleep', title: 'sleeping at the inn', service: 'inn'}; };
      const f = L.pub.stair.foot; go.forEach((w, i) => { w.path = null; w.seated = null; w.seatGo = null; w.task = null; w.next = null; w.x = w.px = f[0] + 2 + i*.8; w.y = w.py = f[1] + 2.5; w.wait = i*1.6; });
      q.hud.follow = {mode: 'town', name: go[0].name, at: performance.now()/1000}; t.cam = [L.x + L.w/2, L.y + L.h/2]; q.zoom(3, 'town'); await wait(200);
      return picks.map(([w, B]) => `${w.name}: ${B ? B.name + ' (' + B.svc + ')' : 'none'}`).join('; '); });
    console.log(who); await p.waitForTimeout(1800); await shot('stair_going_up'); await p.waitForTimeout(9000); await shot('stair_asleep_upstairs'); }
  await b.close();
})();
