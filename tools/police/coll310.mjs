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
// And CG2, the Rifts and the mythic grades (the same design's sections 2, 3, 5 and 10):
//   data    the Rifts' three relics (each its own icon, today's kinds under today's caps, a share of their own so the road's
//           and the dealers' keep their counts, never a sure find, only from the hardest kind); the Rifts' curio set (eight,
//           each its own icon, tips with a HOW, never a sure find); the hardest Rift's heart-shard drawn apart from a plain
//           shard; the nine legendary deeds past Grade VIII (one a calling, today's tier, level and caps, their own look,
//           icon, sig and tip, hidden until learned); the Dungeons chapter's new deeds and hints; the Hall of Fame's Rifts
//           record; the talk bank's situation coll_rift
//   sim     a guild at rank A works Rifts through settle (the hardest kind and plain ones, one of Grade IX) and fells an
//           elder beast: every new deed reached and read back quietly, each calling's deed skill learned and shown only once
//           learned, relics only from the hardest kind and of the Rifts' own share, every curio held once, the heart-shard
//           hung, the Hall of Fame's Rifts kept and read back alike, the cap held, the same twice
// The canary: the same guild with the guild's clean record (the clean guild passes) set against a heart-shard drawn as a
// plain one, a curio held twice, or a Rifts' count out of step: each must be caught (canary()). Run on its own:
// node tools/police/coll310.mjs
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
  out.push(...await data2());
  if (!out.some(f => f.sev === 'error')) out.push(F('info', AREA, `the chapters ${NEW_CH.join(', ')} (${NEW_CH.map(k => D.deedsOf(k).length).join(', ')} deeds), ${CU.setOf('beasts').length} beast curios, ${BR.length} beast relics, the great boards by tier, three Hall of Fame records and the talk in place`, 'src/sim/deeds.js'));
  return out; }

