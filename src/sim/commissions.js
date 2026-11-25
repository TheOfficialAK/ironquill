/* Daily and weekly commissions (iq-m5-203; the design of 8 Nov, docs/designs/m5-designs.md section 5, signed off "all as
   recommended": 13A, 14A). Small optional tasks on the guild board, read from what the guild does anyway: three a day,
   two larger a week. A daily stays up seven days, a weekly two weeks; nothing is lost by skipping days, and nothing is
   kept past its time (the board's limits: COMM.keepD, COMM.keepW). They fill only from work the guild truly does, watched
   or settled while you are away (every hook below is a real event: a contract settled, a curio found, an evening at a
   tavern, a town's standing raised). The Steward leans towards them when it costs little and says so (commLean, read by
   sim/realm.js pickContract); you can pin one to put it first among his own picks. Never over your pick, the story, the
   hall's defence or the wounded: the lean only ever touches his own ordinary choice of contract.
   They pay in goods (14A): gold, materials, a gem, supplies, a skill book now and then; a weekly offers a choice of three
   (yours, else the Steward's by the Purse after COMM.pickDays). Never XP or renown, so the three-month road holds.
   Posted from their own random stream (by the realm's seed and the day), so nothing else in the game moves. */
import { rng, hashSeed } from './rng.js';
import { dayNo, GRADES, SITES, rankIndex } from './realm.js';
import { topGradeOf } from './ladder.js';
import { earn } from './ledger.js';
import { rollGem, addGems } from './forge.js';
import { gainBook } from './skills.js';
import { fixCare, CARE } from './care.js';
import { priceScale } from './town.js';
import { heatOpen } from './heat.js';
import { FAMILIES, bossSpec } from './monsters.js';
const FAM = new Map();
const famOf = s => { if (!FAM.has(s.id)){ const b = bossSpec(s); FAM.set(s.id, b ? b.fam : null); } return FAM.get(s.id); };      // a site's master's family (pure, kept)

export const COMM = {off: false, daily: 3, weekly: 2, keepD: 7, keepW: 14, pickDays: 2, gold: {d: 260, w: 950}, mats: {d: 1, w: 3.2}, bookW: .25, lean: {sc: 1.2, pin: 2.6}, log: 12};
/* the kinds: words for the board; need: how many; when: whether it can be offered now; lean: the Steward's lean for a site */
const TAVERN = new Set(['drink', 'carouse', 'dice', 'court']);
const famName = f => ((FAMILIES[f] || {}).name || f || 'monsters').toLowerCase();
export const KINDS = {
  rain:    {size: 'd', need: 1, words: () => 'A contract in the rain', what: 'Finish a contract the Company set out to in rain or a storm.'},
  won:     {size: 'd', need: 1, words: () => 'A dungeon cleared', what: 'Clear a dungeon: the Company or a squad.'},
  puzzle:  {size: 'd', need: 1, words: () => 'A puzzle solved', what: 'Solve a puzzle in a dungeon.'},
  elites:  {size: 'd', need: 3, words: () => 'Elites put down', what: 'Put down three elites, in one contract or over several.'},
  gem:     {size: 'd', need: 1, grade: 3, words: () => 'A gem from the dark', what: 'Bring a gem out of a dungeon (from Grade III dungeons on).'},
  curio:   {size: 'd', need: 1, words: () => 'A curio found', what: 'Find a curio in a town or on the road.'},
  tavern:  {size: 'd', need: 1, words: () => 'An evening at a tavern', what: 'A hero of the Company spends an evening at a town\'s tavern: a drink, the dice, a dance on a table.'},
  squad:   {size: 'd', need: 1, squads: true, words: () => 'A squad\'s contract', what: 'One of the guild\'s squads clears a dungeon.'},
  heat:    {size: 'd', need: 1, heat: true, words: () => 'A contract won under Heat', what: 'The Company wins a contract with the Heat dial up.'},
  master:  {size: 'w', need: 1, fam: true, words: c => `A master of ${(n => /^the /.test(n) ? n : 'the ' + n)(famName(c.fam))} slain, nobody down`, what: 'The Company slays a dungeon\'s master of this kind with nobody in the party knocked down.'},
  standing:{size: 'w', need: 1, words: () => 'A town\'s standing raised', what: 'The Company raises its standing in any town by a step.'},
  clears:  {size: 'w', need: 4, words: () => 'Four dungeons cleared', what: 'The Company clears four dungeons.'},
  top:     {size: 'w', need: 1, words: () => 'The deepest work', what: 'The Company clears a dungeon of the highest grade the guild may take.'},
  puzzles: {size: 'w', need: 5, words: () => 'Five puzzles solved', what: 'Solve five puzzles in the dungeons.'},
  squads:  {size: 'w', need: 3, squads: true, words: () => 'Three squads\' contracts', what: 'The guild\'s squads clear three dungeons between them.'}};
