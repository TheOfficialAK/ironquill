// A set's showpiece and its moments (the owner, 24 Dec: "can it also have a showpiece so we know what so great about the
// armour?"; src/view/setshow.js, src/view/setmodel.js).
//   data   every set's suit cast: each of its pieces to be seen on its stand; a set not heard of never shown; an older
//          save's pieces and whole sets never flooding in; one moment for all that has come, the whole set first; none over a
//          fight, a page, a question or time away; none for a piece gone since; each marked once shown; the whole set's
//          numbers never touching the hero's gear, the guild's stash or a die
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
globalThis.Image = globalThis.Image || class { set src(v){} addEventListener(){} };
const FILE = 'src/view/setshow.js', A = 'a set\'s showpiece';
const hudOf = o => Object.assign({mode: 'realm', modal: {k: 'realm'}, note: null}, o);
const cast = (M, id, o) => { const it = M.castSuit(id, o); let r; do r = it.next(); while (!r.done); return r.value; };
/* the pieces of a cast suit too small to be seen (fewer than min pixels) */
export const unseen = (ids, n, min = 12) => { const c = new Array(n).fill(0); for (const p of ids) if (p >= 0 && p < n) c[p]++; return c.map((k, p) => k < min ? p : -1).filter(p => p >= 0); };

export async function data(){ const out = [], bad = (m, f = FILE) => out.push(F('error', A, m, f)), G = await imp('src/sim/guild.js'), M = await imp('src/view/setmodel.js'), SH = await imp(FILE), D = await imp('src/sim/setdata.js'), ST = await imp('src/sim/sets.js'), I = await imp('src/sim/items.js'), { rng } = await imp('src/sim/rng.js');
  for (const id of D.SET_IDS){ const S = D.SETS[id], bust = !S.armour; if (!M.DRESS[id]) bad(`${S.name} has no colours of its own.`, 'src/view/setmodel.js');
    const B = cast(M, id, {yaw: 0, w: 120, h: 146, zoom: bust ? 1.05 : .81, base: bust ? -42 : 15, bust}); for (const p of unseen(B.ids, S.pieces.length)) bad(`${S.name}'s ${S.pieces[p][1]} is not to be seen on its stand.`, 'src/view/setmodel.js'); }
  const g = G.newGuild(), put = (id, p) => { const S = ST.fixSets(g); (S.got[id] || (S.got[id] = [])).push(p); g.stash.push(I.makeSetPiece(rng(p + 3), 60, 0, id, p)); }, none = m => { if (SH.momentOn()) bad(m); SH.playMoment(null); }, some = m => { if (!SH.momentOn()) bad(m); SH.playMoment(null); };
  if (D.SET_IDS.some(id => SH.setKnown(g, id))) bad('A new guild already knows of a set.');
  put('oath', 0); const h = hudOf(); SH.showWatch(h, g, false); none('An older save\'s piece had a moment, as if just found.');
  put('oath', 1); SH.showWatch(h, g, true); none('A moment began over a fight.'); for (const o of [{modal: {k: 'stash'}}, {mode: 'run'}, {mode: 'scene'}, {catchUp: {}}, {ask: {}}, {deciding: true}, {cardOpen: {}}]){ SH.showWatch(hudOf(o), g, false); none(`A moment began over ${Object.keys(o)[0]}.`); }
  const who = Object.keys(g.heroes)[0]; put('slag', 0); ST.fixSets(g).whole = {[`${who}:oath`]: 3}; SH.showWatch(h, g, false); { const Pl = SH.momentNow(); if (!Pl || Pl.k !== 'whole') bad('A whole set did not come before a piece found.'); else if (!Pl.rest.length) bad('What came with the whole set is not named under it.'); } SH.playMoment(null);
  SH.showWatch(h, g, false); none('A moment came twice.'); put('fen', 2); g.stash.pop(); SH.showWatch(h, g, false); none('A piece already gone had its moment.'); put('fen', 1); SH.showWatch(h, g, false); some('A piece found had no moment.');
  const was = JSON.stringify([g.heroes, g.stash]), rnd = Math.random; let dice = 0; Math.random = () => { dice++; return rnd(); }; const C = SH.wholeFor(g, 'oath', who); Math.random = rnd; if (dice || JSON.stringify([g.heroes, g.stash]) !== was) bad('Reckoning the whole set changed the guild.'); if (!(C.B.tough > 0)) bad('The whole set reckons to nothing.');
  await chests(bad, D, I, rng); out.push(F('info', A, `${D.SET_IDS.length} suits cast.`, FILE)); return out; }
/* every set's chest seen on whoever wears it (the owner, 24 Dec: "Yes, show set chests"): drawn front and back, nothing of the
   calling's own chest left over or under it, on every calling at every band, and every other chest as it was */
async function chests(bad, D, I, rng){ const GA = await imp('src/view/gearart.js'), M = await imp('src/view/setmodel.js'), { META } = await imp('src/gfx/atlas-meta.js'), C = await imp('src/sim/classes.js'), at = 'tools/art/setchests430.py';
  for (const id of D.SET_IDS){ const p = D.SETS[id].pieces.findIndex(q => q[0] === 'chest'); if (p < 0) continue; const n = 'hb_set_' + id; for (const k of [n, n + '_bk']) if (!META[k]) bad(`${D.SETS[id].name}'s chest is not drawn (${k}).`, at);
    if (GA.CAPED.has(id) !== / cape\b/.test(M.DRESS[id].p[p])) bad(`${D.SETS[id].name}'s cape on its stand and on a hero do not agree (CAPED).`, 'src/view/gearart.js');
    for (const cls of C.CALLINGS) for (const lv of [8, 40, 80]){ const chest = I.makeSetPiece(rng(p + lv), lv, 0, id, p), L = GA.gearLayers({name: 'Try', cls, lv, gear: {chest}}), body = L.filter(k => chestOf(k)); if (body.join() !== n) bad(`${D.SETS[id].name}'s chest on a ${cls} at level ${lv} is drawn as ${body.join(', ') || 'nothing'}.`, 'src/view/gearart.js'); } }
  for (const cls of C.CALLINGS){ const it = I.makeItem(rng(5), 40, 0, 'epi', {slot: 'chest', cls}); if (it && !it.set && GA.gearLayers({name: 'Try', cls, lv: 40, gear: {chest: it}}).some(k => /hb_set_/.test(k))) bad(`A ${cls}'s plain chest is drawn as a set's.`, 'src/view/gearart.js'); } }
const chestOf = k => /(^|_)h[ab]_/.test(k) || /^hpelt_brute(_harness)?$/.test(k);

export async function canary(){ const ids = new Int8Array(400).fill(-9); ids.fill(0, 0, 40); ids.fill(1, 40, 45); return unseen(ids, 2).join() === '1' && !unseen(ids.fill(1, 40, 90), 2).length; }