/* ---------------------------------------------------------------- CG2: the Rifts and the mythic grades */
const AREA2 = 'collections, the Rifts and the mythic grades (CG2)';
const PAST8 = ['mythic', 'elder', 'rifthard'], CG2_DEEDS = ['master9', 'master10', 'mythic_master', 'rift_first', 'rift_hard', 'rift_mythic'];
export async function data2(){
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};
  const out = [], err = (t, w) => out.push(F('error', AREA2, t, w || 'src/sim/rifts.js'));
  const RL = await imp('src/sim/relics.js'), RA = await imp('src/view/relicart.js'), TP = await imp('src/view/tips.js'), CU = await imp('src/sim/curios.js'), CA = await imp('src/view/curioart.js'), G = await imp('src/sim/guild.js');
  const SK = await imp('src/sim/skills.js'), SB = await imp('src/view/spellbook.js'), SI = await imp('src/view/skillicons.js'), D = await imp('src/sim/deeds.js'), TA = await imp('src/view/trophyart.js'), RF = await imp('src/sim/rifts.js'), TB = await imp('src/sim/talkbank.js'), FA = await imp('src/sim/fame.js');
  // the three relics: each its own icon, today's kinds and caps (D2A), the Rifts' own share, never sure
  const RR = Object.keys(RL.RIFT_RELICS || {}); if (RR.length !== 3) err(`There are ${RR.length} Rift relics (the design asks for three).`, 'src/sim/relics.js RIFT_RELICS');
  const icons = new Map(Object.entries(RA.RELIC_ICONS).map(([id, I]) => [I.join('|'), id]));
  for (const id of RR){ const N = RL.RELICS[id], I = RA.RELIC_ICONS[id]; if (!N){ err(`The Rift relic ${id} is not a relic.`, 'src/sim/relics.js'); continue; }
    if (!I || I.length !== 11 || I.some(r => r.length !== 11)) err(`The relic ${N[0]} has no 11 x 11 icon.`, 'src/view/relicart.js');
    else if (icons.get(I.join('|')) !== id) err(`The relic ${N[0]} is drawn like ${icons.get(I.join('|'))}.`, 'src/view/relicart.js');
    if (!(N[1] in RL.RELIC_CAP)) err(`The relic ${N[0]}'s power (${N[1]}) is not one of today's capped kinds (D2A).`, 'src/sim/relics.js');
    else if (N[2] > RL.RELIC_CAP[N[1]]) err(`The relic ${N[0]} alone passes its kind's cap.`, 'src/sim/relics.js');
    if (Object.keys(RL.RELICS).some(o => o !== id && RL.RELICS[o][0] === N[0])) err(`The relic name ${N[0]} is used twice.`, 'src/sim/relics.js');
    const t = TP.tipOf('relic:' + id); if (!t || !t.how || !/Never a sure find/.test(t.how) || !/hardest/.test(t.how)) err(`The relic ${N[0]} has no tip with its own HOW.`, 'src/view/tips.js');
    for (const seed of [1, 4100, 7300]) if (RL.relicShare({realm: {seed}}, id) !== 'rift') err(`Realm ${seed}: the relic ${N[0]} is in the ${RL.relicShare({realm: {seed}}, id)} share, not the Rifts' own.`, 'src/sim/relics.js relicShare'); }
  // the road's and the dealers' shares keep their counts: the dealers' chosen among the same relics as before CG2
  { const own = id => RL.BEAST_RELICS[id] || RL.RIFT_RELICS[id] || (RL.NORTH_RELICS || {})[id];      // (and the north's, CG4)
    for (const seed of [1, 4100, 5200, 7300, 99991]){ const g = {realm: {seed}}, by = k => Object.keys(RL.RELICS).filter(id => RL.relicShare(g, id) === k);
      if (by('block').length !== RL.RELIC_SUPPLY.block || by('block').some(own)) err(`Realm ${seed}: the dealers' share is ${by('block').length} relics, or holds a beast's or a Rift's.`, 'src/sim/relics.js relicShare');
      if (by('road').length !== Object.keys(RL.RELICS).filter(id => !own(id)).length - RL.RELIC_SUPPLY.block) err(`Realm ${seed}: the road's share is ${by('road').length}, not as before the Rifts' relics came.`, 'src/sim/relics.js relicShare'); } }
  { const g = G.newGuild(); g.realm.seed = 4100; if (RL.riftRelic(g, () => .999)) err('A Rift relic came on the highest roll: a sure find.', 'src/sim/relics.js riftRelic');
    const got = RL.riftRelic(g, () => 0); if (!RR.includes(got)) err(`The lowest roll gave ${got}, not one of the Rifts' relics.`, 'src/sim/relics.js riftRelic'); }
  // the curio set: eight, each its own icon (never another curio's), a tip with a HOW, never a sure find
  const set = CU.SETS.rifts, L = CU.setOf('rifts'); if (!set || set.open || !set.rifts) err('The Cabinet has no Hollow Rifts\' set to complete.', 'src/sim/curios.js SETS');
  if (L.length !== 8) err(`The Rifts' set holds ${L.length} curios (the design asks for eight).`, 'src/sim/curios.js');
  const shapesUsed = {}; for (const c of Object.values(CU.CURIOS)) (shapesUsed[c.shape] || (shapesUsed[c.shape] = [])).push(c.id);
  for (const c of L){ if (!CA.CURIO_SHAPES.includes(c.shape)) err(`The curio ${c.name} has no icon (shape ${c.shape}).`, 'src/view/curioart.js');
    if ((shapesUsed[c.shape] || []).length > 1) err(`The curio ${c.name} shares its icon with ${shapesUsed[c.shape].filter(x => x !== c.id).join(', ')}: every curio its own.`, 'src/view/curioart.js');
    if (Object.values(CU.CURIOS).some(o => o.id !== c.id && o.name === c.name)) err(`The curio name ${c.name} is used twice.`, 'src/sim/curios.js');
    const t = TP.tipOf('curio:' + c.id); if (!t || !t.how || !/Company/.test(t.how) || !/Rift/.test(t.how)) err(`The curio ${c.name} has no tip with its own HOW.`, 'src/view/placetips.js');
    if (CU.findable({cabinet: [], company: {}, realm: {}}, 'greywater').some(q => q.id === c.id)) err(`The curio ${c.name} can be found in a town.`, 'src/sim/curios.js findable'); }
  if (!TP.tipOf('curioset:rifts') || !TP.tipOf('curioset:rifts').how) err('The Rifts\' set has no tip with a HOW.', 'src/view/placetips.js');
  if (Object.keys((set || {}).boon || {}).some(k => /xp|renown|level/i.test(k))) err('The Rifts\' set gives XP or renown.', 'src/sim/curios.js');
  { const g = G.newGuild(); if (CU.riftCurio(g, () => .999)) err('A Rift curio came on the highest roll: a sure find.', 'src/sim/curios.js riftCurio'); }
  // the heart-shard: its own look, drawn apart from a plain shard, with its tip
  if (TA.trophyLookOf('rift:hard') !== 'rift:hard') err('The hardest Rift\'s heart-shard has no look of its own in the trophy hall.', 'src/view/trophyart.js');
  else { const px = L0 => TA.castPixels(TA.trophyParts(L0), 1, 32, 32, 16, 15).col.join('|'); if (px('rift:hard') === px('rift:shard')) err('The heart-shard is drawn like a plain Rift shard.', 'src/view/trophyart.js'); }
  if (!RF.RIFT_TIPS.riftHeart || !RF.RIFT_TIPS.riftHeart.how) err('The heart-shard has no tip with a HOW.', 'src/sim/rifts.js RIFT_TIPS');
  // the nine deeds past Grade VIII (D3A): one a calling, today's Legendary kind and level, their own look, icon, sig and tip
  const SIGS = new Map(Object.entries(SB.SIG).map(([id, p]) => [p.join('/'), id])), ICONS = new Map();
  for (const cls of Object.keys(SK.RARE)){ const mine = Object.entries(SK.RARE[cls]).filter(([, q]) => PAST8.includes((q[7] || {}).deed));
    if (mine.length !== 1){ err(`The calling ${cls} has ${mine.length} legendary deeds past Grade VIII (one wanted).`, 'src/sim/skills.js RARE'); continue; }
    const [id, q] = mine[0], S = SK.skillOf(id); if (q[1] !== 'L' || q[2] !== 50) err(`${q[0]} is not of today's Legendary kind at level 50.`, 'src/sim/skills.js RARE');
    if (!SB.SPELLS[id]) err(`${q[0]} has no look.`, 'src/view/spellbook.js SPELLS'); if (!SB.SIG[id]) err(`${q[0]} has no release and impact of its own.`, 'src/view/spellbook.js SIG');
    else if (SIGS.get(SB.SIG[id].join('/')) !== id) err(`${q[0]} moves like ${SIGS.get(SB.SIG[id].join('/'))}.`, 'src/view/spellbook.js SIG');
    const px = SI.iconPixels(id); if (!px) err(`${q[0]} has no icon.`, 'src/view/skillicons.js'); else { const k = Array.from(px).join(','); if (ICONS.has(k)) err(`${q[0]} has ${ICONS.get(k)}'s icon.`, 'src/view/skillicons.js'); ICONS.set(k, q[0]); }
    if (!SK.DEED_WORD[S.deed]) err(`${q[0]}'s deed has no words.`, 'src/sim/skills.js DEED_WORD');
    const t = TP.tipOf('skill:' + id); if (!t || !t.how || !/legendary/i.test(t.how)) err(`${q[0]} has no tip with a HOW.`, 'src/view/tips.js');
    if (Object.values(SK.RARE).some(R2 => Object.entries(R2).some(([o, r]) => o !== id && r[0] === q[0])) || Object.values(SK.SKILLS).some(R2 => Object.values(R2).some(r => r[0] === q[0]))) err(`The skill name ${q[0]} is used twice.`, 'src/sim/skills.js');
    // hidden until learned; learned at level 50 with the deed, never before it
    const h = {cls, lv: 60, rare: {deeds: {}}}; if (SK.known(h, null)[id] || SK.shownSkills(h, null).some(z => z.id === id)) err(`A ${cls} sees ${q[0]} before its deed is done.`, 'src/sim/skills.js shownSkills');
    h.rare.deeds[S.deed] = 1; if (!SK.known(h, null)[id]) err(`A ${cls} of level 60 with the deed does not learn ${q[0]}.`, 'src/sim/skills.js rareMet');
    h.lv = 49; if (SK.known(h, null)[id]) err(`A ${cls} of level 49 learns ${q[0]} (deeds from level 50).`, 'src/sim/skills.js rareMet'); }
  { const n = PAST8.map(k => Object.values(SK.RARE).flatMap(R2 => Object.values(R2)).filter(q => (q[7] || {}).deed === k).length); if (n.some(x => x !== 3)) err(`The deeds past Grade VIII are shared ${n.join(', ')} among mythic, elder and rifthard (three each wanted).`, 'src/sim/skills.js RARE'); }
  // the Dungeons chapter's new deeds, hints never a count, tips with a HOW
  const COUNT = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|some|all|most|none) of the\b|\bout of\b|\bleft\b|\bremain|\bmore deeds?\b|\bstill to\b/i;
  for (const id of CG2_DEEDS){ const d = D.deedById(id); if (!d){ err(`The deed ${id} is missing.`, 'src/sim/deeds.js'); continue; } if (d.ch !== 'dungeons') err(`The deed ${d.name} is not in the Dungeons chapter.`, 'src/sim/deeds.js');
    if (COUNT.test(d.hint)) err(`The hint for ${id} reads like a count: "${d.hint}".`, 'src/sim/deeds.js');
    const t = TP.tipOf('deed:' + id); if (!t || !t.how) err(`The deed ${d.name} has no tip with a HOW.`, 'src/view/tips.js'); }
  // the Hall of Fame's record and the talk
  { const t = TP.tipOf('fameRifts'); if (!t || !t.how) err('No tip with a HOW for the Hall of Fame\'s Rifts.', 'src/sim/fame.js'); else if (t.page !== 'collections') err('The tip fameRifts does not lead to the collections page.', 'src/view/handbook.js'); }
  { const T = TB.TOPICS.find(z => z.id === 'coll_rift'); if (!T || !(TB.FEATURES['iq-m5-310cg'].topics || []).includes('coll_rift')) err('The talk bank answers no situation for the Rifts\' finds (coll_rift).', 'src/sim/talkbank.js');
    else if (!TB.SAMPLES.coll_rift) err('The situation coll_rift has no samples for the policing.', 'src/sim/talkbank.js SAMPLES');
    else for (const v of TB.SAMPLES.coll_rift) if (!['say', 'ex'].some(kind => TB.linesOf(T, kind, v).length)) err(`The situation coll_rift has nothing to say for ${JSON.stringify(v)}.`, 'src/sim/talkbank.js'); }
  void FA;
  if (!out.some(f => f.sev === 'error')) out.push(F('info', AREA2, `${RR.length} Rift relics in their own share, ${L.length} Rift curios, the heart-shard, ${Object.keys(SK.RARE).length} deeds past Grade VIII, ${CG2_DEEDS.length} new deeds of the Dungeons chapter, the Hall of Fame's Rifts and the talk in place`, 'src/sim/rifts.js'));
  return out; }