/* the rewards' kinds and their words */
export const REWARDS = {gold: 'Gold', mats: 'Materials', gem: 'A gem', supplies: 'Supplies', book: 'A skill book'};

export function fixComm(g){ const R = g.realm || (g.realm = {}); const C = R.comm || (R.comm = {});
  if (!Array.isArray(C.list)) C.list = []; if (!Array.isArray(C.log)) C.log = []; if (C.n == null) C.n = 1; if (C.day == null) C.day = -1; if (C.week == null) C.week = -1; if (C.pin === undefined) C.pin = null; if (C.met == null) C.met = 0; if (C.paidGold == null) C.paidGold = 0; return C; }
const top = g => topGradeOf((g.realm || {}).rank || 'F', GRADES, rankIndex);
const famsNow = g => { const t = top(g), S = (g.realm && g.realm.sites) || {}, out = new Set();
  for (const s of SITES) if (!s.dyn && s.grade <= t && S[s.id] && S[s.id].state === 'charted' && famOf(s)) out.add(famOf(s)); return [...out].sort(); };
const hasSquads = g => !!(g.squads && g.squads.list && g.squads.list.length);
function offerable(g, k){ const K = KINDS[k];
  if (K.grade && top(g) < K.grade) return false; if (K.squads && !hasSquads(g)) return false;
  if (K.heat && !(heatOpen(g) && (g.charter || {}).heat > 0)) return false; if (K.fam && !famsNow(g).length) return false; return true; }
/* a reward of a kind, sized to the guild now */
function makeReward(g, kind, size, r){
  const ps = priceScale(g), t = top(g);
  if (kind === 'gold') return {k: 'gold', gold: Math.max(10, Math.round(COMM.gold[size]*ps))};
  if (kind === 'mats'){ const m = COMM.mats[size], mats = t >= 5 ? {essence: Math.round(2*m), ember: Math.round(m)} : t >= 3 ? {dust: Math.round(4*m), essence: Math.round(m)} : {scrap: Math.round(6*m), dust: Math.round(2*m)}; return {k: 'mats', mats}; }
  if (kind === 'gem') return {k: 'gem', grade: Math.max(3, t)};
  if (kind === 'supplies') return {k: 'supplies', dress: size === 'w' ? 4 : 2, draught: size === 'w' ? 2 : 1};
  return {k: 'book'};
}
export function rewardWords(w){ if (!w) return '';
  if (w.k === 'gold') return `${w.gold} gold`;
  if (w.k === 'mats') return Object.entries(w.mats).map(([k, v]) => `${v} ${({scrap: 'iron scrap', dust: 'arcane dust', essence: 'grave essence', ember: 'ember shards'})[k]}`).join(', ');
  if (w.k === 'gem') return 'a gem for the forge';
  if (w.k === 'supplies') return `${w.dress} field dressings and ${w.draught === 1 ? 'a mending draught' : w.draught + ' mending draughts'}`;
  return 'a skill book'; }
/* the day's postings (sim/steward.js stewardDay): three dailies each day, two weeklies each seventh day; past their time
   they come down */
export function commissionsDay(g){
  if (!g.realm || COMM.off) return; const C = fixComm(g), day = dayNo(g);
  C.list = C.list.filter(c => !(c.done && c.paid) && c.until >= day);
  if (C.pin && !C.list.some(c => c.id === C.pin)) C.pin = null;
  if (C.day === day) return; C.day = day;
  const r = rng(hashSeed('commissions', (g.realm.seed >>> 0) || 0, day));
  const D = Object.keys(KINDS).filter(k => KINDS[k].size === 'd' && offerable(g, k)), dk = r.shuffle(D).slice(0, COMM.daily);
  for (const k of dk) post(g, C, k, 'd', day, r);
  const wk = Math.floor(day / 7); if (wk !== C.week){ C.week = wk;
    const W = Object.keys(KINDS).filter(k => KINDS[k].size === 'w' && offerable(g, k)); for (const k of r.shuffle(W).slice(0, COMM.weekly)) post(g, C, k, 'w', day, r); }
  // a weekly met and waiting on your choice: the Steward chooses by the Purse after a couple of days
  for (const c of C.list) if (c.done && !c.paid && c.size === 'w' && day - c.done >= COMM.pickDays) pay(g, c, stewardChoice(g, c));
}
function post(g, C, k, size, day, r){
  const c = {id: 'c' + (C.n++), kind: k, size, need: KINDS[k].need, got: 0, day, until: day + (size === 'd' ? COMM.keepD : COMM.keepW) - 1, done: null, paid: false};
  if (KINDS[k].fam){ const F = famsNow(g); c.fam = F[Math.floor(r()*F.length)]; }
  if (size === 'd'){ const w = r.weighted([['gold', 5], ['mats', 3], ['supplies', 2], ['gem', top(g) >= 3 ? 1 : 0]]); c.reward = makeReward(g, w, 'd', r); }
  else { const opts = ['gold', 'mats', r() < COMM.bookW ? 'book' : top(g) >= 3 ? 'gem' : 'supplies']; c.choices = opts.map(k2 => makeReward(g, k2, 'w', r)); }
  C.list.push(c);
}
const stewardChoice = (g, c) => { const P = (g.charter || {}).purse || 'Arm', want = P === 'Build' ? 'mats' : P === 'Save' ? 'gold' : 'gem';
  return Math.max(0, c.choices.findIndex(w => w.k === want || (want === 'gem' && w.k === 'book'))); };
