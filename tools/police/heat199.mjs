// The Heat dial and the commissions (iq-m5-203; the design of 8 Nov, sections 4 and 5, signed off "all as recommended").
// The policing's pass:
//   data  the dial's numbers (0 to 5, opening at rank E, the steps by grade, about an eighth more gold and materials a
//         step); the Steward's rules (set aside for quests, story steps and first clears, a step dropped after a loss, capped
//         by the grade, every modifier barred means none); never the same set twice running; a squad and a quest's dungeon
//         never carry it; what Heat pays never touches XP, levels or renown; the commissions' board (three dailies a day,
//         two weeklies a week, kept seven and fourteen days, never past them, nothing filled while nothing is done, a met
//         weekly chosen by the Steward after two days, nothing paid in XP or renown); the Steward's lean only in his own
//         ordinary pick; the tips and the handbook pages
//   sim   a guild played for months with the dial up: Heat only on the Company's ordinary contracts, within the grade's
//         steps, never on a first clear or a quest's dungeon; the board within its limits every day
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const read = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const AT = 'src/sim/heat.js', AC = 'src/sim/commissions.js';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', 'heat and commissions (iq-m5-203)', t, w || AT));
  const H = await imp('src/sim/heat.js'), C = await imp('src/sim/commissions.js'), G = await imp('src/sim/guild.js'), Re = await imp('src/sim/realm.js'), Tr = await imp('src/sim/trip.js'), TIPS = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (!same(H.STEPS, [0, 0, 1, 2, 2, 3, 3, 4, 5, 5, 5]) || H.HEAT_MAX !== 5) err(`The steps by grade are ${H.STEPS}, not 1 at II, 2 at III and IV, 3 at V and VI, 4 at VII, 5 at VIII and the mythic grades past it (M6.5).`);
  if (H.HEAT_TUNE.rank !== 'E') err(`The dial opens at rank ${H.HEAT_TUNE.rank}, not E.`);
  if (Math.abs(H.HEAT_TUNE.gold - .12) > .005 || Math.abs(H.HEAT_TUNE.mats - .12) > .005) err('A step does not pay about 12% more gold and materials.');
  const site = g => Re.SITES.find(s => s.grade === g && !s.dyn), fresh = rank => { const g = G.newGuild(); g.realm.rank = rank; H.fixHeat(g); return g; };
  { const g = fresh('F'); H.setHeat(g, 3); if (H.heatFor(g, site(5), 7, 6, {}).n) err('Heat applies below rank E.'); }
  { const g = fresh('S'); H.setHeat(g, 5);
    for (let gr = 1; gr <= 8; gr++){ const n = H.heatFor(g, site(gr), 11, Re.GRADES[gr].floors, {}).n; if (n !== H.stepsAt(gr)) err(`At Grade ${gr} the dial at 5 gives ${n} steps, not ${H.stepsAt(gr)}.`); }
    if (H.heatFor(g, site(8), 3, 7, {quest: true}).n) err('Heat is not set aside for a quest or a story step.');
    if (H.heatFor(g, site(8), 3, 7, {first: true}).n) err('Heat is not set aside for a first clear.');
    g.realm.heat.drop = 1; if (H.heatFor(g, site(8), 3, 7, {}).n !== 4) err('No step is dropped after a loss.'); g.realm.heat.drop = 0;
    g.charter.heatBar = H.ALL_MODS.slice(); if (H.heatFor(g, site(8), 3, 7, {}).n) err('Heat still draws with every modifier barred.'); g.charter.heatBar = [];
    for (const k of H.ALL_MODS){ if (k === 'tyrant' && !H.HEAT_HOOKS.tyrant) continue; }
    if (H.heatPool(8, [], 7).includes('tyrant') && !H.HEAT_HOOKS.tyrant) err('Tyrant is drawn before the boss mechanics register it.');
    // never the same set twice running
    let rep = 0; for (let s = 1; s <= 60; s++){ const a = H.heatFor(g, site(5), s, 6, {}); g.realm.heat.last = a.mods; const b = H.heatFor(g, site(5), s + 1000, 6, {}); if (same(a.mods.slice().sort(), b.mods.slice().sort())) rep++; }
    if (rep) err(`The same set came twice running ${rep} times in 60.`); }
  // the Steward's application as the Company sets out: a squad and a quest never carry it
  { const s = Tr.contractOpts.toString(); if (!/noHeat/.test(s) || !/!quest/.test(s)) err('contractOpts lets a squad or a quest\'s dungeon carry Heat.', 'src/sim/trip.js'); }
  if (!/contractOpts\(g, site, T\.ent, true\)/.test(read('src/sim/squads.js'))) err('A squad asks for its contract without setting Heat aside.', 'src/sim/squads.js');
  // what it pays: gold and materials, never XP, levels or renown
  { const g = fresh('C'); g.realm.renown = 1234; const hero = Object.keys(g.heroes)[0], xp0 = JSON.stringify(Object.values(g.heroes).map(h => [h.lv, h.xp]));
    const it = {rar: 'epi'}, run = {result: {won: true, gold: 1000}, items: [it, it], heroes: [], ropts: {heat: {n: 2, mods: ['fortified', 'hunted']}, grade: 4}};
    const gold0 = g.gold, got = H.heatSettle(g, run, (gg, n) => { gg.gold += n; }, Re.dayNo, (await imp('src/sim/items.js')).salvageYield);
    if (!got || got.gold !== 240 || g.gold - gold0 !== 240) err(`Heat 2 on 1,000 gold paid ${got && got.gold}, not 240.`);
    if (!got || !got.mats || !got.mats.dust) err('Heat paid no materials.');
    if (g.realm.renown !== 1234 || JSON.stringify(Object.values(g.heroes).map(h => [h.lv, h.xp])) !== xp0) err('Heat\'s pay touched renown, levels or XP.');
    if (!Object.keys(g.realm.heat.deeds).length) err('A win at Heat left no deed.'); if (!hero) err('A new guild has no heroes.'); }
  { const s = read('src/sim/away.js'); if (!/HEAT_AWAY/.test(s) || !/HK\.find/.test(s)) err('The summary model does not read the dial.', 'src/sim/away.js'); }
  // the commissions' board
  { const g = fresh('C'); g.realm.lastDay = 0; for (let d = 0; d < 30; d++){ g.clock = (d + .5)*Re.DAY; C.commissionsDay(g); const bad = C.commFaults(g); if (bad.length){ err(`The board on day ${d}: ${bad.join('; ')}.`, AC); break; } }
    const L = C.fixComm(g).list; if (L.filter(c => c.size === 'd').length !== C.COMM.daily*C.COMM.keepD) err(`After a month with nothing done, the board holds ${L.filter(c => c.size === 'd').length} dailies, not three a day for seven days.`, AC);
    if (L.some(c => c.got || c.done)) err('A commission filled with nothing done.', AC);
    if (L.filter(c => c.size === 'w').length < C.COMM.weekly || L.filter(c => c.size === 'w').length > C.COMM.weekly*2 + 2) err(`The board holds ${L.filter(c => c.size === 'w').length} weeklies.`, AC);
    // a met weekly: the player's choice, else the Steward's after two days; never XP or renown
    const w = L.find(c => c.size === 'w'); w.got = w.need - 1; const r0 = g.realm.renown || 0, xp0 = JSON.stringify(Object.values(g.heroes).map(h => [h.lv, h.xp]));
    const fake = {result: {won: true, stats: {solved: 9, elites: 9}, gems: [{}]}, heroes: [], ropts: {grade: 8, heat: {n: 1}, bosses: {final: {fam: w.fam}}}}; fake.result.boss = {slain: true};
    C.commContract(g, fake); C.commAct(g, 'drink', 1, 2);
    if (w.kind !== 'squads' && !w.done) err(`A weekly (${w.kind}) was not met by the work that fills it.`, AC);
    if (w.done && !C.chooseReward(g, w.id, 1)) err('A met weekly\'s reward cannot be chosen.', AC);
    if ((g.realm.renown || 0) !== r0 || JSON.stringify(Object.values(g.heroes).map(h => [h.lv, h.xp])) !== xp0) err('A commission paid XP, levels or renown.', AC);
    const w2 = C.fixComm(g).list.find(c => c.size === 'w' && !c.done); if (w2){ w2.got = w2.need; w2.done = Re.dayNo(g); g.clock += C.COMM.pickDays*Re.DAY + 1; C.fixComm(g).day = -1; C.commissionsDay(g); if (C.fixComm(g).list.includes(w2)) err('A met weekly waits past two days for a choice.', AC); } }
  // the lean is only in the Steward's own ordinary pick
  { const s = read('src/sim/realm.js'), pc = s.slice(s.indexOf('export function pickContract'), s.indexOf('export function pickContract') + 3000);
    if (!/commLean/.test(pc)) err('The Steward does not lean towards commissions in his pick.', 'src/sim/realm.js');
    for (const f of ['src/sim/trip.js', 'src/sim/company.js']) if ((read(f).match(/commLean\(/g) || []).length > 1) err(`${f} uses the lean outside the words that say so.`, f); }
  // tips and pages
  const T = TIPS.TIPS || {}, tip = k => (TIPS.tipOf ? TIPS.tipOf(k) : T[k]);
  for (const k of ['heat', 'heatBar', 'heatDeed', 'commissions', 'commPin', ...H.ALL_MODS.map(m => 'heat:' + m)]){ const t = tip(k); if (!t || !t.how) err(`The tip "${k}" is missing or has no HOW.`, 'src/view/tips.js'); }
  for (const id of ['heat', 'commissions']) if (!HB.pageById(id)) err(`The handbook has no page "${id}".`, 'src/view/handbook.js');
  // talk for the new situations (the standing rule of 11 Nov): every voice has its lines for a floor under Heat and a
  // guardian made stronger, the chronicle, chit-chat about commissions and the dial, the wall; counts only
  { const HT = await imp('src/sim/heattalk.js'), VOICES = ['gruff', 'dry', 'grand', 'warm', 'eager', 'nervous', 'blunt', 'poetic', 'devout', 'sly', 'cheerful', 'stoic', 'fierce'];
    for (const [k, t] of Object.entries(HT.HEAT_T)) for (const part of ['open', 'reply']) for (const v of VOICES) if (!((t[part] || {})[v] || []).length) err(`The talk topic ${k} has no ${part} lines in the ${v} voice.`, 'src/sim/heattalk.js');
    for (const [k, L] of Object.entries(Object.assign({}, HT.COMM_SAY, HT.HEAT_SAY, HT.WALL_HEAT, HT.HEAT_LOG))) if (!L.length) err(`The talk table ${k} is empty.`, 'src/sim/heattalk.js');
    for (const k of Object.keys(HT.WALL_HEAT)) if (!HT.WALL_HEAT_REPLY[k]) err(`The wall's ${k} draws no replies.`, 'src/sim/heattalk.js');
    const FIT = (await imp('src/sim/talk.js')).TALK_FIT, all = JSON.stringify(HT).match(/"[^"]{2,}"/g) || [], long = all.filter(t => t.length - 2 > FIT);
    if (long.length) err(`${long.length} Heat or commission lines are longer than a bubble takes.`, 'src/sim/heattalk.js');
    if (!/note\(run, 'heat_on'/.test(read('src/sim/run.js')) || !/note\(run, 'heat_guard'/.test(read('src/sim/run.js'))) err('The run never notes a floor under Heat or a guardian made stronger.', 'src/sim/run.js');
    if (!/COMM_SAY/.test(read('src/sim/chitchat.js')) || !/WALL_HEAT/.test(read('src/sim/wall.js'))) err('Chit-chat or the wall never reads the Heat and commission lines.');
    out.push(F('info', 'heat and commissions (iq-m5-203)', `Talk: ${Object.keys(HT.HEAT_T).length} dungeon topics in ${VOICES.length} voices, ${all.length} lines in all (chronicle, chit-chat, wall).`, 'src/sim/heattalk.js')); }
  return out;
}

export async function sim(o){
  const out = [], err = (t, w) => out.push(F('error', 'heat and commissions (iq-m5-203)', t, w || AT));
  const { player } = await import('./sim.mjs'), H = await imp('src/sim/heat.js'), C = await imp('src/sim/commissions.js');
  const DAYS = o && o.quick ? 400 : 900, {g, advance, M, hooks} = await player(4417); const { dayNo, siteById, DAY } = M.Re;
  H.setHeat(g, 5); let heatRuns = 0, bad = 0, firsts = 0, checked = 0;
  hooks.delve.push(T => { checked++; const site = siteById(T.site), opts = M.Tr.contractOpts(g, site), st = g.realm.sites[site.id] || {};
    if (opts.heat && !opts.heat.rift){ heatRuns++; if (opts.heat.n > H.stepsAt(site.grade)) bad++; if (!st.clears){ firsts++; } if (opts.quest) err(`Heat on a quest's dungeon at ${site.name}.`); }
    { const sq = M.Tr.contractOpts(g, site, T.ent, true).heat; if (sq && !sq.rift) err('A squad\'s contract carries Heat.'); } });
  let lastDay = -1;
  while (dayNo(g) < DAYS){ advance(M.Re.HOUR); if (dayNo(g) !== lastDay){ lastDay = dayNo(g); const f = C.commFaults(g); if (f.length){ err(`The board on day ${lastDay}: ${f.join('; ')}.`, AC); break; } } }
  if (bad) err(`${bad} contracts carried more Heat than their grade allows.`);
  if (firsts) err(`${firsts} first clears carried Heat.`);
  const CM = C.fixComm(g);
  out.push(F('info', 'heat and commissions (iq-m5-203)', `${DAYS} days at the dial's top: ${checked} contracts, ${heatRuns} under Heat; commissions posted ${CM.n - 1}, met ${CM.met}, gold paid ${CM.paidGold}; Heat deeds ${Object.keys(g.realm.heat.deeds).join(', ') || 'none'}.`, AT));
  return out;
}
