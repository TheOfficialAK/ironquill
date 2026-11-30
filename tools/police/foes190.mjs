// Checks for the epic quests' foes and puzzles (E4; docs/designs/epic-quests.md, "The monster builder"):
//   data  the four families (crag, lightless, blight, rimeborn): a trick the fight knows (sim/epicfoes.js), costed (x),
//         words with a HOW, forms to come back in, a look in the atlas for every role, a character in a fight (tactics
//         FAM_STYLE), each family move drawn (FOE_FX), never bred at a realm site nor asked for by the end game; the four
//         great beasts: specs in the boss shape on the warden frame, a great form of their own in the atlas (never a
//         regular sprite), their own moves played and drawn, tips; the four settings (epic, walls built, words); the ten
//         puzzle kinds: solvable by two callings or more, three variants and more with plain words, set only in their own
//         settings (planned for every realm site: none of them), a trek staging that is never a hard block; the epics'
//         roster from the given families only
//   live  real runs in each epic setting with its great beast at the bottom finish (no hang), each family's trick and
//         each beast's own moves seen in the chronicle at least once across them
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const FAMS = ['crag', 'lightless', 'blight', 'rimeborn'], SETS = ['karrow', 'rimeice', 'weald', 'fells'];
const KINDS = ['cairns', 'snowbridge', 'lampscript', 'relight', 'lightwell', 'cagelift', 'singing', 'roots', 'bellwheel', 'icecross'];
const AT = 'src/sim/monsters.js';

