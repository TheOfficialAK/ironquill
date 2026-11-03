// iq-m5-115, phone-sized (the user, 3 Nov: gathering places bigger, peek in by panning, the keeper's card): a tavern opened
// (run it against a build before and after for the pair), the town panned across a street so one building after another
// opens and shuts, a keeper's card in person and away, and a shop peeked into after closing (its lights out).
// The clock is only ever moved forward. Usage: node tools/shots115.cjs <outdir> [port] [views] [prefix]
//   views: tavern,pan,keeper,away,closed   (tavern works on a build without peeking: it opens the tavern by hand)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots115', PORT = process.argv[3] || process.env.PORT || '8877', VIEWS = (process.argv[4] || 'tavern,pan,keeper,away,closed').split(','), PRE = process.argv[5] || '';
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 440, height: 956}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const shot = async name => { await p.screenshot({path: `${OUT}/${PRE}${name}.png`}); console.log('shot', PRE + name); };
  const town = async (place, hour, here) => p.evaluate(async ([place, hour, here]) => { const q = window.__iq, g = q.guild, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY;
    const want = Math.floor(g.clock/R.DAY)*R.DAY + hour*75; g.clock = want > g.clock ? want : want + R.DAY;
    const party = (g.company && g.company.members || Object.keys(g.heroes)).slice(0, 4);
    g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: here ? place : 'hall', party, carry: [], arrived: g.clock, readyAt: g.clock + 30*R.DAY});      // (away: the Company at the hall)
    q.setSpeed(1); q.hud.modal = null; q.hud.open({k: 'town', place}); q.zoom(.8, 'town');
    for (let i = 0; i < 240 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250); }, [place, hour, here]);
  if (VIEWS.includes('tavern')){
    await town('town', 20, true);
    console.log(await p.evaluate(async z => { const q = window.__iq, t = q.town, B = t.bySvc.tavern[0], idx = t.closed.indexOf(B); t.cam = [B.x + B.w/2, B.y + B.h/2]; q.zoom(z, 'town'); t.openFor = () => new Set([idx]); await new Promise(r => setTimeout(r, 4000)); return `${B.name} ${B.w}x${B.h}`; }, +(process.env.Z || 1.2)));
    await shot('tavern'); }
  if (VIEWS.includes('pan')){
    await town('saltmere', 15, false);
    const tr = await p.evaluate(async () => { const q = window.__iq, t = q.town; const B = t.bySvc.tavern[0]; t.cam = [B.x - 8, B.y + B.h/2]; q.zoom(1.4, 'town'); await new Promise(r => setTimeout(r, 2500)); return [B.name, B.x, B.y, B.w, B.h]; });
    console.log('pan over', tr);
    for (let k = 0; k < 4; k++){ await p.evaluate(async k => { const q = window.__iq, t = q.town, B = t.bySvc.tavern[0]; t.cam = [B.x - 8 + k*7, B.y + B.h/2]; await new Promise(r => setTimeout(r, 1600)); }, k);
      console.log(await p.evaluate(() => { const t = window.__iq.town; return t.peek >= 0 ? `${t.closed[t.peek].svc} ${t.closed[t.peek].name || ''} open ${t.closed[t.peek].openK.toFixed(2)}` : 'none'; })); await shot('pan' + k); } }
  if (VIEWS.includes('keeper') || VIEWS.includes('away')){
    for (const here of [true, false]){ if (here ? !VIEWS.includes('keeper') : !VIEWS.includes('away')) continue;
      await town('town', 15, here);
      const who = await p.evaluate(async () => { const q = window.__iq, t = q.town, B = t.bySvc.tavern[0], K = t.keepers.get(B); t.cam = [B.x + B.w/2, B.y + B.h/2]; q.zoom(1.6, 'town'); await new Promise(r => setTimeout(r, 2500));
        const info = {pid: K.person ? K.person.id : null, name: K.name, title: K.title || K.role, svc: B.svc, bname: B.name}; q.hud.openKeeper('town', info); await new Promise(r => setTimeout(r, 1500)); return `${K.name} (${K.role}) ${B.name}`; });
      console.log(who); await shot(here ? 'keeper' : 'keeper_away'); } }
  if (VIEWS.includes('closed')){
    await town('town', 22, false);
    await p.evaluate(async () => { const q = window.__iq, t = q.town, B = (t.bySvc.smithy || t.bySvc.bakery || t.bySvc.market)[0]; t.cam = [B.x + B.w/2, B.y + B.h/2]; q.zoom(1.6, 'town'); await new Promise(r => setTimeout(r, 4000)); });
    await shot('closed_night'); }
  await b.close();
})();
