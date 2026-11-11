// (renamed foeshots190.cjs at the merge into work-epicE190: tools/shots190.cjs is the pilot's)
// Screenshots for the epic quests' foes and puzzles (E4) at phone size (402x874): each family lined up on a floor of its
// own setting, each great beast at its own size in its setting, a real fight in each setting, and every new puzzle's art
// drawn by the game's own functions (view/puzzleart.js) on a sheet. Saved small (PNG, 1x).
// Usage: node tools/shots190.cjs <outdir> [port]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots190', PORT = process.argv[3] || '8802';
const W = (set, kind, terrain) => ({set, kind, terrain});
const FAMS = [
  ['crag', W('fells', 'fells', 'peaks'), [['mq_crag_cat'], ['mq_crag_ram'], ['mq_crag_wolf'], ['mq_crag_drake']]],
  ['lightless', W('karrow', 'karrow', 'peaks'), [['mb_lightless_pale', 'mh_lightless_blind', 'mw_maul'], ['mb_lightless_pale', 'mh_lightless_maw', 'mw_daggers'], ['mb_lightless_pale', 'mh_lightless_matron', 'mw_staff'], ['mc_lightless_crawler']]],
  ['blight', W('weald', 'weald', 'wood'), [['mb_blight_husk', 'mh_blight_hollow', 'mw_maul'], ['mb_blight_husk', 'mh_blight_antler', 'mw_bow'], ['mq_blight_hound'], ['mq_blight_stag'], ['ms_blight_moths']]],
  ['rimeborn', W('rimeice', 'icecave', 'peaks'), [['mb_rime_shape', 'mh_rime_drift', 'mw_rime_shard'], ['mb_rime_shape', 'mh_rime_horn', 'mw_rime_shard'], ['mb_rime_shape', 'mh_rime_hollow', 'mw_rime_shard'], ['ms_rime_flurry']]]];
