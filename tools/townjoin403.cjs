// Pictures of joining a town's happening (iq-m5-403): the Company staying in a town, a tourney in its square, one of the
// Company sent into the lists (sim/townjoin.js joinHappen, view/townstage.js join), the bouts and the end. Also reports
// page errors. Writes JPEGs to OUT, or with B64=1 prints "@@SHOT name part/parts data" lines.
// Usage: node tools/townjoin403.cjs [port] [place] [out]   (EVENTS=tourney,fire,rats)
const { chromium } = require('playwright'), fs = require('fs');
const PORT = process.argv[2] || '8765', PLACE = process.argv[3] || 'saltmere', OUT = process.argv[4] || '/tmp/townjoin403', B64 = process.env.B64 === '1';
const EVENTS = (process.env.EVENTS || 'tourney,fire,rats').split(',');
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e && e.message || e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const shot = async name => { const buf = await p.screenshot({type: 'jpeg', quality: 82});
    if (!B64){ fs.writeFileSync(`${OUT}/${name}.jpg`, buf); console.log('shot', name); return; }
    const s = buf.toString('base64'), N = 60000, n = Math.ceil(s.length/N); for (let i = 0; i < n; i++) console.log(`@@SHOT ${name} ${i + 1}/${n} ${s.slice(i*N, (i + 1)*N)}`); };
  for (const ev of EVENTS){
    const r = await p.evaluate(async ([place, ev]) => { const q = window.__iq, G = q.guild, DAY = 1800; q.hud.modal = null; q.setSpeed(1);
      const names = Object.keys(G.heroes).slice(0, 4); G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place, party: names});
      const day = Math.floor(G.clock/DAY) + 1; G.clock = day*DAY + 14*DAY/24; G.realm.lastHour = Math.floor(G.clock/(DAY/24)); G.realm.lastDay = Math.floor(G.clock/DAY);
      if (!(q.town && q.town.place === place)){ q.hud.open({k: 'town', place}); await new Promise(r => setTimeout(r, 1500)); for (let i = 0; i < 400 && !(q.town && q.town.place === place && q.town.ready && q.hud.arriving == null); i++) await new Promise(r => setTimeout(r, 250)); }
      const t = q.town; q.zoom(1.8, 'town'); t.cam = t.L.square.slice();
      for (const [k, A] of t.stage.acts){ t.stage.end(A); t.stage.acts.delete(k); }
      await q.testHappen(ev, {luck: 1}); await new Promise(r => setTimeout(r, 2500));
      const key = [...t.stage.acts.keys()].pop(), C = t.stage.c; let heroes = []; for (let i = 0; i < 40 && !heroes.length; i++){ heroes = [...C.walkers.values()].filter(w => w.hero && w.id.startsWith('h_')).map(w => w.id.slice(2)); if (!heroes.length) await new Promise(r => setTimeout(r, 250)); }
      const dbg = {trip: G.realm.trip && {phase: G.realm.trip.phase, place: G.realm.trip.place, party: G.realm.trip.party}, walkers: C.walkers.size, heroW: [...C.walkers.keys()].filter(k => k.startsWith('h_')), names: Object.keys(G.heroes).slice(0, 6)};
      const TJ = await import('./src/sim/townjoin.js'); const rec = TJ.joinHappen(G, {ev, at: 'town', place}, 'probe-' + ev + day, heroes.length ? new Set(heroes) : undefined);
      const ok = rec ? t.stage.join(key, rec) : false; t.stage.follow = true;
      return {dbg, key, heroes, rec, ok, line: rec && TJ.line(rec), regard: G.life.places && G.life.places[place] && G.life.places[place].regard}; }, [PLACE, ev]).catch(e => ({err: String(e)}));
    console.log('@@JOIN', ev, JSON.stringify(r));
    for (const s of [2, 8, 16]){ await p.waitForTimeout(s === 2 ? 2000 : 6000); await shot(`${PLACE}-join-${ev}-${s}s`); } }
  console.log('@@ERRORS', JSON.stringify(errs.slice(0, 10)));
  await b.close(); })();
