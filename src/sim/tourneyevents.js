/* The Guild Tourney's archery and melee (the menu merges, 15 Dec; the owner said yes: "the Games merge into the Tourney,
   and the dice go: every outcome decided by gear, skills and levels ... it's not about odds, it's about equipment and
   skills; same rules both sides"). The guild's own «G» Games (sim/games.js, now retired) had a tourney, archery at the
   butts and a melee, each settled with a roll of the dice. The tourney part was already the Guild Tourney's bracket; the
   archery and the melee are now two events of the Guild Tourney itself, shot and fought after the joust:
   - Each guild in the field sends its best for each event from the four it brought (the «G» from the four who rode):
     to the archery a hero of a calling that shoots or casts (ranger, mage, rogue, warlock, bard), to the melee anyone.
   - The best of the field wins, by the fighting numbers the bracket itself reads (sim/run.js heroFight: what their gear,
     path, skills and level deal and take): the archery by the damage they loose a second, the melee by their whole worth
     in a fight (sim/tourney.js riderRating). The same reckoning for every guild; a tie goes to the higher level, then the
     name. No dice and no flat bonus; titles are never worn here (sim/fametitles.js).
   - A hero of the guild who wins: a bout's purse from the King (ledger 'tourney'), the event's laurel for the trophy hall
     (site 'games:...', as the old Games' laurels, so the trophy hall, the Annals and the Book of Deeds read them alike),
     the renowned laurel piece the first time (sim/renownplay.js awardNamed), a little mood and Highmoor's regard. The
     champions' cup brings the laurel blade; the cup, the archery and the melee at one tourney the laurel buckler.
   Never renown, never XP (the Tourney's caps). Deterministic: everything from the save. */
import { heroFight } from './run.js';
import { earn } from './ledger.js';
import { whole } from './numfmt.js';
import { dayNo, gradeOfLevel } from './realm.js';
import { addRegard } from './places.js';
import { fixVault } from './vault.js';
import { awardNamed } from './renownplay.js';
import { TOURNEY, boutHeroes, purseOf, riderRating, tourneyName } from './tourney.js';

export const TOURNEY_EVENTS = [
  {k: 'archery', name: 'the archery', laurel: 'Archery', cls: ['ranger', 'mage', 'rogue', 'warlock', 'bard'], score: h => heroFight(h).dps, by: 'the damage they loose a second'},
  {k: 'melee', name: 'the melee', laurel: 'Melee', cls: null, score: h => riderRating(h), by: 'their whole worth in a fight'}];
export const EVENT_TUNE = {purse: 1, mood: .05};      // a winner's purse in bouts' worth; their lift in mood

/* each guild's best for an event: [{name, guild, us, lv, cls, sc}] best first */
export function eventField(g, C, here, ev){ const out = [];
  const pick = (H, guild, us, id) => { const L = H.filter(h => h && (!ev.cls || ev.cls.includes(h.cls))).map(h => ({name: h.name, guild, us, id, lv: h.lv || 1, cls: h.cls, sc: Math.round(ev.score(h)*100)/100}))
    .sort((a, b) => b.sc - a.sc || b.lv - a.lv || a.name.localeCompare(b.name)); if (L[0]) out.push(L[0]); };
  if (here && here.length) pick(here.filter(n => g.heroes[n]).map(n => Object.assign({}, g.heroes[n], {name: n})), 'the «G»', true, 'us');
  for (const e of C.field || []) pick(boutHeroes(g, C, e), e.name, false, e.id);
  return out.sort((a, b) => b.sc - a.sc || b.lv - a.lv || a.name.localeCompare(b.name)); }

/* after the joust (sim/tourney.js bracket): the archery and the melee, told through the bracket's own crier */
export function tourneyEvents(g, T, C, here, cry){ if (!C || !here || !here.length) return; const D = dayNo(g), nm = tourneyName(C.day), won = [];
  C.events = [];
  for (const ev of TOURNEY_EVENTS){ const F = eventField(g, C, here, ev); if (F.length < 2){ C.events.push({k: ev.k, winner: null}); continue; }
    const w = F[0], second = F[1]; C.events.push({k: ev.k, winner: w.name, guild: w.guild, us: w.us, second: second.name, secondGuild: second.guild});
    if (w.us){ const h = g.heroes[w.name]; won.push(ev.k);
      const gold = Math.round(purseOf(w.lv)*EVENT_TUNE.purse); earn(g, gold, 'tourney'); C.purse = (C.purse || 0) + gold;
      fixVault(g); g.trophies.push({site: `games:t${C.season}:${ev.k}`, name: `The ${ev.laurel} Laurel of ${nm}, won by ${w.name} in Highmoor`, grade: Math.max(1, Math.min(8, gradeOfLevel(w.lv))), day: D, look: 'laurel'});
      T.laurels = (T.laurels || 0) + 1; const R = h.tourney || (h.tourney = {bouts: 0, won: 0, cups: 0}); R.laurels = (R.laurels || 0) + 1;
      h.mood = Math.min(1, (h.mood || 0) + EVENT_TUNE.mood); addRegard(((g.life || {}).places || {})[TOURNEY.place], TOURNEY.regard.win);
      cry(`${nm}, ${ev.name}: ${w.name} wins it for the «G», ahead of ${second.name} of ${second.guild}, by ${ev.by}. The King's purse pays ${whole(gold)} gold, and the ${ev.laurel} Laurel goes to the trophy hall.`, {tourney: true, good: true});
      awardNamed(g, 'games:' + ev.k, w.name, s => cry(s, {tourney: true, good: true})); }
    else cry(`${nm}, ${ev.name}: ${w.name} of ${w.guild} wins it, by ${ev.by}${F.some(e => e.us) ? `; the «G»'s ${F.find(e => e.us).name} comes ${placeWord(F.findIndex(e => e.us))}` : ''}.`, {tourney: true}); }
  if (C.champ === 'us'){ const best = here.filter(n => g.heroes[n]).map(n => ({n, r: riderRating(Object.assign({}, g.heroes[n], {name: n}))})).sort((a, b) => b.r - a.r || a.n.localeCompare(b.n))[0];
    if (best) awardNamed(g, 'games:tourney', best.n, s => cry(s, {tourney: true, good: true}));
    if (won.length === TOURNEY_EVENTS.length) awardNamed(g, 'games:all', best ? best.n : null, s => cry(s, {tourney: true, good: true})); } }
const placeWord = i => ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'][i] || 'in the field';

export const EVENT_TIPS = {
  tourneyEvents: {title: 'The archery and the melee', what: 'Two events of the Guild Tourney after the joust: each guild\'s best shot or caster at the butts, and each guild\'s best in the melee, from the four it brought. Once they were the guild\'s own Games.',
    forWhat: 'The best of the field wins by gear, skills and level, the same for every guild, no dice: a bout\'s purse, the event\'s laurel for the trophy hall and, the first time, a renowned laurel piece.', how: 'Send four to the Guild Tourney (TOURNEY under ALLIES, RIVALS AND CALLS on the Guild screen); a ranger, mage, rogue, warlock or bard among them shoots at the butts.'}};
/* the line on THE GUILD TOURNEY's sheet */
export const EVENTS_LINE = 'After the joust, the archery and the melee: each guild\'s best shot and best fighter of its four, decided by gear, skills and level, the same for every guild. Each pays a bout\'s purse and a laurel for the trophy hall.';
