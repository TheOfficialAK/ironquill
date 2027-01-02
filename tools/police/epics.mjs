// Epic journeys (iq-m5-187; the design signed off 3 Nov, E1 to E5 built: the engine, treks, the new country's hooks, the
// foes and puzzles, the pilot The Long Dark of Karrowdeep).
//   data    every built epic whole (stages of known kinds, a master at the end, havens, a giver, a trailhead and an end),
//           the unbuilt ones never offered, the words plain (no counts of stages, legs or deeps anywhere a player reads),
//           every tip with its HOW and a handbook page that exists, the Charter's switch, the sheet's row, the trek
//           director's legs never the same thing twice running and always with something in them
//   static  the whole game waits while away on an epic (main.js beginAway, summaryRun), the epic held while the player
//           looks elsewhere, saves at every stage
//   live    the pilot played from the player's yes to its end at its grade with four, five and six heroes and with a
//           party without founders: it ends at Cinderhold, no fault, nothing dull past the director's limit, nobody left
//           behind (continuity), a wipe goes back to a haven; the same seed plays the same; held, it never moves; and what
//           it pays an hour (experience and renown) against real contracts at its grade and level, within a tenth or so
import { F } from './lib.mjs';
import { readFileSync } from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const at = 'src/sim/epic.js';
const COUNT = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(more\s+)?(stages?|legs?|deeps?|havens?)\s+(left|to go|remain)|\b(stage|leg)\s+\d+\s+of\s+\d+/i;

/* five and six read and met as they are (iq-m5-355, CQ3k): past four the Steward's read at the door is no rosier than the
   master's growth allows, and a master's own mending is kept to the party's harm; four as before. T: PARTY_TUNE to test */
export async function sizeFaults(T){
  const RU = await imp('src/sim/run.js'), out = [], P = T || RU.PARTY_TUNE, edge = n => Math.pow(n/4, 2 - P.boss - P.bossDmg);
  if (!T) for (const n of [5, 6]) if (Math.abs(RU.sizeRead(n) - edge(n)) > 1e-9) out.push(`The Steward reads a party of ${n} at ${RU.sizeRead(n).toFixed(2)} where its edge is ${edge(n).toFixed(2)}.`);
  if (edge(6) > 1) out.push(`A party of six reads stronger against a master than four (${edge(6).toFixed(2)}): the masters grow slower than the party.`);
  if (P.boss > 1.5 || P.bossDmg > 1.5) out.push(`The masters grow by size^${P.boss} and ^${P.bossDmg}: six beaten again and again where four win (CQ3k).`);
  if (RU.mendK({pk: 1.5, pkB: Math.pow(1.5, P.boss)}) >= 1 && P.boss > 1) out.push('A master\'s mending is not kept to a party of six\'s harm.');
  if (RU.mendK({pk: 1, pkB: 1}) !== 1 || Math.abs(RU.sizeRead(4) - 1) > 1e-9) out.push('Four is read or mended differently.');
  return out; }
