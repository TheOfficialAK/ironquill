// Screenshots for iq-m5-067d at phone size (402x874 at 3x): each newer monster family lined up on a floor of a dungeon
// of its setting (its three heads, its crawler or beast, its swarm, and its master's great form where the build has one),
// so a before and an after can be laid side by side from the same camera. Usage: node tools/shots67d.cjs <outdir> [port] [prefix]
// (serve the folder first). Cosmetic: the foes of the first room are dressed in the looks and stood in a row.
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots67d', PORT = process.argv[3] || '8802', PRE = process.argv[4] || '';
const FAMS = [
  ['construct', 'coldiron', [['mb_construct_golem', 'mh_construct_stone', 'mw_maul'], ['mb_construct_golem', 'mh_construct_iron', 'mw_daggers'], ['mb_construct_golem', 'mh_construct_rune', 'mw_staff'], ['mc_construct_cog'], ['ms_construct_shards']], 'mg_construct_colossus', 1.08],
  ['fungal', 'hobhollow', [['mb_fungal_myco', 'mh_fungal_red', 'mw_maul'], ['mb_fungal_myco', 'mh_fungal_brown', 'mw_bow'], ['mb_fungal_myco', 'mh_fungal_glow', 'mw_staff'], ['mc_fungal_slug'], ['ms_fungal_spores']], 'mg_fungal_bloom', 1.05],
  ['drowned', 'sinks', [['mb_drowned_body', 'mh_drowned_weed', 'mw_maul'], ['mb_drowned_body', 'mh_drowned_bloat', 'mw_daggers'], ['mb_drowned_body', 'mh_drowned_helm', 'mw_staff'], ['mc_drowned_crab'], ['ms_drowned_eels']], 'mg_drowned_captain', 1.05],
  ['fey', 'underhill', [['mb_fey_body', 'mh_fey_antler', 'mw_staff'], ['mb_fey_body', 'mh_fey_leaf', 'mw_bow'], ['mb_fey_body', 'mh_fey_mask', 'mw_daggers'], ['mq_fey_stag'], ['ms_fey_wisps']], 'mg_fey_lord', 1.05],
  ['demon', 'emberforge', [['mb_demon_body', 'mh_demon_horns', 'mw_maul'], ['mb_demon_body', 'mh_demon_ram', 'mw_tome'], ['mb_demon_body', 'mh_demon_flame', 'mw_staff'], ['mq_demon_hound'], ['ms_demon_imps']], 'mg_demon_lord', 1.1]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; const R = await import('/src/sim/realm.js');
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  for (const [fam, site, looks, great, gs] of FAMS){
    try { await p.evaluate(async ([site, looks, great, gs]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), META = (await import('/src/gfx/atlas-meta.js')).META;
        q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
        q.testRun({seed: 4242, site, weather: null, pzAvoid: []}); const run = q.run; q.guild.clock = Math.floor(q.guild.clock/1800)*1800 + 1800*12/24;
        for (let k = 0; k < 8; k++) q.step(4);
        const L = run.heroes[0], want = looks.concat(META[great] ? [[great]] : []), f0 = run.foes.find(f => f.alive && f.kind !== 'cage');
        for (const f of run.foes) if (f !== f0){ f.x = f.y = -99; }
        const foes = want.map((_, i) => i ? Object.assign(Object.create(Object.getPrototypeOf(f0)), f0, {id: 90000 + i}) : f0); for (const f of foes.slice(1)) run.foes.push(f);
        for (const h of run.heroes){ h.x = L.x - 1.5 + run.heroes.indexOf(h)*.7; h.y = L.y + 1.5; }
        want.forEach((ly, i) => { const f = foes[i]; if (!f) return; f.layers = ly.slice(); f.aware = true;      /* (stirred, so drawn at once: an unstirred foe fades in only while time runs, iq-m5-281) */  f.tint = null; f.glow = null; f.rank = "normal"; f.affixes = []; f.x = L.x + .5 + (i % 3)*1.5; f.y = L.y - 1.4 + Math.floor(i/3)*1.5; f.facing = -1;
          if (ly[0] === great){ f.big = gs; f.bspec = {moves: {}, size: gs}; f.x = L.x + 3.6; f.y = L.y + 2.6; } });
        run.cam = [L.x + 1.8, L.y + .6]; q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(2.6, 'run'); await wait(4500); }, [site, looks, great, gs]);
      await p.screenshot({path: `${OUT}/${PRE}fam-${fam}.png`}); console.log(fam, 'ok'); }
    catch (e){ console.log(fam, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
