/* Famous trainers (Treasury II, C3, iq-m5-046; the spec docs/m5-treasury-spec.md). From rank C the guild may send for a
   renowned teacher to stay a week at the hall: a swordmaster (knights), a master archer (rangers), an archmage (mages)
   or a field surgeon (clerics), and since iq-m5-066 a knight-commander (paladins) or a war-chief (berserkers). They come the next morning and keep the training yard for seven days. Every hero of
   their calling who spends a day or more at the hall that week (counted hour by hour) takes a lesson: one of the skills
   they carry rises a rank (+15% power, sim/skills.js rankMul), the lowest first, never past rank 5, at most two lessons
   a hero in all (h.lessons, read by sim/skills.js known). No XP and no levels: lessons stay within the level pace.
   One trainer at a time. The overlap rules: lessons and skill books are counted apart and both count; rare skills take
   no lessons; a hero's training XP in the yard is unchanged.
   The forward camp (24 Dec): with the Company at a camp that has stood a month, a trainer rides out to it: at once when
   nobody of the calling is home to learn, else after the week at the hall, for the same fee. There a lesson comes with
   campNeed hours of the Company's rests at the camp (it is mostly out working), and they stay until its heroes of the
   calling have had theirs, campDays at most.
   State: g.realm.tre.trainer = {kind, from, until, hours: {hero: h}, taught: [hero], by, cost, at (the camp's id)}; g.realm.tre.taught (the
   last few lessons, for the sheet). No dice. */
import { servedTier, byServed, servedEntries } from './served.js';      // resources first: the founders, then seats 5 and 6, then the rest (iq-m5-324b)
import { whole } from './numfmt.js';
import { HOUR, dayNo } from './realm.js';
import { SKILLS, MAX_RANK, known, loadout, fightSkills, skillOf } from './skills.js';
import { awayNames, fixCompany } from './company.js';
import { theCamp } from './camps.js';
import { campLine } from './camptalk.js';
import { sendTeacher } from './couriers.js';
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
/* what they say as they teach, in the Quarter and at the forward camp (view/hallmap.js, view/campmap.js) */
export const TRAINER_SAY = {knight: ['Again. Slower.', 'Your guard drops when you breathe.', 'Footwork first, then the blade.', 'Good. Now do it tired.'],
  ranger: ['Breathe out, then loose.', 'Wind from the left. Allow for it.', 'Your anchor wanders.', 'Better. Ten more.'],
  mage: ['Shape it before you push it.', 'Less flourish, more focus.', 'The words matter less than the will.', 'Again, and mind the curtains.'],
  cleric: ['Pressure here, then bind it.', 'Clean hands, clean wound.', 'Calm voice. They listen to calm.', 'Splint it straight or it heals crooked.'],
  rogue: ['Weight on the outside of the foot.', 'I heard you. Again.', 'Hands first, eyes last.', 'Quicker. No, quieter.'],
  warlock: ['Never promise more than you mean to pay.', 'Hold it. Do not feed it.', 'Slowly. It listens.', 'Good. Now let it go.'],
  bard: ['From the belly, not the throat.', 'You rushed the third bar.', 'Sing it to the back row.', 'Again, and mean it.']};
export const TRAINER_TUNE = {base: 10000, days: 7, need: 24, max: 2, arrive: 12, camp: 28, campNeed: 8, campDays: 14};
const nowHour = g => Math.floor((g.clock || 0) / HOUR);
const money = v => whole(v);
export const trainerCost = g => Math.round(trePrice(g, TRAINER_TUNE.base, 1, 800)*(1 - touchK(g, 'trainerCost')));      // (the archive's scholar's desk)
export const trainerNow = g => { const T = ((g.realm || {}).tre || {}).trainer; return T && !T.done ? T : null; };      // (theirs till they have gone: a new one hired on the very hour would lose the ride out to the camp, 24 Dec)
const lessonsOf = h => Object.values(h.lessons || {}).reduce((a, n) => a + n, 0);
/* the skill a hero would take a lesson in: of the four they carry (by level, not book-only or rare), the lowest rank under 5 */
export function lessonFor(g, h){
  if (lessonsOf(h) >= TRAINER_TUNE.max) return null; const K = known(h, g);
  const cands = fightSkills(h, g).map(s => s.id).filter(id => SKILLS[h.cls] && SKILLS[h.cls][id] && K[id] < MAX_RANK).sort((a, b) => K[a] - K[b] || (a < b ? -1 : 1));
  return cands[0] || null;
}
/* who of a calling could still learn (for the sheet and the Steward) */
export const learners = (g, cls) => Object.entries(g.heroes).filter(([, h]) => h.cls === cls && lessonFor(g, h)).map(([n]) => n);
/* the Company's heroes of a calling who would learn at the forward camp: a camp that has stood a month, the Company out
   from the hall and one of its own with a lesson left */
export function campPupils(g, cls){ const C = theCamp(g), T = (g.realm || {}).trip; if (!C || !T || (g.clock || 0) - (C.at || 0) < TRAINER_TUNE.camp*24*HOUR || (T.phase === 'home' && (T.place || 'hall') === 'hall')) return [];
  return (T.party || []).filter(n => g.heroes[n] && g.heroes[n].cls === cls && lessonFor(g, g.heroes[n])); }
