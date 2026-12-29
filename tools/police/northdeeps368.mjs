// Checks for M6.8 to M6.11: the north's dungeons held whole (docs/m68-north-dungeons-plan.md).
//   data  the 110 by grade (IV 18, V 20, VI 20, VII 20, VIII 22, IX 8, X 2); each a setting with its walls built, its own
//         families, a master of them in its own great form; nothing northern charted before rank C, each grade open at
//         its own rank, Karrowdeep's side halls only once the Long Dark is walked; no ordinary northern floor plans an
//         epic's own puzzle; each setting its score, its dressing, its map picture's kind; each family its trophy head,
//         its fight character and its trick; the end game's Bestiary mark leaves the seven out; the talk joined
// The canary hands judge() a northern floor that plans an epic puzzle and a site charted before rank C.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/northdungeons.js';
const HARDER = 5;      // (iq-m5-458: the harder dungeons that stand in the north)
const WANT = {4: 18, 5: 20, 6: 20, 7: 20, 8: 22, 9: 8, 10: 2};      /* (the design's 58 and the 52 more, M6.10b) */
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
  for (const s of N) if (!s.late) by[s.grade] = (by[s.grade] || 0) + 1;      // (the north's own list; the high dungeons opened there since, src/sim/highdungeons.js, counted apart)
  for (const [g, n] of Object.entries(WANT)) if ((by[g] || 0) !== n) out.push(F('error', 'north', `Grade ${g} has ${by[g] || 0} northern dungeons, not ${n}.`, AT));
  { const L = N.filter(s => s.late), n = L.filter(s => s.grade === 8 && s.wits >= 3).length; if (L.length !== HARDER || n !== HARDER) out.push(F('error', 'north', `The north has ${L.length} high dungeons, ${n} of them harder ones of Grade 8, not ${HARDER}.`, 'src/sim/highdungeons.js')); }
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
  // the masters' trophies (CG4): each northern master its family's head with its own mark, never two alike in a region
  { const V = await imp('src/sim/vault.js'), seen = {};
    for (const s of R.SITES.filter(q => q.north && !q.dyn)){ const b = M.bossSpec(s); if (!b) continue;
      const look = V.siteTrophy ? V.siteTrophy(s).look : null;
      if (s.special || s.unique){ if (look !== 'north:' + (s.special || s.unique) || !TA.TROPHY_LOOKS.includes(look)) out.push(F('error', 'north', `${s.name}'s master, one of a kind, has no trophy model of its own (${look}).`, 'src/view/trophyart.js')); continue; }
      if (!look || !/@/.test(look) || !TA.TROPHY_MARKS.includes(look.split('@')[1])) { out.push(F('error', 'north', `${s.name}'s master leaves no trophy of its own (${look}).`, 'src/sim/vault.js trophyOf')); continue; }
      const key = s.region + '|' + look; if (seen[key]) out.push(F('warn', 'north', `${s.name}'s master's trophy hangs alike with ${seen[key]}'s.`, 'src/sim/vault.js NORTH_MARKS')); else seen[key] = s.name; } }
  // the north's short-lived dungeons: none before rank C, at most the cap at once, each of a known family
  { const C = await imp('src/sim/changes.js'), NT = await imp('src/sim/northtransient.js'), run = (rank, ch) => { const k0 = NT.NTR.chance; NT.NTR.chance = ch; const g = G.newGuild(); g.realm.seed = 3681; g.realm.rank = rank; let most = 0;
      try { for (let d = 0; d < 70; d++){ g.clock = (g.clock || 0) + 1800; C.worldDay(g); most = Math.max(most, g.realm.dyn.sites.filter(s => s.north && !s.gone).length); } } finally { NT.NTR.chance = k0; }
      return {g, most, north: g.realm.dyn.sites.filter(s => s.north), south: g.realm.dyn.sites.filter(s => !s.north).map(s => s.name + '|' + s.x + '|' + s.y).join(';')}; };
    const D = run('D', NT.NTR.chance), Cn = run('C', NT.NTR.chance);
    if (D.north.length) out.push(F('error', 'north', `A short-lived northern dungeon opened before the north does (${D.north[0].name}).`, 'src/sim/northtransient.js'));
    if (!Cn.north.length) out.push(F('error', 'north', 'No short-lived northern dungeon opened in seventy days at rank C.', 'src/sim/northtransient.js'));
    if (Cn.most > C.NORTH_TR.cap) out.push(F('error', 'north', `${Cn.most} short-lived northern dungeons at once (the cap is ${C.NORTH_TR.cap}).`, 'src/sim/changes.js NORTH_TR'));
    for (const s of Cn.north) if (s.family && !M.FAMILIES[s.family]) out.push(F('error', 'north', `${s.name} breeds an unknown family ${s.family}.`, 'src/sim/northtransient.js')); }
  // the specials (M6.11b): the tide comes and goes, the vault only on winter nights under the lights, the Wound deeper by three ways
  { const NS = await imp('src/sim/northspecial.js'), T = await imp('src/sim/trip.js'); let lo = 0, hi = 0; for (let c = 0; c < 1800; c += 25){ const h = NS.tideAt(c, 'tidehalls'); if (h < .1) lo++; if (h > .9) hi++; }
    if (!lo || !hi) out.push(F('error', 'north', 'The Tide Halls\' sea never goes out or never comes in within a day.', 'src/sim/northspecial.js TIDE'));
    const g = G.newGuild(); g.realm.seed = 3682; let nights = 0, days = 0; for (let d = 0; d < 336; d++){ if (NS.auroraUp(g, d*1800 + 23*75)) nights++; if (NS.auroraUp(g, d*1800 + 12*75)) days++; }
    if (days) out.push(F('error', 'north', 'The Aurora Vault is there by day.', 'src/sim/northspecial.js auroraUp'));
    if (nights < 15 || nights > 60) out.push(F('error', 'north', `The Aurora Vault is there ${nights} nights a year (about two winter nights in five wanted).`, 'src/sim/northspecial.js AURORA'));
    g.realm.rank = 'S'; g.rooms = Object.assign({}, g.rooms, {maproom: 3}); R.chart(g); const W = R.siteById('woundshatter'), V = R.siteById('auroravault');
    if (R.entrances(W, g).length !== NS.WOUND.ways.length) out.push(F('error', 'north', 'The Wound has not its own three ways in.', 'src/sim/realm.js entrances'));
    if (T.contractOpts(g, W).floors < R.GRADES[W.grade].floors + NS.WOUND.floors) out.push(F('error', 'north', 'The Wound goes no deeper than its grade.', 'src/sim/trip.js contractOpts'));
    g.clock = 12*75; if (!R.blocked(g, V)) out.push(F('error', 'north', 'The Aurora Vault can be taken at noon.', 'src/sim/realm.js blocked')); }
  if (!TB.FEATURES['m6-8'] || !TR.RUN_BANK.some(E => E.id === 'north_deep')) out.push(F('error', 'north', 'The north\'s dungeons have no talk.', 'src/sim/northdeeptalk.js'));
  if (!out.length) out.push(F('info', 'north', `The north's dungeons: ${N.length} by grade as designed, each its setting, families, master, score and dressing; shut before rank C, Karrowdeep's halls behind the Long Dark; no epic puzzle on an ordinary floor.`, AT));
  return out; }
export async function canary(){ const bad = judge({epicPlans: [{site: 'X', kind: 'icecross'}], early: ['Y'], karrowOpen: ['Z']}); return bad.length === 3; }
