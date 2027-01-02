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
  { const k = G.newGuild(), S = ST.fixSets(k), W = () => ST.whereOf(k, 'oath', 0); if (!W() || W().k !== 'never') bad('A piece never found is not said so.', 'src/sim/sets.js'); S.got.oath = [0]; if (W().k !== 'gone' || !/no longer has it/.test(W().say)) bad('A piece found and gone, with nothing written down, is not said so.', 'src/sim/sets.js');
    k.stash.push(I.makeSetPiece(rng(3), 60, 0, 'oath', 0)); if (W()) bad('A piece in the stash is not read as held.', 'src/sim/sets.js'); G.sell(k, k.stash[k.stash.length - 1]); if (k.stash.some(i => i.set) ? W() : !/was found before and/.test(W().say)) bad(`A piece sold does not say where it went: ${JSON.stringify(W())}`, 'src/sim/sets.js'); }
  put('oath', 0); const h = hudOf(); SH.showWatch(h, g, false); none('An older save\'s piece had a moment, as if just found.');
  put('oath', 1); SH.showWatch(h, g, true); none('A moment began over a fight.'); for (const o of [{modal: {k: 'stash'}}, {mode: 'run'}, {mode: 'scene'}, {catchUp: {}}, {ask: {}}, {deciding: true}, {cardOpen: {}}]){ SH.showWatch(hudOf(o), g, false); none(`A moment began over ${Object.keys(o)[0]}.`); }
  const who = Object.keys(g.heroes)[0]; put('slag', 0); ST.fixSets(g).whole = {[`${who}:oath`]: 3}; SH.showWatch(h, g, false); { const Pl = SH.momentNow(); if (!Pl || Pl.k !== 'whole') bad('A whole set did not come before a piece found.'); else if (!Pl.rest.length) bad('What came with the whole set is not named under it.'); } SH.playMoment(null);
  SH.showWatch(h, g, false); none('A moment came twice.'); put('fen', 2); g.stash.pop(); SH.showWatch(h, g, false); none('A piece already gone had its moment.'); put('fen', 1); SH.showWatch(h, g, false); some('A piece found had no moment.');
  SH.playMoment({k: 'piece', id: 'fen', p: 1, held: [1], t0: 1}); SH.setMoment(Object.assign(hudOf({modal: {k: 'group'}}), {guild: g}), null, 402, 874, 60); none('A moment stayed over a page opened under it.');
  const was = JSON.stringify([g.heroes, g.stash]), rnd = Math.random; let dice = 0; Math.random = () => { dice++; return rnd(); }; const C = SH.wholeFor(g, 'oath', who); Math.random = rnd; if (dice || JSON.stringify([g.heroes, g.stash]) !== was) bad('Reckoning the whole set changed the guild.'); if (!(C.B.tough > 0)) bad('The whole set reckons to nothing.');
  await worn(bad, D, I, rng); await shields(bad, D, I, rng); out.push(F('info', A, `${D.SET_IDS.length} suits cast.`, FILE)); return out; }
/* every set's armour seen on whoever wears it, from its first piece (the owner, 24 Dec: "Yes, show set chests", "Yes, draw them"): one
   drawing a piece, front and back, on every calling at every band, nothing of the calling's own piece left over or under it; the
   stand's cape and a hero's agree; the stone that glows lies on the chest; and every other piece as it was */
const WORN = {helm: ['hh', /^hh_/], chest: ['hb', /^h[ab]_|^hpelt_brute(_harness)?$/], gloves: ['hgl', /^hgl_/], boots: ['hbt', /^hbt_/]};
async function worn(bad, D, I, rng){ const GA = await imp('src/view/gearart.js'), M = await imp('src/view/setmodel.js'), { META, HERO_ART, SET_GEM } = await imp('src/gfx/atlas-meta.js'), C = await imp('src/sim/classes.js'), art = 'tools/art/setsuits430.py', at = 'src/view/gearart.js';
  for (const id of D.SET_IDS) D.SETS[id].pieces.forEach(([slot, name], p) => { if (!WORN[slot]) return; const [k, of] = WORN[slot], n = k + '_set_' + id;
    for (const q of slot === 'gloves' ? [n] : [n, n + '_bk']) if (!META[q]) bad(`${name} is not drawn (${q}).`, art); if (slot === 'helm' && !HERO_ART.cover[n]) bad(`${name} does not say how much hair it covers.`, art);
    if (slot === 'chest'){ if (GA.CAPED.has(id) !== / cape\b/.test(M.DRESS[id].p[p])) bad(`${D.SETS[id].name}'s cape on its stand and on a hero do not agree (CAPED).`, at);
      const G = SET_GEM[id], m = META[n]; if (G && m && (G[0] < 13 - m[4] || G[0] >= 13 - m[4] + m[2] || G[1] < 34 - m[5] || G[1] >= 34 - m[5] + m[3])) bad(`${name}'s stone glows beside it.`, art); }
    for (const cls of C.CALLINGS) for (const lv of [8, 40, 80]){ const L = GA.gearLayers({name: 'Try', cls, lv, gear: {[slot]: I.makeSetPiece(rng(p + lv), lv, 0, id, p)}}), got = L.filter(q => of.test(q)); if (got.join() !== n) bad(`${name} on a ${cls} at level ${lv} is drawn as ${got.join(', ') || 'nothing'}.`, at); } });
  for (const cls of C.CALLINGS) for (const slot of Object.keys(WORN)){ const it = I.makeItem(rng(5), 40, 0, 'epi', {slot, cls}); if (it && !it.set && GA.gearLayers({name: 'Try', cls, lv: 40, gear: {[slot]: it}}).some(k => /_set_/.test(k))) bad(`A ${cls}'s plain ${slot} is drawn as a set's.`, at); } }

