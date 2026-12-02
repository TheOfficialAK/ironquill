// R9, Ascension from 100 (docs/designs/ascension-design.html, signed off 13 Nov): the own quest is Ascension I; ten
// steps cost in all what levels 1 to 100 did, the first about a level's XP at 99; ranks are read from the banked XP once the hero's own quest is done,
// so an old save past 100 reads right; marks half a perk, at most two of the same, one a rank from II to X; the
// Ascended skills open at I (or the rite); no rank gives renown, and the guild's level, item power and the equip limit
// read levels only. Canaries: a mark past its cap, and a rank that gives renown.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const A0 = 'Ascension from 100';
async function mods(){ const A = await imp('src/sim/ascension.js'); return {A, I: await imp('src/sim/items.js'), R: await imp('src/sim/realm.js'), G: await imp('src/sim/guild.js'), P: await imp('src/sim/people.js'), S: await imp('src/sim/skills.js'), H: await imp('src/sim/hall.js')}; }
/* a small guild with one hero at 100 and some banked XP; hourly ticks from the given ascHour */
function play(M, hour, ranks, done){ const g = M.G.newGuild(); g.realm = g.realm || {}; g.realm.feed = g.realm.feed || []; g.realm.renown = 1000;
  const h = g.heroes.Brann; h.lv = 100; h.xp = 0; for (let k = 1; k <= ranks; k++) h.xp += M.A.rankCost(k); h.xp += 5;
  const lv0 = M.H.guildLevel ? M.H.guildLevel(g) : null; hour(g); if (done) h.asc.done = 1; hour(g); hour(g); return {g, h, lv0}; }
export function judge(M, hour){
  const out = [], e = (m, w) => out.push(F('error', A0, m, w || 'src/sim/ascension.js'));
  const A = M.A, tot = A.ascTotal(); let sum = 0; for (let k = 1; k <= 9; k++) sum += A.rankCost(k);
  if (Math.abs(sum/tot - 1) > .01) e(`the nine steps from I to X cost ${Math.round(sum)} XP against ${Math.round(tot)} for levels 1 to 100.`);
  const r1 = A.rankCost(1)/M.R.xpNeed(99); if (r1 < .7 || r1 > 1.3) e(`rank I costs ${r1.toFixed(2)} of a level at 99; about one is wanted.`);
  if (A.rankCost(10) !== A.rankCost(9) || A.rankCost(14) !== A.rankCost(9)) e('the endless ranks past X do not cost the last step\'s XP.');
  for (const [k, V] of Object.entries(A.MARKS)) if (Math.abs(V[2] - M.P.PERKS[k][2]/2) > 1e-9) e(`the mark ${k} is not half its perk.`);
  // before the quest: banked, no rank
  { const {h} = play(M, hour, 5, false); if (!h.asc) e('a hero at 100 has no Ascension record after an hour.'); else if (h.asc.rank || A.rankOf(h)) e('a hero ranks before their own quest is done.'); }
  { const {h} = play(M, hour, 0, true); if (A.rankOf(h) !== 1) e(`the quest done with nothing banked reads as Ascension ${A.rankOf(h)}, not I.`); }
  // after: the rank read from the XP, a mark a rank from II, the Ascended skills, no renown, the guild's level unmoved
  { const {g, h, lv0} = play(M, hour, 9, true);
    if ((h.asc.rank || 0) !== 10 || A.rankOf(h) !== 10) e(`the quest and nine steps of banked XP read as Ascension ${h.asc.rank}.`);
    if (A.marksOf(h).length !== 9) e(`Ascension X carries ${A.marksOf(h).length} marks; nine are wanted.`);
    for (const f of A.ascFaults(g)) e(f);
    if ((g.realm.renown || 0) !== 1000) e(`the ranks gave ${g.realm.renown - 1000} renown; none is wanted.`);
    if (lv0 != null && M.H.guildLevel(g) !== lv0) e('the guild\'s level moved with Ascension.', 'src/sim/hall.js guildLevel');
    if (!M.S.rareMet(h, 'k_titan') && h.cls === 'paladin' && M.S.skillOf('k_titan')) e('the Ascended skills did not open at Ascension I.', 'src/sim/skills.js rareMet');
    const o1 = A.markOffer(Object.assign({name: 'Brann'}, h), 4, []), o2 = A.markOffer(Object.assign({name: 'Brann'}, h), 4, []);
    if (o1.join() !== o2.join() || o1.length !== 3) e('a rank\'s three marks on offer are not the same each time.'); }
  // the far north's part: the Hall of Arms once, in person; a finish to the top of its range and never past it; no renown
  { const g = M.G.newGuild(); g.realm = g.realm || {}; g.realm.feed = []; g.realm.renown = 1000; g.gold = 1e7; g.company = {members: ['Brann', 'Wren', 'Odrin', 'Brynja']};
    const h = g.heroes.Odrin; h.lv = 100; h.sub = 'pyromancer'; h.xp = A.rankCost(1); hour(g); h.asc.done = 1; hour(g);
    if (!A.armsWhy(g, 'Odrin')) e('the Hall of Arms opened away from Frostwold.'); g.realm.trip = {phase: 'home', place: 'frostwold'};
    A.takeArms(g, 'Odrin'); if (h.sub !== 'frostweaver') e('the Hall of Arms did not change an Ascended hero\'s path at Frostwold.'); A.takeArms(g, 'Odrin'); if (h.sub !== 'frostweaver') e('the Hall of Arms changed a path twice.');
    const I = M.I, it = {name: 'Test Staff', rar: 'leg', slot: 'weapon', affixes: [{st: 'dmg', tier: 5, v: 0}, {st: 'hp', tier: 5, v: 0}]}; for (const a of it.affixes) a.v = I.affixRange(a)[0];
    A.finishPiece(g, 'Odrin', it, 'rime'); const top = it.affixes.filter(a => Math.abs(a.v - I.affixRange(a)[1]) < 1e-9).length, past = it.affixes.some(a => a.v > I.affixRange(a)[1] + 1e-9);
    if (top !== 1 || past) e(`a rime-forged finish set ${top} affixes to their top${past ? ', one past it' : ''}; exactly one, never past, is wanted.`);
    A.finishPiece(g, 'Odrin', it, 'star'); if (it.finish !== 'rime') e('a piece took two finishes.');
    if ((g.realm.renown || 0) !== 1000) e('the far north\'s part gave renown.'); }
  return out; }
