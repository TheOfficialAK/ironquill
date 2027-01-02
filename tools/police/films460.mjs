// Dungeons that turn (sim/films.js; the user, 29 Dec: "the dungeons itself will visually change based on the scenario right",
// "these are some only right, NOT ALL, otherwise its gonna feel repetitive and rehearsed").
//   data   rare, and never foreseen: most dungeons ordinary over many roads, the waits all different, no place again soon,
//          the same visit always the same, never a squad's, a short-lived site's or below its grade; the summary (time away)
//          opens none; the tips, the guide's page and the offline shell; something to say at every turn of it
//   live   real contracts that turn, played to their end: the place really changes room by room (dry, wet and deep rooms at
//          once), whoever is trapped has an ending, nobody is stuck, and the same contract replays exactly; the chase wakes
//          once the master is down, breaks doorways behind them, leaves nobody on the floor and comes to an end of its own; the
//          hall of sleepers is crossed and left behind, woken or not, with nobody on the floor for it, and replays exactly
import { F } from './lib.mjs';
import fs from 'fs'; import { stubCanvas } from './leave200.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'dungeons that turn', AT = 'src/sim/films.js';
const guild = seed => ({clock: 0, heroes: {}, realm: {seed, films: {n: 0, since: 0, seen: 0, log: [], sites: {}}}});

/* a road of n dungeons, each taken as watched: which of them turned */
export async function road(seed, n, tune){ await imp('src/sim/guild.js'); const X = await imp(AT), {SITES} = await imp('src/sim/realm.js'), {placeWhere} = await imp('src/sim/puzzles.js'), g = guild(seed), pool = SITES.filter(s => !s.dyn && s.grade >= 2 && s.grade <= 6), at = [], WX = ['drip', 'flood', 'fog', null, null];
  const keep = Object.assign({}, X.FILM); Object.assign(X.FILM, tune || {}); const why0 = X.FILMS.water.why; if (tune) X.FILMS.water.why = () => 'rain';
  for (let i = 1; i <= n; i++){ g.clock += 2*1200; const s = pool[(seed*13 + i*7) % pool.length], f = X.filmFor(g, s, seed*7919 + i*31, placeWhere(s), {out: {k: i % 3 ? 'clear' : 'rain', sev: 2}, wx: WX[i % 5], floors: 3});
    X.filmAfter(g, {site: s.id, name: s.name, result: {film: f ? {k: f.k, met: true, turns: f, top: 1} : undefined}}, s); if (f) at.push({i, site: s.id, k: f.k, turn: `${f.from}/${f.end}/${!!f.who}/${f.form || ''}`}); }
  Object.assign(X.FILM, keep); X.FILMS.water.why = why0; return at; }