/* a hero in a whole set carries their shield in its colour (the owner, 24 Dec: "Yes, do both"): only a shield, only while the set is
   whole and made for them; its face alone, front and side, and the painted edge behind; the shield itself never touched */
async function shields(bad, D, I, rng){ const NL = await imp('src/view/namelook.js'), FX = await imp('src/view/setfx.js'), C = await imp('src/sim/classes.js'), at = 'src/view/namelook.js', col = h => NL.lookParts(h.gear.offhand || {}, h.name, FX.wholeSetOf(h)).filter(q => q[0] === 'c');
  const sh = I.makeItem(rng(9), 60, 0, 'leg', {slot: 'offhand', kind: 'shield'}), was = JSON.stringify(sh), dress = (cls, id, off) => { const h = {name: 'Try', cls, lv: 60, gear: {offhand: off}}; D.SETS[id].pieces.forEach((q, k) => { h.gear[q[0]] = I.makeSetPiece(rng(k), 60, 0, id, k); }); return h; };
  let n = 0; for (const id of D.SET_IDS) for (const cls of C.CALLINGS){ const h = dress(cls, id, sh); if (FX.wholeSetOf(h) !== id){ if (col(h).length) bad(`A ${cls} the set is not made for carries ${D.SETS[id].name}'s colour.`, at); continue; } n++;
    if (h.gear.offhand === sh && col(h).join() !== 'c' + id) bad(`${D.SETS[id].name} worn whole does not colour a ${cls}'s shield.`, at);
    if (h.gear.offhand === sh && col(Object.assign({}, h, {gear: Object.assign({}, h.gear, {offhand: Object.assign({}, sh, {kind: 'tome'})})})).length) bad('A tome took a shield\'s colour.', at);
    delete h.gear[D.SETS[id].pieces[0][0]]; if (col(h).length) bad(`${D.SETS[id].name} still colours the shield with a piece off.`, at); }
  if (!n) bad('No calling can wear any set whole.', at); if (JSON.stringify(sh) !== was) bad('Colouring a shield changed the piece itself.', at); if (NL.lookParts(sh, 'Try').some(q => q[0] === 'c')) bad('A shield in the stash or on the floor took a set\'s colour.', at);
  const W = 12, H = 14, rim = [178, 134, 50], mark = [250, 240, 214], face = {'': [110, 60, 180], _bk: [104, 74, 52]}; for (const v of ['', '_bk']) for (const id of D.SET_IDS){ const px = new Uint8ClampedArray(W*H*4), put = (x, y, c) => px.set([...c, 255], (y*W + x)*4), get = (x, y) => [...px.subarray((y*W + x)*4, (y*W + x)*4 + 3)].join();
    for (let y = 1; y < 13; y++) for (let x = 1; x < 11; x++) put(x, y, x === 1 || y === 1 || x === 10 || y === 12 ? rim : !v && x === 5 && y > 3 && y < 9 ? mark : face[v].map(q => q + (6 - y)*3)); const f0 = get(3, 5); NL.paint(px, W, H, ['c' + id], 1, 'ho_knight_shield_heater_epi_3' + v);
    if (v ? get(3, 5) !== f0 || get(1, 5) === rim.join() : get(3, 5) === f0 || get(1, 5) !== rim.join() || get(5, 5) !== mark.join()) bad(`${D.SETS[id].name} colours the wrong part of a shield${v ? ' seen from behind' : ''}.`, at); } }

export async function canary(){ const ids = new Int8Array(400).fill(-9); ids.fill(0, 0, 40); ids.fill(1, 40, 45); return unseen(ids, 2).join() === '1' && !unseen(ids.fill(1, 40, 90), 2).length; }
