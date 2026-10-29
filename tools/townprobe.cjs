// Debug probe for town happenings: stages one and prints the stage's state over a few seconds.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8765, ID = process.argv[2] || 'brawl', O = JSON.parse(process.argv[3] || '{}');
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const r = await p.evaluate(async ([id, o]) => { const q = window.__iq, G = q.guild, DAY = 1800;
    G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place: 'town', party: Object.keys(G.heroes).slice(0, 4), carry: [], arrived: G.clock, readyAt: G.clock + 20*DAY}); for (const h of Object.values(G.heroes)){ h.duty = 'rest'; h.injuredUntil = 0; }
    const day = Math.floor(G.clock / DAY) + 1; G.clock = day*DAY + (o.hour || 11)*DAY/24; G.realm.lastHour = Math.floor(G.clock/(DAY/24)); G.realm.lastDay = Math.floor(G.clock/DAY);
    q.hud.open({k: 'town'}); await new Promise(r => setTimeout(r, 2500)); const t = q.town;
    const key = await q.testHappen(id, o); const out = [key, 'heroes ' + [...t.walkers.values()].filter(w => w.hero).map(w => w.name).join(',')];
    for (let i = 0; i < (o.n || 6); i++){ await new Promise(r => setTimeout(r, o.ms || 1000)); const A = [...t.stage.acts.values()][0];
      out.push(A ? `t=${A.t.toFixed(1)} k=${A.k.toFixed(3)} ready=${A.ready} si=${A.si}/${A.steps && A.steps.length} spot=${A.spot.map(v => v.toFixed(1))} all=${A.all.size} say=${JSON.stringify(t.bubbles.filter(b => [...A.all].some(w => w.id === b.id)).map(b => b.text))} hero=${A.hero && A.hero.name}@${A.hero && A.hero.x.toFixed(1)},${A.hero && A.hero.y.toFixed(1)} cam=${t.cam.map(v => v.toFixed(1))} live=${JSON.stringify(q.hud.townHappen && q.hud.townHappen.map(x => x.title))} lan=${A.lan && A.lan.length} crowd=${A.crowd && A.crowd.length} water=${A.water}` : 'no act; tests ' + t.stage.tests.length + ' clock ' + (G.clock/(DAY/24)).toFixed(3)); }
    const A = [...t.stage.acts.values()][0]; if (A && A.line) out.push('house ' + [A.house.x, A.house.y, A.house.w, A.house.h, A.house.svc] + ' door ' + A.house.out[0] + ' src ' + A.src + ' line ' + A.line.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ') + ' crew ' + A.crew.map(w => (w.name || w.id) + '@' + w.x.toFixed(1) + ',' + w.y.toFixed(1)).join(' '));
    return out; }, [ID, O]);
  console.log(r.join('\n')); if (errs.length) console.log('errors:', [...new Set(errs)].slice(0, 8).join('\n'));
  await b.close();
})();