/* the CG2 guild: rank A, the Company at level 60, Rifts worked through settle (the hardest kind and plain ones, the last of
   Grade IX), an elder beast felled with the Company. Returns {g, notes} */
export async function scenario2(seed){
  const P = await player(seed), g = P.g, Re = P.M.Re; for (let h = 0; h < 2*24; h++) P.advance(Re.HOUR);
  const G = await imp('src/sim/guild.js'), Ch = await imp('src/sim/changes.js'), Tr = await imp('src/sim/trip.js'), Aw = await imp('src/sim/away.js'), RN = await imp('src/sim/rng.js'), HE = await imp('src/sim/heat.js');
  const CO = await imp('src/sim/company.js'), BE = await imp('src/sim/beasts.js'), BD = await imp('src/sim/beastdata.js'), W0 = await imp('src/sim/world.js'), RF = await imp('src/sim/rifts.js');
  Ch.syncDyn(g);      // (the realm's short-lived sites are this guild's own: another guild played before it leaves none behind)
  g.realm.rank = 'A'; const names = CO.fixCompany(g).members.filter(n => g.heroes[n]), notes = {runs: []}; if (names.length < 3) return {g, notes, fail: `the Company has ${names.length}`};
  for (const n of names) g.heroes[n].lv = 60;
  const F = RF.fixRifts(g); let k = 0;
  const work = (hard, grade) => { const day = Re.dayNo(g), r = RN.rng(RN.hashSeed('cg2rift', seed, k++)), s = Ch.openSite(g, 'rift', {r, grade, family: 'undead', rift: true, until: day + 3}); if (!s) return null;
    s.level = Math.max(Re.GRADES[grade].lv[0], Math.min(Re.GRADES[grade].lv[1] - 1, 60)); const pool = HE.heatPool(grade, [], s.floors).concat(Object.keys(HE.RIFT_OWN));
    s.rift = {mods: HE.drawMods(pool, hard ? RF.RIFT.hard : 2, s.floors, [], RN.hashSeed('cg2mods', seed, k), s.id), hard, n: ++F.n}; s.name = `The Hollow at Test ${k}`;
    const gs = G.startOf(g, s, names), o = Tr.contractOpts(g, s), S = Aw.resolveContract(gs, o, RN.hashSeed('cg2run', seed, k), {}); S.result.won = true; S.ropts = o; G.settle(g, S);
    notes.runs.push({site: s.id, hard, grade, relic: S.result.riftRelic || null, curio: S.result.riftCurio || null}); return s; };
  for (let i = 0; i < 26; i++) if (!work(i % 2 === 0, 8)) return {g, notes, fail: 'a Rift could not be opened'};
  if (!work(false, 9)) return {g, notes, fail: 'a Rift of Grade IX could not be opened'};
  // an elder beast brought down with the Company in the hunt
  const B = BE.fixBeasts(g), K = BD.KINDS.rimehorn, day = Re.dayNo(g), P0 = W0.PLACES.find(q => q.region === K.homes[0] && !q.dyn) || W0.PLACES.find(q => !q.dyn);
  const b = {id: ++B.n, kind: 'rimehorn', tier: K.tier, born: day, region: K.homes[0], since: day, phase: 'roam', near: P0.id, from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: [], learned: 0, remember: 0, tries: 0, passed: false, offered: 0}; B.list.push(b);
  BE.beastShare(g, b, names, 1, {}, null);
  notes.names = names; return {g, notes}; }

