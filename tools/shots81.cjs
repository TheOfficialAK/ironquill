// Screenshots for iq-m5-081 (more kinds of monsters and masters) at phone size (402x874 at 3x): each new family lined up
// on a floor of a dungeon that breeds it, the new masters and the beasts' and crawlers' masters at their own size, and
// real fights: a contract at a site whose master is of a new family, played until the party meets its master.
// Usage: node tools/shots81.cjs <outdir> [port]   (serve the folder first)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots81', PORT = process.argv[3] || '8802';
const FAMS = [
  ['barrow', 'palethrone', [['mb_barrow_wight', 'mh_barrow_helm', 'mw_maul'], ['mb_barrow_wight', 'mh_barrow_crown', 'mw_bow'], ['mb_barrow_wight', 'mh_barrow_hood', 'mw_staff']]],
  ['sylvan', 'winter', [['mb_sylvan_bark', 'mh_sylvan_moss', 'mw_maul'], ['mb_sylvan_bark', 'mh_sylvan_birch', 'mw_bow'], ['mb_sylvan_bark', 'mh_sylvan_thorn', 'mw_staff']]],
  ['bound', 'brimstone', [['mb_bound_flame', 'mh_bound_flame', 'mw_bound_orb'], ['mb_bound_frost', 'mh_bound_frost', 'mw_bound_orb'], ['mb_bound_storm', 'mh_bound_storm', 'mw_bound_orb']]],
  ['troll', 'greyscar', [['mb_troll_body', 'mh_troll_cave', 'mw_maul'], ['mb_troll_body', 'mh_troll_frost', 'mw_censer'], ['mb_troll_body', 'mh_troll_moss', 'mw_staff']]],
  ['giant', 'rimevault', [['mb_giant_body', 'mh_giant_hill', 'mw_maul'], ['mb_giant_body', 'mh_giant_frost', 'mw_staff'], ['mq_giant_tusker']]],
  ['gloom', 'locks', [['mb_gloom_body', 'mh_gloom_blind', 'mw_daggers'], ['mb_gloom_body', 'mh_gloom_shaman', 'mw_staff'], ['mc_gloom_chitterer']]],
  ['crone', 'weeping', [['mb_crone_body', 'mh_crone_beak', 'mw_tome'], ['mb_crone_body', 'mh_crone_hag', 'mw_censer'], ['ms_crone_rooks']]],
  ['wraith', 'underhill', [['mb_wraith_mother', 'mh_wraith_veil', 'mw_staff'], ['mc_wraith_ice'], ['ms_wraith_motes']]],
  ['brood', 'coldiron', [['mc_brood_spider'], ['mc_brood_weaver'], ['ms_brood_young']]],
  ['lurker', 'sumps', [['mc_lurker_fish'], ['ms_lurker_fry']]]];
const BIG = {troll: 1.12, giant: 1.45, tusker: 1.12};
const GREATS = [['newmasters1', 'palethrone', [['mg_barrow_thane', 1.05], ['mg_sylvan_elder', 1.05], ['mg_bound_great', 1.05], ['mg_troll_old', 1.1]]],
  ['newmasters2', 'rimevault', [['mg_giant_jarl', 1.15], ['mg_gloom_seer', 1], ['mg_crone_mother', 1.02], ['mg_wraith_queen', 1.02]]],
  ['newmasters3', 'coldiron', [['mgc_brood_queen', 1], ['mgc_lurker_maw', 1]]],
  ['beastmasters1', 'hollowoak', [['mgq_beast_boar', 1.08], ['mgq_beast_bear', 1.1], ['mgq_beast_wolf', 1.05]]],
  ['beastmasters2', 'emberforge', [['mgq_demon_hound', 1.05], ['mgq_fey_stag', 1.1], ['mgc_beast_centipede', 1]]],
  ['beastmasters3', 'coldiron', [['mgc_beast_beetle', 1], ['mgc_construct_cog', 1], ['mgc_fungal_slug', 1], ['mgc_drowned_crab', 1]]]];
