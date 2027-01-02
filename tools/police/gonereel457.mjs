// WHILE YOU WERE GONE (28 Dec, the user: "i like 1, 8, 4, 3"; view/gonereel.js): the reel of what happened while the game was away
//   data   a guild of the corpus away a few days: only what came after he left, the oldest first, no more than GONE.clips, two kinds
//          before three of one; each moment played as it is on the screen ends as it truly ended, about a minute in all; the
//          Company's own contracts and the squads' never staged (the user, 30 Dec and 2 Jan); one that can never end so is left out; making it changes nothing of the guild; nothing happened, nothing offered
// Its canary: a reel that forgets when he left must be caught.
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
import { F, ROOT } from './lib.mjs';
const A = 'while you were gone (457)', imp = f => import(ROOT + '/src/' + f), SAVE = 'tools/savecorpus/iq-m5-290/veteran.json.br';
export async function data(was){
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {}; const out = [], err = (m, f) => out.push(F('error', A, m, f || 'src/view/gonereel.js'));
  const { GONE, GoneReel, goneMark, goneList } = await imp('view/gonereel.js'), { loadGuild } = await imp('sim/save.js'), { snapParty } = await imp('sim/beyond.js'), { DAY } = await imp('sim/realm.js'), { sceneStep, DT } = await imp('sim/run.js');
  const K = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(ROOT, SAVE))).toString()).keys, str = v => typeof v === 'string' ? v : JSON.stringify(v), g = (loadGuild(K['ironquill.guild'] ? str(K['ironquill.guild']) : null, K['ironquill.run'] ? str(K['ironquill.run']) : null) || {}).guild;
  if (!g || !g.heroes) return [F('error', A, 'The corpus\'s guild could not be read: nothing was checked.', SAVE)];
  /* what the sim would have written: an old rescue before he left; then three squads' contracts, a lent hero's day and a run with another guild (told in the feed, never shown: the user, 30 Dec), a rescue, a town that burned (the one raid whose note carries no fight of its own), and two contracts of the Company's (told, never staged: the user, 2 Jan) */
  const names = Object.keys(g.heroes).slice(4, 8), now = g.clock || 0, B = g.realm.beyond || (g.realm.beyond = {n: 0, list: []}), site = k => ({where: k.name, site: k.id, land: {terrain: k.terrain}});
  const { SITES } = await imp('sim/realm.js'), S3 = SITES.filter(s => s.grade === 2 || s.grade === 3).slice(0, 5);
  const note = (at, s, won, more) => { B.n++; B.list = [{id: B.n, kind: 'squad', at, seed: 77 + B.n*13, sub: `The Long Watch at ${s.name}`, party: snapParty(g, names), lv: Math.max(1, ...names.map(n => g.heroes[n].lv || 1)), grade: s.grade, won, ...site(s), ...more}].concat(B.list || []); return B.n; };
  B.list = []; g.realm.bossFights = null; note(now - 3*DAY, S3[0], true, {kind: 'rescue', by: 'village'}); const M = goneMark(g); if (was) M.beyond = -1;
  if (goneList(g, {mark: goneMark(g), log: []}).length) err('A moment is offered though nothing happened while he was away.'); if (goneList(g, {log: []}).length) err('An older report, with no word of when he left, is offered a reel.');
  g.clock = now + 2*DAY; note(now + DAY, S3[1], true); note(now + .5*DAY, S3[2], false); note(now + 1.5*DAY, S3[3], true, {notice: 'urgent'}); note(now + .6*DAY, S3[1], true, {kind: 'lend', rival: 'The Grey Company'}); note(now + .7*DAY, S3[2], true, {kind: 'finder', rival: 'The Grey Company'});
  note(now + .4*DAY, S3[1], true, {kind: 'rescue', by: 'village'}); note(now + 1.2*DAY, S3[2], false, {kind: 'cultraid', night: true, where: 'Millbrook', land: {region: 'vellmarch'}});
  const co = (g.company || {}).members || [], r = {mark: M, log: [{at: now + .2*DAY, who: co, site: S3[4].id, won: true}, {at: now + 1.8*DAY, who: co, site: S3[0].id, won: false}]};
  const before = JSON.stringify(g), L = goneList(g, r); if (L.some(q => q.at < now)) err('Something from before he left is shown as what he missed.');
  if (!L.length || L.length > GONE.clips) err(`${L.length} moments picked of two.`); if (L.some(q => !['rescue', 'cultraid'].includes(q.kind))) err('The Company\'s or a squad\'s contract, a lent hero\'s day or a Party Finder run is shown (the user, 30 Dec: taken out).'); if (L.some((q, i) => i && q.at < L[i - 1].at)) err('The moments are out of order.'); if (new Set(L.map(q => q.kind)).size < 2) err('One kind crowds the other out.');
  const Q = new GoneReel(g, r); let secs = 0; while (Q.left){ const q = Q.L[Q.i]; let n = 0; while (Q.left && !Q.work(1e9) && n++ < 9); const c = Q.take(); if (!c) break; const at = Q.L[Q.i - 1];
    secs += c.time - c.from; if (c.run.tick*DT > c.from + 1) err('A moment does not begin where it is said to.'); if (!c.text || /undefined|null|NaN/.test(c.text + c.sub)) err(`A moment's words: "${c.text}", "${c.sub}".`);
    for (let i = 0; i < GONE.most && !c.run.result; i++) sceneStep(c.run); if (!c.run.result || !at.tries().ok(c.run.result)) err(`${at.text} (${at.sub}) is played to another end than its own.`); }
  if (Q.shown < 2) err(`Only ${Q.shown} of two things could be staged.`); if (secs > 75 || secs < 8*Q.shown) err(`${Math.round(secs)} seconds for ${Q.shown} moments.`); if (JSON.stringify(g) !== before) err('Making the reel changes the guild.');
  { const q = new GoneReel(g, r), T = q.L[0].tries; q.L[0].tries = () => Object.assign({}, T(), {ok: () => false}); const n = q.n; q.work(1e9); if (q.n !== n - 1) err('A moment that never ends as it ended is shown all the same.'); }
  { const q = {clock: 9, heroes: {}, realm: {beyond: {n: 3, list: ['lend', 'finder', 'squad'].map((kind, i) => ({id: i + 1, kind, at: 5, seed: 7, lv: 20, grade: 2, won: true, rival: 'The Grey Company', where: S3[0].name, party: snapParty(g, names), site: S3[0].id}))}}}; if (goneList(q, {mark: {at: 0, boss: 0, beyond: 0}, log: []}).length) err('With only squads\' and lent heroes\' work to tell, a reel is offered.');
    /* nothing of the old staged reels left: no WATCH on their lines, none that plays by itself, no button on a lent hero's card */
    const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), RN = await imp('view/ridenote.js'); for (const k of ['squad', 'lend', 'finder']) if (RN.REEL_SET[k]) err(`A ${k} plays by itself when it comes in.`, 'src/view/ridenote.js REEL_SET');
    if (/onWatchReel/.test(rd('src/main.js') + rd('src/view/hud.js'))) err('The realm feed offers WATCH on a squad\'s contract.', 'src/view/hud.js feedSheet'); if (/WATCH THEM WORK/.test(rd('src/view/groupsheet.js'))) err('A lent hero\'s card offers WATCH THEM WORK.', 'src/view/groupsheet.js'); }
  return out.length ? out.slice(0, 8) : [F('info', A, `${Q.shown} moments of two, ${Math.round(secs)} seconds, each ending as it ended, nothing of the guild changed`, 'src/view/gonereel.js')]; }
export async function canary(){ const R = await data(true); return R.some(f => /before he left/.test(f.text)) ? null : 'A reel that forgets when he left was not caught.'; }