/* what the CG2 guild must leave true */
export async function judge2(g, notes){
  const out = [], err = (t, w) => out.push(F('error', AREA2, t, w || 'src/sim/rifts.js')), clone = x => JSON.parse(JSON.stringify(x));
  const D = await imp('src/sim/deeds.js'), SK = await imp('src/sim/skills.js'), CU = await imp('src/sim/curios.js'), RL = await imp('src/sim/relics.js'), FA = await imp('src/sim/fame.js'), VA = await imp('src/sim/vault.js'), C = await imp('src/sim/collections.js');
  // every hero of the Company did the three deeds and learned their calling's deed skill, shown now on the hero page
  for (const n of notes.names || []){ const h = g.heroes[n], dd = (h.rare && h.rare.deeds) || {};
    for (const k of PAST8) if (!dd[k]) err(`${n} did not get the deed ${k} for what the Company did.`, k === 'elder' ? 'src/sim/beasts.js beastShare' : 'src/sim/skills.js rareDeeds');
    const id = Object.keys(SK.RARE[h.cls] || {}).find(z => PAST8.includes((SK.RARE[h.cls][z][7] || {}).deed));
    if (id && !SK.known(h, g)[id]) err(`${n} (level ${h.lv}) did the deed and did not learn ${SK.skillOf(id).name}.`, 'src/sim/skills.js');
    else if (id && !SK.shownSkills(h, g).some(z => z.id === id)) err(`${n}'s page does not show ${SK.skillOf(id).name} once learned.`, 'src/sim/skills.js shownSkills'); }
  // the Book of Deeds: reached, and read back quietly from an older save
  D.checkDeeds(g); for (const id of CG2_DEEDS.filter(x => x !== 'master10')) if (!D.deedDone(g, id)) err(`The deed "${(D.deedById(id) || {}).name || id}" was not reached by a guild that did it.`, 'src/sim/deeds.js');
  { const h = clone(g); delete h.deeds; const fl = h.realm.feed.length; D.checkDeeds(h); if (h.realm.feed.length !== fl) err('An older save\'s first reading of the new deeds wrote lines in the feed.', 'src/sim/deeds.js');
    for (const id of CG2_DEEDS.filter(x => x !== 'master10')) if (!D.deedDone(h, id)) err(`The deed ${id} is not read back from what an older save records.`, 'src/sim/deeds.js'); }
  // relics: only from the hardest kind, only the Rifts' own, each held once
  const runs = notes.runs || [], got = runs.filter(r => r.relic);
  for (const r of got){ if (!r.hard) err(`A plain Rift gave the relic ${r.relic}.`, 'src/sim/rifts.js riftSettle'); if (!RL.RIFT_RELICS[r.relic]) err(`A Rift gave ${r.relic}, not one of its own relics.`, 'src/sim/relics.js riftRelic'); }
  if (new Set(got.map(r => r.relic)).size !== got.length) err('A Rift relic was found twice.', 'src/sim/relics.js riftRelic');
  { const H = RL.holders(g); for (const r of got) if (H[r.relic] !== 'guild') err(`The relic ${r.relic} was found but the guild does not hold it.`, 'src/sim/pack.js relicFound'); }
  if (got.length >= runs.filter(r => r.hard).length) err('Every hardest Rift gave a relic: it reads as a sure find.', 'src/sim/relics.js riftRelic');
  // curios: each held once, the Rifts' set only, and never every Rift
  const have = id => [...CU.shelf(g), ...CU.carried(g)].filter(q => q.id === id).length;
  for (const c of CU.setOf('rifts')){ const n = have(c.id); if (n > 1) err(`The curio ${c.name} is held ${n} times (never twice).`, 'src/sim/curios.js riftCurio'); }
  const cn = runs.filter(r => r.curio).length, held = CU.setOf('rifts').filter(c => have(c.id)).length;
  if (cn !== held) err(`${cn} Rift curios were found and ${held} are held.`, 'src/sim/rifts.js riftSettle');
  if (!cn) err('No Rift curio came out of any of the Rifts the Company closed.', 'src/sim/rifts.js riftSettle');
  if (cn >= runs.length && cn < 8) err('Every Rift gave a curio: it reads as a sure find.', 'src/sim/curios.js riftCurio');
  // trophies: a heart-shard for each hardest Rift, a plain shard for the rest, hung or in the chest
  for (const r of runs){ const t = (g.trophies || []).find(x => x.site === r.site); if (!t){ err(`The Rift ${r.site} left no trophy.`, 'src/sim/rifts.js riftSettle'); continue; }
    if (t.look !== (r.hard ? 'rift:hard' : 'rift:shard')) err(`The ${r.hard ? 'hardest' : 'plain'} Rift ${r.site} hung ${t.look}.`, 'src/sim/rifts.js riftSettle'); }
  { const T = VA.trophyDisplay(g), shown = [...T.mounts, ...T.peds, T.centre, ...(T.best || []), ...(T.shelf || [])].filter(Boolean).filter(t => t.look === 'rift:hard').length, hard = (g.trophies || []).filter(t => t.look === 'rift:hard').length;
    if (hard && !shown && !(T.chest > 0)) err('The heart-shards are neither hung nor in the trophy chest.', 'src/sim/vault.js trophyDisplay'); }
  // the Hall of Fame: the Rifts' count, the hardest kind, the hardest closed; read back the same from an older save
  const X = FA.fameRifts(g), won = ((g.realm.rifts || {}).won) || 0;
  if (!X || X.n !== won) err(`The Hall of Fame counts ${X ? X.n : 0} Rifts closed, for ${won}.`, 'src/sim/fame.js fameRift');
  else { if (X.hard !== runs.filter(r => r.hard).length) err(`The Hall of Fame counts ${X.hard} of the hardest kind, for ${runs.filter(r => r.hard).length}.`, 'src/sim/fame.js');
    if (!X.best || !X.best.hard) err('The Hall of Fame\'s hardest Rift is not one of the hardest kind.', 'src/sim/fame.js');
    const h = clone(g); delete h.fame.rifts; delete h.fame.rf; const Y = FA.fameRifts(h); if (!Y || Y.n !== X.n || Y.hard !== X.hard || (Y.best || {}).site !== (X.best || {}).site) err('An older save\'s Hall of Fame reads its Rifts back differently from the count kept as they happen.', 'src/sim/fame.js fixFameRift'); }
  // the cap (D5A), never XP or renown
  for (const k of Object.keys(C.BOON_KINDS)) for (const reg of [undefined, null, 'vellmarch']){ const v = C.collBoon(g, k, reg); if (v > C.COLL_CAP + 1e-9) err(`The books give ${k} ${v.toFixed(3)}, past the shared cap.`, 'src/sim/collections.js'); }
  for (const kind of ['loot', 'cult', 'rest']){ const v = RL.relicPower(g, kind); if (v > RL.RELIC_CAP[kind] + 1e-9) err(`The relics' ${kind} power ${v} passes its cap.`, 'src/sim/relics.js'); }
  return out; }