export async function data(){
  const out = [], EP = await imp(at), HB = await imp('src/view/handbook.js'), SH = await imp('src/view/sheets.js');
  const pages = new Set(HB.HANDBOOK.map(p => p.id)), KINDS = new Set(['trek', 'set', 'deep', 'haven', 'master']);
  for (const t of await sizeFaults()) out.push(F('error', 'epics', t, 'src/sim/run.js PARTY_TUNE'));
  for (const [id, P] of Object.entries(EP.EPICS)){ if (P.kind === 'legend') continue;      // (a legendary dungeon: held to its own rules, legend.mjs)
    if (!P.built){ const g = {realm: {rank: 'S', epics: {}}, heroes: {}, company: {members: []}}; if (EP.epicOpen(g, id)) out.push(F('error', 'epics', `${P.name} is not built but would be offered.`, at)); continue; }
    if (!P.giver || !P.giver.name || !P.say) out.push(F('error', 'epics', `${P.name} has nobody asking for it, or no words.`, at));
    if (!P.from || !P.to) out.push(F('error', 'epics', `${P.name} has no trailhead or no end.`, at));
    const S = P.stages; if (!S.length) { out.push(F('error', 'epics', `${P.name} has no stages.`, at)); continue; }
    for (const s of S){ if (!KINDS.has(s.k)) out.push(F('error', 'epics', `${P.name}: the stage ${s.id} is of an unknown kind ${s.k}.`, at)); if (!s.words) out.push(F('warn', 'epics', `${P.name}: the stage ${s.name} has no words for THE WAY SO FAR.`, at));
      if (s.k === 'trek' && !(s.legs >= 2)) out.push(F('warn', 'epics', `${P.name}: ${s.name} is a trek of fewer than two legs.`, at)); }
    if (!S.some(s => s.k === 'haven')) out.push(F('error', 'epics', `${P.name} has no haven: nowhere to rest, save or be carried back to.`, at));
    if (S.findIndex(s => s.k === 'master') < S.findIndex(s => s.k === 'haven')) out.push(F('error', 'epics', `${P.name}: the master comes before any haven.`, at));
    if (!S.some(s => s.k === 'master')) out.push(F('error', 'epics', `${P.name} has no master at the end.`, at));
    for (const t of [P.say, P.what, ...S.map(s => s.words)]) if (t && COUNT.test(t)) out.push(F('error', 'epics', `"${t}" counts what is left.`, at)); }
  // the tips: each with its HOW and a page that exists
  for (const [k, t] of Object.entries(EP.EPIC_TIPS)){ if (!t.how || t.how.length < 20) out.push(F('error', 'epics', `The tip ${k} has no HOW.`, at)); if (!pages.has(t.page)) out.push(F('error', 'epics', `The tip ${k} leads to a handbook page that does not exist (${t.page}).`, at));
    for (const s of [t.what, t.forWhat, t.how]) if (COUNT.test(s || '')) out.push(F('error', 'epics', `The tip ${k} counts what is left.`, at)); }
  for (const id of ['epics', 'karrowdeep', 'budgets', 'highcountry', 'larkspire', 'storyepics', 'skyiron']) if (!pages.has(id)) out.push(F('error', 'epics', `The handbook has no page ${id}.`, 'src/view/handbook.js'));
  if (!SH.SHEETS.epic) out.push(F('error', 'epics', 'THE WAY SO FAR has no row in the table of sheets.', 'src/view/sheets.js'));
  for (const f of ['src/view/epicview.js', 'src/sim/epic.js']){ const s = readFileSync(new URL('../../' + f, import.meta.url), 'utf8'); if (COUNT.test(s)) out.push(F('error', 'epics', 'Words that count what is left of a journey.', f)); }
  const hud = readFileSync(new URL('../../src/view/hud.js', import.meta.url), 'utf8'); if (!/C\.epics = v/.test(hud)) out.push(F('error', 'epics', 'The Charter has no EPIC JOURNEYS switch.', 'src/view/hud.js'));
  // the director: a leg always has something in it, and never the same thing twice running
  for (const c of Object.keys(EP.BURN)){ let prev = null; for (let i = 0; i < 40; i++){ const L = EP.trekLeg(4100 + i*7, c, i % 6, prev); const B = L.beats.any;
      if (!B.some(b => b[0] !== 'walk')) out.push(F('error', 'epics', `A trek's leg in the ${c} country with nothing in it.`, at + ' trekLeg'));
      if (prev && L.kinds[0] === prev) out.push(F('error', 'epics', `A trek's leg set the same thing twice running (${prev}).`, at + ' trekLeg')); prev = L.kinds[L.kinds.length - 1]; } }
  for (const b of EP.BUDGETS) for (const v of [1, .5, .3, .2, 0]) if (!/^(plenty|enough|getting low|running low)$/.test(EP.budgetWord(v))) out.push(F('error', 'epics', `A budget said as "${EP.budgetWord(v)}".`, at));
  // the makers (iq-m5-219): six pieces, each a legendary at the Company's level within the equip limit, their enchantments
  // never rolled nor learned for the Roll; the story's epics wait on an act of the story, never on rank
  { const RE0 = await imp('src/sim/realm.js'), MK = await imp('src/sim/makers.js'), PW = await imp('src/sim/powers.js'), I = await imp('src/sim/items.js'), G0 = await imp('src/sim/guild.js'), AR = await imp('src/sim/arcs.js');
    if (Object.keys(PW.POWERS).some(id => PW.MAKER_POWERS[id])) out.push(F('error', 'epics', 'A maker\'s enchantment can be rolled with the library.', 'src/sim/powers.js'));
    const g = G0.newGuild(); for (const h of Object.values(g.heroes)) h.lv = 54;
    for (const id of MK.PIECE_IDS){ const it = MK.makePiece(g, id); if (it.rar !== 'leg' || !it.pw || !PW.MAKER_POWERS[it.pw.id]) out.push(F('error', 'epics', `The maker\'s ${id} is not a legendary with its enchantment.`, 'src/sim/makers.js'));
      if (it.power > RE0.powerCap(54, it.rar)) out.push(F('error', 'epics', `The maker\'s ${it.name} is past the equip limit at the Company\'s level.`, 'src/sim/makers.js'));
      if (!MK.whyNotPiece(g, id, 'person')) out.push(F('error', 'epics', `${it.name} could be bought before Larkspire is reached.`, 'src/sim/makers.js')); }
    for (const id of ['ninth', 'causeway', 'ashgate']){ const P = EP.EPICS[id]; if (!P.built) continue; if (!AR.ARCS.some(a => a.kind === 'main' && a.steps.some(st => st.k === 'epic' && st.epic === id))) out.push(F('error', 'epics', `${P.name} is in no act of the story.`, 'src/sim/arcs.js'));
      const h = {realm: {rank: 'S', epics: {}}, arcs: {on: {}}, heroes: {}, company: {members: []}}; if (EP.epicOpen(h, id)) out.push(F('error', 'epics', `${P.name} would be offered with no act waiting on it.`, at)); } }
  return out; }

