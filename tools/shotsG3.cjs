// Screenshots for iq-m5-182 (the equipment spec's G3: legendary powers, the Armourer's Roll and imprinting, the generic
// legendaries' art) at phone size, 402x874 at 3x: a legendary amulet's card with its power, range and bar (Sunward
// Mercy for the paladin), an ancestral weapon's card with the stronger version, a power that rests for this hero (another
// calling's), a spare legendary in the stash whose power the forge would learn, the forge's ROLL tab with powers learned
// and IMPRINT, the GEAR tab's reforge saying its range, and a fight with powers firing (their names in orange and their
// looks).
// Usage: node tools/shotsG3.cjs <outdir> [prefix] [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotsG3', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8793', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const HOME = `{ let k = 0; while (q.run && !q.run.result && k++ < 400) q.step(400); const T = q.guild.realm.trip; if (T){ T.phase = 'home'; T.place = 'hall'; } q.hud.showResult = null; q.hud.cardOpen = null; q.hud.tipOpen = null; }`;
const STASH = `const g = q.guild, I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), r = R.rng(182);
  for (const n of Object.keys(g.heroes)){ const h = g.heroes[n]; h.lv = Math.max(h.lv || 1, 40); h.injuredUntil = 0; }
  const add = (slot, kind, rar, pid, v, name) => { let it; for (let k = 0; k < 500; k++){ it = I.makeItem(r, 40, 2, rar, {slot, kind}); if (!pid || !it.unique) break; } if (pid){ it.pw = {id: pid, v}; delete it.unique; it.name = name; } it.uid = 'i' + (g.nextItem++); g.stash.push(it); return it; };
  add('amulet', 'amulet', 'leg', 'sunward', .41, 'Pendant of Sunward Mercy');
  add('weapon', 'mace', 'anc', 'hammerecho', .63, "Mace of Hammer's Echo");
  add('weapon', 'dagger', 'leg', 'viper', .44, "Curved Dagger of Viper's Kiss");
  add('ring', 'ring', 'leg', 'stormcall', .07, 'Signet of Stormcall').slot = 'ring';
  add('weapon', 'sword', 'epi'); add('amulet', 'amulet', 'epi');
  g.rooms = Object.assign({}, g.rooms, {forge: 3}); const F = await import('/src/sim/forge.js'); F.fixForge(g); const RL = F.fixRoll(g);
  RL.oathwall = {v: .38, from: 'Hauberk of Oath of the Wall', day: 40}; RL.lastlight = {v: .15, from: 'Band of Last Light', day: 52}; RL.sunward = {v: .33, from: 'Talisman of Sunward Mercy', day: 61}; RL.split = {v: .14, from: 'Longbow of Split Fletching', day: 70};
  g.gold = Math.max(g.gold, 200000); g.materials = Object.assign(g.materials || {}, {scrap: 80, dust: 60, essence: 30, ember: 12});`;
const FIGHT = `const g = q.guild, I = await import('/src/sim/items.js'), Rg = await import('/src/sim/rng.js'), rr = Rg.rng(41);
  const give = {paladin: [['weapon', 'verdict'], ['amulet', 'sunward'], ['chest', 'dawnoath']], ranger: [['weapon', 'patient'], ['offhand', 'split'], ['ring', 'bloodprice']], mage: [['weapon', 'kindled'], ['chest', 'rime'], ['amulet', 'lastlight']], berserker: [['weapon', 'harvest'], ['ring', 'riposte'], ['chest', 'bell']]};
  const skill = {verdict: 'p_smite', sunward: 'p_light', split: 'r_double', kindled: 'm_arc', rime: 'm_nova'};
  for (const n of Object.keys(g.heroes).slice(0, 4)){ const h = g.heroes[n]; h.lv = Math.max(h.lv || 1, 30); if (!h.gear || !h.gear.weapon) h.gear = Object.assign(I.starterKit(rr, h.cls, h.lv), h.gear || {}); const L = [];
    for (const [sl, pid] of give[h.cls] || []){ if (!h.gear[sl]) continue; h.gear[sl].rar = 'leg'; h.gear[sl].pw = {id: pid, v: .45}; delete h.gear[sl].unique; if (skill[pid]) L.push(skill[pid]); } h.loadout = L; }
  q.hud.cardOpen = null; q.hud.modal = null; q.hud.welcome = null; { let k = 0; while (q.run && !q.run.result && k++ < 400) q.step(400); const T = g.realm.trip || (g.realm.trip = {}); T.phase = 'home'; T.place = 'hall'; T.party = Object.keys(g.heroes).slice(0, 4); } const run = q.testRun({seed: 41, site: 'palewatch'}); q.setSpeed(0); if (!run) return;
  let k = 0; while (k++ < 8000 && !run.result){ q.step(1); if ((q.view.fx || []).filter(f => f.k === 'pw').length >= 2 && (q.view.nums || []).some(n => n.col === '#f39a48')) break; }
  q.zoom(3, 'run'); await wait(900);`;