export async function sim2(){
  const out = [], a = await scenario2(5200); if (a.fail) return [setupFail(AREA2, 'The scenario could not be set up: ' + a.fail + '.', 'tools/police/coll310.mjs')];
  out.push(...await judge2(a.g, a.notes));
  const b = await scenario2(5200), sig = s => JSON.stringify({deeds: s.g.deeds.done, fame: s.g.fame.rifts, trophies: s.g.trophies, relics: s.g.relics, cab: s.g.cabinet, pack: (s.g.company.pack || {}).items, runs: s.notes.runs, heroes: (s.notes.names || []).map(n => s.g.heroes[n].rare)}, noStamp);
  (await imp('src/sim/deeds.js')).checkDeeds(b.g);      // (as the judge read a's book)
  if (sig(a) !== sig(b)) out.push(F('error', AREA2, 'The same guild worked through the Rifts twice ends differently.', 'src/sim/rifts.js'));
  if (!out.some(f => f.sev === 'error')) out.push(F('info', AREA2, `${a.notes.runs.length} Rifts closed (${a.notes.runs.filter(r => r.hard).length} of the hardest kind): ${a.notes.runs.filter(r => r.relic).length} relics, ${a.notes.runs.filter(r => r.curio).length} curios, every deed past Grade VIII done and its skill learned; the Hall of Fame kept and read back alike; the same twice`, 'tools/police/coll310.mjs'));
  return out; }
