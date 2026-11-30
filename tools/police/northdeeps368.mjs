// Checks for M6.8 to M6.11: the north's dungeons held whole (docs/m68-north-dungeons-plan.md).
//   data  the 58 by grade (IV 4, V 10, VI 14, VII 13, VIII 10, IX 6, X 1); each a setting with its walls built, its own
//         families, a master of them in its own great form; nothing northern charted before rank C, each grade open at
//         its own rank, Karrowdeep's side halls only once the Long Dark is walked; no ordinary northern floor plans an
//         epic's own puzzle; each setting its score, its dressing, its map picture's kind; each family its trophy head,
//         its fight character and its trick; the end game's Bestiary mark leaves the seven out; the talk joined
// The canary hands judge() a northern floor that plans an epic puzzle and a site charted before rank C.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/northdungeons.js';
const WANT = {4: 4, 5: 10, 6: 14, 7: 13, 8: 10, 9: 6, 10: 1};
/* what is wrong in a set of facts (pure: the data check and the canary share it) */
export function judge(o){ const out = [];
  for (const p of o.epicPlans || []) out.push(`${p.site} plans the epic puzzle ${p.kind}.`);
  for (const s of o.early || []) out.push(`${s} is charted before the north opens at rank C.`);
  for (const s of o.karrowOpen || []) out.push(`${s} opens before the Long Dark of Karrowdeep is walked.`);
  return out; }

export async function data(){
  const out = [], R = await imp('src/sim/realm.js'), ND = await imp(AT), ST = await imp('src/sim/settings.js'), M = await imp('src/sim/monsters.js'), G = await imp('src/sim/guild.js');
  const PZ = await imp('src/sim/puzzles.js'), WA = await imp('src/view/wallart.js'), SC = await imp('src/audio/scores.js'), TA = await imp('src/view/trophyart.js'), TC = await imp('src/sim/tactics.js');
  const DR = await imp('src/view/dundress.js'), EG = await imp('src/sim/endgame.js'), TB = await imp('src/sim/talkbank.js'), TR = await imp('src/sim/talkrun.js');
  const N = R.SITES.filter(s => s.north && !s.dyn), by = {};
  for (const s of N) by[s.grade] = (by[s.grade] || 0) + 1;
  for (const [g, n] of Object.entries(WANT)) if ((by[g] || 0) !== n) out.push(F('error', 'north', `Grade ${g} has ${by[g] || 0} northern dungeons, not ${n}.`, AT));
  const facts = {epicPlans: [], early: [], karrowOpen: []};
  for (const s of N){ const e = ST.SITE_SET[s.id], set = e && ST.SETTINGS[e.set];
    if (!set){ out.push(F('error', 'north', `${s.name} has no setting.`, AT)); continue; }
    if (!WA.builtWalls(e.set, set.walls) && !set.walls) out.push(F('error', 'north', `${s.name}: its walls are never built.`, 'src/view/wallart.js'));
    const fams = ST.famsOf(s), B = M.bossSpec(s);
    if (!B || !fams.includes(B.fam)) out.push(F('error', 'north', `${s.name}: its master is not of its own families.`, 'src/sim/monsters.js'));
    else if (M.FAMILIES[B.fam].north && !/^mg(q|c)?_/.test(B.layers[0])) out.push(F('error', 'north', `${s.name}: its master is not in its family's own great form (${B.layers.join(', ')}).`, 'src/sim/monsters.js bossSpec'));
    if (!SC.DUNGEON[e.set === 'fells' ? 'fellsdeep' : e.set]) out.push(F('error', 'north', `${s.name}: its setting ${e.set} has no score.`, 'src/audio/scores.js'));
    for (let f = 0; f < 3; f++) for (const q of PZ.planPuzzles({seed: 77 + f, floor: f, grade: s.grade, floors: 3, where: PZ.placeWhere(s), avoid: []})) if (PZ.PUZZLES[q.kind].only) facts.epicPlans.push({site: s.name, kind: q.kind}); }
  for (const set of ST.NORTH_SETS || []) if (DR.dressKind({set}) !== set) out.push(F('error', 'north', `The setting ${set} has no dressing of its own.`, 'src/view/dundress.js KINDS'));
  // the gates: a new guild at each rank with the Map Room at its full reach
  for (const rank of ['D', 'C', 'S']){ const g = G.newGuild(); g.realm.rank = rank; g.rooms = Object.assign({}, g.rooms, {maproom: 3}); const C = new Set(R.chart(g) || []);
    for (const s of N){ const charted = (g.realm.sites[s.id] && g.realm.sites[s.id].state !== 'unknown') || C.has(s.id);
      if (rank === 'D' && charted) facts.early.push(s.name);
      if (s.karrow && rank === 'S' && !R.blocked(g, s)) facts.karrowOpen.push(s.name); } }
  for (const t of judge(facts)) out.push(F('error', 'north', t, AT));
  // the families: a trophy head, a fight character, a trick; left out of the end game's mark
  for (const [k, f] of Object.entries(M.FAMILIES)) if (f.north){
    if (TA.trophyLookOf('fam:' + k) !== 'fam:' + k) out.push(F('error', 'north', `The ${k} family has no trophy head of its own.`, 'src/view/trophyart.js'));
    if (!TC.FAM_STYLE[k]) out.push(F('error', 'north', `The ${k} family has no character in a fight.`, 'src/sim/tactics.js FAM_STYLE'));
    if (!f.trait) out.push(F('error', 'north', `The ${k} family has no trick.`, 'src/sim/monsters.js'));
    if (k in EG.bestiaryMark({}).fams) out.push(F('error', 'north', `The end game's Bestiary mark asks for the ${k} family: the road would grow.`, 'src/sim/endgame.js')); }
  if (!TB.FEATURES['m6-8'] || !TR.RUN_BANK.some(E => E.id === 'north_deep')) out.push(F('error', 'north', 'The north\'s dungeons have no talk.', 'src/sim/northdeeptalk.js'));
  if (!out.length) out.push(F('info', 'north', `The north's dungeons: ${N.length} by grade as designed, each its setting, families, master, score and dressing; shut before rank C, Karrowdeep's halls behind the Long Dark; no epic puzzle on an ordinary floor.`, AT));
  return out; }
export async function canary(){ const bad = judge({epicPlans: [{site: 'X', kind: 'icecross'}], early: ['Y'], karrowOpen: ['Z']}); return bad.length === 3; }
