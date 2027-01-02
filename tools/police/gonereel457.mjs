// WHILE YOU WERE GONE (28 Dec, the user: "i like 1, 8, 4, 3"; view/gonereel.js): the reel of what happened while the game was away
//   data   a guild of the corpus away a few days: only what came after he left, the oldest first, no more than GONE.clips, two kinds
//          before three of one; each moment played as it is on the screen ends as it truly ended, about a minute in all, a contract in
//          that dungeon's own halls (the coordinator, 28 Dec: a catacomb never in the woods), every kind of place's halls sound; one that can never end so is left out; making it changes nothing of the guild; nothing happened, nothing offered
// Its canary: a reel that forgets when he left must be caught.
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
import { F, ROOT } from './lib.mjs';
const A = 'while you were gone (457)', imp = f => import(ROOT + '/src/' + f), SAVE = 'tools/savecorpus/iq-m5-290/veteran.json.br';
export async function data(was){
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {}; const out = [], err = (m, f) => out.push(F('error', A, m, f || 'src/view/gonereel.js'));
  const { GONE, GoneReel, goneMark, goneList } = await imp('view/gonereel.js'), { loadGuild } = await imp('sim/save.js'), { snapParty } = await imp('sim/beyond.js'), { DAY } = await imp('sim/realm.js'), { sceneStep, DT } = await imp('sim/run.js');
  const K = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(ROOT, SAVE))).toString()).keys, str = v => typeof v === 'string' ? v : JSON.stringify(v), g = (loadGuild(K['ironquill.guild'] ? str(K['ironquill.guild']) : null, K['ironquill.run'] ? str(K['ironquill.run']) : null) || {}).guild;
  if (!g || !g.heroes) return [F('error', A, 'The corpus\'s guild could not be read: nothing was checked.', SAVE)];
  /* what the sim would have written: old work before he left, then three squads' contracts and two of the Company's */
  const names = Object.keys(g.heroes).slice(4, 8), now = g.clock || 0, B = g.realm.beyond || (g.realm.beyond = {n: 0, list: []}), site = k => ({where: k.name, site: k.id, land: {terrain: k.terrain}});
  const { SITES } = await imp('sim/realm.js'), S3 = SITES.filter(s => s.grade === 2 || s.grade === 3).slice(0, 5);
  const note = (at, s, won) => { B.n++; B.list = [{id: B.n, kind: 'squad', at, seed: 77 + B.n*13, sub: `The Long Watch at ${s.name}`, party: snapParty(g, names), lv: Math.max(1, ...names.map(n => g.heroes[n].lv || 1)), grade: s.grade, won, ...site(s)}].concat(B.list || []); return B.n; };
  B.list = []; g.realm.bossFights = null; note(now - 3*DAY, S3[0], true); B.list[0].notice = 'urgent'; const M = goneMark(g); if (was) M.beyond = -1;
  if (goneList(g, {mark: goneMark(g), log: []}).length) err('A moment is offered though nothing happened while he was away.'); if (goneList(g, {log: []}).length) err('An older report, with no word of when he left, is offered a reel.');
  g.clock = now + 2*DAY; note(now + DAY, S3[1], true); note(now + .5*DAY, S3[2], false); note(now + 1.5*DAY, S3[3], true);
  const co = (g.company || {}).members || [], r = {mark: M, log: [{at: now + .2*DAY, who: co, site: S3[4].id, won: true}, {at: now + 1.8*DAY, who: co, site: S3[0].id, won: false}]};
  const before = JSON.stringify(g), L = goneList(g, r); if (L.some(q => q.at < now)) err('Something from before he left is shown as what he missed.');
  if (!L.length || L.length > GONE.clips) err(`${L.length} moments picked of five.`); if (L.some((q, i) => i && q.at < L[i - 1].at)) err('The moments are out of order.'); if (new Set(L.map(q => q.kind)).size < 2) err('One kind crowds the other out.');
  const Q = new GoneReel(g, r); let secs = 0; while (Q.left){ const q = Q.L[Q.i]; let n = 0; while (Q.left && !Q.work(1e9) && n++ < 9); const c = Q.take(); if (!c) break; const at = Q.L[Q.i - 1];
    secs += c.time - c.from; if (c.run.tick*DT > c.from + 1) err('A moment does not begin where it is said to.'); { const W = c.run.d.where, s = SITES.find(q => q.name === c.text); if ((at.kind === 'work' || at.kind === 'company') && (c.o.map !== 'delve' || !W || !s || W.id !== s.id)) err(`${c.text} is not staged in its own halls.`, 'src/view/workreel.js'); } if (!c.text || /undefined|null|NaN/.test(c.text + c.sub)) err(`A moment's words: "${c.text}", "${c.sub}".`);
    for (let i = 0; i < GONE.most && !c.run.result; i++) sceneStep(c.run); if (!c.run.result || !at.tries().ok(c.run.result)) err(`${at.text} (${at.sub}) is played to another end than its own.`); }
  if (Q.shown < 3) err(`Only ${Q.shown} of five things could be staged.`); if (secs > 75 || secs < 8*Q.shown) err(`${Math.round(secs)} seconds for ${Q.shown} moments.`); if (JSON.stringify(g) !== before) err('Making the reel changes the guild.');
  { const q = new GoneReel(g, r), T = q.L[0].tries; q.L[0].tries = () => Object.assign({}, T(), {ok: () => false}); const n = q.n; q.work(1e9); if (q.n !== n - 1) err('A moment that never ends as it ended is shown all the same.'); }
  { const q = {clock: 9, heroes: {}, realm: {beyond: {n: 1, list: [{id: 1, kind: 'lend', at: 5, seed: 7, lv: 20, grade: 2, won: true, rival: 'The Grey Company', party: snapParty(g, names), site: S3[0].id}]}}}, R = new GoneReel(q, {mark: {at: 0, boss: 0, beyond: 0}, log: []}); R.work(1e9); const c = R.take(); if (!c || c.text !== S3[0].name) err('A lent hero\'s day, kept by its dungeon\'s id alone, is left out.'); }
  { const { buildArea } = await imp('sim/scene.js'), { placeWhere } = await imp('sim/puzzles.js'); for (const [i, s] of SITES.entries()) for (const part of i % 5 ? [] : ['way', 'lair', 'haul']){ const d = buildArea(i*31 + 7, 'delve', {part, where: placeWhere(s), grade: s.grade}), at = p => Math.floor(p[1])*d.W + Math.floor(p[0]), S = d.spots, seen = new Uint8Array(d.W*d.H), q = [at(S.start)]; seen[q[0]] = 1;
      while (q.length){ const c = q.pop(); for (const n of [c + 1, c - 1, c + d.W, c - d.W]) if (!seen[n] && d.tiles[n] === 1 && !d.block[n]){ seen[n] = 1; q.push(n); } }
      for (const p of [S.start, S.end, S.mid, S.set, S.north, S.south, ...S.file, ...S.cover]) if (!seen[at(p)]){ err(`${s.name}'s ${part}: a place people are put cannot be walked to.`, 'src/sim/delvemap.js'); break; } if (S.cover.length < 4) err(`${s.name}'s ${part}: no room for its monsters.`, 'src/sim/delvemap.js'); } }
  return out.length ? out.slice(0, 8) : [F('info', A, `${Q.shown} moments of five, ${Math.round(secs)} seconds, each ending as it ended, nothing of the guild changed`, 'src/view/gonereel.js')]; }
export async function canary(){ const R = await data(true); return R.some(f => /before he left/.test(f.text)) ? null : 'A reel that forgets when he left was not caught.'; }
