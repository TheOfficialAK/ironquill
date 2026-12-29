// The great beasts (iq-m5-277, M6.2; docs/designs/m6-design.html Part 2, signed off 13 Nov). The policing's pass:
//   data   every kind's art in the atlas, its homes real regions, its fields real battlefields, its moves drawn; the tiers'
//          ranks (lesser D, elder B, great S); a kill's renown under a first clear's; the tips with a HOW and the handbook
//          page; the deeds; the end game's mark worded as built; the talk's situations in the talk bank's FEATURES
//   sim    guilds played for months from rank D (and one at rank S): beasts roam until killed and change region only by a
//          journey, never vanish (a gone beast has its killer), one at a time; the Company's first chance by a card; a
//          rival's kill only once it may hunt (about two weeks out, or after it was let go), about one hunt in four; the
//          beast that comes after a rival's kill has learned; the dragon never to a rival; nobody lost; no continuity break
//   world  every battlefield large, walkable from the hunters' way in to the beast and to every way in, with cover and at
//          least three ways in, in every country
//   determinism  the same hunt settles the same twice; the same guild's beasts the same twice
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the great beasts (iq-m5-277)', AT = 'src/sim/beasts.js';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const BD = await imp('src/sim/beastdata.js'), BF = await imp('src/sim/beastfight.js'), B = await imp(AT), W = await imp('src/sim/world.js'), FX = await imp('src/view/foefx.js'), META = (await imp('src/gfx/atlas-meta.js')).META;
  const TA = await imp('src/view/trophyart.js'), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), DE = await imp('src/sim/deeds.js'), EG = await imp('src/sim/endgame.js'), TB = await imp('src/sim/talkbank.js'), R = await imp('src/sim/realm.js'), FD = await imp('src/sim/battlefield.js');
  if (BD.TIERS.lesser.rank !== 'D' || BD.TIERS.elder.rank !== 'B' || BD.TIERS.great.rank !== 'S') err('The tiers open at the wrong ranks (lesser D, elder B, great S as signed off).', 'src/sim/beastdata.js');
  if (BD.TIERS.lesser.grade !== 4 || BD.TIERS.elder.grade !== 6 || BD.TIERS.great.grade !== 8) err('The tiers are not fought at about Grades IV, VI and VIII.', 'src/sim/beastdata.js');
  if ((BD.spawnKinds ? BD.spawnKinds('great') : BD.kindsOf('great')).join() !== 'dragon') err('The great beast that comes in its turn is not the dragon alone.', 'src/sim/beastdata.js');      /* (the Undying Flame is grown, never spawned: iq-m5-337e) */
  for (const [k, K] of Object.entries(BD.KINDS)){
    if (!META[K.art]) err(`${K.name} has no art in the atlas (${K.art}).`, 'tools/art/beasts277.py');
    for (const r of K.homes) if (!W.REGIONS[r]) err(`${K.name} roams a region that is not on the map (${r}).`, 'src/sim/beastdata.js');
    if (K.tier === 'lesser' && K.homes.some(r => BD.NORTH.has(r))) err(`${K.name}, a lesser beast, roams the north.`, 'src/sim/beastdata.js');
    for (const f of K.fields) if (!FD.FIELD_MAPS.has(f)) err(`${K.name} is fought on a field that is not built (${f}).`, 'src/sim/beastdata.js');
    for (const m of K.moves){ const M = BF.MOVES[m]; if (!M) err(`${K.name}'s move ${m} is not played.`, 'src/sim/beastfight.js'); else if (M.fx && !FX.FOE_FX[M.fx]) err(`${K.name}'s ${M.name} has no drawing (${M.fx}).`, 'src/view/foefx.js'); }
    if (!TA.TROPHY_LOOKS.includes(K.look)) err(`${K.name}'s head has no trophy look (${K.look}).`, 'src/view/trophyart.js');
    if (!BD.BEAST_FOES['wb_' + k]) err(`${K.name} is not a scene foe.`, 'src/sim/beastdata.js'); }
  // the user's rule of 13 Nov, unique and detailed: each beast's prize its own piece and icon; each giant its own form (never
  // its lair's master scaled up), its own moves and its own head in the trophy hall; every family a giant's form
  for (const k of BD.KIND_IDS){ const P = BD.PRIZES[k]; if (!P) err(`${BD.KINDS[k].name} leaves no prize of its own.`, 'src/sim/beastdata.js'); else if (!META['ic_wb_' + k] && !BD.KINDS[k].want) err(`${BD.KINDS[k].name}'s prize has no icon of its own (ic_wb_${k}).`, 'tools/art/beasts277.py'); }
  if (new Set(Object.values(BD.PRIZES).map(p => p.name)).size !== BD.KIND_IDS.length) err('Two beasts leave the same prize.', 'src/sim/beastdata.js');
  const MO = await imp('src/sim/monsters.js');
  for (const fam of Object.keys(MO.FAMILIES)) if (!B.GIANT_ART[fam]) err(`A giant beyond a ${fam} lair has no form of its own.`);
  for (const [id, G] of Object.entries(B.GIANT_FORMS)){ if (!META[G.art]) err(`The giant form ${id} has no art (${G.art}).`, 'tools/art/beasts277.py');
    if (!/^mgc?_gb_/.test(G.art)) err(`The giant form ${id} borrows another's art (${G.art}).`);
    if (!TA.TROPHY_LOOKS.includes(G.look)) err(`The giant form ${id} leaves no head of its own (${G.look}).`, 'src/view/trophyart.js');
    for (const m of G.moves) if (!BF.MOVES[m]) err(`The giant form ${id}'s move ${m} is not played.`, 'src/sim/beastfight.js'); else if (!G.names[m]) err(`The giant form ${id}'s ${m} has no name of its own.`); }
  if (new Set(Object.values(B.GIANT_FORMS).map(G => G.moves.map(m => G.names[m]).join())).size !== Object.keys(B.GIANT_FORMS).length) err('Two giants fight alike.');
  for (const r of Object.keys(W.REGIONS)) if (!W.REGIONS[r].beastsLater && !(BD.NEIGHBOURS[r] || []).length)      /* (the north's new regions take their beasts with M6.14, the design's build order: none roams into them before) */ err(`The region ${r} has no neighbour for a beast's journey.`, 'src/sim/beastdata.js');
  for (const [r, L] of Object.entries(BD.NEIGHBOURS)) for (const n of L) if (!(BD.NEIGHBOURS[n] || []).includes(r)) err(`${r} leads to ${n} but not back.`, 'src/sim/beastdata.js');
  // a kill's renown: like a strong contract of its grade, never a first clear's (the three-month road)
  for (const t of Object.values(BD.TIERS)){ const s = {grade: t.grade, floors: 1}, kill = Math.round(R.renownFor(s, {won: true, floors: 1, stats: {}}, false)*B.BEAST.renown), first = R.renownFor(s, {won: true, floors: 1, stats: {}}, true);
    if (kill > first) err(`A ${t.name}'s kill pays ${kill} renown, more than a first clear of its grade (${first}).`); }
  for (const k of Object.keys(B.BEAST_TIPS)){ const tp = TIP.tipOf(k); if (!tp || !tp.how || tp.page !== 'beasts') err(`The tip ${k} has no HOW or no handbook page.`, 'src/view/tips.js'); }
  if (!HB.pageById('beasts')) err('The handbook has no page for the great beasts.', 'src/view/handbook.js');
  for (const id of ['beast_lesser', 'beast_elder', 'beast_great', 'beast_giant']) if (!DE.deedById(id)) err(`The deed ${id} is missing.`, 'src/sim/deeds.js');
  const boss = EG.NEEDS.find(n => n[0] === 'boss'); if (!boss || /later update/.test(boss[1]) || !/dragon/.test(boss[1])) err('The end game\'s mark still says the great beast comes later.', 'src/sim/endgame.js');
  const feat = TB.FEATURES['iq-m5-277']; if (!feat || !(feat.topics || []).every(id => TB.TOPICS.some(T => T.id === id))) err('The great beasts have no talk in the talk bank.', 'src/sim/talkbank.js');
  if (B.BEAST.rivalWin != null) err('A rival\'s hunt is settled by a roll again; it is a fight, by their levels, gear and skills (tools/police/strength454.mjs).');
  if (B.BEAST.rivalAfter < 12 || B.BEAST.rivalAfter > 16) err(`Rivals may hunt after ${B.BEAST.rivalAfter} days, not about two weeks.`);
  if (B.BEAST.most > 12) err('More than twelve heroes in a hunt.');
  if (!out.length) out.push(F('info', AREA, `${BD.KIND_IDS.length} kinds in three tiers, each with art, homes, fields, moves drawn and a trophy; tips, page, deeds, the end game's mark and the talk in place`));
  return out; }

