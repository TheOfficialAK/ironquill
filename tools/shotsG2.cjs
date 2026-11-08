// Screenshots for iq-m5-170 (the equipment spec's G2: affix ranges, top rolls, greater rolls, the ten fight affixes and
// their cues in a fight) at phone size, 402x874 at 3x: an epic weapon's card with its ranges and a top roll, an
// ancestral's card with its greater affix, a helm whose skill-tied affix names another calling's skill, a ring with a
// sworn friend affix and who it fights for, an off-hand piece's new trait, and a fight on a dungeon floor with the cues
// showing (bleeds, burns, chills, the link, a second wind, a finisher's spark).
// Usage: node tools/shotsG2.cjs <outdir> [prefix] [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotsG2', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8792', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const HOME = `{ let k = 0; while (q.run && !q.run.result && k++ < 400) q.step(400); const T = q.guild.realm.trip; if (T){ T.phase = 'home'; T.place = 'hall'; } q.hud.showResult = null; q.hud.cardOpen = null; q.hud.tipOpen = null; }`;
const STASH = `const g = q.guild, I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), r = R.rng(170);
  for (const n of Object.keys(g.heroes)){ const h = g.heroes[n]; h.lv = Math.max(h.lv || 1, 40); h.injuredUntil = 0; }
  const add = (slot, kind, rar, aff, name) => { const it = I.makeItem(r, 40, 2, rar, {slot, kind}); if (aff) it.affixes = aff; if (name) it.name = name; it.uid = 'i' + (g.nextItem++); g.stash.push(it); return it; };
  const t = (st, k, tier, greater) => { const m = I.STATS[st][1]*[1, 1.6, 2.3, 3.1, 4, 5.2][tier]*(greater ? 1.5 : 1); return Math.round(m*k*1000)/1000; };
  add('weapon', 'mace', 'epi', [{st: 'finisher', v: t('finisher', 1.19, 3), tier: 3}, {st: 'bleed', v: t('bleed', .9, 3), tier: 3}, {st: 'crit', v: t('crit', .84, 2), tier: 2}], 'Flail of the Drowned Moon');
  add('weapon', 'sword', 'anc', [{st: 'close', v: t('close', 1.12, 3, true), tier: 3, greater: true}, {st: 'sear', v: t('sear', 1.0, 3), tier: 3}, {st: 'dmg', v: t('dmg', 1.18, 3), tier: 3}, {st: 'chill', v: t('chill', .85, 2), tier: 2}]);
  add('helm', 'cloth', 'rar', [{st: 'skill', v: t('skill', 1.05, 3), tier: 3, sk: 'w_drain'}, {st: 'hp', v: t('hp', .95, 3), tier: 3}], 'Gloam Cowl');
  add('ring', 'ring', 'epi', [{st: 'sworn', v: t('sworn', 1.17, 3), tier: 3}, {st: 'crit', v: t('crit', 1.0, 3), tier: 3}, {st: 'leech', v: t('leech', .8, 2), tier: 2}], 'Band of Quiet Bells');
  add('chest', 'plate', 'epi', [{st: 'shoulder', v: t('shoulder', 1.1, 3), tier: 3}, {st: 'wind', v: t('wind', .97, 3), tier: 3}, {st: 'armour', v: t('armour', 1.0, 3), tier: 3}]);
  add('offhand', 'tome', 'rar', null, 'Ashen Grimoire').base = 'Grimoire';
  g.bonds = Object.assign(g.bonds || {}, {'Brann|Wren': .55, 'Brann|Odrin': .4});`;
const FIGHT = `const g = q.guild, I = await import('/src/sim/items.js');
  const Rg = await import('/src/sim/rng.js'), rr = Rg.rng(31); for (const n of Object.keys(g.heroes).slice(0, 4)){ const h = g.heroes[n]; if (!h.gear || !h.gear.weapon) h.gear = Object.assign(I.starterKit(rr, h.cls, Math.max(h.lv || 1, 20)), h.gear || {}); const put = (sl, st, v, sk) => { if (h.gear[sl]) h.gear[sl].affixes = (h.gear[sl].affixes || []).concat([{st, v, tier: 4, sk}]); };
    put('weapon', 'bleed', .3); put('weapon', 'sear', .3); put('amulet', 'chill', .3); put('chest', 'shoulder', .12); put('chest', 'wind', .3); put('weapon', 'finisher', .3); }
  q.hud.cardOpen = null; q.hud.modal = null; const run = q.testRun({seed: 31, site: 'palewatch'}); q.setSpeed(0);
  const marked = () => { const L = run.heroes.find(h => h.alive && !h.downed) || run.heroes[0]; return run.foes.filter(f => f.alive && Math.hypot(f.x - L.x, f.y - L.y) < 3.5 && [f.bleedT, f.searT, f.chillT].filter(t => t > run.t + 1).length >= 2).length; };
  let k = 0; while (k++ < 6000 && !run.result){ q.step(1); if (marked() >= 2) break; }
  const settle = async () => { q.view.fx = []; q.view.nums = []; for (let j = 0; j < 10; j++){ q.step(1); await wait(45); } };      // (only the last moment's cues, as play shows them)
  q.zoom(3, 'run'); await wait(1500); await settle(); await wait(300);`;
const SHOTS = [
  ['card-ranges', `${HOME} ${STASH} const it = g.stash.find(z => z.name === 'Flail of the Drowned Moon'), n = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'paladin'); q.hud.modal = null; q.hud.open({k: 'stash', page: 0}); await wait(200); q.hud.tip({item: it, who: n}); await wait(600);`],
  ['card-greater', `const g = q.guild, it = g.stash.find(z => z.rar === 'anc' && z.slot === 'weapon'); q.hud.tip({item: it}); await wait(600);`],
  ['card-skill', `const g = q.guild, it = g.stash.find(z => z.name === 'Gloam Cowl'), n = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'mage'); q.hud.tip({item: it, who: n}); await wait(600);`],
  ['card-sworn', `const g = q.guild, it = g.stash.find(z => z.name === 'Band of Quiet Bells'); q.hud.tip({item: it, who: 'Brann'}); await wait(600);`],
  ['card-chest', `const g = q.guild, it = g.stash.find(z => z.slot === 'chest' && z.rar === 'epi'); q.hud.tip({item: it, who: 'Brann'}); await wait(600);`],
  ['card-grimoire', `const g = q.guild, it = g.stash.find(z => z.name === 'Ashen Grimoire'), n = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'mage'); q.hud.tip({item: it, who: n}); await wait(600);`],
  ['fight-cues', FIGHT],
  ['fight-cues2', `for (let k = 0; k < 60; k++) q.step(1); q.view.fx = []; q.view.nums = []; for (let j = 0; j < 12; j++){ q.step(1); await wait(45); } await wait(200);`],
  ['fight-cues3', `const run = q.run; let k = 0; while (k++ < 3000 && run && !run.result){ q.step(1); if (run.events.some(e => e.type === 'afx' && (e.k === 'wind' || e.k === 'fin'))) break; } q.view.fx = (q.view.fx || []).filter(f => f.k === 'afx' && f.t < .2); for (let j = 0; j < 3; j++){ q.step(1); await wait(45); } await wait(100);`]
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { const info = await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait);
        return q.view && q.view.fx ? (q.view.fx || []).filter(f => f.k === 'afx').map(f => f.a).join(',') : ''; }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok', name.startsWith('fight') ? info : ''); }
    catch (e){ console.log(name, 'error', String(e).split('\n')[0]); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10).map(e => e.split('\n').slice(0, 3).join(' | ')));
  await b.close();
})();