export async function data(o){ o = o || {}; const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT)); stubCanvas(); if (!globalThis.Image) globalThis.Image = class {}; await imp('src/sim/guild.js');
  const X = await imp(AT), {SITES} = await imp('src/sim/realm.js'), {placeWhere} = await imp('src/sim/puzzles.js'); let turned = 0, all = 0; const gaps = [];
  for (let s = 1; s <= 12; s++){ const A = await road(s, 200, o.tune); turned += A.length; all += 200; A.forEach((a, i) => { if (i) gaps.push(a.i - A[i - 1].i); if (i && a.turn === A[i - 1].turn && a.site === A[i - 1].site) err('Two dungeons running turned the same way in the same place.'); }); }
  if (turned/all > .14) err(`${(100*turned/all).toFixed(1)} dungeons in a hundred turn: most are to stay as they are.`); if (!turned) err('No dungeon ever turns.');
  if (new Set(gaps).size < Math.min(8, gaps.length*.4) || Math.max(...gaps) < 2.5*Math.min(...gaps)) err(`The waits between them can be foreseen (${gaps.slice(0, 12).join(', ')}).`);
  const g = guild(3); g.realm.films.since = 999; const w = {out: {k: 'storm', sev: 4}, wx: 'flood', floors: 3}, hit = [];
  for (const s of SITES) for (let k = 1; k <= 4; k++){ const f = X.filmFor(g, s, k*104729, placeWhere(s), w); if (!f) continue; if (s.dyn || s.grade < X.FILM.minGrade) err(`${s.name} may turn, below its grade or short-lived.`); hit.push([s, k, f]); if (JSON.stringify(f) !== JSON.stringify(X.filmFor(g, s, k*104729, placeWhere(s), w))) err('The same visit does not always turn the same way.'); }
  if (!hit.length) err('Nowhere can turn at all.'); else { const [s, k] = hit[0]; g.realm.films.sites[s.id] = {k: 'water', day: 1, top: 1}; g.clock = 1200*10; if (X.filmFor(g, s, k*104729, placeWhere(s), w)) err('A place turns again within weeks.'); }
  if (X.filmAfter(guild(1), {site: 'x', result: {summary: true, film: {k: 'water', met: true}}})) err('The summary (time away) tells of a dungeon that turned: what cannot be seen does not happen.');
  const TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), D = await imp('src/sim/deeptalk.js'), L = await imp('src/view/lifetalk.js'), SW = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8');
  for (const k of ['filmDungeon', 'filmWater', 'filmTrapped', 'filmChase', 'filmHush', 'filmLamps', 'filmFire']){ const T = TIP.tipOf(k); if (!T || !T.how || !T.forWhat) err(`The tip ${k} has no HOW or no FOR WHAT.`, 'src/view/tips.js'); } if (!HB.HANDBOOK.some(p => p.id === 'turning')) err('No guide page for dungeons that turn.', 'src/view/handbook.js');
  for (const f of [AT, 'src/view/films.js', 'src/sim/filmchase.js', 'src/view/filmchase.js', 'src/view/stoneform.js', 'src/sim/filmhush.js', 'src/view/filmhush.js', 'src/view/hostmeta.js', 'src/sim/filmlamps.js', 'src/view/filmlamps.js', 'src/sim/filmfire.js', 'src/view/filmfire.js', 'assets/film/host.png', 'src/sim/talklines/deep14.js', 'src/sim/talklines/life30.js']) if (!SW.includes(`'${f}'`)) err(`${f} is not in the offline shell.`, 'sw.js');
  const lib = D.library(), n = {}; for (const w of ['sign', 'in', 'wade', 'deep', 'surge', 'who', 'safe', 'gone', 'out', 'drain']){ n[w] = lib.filter(t => t.cond.includes('x.water.' + w)).reduce((a, t) => a + t.lines.length, 0); if (n[w] < 3) err(`Only ${n[w]} conversations for one turn of the water.`, 'src/sim/talklines/deep14.js'); }
  for (const w of ['sign', 'dust', 'stir', 'wake', 'bar', 'struck', 'over']){ const c = lib.filter(t => t.cond.includes('x.chase.' + w)).reduce((a, t) => a + t.lines.length, 0); if (c < 3) err(`Only ${c} conversations for one turn of the chase.`, 'src/sim/talklines/deep14.js'); }
  for (const w of ['sign', 'door', 'over', 'turn', 'sigh', 'wake', 'bar', 'past', 'fell', 'dawn', 'rise', 'gone']){ const c = lib.filter(t => t.cond.includes('x.hush.' + w)).reduce((a, t) => a + t.lines.length, 0); if (c < 3) err(`Only ${c} conversations for one turn of the crossing.`, 'src/sim/talklines/deep14.js'); }
  for (const w of ['sign', 'start', 'hold', 'eyes', 'sink', 'claw', 'fell', 'air', 'stubs', 'blind']){ const c = lib.filter(t => t.cond.includes('x.lamps.' + w)).reduce((a, t) => a + t.lines.length, 0); if (c < 3) err(`Only ${c} conversations for one turn of the lamps.`, 'src/sim/talklines/deep14.js'); }
  for (const w of ['sign', 'start', 'over', 'beam', 'fell', 'ash', 'run', 'rain']){ const c = lib.filter(t => t.cond.includes('x.fire.' + w)).reduce((a, t) => a + t.lines.length, 0); if (c < 3) err(`Only ${c} conversations for one turn of the fire.`, 'src/sim/talklines/deep14.js'); }
  for (const w of ['w.water', 'w.chase', 'w.hush', 'w.lamps', 'w.fire']) if (!L.library().some(t => t.cond.includes(w))) err('Nobody at home ever speaks of it afterwards.', 'src/sim/talklines/life30.js');
  if (!o.tune) out.push(F('info', AREA, `${turned} of ${all} dungeons turned over 12 roads, waits ${Math.min(...gaps)} to ${Math.max(...gaps)}.`, AT)); 