export async function sim(o){
  o = o || {}; const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const RD = await import('../beastroad277.mjs'), BD = await imp('src/sim/beastdata.js'), BE = await imp('src/sim/beasts.js');
  const runs = [['the Company hunting at rank D', {rank: 'D', level: 36}, o.quick ? 40 : 75, 0], ['rivals hunting what the Company lets go', {rank: 'D', level: 18}, o.quick ? 70 : 120, 1], ['the dragon at rank S', {rank: 'S', level: 92}, o.quick ? 30 : 50, 2]];
  const sum = [];
  for (const [what, opt, days, k] of runs){ const R = RD.playGuild(k, days, opt), B = R.B, g = R.g;
    for (const b of R.breaks.slice(0, 4)) err(`${what}: ${b.k}: ${b.text}`, 'src/sim/continuity.js');
    if (R.maxLive > (BE.BEAST.slots[opt.rank] || 2)) err(`${what}: ${R.maxLive} beasts roamed at once, past the ${BE.BEAST.slots[opt.rank]} rank ${opt.rank} allows.`);      // several at once (2 Dec, 4A)
    for (const T of R.track){ const L = T.beasts.filter(b => !b.gone), reg = {}, kin = {};
      for (const b of L){ const k = /phoenix|flame/.test(b.kind) ? 'phoenix' : b.kind; if (kin[k]) err(`${what}: two of ${b.kind}'s kind roamed at once on day ${T.day}.`); kin[k] = 1; if (b.phase !== 'journey'){ if (reg[b.region]) err(`${what}: two beasts held ${b.region} at once on day ${T.day}.`); reg[b.region] = 1; } } }
    { const borns = [...new Set(R.track.flatMap(T => T.beasts.map(b => b.id + ':' + b.born)))].map(x => +x.split(':')[1]).sort((a, b) => a - b);
      for (let i = 1; i < borns.length; i++) if (borns[i] - borns[i - 1] < BE.BEAST.gap) err(`${what}: two beasts arrived ${borns[i] - borns[i - 1]} days apart (at least ${BE.BEAST.gap}).`); }
    { const kd = (g.realm.beasts.fame || []); if (kd.length > BE.BEAST.fame) err(`${what}: beast renown kept for ${kd.length} kills in a fortnight.`); }
    if (opt.rank === 'D' && k === 1 && R.maxLive < 2) err(`${what}: never more than one beast roamed at rank D.`);
    if (Object.keys(g.heroes).length < R.heroes0) err(`${what}: a hero was lost.`);
    if (!B.n) err(`${what}: no beast came in ${days} days from rank ${opt.rank}.`);
    // roaming: a region changes only after a journey; nothing vanishes
    const seen = {}; for (const T of R.track) for (const b of T.beasts){ const p = seen[b.id];
      if (p && !p.gone && !b.gone && p.region !== b.region && p.phase !== 'journey') err(`${what}: ${b.kind} changed region on day ${T.day} without a journey.`);
      if (p && !p.gone && !b.gone && p.region !== b.region && BD.KINDS[b.kind].tier === 'lesser' && BD.NORTH.has(b.region)) err(`${what}: a lesser beast went north.`);
      if (!p && !/phoenix|flame/.test(b.kind) && !BD.KINDS[b.kind].homes.includes(b.region)) err(`${what}: ${b.kind} first seen in ${b.region}, none of its homes.`);      // (every kind once came first into the Shatter, 2 Dec)
      if (b.gone && !b.gone.by) err(`${what}: ${b.kind} vanished with nobody to have killed it.`); seen[b.id] = b; }
    // rivals: only after the window or once let go; never the dragon; the next after a rival's kill has learned
    const kills = B.slain.filter(s => s.by !== 'you');
    for (const s of kills){ const b = Object.values(seen).find(q => q.gone && q.gone.day === s.day && q.kind === s.kind) || null;
      if (b && !b.passed && s.day - b.born < 14) err(`${what}: a rival killed ${s.name} ${s.day - b.born} days out, before the guild's first chance was over.`);
      if (s.kind === 'dragon') err(`${what}: a rival killed the dragon.`); }
    const order = Object.values(seen).sort((a, b) => a.id - b.id);
    for (let i = 1; i < order.length; i++){ const prev = order[i - 1]; if (prev.gone && prev.gone.by !== 'you' && order[i].kind === prev.kind && !order[i].learned) err(`${what}: the ${prev.kind} that came after a rival's kill had not learned.`); }
    const tries = Object.values(B.list).reduce((a, b) => a + (b.tries || 0), 0);
    if (k === 0 && !R.cards) err(`${what}: the Company was never offered the first chance.`);
    if (k === 0 && !R.hunts.some(h => h.k === 'beast')) err(`${what}: the Company never hunted a beast it was offered.`);
    if (k === 2 && kills.some(s => s.kind === 'dragon')) err(`${what}: the dragon fell to a rival.`);
    sum.push(`${what}: ${B.n} beasts, ${R.cards} cards, ${R.hunts.filter(h => h.k === 'beast').length} hunts (${R.hunts.filter(h => h.k === 'beast' && h.won).length} won), ${R.hunts.filter(h => h.k === 'giant').length} giants, rivals ${kills.length} kills in ${tries} tries`); }
  if (!out.length) out.push(F('info', AREA, sum.join('; ')));
  return out; }

