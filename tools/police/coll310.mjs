// The collections catching up with M6 as built (CG1; the collections design signed off 17 Nov, docs/designs/collections-design.html,
// D1B D2A D3A D4A D5A D6A). The policing's pass:
//   data    the Book of Deeds' chapters War, Beasts and Together, each deed with its tip, HOW and handbook page, its hint
//           never a count; the great beasts' curio set (one a kind, each its own icon, never another's shape, a tip with a
//           HOW); the beasts' three relics (each its own 11 x 11 icon, a power of today's kinds under today's caps, their
//           own share of the realm so the road's and the dealers' are untouched, never a sure find); each beast kind's
//           trophy drawn and its great board by tier (the elder ones gilded for the great wall); the Hall of Fame's new
//           records with their tips; the talk bank's situation for the finds; the one shared cap at every book's most
//   sim     a guild played a few days, then M6 as built worked through its own code (every kind of great beast brought
//           down with the Company, a rival's kill, a raid on that rival's hall, a joint run, an ally's shared work, a
//           truce, a pact, the walls): every new deed reachable, an old save's read back quietly, each kind's curio
//           carried home once, a beast relic only from an elder beast and never sure, the rival's kill leaving its head on
//           their wall (drawn there in the raid, view/rivalhall.js) and the raid carrying it home (D6A), the Hall of Fame's
//           counts by kind, halls and joint runs (and read back the same from an older save), the cap held and never XP
//           or renown from a book, and the whole of it the same twice
// The canary: the same guild with the head left on the rival's wall, the curios lost or the cap broken must be caught
// (canary()). Run on its own: node tools/police/coll310.mjs
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { setupFail } from './honest.mjs';
import { player } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));
const AREA = 'collections and M6 (CG1)';
const NEW_CH = ['war', 'beasts', 'together'];

