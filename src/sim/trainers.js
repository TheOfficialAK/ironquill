/* Famous trainers (Treasury II, C3, iq-m5-046; the spec docs/m5-treasury-spec.md). From rank C the guild may send for a
   renowned teacher to stay a week at the hall: a swordmaster (knights), a master archer (rangers), an archmage (mages)
   or a field surgeon (clerics), and since iq-m5-066 a knight-commander (paladins) or a war-chief (berserkers). They come the next morning and keep the training yard for seven days. Every hero of
   their calling who spends a day or more at the hall that week (counted hour by hour) takes a lesson: one of the skills
   they carry rises a rank (+15% power, sim/skills.js rankMul), the lowest first, never past rank 5, at most two lessons
   a hero in all (h.lessons, read by sim/skills.js known). No XP and no levels: lessons stay within the level pace.
   One trainer at a time. The overlap rules: lessons and skill books are counted apart and both count; rare skills take
   no lessons; a hero's training XP in the yard is unchanged.
   State: g.realm.tre.trainer = {kind, from, until, hours: {hero: h}, taught: [hero], by, cost}; g.realm.tre.taught (the
   last few lessons, for the sheet). No dice. */
import { servedTier, byServed, servedEntries } from './served.js';      // resources first: the founders, then seats 5 and 6, then the rest (iq-m5-324b)
import { whole } from './numfmt.js';
import { HOUR, dayNo } from './realm.js';
import { SKILLS, MAX_RANK, known, loadout, fightSkills, skillOf } from './skills.js';
import { awayNames } from './company.js';
import { touchK } from './touches.js';      // the archive's finishing touches (the owner, 12 Dec)
import { trePrice, trePay, treFeed, treNote, stewardMay, stewardActed, treOpen, fixTreasury } from './treasury.js';

export const TRAINERS = {
  knight: {name: 'a swordmaster', title: 'The swordmaster', who: ['Ser Aldous Venn', 'Dame Hester Corrow', 'Ser Matthias Grail']},
  ranger: {name: 'a master archer', title: 'The master archer', who: ['Ysolde Fenwright', 'Captain Rook Dallow', 'Old Tam of the Marches']},
  mage: {name: 'an archmage', title: 'The archmage', who: ['Archmage Corvin Ashby', 'Mistress Elowen Thrale', 'Magister Pell Ardent']},
  cleric: {name: 'a field surgeon', title: 'The field surgeon', who: ['Mother Agnes of the Sallow', 'Brother Halden', 'Surgeon Wilmot Crane']},
  paladin: {name: 'a knight-commander of the Dawn', title: 'The knight-commander', who: ['Commander Aveline Strand', 'Ser Gideon Hale', 'Dame Oriel Ashford']},
  berserker: {name: 'a war-chief of the north', title: 'The war-chief', who: ['Hrolf Ironside', 'Astrid Wolfmother', 'Old Bjarki of Hrimgard']},
  rogue: {name: 'a master of the guild of shadows', title: 'The shadow-master', who: ['Mistress Vell', 'Silent Corvin', 'Nan Sixfingers']},
  warlock: {name: 'an old pact-keeper', title: 'The pact-keeper', who: ['Magister Orrin Thale', 'The Widow Ashgrave', 'Malkin of the Fen']},
  bard: {name: 'a master of the college of song', title: 'The song-master', who: ['Maestro Aldwin Lark', 'Dame Seren Goldvoice', 'Old Tobin Reedpipe']}};