/* the own quests: every ending a real dungeon of the north and a place at its door, the founders' four by hand, the same
   quest drawn twice for the same hero, every quest's stages whole (its puzzles and the epic engine's stage kinds) */
async function quests(M){ const out = [], e = (m, w) => out.push(F('error', A0, m, w || 'src/sim/ownquest.js'));
  const O = await imp('src/sim/ownquest.js'), ND = await imp('src/sim/northdungeons.js'), W = await imp('src/sim/world.js'), PZ = await imp('src/sim/puzzles.js'), EP = await imp('src/sim/epic.js');
  const place = id => W.placeById(id) || (W.HIDDEN_PLACES || []).find(p => p.id === id);
  for (const [k, E] of Object.entries(O.ENDS)){ if (!ND.NORTH_SET[k]) e(`the quest ending ${k} is no dungeon of the north.`); if (!place(E.to)) e(`the quest ending ${k} opens onto ${E.to}, which is no place.`); }
  for (const n of ['Brann', 'Wren', 'Odrin', 'Brynja']) if (!O.FOUNDER_OWN[n] || !O.ENDS[O.FOUNDER_OWN[n].end]) e(`${n}'s own quest is not written by hand.`);
  const g = M.G.newGuild(); g.realm = g.realm || {}; g.realm.feed = []; let n = 0;
  for (let i = 0; i < 60; i++){ const nm = 'Test' + i + ' Name' + (i*7919 % 1000), cls = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard'][i % 9];
    g.heroes[nm] = {cls, lv: 100, xp: 0, perks: [], traits: [], gear: {}, scars: i % 3 ? [] : ['limp'], earned: i % 4 ? {} : {fear: 'dead'}, asc: {at: 1, rank: 0, marks: []}}; }
  for (const nm of Object.keys(g.heroes)){ if (!g.heroes[nm].asc){ g.heroes[nm].lv = 100; g.heroes[nm].asc = {at: 1, rank: 0, marks: []}; } }
  O.registerOwn(g);
  for (const [nm, h] of Object.entries(g.heroes)){ const a = JSON.stringify(O.drawQuest(g, nm)), b = JSON.stringify(O.drawQuest(g, nm)); if (a !== b) e(`${nm}: their quest drawn twice comes out different.`);
    const P = EP.EPICS['own:' + nm]; if (!P){ e(`${nm}: no quest registered with the epic engine.`); continue; } n++;
    if (!place(P.from) && P.from !== 'town') e(`${nm}'s quest sets out from ${P.from}, which is no place.`);
    for (const S of P.stages){ if (!['trek', 'set', 'deep', 'haven', 'master'].includes(S.k)) e(`${nm}: a stage of no kind the epic engine plays (${S.k}).`); if (S.k === 'set' && !(PZ.PUZZLES[S.puzzle] || {}).trek) e(`${nm}: a set piece with no trek puzzle (${S.puzzle}).`); }
    if (P.stages.length < 6 || P.stages.length > 10) e(`${nm}: ${P.stages.length} stages; six to ten are wanted.`); }
  for (const f of O.ownFaults(g)) e(f);
  // ASC-PLAY: only the Company plays its quest out (Osric's card); anyone else settles theirs on their own, by the odds
  { const g2 = M.G.newGuild(); g2.realm = g2.realm || {}; g2.realm.feed = []; g2.company = {members: ['Brann', 'Wren', 'Odrin', 'Brynja']};
    g2.heroes['Test Squad'] = {cls: 'knight', lv: 100, xp: 0, perks: [], traits: [], gear: {}}; g2.heroes.Brann.lv = 100; const A = M.A; A.ascHour(g2); O.registerOwn(g2);
    if (!EP.epicOpen(g2, 'own:Brann')) e('a founder at 100 is not offered their own quest to play with the Company.', 'src/sim/epic.js epicOpen');
    if (EP.epicOpen(g2, 'own:Test Squad')) e('a hero outside the Company is offered their own quest to play out.', 'src/sim/epic.js epicOpen');
    const inC = x => g2.company.members.includes(x); let d = 0; for (; d < 60 && !(g2.heroes['Test Squad'].asc || {}).done; d++){ g2.clock = (g2.clock || 0) + 1800; O.squadOwnDay(g2, inC); }
    if (!(g2.heroes['Test Squad'].asc || {}).done) e('a hero outside the Company never settled their own quest in sixty days.', 'src/sim/ownquest.js squadOwnDay');
    else { A.ascHour(g2); if (A.rankOf(g2.heroes['Test Squad']) < 1) e('a hero who settled their own quest on their own is not Ascension I.'); }
    if ((g2.heroes.Brann.asc || {}).done) e('a founder\'s quest was settled without the Company.'); }
  // AS4 and AS7: past the old ending, beyond the Hoarfast in Deepwinter at rank S and down into a mythic deep once Grade IX or X opens; latched once begun
  { const g3 = M.G.newGuild(); g3.realm = g3.realm || {}; g3.realm.feed = []; for (const nm of Object.keys(g3.heroes)) g3.heroes[nm].asc = {at: 1, rank: 0, marks: []};
    const st = nm => { const P = EP.EPICS['own:' + nm]; return P ? P.stages.filter(S => ['last', 'deep', 'master'].includes(S.id)) : []; };
    O.registerOwn(g3); if (st('Brann').some(S => S.beyond || S.mythic || S.grade)) e('a quest goes past its old ending before rank S and the mythic grades.', 'src/sim/ownquest.js endingOf');
    g3.realm.rank = 'S'; g3.clock = (10*28 + 3)*(await imp("src/sim/realm.js")).DAY; O.registerOwn(g3); if (!Object.keys(g3.heroes).some(nm => st(nm).some(S => S.beyond))) e('no quest that ends in the Hoarfast takes its last hearth beyond it in Deepwinter at rank S.', 'src/sim/ownquest.js BEYOND');
    g3.realm.sites = {ash: {clears: 1}}; O.registerOwn(g3); for (const nm of Object.keys(g3.heroes)){ const D = st(nm).find(S => S.id === 'deep'); if (!D || D.grade !== 9 || !O.MYTH_AT[D.mythic]) e(`${nm}'s quest does not end in a Grade IX deep once the mythic grades open.`, 'src/sim/ownquest.js mythFor'); }
    g3.realm.mythicIX = 3; O.registerOwn(g3); if (!Object.keys(g3.heroes).some(nm => (st(nm).find(S => S.id === 'deep') || {}).grade === 10)) e('no quest ends in a Grade X deep once Grade X opens.', 'src/sim/ownquest.js MYTH');
    const E = EP.fixEpics(g3); E.on = {id: 'own:Brann', si: 0}; O.registerOwn(g3); const was = JSON.stringify(st('Brann')); g3.clock = 3*(await imp("src/sim/realm.js")).DAY; g3.realm.mythicIX = 0; g3.realm.sites = {}; O.registerOwn(g3);
    if (JSON.stringify(st('Brann')) !== was) e('a quest under way changes its ending under it.', 'src/sim/ownquest.js endingOf latch'); E.on = null; }
  return {out, n}; }