export async function data(){
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/sim/deeds.js'));
  const D = await imp('src/sim/deeds.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), CU = await imp('src/sim/curios.js'), CA = await imp('src/view/curioart.js');
  const RL = await imp('src/sim/relics.js'), RA = await imp('src/view/relicart.js'), BD = await imp('src/sim/beastdata.js'), TA = await imp('src/view/trophyart.js'), C = await imp('src/sim/collections.js'), TB = await imp('src/sim/talkbank.js'), G = await imp('src/sim/guild.js'), FA = await imp('src/sim/fame.js');
  // the three chapters (D4A), their deeds, tips and hints
  const COUNT = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|some|all|most|none) of the\b|\bout of\b|\bleft\b|\bremain|\bmore deeds?\b|\bstill to\b/i;
  for (const k of NEW_CH){ const c = D.chapterOf(k); if (!c){ err(`The Book of Deeds has no chapter ${k}.`); continue; }
    const L = D.deedsOf(k); if (L.length < 5) err(`The chapter ${c.name} has only ${L.length} deeds (the design asks for about six to eight).`);
    for (const b of Object.keys(c.boon)) if (!C.BOON_KINDS[b]) err(`The chapter ${c.name} gives ${b}: only gold, mending and standing.`);
    const t = TP.tipOf('deedch:' + k); if (!t || !t.how) err(`The chapter ${c.name} has no tip with a HOW.`, 'src/view/tips.js');
    for (const d of L){ const q = TP.tipOf('deed:' + d.id); if (!q || !q.how) err(`The deed ${d.name} has no tip with a HOW.`, 'src/view/tips.js'); else if (q.page !== 'collections') err(`The deed ${d.name}'s tip does not lead to the handbook's collections page.`, 'src/view/handbook.js');
      if (COUNT.test(d.hint)) err(`The hint for ${d.id} reads like a count: "${d.hint}".`);
      if (/\.\.\.|…/.test(d.name + d.what + d.how + d.hint)) err(`The deed ${d.id} is cut short with dots.`);
      if (typeof d.test !== 'function') err(`The deed ${d.id} has no test.`); } }
  for (const id of ['beast_lesser', 'beast_elder', 'beast_great', 'beast_giant']){ const d = D.deedById(id); if (!d) err(`The deed ${id} is gone.`); else if (d.ch !== 'beasts') err(`The deed ${id} is not in the Beasts chapter.`); }
  const page = HB.HANDBOOK.find(p => p.id === 'collections'); if (!page || !/War, Beasts and Together/.test(page.what)) err('The handbook\'s collections page does not name the chapters War, Beasts and Together.', 'src/view/handbook.js');
  // the great beasts' curio set: one a kind, each its own shape, never one shared with any other curio
  const set = CU.SETS.beasts; if (!set || set.open || !set.beasts) err('The Cabinet has no great beasts\' set to complete.', 'src/sim/curios.js SETS');
  const shapesUsed = {}; for (const c of Object.values(CU.CURIOS)) (shapesUsed[c.shape] || (shapesUsed[c.shape] = [])).push(c.id);
  const shapeKey = n => JSON.stringify(n);
  for (const k of BD.KIND_IDS){ const c = CU.beastCurio(k); if (!c){ err(`The great beast ${k} has no curio in the beasts' set.`, 'src/sim/curios.js'); continue; }
    if (c.set !== 'beasts') err(`The curio ${c.name} is not in the beasts' set.`, 'src/sim/curios.js');
    if (!CA.CURIO_SHAPES.includes(c.shape)) err(`The curio ${c.name} has no icon (shape ${c.shape}).`, 'src/view/curioart.js');
    if ((shapesUsed[c.shape] || []).length > 1) err(`The curio ${c.name} shares its icon with ${shapesUsed[c.shape].filter(x => x !== c.id).join(', ')}: every curio its own (Unique and detailed).`, 'src/view/curioart.js');
    const t = TP.tipOf('curio:' + c.id); if (!t || !t.how || !/Company/.test(t.how)) err(`The curio ${c.name} has no tip with its own HOW.`, 'src/view/placetips.js');
    for (const s of [c.name, c.what]) if (/\.\.\.|…/.test(s)) err(`"${s}" is cut short with dots.`, 'src/sim/curios.js'); }
  if (!TP.tipOf('curioset:beasts') || !TP.tipOf('curioset:beasts').how) err('The beasts\' set has no tip with a HOW.', 'src/view/placetips.js');
  if (CU.setOf('beasts').length !== BD.KIND_IDS.length) err(`The beasts' set holds ${CU.setOf('beasts').length} curios for ${BD.KIND_IDS.length} kinds.`, 'src/sim/curios.js');
  // every curio shape drawn differently (the pixels, not just the name)
  { const seen = new Map(); for (const k of CA.CURIO_SHAPES){ const px = shapeKey(CA.shapePixels(k)); if (seen.has(px)) err(`The curio icons ${seen.get(px)} and ${k} are drawn alike.`, 'src/view/curioart.js'); seen.set(px, k); } }
  // the beasts' relics: three, each its own icon, today's kinds and caps (D2A), their own share
  const BR = Object.keys(RL.BEAST_RELICS || {}); if (BR.length !== 3) err(`There are ${BR.length} beasts' relics (the design asks for three).`, 'src/sim/relics.js BEAST_RELICS');
  const icons = new Map(Object.entries(RA.RELIC_ICONS).map(([id, I]) => [I.join('|'), id]));
  for (const id of BR){ const N = RL.RELICS[id], I = RA.RELIC_ICONS[id]; if (!N){ err(`The beasts' relic ${id} is not a relic.`, 'src/sim/relics.js'); continue; }
    if (!I || I.length !== 11 || I.some(r => r.length !== 11)) err(`The relic ${N[0]} has no 11 x 11 icon.`, 'src/view/relicart.js');
    else if (icons.get(I.join('|')) !== id) err(`The relic ${N[0]} is drawn like ${icons.get(I.join('|'))}.`, 'src/view/relicart.js');
    if (!(N[1] in RL.RELIC_CAP)) err(`The relic ${N[0]}'s power (${N[1]}) is not one of today's capped kinds (D2A).`, 'src/sim/relics.js');
    else if (N[2] > RL.RELIC_CAP[N[1]]) err(`The relic ${N[0]} alone passes its kind's cap.`, 'src/sim/relics.js');
    if (!['rimehorn', 'gryphon', 'wealdfather', 'behemoth'].includes(RL.BEAST_RELICS[id]) || BD.KINDS[RL.BEAST_RELICS[id]].tier !== 'elder') err(`The relic ${N[0]} comes from ${RL.BEAST_RELICS[id]}, not an elder beast.`, 'src/sim/relics.js');
    const t = TP.tipOf('relic:' + id); if (!t || !t.how || !/Never a sure find/.test(t.how)) err(`The relic ${N[0]} has no tip with its own HOW.`, 'src/view/tips.js');
    for (const seed of [1, 4100, 7300]) if (RL.relicShare({realm: {seed}}, id) !== 'beast') err(`Realm ${seed}: the relic ${N[0]} is in the ${RL.relicShare({realm: {seed}}, id)} share, not the beasts' own.`, 'src/sim/relics.js relicShare'); }
  // the road's and the dealers' shares untouched by them: the dealers' share chosen among the others as before
  for (const seed of [1, 4100, 5200, 7300, 99991]){ const g = {realm: {seed}}, block = Object.keys(RL.RELICS).filter(id => RL.relicShare(g, id) === 'block');
    if (block.some(id => BR.includes(id)) || block.length !== RL.RELIC_SUPPLY.block) err(`Realm ${seed}: the dealers' share is ${block.length} relics (${RL.RELIC_SUPPLY.block} wanted, none of the beasts').`, 'src/sim/relics.js relicShare'); }
  // never a sure find: a guild with every podium free still finds none on a high roll, one on a low roll; none from a lesser beast
  { const g = G.newGuild(); g.realm.seed = 4100; if (RL.beastRelic(g, 'rimehorn', () => .999)) err('A beast relic came on the highest roll: a sure find.', 'src/sim/relics.js beastRelic');
    if (RL.beastRelic(g, 'rimehorn', () => 0) !== 'rimeheart') err('The Rimehorn does not carry its own heart-ice on the lowest roll.', 'src/sim/relics.js beastRelic');
    if (RL.beastRelic(g, 'thornback', () => 0)) err('A lesser beast gave one of the elder beasts\' relics.', 'src/sim/relics.js beastRelic'); }
  // trophies: each kind's head drawn, the great board by tier
  for (const k of BD.KIND_IDS){ const L = BD.KINDS[k].look; if (TA.trophyLookOf(L) !== L) err(`The great beast ${k} has no head of its own in the trophy hall (${L}).`, 'src/view/trophyart.js'); }
  if (TA.greatBoardPixels){ const key = t => [...TA.greatBoardPixels(t).entries()].sort().join(';'), a = key('lesser'), b = key('elder'), c = key('great');
    if (a === b || b === c || a === c) err('The great mounts\' boards are not drawn by tier (lesser, elder, great).', 'src/view/trophyart.js greatBoard'); }
  else err('The trophy art gives no way to read a great board by tier.', 'src/view/trophyart.js');
  // the Hall of Fame's records and the talk
  for (const k of ['fameKinds', 'fameHalls', 'fameJoint']){ const t = TP.tipOf(k); if (!t || !t.how) err(`No tip with a HOW for ${k}.`, 'src/sim/fame.js'); else if (t.page !== 'collections') err(`The tip ${k} does not lead to the collections page.`, 'src/view/handbook.js'); }
  const Fe = TB.FEATURES['iq-m5-310cg']; if (!Fe || !(Fe.topics || []).length) err('The talk bank answers no situation for CG1 (iq-m5-310cg).', 'src/sim/talkbank.js FEATURES');
  else for (const id of Fe.topics){ const T = TB.TOPICS.find(z => z.id === id); if (!T) err(`The talk bank's situation ${id} is missing.`, 'src/sim/talkbank.js'); else if (!TB.SAMPLES[id]) err(`The situation ${id} has no samples for the policing.`, 'src/sim/talkbank.js SAMPLES');
    else for (const v of TB.SAMPLES[id]) if (!['say', 'ex'].some(kind => TB.linesOf(T, kind, v).length)) err(`The situation ${id} has nothing to say for ${JSON.stringify(v)}.`, 'src/sim/talkbank.js'); }
  // the one shared cap with every book at its most (D5A), and never XP or renown
  { const g = G.newGuild(); D.fixDeeds(g); for (const c of D.CHAPTERS) g.deeds.whole[c.k] = 1; FA.fixFame(g); for (let n = 1; n <= 8; n++) g.fame.firsts[n] = {day: 1, site: 'x', name: 'x'}; g.cabinetSets = Object.keys(CU.SETS);
    for (const k of Object.keys(C.BOON_KINDS)) for (const reg of [undefined, null, 'vellmarch', 'frostspine']) if (C.collBoon(g, k, reg) > C.COLL_CAP + 1e-9) err(`Every book at its most gives ${k} past the cap.`, 'src/sim/collections.js');
    if (Object.keys(set.boon).some(k => /xp|renown|level/i.test(k))) err('The beasts\' set gives XP or renown.', 'src/sim/curios.js'); }
  if (!out.length) out.push(F('info', AREA, `the chapters ${NEW_CH.join(', ')} (${NEW_CH.map(k => D.deedsOf(k).length).join(', ')} deeds), ${CU.setOf('beasts').length} beast curios, ${BR.length} beast relics, the great boards by tier, three Hall of Fame records and the talk in place`, 'src/sim/deeds.js'));
  return out; }