/* nobody stuck in an epic for good (459): beaten, the Company is up and mended at the haven before it goes in again; its
   levels are a way on, for the journey keeps the level it was first taken on at, through a walk-out and back (a save from
   before, with no level kept, takes the journey's own); at the trailhead another stop picked is heeded, and a Company whose
   level or season is wrong goes on with its work; nobody walks and is carried at once, whatever an older save says.
   bad: the canary's, the faults of 456 put back one by one */
export async function stuck(bad = {}){
  const out = [], EP = await imp(at), G = await imp('src/sim/guild.js'), CO = await imp('src/sim/company.js'), TR = await imp('src/sim/trip.js'), CT = await imp('src/sim/continuity.js'), HA = await imp('src/sim/hall.js'), RE = await imp('src/sim/realm.js');
  const no = text => out.push(F('error', 'epics', text, at)), P = EP.EPICS.karrow;
  const make = lv => { const g = G.newGuild(); g.realm.seed = 4100; g.clock = 40*RE.DAY; g.gold = 9e5; g.realm.rank = 'S'; g.realm.renown = 9e5; for (const h of Object.values(g.heroes)) h.lv = lv; const M = CO.fixCompany(g).members.slice();
    g.realm.trip = {phase: 'home', place: P.from, party: M, carry: [], arrived: g.clock, restUntil: g.clock, readyAt: g.clock, why: 'rests'}; const E = EP.fixEpics(g); E.watching = true; return {g, M, E}; };
  const begin = lv => { const q = make(lv); EP.answerEpic(q.g, true, 'karrow'); EP.epicBegin(q.g); return q; };
  const lose = (g, M) => { const O = g.realm.epics.on; O.cur = {k: 'deep', at: g.clock, seed: 1}; O.queue = []; for (const n of M) g.heroes[n].injuredUntil = g.clock + 3*RE.DAY; g.heroes[M[3]].graveUntil = g.clock + 3*RE.DAY;
    EP.epicAfterDeep(g, {result: {won: false, gold: 0, time: 600}, stats: {xp: 0}, heroes: [], t: 600}); };
  // the epic's own clock, scenes and rests, until it wants to go down again or has walked out
  const on = (g, want) => { for (let k = 0; k < 4000 && g.realm.epics.on; k++){ const O = g.realm.epics.on; if (O.cur && O.cur.k === 'card') EP.answerCard(g, null); if (want(O)) return true; g.clock += 600; EP.epicStep(g); for (const f of EP.epicFaults(g)) no(`After a beating: ${f}.`); } return false; };
  // 1 beaten: carried, never twice; up and mended before the next deep
  { const {g, M, E} = begin(64); E.on.haven = P.stages.findIndex(S => S.k === 'haven'); E.on.havenAt = 'the haven'; E.on.si = E.on.haven + 1; lose(g, M); if (bad.twice) g.realm.trip.party = M.slice();
    for (const b of CT.continuity(g, null)) if (b.k === 'double') no(`Carried back to a haven: ${b.text}.`);
    on(g, O => !(O.queue || []).some(q => q.k === 'rest') && !(O.cur && (O.cur.k === 'rest' || O.cur.kind === 'carried'))); if (bad.hurt) g.heroes[M[0]].injuredUntil = g.clock + RE.DAY;
    if (!g.realm.epics.on) no('A Company beaten once did not go on.'); else { const hurt = M.filter(n => HA.injured(g, g.heroes[n])); if (hurt.length) no(`${hurt.length} of the Company went back in wounded after the day's rest at the haven.`);
      if (g.realm.trip.party.length !== M.length || g.realm.trip.carry.length) no('Somebody is still carried after the day\'s rest at the haven.'); }
    // 2 its levels are a way on, in the journey and through a walk-out
    const L0 = g.realm.epics.on.lv; for (const n of M) g.heroes[n].lv += 8; if (bad.level) delete g.realm.epics.on.lv; g.realm.epics.on.cur = {k: 'deep', at: g.clock, seed: 2};
    if (EP.epicDeepOpts(g).level !== 64) no(`The journey's foes grew with the Company: taken on at 64, now at ${EP.epicDeepOpts(g).level}.`);
    if (!bad.level){ const v = M.map(n => g.heroes[n].lv), O = E.on; delete O.lv; const was = EP.epicDeepOpts(g).level; for (const n of M) g.heroes[n].lv += 4; if (EP.epicDeepOpts(g).level !== was) no('A journey under way in an older save still grows with the Company.'); M.forEach((n, i) => { g.heroes[n].lv = v[i]; }); O.lv = L0; }
    for (let k = 0; k < 9 && E.on; k++) lose(g, M);
    if (E.on || !E.left.karrow) no('Beaten again and again, the Company never walked back out.'); else {
      for (const b of CT.continuity(g, null)) if (b.k === 'double') no(`Walked back out: ${b.text}.`);
      if (E.left.karrow.lv !== L0 && !bad.level) no('The journey forgot its level when the Company walked out.');
      if (EP.epicHour(g), E.ask) no('Osric asks again within the hour of a Company beaten back out.');
      for (const n of M) Object.assign(g.heroes[n], {injuredUntil: 0, graveUntil: null}); g.realm.trip.carry = []; g.realm.trip.party = M.slice();
      delete E.left.karrow.lv; EP.answerEpic(g, true, 'karrow'); if (!EP.epicStarts(g)) no('A beaten Company could not take the journey on again.'); else { EP.epicBegin(g); if (E.on.lv !== P.level) no('A journey left by an older save did not begin again at its own level.'); } } }
  // 3 an older save with a hero both walking and carried: counted once
  { const {g, M} = make(64); g.realm.trip.carry = [M[3]]; const F0 = TR.fieldable(g, P.from), all = (F0.present || []); if (new Set(all).size !== all.length) no('A hero carried and walking in an older save sets out twice.'); }
  // 4 the trailhead: your other pick heeded; a green hero in a seat, or the season gone, never holds the Company there
  { const {g, E} = make(64); EP.answerEpic(g, true, 'karrow'); CO.setNext(g, 'highmoor'); if (!bad.trail) EP.epicHour(g); if (E.go) no('At the trailhead another stop you pick is never heeded.'); }
  { const {g, M, E} = make(64); EP.answerEpic(g, true, 'karrow'); EP.epicHour(g); if (!E.go) no('A Company ready at the trailhead let its journey go.'); g.heroes[M[3]].lv = 5; EP.epicHour(g); if (E.go) no('A Company too green for its journey waits at the trailhead for good.'); }
  return out; }
