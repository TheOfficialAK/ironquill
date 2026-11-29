// Checks for iq-m5-353: the Armoury Plan's southern part, G10 to G18 (docs/designs/gear-design.html, signed off 15 Nov).
//   data   every new set's power, every southern unique's power and the guilds' arms are played somewhere in the fight
//          (src/sim/armouryfx.js or src/sim/run.js); every named epic, masterwork and unique has its own art (the hand's
//          layer or the worn layers, an icon and a floor sprite); every one has a tip with a HOW; the beast sets have
//          a part for each of their pieces; no new name is used twice
//   sim    replace, never add: a named piece and a masterwork stand in the place of the find they replace, the same for
//          the same seed; a renowned piece the guild holds is never made again; a beast's part makes its piece once
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const A = 'the Armoury Plan, the south';

/* the power kinds that must be played somewhere; kinds: a map {kind: where it came from} */
export function unplayed(kinds, src){ const out = [];
  for (const [k, from] of Object.entries(kinds)){ const re = new RegExp(`\\b(pk|pw|K\\([^)]*)\\W*${k}\\b|'${k}'|\\.${k}\\b`); if (!re.test(src)) out.push([k, from]); }
  return out; }

export async function data(){
  const out = [], G = await imp('src/sim/guild.js'), D = await imp('src/sim/setdata.js'), U = await imp('src/sim/uniquedata.js'), RN = await imp('src/sim/renowned.js');
  const M = (await imp('src/gfx/atlas-meta.js')).META, T = await imp('src/view/tips.js'), S = await imp('src/sim/sets.js');
  void G;
  const src = read('src/sim/armouryfx.js') + read('src/sim/run.js'), kinds = {};
  for (const id of D.SET_IDS){ const P = D.SET_POWERS[D.SETS[id].power]; if (P && P[3]) kinds[P[3]] = D.SETS[id].name; }
  for (const id of U.UQ_IDS){ const P = U.UQ_POWERS['u_' + id]; if (P && P[3]) kinds[P[3]] = U.UNIQUES[id][0]; }
  for (const P of Object.values(U.ARMS_POWER)) kinds[P[3]] = P[0];
  for (const [k, from] of unplayed(kinds, src)) out.push(F('error', A, `${from}'s power (${k}) is played nowhere in the fight.`, 'src/sim/armouryfx.js'));
  // art: each renowned piece and unique its own
  const has = n => !!M[n], any = re => Object.keys(M).some(n => re.test(n));
  for (const id of RN.NAMED_IDS.concat(RN.MW_IDS)){ const R = RN.NAMED[id] || RN.MASTERWORKS[id];
    if (!any(new RegExp(`_n_${id}(_|$)`))) out.push(F('error', A, `${R.name} has no art of its own.`, 'tools/art/armoury353.py')); }
  for (const id of U.UQ_IDS){ const N = U.UNIQUES[id][0];
    if (!any(new RegExp(`_u_${id}(_|$)`)) && !has('ic_u_' + id)) out.push(F('error', A, `${N} has no art of its own.`, 'tools/art/armoury353.py')); }
  // tips with a HOW
  const tipOf = T.tipOf || (k => T.TIPS && T.TIPS[k]);
  for (const k of ['namedEpic', 'masterwork', 'beastcraft', 'riftSet', 'rivalArms', 'greatHunt', 'uniquePiece']){ const t = tipOf(k); if (!t) out.push(F('error', A, `no tip for ${k}.`, 'src/sim/armourytips.js')); else if (!t.how) out.push(F('error', A, `the tip for ${k} has no HOW.`, 'src/sim/armourytips.js')); }
  // the beast sets: a part for every piece
  for (const id of D.SET_IDS){ const Z = D.SETS[id]; if (Z.src !== 'beast') continue;
    for (const p of Z.pieces){ if (!p[3] || !S.PART[p[3]]) out.push(F('error', A, `${p[1]} of ${Z.name} has no beast's part to make it.`, 'src/sim/setdata.js'));
      else if (!S.craftOf(p[3])) out.push(F('error', A, `${S.PART[p[3]]} makes nothing.`, 'src/sim/sets.js')); } }
  // no name twice across the new tables
  const seen = new Map(), note = (n, w) => { const k = String(n).toLowerCase(); if (seen.has(k)) out.push(F('error', A, `"${n}" is used twice (${seen.get(k)} and ${w}).`, 'src/sim/renowned.js')); else seen.set(k, w); };
  for (const id of RN.NAMED_IDS) note(RN.NAMED[id].name, 'a named epic'); for (const id of RN.MW_IDS) note(RN.MASTERWORKS[id].name, 'a masterwork');
  for (const id of U.UQ_IDS) note(U.UNIQUES[id][0], 'a unique');
  for (const id of D.SET_IDS){ note(D.SETS[id].name, 'a set'); for (const p of D.SETS[id].pieces) note(p[1], 'a set piece'); }
  return out;
}