/* the guild: a few days played, then M6 as built worked through its own code. Returns {g, notes} */
export async function scenario(seed){
  const P = await player(seed), g = P.g, Re = P.M.Re;
  for (let h = 0; h < 4*24; h++) P.advance(Re.HOUR);
  const BE = await imp('src/sim/beasts.js'), BD = await imp('src/sim/beastdata.js'), WB = await imp('src/sim/warband.js'), WR = await imp('src/sim/waitroom.js'), TO = await imp('src/sim/together.js'), VA = await imp('src/sim/vault.js');
  const W0 = await imp('src/sim/world.js'), CO = await imp('src/sim/company.js'), RN = await imp('src/sim/rng.js'), FA = await imp('src/sim/fame.js');
  g.realm.rank = 'A'; const day = Re.dayNo(g), names = CO.fixCompany(g).members.filter(n => g.heroes[n]), notes = {};
  const rivals = ((g.realm.rivals || {}).list || []).filter(q => q.alive && !q.cult && q.banner);
  if (rivals.length < 3 || names.length < 3) return {g, notes, fail: `the guild has ${rivals.length} rivals and ${names.length} in the Company`};
  const [q1, q2, q3] = rivals; const B = BE.fixBeasts(g);
  const mk = (kind, learned) => { const K = BD.KINDS[kind], P0 = W0.PLACES.find(p => p.region === K.homes[0] && !p.dyn) || W0.PLACES.find(p => !p.dyn);
    const b = {id: ++B.n, kind, tier: K.tier, born: day, region: K.homes[0], since: day, phase: 'roam', near: P0.id, from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: [], learned: learned || 0, remember: 0, tries: 0, passed: false, offered: 0};
    B.list.push(b); return b; };
  // a rival brings down the Thornback first: its head goes up on their wall (D6A)
  const rb = mk('thornback'); BE.rivalKill(g, rb, q1, true, day, RN.rng(RN.hashSeed('coll310', seed)));
  notes.headAt = (q1.trophies || []).map(t => t.kind);
  notes.inputs = WB.raidInputs(g, q1, {names}, g.clock || 0).host.heads.map(t => t.look);
  try { const R = await imp('src/sim/run.js'), VR = await imp('src/view/rivalhall.js'), run = R.newRaid(WB.raidInputs(g, q1, {names}, g.clock || 0)); VR.dressRival(run); notes.drawn = (run.trophies || []).filter(t => t.k === 'great').map(t => t.look); }
  catch (e) { notes.drawn = null; notes.drawnWhy = e.message; }
  // every kind brought down by the guild with the Company in the fight (the Thornback's kind come again, wiser)
  notes.kills = []; for (const k of BD.KIND_IDS){ const r = BE.beastShare(g, mk(k, k === 'thornback' ? 1 : 0), names, 1, {}, null); notes.kills.push([k, !!(r && r.won), (r && r.finds) || {}]); }
  // a giant beyond a cleared dungeon's lair, its fight's end as the hunt plays it
  { const site = (await imp('tools/realopts.mjs')).gradeSites(5)[0]; BE.huntEnd(g, {hunt: {k: 'giant', id: site.id, names: names.slice(), name: 'the Mountain Jarl', res: {bt: {hpF: 0, rank: {dealt: names.map((n, i) => [n, 100 - i])}}, hp: {}, downed: [], lost: false}}}); }
  // the raid on the rival's hall that holds the head: what they took from us won back with it; a relic off their podium in time
  const V = VA.fixVault(g); V.stolen.push({by: q1.id, name: q1.name, until: (g.clock || 0) + Re.DAY, gold: 0, items: [], trophy: null, relic: null});
  const free = Object.keys((await imp('src/sim/relics.js')).RELICS).find(id => !['rimeheart', 'eyrie', 'wealdacorn'].includes(id) && !(g.relics.owned || []).some(o => o.id === id)); q1.relics = (q1.relics || []).concat([free]);
  const Wr = WB.fixWar(g); notes.raids = [];
  for (let i = 0; i < 8 && !notes.raids.some(x => x.relic); i++){ Wr.band = {by: q1.id, at: (g.clock || 0) + i*3600, name: q1.name, cols: q1.banner.cols.slice(), names: names.slice(), result: {carried: 3, share: .6, fallen: [], sealed: []}, inputs: {}, report: 'true'};
    const o = WB.settleWar(g); notes.raids.push({won: o && o.won, head: o && o.head, relic: o && o.relic, back: !!(o && o.back)}); }
  WB.noteRaidOnUs(g, q1, true);      // their revenge, beaten off
  Wr.ask = {kind: 'truce', id: q1.id, name: q1.name, at: g.clock || 0, until: (g.clock || 0) + 3600, def: true}; WB.answerAsk(g, true);
  Wr.fort = Math.max(1, Wr.fort || 0);
  // guilds together: two pacts, a joint run, a town held, a caravan, a hunt, the hall defended, a coalition
  const T = TO.fixTogether(g); for (const q of [q2, q3]) if (!T.pacts.some(p => p.id === q.id)){ T.offer = {id: q.id, at: g.clock || 0, until: (g.clock || 0) + 2*Re.DAY}; TO.answerPact(g, true); }
  WR.jointDone(g, q2, 'the Sunken Crypt', true);
  for (const rec of [{kind: 'held', place: 'Greywater'}, {kind: 'caravan', place: 'Saltmere', won: true}, {kind: 'hunt', beast: 'the Mirecoil', won: true}, {kind: 'defend', held: true}]) TO.shareWith(g, q2.id, 'Worked beside the «G».', {record: rec});
  WB.noteRecord(g, {kind: 'coalition', id: q3.id, name: q3.name, wins: 2});
  // a great fight's ranking with the Company first and its healer named
  const F = FA.fixFame(g); (F.ranks || (F.ranks = [])).push({day, what: 'the hunt for the Rimehorn', places: [[names[0], 1]], heal: names[1], won: true, prize: null});
  return {g, notes}; }