/* the echo at Ascension X (AS8): never before the Unending stands; offered then to a hero of the Company at X with their
   quest done; done once, then never again; a hero outside the Company settles theirs by the odds. drop: the canary's
   echo with its gate taken off */
async function echo(M, drop){ const out = [], e = (m, w) => out.push(F('error', A0, m, w || 'src/sim/ownquest.js echoSpec'));
  const O = await imp('src/sim/ownquest.js'), EP = await imp('src/sim/epic.js'), EN = await imp('src/sim/endgame.js'), H = await imp('src/sim/ownhook.js');
  const g = M.G.newGuild(); g.realm = g.realm || {}; g.realm.feed = []; g.company = {members: ['Brann', 'Wren', 'Odrin', 'Brynja']}; g.clock = 1800*10;
  for (const n of ['Brann', 'Test Echo']){ const h = g.heroes[n] || (g.heroes[n] = {cls: 'knight', perks: [], traits: [], gear: {}}); h.lv = 100; h.xp = 5; for (let k = 1; k <= 9; k++) h.xp += M.A.rankCost(k); M.A.ascHour(g); h.asc.done = 1; }
  M.A.ascHour(g); M.A.ascHour(g); O.registerOwn(g); if (drop) for (const id of EP.EPIC_IDS) if (id.startsWith('echo:') && EP.EPICS[id]) delete EP.EPICS[id].when;
  if ((g.heroes.Brann.asc.rank || 0) !== 10) return [F('error', A0, 'the echo\'s check could not set a hero at Ascension X.', 'tools/police/asc_r9.mjs')];
  if (EP.epicOpen(g, 'echo:Brann')) e('the echo at Ascension X was offered before the Unending stood.', 'src/sim/epic.js epicOpen');
  const inC = x => g.company.members.includes(x); O.squadOwnDay(g, inC); if (g.heroes['Test Echo'].asc.echoNext) e('a squad\'s hero went to their echo before the Unending stood.', 'src/sim/ownquest.js squadOwnDay');
  EN.fixEnd(g).done = 2; O.registerOwn(g);
  if (!EP.epicOpen(g, 'echo:Brann')) e('a hero of the Company at Ascension X with the Unending standing is not offered their echo.', 'src/sim/epic.js epicOpen');
  const P = EP.EPICS['echo:Brann']; if (P){ if (P.stages.length > 3 || !P.stages.some(S => S.k === 'master') || P.from !== 'unfoot') e('the echo is not a short stage inside the Unending.');
    if (!(M.MON || {}).FAMILIES || !P.stages.find(S => S.k === 'master').boss.fam) e('the echo\'s master has no family.'); }
  H.OWN.done(g, 'echo:Brann'); if (!g.heroes.Brann.asc.echo) e('the echo, done, did not close the hero\'s tale.', 'src/sim/ownquest.js echoDone');
  O.registerOwn(g); EP.fixEpics(g).done['echo:Brann'] = 1; if (EP.epicOpen(g, 'echo:Brann')) e('the echo was offered again once done.');
  let d = 0; for (; d < 60 && !g.heroes['Test Echo'].asc.echo; d++){ g.clock += 1800; O.squadOwnDay(g, inC); } if (!g.heroes['Test Echo'].asc.echo) e('a hero outside the Company never settled their echo in sixty days.', 'src/sim/ownquest.js squadOwnDay');
  return out; }