/* what the guild did: kind of event and its amount (the hooks); a met daily pays at once, a met weekly waits for the choice */
function bump(g, kind, n, test){
  if (!g.realm || !n) return; const C = fixComm(g), day = dayNo(g);
  for (const c of C.list){ if (c.kind !== kind || c.done || c.until < day || (test && !test(c))) continue;
    c.got = Math.min(c.need, c.got + n); if (c.got < c.need) continue; c.done = day;
    g.realm.feed.push({day, text: `A commission is met: ${KINDS[c.kind].words(c)}.${c.size === 'd' ? ` It pays ${rewardWords(c.reward)}.` : ' Choose its reward on the board.'}`, good: true});
    if (c.size === 'd') pay(g, c, 0); }
}
function pay(g, c, i){
  if (c.paid) return; const w = c.size === 'd' ? c.reward : c.choices[i] || c.choices[0]; c.paid = true; c.took = w;
  if (w.k === 'gold') earn(g, w.gold, 'quests');
  else if (w.k === 'mats') for (const [k, v] of Object.entries(w.mats)) g.materials[k] = (g.materials[k] || 0) + v;
  else if (w.k === 'gem') addGems(g, [rollGem(rng(hashSeed('commgem', c.id, (g.realm.seed >>> 0) || 0)), w.grade)]);
  else if (w.k === 'supplies'){ const K = fixCare(g); K.dress = Math.min(CARE.carry.dress, K.dress + w.dress); K.draught = Math.min(CARE.carry.draught, K.draught + w.draught); }      // never past what the Company can carry (the rest stays in the giver's stores)
  else if (w.k === 'book') gainBook(g, rng(hashSeed('commbook', c.id, (g.realm.seed >>> 0) || 0)), 'A commission paid it');
  const C = fixComm(g); C.met++; noteMet(g, C, c, i);
  if (w.k === 'gold') C.paidGold += w.gold; C.log.push({day: dayNo(g), kind: c.kind, fam: c.fam || null, size: c.size, took: w}); if (C.log.length > COMM.log) C.log.splice(0, C.log.length - COMM.log);
  if (C.pin === c.id) C.pin = null;
  C.list = C.list.filter(q => q !== c);
}
/* the Book of Deeds' records (iq-m5-265): dailies and weeklies met, a run of days with a daily met, a weekly's reward
   chosen by your hand; kept beside the board, read by sim/deeds.js commRec (old saves read back from the log) */
function noteMet(g, C, c, i){ const day = dayNo(g);
  if (c.size === 'd'){ C.dMet = (C.dMet || 0) + 1; if (C.runDay !== day){ C.run = C.runDay === day - 1 ? (C.run || 0) + 1 : 1; C.runDay = day; C.best = Math.max(C.best || 0, C.run); } }
  else { C.wMet = (C.wMet || 0) + 1; if (i != null && C.choosing === c.id) C.yours = (C.yours || 0) + 1; } }
export function commRec(g){ const C = (g.realm && g.realm.comm) || {}, L = C.log || [];
  return {met: C.met || 0, d: Math.max(C.dMet || 0, L.filter(x => x.size === 'd').length), w: Math.max(C.wMet || 0, L.filter(x => x.size === 'w').length), best: C.best || 0, yours: C.yours || 0,
    kinds: new Set(L.map(x => x.kind)).size}; }
/* the player's choice of a met weekly's reward */
export function chooseReward(g, id, i){ const C = fixComm(g), c = C.list.find(q => q.id === id); if (!c || !c.done || c.paid || c.size !== 'w') return false; C.choosing = c.id; pay(g, c, i); C.choosing = null; return true; }
export function pinComm(g, id){ const C = fixComm(g); C.pin = C.pin === id ? null : (C.list.some(c => c.id === id && !c.done) ? id : C.pin); return C.pin; }