export const canaryStuck = async () => { const quiet = []; for (const k of ['twice', 'hurt', 'level', 'trail']) if (!(await stuck({[k]: true})).length) quiet.push(k); return quiet.length ? `the old fault put back was not caught: ${quiet.join(', ')}.` : null; };

export async function stat(){
  const out = [], main = readFileSync(new URL('../../src/main.js', import.meta.url), 'utf8');
  if (!/function beginAway\(secs\)\{\s*\n\s*if \(epicHolds\(guild\)\)/.test(main)) out.push(F('error', 'epics', 'Time away is counted while the Company is on an epic (the whole game must wait, 1A).', 'src/main.js beginAway'));
  if (!/function summaryRun\(\)\{\s*\n\s*if \(epicDeepNow\(\)\)/.test(main)) out.push(F('error', 'epics', 'An epic\'s deep could be settled by the summary model.', 'src/main.js summaryRun'));
  if (!/epicShift\(guild, false/.test(main)) out.push(F('error', 'epics', 'The epic is not held while the player looks at another place.', 'src/main.js hallTime'));
  if (!/O\.saves !== epicSaves/.test(main)) out.push(F('error', 'epics', 'No save at the epic\'s stage ends.', 'src/main.js epicFrame'));
  const trip = readFileSync(new URL('../../src/sim/trip.js', import.meta.url), 'utf8'); if (!/epicStarts\(g\)/.test(trip)) out.push(F('error', 'epics', 'The epic may begin without the player watching.', 'src/sim/trip.js'));
  return out; }

/* real contracts at a grade and level: experience and renown a second (the pace epics are paid at) */
export async function contractRate(grade, level, n){
  const RE = await imp('src/sim/realm.js'), G = await imp('src/sim/guild.js'), TR = await imp('src/sim/trip.js'), RU = await imp('src/sim/run.js'), I = await imp('src/sim/items.js'), RNG = await imp('src/sim/rng.js');
  const g = G.newGuild(); g.realm.seed = 777; for (const [nm, h] of Object.entries(g.heroes)){ h.lv = level; h.gear = I.starterKit(RNG.rng(RNG.hashSeed('rate', nm)), h.cls, level - 1); }
  (await imp('tools/epicplay.mjs')).usualCompany(g, Object.keys(g.heroes), level, 777, {RU, I, RNG, RE, G, PE: await imp('src/sim/people.js'), SU: await imp('src/sim/subclasses.js')});      // (the kit the pilot is played in, so like is read against like, 459)
  const sites = RE.SITES.filter(s => s.grade === grade && !s.dyn).slice(0, n); let t = 0, xp = 0, rn = 0, won = 0;
  for (const s of sites){ const CO = await imp('src/sim/company.js'), o = TR.contractOpts(g, s), gs = G.startOf(g, s, CO.fixCompany(g).members.slice()); const run = RU.newRun(Object.assign({seed: RNG.hashSeed('rate', s.id), heard: [], know: {}, growth: {}, guild: gs}, o));
    let k = 0; while (!run.result && k++ < 400000){ RU.step(run); if (run.door && run.state === 'run' && !run.doorPick) run.doorPick = 'in'; }
    t += run.t; xp += (run.stats && run.stats.xp) || 0; if (run.result && run.result.won){ won++; rn += RE.renownFor(s, run.result, false) * (1 + .1*(o.grand || 0)); } }
  return {xp: xp/t, renown: rn/t, won, n: sites.length, t}; }

/* played in four parts side by side (440: the large dungeons of 438 made every journey over half as long again, and one check of
   fourteen journeys ran into its time on GitHub): nothing left out, each part its own check in tools/police/registry.mjs.
   1 the pilot with four and five, the same seed twice, held, the pace; 2 the pilot with six, without founders and
   under-levelled; 3 the journeys of THIRD; 4 every other journey built, a new one included */
const THIRD = ['bell', 'greenway', 'caravan', 'starfall'];
export async function live(o = {}){
  const part = o.quick ? 1 : o.part || 1;
  const out = [], EP = await imp(at), PL = await imp('tools/epicplay.mjs'), CT = await imp('src/sim/continuity.js');
  const runs = o.quick ? [{n: 4}] : part > 2 ? [] : part === 1 ? [{n: 4}, {n: 5}] : [{n: 6}, {n: 4, founders: false}, {n: 4, drop: 54, why: 'under-levelled, so it may be beaten and carried back'}];
  let first = null;
  for (const r of runs){ const label = `${r.founders === false ? 'a party without founders' : `a Company of ${r.n}`}${r.drop ? ` at level ${r.drop}` : ''}`;
    const R = await PL.play({id: 'karrow', seed: 4100, n: r.n, founders: r.founders, drop: r.drop}), x = R.rec;
    if (!x.done && !r.drop) out.push(F('error', 'epics', `The pilot with ${label} did not end: ${x.faults.join('; ') || 'stuck'}.`, at));
    if (x.done && x.end !== 'cinderhold') out.push(F('error', 'epics', `The pilot with ${label} came out at ${x.end}, not Cinderhold.`, at));
    for (const f of new Set(x.faults)) out.push(F('error', 'epics', `${label}: ${f}`, at));
    for (const d of x.dull || []) out.push(F('warn', 'epics', `${label}: a dull stretch: ${d}.`, at + ' trekLeg'));
    for (const b of CT.continuity(R.g, null)) out.push(F('error', 'epics', `${label}, at the end: ${b.text}`, 'src/sim/continuity.js'));
    if (r.drop && !x.wipes) out.push(F('info', 'epics', `${label}: never beaten, so the carry back to a haven was not seen here.`, at));
    if (!first) first = {x, R}; }
  // every other journey built (iq-m5-219: the Bell, the Greenway, the Lost Caravan and the story's three) played from the
  // player's yes to its end: it comes out where it should, no fault, nothing dull, continuity at the end
  if (part > 2) for (const [id, P] of Object.entries(EP.EPICS)){ if (P.kind === 'legend' || !P.built || id === 'karrow' || THIRD.includes(id) !== (part === 3)) continue;
    const R = await PL.play({id, seed: 4100, n: 4}), x = R.rec;
    if (!x.done) out.push(F('error', 'epics', `${P.name} did not end: ${x.faults.join('; ') || 'stuck'}.`, at));
    else if (x.end !== P.to) out.push(F('error', 'epics', `${P.name} came out at ${x.end}, not ${P.to}.`, at));
    for (const f of new Set(x.faults)) out.push(F('error', 'epics', `${P.name}: ${f}`, at));
    for (const d of x.dull || []) out.push(F('warn', 'epics', `${P.name}: a dull stretch: ${d}.`, at + ' trekLeg'));
    for (const b of CT.continuity(R.g, null)) out.push(F('error', 'epics', `${P.name}, at the end: ${b.text}`, 'src/sim/continuity.js'));
    out.push(F('info', 'epics', `${P.name}: ${Math.round(x.hours)} game hours, ${Math.round(x.realMin)} minutes at normal speed, ${x.deeps} deeps, ${x.wipes} beaten, renown +${x.renown}.`, at)); }
  if (part > 1) return out;
  // the same seed plays the same
  if (!o.quick){ const A = await PL.play({id: 'karrow', seed: 4100, n: 4}); if (A.rec.renown !== first.x.renown || Math.round(A.rec.hours) !== Math.round(first.x.hours)) out.push(F('error', 'epics', 'The same epic on the same seed played differently.', at)); }
  // held, it never moves
  { const g = first.R.g, E = EP.fixEpics(g); E.on = {id: 'karrow', si: 2, seq: 1, try: 0, seed: 1, party: Object.keys(g.heroes).slice(0, 4), bud: {warm: 1, light: 1, food: 1}, way: [], haven: -1, remember: {}, paid: {deepT: 0, xp: 0, gold: 0, renown: 0, sceneT: 0, owed: 0}, saves: 0, cur: {k: 'rest', until: (g.clock || 0) + 100, at: g.clock}, queue: []};
    const T0 = g.realm.trip; g.realm.trip = {phase: 'epic', epic: 'karrow', party: E.on.party, carry: []}; const u0 = E.on.cur.until; EP.epicShift(g, false, 500); EP.epicStep(g);
    if (!(E.on && E.on.cur && E.on.cur.until === u0 + 500)) out.push(F('error', 'epics', 'The epic moved on while held.', at + ' epicShift')); E.on = null; g.realm.trip = T0; }
  // the pace: experience and renown an hour against contracts at the grade and level (a tenth or so either way)
  { const x = first.x, C = await contractRate(6, 62, o.quick ? 2 : 5), secs = x.hours*75;
    const er = x.renown/secs, rr = C.renown > 0 ? er/C.renown : 0;
    out.push(F('info', 'epics', `The pilot paid ${(er*3600).toFixed(1)} renown an hour of the clock against ${(C.renown*3600).toFixed(1)} from ${C.n} contracts at Grade VI (${(rr*100).toFixed(0)}%); ${Math.round(x.hours)} game hours, ${Math.round(x.realMin)} minutes at normal speed.`, at));
    if (rr && (rr < .75 || rr > 1.25)) out.push(F('warn', 'epics', `The pilot pays ${(rr*100).toFixed(0)}% of a contract's renown an hour (the design: within a tenth or so).`, at + ' EPIC_RATE, epicAfterDeep')); }
  return out; }