/* a wall broken in a cave has no built stones to copy, and one not painted yet has none for a moment: drawn all the same, never a fault */
  { const V = await imp('src/view/filmchase.js'), W = 40, g = {drawImage(){}}, C = {M: {torn: new Map()}, run: {d: {W}}}; try { for (let c = 0; c < 30; c++) for (const up of [true, false]){ C.M.torn.set(3*W + c, c/30); V.tornWall(g, C, c, 3, 0, 0, null, up); } } catch (e) { err('a wall broken with no stone of its own to copy stops the frame: ' + e.message, 'src/view/filmchase.js'); } }
  return out; }

export async function live(o){ o = o || {}; const out = [], err = t => out.push(F('error', AREA, t, AT)); await imp('src/sim/guild.js'); const X = await imp(AT), {newRun, step} = await imp('src/sim/run.js'), {SITES} = await imp('src/sim/realm.js'), {placeWhere} = await imp('src/sim/puzzles.js'), {realOpts} = await imp('tools/realopts.mjs');
  const g = guild(7), P = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']], pool = SITES.filter(s => !s.dyn && s.grade >= 2 && s.grade <= 4); g.realm.films.since = 999; let n = 0;
  for (let s = 1; s < 4000 && n < (o.n || 2); s++){ const site = pool[(s*7) % pool.length], seed = s*7919 + 3, film = X.filmFor(g, site, seed, placeWhere(site), {out: {k: 'storm', sev: 4}, wx: 'flood', floors: 2}); if (!film || film.k !== 'water' || (n ? !!film.who : !film.who)) continue; n++; if (o.still) film.rate = .01;
    const mk = () => newRun(Object.assign(realOpts(site, seed, 9), {seed, floors: 1, party: P.map(([name, cls]) => ({name, cls, lv: site.level})), film, site: site.id})), a = mk(), b = mk(); let mixed = false, i = 0;
    while (!a.result && i < 180000){ step(a); if (i++ < 24000) step(b); if (i === 24000){ const sig = r => r.heroes.map(h => [h.x, h.y, h.hp].map(v => v.toFixed(4))).join('|') + r.slain; if (sig(a) !== sig(b)) err(`${site.name}: the same contract did not replay the same.`); }
      if (!mixed && i % 100 === 0 && a.flm && a.flm.t0 != null){ const L = X.waterLevel(a), z = Object.values(a.flm.rooms || {}), d = (a.d.rooms || []).map(r => X.depthAt(a, r.x + r.w/2, r.y + r.h/2)); if (d.some(v => v > .5) && d.some(v => v <= 0)) mixed = true; } }
    if (!a.result){ err(`${site.name}: the contract never ended.`); continue; } const M = a.result.film; if (!M || !M.met){ err(`${site.name}: it never turned.`); continue; } if (!mixed) err(`${site.name}: no moment with one room deep and another dry: the place does not change room by room.`);
    if (film.who && !(M.saved || M.swept || M.who)) err(`${site.name}: whoever was trapped has no ending.`); }
  if (!n) err('No contract could be made to turn.'); if (o.still) return out;
  let c = 0, tries = 0; for (let s = 1; s < 4000 && !c; s++){ const site = pool[(s*7) % pool.length], seed = s*7919 + 3, film = X.filmFor(g, site, seed, placeWhere(site), {out: {k: 'clear', sev: 1}, wx: null, floors: 2}); if (!film || film.k !== 'chase' || tries++ > 4) continue;
    const mk = () => newRun(Object.assign(realOpts(site, seed, 9), {seed, floors: 1, party: P.map(([name, cls]) => ({name, cls, lv: site.level})), film, site: site.id})), a = mk(), b = mk(), sig = r => r.heroes.map(h => [h.x, h.y, h.hp].map(v => v.toFixed(4))).join('|') + r.slain; let i = 0, out0 = 0, least = 1;
    while (!a.result && i++ < 180000){ step(a); step(b); if (a.flm && a.flm.ph === 'out'){ out0 = out0 || a.t; for (const h of a.heroes) least = Math.min(least, h.hp/h.maxHp); if (a.t - out0 > 900){ err(`${site.name}: still running for the way out after a quarter of an hour.`); break; } } }
    if (!a.result){ err(`${site.name}: the chase never ended.`); continue; } if (sig(a) !== sig(b)) err(`${site.name}: the same chase did not replay the same.`); if (!a.result.won) continue;      /* (the master may win: then nothing wakes, and another is played) */ c++;
    const M = a.result.film, F = a.flm; if (!M || !M.met || !F.over){ err(`${site.name}: the master fell and nothing came of it.`); continue; } if (!F.mouths.some(m => m.state && m.state !== 'clear')) err(`${site.name}: it came through and left every doorway whole: the place does not change.`); if (a.heroes.some(h => h.downed) || least <= 0) err(`${site.name}: the chase put somebody on the floor.`); }
  if (!c) err('No contract could be made into a chase.');
  let m = 0; for (let s = 1; s < 60 && !m; s++){ const site = pool[(s*7) % pool.length], seed = s*7919 + 3, film = {k: 'hush', why: 'host', end: ['dawn', 'rise', 'gone'][s % 3], n: s % 3}; if (!X.FILMS.hush.why(placeWhere(site), {wx: null, floors: 2})) continue;
    const mk = () => newRun(Object.assign(realOpts(site, seed, 9), {seed, floors: 1, party: P.map(([name, cls]) => ({name, cls, lv: site.level})), film, site: site.id})), a = mk(); if (!a.flm) continue; const b = mk(), sig = r => r.heroes.map(h => [h.x, h.y, h.hp].map(v => v.toFixed(4))).join('|') + r.slain; let i = 0, past = false;
    while (!a.result && i++ < 180000){ step(a); step(b); if (!past && a.flm.ph === 'past'){ past = true; if (a.heroes.some(h => h.downed)) err(`${site.name}: the crossing put somebody on the floor.`); } }
    if (!a.result){ err(`${site.name}: the crossing never ended.`); continue; } if (sig(a) !== sig(b)) err(`${site.name}: the same crossing did not replay the same.`); m++; if (!past || !a.result.film || !a.result.film.met) err(`${site.name}: the hall was never crossed.`); }
  if (!m) err('No contract could be made into a crossing.');
  let q = 0; for (let s = 1; s < 60 && !q; s++){ const site = pool[(s*7) % pool.length], seed = s*7919 + 3; if (!X.FILMS.lamps.why(placeWhere(site), {wx: null, floors: 2})) continue; const film = {k: 'lamps', why: 'damp', end: ['air', 'stubs', 'blind'][s % 3], n: s % 3, at: 12};
    const mk = () => newRun(Object.assign(realOpts(site, seed, 9), {seed, floors: 1, party: P.map(([name, cls]) => ({name, cls, lv: site.level})), film, site: site.id})), a = mk(); if (!a.flm) continue; const b = mk(), sig = r => r.heroes.map(h => [h.x, h.y, h.hp].map(v => v.toFixed(4))).join('|') + r.slain; let i = 0;
    while (!a.result && i++ < 180000){ step(a); step(b); } if (!a.result){ err(`${site.name}: with the lamps out the contract never ended.`); continue; } if (sig(a) !== sig(b)) err(`${site.name}: the same dark did not replay the same.`); if (!a.result.won) continue; q++;
    if (!a.result.film || !a.result.film.met || a.flm.lamps.length < 8) err(`${site.name}: no row of lamps went out: the place does not change.`); if (a.flm.hits > 2) err(`${site.name}: the dark hurt them more than twice.`); }
  if (!q) err('No contract could be made to lose its lamps.');
  let b0 = 0; for (let s = 1; s < 90 && b0 < 2; s++){ const site = pool[(s*7) % pool.length], seed = s*7919 + 3, why = X.FILMS.fire.why(placeWhere(site), {wx: null, floors: 2}); if (!why) continue; const film = {k: 'fire', why, end: ['ash', 'run', 'rain'][s % 3], n: s % 3, at: 0};
    const mk = () => newRun(Object.assign(realOpts(site, seed, 9), {seed, floors: 1, party: P.map(([name, cls]) => ({name, cls, lv: site.level})), film, site: site.id})), a = mk(); if (!a.flm) continue; const b = mk(), sig = r => r.heroes.map(h => [h.x, h.y, h.hp].map(v => v.toFixed(4))).join('|') + r.slain; let i = 0, F = a.flm;
    while (!a.result && i++ < 180000){ step(a); step(b); } if (!a.result){ err(`${site.name}: with the place on fire the contract never ended.`); continue; } if (sig(a) !== sig(b)) err(`${site.name}: the same fire did not replay the same.`); if (!a.result.won) continue; b0++;
    if (!a.result.film || !a.result.film.met || F.dk < F.far*.6) err(`${site.name}: the fire never went through the place: it does not change.`); if (F.hits > 2) err(`${site.name}: the roof came down on them more than twice.`); }
  if (!b0) err('No contract could be made to catch fire.'); return out; }

export async function canary(){ return (await data({tune: {wait: [0, 0], first: [0, 0], p: 1, place: 0}})).concat(await live({n: 1, still: true})); }
