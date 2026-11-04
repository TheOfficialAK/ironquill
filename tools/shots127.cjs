// iq-m5-127, phone-sized (the user, 4 Nov): a tavern or inn peeked into with the building in front of it drawn faint
// (view/citymap.js PEEK_FADE), shot with the fade held off and then on, from the same spot; and a keeper of a place the
// town's own people do not run, whose rumour has just been charted (sim/keepertalk.js hearKeeper).
// Usage: node tools/shots127.cjs <outdir> [port] [views=fade,keeper]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots127', PORT = process.argv[3] || process.env.PORT || '19160', VIEWS = (process.argv[4] || 'fade,keeper').split(',');
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 440, height: 956}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const shot = async name => { await p.screenshot({path: `${OUT}/${name}.png`}); console.log('shot', name); };
  const town = async (place, hour, here) => p.evaluate(async ([place, hour, here]) => { const q = window.__iq, g = q.guild, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY;
    const want = Math.floor(g.clock/R.DAY)*R.DAY + hour*75; g.clock = want > g.clock ? want : want + R.DAY;
    const party = (g.company && g.company.members || Object.keys(g.heroes)).slice(0, 4);
    g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: here ? place : 'hall', party, carry: [], arrived: g.clock, readyAt: g.clock + 30*R.DAY});
    if (here){ const L = await import('/src/sim/life.js'); const Lf = L.fixLife(g); Lf.place = place; Lf.since = Math.floor(g.clock/75); }
    q.setSpeed(1); q.hud.modal = null; q.hud.open({k: 'town', place}); q.zoom(.8, 'town');
    for (let i = 0; i < 240 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250); }, [place, hour, here]);
  if (VIEWS.includes('fade')){
    for (const [place, n] of [['saltmere', 2], ['highmoor', 2]]){
      await town(place, 15, false);
      const list = await p.evaluate(async () => { const q = window.__iq, t = q.town, CM = await import('/src/view/citymap.js'), out = [];
        t.closed.forEach((b, i) => { if (!CM.peekable(b) || !['inn', 'tavern', 'temple', 'guild'].includes(b.svc)) return; const S = CM.peekBlockers(t.closed, i), on = [...S].filter(([, s]) => s >= CM.PEEK_FADE.on); if (on.length) out.push([i, b.svc, b.name || '', on.map(([j, s]) => `${t.closed[j].svc} ${Math.round(s*100)}%`).join(', ')]); });
        return out; });
      console.log(place, JSON.stringify(list));
      for (const [i, svc, name, who] of list.slice(0, n)){
        await p.evaluate(async i => { const q = window.__iq, t = q.town, B = t.closed[i]; t.cam = [B.x + B.w/2 + 1.5, B.y + B.h/2 + 1.5]; q.zoom(1.3, 'town'); await new Promise(r => setTimeout(r, 7000)); }, i);      // (the camera settled first, so the pair is from the same spot)
        for (const on of [true, false]){      // (faded first, then the fade let go at the same spot once the camera has settled)
          const got = await p.evaluate(async ([i, on]) => { const q = window.__iq, t = q.town, CM = await import('/src/view/citymap.js'), B = t.closed[i], wait = ms => new Promise(r => setTimeout(r, ms));
            CM.PEEK_FADE.on = on ? .15 : 9; CM.PEEK_FADE.off = on ? .08 : 9; t._pf = null; t.cam = [B.x + B.w/2 + 1.5, B.y + B.h/2 + 1.5]; q.zoom(1.3, 'town'); await wait(3200);
            const f = t.closed.map((b, j) => [j, b.fadeK || 0]).filter(([, k]) => k > .01).map(([j, k]) => `${t.closed[j].svc} ${k.toFixed(2)}`); return `peek ${t.peek === i ? 'yes' : t.peek} open ${B.openK.toFixed(2)}; faded: ${f.join(', ') || 'none'}`; }, [i, on]);
          console.log(place, svc, name, '<-', who, ':', got); await shot(`${place}_${svc}${i}_${on ? 'faded' : 'before'}`); } }
      await p.evaluate(async () => { const CM = await import('/src/view/citymap.js'); CM.PEEK_FADE.on = .15; CM.PEEK_FADE.off = .08; }); } }
  if (VIEWS.includes('keeper')){
    for (const place of ['fenwick', 'saltmere', 'millbrook', 'town', 'highmoor']){
      await town(place, 15, true);
      const who = await p.evaluate(async () => { const q = window.__iq, t = q.town; let pick = null;
        for (const [B, K] of t.keepers) if (!K.person){ pick = [B, K]; break; }
        if (!pick) return null; const [B, K] = pick, KT = await import('/src/sim/keepertalk.js'), g = q.guild, L = g.life, info = {name: K.name, role: K.title || K.role, svc: B.svc, place: t.place};
        let got = null; for (let k = 0; k < 24 && !got; k++){ L.since += 1; const S0 = JSON.stringify([g.realm.sites, L.legends || {}]), rec = KT.hearKeeper(g, info); if (rec && rec.charted) got = rec; }      // (a stay whose rumour charts something, for the shot)
        if (!got) return null; t.cam = [B.x + B.w/2, B.y + B.h/2]; q.zoom(1.6, 'town'); await new Promise(r => setTimeout(r, 2500));
        q.hud.openKeeper(t.place, {pid: null, name: K.name, title: K.title || K.role, svc: B.svc, bname: B.name}); await new Promise(r => setTimeout(r, 1500));
        return `${K.name} (${K.title || K.role}) ${B.name}: ${JSON.stringify(got)}`; });
      console.log(place, who); if (who){ await shot(`keeper_${place}`); break; } } }
  await b.close();
})();