export const TRAINER_TUNE = {base: 10000, days: 7, need: 24, max: 2, arrive: 12};
const nowHour = g => Math.floor((g.clock || 0) / HOUR);
const money = v => whole(v);
export const trainerCost = g => Math.round(trePrice(g, TRAINER_TUNE.base, 1, 800)*(1 - touchK(g, 'trainerCost')));      // (the archive's scholar's desk)
export const trainerNow = g => { const T = ((g.realm || {}).tre || {}).trainer; return T && nowHour(g) < T.until ? T : null; };
const lessonsOf = h => Object.values(h.lessons || {}).reduce((a, n) => a + n, 0);
/* the skill a hero would take a lesson in: of the four they carry (by level, not book-only or rare), the lowest rank under 5 */
export function lessonFor(g, h){
  if (lessonsOf(h) >= TRAINER_TUNE.max) return null; const K = known(h, g);
  const cands = fightSkills(h, g).map(s => s.id).filter(id => SKILLS[h.cls] && SKILLS[h.cls][id] && K[id] < MAX_RANK).sort((a, b) => K[a] - K[b] || (a < b ? -1 : 1));
  return cands[0] || null;
}
/* who of a calling could still learn (for the sheet and the Steward) */
export const learners = (g, cls) => Object.entries(g.heroes).filter(([, h]) => h.cls === cls && lessonFor(g, h)).map(([n]) => n);
export function whyNotTrainer(g, cls){
  if (!treOpen(g, 'trainer')) return 'Famous trainers come to guilds of rank C and up.'; if (!TRAINERS[cls]) return 'No such trainer.';
  if (trainerNow(g)) return 'A trainer is staying at the hall already.'; if (!learners(g, cls).length) return 'Nobody of that calling has a lesson left to take.';
  if ((g.gold || 0) < trainerCost(g)) return 'Not enough gold.'; return null;
}
/* send for a trainer: 'you' or 'steward'; null when done, else why not */
export function hireTrainer(g, cls, by){
  const why = whyNotTrainer(g, cls); if (why) return why; const T0 = fixTreasury(g), cost = trainerCost(g), H = nowHour(g), n = (T0.trainers || 0), who = TRAINERS[cls].who[n % 3];
  trePay(g, cost, 'trainer', `${who}, ${TRAINERS[cls].name}, for a week`);
  T0.trainers = n + 1; const from = H + TRAINER_TUNE.arrive;
  T0.trainer = {kind: cls, who, from, until: from + TRAINER_TUNE.days*24, hours: {}, taught: [], by, cost};
  treFeed(g, `${by === 'steward' ? 'The Steward sends' : 'The guild sends'} for ${who}, ${TRAINERS[cls].name}, to stay a week at the hall: ${money(cost)} gold. Every ${cls} at home for a day or more will take a lesson.`, {good: true});
  return null;
}
/* each hour: heroes of the calling at the hall count their hours; a day's study is a lesson */
export function trainersHour(g){
  const T = ((g.realm || {}).tre || {}).trainer, H = nowHour(g); if (!T || H < T.from || H >= T.until + 1) return;
  if (H >= T.until){ if (!T.done){ T.done = true; treFeed(g, `${T.who} leaves the hall${T.taught.length ? ` after a week of lessons for ${T.taught.length > 1 ? T.taught.slice(0, -1).join(', ') + ' and ' + T.taught[T.taught.length - 1] : T.taught[0]}` : ', with nobody of the calling home to teach'}.`); } return; }
  const away = new Set(awayNames(g));
  for (const [n, h] of servedEntries(g)){ if (h.cls !== T.kind || away.has(n) || T.taught.includes(n)) continue;      /* (resources first, iq-m5-324b) */
    T.hours[n] = (T.hours[n] || 0) + 1; if (T.hours[n] < Math.round(TRAINER_TUNE.need*(1 - touchK(g, 'lessonHours')))) continue;      // (the archive's reading lectern, sim/touches.js)
    const id = lessonFor(g, h); if (!id) continue; h.lessons = h.lessons || {}; h.lessons[id] = (h.lessons[id] || 0) + 1; T.taught.push(n);
    const S = skillOf(id); treFeed(g, `${n} takes ${T.who}'s lessons to heart: ${S.name} rises to rank ${known(h, g)[id]}.`, {good: true}); treNote(g, 'trainer', `${n}: a lesson in ${S.name}`); }
}
/* the Steward (Arm): the calling with the most heroes at home who can still learn, while one or more is home */
export function stewardTrainer(g){
  if (!treOpen(g, 'trainer') || trainerNow(g)) return false; const away = new Set(awayNames(g));
  const best = Object.keys(TRAINERS).map(cls => [cls, learners(g, cls).filter(n => !away.has(n)).length]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
  if (!best || best[1] < 1) return false; if (!stewardMay(g, 'trainer', trainerCost(g))) return false;
  if (hireTrainer(g, best[0], 'steward')) return false; stewardActed(g); return true;
}
export { dayNo };