const SHOTS = [
  ['card-power', `${HOME} ${STASH} const it = g.stash.find(z => z.pw && z.pw.id === 'sunward'), n = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'paladin'); q.hud.modal = null; q.hud.open({k: 'stash', page: 0}); await wait(200); q.hud.tip({item: it, who: n}); await wait(600);`],
  ['card-ancestral', `const g = q.guild, it = g.stash.find(z => z.pw && z.pw.id === 'hammerecho'), n = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'paladin'); q.hud.tip({item: it, who: n}); await wait(600);`],
  ['card-rests', `const g = q.guild, it = g.stash.find(z => z.pw && z.pw.id === 'viper'); q.hud.tip({item: it, who: 'Brann'}); await wait(600);`],
  ['card-learn', `const g = q.guild, it = g.stash.find(z => z.pw && z.pw.id === 'stormcall'); q.hud.tip({item: it}); await wait(600);`],
  ['forge-roll', `q.hud.cardOpen = null; q.hud.tipOpen = null; q.hud.modal = null; q.hud.open({k: 'forge', tab: 'roll'}); await wait(700);`],
  ['forge-reforge', `const g = q.guild, it = g.stash.find(z => z.rar === 'epi' && z.slot === 'weapon'); q.hud.modal = null; q.hud.open({k: 'forge', tab: 'items'}); q.hud.sel = it.uid; await wait(700);`],
  ['forge-choose', `const g = q.guild, it = g.stash.find(z => z.rar === 'epi' && z.slot === 'weapon'), F = await import('/src/sim/forge.js'), L = F.reforgeable(it), st = F.stewardAffix(it, null); q.hud.sel = it.uid; q.hud.rfA = {key: it.uid, ai: L.find(i => i !== st)}; await wait(700);`],
  ['fight-powers', FIGHT],
  ['fight-powers2', `const run = q.run; let k = 0; q.view.fx = []; q.view.nums = []; while (k++ < 4000 && run && !run.result){ q.step(1); if ((q.view.fx || []).filter(f => f.k === 'pw').length >= 2) break; } await wait(300);`],
  ['fight-powers3', `const run = q.run; let k = 0; q.view.fx = []; q.view.nums = []; while (k++ < 4000 && run && !run.result){ q.step(1); if ((q.view.fx || []).some(f => f.k === 'pw' && ['mend', 'frost', 'storm', 'bell', 'crack'].includes(f.look))) break; } await wait(300);`]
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
    try { const info = await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); try { await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); } catch (e) { throw new Error(String(e.stack)); }
        return q.view && q.view.fx ? (q.view.fx || []).filter(f => f.k === 'pw').map(f => f.look).join(',') + ' / ' + (q.view.nums || []).filter(n => n.col === '#f39a48').map(n => n.n).join(',') : ''; }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok', name.startsWith('fight') ? info : ''); }
    catch (e){ console.log(name, 'error', String(e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10).map(e => e.split('\n').slice(0, 3).join(' | ')));
  await b.close();
})();