/* everything the scenario must leave true; M the modules (a broken cap's for the canary) */
export async function judge(g, notes, o = {}){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/sim/deeds.js')), clone = x => JSON.parse(JSON.stringify(x));
  const D = await imp('src/sim/deeds.js'), CU = await imp('src/sim/curios.js'), BD = await imp('src/sim/beastdata.js'), FA = await imp('src/sim/fame.js'), VA = await imp('src/sim/vault.js'), RL = await imp('src/sim/relics.js'), C = o.C || await imp('src/sim/collections.js');
  // every new deed reachable, and read back from an older save quietly (the ones the save only noted as they happened aside)
  D.checkDeeds(g); for (const k of NEW_CH) for (const d of D.deedsOf(k)) if (!D.deedDone(g, d.id)) err(`The deed "${d.name}" (${k}) was not reached by a guild that did it.`);
  { const h = clone(g); delete h.deeds; const fl = h.realm.feed.length; D.checkDeeds(h); if (h.realm.feed.length !== fl) err('An older save\'s first reading of the new chapters wrote lines in the feed.');
    const notedOnly = new Set(['beast_lesser', 'beast_elder', 'beast_great', 'beast_giant']);
    for (const k of NEW_CH) for (const d of D.deedsOf(k)) if (!notedOnly.has(d.id) && !D.deedDone(h, d.id)) err(`The deed "${d.name}" is not read back from what an older save records.`); }
  // each kind's curio carried home once
  const have = id => [...CU.shelf(g), ...CU.carried(g)].filter(q => q.id === id).length;
  for (const k of BD.KIND_IDS){ const c = CU.beastCurio(k); if (!c) continue; const n = have(c.id); if (n !== 1) err(`The curio of ${k} is held ${n} times after its kind fell to the Company (once wanted).`, 'src/sim/beasts.js beastShare'); }
  // the relics: only the elder beasts' own share, each held once
  const H = RL.holders(g); for (const [k, , f] of notes.kills || []) if (f.relic && BD.KINDS[k].tier !== 'elder') err(`A ${BD.KINDS[k].tier} beast gave the relic ${f.relic}.`, 'src/sim/relics.js beastRelic');
  for (const id of Object.keys(RL.BEAST_RELICS)) if (H[id] != null && H[id] !== 'guild') err(`The beasts' relic ${id} is held by ${H[id]} with no raid to take it there.`, 'src/sim/relics.js');
  for (const kind of ['rest', 'mend', 'home']){ const v = RL.relicPower(g, kind); if (v > RL.RELIC_CAP[kind] + 1e-9) err(`The relics' ${kind} power ${v} passes its cap.`, 'src/sim/relics.js'); }
  // D6A: the rival's kill left its head on their wall, drawn there in the raid, and the raid carried it home
  if (!(notes.headAt || []).includes('thornback')) err('A great beast a rival brought down left no head on their hall\'s wall (D6A).', 'src/sim/beasts.js rivalHead');
  if (!(notes.inputs || []).includes('beast:boar')) err('The raid on that hall carries no head for its wall.', 'src/sim/warband.js raidInputs');
  if (notes.drawn === null) err(`The rival's hall could not be dressed for the check: ${notes.drawnWhy}.`, 'src/view/rivalhall.js');
  else if (!(notes.drawn || []).includes('beast:boar')) err('The head is not drawn on the rival\'s hall\'s wall in the raid.', 'src/view/rivalhall.js dressRival');
  const back = (g.trophies || []).filter(t => t && t.back && t.beast === 'thornback');
  if (back.length !== 1) err(`The raid on the hall that held the Thornback's head brought ${back.length} home (one wanted).`, 'src/sim/warband.js settleWar');
  else { const T = VA.trophyDisplay(g), shown = [...T.greats, ...T.mounts].includes(back[0]); if (!VA.isGreat(back[0])) err('The head taken back is not hung as a great beast\'s.', 'src/sim/vault.js');
    if (!shown && !(T.chest > 0)) err('The head taken back is neither hung nor in the trophy chest.', 'src/sim/vault.js trophyDisplay'); }
  if ((notes.raids || [])[0] && !notes.raids[0].head) err('The raid did not take the beast\'s head first of the hall\'s trophies.', 'src/sim/warband.js settleWar');
  // the Hall of Fame: by kind, halls, joint runs; and read back the same from an older save
  const M = FA.fame6(g), byKind = Object.fromEntries(M.kinds.map(q => [q.kind, q.n]));
  for (const k of BD.KIND_IDS) if (byKind[k] !== 1) err(`The Hall of Fame counts ${byKind[k] || 0} of ${k} brought down by the guild (one).`, 'src/sim/fame.js');
  if (!M.halls.length || M.halls[0].n !== (notes.raids || []).filter(x => x.won).length) err(`The Hall of Fame counts ${M.halls.length ? M.halls[0].n : 0} raids on the rival's hall, for ${(notes.raids || []).filter(x => x.won).length} won.`, 'src/sim/fame.js');
  if (!M.joint || M.joint.n !== 1 || M.joint.won !== 1) err(`The Hall of Fame counts ${M.joint ? M.joint.n : 0} joint runs (one, cleared).`, 'src/sim/fame.js');
  { const h = clone(g); for (const k of ['m6', 'kinds', 'halls', 'joint']) delete h.fame[k]; const M2 = FA.fame6(h);
    if (JSON.stringify(M2.kinds.map(q => [q.kind, q.n])) !== JSON.stringify(M.kinds.map(q => [q.kind, q.n])) || M2.joint.n !== M.joint.n || JSON.stringify(M2.halls.map(q => q.n)) !== JSON.stringify(M.halls.map(q => q.n)))
      err('An older save\'s Hall of Fame reads its beasts, halls and joint runs back differently from the counts kept as they happen.', 'src/sim/fame.js fixFame6'); }
  // the cap (D5A), never XP or renown
  for (const k of Object.keys(C.BOON_KINDS)) for (const reg of [undefined, null, 'vellmarch', 'frostspine']){ const v = C.collBoon(g, k, reg); if (v > C.COLL_CAP + 1e-9) err(`The books give ${k} ${v.toFixed(3)}, past the shared cap.`, 'src/sim/collections.js'); }
  if (C.collBoon(g, 'renown') || C.collBoon(g, 'xp')) err('A book answers for renown or XP.', 'src/sim/collections.js');
  return out; }