/* CG2's canary: a heart-shard drawn as a plain shard, a curio held twice, the Rifts' count out of step: each caught */
export async function canary2(){
  const s = await scenario2(5200); if (s.fail) return false; const clone = x => JSON.parse(JSON.stringify(x));
  const clean = !(await judge2(clone(s.g), s.notes)).some(f => f.sev === 'error');
  const g1 = clone(s.g); for (const t of g1.trophies) if (t.look === 'rift:hard') t.look = 'rift:shard';
  const g2 = clone(s.g), c = [...(g2.cabinet || []), ...((g2.company.pack || {}).items || [])].find(q => q && /^rc_/.test(q.id)); if (c) (g2.cabinet || (g2.cabinet = [])).push(Object.assign({}, c));
  const g3 = clone(s.g); g3.fame.rifts.n += 3;
  return clean && !!c && (await Promise.all([judge2(g1, s.notes), judge2(g2, s.notes), judge2(g3, s.notes)])).every(L => L.some(f => f.sev === 'error')); }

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
  else { const T = VA.trophyDisplay(g), shown = [...T.greats, ...T.mounts, ...(T.best || []), ...(T.shelf || [])].includes(back[0]); if (!VA.isGreat(back[0])) err('The head taken back is not hung as a great beast\'s.', 'src/sim/vault.js');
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

/* (454) the time of day a piece was put in the stash (sim/guild.js intoStash, by the machine's clock) is no part of how a
   guild ends: two runs read it at two moments, so a piece out of the stash into the pack made the same guild look another */
const noStamp = (k, v) => k === 'at' && typeof v === 'number' && v > 1e12 ? undefined : v;
export async function sim(){
  const out = [], a = await scenario(4100); if (a.fail) return [setupFail(AREA, 'The scenario could not be set up: ' + a.fail + '.', 'tools/police/coll310.mjs')];
  out.push(...await judge(a.g, a.notes));
  const b = await scenario(4100), sig = s => JSON.stringify({deeds: s.g.deeds.done, fame: s.g.fame.kinds, halls: s.g.fame.halls, joint: s.g.fame.joint, trophies: s.g.trophies, relics: s.g.relics, cab: s.g.cabinet, pack: (s.g.company.pack || {}).items, notes: s.notes}, noStamp);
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

if (import.meta.url === `file://${process.argv[1]}`){ const all = [...await data(), ...await sim(), ...await sim2()]; for (const f of all) console.log(f.sev, f.area, f.text, f.where); console.log('canary', await canary() ? 'alive' : 'BLIND', 'canary2', await canary2() ? 'alive' : 'BLIND'); }