export async function world(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/sim/battlefield.js'));
  const FD = await imp('src/sim/battlefield.js'); let n = 0;
  for (const map of FD.FIELD_MAPS) for (const region of ['heartland', 'frostspine', 'cinder', 'deepweald', 'gloamfen', 'fells']){ const d = FD.buildField(4100 + n*31, map, {region, terrain: 'farm'}), Rp = FD.fieldReport(d); n++;
    if (d.W*d.H < 2400) err(`${map} in ${region} is small (${d.W} by ${d.H}).`);
    if (Rp.open < FD.FIELD.open) err(`${map} in ${region} has too little open ground for twelve heroes (${Rp.open} cells).`);
    if (!Rp.toBeast || !Rp.toMid) err(`${map} in ${region}: the hunters cannot walk from their way in to the beast.`);
    if (Rp.ways < FD.FIELD.ways || Rp.waysReached < Rp.ways) err(`${map} in ${region} has ${Rp.waysReached} of ${Rp.ways} ways in walkable, fewer than ${FD.FIELD.ways}.`);
    if (Rp.cover < 80) err(`${map} in ${region} has little cover (${Rp.cover} cells of rock, wall or wreckage beside open ground).`);
    if (Rp.solid < 30) err(`${map} in ${region} is close to a plain field (${Rp.solid} things on it).`); }
  // never a reused layout (the user's standing rule of 13 Nov): the same kind of field for four hunts is laid four ways;
  // and every beast's own spoor lies on every field it is fought on, so no two beasts' grounds read alike
  const BD = await imp('src/sim/beastdata.js'); let worst = 0;
  for (const [k, K] of Object.entries(BD.KINDS)) for (const map of K.fields){ const ds = [0, 1, 2, 3].map(s => FD.buildField(2770 + s*131, map, {region: K.homes[s % K.homes.length], terrain: 'farm', beast: k, wx: ['clear', 'rain', 'storm', 'fog'][s]}));
    for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++){ const L = FD.fieldLikeness(ds[i], ds[j]); worst = Math.max(worst, L); if (L > .8) err(`${K.name}'s ${map}: two hunts laid nearly alike (${Math.round(L*100)}% the same ground).`); }
    for (const [t] of FD.SPOOR[k].main) if (ds.some(d => !d.objs.some(o => o.type === t))) err(`${K.name}'s ${map}: its own spoor (${t}) is missing from a field.`);
    for (const d of ds){ const Rp = FD.fieldReport(d); if (!Rp.toBeast || Rp.waysReached < Rp.ways || Rp.open < FD.FIELD.open || Rp.cover < 80) err(`${K.name}'s ${map} (${d.wx}) is not a fair field: ${JSON.stringify(Rp)}.`); } }
  for (const k of Object.keys(BD.KINDS)) if (!FD.SPOOR[k]) err(`${BD.KINDS[k].name} leaves no spoor of its own on its battlefields.`);
  if (!out.length) out.push(F('info', AREA, `${n} battlefields built (${FD.FIELD_MAPS.size} kinds in six countries): large, walkable, three ways in or more, with cover; every beast's fields laid four ways (at most ${Math.round(worst*100)}% alike) with its own spoor`));
  return out; }

