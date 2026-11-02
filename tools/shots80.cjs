// Screenshots for iq-m5-080 (the monsters redrawn) at phone size (402x874 at 3x): every monster family lined up on a floor
// of a dungeon of its setting (its biped heads with their roles' weapons, its beasts, crawlers and swarms), then each
// family's masters at their great size, so a before and an after can be laid side by side from the same camera.
// Usage: node tools/shots80.cjs <outdir> [port] [prefix]   (serve the folder first; cosmetic: the first room's foes are
// dressed in the looks and stood in rows; masters as sim/monsters.js bossSpec builds them, their size included)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots80', PORT = process.argv[3] || '8802', PRE = process.argv[4] || '';
const FAMS = [
  ['undead', 'millers', [['mb_undead_skel', 'mh_undead_skull', 'mw_maul'], ['mb_undead_skel', 'mh_undead_horned', 'mw_bow'], ['mb_undead_skel', 'mh_undead_helm', 'mw_staff'], ['mb_undead_ghoul', 'mh_undead_ghoul', 'mw_daggers'],
    ['mq_undead_hound'], ['mc_undead_crawler'], ['ms_undead_mites']]],
  ['cultist', 'sexton', [['mb_cultist_red', 'mh_cultist_hood', 'mw_tome'], ['mb_cultist_red', 'mh_cultist_horns', 'mw_censer'], ['mb_cultist_black', 'mh_cultist_mask', 'mw_daggers'], ['mb_cultist_black', 'mh_cultist_hoodk', 'mw_bow'], ['skel'], ['skel_archer'], ['skel_elite']]],
  ['beast', 'hollowoak', [['mq_beast_wolf'], ['mq_beast_boar'], ['mq_beast_bear'], ['mc_beast_beetle'], ['mc_beast_centipede'], ['ms_beast_rats'], ['ms_beast_bats']]],
  ['construct', 'coldiron', [['mb_construct_golem', 'mh_construct_stone', 'mw_maul'], ['mb_construct_golem', 'mh_construct_iron', 'mw_daggers'], ['mb_construct_golem', 'mh_construct_rune', 'mw_staff'], ['mc_construct_cog'], ['ms_construct_shards']]],
  ['fungal', 'hobhollow', [['mb_fungal_myco', 'mh_fungal_red', 'mw_maul'], ['mb_fungal_myco', 'mh_fungal_brown', 'mw_bow'], ['mb_fungal_myco', 'mh_fungal_glow', 'mw_censer'], ['mc_fungal_slug'], ['ms_fungal_spores']]],
  ['drowned', 'sinks', [['mb_drowned_body', 'mh_drowned_weed', 'mw_maul'], ['mb_drowned_body', 'mh_drowned_bloat', 'mw_daggers'], ['mb_drowned_body', 'mh_drowned_helm', 'mw_staff'], ['mc_drowned_crab'], ['ms_drowned_eels']]],
  ['fey', 'underhill', [['mb_fey_body', 'mh_fey_antler', 'mw_staff'], ['mb_fey_body', 'mh_fey_leaf', 'mw_bow'], ['mb_fey_body', 'mh_fey_mask', 'mw_daggers'], ['mq_fey_stag'], ['ms_fey_wisps']]],
  ['demon', 'emberforge', [['mb_demon_body', 'mh_demon_horns', 'mw_maul'], ['mb_demon_body', 'mh_demon_ram', 'mw_tome'], ['mb_demon_body', 'mh_demon_flame', 'mw_staff'], ['mq_demon_hound'], ['ms_demon_imps']]]];
// the masters: [shot, site, family's great forms by index]
const BOSSES = [['undead', 'millers', [0, 1, 2]], ['cultist', 'sexton', [0, 1, 2]], ['beast', 'hollowoak', [0, 1, 2]], ['construct', 'coldiron', [0, 1, 2]], ['fungal', 'hobhollow', [0, 1, 2]],
  ['drowned', 'sinks', [0, 1, 2]], ['fey', 'underhill', [0, 1, 2]], ['demon', 'emberforge', [0, 1, 2]], ['m1', 'millers', 'm1']];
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
    rows.forEach((o, i) => { const f = foes[i]; f.layers = o.layers.slice(); f.sprite = o.layers[0]; f.aware = false; f.tint = o.tint || null; f.glow = o.glow || null; f.rank = 'normal'; f.affixes = []; f.crown = false; f.mythArt = null; f.aura = null; f.kit = null;
      f.x = L.x + .3 + (i % per)*(o.big ? 2.2 : 1.35); f.y = L.y - 1.6 + Math.floor(i/per)*(o.big ? 2.6 : 1.6); f.facing = -1; f.m = o.m || f.m;
      if (o.big){ f.big = o.big; f.bspec = o.bspec; } else { f.big = 1; f.bspec = null; } });
    run.cam = [L.x + 1.6, L.y + .2]; q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(zoom, 'run'); await wait(4500); }, [site, rows, zoom]);
  for (const [fam, site, looks] of FAMS){
    try { await stage(site, looks.map(l => ({layers: l})), 2.6); await p.screenshot({path: `${OUT}/${PRE}fam-${fam}.png`}); console.log(fam, 'ok'); }
    catch (e){ console.log(fam, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  for (const [fam, site, which] of BOSSES){
    try { const rows = await p.evaluate(async ([fam, which]) => { const M = await import('/src/sim/monsters.js'), R = await import('/src/sim/realm.js');
        if (which === 'm1') return [{layers: ['gravecaller'], big: 1, bspec: null}, {layers: ['sentinel'], big: 1, bspec: null}, {layers: ['warden'], big: 1, bspec: null}];
        const out = []; for (const site of R.SITES) for (const [lt, fl] of [[false, 0], [true, 0], [true, 1], [true, 2], [true, 3]]){ if (out.length >= 3) break; let b; try { b = M.bossSpec(site, lt, fl); } catch (e) { continue; }
          if (b && b.fam === fam && !b.myth && !out.some(o => o.key === b.layers.join('|'))) out.push({key: b.layers.join('|'), layers: b.layers, big: b.size, bspec: {moves: {}, size: b.size}, m: {fam: b.fam, look: b.look, role: 'brute', el: 'physical'}}); }
        return out; }, [fam, which]);
      if (!rows.length){ console.log(fam, 'bosses: none found'); continue; }
      await stage(site, rows, 1.9); await p.screenshot({path: `${OUT}/${PRE}boss-${fam}.png`}); console.log(fam, 'bosses', rows.map(r => r.layers.join('+')).join(' ; ')); }
    catch (e){ console.log(fam, 'boss error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