export async function sim(){
  const out = [], a = await scenario(4100); if (a.fail) return [setupFail(AREA, 'The scenario could not be set up: ' + a.fail + '.', 'tools/police/coll310.mjs')];
  out.push(...await judge(a.g, a.notes));
  const b = await scenario(4100), sig = s => JSON.stringify({deeds: s.g.deeds.done, fame: s.g.fame.kinds, halls: s.g.fame.halls, joint: s.g.fame.joint, trophies: s.g.trophies, relics: s.g.relics, cab: s.g.cabinet, pack: (s.g.company.pack || {}).items, notes: s.notes});
  (await imp('src/sim/deeds.js')).checkDeeds(b.g); if (sig(a) !== sig(b)) out.push(F('error', AREA, 'The same guild worked through M6 twice ends differently.', 'src/sim/beasts.js'));
  if (!out.some(f => f.sev === 'error')) out.push(F('info', AREA, `every deed of War, Beasts and Together reached and read back; ${a.notes.kills.filter(k => k[2].curio).length} curios and ${a.notes.kills.filter(k => k[2].relic).length} beast relic${a.notes.kills.filter(k => k[2].relic).length === 1 ? '' : 's'} from ${a.notes.kills.length} kills; the rival's head drawn on its wall and carried home; the Hall of Fame's counts kept and read back alike; the cap held; the same twice`, 'tools/police/coll310.mjs'));
  return out; }