export async function data(){
  const out = [], M = await imp(AT), ST = await imp('src/sim/settings.js'), Z = await imp('src/sim/puzzles.js'), EF = await imp('src/sim/epicfoes.js'), Re = await imp('src/sim/realm.js');
  const { META } = await imp('src/gfx/atlas-meta.js'), RD = await imp('src/view/rigdata.js'), TI = await imp('src/view/tips.js'), FX = (await imp('src/view/foefx.js')).FOE_FX, TA = await imp('src/sim/tactics.js'), WA = await imp('src/view/wallart.js');
  const { rng } = await imp('src/sim/rng.js');
  for (const f of FAMS){ const Fm = M.FAMILIES[f];
    if (!Fm){ out.push(F('error', 'epic foes', `The family ${f} is missing.`, AT)); continue; }
    if (!Fm.epic) out.push(F('error', 'epic foes', `The family ${f} is not kept to the epics (epic: true).`, AT));
    if (!EF.EPIC_TRAITS.has(Fm.trait)) out.push(F('error', 'epic foes', `The family ${f}'s trick (${Fm.trait}) is not one the fight plays.`, 'src/sim/epicfoes.js'));
    if (!(Fm.x >= 1 && Fm.x <= 1.2)) out.push(F('error', 'epic foes', `The family ${f}'s trick is not costed (x ${Fm.x}).`, AT + ' FAMILIES'));
    if (!Fm.what || !Fm.how) out.push(F('error', 'epic foes', `The family ${f} has no words for its tip.`, AT));
    const T = TI.tipOf('fam:' + f); if (!T || !T.how) out.push(F('error', 'tips', `The family ${f}'s tip has no HOW.`, 'src/view/tips.js'));
    const Tt = TI.tipOf('trait:' + Fm.trait); if (!Tt || !Tt.how) out.push(F('error', 'tips', `The trick ${Fm.trait} has no tip with a HOW.`, 'src/sim/epicfoes.js EPIC_TIPS'));
    if (!M.FORMS[f] || M.FORMS[f].length < 4) out.push(F('error', 'epic foes', `A named ${f} has no forms to come back in.`, AT + ' FORMS'));
    if (!TA.FAM_STYLE[f]) out.push(F('error', 'epic foes', `The family ${f} has no character in a fight.`, 'src/sim/tactics.js FAM_STYLE'));
    if (!M.MASTER_MOVES[f]) out.push(F('error', 'epic foes', `The family ${f} has no master move.`, AT + ' MASTER_MOVES'));
    for (const key of ['lash', 'burst', 'mend', 'call']) if (!FX[f + '_' + key]) out.push(F('error', 'foe fx', `The ${f} move ${key} has no look (FOE_FX ${f}_${key}).`, 'src/view/foefx.js'));
    for (const role of M.ROLES){ const looks = (M.ROLEBODY[f] || {})[role]; if (!looks || !looks.length){ out.push(F('error', 'epic foes', `No ${f} can be a ${role}.`, AT + ' ROLEBODY')); continue; }
      for (const look of looks) for (let head = 0; head < 3; head++){ for (const n of M.layersFor({fam: f, look, role, el: 'physical', head})) if (!META[n]) out.push(F('error', 'epic foes', `The ${f} ${role} (${look}) asks for "${n}", not in the atlas.`, 'tools/art/epic190.py'));
        const L = M.layersFor({fam: f, look, role, el: 'physical', head}); if (L.length === 1 && /^m[qcs]_/.test(L[0]) && !RD.CROWN_AT[L[0]]) out.push(F('warn', 'epic foes', `A champion ${look} has no place for its crown.`, 'src/view/rigdata.js CROWN_AT'));
        const nm = M.monName({fam: f, look, role, el: 'physical'}); if (!nm || /undefined/.test(nm)) out.push(F('error', 'epic foes', `The ${f} ${role} (${look}) has no name.`, AT + ' NOUN')); } } }
  // never at a realm site, never asked for by the end game
  for (const s of Re.SITES.filter(q => !q.north)){      /* (freed into the north's ordinary dungeons, the north design's N-families, M6.8) */ const fams = ST.famsOf(s); for (const f of FAMS) if (fams.includes(f)) out.push(F('error', 'epic foes', `${s.name} breeds the epic family ${f}.`, 'src/sim/settings.js')); }
  { const E = await imp('src/sim/endgame.js'), g = {bestiary: {kills: {}, roles: {}, done: {}}}; for (const f of Object.keys(M.FAMILIES)) if (!M.FAMILIES[f].epic){ g.bestiary.kills[f] = 99999; g.bestiary.roles[f] = M.ROLES.slice(); g.bestiary.done[f] = true; }
    if (!E.bestiaryMark(g).met) out.push(F('error', 'epic foes', 'The end game\'s Bestiary mark asks for the epic families.', 'src/sim/endgame.js bestiaryMark')); }
  // the great beasts
  for (const [id, G] of Object.entries(M.GREAT_BEASTS)){ const sp = M.greatBeastSpec(id, 60);
    if (!sp || sp.kind !== 'boss' || sp.frame !== 'warden') out.push(F('error', 'great beasts', `${id} is not a boss on the warden frame.`, AT + ' greatBeastSpec'));
    if (!sp.layers.length || !META[sp.layers[0]] || /^m[qcbs]_/.test(sp.layers[0])) out.push(F('error', 'great beasts', `${id} is not drawn in a great form of its own (${sp.layers.join(', ')}).`, 'tools/art/epic190.py'));
    if (!sp.move || !M.LT_MOVES[sp.move.key]) out.push(F('error', 'great beasts', `${id} carries no master move the fight plays.`, AT + ' GREAT_BEASTS'));
    for (const k of M.FRAME_MOVES[sp.frame]) if (!sp.moves[k]) out.push(F('error', 'great beasts', `${id} has no name for its ${k} move.`, AT));
    if (!sp.own || sp.own.length < 2) out.push(F('error', 'great beasts', `${id} has fewer than two moves of its own.`, AT + ' GREAT_BEASTS'));
    for (const o of sp.own || []) if (!['thorns', 'gust', 'whiteout'].includes(o.key) && !FX[id + '_' + o.key] && !['dive'].includes(o.key)) out.push(F('warn', 'foe fx', `${id}'s ${o.name} has no look of its own (FOE_FX ${id}_${o.key}).`, 'src/view/foefx.js'));
    if (!(sp.k > .8 && sp.k <= 1)) out.push(F('error', 'great beasts', `${id}'s strength factor ${sp.k} is outside the frame's tuning.`, AT));
    const T = TI.tipOf('great:' + id); if (!T || !T.how) out.push(F('error', 'tips', `The great beast ${id} has no tip with a HOW.`, 'src/view/tips.js')); }
  if (M.GREAT_BEASTS.gnawer.own.length <= Math.max(...Object.entries(M.GREAT_BEASTS).filter(([k]) => k !== 'gnawer').map(([, G]) => G.own.length))) out.push(F('warn', 'great beasts', 'The Gnawer (the pilot\'s master) is not the richest of the four.', AT));
  // the settings
  for (const k of SETS){ const S = ST.SETTINGS[k]; if (!S){ out.push(F('error', 'epic settings', `The setting ${k} is missing.`, 'src/sim/settings.js')); continue; }
    if (!S.epic) out.push(F('error', 'epic settings', `The setting ${k} is not kept to the epics.`, 'src/sim/settings.js'));
    if (!S.what || !S.how || !S.fams.every(f => M.FAMILIES[f])) out.push(F('error', 'epic settings', `The setting ${k} has no words or a family not known.`, 'src/sim/settings.js'));
    if (!WA.wallStyle({set: k, kind: S.kind, terrain: 'peaks'}, null)) out.push(F('error', 'epic settings', `The setting ${k}'s walls are not built (view/wallart.js).`, 'src/view/wallart.js')); }
  // the puzzles
  const kindsOf = new Set(SETS.map(k => ST.SETTINGS[k] && ST.SETTINGS[k].kind));
  for (const k of KINDS){ const P = Z.PUZZLES[k]; if (!P){ out.push(F('error', 'epic puzzles', `The puzzle ${k} is missing.`, 'src/sim/puzzles.js')); continue; }
    const calls = new Set([...P.best, ...P.also]); if (calls.size < 2) out.push(F('error', 'epic puzzles', `${k} is solvable by fewer than two callings.`, 'src/sim/puzzles.js'));
    if (Object.keys(P.variants).length < 3) out.push(F('error', 'epic puzzles', `${k} has fewer than three variants.`, 'src/sim/puzzles.js'));
    if (!P.only || !P.only.every(x => kindsOf.has(x)) || Object.keys(P.fits).some(x => !P.only.includes(x))) out.push(F('error', 'epic puzzles', `${k} may be set outside the epics' own settings.`, 'src/sim/puzzles.js'));
    if (!P.words || P.words.some(w => /\bDC\b|natural|\d/.test(w))) out.push(F('error', 'epic puzzles', `${k}'s dice words are not plain English.`, 'src/sim/puzzles.js'));
    for (const [v, V] of Object.entries(P.variants)) if (!V.see || !V.win || !V.lose || (P.how !== 'cross' && !V.try) || (P.how === 'cross' && !V.test)) out.push(F('error', 'epic puzzles', `${k}:${v} lacks its words.`, 'src/sim/puzzles.js'));
    const T = TI.tipOf('pz_' + k); if (!T || !T.how) out.push(F('error', 'tips', `The puzzle ${k} has no tip with a HOW.`, 'src/view/tips.js'));
    // never a hard block on a trek: each calling pair that can work it solves it sometimes, and failing costs hours, never the way
    let solved = 0, failed = 0; for (let i = 0; i < 60; i++){ const R = Z.trekPuzzle(k, [{name: 'A', cls: P.best[0], lv: 40, traits: []}, {name: 'B', cls: [...calls][1], lv: 40, traits: []}], rng(i*97 + 3)); if (R.solved) solved++; else { failed++; if (!(R.cost > 0)) out.push(F('error', 'epic puzzles', `${k} on a trek fails with no long way round.`, 'src/sim/puzzles.js trekPuzzle')); } }
    if (!solved) out.push(F('error', 'epic puzzles', `${k} is never solved on a trek by its own callings.`, 'src/sim/puzzles.js'));
    for (const c of [...calls]){ let ok = 0; for (let i = 0; i < 40; i++) if (Z.trekPuzzle(k, [{name: 'C', cls: c, lv: 40, traits: []}], rng(i*31 + 7)).solved) ok++; if (ok < 8) out.push(F('warn', 'epic puzzles', `${k} is seldom solved by a ${c} alone (${ok} of 40).`, 'src/sim/puzzles.js')); } }
  // an ordinary dungeon never plans one of them
  for (const s of Re.SITES.filter(q => !q.dyn)) for (let f = 0; f < 3; f++){ const plan = Z.planPuzzles({seed: 1234 + f, floor: f, grade: s.grade, floors: 3, where: Z.placeWhere(s), avoid: []});
    for (const q of plan) if (KINDS.includes(q.kind)) out.push(F('error', 'epic puzzles', `${s.name} plans the epic puzzle ${q.kind}.`, 'src/sim/puzzles.js planPuzzles')); }
  // the epics' roster: only the families asked for
  for (let s = 0; s < 40; s++){ const R = M.epicRoster(['lightless', 'construct'], 5, s); for (const m of R.list.concat(R.champ ? [R.champ] : [])) if (!['lightless', 'construct'].includes(m.fam)) out.push(F('error', 'epic foes', `epicRoster gave a ${m.fam}.`, AT + ' epicRoster')); }
  out.push(F('info', 'epic foes', `${FAMS.length} families, ${Object.keys(M.GREAT_BEASTS).length} great beasts, ${SETS.length} settings, ${KINDS.length} puzzle kinds checked.`, AT));
  return out;
}

export async function live({n = 1} = {}){
  const out = [], T = await imp('tools/epicfoes190.mjs'), M = await imp(AT), seen = {};
  for (const id of Object.keys(M.GREAT_BEASTS)) for (let s = 1; s <= n; s++){
    const R = T.playOut(T.epicRun(id, s*7907 + 5, 5, 50, {floors: 2}), 14000);
    if (!R.res) out.push(F('error', 'epic foes', `A run against ${id} in its setting did not finish (${Math.round(R.t)} s).`, 'tools/epicfoes190.mjs'));
    for (const [k, v] of Object.entries(R.seen)) seen[k] = (seen[k] || 0) + v; }
  for (const k of ['pounce', 'butt', 'rot', 'rime', 'dive', 'gust', 'tunnel', 'cavein', 'gnash', 'bloom', 'thorns', 'whiteout', 'gale']) if (!seen[k]) out.push(F('warn', 'epic foes', `"${k}" never showed in the chronicle across the epic runs.`, 'src/sim/epicfoes.js'));
  out.push(F('info', 'epic foes', `Epic runs: ${Object.entries(seen).map(([k, v]) => k + ' ' + v).join(', ')}.`, 'tools/epicfoes190.mjs'));
  return out;
}