export async function determinism(){
  const out = [], err = t => out.push(F('error', AREA, t, AT));
  const RN = await imp('src/sim/run.js'), RD = await import('../beastroad277.mjs');
  const o = () => ({seed: 2771, id: 'beasthunt', map: 'bf_ravine', land: {region: 'frostspine'}, level: 36, party: ['paladin', 'ranger', 'mage', 'berserker', 'cleric', 'knight'].map((cls, i) => ({name: 'H' + i, cls, lv: 36, gear: {}})), luck: 0, grade: 4, noMatch: true, foes: [{kind: 'wb_greymaw', n: 1, at: 'set'}], vars: {hero: 'H0'}});
  const a = RN.resolveScene(o()).result, b = RN.resolveScene(o()).result; if (JSON.stringify(a) !== JSON.stringify(b)) err('The same hunt settled differently twice.');
  const g1 = RD.playGuild(0, 20, {rank: 'D', level: 36}), g2 = RD.playGuild(0, 20, {rank: 'D', level: 36});
  if (JSON.stringify(g1.B.log) !== JSON.stringify(g2.B.log) || JSON.stringify(g1.B.list) !== JSON.stringify(g2.B.list)) err('The same guild\'s beasts differ when played twice.');
  if (!out.length) out.push(F('info', AREA, `a hunt (${a.time} s, ${a.bt && a.bt.hpF <= 0 ? 'slain' : 'not slain'}) and a guild's beasts over 20 days the same twice`));
  return out; }