const atHome = (g, cls) => { const away = new Set(awayNames(g)); return learners(g, cls).filter(n => !away.has(n)); };
const names = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || '';
/* off to the camp by the roads (sim/couriers.js, seen on the realm map) */
function rideOut(g, T){ const C = theCamp(g), c = sendTeacher(g, C, T.who); T.at = C.id; T.from = Math.ceil(c.end/HOUR); T.until = T.from + TRAINER_TUNE.campDays*24; T.hours = {}; }
export function whyNotTrainer(g, cls){
  if (!treOpen(g, 'trainer')) return 'Famous trainers come to guilds of rank C and up.'; if (!TRAINERS[cls]) return 'No such trainer.';
  if (trainerNow(g)) return 'A trainer is teaching already.'; if (!learners(g, cls).length) return 'Nobody of that calling has a lesson left to take.';
  if ((g.gold || 0) < trainerCost(g)) return 'Not enough gold.'; return null;
}
/* send for a trainer: 'you' or 'steward'; null when done, else why not */
export function hireTrainer(g, cls, by){
  const why = whyNotTrainer(g, cls); if (why) return why; const T0 = fixTreasury(g), cost = trainerCost(g), H = nowHour(g), n = (T0.trainers || 0), who = TRAINERS[cls].who[n % 3];
  trePay(g, cost, 'trainer', `${who}, ${TRAINERS[cls].name}, for a week`);
  T0.trainers = n + 1; const from = H + TRAINER_TUNE.arrive;
  T0.trainer = {kind: cls, who, from, until: from + TRAINER_TUNE.days*24, hours: {}, taught: [], by, cost};
  { const P = campPupils(g, cls); if (P.length && !atHome(g, cls).length){ rideOut(g, T0.trainer);
    treFeed(g, `${by === 'steward' ? 'The Steward sends' : 'The guild sends'} ${who}, ${TRAINERS[cls].name}, out to the forward camp to teach ${names(P)}: ${money(cost)} gold.`, {good: true}); return null; } }
  treFeed(g, `${by === 'steward' ? 'The Steward sends' : 'The guild sends'} for ${who}, ${TRAINERS[cls].name}, to stay a week at the hall: ${money(cost)} gold. Every ${cls} at home for a day or more will take a lesson.`, {good: true});
  return null;
}
/* each hour: heroes of the calling at the hall count their hours; a day's study is a lesson */
export function trainersHour(g){
  const T = ((g.realm || {}).tre || {}).trainer, H = nowHour(g); if (!T || T.done || H < T.from) return;
  const C = T.at ? theCamp(g) : null, trip = g.realm.trip;
  if (T.at && !T.done){ const left = fixCompany(g).members.filter(n => g.heroes[n] && g.heroes[n].cls === T.kind && !T.taught.includes(n) && lessonFor(g, g.heroes[n]));
    if (!C || C.id !== T.at || !left.length) T.until = H; }      // the camp struck, or every pupil taught
  if (H >= T.until){ if (!T.done && !T.at && campPupils(g, T.kind).some(n => !T.taught.includes(n))){ rideOut(g, T); treFeed(g, `${T.who} leaves the hall and rides on to the forward camp, to teach ${names(campPupils(g, T.kind).filter(n => !T.taught.includes(n)))}.`, {good: true}); return; }
    if (!T.done){ T.done = true; treFeed(g, `${T.who} leaves the ${T.at ? 'forward camp' : 'hall'}${T.taught.length ? ` after lessons for ${T.taught.length > 1 ? T.taught.slice(0, -1).join(', ') + ' and ' + T.taught[T.taught.length - 1] : T.taught[0]}` : T.at ? ', their pupils never there long enough for a lesson' : ', with nobody of the calling home to teach'}.`); } return; }
  if (T.at && !T.told && trip && trip.phase === 'home' && trip.place === T.at){ T.told = true; const L = campLine(g, 'teacher', trip.party || []); treFeed(g, `${T.who} has reached the forward camp and starts the lessons.`, {good: true}); if (L) treFeed(g, L.text, {talk: true}); }
  const away = new Set(awayNames(g)), here = T.at && trip && trip.phase === 'home' && trip.place === T.at ? trip.party || [] : [];
  for (const [n, h] of servedEntries(g)){ if (h.cls !== T.kind || (T.at ? !here.includes(n) : away.has(n)) || T.taught.includes(n)) continue;      /* (resources first, iq-m5-324b) */
    T.hours[n] = (T.hours[n] || 0) + 1; if (T.hours[n] < Math.round((T.at ? TRAINER_TUNE.campNeed : TRAINER_TUNE.need)*(1 - touchK(g, 'lessonHours')))) continue;      // (the archive's reading lectern, sim/touches.js)
    const id = lessonFor(g, h); if (!id) continue; h.lessons = h.lessons || {}; h.lessons[id] = (h.lessons[id] || 0) + 1; T.taught.push(n);
    const S = skillOf(id); treFeed(g, `${n} takes ${T.who}'s lessons to heart: ${S.name} rises to rank ${known(h, g)[id]}.`, {good: true}); treNote(g, 'trainer', `${n}: a lesson in ${S.name}`); }
}
/* the Steward (Arm): the calling with the most heroes at home, or with the Company at a long-standing camp, who can still learn */
export function stewardTrainer(g){
  if (!treOpen(g, 'trainer') || trainerNow(g)) return false;
  const best = Object.keys(TRAINERS).map(cls => [cls, atHome(g, cls).length + campPupils(g, cls).length]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
  if (!best || best[1] < 1) return false; if (!stewardMay(g, 'trainer', trainerCost(g))) return false;
  if (hireTrainer(g, best[0], 'steward')) return false; stewardActed(g); return true;
}
export { dayNo };
