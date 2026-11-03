// Town life (iq-m5-083), phone-sized shots: (1) a strip of frames where people pass and stand close in Highmoor's market
// and Greywater's tavern at night (flicker: the same strip on main shows people swapping in front and behind, turning,
// and stepping in place); (2) a hero of the Company followed while doing each of several activities (the follow card
// and what is seen). Run against main for the before shots (no view/perform.js: the shot is taken after a fixed wait).
// (3) the shops by their opening hours at noon, nine at night and two (views: hours).
// Usage: node tools/shots83.cjs <outdir> [prefix] [port] [views]   views: strip,acts,hours (default strip,acts)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots83', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8765', VIEWS = (process.argv[5] || 'strip,acts').split(',');
require('fs').mkdirSync(OUT, {recursive: true});
const ACTS = [['drink', 'tavern', 'town', 21.5], ['meal', 'inn', 'town', 12], ['temper', 'smithy', 'town', 11], ['pray', 'temple', 'town', 11], ['yard', 'yard', 'town', 11], ['market', 'market', 'town', 11],
  ['oddjob', 'market', 'town', 11], ['study', 'library', 'highmoor', 11], ['dice', 'tavern', 'town', 21.5]];
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const stay = (place, hour) => p.evaluate(async ([place, hour]) => { const q = window.__iq, G = q.guild, DAY = 1800, wait = ms => new Promise(r => setTimeout(r, ms));
    q.setSpeed(1); q.hud.modal = null; G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place, party: Object.keys(G.heroes).slice(0, 4), carry: [], arrived: G.clock, readyAt: G.clock + 20*DAY});
    for (const h of Object.values(G.heroes)){ h.duty = 'rest'; h.injuredUntil = 0; }
    const day = Math.floor(G.clock/DAY) + 1; G.clock = day*DAY + hour*DAY/24; G.realm.lastHour = Math.floor(G.clock/(DAY/24)); G.realm.lastDay = Math.floor(G.clock/DAY);
    q.hud.open({k: 'town', place}); for (let i = 0; i < 240 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250); }, [place, hour]);
  if (VIEWS.includes('strip')){
    for (const [name, place, hour, svc] of [['market', 'highmoor', 12, null], ['tavern', 'town', 21.5, 'tavern']]){
      await stay(place, hour);
      await p.evaluate(svc => { const q = window.__iq, t = q.town; if (svc){ const B = t.bySvc[svc][0], i = t.closed.indexOf(B); t.cam = [B.x + B.w/2, B.y + B.h/2]; t.openFor = () => new Set([i]); } else t.cam = t.L.square.slice(); q.zoom(3, 'town'); }, svc);
      await p.waitForTimeout(6000);
      for (let i = 0; i < 10; i++){ await p.screenshot({path: `${OUT}/${PRE}_strip_${name}_${i}.png`, clip: {x: 81, y: 297, width: 240, height: 240}}); await p.waitForTimeout(50); }
      console.log('strip', name); } }
  if (VIEWS.includes('hours')){      // the shops by their opening hours: the smithy and the tavern at noon, at nine at night and at two
    for (const hour of [12, 21, 2]){ await stay('town', hour);
      const r = await p.evaluate(async () => { const q = window.__iq, t = q.town, wait = ms => new Promise(r => setTimeout(r, ms)); const S = t.bySvc.smithy[0], T = t.bySvc.tavern[0];
        t.cam = [(S.x + T.x)/2 + 3, (S.y + T.y)/2 + 3]; q.zoom(1.2, 'town'); await wait(9000);
        const at = B => [...t.walkers.values()].filter(w => w.work === B && Math.abs(w.x - (B.x + B.w/2)) < B.w/2 + 2 && Math.abs(w.y - (B.y + B.h/2)) < B.h/2 + 2).length;
        return `smithy ${S.shut ? 'shut' : 'open'} (${at(S)} at work), tavern ${T.shut ? 'shut' : 'open'}`; });
      await p.screenshot({path: `${OUT}/${PRE}_hours_${hour}.png`}); console.log('hours', hour, r); } }
  if (VIEWS.includes('acts')){
    for (const [act, svc, place, hour] of ACTS){
      await stay(place, hour);
      const r = await p.evaluate(async ([act, svc]) => { const q = window.__iq, t = q.town, wait = ms => new Promise(r => setTimeout(r, ms));
        const hs = [...t.walkers.values()].filter(w => w.hero); if (!hs.length) return 'no heroes'; const w = hs[0];
        const sync0 = t.sync.bind(t); t.sync = (g, a) => { sync0(g, a); t.life = Object.assign({}, t.life || {}); t.life[w.name] = {act, title: act, service: svc}; };
        const sq = t.squareCells ? t.squareCells()[0] : t.L.square; const B0 = (t.bySvc[svc] || [])[0]; const st = B0 && B0.out && B0.out[0] ? B0.out[0] : sq;
        w.path = null; w.task = null; w.pf = null; w.x = w.px = st[0]; w.y = w.py = st[1] + 1;
        q.hud.follow = {mode: 'town', name: w.name, at: performance.now()/1000}; q.zoom(3, 'town');
        for (let i = 0; i < 160 && !(w.pf && w.pf.state === 'do' && !w.glide); i++) await wait(250);
        if (!w.pf) await wait(20000);
        await wait(2500); return `${w.name}: ${w.pf ? w.pf.state + ' ' + (w.anim.work || (w.task && w.task.act)) : 'no performance'}`; }, [act, svc]);
      await p.screenshot({path: `${OUT}/${PRE}_act_${act}.png`}); console.log('act', act, r); } }
  await b.close();
})();