export async function data(){ const M = await mods(), out = judge(M, M.A.ascHour), Q = await quests(M); out.push(...Q.out);
  M.MON = await imp('src/sim/monsters.js'); out.push(...await echo(M));
  return out.length ? out : [F('note', A0, `the nine steps from I to X cost ${M.A.ascTotal().toLocaleString('en-GB')} XP as levels 1 to 100 did; ${Object.keys(M.A.MARKS).length} marks, half a perk each; read from banked XP once the quest is done; ${Q.n} heroes' own quests drawn and whole.`, 'src/sim/ascension.js')]; }
export async function canary(){ const M = await mods(), out = [];
  const over = g => { const h = g.heroes.Brann; M.A.ascHour(g); if (h.asc && h.asc.marks.length) h.asc.marks.forEach(mk => { mk.k = 'hardhit'; }); };      // a mark taken past its cap
  if (!judge(M, over).length) out.push(F('error', 'canary', 'Ascension: a mark past its cap was not caught.', 'tools/police/asc_r9.mjs'));
  const fame = g => { M.A.ascHour(g); g.realm.renown += 50; };      // a rank that gives renown
  if (!judge(M, fame).length) out.push(F('error', 'canary', 'Ascension: a rank that gives renown was not caught.', 'tools/police/asc_r9.mjs'));
  M.MON = await imp('src/sim/monsters.js'); if (!(await echo(M, true)).length) out.push(F('error', 'canary', 'Ascension: an echo offered before the Unending stood was not caught.', 'tools/police/asc_r9.mjs'));
  return out; }