const GREATS = [['stormroc', W('fells', 'fells', 'peaks')], ['gnawer', W('karrow', 'karrow', 'peaks')], ['greyheart', W('weald', 'weald', 'wood')], ['hollowwind', W('rimeice', 'icecave', 'peaks')]];
const ROSTER = {fells: ['crag', 'rimeborn'], karrow: ['lightless', 'construct', 'drowned'], weald: ['blight', 'fungal'], rimeice: ['rimeborn', 'crag']};
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; const R = await import('/src/sim/realm.js');
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  const begin = (where, great, seed) => p.evaluate(async ([where, great, seed, roster]) => { const q = window.__iq, M = await import('/src/sim/monsters.js');
    q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
    const spec = M.greatBeastSpec(great, 50), ros = M.epicRoster(roster[where.set], 5, seed);
    q.testRun({seed, site: 'palewatch', weather: null, pzAvoid: [], where, floors: 2, monsters: {list: ros.list, champ: null}, bosses: {final: spec, lts: []}, finalBoss: spec.kind, lts: ['gravecaller', 'sentinel'], ladder: null, meet: null, quest: null});
    q.guild.clock = Math.floor(q.guild.clock/1800)*1800 + 1800*12/24; return true; }, [where, great, seed, ROSTER]);
  const stage = async (where, great, rows, zoom) => { await begin(where, great, 4242); return p.evaluate(async ([rows, zoom]) => { const q = window.__iq, run = q.run, wait = ms => new Promise(r => setTimeout(r, ms));
    for (let k = 0; k < 8; k++) q.step(4);
    const L = run.heroes[0], f0 = run.foes.find(f => f.alive && f.kind !== 'cage');
    for (const f of run.foes) if (f !== f0){ f.x = f.y = -99; }
    const foes = rows.map((_, i) => i ? Object.assign(Object.create(Object.getPrototypeOf(f0)), f0, {id: 90000 + i}) : f0); for (const f of foes.slice(1)) run.foes.push(f);
    for (const h of run.heroes){ h.x = L.x - 1.5 + run.heroes.indexOf(h)*.7; h.y = L.y + 1.8; }
    const per = rows.length > 4 ? 3 : rows.length;
    rows.forEach((o, i) => { const f = foes[i]; f.layers = o.layers.slice(); f.sprite = o.layers[0]; f.aware = false; f.tint = null; f.glow = null; f.rank = 'normal'; f.affixes = []; f.crown = false; f.mythArt = null; f.aura = null; f.kit = null; f.dormant = false;
      f.x = L.x + .3 + (i % per)*(o.great ? 2.4 : 1.35); f.y = L.y - 1.6 + Math.floor(i/per)*(o.great ? 2.6 : 1.6); f.facing = -1;
      f.big = o.big || 1; f.bspec = o.great ? {moves: {}, size: o.big} : null; });
    const fx = foes.reduce((a, f) => a + f.x, 0)/foes.length, fy = foes.reduce((a, f) => a + f.y, 0)/foes.length; run.cam = [fx - .4, fy + .3]; for (const h of run.heroes){ h.x = fx - 3.4 + run.heroes.indexOf(h)*.6; h.y = fy + 3.2; } q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(zoom, 'run'); await wait(4000); }, [rows, zoom]); };
  for (const [fam, where, looks] of FAMS){
    try { await stage(where, GREATS.find(g => g[1].set === where.set)[0], looks.map(l => ({layers: l, big: /ram|husk|stag|drake/.test(l[0]) ? 1.08 : 1})), 2.0); await p.screenshot({path: `${OUT}/family-${fam}.png`, clip: {x: 0, y: 120, width: 402, height: 470}}); console.log(fam, 'ok'); }
    catch (e){ console.log(fam, 'error', String(e.stack || e).split('\n').slice(0, 4).join(' | ')); } }
  for (const [id, where] of GREATS){
    try { const sz = await p.evaluate(async (id) => (await import('/src/sim/monsters.js')).GREAT_BEASTS[id], id);
      await stage(where, id, [{layers: sz.layers, big: sz.size, great: true}], 1.6); await p.screenshot({path: `${OUT}/great-${id}.png`, clip: {x: 0, y: 120, width: 402, height: 470}}); console.log(id, 'ok'); }
    catch (e){ console.log(id, 'error', String(e.stack || e).split('\n').slice(0, 4).join(' | ')); } }
  // a real fight in each setting: played until the party is fighting, or the great beast is
  for (const [id, where] of GREATS){
    try { await begin(where, id, 8181); const said = await p.evaluate(async () => { const q = window.__iq, run = q.run, wait = ms => new Promise(r => setTimeout(r, ms)); let why = '';
        for (let k = 0; k < 9000 && !run.result; k++){ q.step(1);
          const boss = run.foes.find(f => f.alive && f.bspec && f.bspec.great && f.aware), fam = run.foes.find(f => f.alive && f.aware && f.k && f.k.trait);
          if (boss && run.heroes.some(h => !h.downed && Math.hypot(h.x - boss.x, h.y - boss.y) < 5)){ why = 'great ' + boss.name; for (let j = 0; j < 160; j++) q.step(1); break; }
          if (!why && fam && run.t > 200 && run.floorIdx === 0 && run.heroes.some(h => !h.downed && Math.hypot(h.x - fam.x, h.y - fam.y) < 2.5) && k % 997 === 0){ why = 'fight ' + fam.name; break; } }
        const f = run.foes.find(f => f.alive && f.aware) || run.heroes[0]; run.cam = [f.x, f.y]; q.hud.modal = null; q.hud.banner = null; q.setSpeed(1); q.zoom(1.8, 'run'); await wait(1500); q.setSpeed(0); await wait(500);
        return why + ' at ' + Math.round(run.t) + 's; ' + (run.log || []).slice(-3).map(l => l.text).join(' / '); });
      await p.screenshot({path: `${OUT}/fight-${id}.png`, clip: {x: 0, y: 120, width: 402, height: 470}}); console.log('fight', id, said); }
    catch (e){ console.log('fight', id, 'error', String(e.stack || e).split('\n').slice(0, 4).join(' | ')); } }
  // every new puzzle's art on a sheet, drawn by the game's own functions on a stone floor
  try { const url = await p.evaluate(async () => { const A = await import('/src/view/puzzleart.js'), cv = document.createElement('canvas'); cv.width = 402; cv.height = 300; const g = cv.getContext('2d');
      g.fillStyle = '#2a2630'; g.fillRect(0, 0, 402, 300); const looks = [['lampscript', 'oath'], ['lampdoor', 'kings'], ['shutter', 'noon'], ['cage', 'weights'], ['stones', 'ring'], ['roots', 'tangle'], ['bellwheel', 'pass'], ['cairn', 'line']];
      const tile = (x, y) => { g.fillStyle = '#5a5662'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16, y + 8); g.lineTo(x, y + 16); g.lineTo(x - 16, y + 8); g.closePath(); g.fill(); g.strokeStyle = '#46424e'; g.stroke(); };
      looks.forEach(([look, v], i) => { const x = 50 + (i % 4)*96, y = 70 + Math.floor(i/4)*120; for (const [dx, dy] of [[-16, -8], [16, -8], [0, 0], [-16, 8], [16, 8], [0, 16], [0, -16]]) tile(x + dx, y + dy);
        A.drawBarrier(g, x, y, look, v, i % 2 ? [1, 0] : [0, 1], 1.2, 3); g.fillStyle = '#e8e2d0'; g.font = '9px monospace'; g.fillText(look, x - 22, y + 44); });
      A.drawFloorLamp(g, 40, 285, 1, 1.3); A.drawFloorLamp(g, 70, 285, 0, 1.3); A.drawWeight(g, 110, 285, .5); g.fillStyle = '#e8e2d0'; g.fillText('pz_lamp lit, unlit; pz_weight', 140, 282);
      return cv.toDataURL('image/png'); });
    require('fs').writeFileSync(`${OUT}/puzzles-art.png`, Buffer.from(url.split(',')[1], 'base64')); console.log('puzzles ok'); }
  catch (e){ console.log('puzzles error', String(e.stack || e).split('\n').slice(0, 4).join(' | ')); }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