/* the fight's ranking (iq-m5-289, the user's request of 14 Nov, "Damage, plus a healer's prize"): a won hunt names at most five
   by harm done, most first, with their guilds; the first wins a piece at the top rarity the grade allows, fitted to their
   calling and kept for them; the best healer a lesser piece; a winner of another guild takes theirs home and the feed and the
   wall say so; nothing of it is XP or renown; the Company's places in the Hall of Fame; the same twice */
export async function ranking(){
  const out = [], err = (t, w) => out.push(F('error', AREA, 'the fight\'s ranking: ' + t, w || AT));
  const B = await imp(AT), RL = await imp('src/sim/realm.js'), BD = await imp('src/sim/beastdata.js'), TB = await imp('src/sim/talkbank.js'), TIP = await imp('src/view/tips.js'), RD = await import('../beastroad277.mjs');
  const tp = TIP.tipOf('beastRank'); if (!tp || !tp.how || tp.page !== 'beasts') err('the tip beastRank has no HOW or no handbook page.', 'src/view/tips.js');
  const feat = TB.FEATURES['iq-m5-289']; if (!feat || !(feat.topics || []).every(id => TB.TOPICS.some(T => T.id === id))) err('no talk for it in the talk bank.', 'src/sim/talkbank.js');
  let R = null; for (let seed = 0; seed < 12; seed++){ R = RD.playGuild(seed, 60, {rank: 'D', level: 36}); if (R.hunts.some(h => h.k === 'beast' && h.won)) break; }      /* a hunt can be lost, or another guild fell the beast first; the ranking needs one won, so the next guild is played until one has (12 at most, 3 until iq-m5-456), then everything is asked of it as before */
  const g = R.g, won = R.hunts.filter(h => h.k === 'beast' && h.won);
  if (!won.length) err('no hunt was won in 60 days at rank D to read a ranking from.');
  const ORDER = ['com', 'unc', 'rar', 'epi', 'exa', 'leg', 'anc'];
  for (const h of won){ const K = h.rank; if (!K){ err(`a won hunt on day ${h.day} left no ranking.`); continue; }
    if (!K.top.length || K.top.length > B.RANK_PRIZE.top) err(`day ${h.day}: ${K.top.length} named, not one to five.`);
    for (let i = 1; i < K.top.length; i++) if (K.top[i].share > K.top[i - 1].share) err(`day ${h.day}: the ranking is not most harm first.`);
    if (K.top.some(x => !x.guild)) err(`day ${h.day}: a hero named without a guild.`);
    const want = RL.capRarity(BD.TIERS.lesser.grade, 'anc'); if (!K.prize || K.prize.rar !== want) err(`day ${h.day}: the first's prize is ${K.prize ? K.prize.rar : 'missing'}, not the grade's best (${want}).`);
    if (K.heal && (!K.healPrize || ORDER.indexOf(K.healPrize.rar) >= ORDER.indexOf(K.prize ? K.prize.rar : 'anc'))) err(`day ${h.day}: the healer's prize is not a lesser one.`); }
  const kept = [...g.stash, ...((g.company && g.company.pack && g.company.pack.goods) || []).map(q => q.item || q)].filter(it => it && it.beastRank);
  for (const it of kept){ if (!it.keepFor && it.beastRank) continue;      /* (a hold dropped once no longer an upgrade, iq-m5-393) */ if (!g.heroes[it.keepFor]) err(`${it.name} is not kept for its winner.`, 'src/sim/beasts.js'); }
  if (!((g.fame || {}).ranks || []).length && won.length) err('the Company\'s places are not in the Hall of Fame.', 'src/sim/fame.js');
  // a winner of another guild (a giant fought beside a friendly guild): the prize theirs, the feed says so, nothing ours changes
  const q = ((g.realm.rivals || {}).list || [])[0];
  if (q){ const G = JSON.parse(JSON.stringify(g)), ally = 'Ser Hale of ' + q.name.replace(/^The /, '');
    const H = {k: 'giant', id: 'crypt', name: 'The Ossuary Colossus', o: {level: 50}, allies: {id: q.id, name: q.name, heroes: [{name: ally, cls: 'knight', lv: 50}]}, res: {bt: {rank: {dealt: [[ally, 900], ['Wren', 500], ['Brann', 100]], healed: [['Brann', 700]], all: 1500}}}};
    const st0 = G.stash.length, rn0 = G.realm.renown, xp0 = JSON.stringify(Object.values(G.heroes).map(x => [x.lv, x.xp])), deeds0 = q.deeds ? q.deeds.length : 0;
    const K = B.rankPrize(G, H, true);
    if (!K || K.prize.ours || K.prize.to !== ally) err('a winner of another guild did not take the prize home.');
    if (!G.realm.feed.slice(-3).some(l => /takes it home/.test(l.text))) err('the feed does not say another guild took the prize.');
    if (G.realm.renown !== rn0 || JSON.stringify(Object.values(G.heroes).map(x => [x.lv, x.xp])) !== xp0) err('the ranking gave XP or renown.');
    if (G.stash.length + ((G.company.pack || {}).goods || []).length > st0 + ((g.company.pack || {}).goods || []).length + 1) err('more than the healer\'s piece came to the guild for another guild\'s win.');
    const K2 = B.rankPrize(JSON.parse(JSON.stringify(g)), H, true); if (JSON.stringify(K2.prize) !== JSON.stringify(K.prize)) err('the same fight\'s prizes differ played twice.'); }
  if (!out.length) out.push(F('info', AREA, `the fight's ranking: ${won.length} hunts won, each naming its top five and best healer, the first's prize at the grade's best rarity and kept for them, the healer's lesser; another guild's winner takes it home; no XP or renown`));
  return out; }
