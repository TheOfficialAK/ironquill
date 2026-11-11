// The monsters walking away in a dungeon (iq-m5-209): a contract at the Pale Watch played a few seconds, then (for the
// shot only, the game standing still) a line of monsters of several families on an open stretch of floor below the party, held in
// their stride as they go for it up the screen, walking away from the eye. Before this build they were drawn from the front; now from their backs.
// Serve the folder first (python3 -m http.server <port>).
// Usage: node tools/monbacks209shots.cjs <outdir> [prefix] [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/mb209', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8801';
const LOOKS = [['mb_undead_skel', 'mh_undead_helm', 'mw_maul'], ['mb_cultist_red', 'mh_cultist_hood', 'mw_staff'], ['mb_troll_body', 'mh_troll_cave', 'mw_maul'],
  ['mb_barrow_wight', 'mh_barrow_crown', 'mw_bow'], ['mb_crone_body', 'mh_crone_beak', 'mw_daggers'],
  ['mb_construct_golem', 'mh_construct_iron', 'mw_maul']];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  const info = await p.evaluate(async (LOOKS) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms));
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; h.lv = Math.max(h.lv || 1, 30); }
    q.testRun({seed: 709, site: 'palewatch', weather: null, pzAvoid: []}); const run = q.run;
    for (let i = 0; i < 4000 && !run.result && run.t < 3; i++) q.step(4);
    if (run.explored) run.explored.fill(1);
    const PA = await import('/src/sim/path.js'), d = run.d, ok = (x, y) => PA.passable(d, x, y);
    let at = null;      // an open stretch of floor: the party at its foot, the monsters up the screen of them
    const open_ = (x, y) => { for (let j = -3; j <= 2; j++) for (let i = -3; i <= 2; i++) if (!ok(x + i, y + j)) return false; return true; };
    for (let y = 4; y < d.H - 6 && !at; y++) for (let x = 4; x < d.W - 6 && !at; x++) if (open_(x, y)) at = [x + .5, y + .5];
    if (!at) at = [run.heroes[0].x, run.heroes[0].y];
    run.heroes.forEach((h, i) => { const c = i - 1.5; h.x = at[0] - 2.3 + c*1.3; h.y = at[1] - 2.3 - c*1.3; h.px = h.x; h.py = h.y; });      // the party in a line up the screen, the monsters going for it
    const foes = run.foes.filter(f => f.alive !== false).slice(0, 6);
    foes.forEach((f, i) => { const c = i - (foes.length - 1)/2; f.x = at[0] + .5 + c*1.15; f.y = at[1] + .5 - c*1.15; f.layers = LOOKS[i]; f.hidden = false; f.alive = true; f.downed = false; f.hp = f.hpMax || f.hp || 100;
      f.px = f.x; f.py = f.y; f.dormant = false; if (f.anim) f.anim.atk = 0; });
    const lead = {x: at[0], y: at[1]}; run.cam = [at[0] - .5, at[1] - .5]; q.views.run.cam = null;      // the camera between them
    q.hud.modal = null; q.hud.banner = null; q.zoom(+(window.__MB_Z || 1.5), 'run'); await wait(300);
    const keep = () => { for (const f of foes){ f.px = f.x + .05; f.py = f.y + .05; if (f.anim) f.anim.walk = (f.anim.walk || 0); } window.__mbRaf = requestAnimationFrame(keep); }; keep();      // held in their stride, walking up the screen (the game at a crawl)
    q.setSpeed(.0005); await wait(+(window.__MB_T || 1200)); q.setSpeed(0); await wait(60);      // (the views' clock runs only while the game does: the game at a crawl for a moment, so the rig turns them)
    return {foes: foes.length, lead: [lead.x, lead.y]}; }, LOOKS);
  console.log('set up', JSON.stringify(info));
  await p.screenshot({path: `${OUT}/${PRE}-dungeon-walkaway.png`});
  if (errs.length) console.log('errors:', errs.slice(0, 5).join(' | '));
  await b.close();
})();