/* ---- the hooks (each called from where the guild's work is settled) */
/* a contract settled (sim/guild.js settle): the Company's or a squad's, watched or while away */
export function commContract(g, run){
  const R = run.result || {}; if (!g.realm || !R) return; const S = R.stats || {}, squad = !!run.squadName;
  if (R.won) bump(g, 'won', 1);
  if (squad){ if (R.won){ bump(g, 'squad', 1); bump(g, 'squads', 1); } return; }
  const T = g.realm.trip; if (T && (T.weather === 'rain' || T.weather === 'storm')) bump(g, 'rain', 1);
  if (S.solved) bump(g, 'puzzle', Math.floor(S.solved)), bump(g, 'puzzles', Math.floor(S.solved));
  if (S.elites) bump(g, 'elites', S.elites);
  if ((R.gems || []).length) bump(g, 'gem', R.gems.length);
  if (R.won){ bump(g, 'clears', 1); const o = run.ropts || {};
    if (o.heat && o.heat.n) bump(g, 'heat', 1);
    if ((o.grade || R.grade) >= top(g)) bump(g, 'top', 1);
    const fam = o.bosses && o.bosses.final && o.bosses.final.fam, clean = !(run.heroes || []).some(h => h.downed || h.dead);
    if (fam && clean && R.boss && R.boss.slain !== false) bump(g, 'master', 1, c => c.fam === fam); }
}
export const commCurio = g => bump(g, 'curio', 1);
/* an activity finished in a town (sim/life.js finish): a tavern's evening; a standing raised a step */
export function commAct(g, act, stepWas, stepNow){ if (TAVERN.has(act)) bump(g, 'tavern', 1); if (stepNow > stepWas) bump(g, 'standing', 1); }

/* the Steward's lean for a site (sim/realm.js pickContract): a little for one that would serve an open commission, more
   for the pinned one; {sc, c} */
export function commLean(g, s){
  const C = g.realm && g.realm.comm; if (!C || !C.list.length) return {sc: 0, c: null}; const t = top(g); let best = {sc: 0, c: null};
  for (const c of C.list){ if (c.done) continue; let fits = false;
    if (c.kind === 'master') fits = famOf(s) === c.fam; else if (c.kind === 'top') fits = s.grade >= t; else if (c.kind === 'gem') fits = s.grade >= 3; else continue;
    if (!fits) continue; const sc = C.pin === c.id ? COMM.lean.pin : COMM.lean.sc; if (sc > best.sc) best = {sc, c}; }
  return best;
}
export const leanWords = c => c ? `and it serves a commission on the board ("${KINDS[c.kind].words(c)}")` : '';
/* the board and the quest book read this */
export function commBoard(g){ const C = fixComm(g), day = dayNo(g);
  return C.list.filter(c => c.until >= day).map(c => ({id: c.id, size: c.size, title: KINDS[c.kind].words(c), what: KINDS[c.kind].what, need: c.need, got: c.got, left: c.until - day + 1, pinned: C.pin === c.id,
    done: !!c.done, choose: !!c.done && !c.paid && c.size === 'w', reward: c.reward ? rewardWords(c.reward) : null, choices: c.choices ? c.choices.map(rewardWords) : null}))
    .sort((a, b) => (b.choose - a.choose) || (b.pinned - a.pinned) || (a.size === b.size ? a.left - b.left : a.size === 'w' ? -1 : 1)); }
/* the books' policing (tools/police/heat199.mjs) */
export function commFaults(g){ const C = fixComm(g), day = dayNo(g), out = [];
  for (const c of C.list){ if (c.until < C.day && !c.done) out.push(`${c.id} past its time`); if (c.until - c.day + 1 > (c.size === 'd' ? COMM.keepD : COMM.keepW)) out.push(`${c.id} kept too long`); if (c.got > c.need) out.push(`${c.id} over-filled`); }
  if (C.list.filter(c => c.size === 'd').length > COMM.daily*COMM.keepD) out.push('too many dailies'); if (C.list.filter(c => c.size === 'w').length > COMM.weekly*2 + 2) out.push('too many weeklies');
  return out; }
export const COMM_TIPS = {
  commissions: {title: 'Commissions', what: 'Small tasks on the guild board, read from what the guild does anyway: three a day, two larger ones a week.', forWhat: 'Goods for the guild: gold, materials, a gem, supplies, now and then a skill book. Never XP or renown.', how: 'They fill from the guild\'s own work, watched or while you are away. A daily stays up seven days, a weekly two weeks. PIN one to have the Steward put it first; choose a met weekly\'s reward on the board.', page: 'commissions'},
  commPin: {title: 'Pinned commission', what: 'The commission the Steward puts first among his own picks of contract.', forWhat: 'To see one done sooner.', how: 'Tap PIN on a commission on the guild board. He never puts it over your own pick, the story, the hall\'s defence or the wounded.', page: 'commissions'}};
