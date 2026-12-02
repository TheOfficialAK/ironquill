// The phoenix, a fire beast (iq-m5-337e; docs/designs/phoenix-design.html, signed off 26 Nov "as recommended"). The policing's
// pass:
//   data   the two forms in the beasts' tables (the grown bird an elder beast, the Undying Flame a great one; the dragon still
//          the only great beast that spawns and the end game's mark); its moves played, its field built with its spoor, its
//          prizes with their powers, its curios, trophy looks, deeds, tips with a HOW, its handbook page and its talk; the
//          art still to draw listed (a warning, never an error)
//   sim    the cycle on a guild's own state: a death leaves a nest; the bird never rises before its days nor twice running
//          (another beast roams between); it rises where it fell, carrying one answer to the way it fell, the newest; one
//          beast at a time; the grown bird becomes the Undying Flame at rank S, which never falls to a rival and burns down
//          into its nest when left too long; a rival's kill leaves a nest and teaches no other kind; the prizes, trophy,
//          curio and deeds of a kill; Emberlings only in fire dungeons from Grade III while a nest is warm
//   live   the pyre comes once a fight at most and the bird rises from it with a quarter to a half of its health; an
//          Emberling rises once from its ash; a hunt the same twice
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the phoenix (iq-m5-337e)', AT = 'src/sim/phoenix.js';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT)), warn = (t, w) => out.push(F('warn', AREA, t, w || AT));
  const BD = await imp('src/sim/beastdata.js'), BF = await imp('src/sim/beastfight.js'), FD = await imp('src/sim/battlefield.js'), PX = await imp(AT), META = (await imp('src/gfx/atlas-meta.js')).META;
  const TA = await imp('src/view/trophyart.js'), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), DE = await imp('src/sim/deeds.js'), TB = await imp('src/sim/talkbank.js'), CU = await imp('src/sim/curios.js'), MO = await imp('src/sim/monsters.js');
  const P = BD.KINDS.phoenix, Fl = BD.KINDS.flame;
  if (!P || P.tier !== 'elder') err('The grown phoenix is not an elder beast (P3 A).', 'src/sim/beastdata.js');
  if (!Fl || Fl.tier !== 'great') err('The Undying Flame is not a great beast (P4 A).', 'src/sim/beastdata.js');
  if (BD.spawnKinds('great').join() !== 'dragon') err('A great beast other than the dragon comes by the usual turn.', 'src/sim/beastdata.js');
  if (BD.spawnKinds('elder').includes('phoenix')) err('The phoenix comes by the usual turn, not from its nest.', 'src/sim/beastdata.js');
  for (const k of ['phoenix', 'flame']){ const K = BD.KINDS[k]; if (!K) continue;
    if (!META[K.art]) err(`${K.name} has no art in the atlas, not even a stand-in (${K.art}).`);
    if (K.want && !META[K.want]) warn(`${K.name}: its own art (${K.want}) is still to draw; a stand-in is drawn (${K.art}).`, 'docs/m5-living.md');
    if (!K.fields.includes('bf_eyrie') || !FD.FIELD_MAPS.has('bf_eyrie')) err(`${K.name} is not fought on its Eyrie (P8 A).`, 'src/sim/battlefield.js');
    if (!FD.SPOOR[k]) err(`${K.name} leaves no spoor on its field.`, 'src/sim/battlefield.js');
    for (const m of K.moves) if (!BF.MOVES[m]) err(`${K.name}'s move ${m} is not played.`, 'src/sim/beastfight.js');
    if (!K.moves.includes('rebirth')) err(`${K.name} has no Rebirth from flame (P7 A).`, 'src/sim/beastfight.js');
    const Z = BD.PRIZES[k]; if (!Z || !Z.uq) err(`${K.name}'s prize has no power of its own (P9 A).`, 'src/sim/beastdata.js');
    if (!CU.beastCurio(k)) err(`${K.name} has no curio in the beasts' set.`, 'src/sim/curios.js');
    if (TA.trophyLookOf(K.look) !== K.look) err(`${K.name} has no trophy of its own (${K.look}).`, 'src/view/trophyart.js'); }
  if (P && !['ashwings', 'emberdive', 'haze'].every(m => P.moves.includes(m))) err('The grown phoenix lacks Ash Wings, Ember Dive or Heat Haze.', 'src/sim/beastdata.js');
  if (Fl && !Fl.moves.includes('firestorm')) err('The Undying Flame has no Firestorm.', 'src/sim/beastdata.js');
  for (const id of ['beast_phoenix', 'beast_flame', 'beast_phoenixes']) if (!DE.deedById(id)) err(`The deed ${id} is missing (P10 A).`, 'src/sim/deeds.js');
  for (const k of Object.keys(PX.PHOENIX_TIPS)){ const tp = TIP.tipOf(k); if (!tp || !tp.how || tp.page !== 'phoenix') err(`The tip ${k} has no HOW or no handbook page.`, 'src/view/tips.js'); }
  if (!HB.pageById('phoenix')) err('The handbook has no page for the phoenix.', 'src/view/handbook.js');
  const feat = TB.FEATURES['iq-m5-337e']; if (!feat || !(feat.topics || []).every(id => TB.TOPICS.some(T => T.id === id))) err('The phoenix has no talk in the talk bank (P12).', 'src/sim/talkbank.js');
  if (!MO.lookBig || !/Emberling/.test(MO.monName({fam: 'beast', look: 'ember', role: 'skirmisher', el: 'fire'}))) err('The Emberling has no name of its own.', 'src/sim/monsters.js');
  if (BF.PHX_FIGHT.at !== .2 || BF.PHX_FIGHT.lo !== .25 || BF.PHX_FIGHT.hi !== .5) err('The pyre is not at a fifth, rising with a quarter to a half (P7 A).', 'src/sim/beastfight.js');
  if (PX.PHOENIX.great < 12 || PX.PHOENIX.great > 16) err(`A grown phoenix becomes the Undying Flame after ${PX.PHOENIX.great} days, not about two weeks.`);
  if (PX.PHOENIX.warm[0] < 21 || PX.PHOENIX.warm[1] > 35) err('The nest is not warm three to five weeks.');
  for (const t of await phxDraws()) err(t, 'src/view/foefx.js');
  if (!out.some(f => f.level === 'error')) out.push(F('info', AREA, 'two forms, their moves, the Eyrie and its spoor, prizes, curios, trophies, deeds, tips, the page and the talk in place'));
  return out; }