const FIGHTS = ['greyscar', 'locks', 'weeping', 'rimevault', 'sumps'];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; const R = await import('/src/sim/realm.js');
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  const stage = async (site, rows, zoom) => p.evaluate(async ([site, rows, zoom]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms));
    q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
    q.testRun({seed: 4242, site, weather: null, pzAvoid: []}); const run = q.run; q.guild.clock = Math.floor(q.guild.clock/1800)*1800 + 1800*12/24;
    for (let k = 0; k < 8; k++) q.step(4);
    const L = run.heroes[0], f0 = run.foes.find(f => f.alive && f.kind !== 'cage');
    for (const f of run.foes) if (f !== f0){ f.x = f.y = -99; }
    const foes = rows.map((_, i) => i ? Object.assign(Object.create(Object.getPrototypeOf(f0)), f0, {id: 90000 + i}) : f0); for (const f of foes.slice(1)) run.foes.push(f);
    for (const h of run.heroes){ h.x = L.x - 1.5 + run.heroes.indexOf(h)*.7; h.y = L.y + 1.8; }
    const per = rows.length > 4 ? 4 : rows.length;
    rows.forEach((o, i) => { const f = foes[i]; f.layers = o.layers.slice(); f.sprite = o.layers[0]; f.aware = false; f.tint = null; f.glow = null; f.rank = 'normal'; f.affixes = []; f.crown = false; f.mythArt = null; f.aura = null; f.kit = null; f.dormant = false;
      f.x = L.x + .3 + (i % per)*(o.great ? 2.4 : 1.35); f.y = L.y - 1.6 + Math.floor(i/per)*(o.great ? 2.6 : 1.6); f.facing = -1;
      f.big = o.big || 1; f.bspec = o.great ? {moves: {}, size: o.big} : null; });
    run.cam = [L.x + 1.6, L.y + .2]; q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(zoom, 'run'); await wait(4500); }, [site, rows, zoom]);
  for (const [fam, site, looks] of FAMS){
    try { await stage(site, looks.map(l => ({layers: l, big: BIG[l[0].replace(/^m[bq]_\w+?_/, '').replace('body', fam)] || (fam === 'giant' && l[0] === 'mb_giant_body' ? 1.45 : fam === 'troll' ? 1.12 : 1)})), 2.6); await p.screenshot({path: `${OUT}/fam-${fam}.png`}); console.log(fam, 'ok'); }
    catch (e){ console.log(fam, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  for (const [name, site, list] of GREATS){
    try { await stage(site, list.map(([n, k]) => ({layers: [n], big: k, great: true})), 1.7); await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  // real fights: a contract played until its master is fighting (or until a fight with the family is on)
  for (const site of FIGHTS){
    try { const said = await p.evaluate(async (site) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms));
        q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
        q.testRun({seed: 8181, site, weather: null, pzAvoid: []}); const run = q.run; let shot = 0, why = '';
        for (let k = 0; k < 6000 && !run.result; k++){ q.step(1);
          const boss = run.foes.find(f => f.alive && f.bspec && f.aware && !f.lt), fam = run.foes.find(f => f.alive && f.aware && f.m && f.k && f.k.trait);
          if (boss && run.heroes.some(h => !h.downed && Math.hypot(h.x - boss.x, h.y - boss.y) < 4)){ shot = k; why = 'master ' + boss.name; break; }
          if (!shot && fam && k > 400 && run.heroes.some(h => !h.downed && Math.hypot(h.x - fam.x, h.y - fam.y) < 2.5) && run.t > 240){ shot = k; why = 'fight ' + fam.name; break; } }
        for (let k = 0; k < 30; k++) q.step(1);
        const f = run.foes.find(f => f.alive && f.aware) || run.heroes[0]; run.cam = [f.x, f.y]; q.hud.modal = null; q.hud.banner = null; q.setSpeed(1); q.zoom(1.9, 'run'); await wait(1600); q.setSpeed(0); await wait(600);
        return why + ' at ' + Math.round(run.t) + 's; ' + (run.log || []).slice(-3).map(l => l.text).join(' / '); }, site);
      await p.screenshot({path: `${OUT}/fight-${site}.png`}); console.log('fight', site, said); }
    catch (e){ console.log('fight', site, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