export async function sim(){
  const out = [], G = await imp('src/sim/guild.js'), RP = await imp('src/sim/renownplay.js'), RN = await imp('src/sim/renowned.js'), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js'), S = await imp('src/sim/sets.js'), R = await imp('src/sim/realm.js');
  // a named piece the same for the same seed, and never planned once held
  const site = R.SITES.find(s => RN.NAMED_AT[s.id]); if (!site) return [F('error', A, 'no site holds a named piece: the check cannot set up.', 'src/sim/renowned.js')];
  const g = G.newGuild(); let plan = null, seed = 0;
  for (seed = 1; seed < 400 && !plan; seed++) plan = RP.planNamed(g, site, seed);
  if (!plan) out.push(F('error', A, `${site.name}'s master never offered its piece in 400 visits.`, 'src/sim/renownplay.js'));
  else { const a = RP.namedPiece(plan, seed, 30, 0, []), b = RP.namedPiece(plan, seed, 30, 0, []);
    if (!a || a.name !== b.name || a.power !== b.power) out.push(F('error', A, 'a named piece is not the same for the same seed.', 'src/sim/renownplay.js'));
    else { (g.stash || (g.stash = [])).push(a); if (RP.planNamed(g, site, seed)) out.push(F('error', A, `${a.name} is offered again while the guild holds it.`, 'src/sim/renownplay.js')); } }
  // a masterwork stands in the place of the epic it replaces, never beside it
  let swapped = 0, kept = 0; const region = Object.keys(RN.MW_REGION)[0];
  for (let i = 0; i < 300; i++){ const it = I.makeItem(Rg.rng(Rg.hashSeed('mw353', i)), 30, 0, 'epi'); if (it.unique || it.set) continue; const m = RP.mwSwap(it, region, 4, [], i);
    if (m === it) kept++; else { swapped++; if (!m.mw || m.id !== it.id || m.power !== it.power) out.push(F('error', A, 'a masterwork does not take the place of the find it replaces.', 'src/sim/renownplay.js')); } }
  if (!swapped) out.push(F('error', A, 'no epic find ever became a masterwork in 300 tries.', 'src/sim/renownplay.js'));
  else if (swapped > kept/3) out.push(F('warn', A, `${swapped} of ${swapped + kept} epics became masterworks: rarer than that is meant.`, 'src/sim/renowned.js'));
  // a beast's part makes its piece once
  const g2 = G.newGuild(), kind = Object.keys(S.PART)[0];
  g2.rooms = Object.assign({}, g2.rooms, {forge: 1}); g2.materials = Object.assign({}, g2.materials, {ember: 9, scrap: 99}); g2.gold = 1e7;
  S.beastPart(g2, kind); const n0 = (g2.stash || []).length, r1 = S.craftPiece(g2, kind, 'you'), r2 = S.craftPiece(g2, kind, 'you');
  if ((g2.stash || []).length !== n0 + 1) out.push(F('error', A, `one part of ${kind} made ${(g2.stash || []).length - n0} pieces (${r1} / ${r2}).`, 'src/sim/sets.js'));
  return out;
}

/* the canary: a power kind nobody plays must be caught */
export function canary(){ return unplayed({noSuchKind353: 'a made-up set'}, read('src/sim/armouryfx.js')).length === 1; }