/* the phoenix's moves each drawn as its own (iq-m5-355, PX-FX): Ash Wings, Ember Dive and Firestorm by their fx; the Heat
   Haze, the pyre, the rising and an Emberling's flare by the first key of the event the sim sends, never a stand-in's */
const PHX_EVENTS = [['src/sim/beastfight.js', 'haze', 'heathaze'], ['src/sim/beastfight.js', 'pyre', 'pyrefall'], ['src/sim/beastfight.js', 'rise', 'phxrise'], ['src/sim/run.js', 'emberash', 'emberflare'], ['src/sim/run.js', 'rise', 'phxrise']];
export async function phxDraws(FX){
  const { readFileSync } = await import('node:fs'), BF = await imp('src/sim/beastfight.js'), out = []; FX = FX || (await imp('src/view/foefx.js')).FOE_FX;
  for (const m of ['ashwings', 'emberdive', 'firestorm']){ const k = BF.MOVES[m] && BF.MOVES[m].fx; if (!k || !FX[k]) out.push(`The phoenix's ${m} has no drawing of its own (${k}).`); }
  for (const [file, key, want] of PHX_EVENTS){ const src = readFileSync(new URL('../../' + file, import.meta.url), 'utf8'), re = new RegExp(`key: '${key}', fx: \\['(\\w+)'`, 'g'); let m, seen = 0;
    while ((m = re.exec(src))){ seen++; if (m[1] !== want || !FX[want]) out.push(`The phoenix's ${key} (${file}) is drawn by ${m[1]}, not its own ${want}.`); }
    if (!seen) out.push(`The phoenix's ${key} event is not sent (${file}).`); }
  return out; }
/* a guild at a rank with the beasts' record as given (no other beast roaming) */
async function guildAt(rank){
  const GU = await imp('src/sim/guild.js'), R = await imp('src/sim/realm.js'), B = await imp('src/sim/beasts.js');
  const g = GU.newGuild(); g.realm.seed = 3371; g.realm.rank = rank; g.realm.renown = R.RANKS[R.rankIndex(rank)][1] + 10; B.fixBeasts(g); return g; }