/* the path's crowns at Ascension V: each cast in a fight (twelve contracts at Grade VIII, both paths of every calling) */
export async function sim(){ const RN = await imp('src/sim/run.js'), RE = await imp('src/sim/realm.js'), SU = await imp('src/sim/subclasses.js'), PF = await imp('src/sim/pathforms.js');
  const lines = [['knight', 'paladin', 'ranger', 'cleric'], ['berserker', 'rogue', 'mage', 'bard'], ['warlock', 'cleric', 'knight', 'ranger']], cast = {};
  for (let pass = 0; pass < 2; pass++) for (const [li, L] of lines.entries()) for (const sd of [0, 1]){
    const party = L.map((c, i) => ({name: 'H' + i + c, cls: c, sub: SU.SUBS_OF[c][pass], lv: 96, ascR: 5})), site = RE.SITES.filter(z => z.grade === 8 && !z.dyn)[(li + sd) % 3];
    const run = RN.newRun({seed: 7000 + li*7 + pass*31 + sd*101, site: site.id, level: 96, grade: 8, floors: 2, party});
    let n = 0; while (run.state === 'run' && n < 150000){ RN.step(run); n++; for (const e of run.events) if (e.type === 'skill' && e.sid && e.sid.startsWith('cr_')) cast[e.sid] = (cast[e.sid] || 0) + 1; run.events.length = 0; } }
  const never = Object.values(PF.CROWN_OF).filter(id => !cast[id]);
  return never.length ? never.map(id => F('error', A0, `the crown ${id} was never cast in twelve contracts at Grade VIII.`, 'src/sim/pathforms.js CROWNS')) : [F('note', A0, `all ${Object.keys(cast).length} path crowns cast at Ascension V.`, 'src/sim/pathforms.js')]; }