/* the canary (tools/police/canaries.mjs): a beast that vanishes with nobody to have killed it, and two roaming at once, must be caught */
export async function canary(){
  const B = await imp(AT), RL = await imp('src/sim/realm.js');
  const g = {clock: 0, realm: {rank: 'D', beasts: {n: 2, list: [{id: 1, kind: 'thornback', region: 'heartland', near: 'thornby', from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: [], gone: {day: 3}}, {id: 2, kind: 'greymaw', region: 'nowhere', near: 'thornby', from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: []}, {id: 3, kind: 'mirecoil', region: 'gloamfen', near: 'fenwick', from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: []}], kinds: {}, slain: [], log: []}}};
  const f = B.beastFaults(g), want = [/gone with nobody/, /in no region/].filter(re => !f.some(t => re.test(t)));
  void RL; return want.length ? [F('error', 'canary', `the great beasts: the continuity check missed ${want.map(String).join(', ')}.`, AT)] : []; }
/* the canary for several at once (2 Dec, 4A): two beasts in one region, two of a kind, and more than rank D's two places
   must each be caught by the continuity check */
export async function canaryMany(){
  const B = await imp(AT), mk = (id, kind, region, near) => ({id, kind, region, near, phase: 'roam', from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: []});
  const g = {clock: 0, realm: {rank: 'D', beasts: {n: 3, list: [mk(1, 'drake', 'heartland', 'thornby'), mk(2, 'bruin', 'heartland', 'thornby'), mk(3, 'drake', 'vellmarch', 'thornby')], kinds: {}, slain: [], log: []}}};
  const f = B.beastFaults(g), want = [/two great beasts in/, /two of .* kind/, /past the 2 rank D allows/].filter(re => !f.some(t => re.test(t)));
  return want.length ? [F('error', 'canary', `several great beasts at once: the continuity check missed ${want.map(String).join(', ')}.`, AT)] : []; }