export async function sim(){
  const out = [], err = t => out.push(F('error', AREA, 'the cycle: ' + t, AT));
  const B = await imp('src/sim/beasts.js'), R = await imp('src/sim/realm.js'), PX = await imp(AT), BD = await imp('src/sim/beastdata.js'), E = await imp('src/sim/endgame.js');
  const DAY = R.DAY, days = (g, n, each) => { for (let i = 0; i < n; i++){ g.clock = (g.clock || 0) + DAY; B.beastsDay(g); if (each) each(g); } };
  // 1. a phoenix roaming, brought down by the guild: a nest where it fell, the prize, the trophy, the deeds, no rise at once
  const g = await guildAt('B'), BB = B.fixBeasts(g);
  const mk = (gg, kind, id) => { const Bx = B.fixBeasts(gg); const b = {id: id || ++Bx.n, kind, tier: BD.KINDS[kind].tier, born: R.dayNo(gg), region: 'cinder', since: R.dayNo(gg), stay: 14, next: R.dayNo(gg) + 3, phase: 'roam', near: 'cinderhold', from: [400, 400], to: [400, 400], t0: gg.clock || 0, t1: gg.clock || 0, trail: [[400, 400]], burned: [], learned: 0, answer: null, remember: 0, tries: 0, passed: false, offered: 0}; Bx.list.push(b); PX.fixPhx(Bx).seen++; return b; };
  const b1 = mk(g, 'phoenix'), names = Object.keys(g.heroes).slice(0, 4), lead = g.heroes[names[1]];
  const r1 = B.beastShare(g, b1, names, 1, {bt: {rank: {dealt: [[names[1], 900]]}}}, null);
  const N = BB.phx && BB.phx.nest;
  if (!N) err('a phoenix brought down left no ash nest.');
  else { if (N.region !== 'cinder' || N.pt[0] !== 400) err('the nest is not where it fell.'); if (BB.phx.answer !== (BD.CLS_ANSWER[lead.cls] || 'melee')) err(`its answer is ${BB.phx.answer}, not the way it fell (${BD.CLS_ANSWER[lead.cls]}).`); }
  if (!r1 || !r1.item || r1.item.name !== BD.PRIZES.phoenix.name) err('the kill gave no Phoenix Pinion.');
  if (!g.trophies.some(t => t.beast === 'phoenix' && t.look === 'beast:phoenix')) err('the kill hung no trophy.');
  if (!((g.deeds || {}).noted || {}).beast_phoenix) err('the kill marked no deed of its own.');
  if (((g.deeds || {}).noted || {}).beast_great) err('the phoenix marked the dragon\'s deed.');
  if (!B.nestsOnMap(g).length) err('the nest is not on the realm map.');
  // 2. it never rises before its days, nor twice running: the next new beast is another kind; then, past its days, it rises
  const seen = []; let rose = null, two = null;
  /* several may roam at once by rank (beasts-more Part B 1A, 2 Dec): never past the rank's places, two in a region or two of a kind */
  days(g, 220, gg => { const L = B.liveBeasts(gg); if (!two && (L.length > B.slotsFor(gg) || new Set(L.map(b => b.region)).size < L.length || new Set(L.map(b => b.kind)).size < L.length)) two = `${L.length} roamed at once (${L.map(b => b.kind + ' in ' + b.region).join(', ')}), past the rank's ${B.slotsFor(gg)} places or two in a region or of a kind`; for (const b of L) if (!seen.includes(b.id)){ seen.push(b.id); if (PX.isPhx(b.kind) && !rose) rose = {b, day: R.dayNo(gg), between: seen.length - 1, region: b.region, answer: b.answer, learned: b.learned}; }
    for (const b of L) if (!PX.isPhx(b.kind) && R.dayNo(gg) - b.born >= 6){ b.gone = {day: R.dayNo(gg), by: 'you'}; B.fixBeasts(gg).next = R.dayNo(gg) + 21; } });
  if (two) err(two + '.');
  if (!rose) err('the phoenix never rose from its nest in 220 days.');
  else { if (rose.between < PX.PHOENIX.between) err(`it rose with ${rose.between} other beasts between, not ${PX.PHOENIX.between}.`); if (rose.day < N.day + PX.PHOENIX.warm[0]) err(`it rose ${rose.day - N.day} days after it fell, before its days.`);
    if (rose.answer !== BB.phx.answer || rose.learned !== 1) err('the risen bird does not carry one answer to the way it fell.');
    if (rose.region !== N.region) err('it rose somewhere other than its nest.'); if (BB.phx.nest) err('the nest is still there after it rose.'); }
  // 3. at rank S the grown bird becomes the Undying Flame (the dragon slain first: the end game's mark goes first), then
  //    burns down into its nest when nobody hunts it; it never falls to a rival
  const s = await guildAt('S'), SB = B.fixBeasts(s), EE = E.fixEnd(s); EE.bossSlain = 1; const b2 = mk(s, 'phoenix');
  days(s, PX.PHOENIX.great + 1);
  if (b2.kind !== 'flame' || b2.tier !== 'great') err(`a grown phoenix left alone ${PX.PHOENIX.great + 1} days at rank S is still ${b2.kind}.`);
  if (B.rivalsMay(s, b2)) err('other guilds may hunt the Undying Flame.');
  days(s, PX.PHOENIX.burn + 1);
  if (!b2.gone || b2.gone.by === 'you') err('the Undying Flame did not burn down into its nest when left alone.');
  if (!SB.phx.nest) err('the Undying Flame left no nest when it burned down.');
  if (SB.slain.some(x => x.kind === 'flame')) err('burning down counted as a kill.');
  // 4. a rival's kill: a nest, no other kind waiting to come back wiser
  const q0 = await guildAt('B'), QB = B.fixBeasts(q0), b3 = mk(q0, 'phoenix'), rv = {id: 99, name: 'The Gilded Horn', heroes: [{name: 'Ser Hale', cls: 'mage', lv: 60}]};
  B.rivalKill(q0, b3, rv, true, R.dayNo(q0), (await imp('src/sim/rng.js')).rng(5));
  if (!QB.phx.nest) err('a rival\'s kill left no nest.'); if (QB.pending) err('a rival\'s kill of the phoenix left another kind waiting.'); if (QB.phx.answer !== 'spell') err('a rival mage\'s kill did not teach it spells.');
  // 5. Emberlings: only while a nest is warm, only in a fire dungeon of Grade III and up
  const site = R.SITES.find(x => x.id === 'emberforge'), crypt = R.SITES.find(x => x.id !== 'emberforge' && !PX.fireSite(x) && x.grade >= 3), list = [1, 2, 3, 4, 5].map(i => ({fam: 'undead', look: 'skel', role: 'brute', el: 'physical', i}));
  const lw = PX.emberRoster(q0, site, list); if (!lw[2] || lw[2].look !== 'ember') err('no Emberlings in a fire dungeon while a nest is warm.');
  if (PX.emberRoster(q0, crypt, list)[2].look === 'ember') err(`Emberlings in a dungeon that is not a fire dungeon (${crypt.name}).`);
  QB.phx.nest = null; if (PX.emberRoster(q0, site, list)[2].look === 'ember') err('Emberlings with no nest warm.');
  const f = B.beastFaults(g).concat(B.beastFaults(s)); if (f.length) err('continuity: ' + f.join('; '));
  // 6. a squad called to a hunt from its road with room for only some of it: the rest ride with it, never home at once (the
  //    continuity break the phoenix's beast mix brought out, on main too: sim/squadway.js setWay)
  { const GU = await imp('src/sim/guild.js'), SQ = await imp('src/sim/squads.js'), SW = await imp('src/sim/squadway.js'), CO = await imp('src/sim/continuity.js'), TR = await imp('src/sim/travel.js'), C = await imp('src/sim/company.js');
    const h = GU.newGuild(); h.realm.rank = 'B'; h.clock = 100*DAY; const SS = SQ.fixSquads(h), nm = [];
    for (let i = 0; i < 5; i++){ const n = 'Squaddie ' + i; h.heroes[n] = Object.assign(JSON.parse(JSON.stringify(Object.values(h.heroes)[0])), {name: n, lv: 30}); nm.push(n); }
    const raw = C.pathBetween('hall', 'thornfield', h), path = TR.withNights(raw, 10), hrs = C.legHours(h, path), t0 = h.clock - (hrs + 2.5)*R.HOUR, back = TR.withNights(TR.reversePath(raw), 10), done = t0 + hrs*R.HOUR + 2*R.HOUR;
    const q = {id: 9, name: 'Test Watch', members: nm.slice(), lead: nm[0]}; SS.list.push(q);
    q.trip = {site: 'thornfield', ent: 'main', party: nm.slice(), seed: 1, start: t0, arrive: t0 + hrs*R.HOUR, done, end: done + C.legHours(h, back)*R.HOUR, path, legs: path.legs || null, legsB: back.legs || null, settled: true};
    const W = SW.waysTo(h, 'cinderhold', {}).find(w => w.q === q);
    if (!W) err('the test squad on its road home has no way to a hunt.');
    else { SW.setWay(h, W, 'cinderhold', W.fit.slice(0, 3), 7, W.arrive + 3*R.HOUR); const A = CO.whereAll(h), home = nm.filter(n => A[n].k === 'hall'); if (home.length) err(`a squad called to a hunt from its road left ${home.join(', ')} at the hall at once.`); } }
  if (!out.length) out.push(F('info', AREA, `the cycle holds: nest where it fell, risen on day ${rose ? rose.day - N.day : '?'} after with ${rose ? rose.between : '?'} beast${rose && rose.between === 1 ? '' : 's'} between, one answer, the Flame at rank S burning down unhunted, a rival's kill, Emberlings only where they belong`));
  return out; }