/* the canary: the head left on the rival's wall, the curios lost, a cap that leaks: each must be caught; the clean guild passes */
export async function canary(){
  const s = await scenario(4100); if (s.fail) return false; const clone = x => JSON.parse(JSON.stringify(x));
  const clean = !(await judge(clone(s.g), s.notes)).some(f => f.sev === 'error');
  const g1 = clone(s.g); g1.trophies = g1.trophies.filter(t => !t.back);
  const g2 = clone(s.g); g2.cabinet = (g2.cabinet || []).filter(q => !/^bc_/.test(q.id)); if (g2.company.pack) g2.company.pack.items = (g2.company.pack.items || []).filter(q => !/^bc_/.test(q.id));
  const C = await imp('src/sim/collections.js'), leak = Object.assign({}, C, {collBoon: (g, k) => C.COLL_CAP + .05});
  const caught = [(await judge(g1, s.notes)), (await judge(g2, s.notes)), (await judge(clone(s.g), s.notes, {C: leak}))].every(L => L.some(f => f.sev === 'error'));
  return clean && caught; }

if (import.meta.url === `file://${process.argv[1]}`){ const all = [...await data(), ...await sim()]; for (const f of all) console.log(f.sev, f.area, f.text, f.where); console.log('canary', await canary() ? 'alive' : 'BLIND'); }