export async function live(){
  const out = [], err = t => out.push(F('error', AREA, 'the fight: ' + t, 'src/sim/beastfight.js'));
  const RN = await imp('src/sim/run.js'), BD = await imp('src/sim/beastdata.js'), PX = await imp(AT), RO = await import('../realopts.mjs'), R = await imp('src/sim/realm.js');
  const CLS = ['paladin', 'ranger', 'mage', 'berserker', 'cleric', 'knight'];
  const o = (k, i, n) => { const lv = BD.TIERS[BD.KINDS[k].tier].lv; return {seed: 3370 + i*7919, id: 'beasthunt', map: 'bf_eyrie', land: {terrain: 'farm', region: 'cinder', beast: k, wx: 'clear'}, level: lv, party: CLS.slice(0, n).map((cls, j) => ({name: 'H' + j, cls, lv, gear: {}})), luck: 0, grade: BD.TIERS[BD.KINDS[k].tier].grade, noMatch: true, foes: [{kind: 'wb_' + k, n: 1, at: 'set'}], vars: {hero: 'H0'}}; };
  let pyres = 0, slain = 0;
  for (let i = 0; i < 4; i++){ const run = RN.resolveScene(o('phoenix', i, 6)), B = run.bt || {};
    if ((B.pyre || 0) > 1) err(`the phoenix went into its pyre ${B.pyre} times in one fight.`);
    if (B.rose && (B.riseK < .25 || B.riseK > .5)) err(`it rose from its pyre with ${B.riseK} of its health, not a quarter to a half.`);
    if (B.hpF <= 0){ slain++; if (!B.pyre) err('it was slain without going into its pyre.'); } pyres += B.pyre || 0; }
  const a = RN.resolveScene(o('flame', 1, 6)).result, b = RN.resolveScene(o('flame', 1, 6)).result; if (JSON.stringify(a) !== JSON.stringify(b)) err('the same hunt of the Undying Flame settled differently twice.');
  // an Emberling's one rise: a Grade VI contract at Emberforge with its young in the roster
  const site = R.SITES.find(x => x.id === 'emberforge'), op = RO.realOpts(site, 33701, 3); op.monsters.list = op.monsters.list.map(() => Object.assign({}, PX.EMBER_SPEC));
  const run = RN.newRun(Object.assign({seed: 33701, party: CLS.slice(0, 4).map((cls, j) => ({name: 'H' + j, cls, lv: site.level}))}, op));
  let rises = 0; const ids = new Set();
  while (!run.result && run.t < 2400){ RN.step(run); for (const f of run.foes) if (f.ember && f.rose && f.alive && !f.ashT && !ids.has(f.id)){ ids.add(f.id); rises++; } }
  const embers = run.foes.filter(f => f.ember).length;
  if (!embers) err('no Emberling came in a roster of them.'); else if (!rises) err('no Emberling rose from its ash.');
  if (!out.length) out.push(F('info', AREA, `four hunts of the grown bird (${slain} slain, ${pyres} pyres, never two in a fight), the Flame the same twice, ${embers} Emberlings met and ${rises} rose once from their ash`));
  return out; }

/* the canary: a broken record the continuity check must catch (two phoenixes, the Flame to a rival, a nest with no place) */
export async function canary(){
  { const FX = Object.assign({}, (await imp('src/view/foefx.js')).FOE_FX); delete FX.phxrise; if (!(await phxDraws(FX)).some(t => /phxrise/.test(t))) return [F('error', 'canary', 'the phoenix: a move drawn by a stand-in was not caught.', AT)]; }
  const B = await imp('src/sim/beasts.js');
  const bb = (id, kind) => ({id, kind, tier: kind === 'flame' ? 'great' : 'elder', region: 'cinder', near: 'cinderhold', from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: []});
  const g = {clock: 0, realm: {rank: 'S', beasts: {n: 2, list: [bb(1, 'phoenix'), bb(2, 'flame')], kinds: {}, slain: [{kind: 'flame', by: 'The Gilded Horn', day: 3}], log: [], phx: {nest: {pt: [NaN, 0], region: 'nowhere'}}}}};
  const f = B.beastFaults(g), want = [/two phoenixes/, /Undying Flame fell to a rival/, /nest in no region/, /nest has no point/].filter(re => !f.some(t => re.test(t)));
  return want.length ? [F('error', 'canary', `the phoenix: the continuity check missed ${want.map(String).join(', ')}.`, AT)] : []; }
