/* New wings for the Guild Quarter (Treasury II, H1, iq-m5-046; the spec docs/m5-treasury-spec.md). Five new buildings
   on ground the old estate never built on (their plots: sim/hallgrid.js WINGS; two inside the low wall, three outside
   it by the road, each two cells clear of everything), raised in scaffolding by the hall's builders over three or four
   weeks, one at a time, from rank B once the grounds are restored. Each gives a small boon for good, while it is kept:
     library      the scholars' studies (sim/scholars.js) take two thirds of the time and cost a fifth less;
     observatory  the Steward reads the weather ahead: storms no longer make ambushes likelier and weather's mishaps on
                  the road are 30% rarer (sim/events.js);
     heroes       the hall of heroes: every hero's mood rests a little higher at the hall (sim/hall.js tickHall);
     menagerie    live beasts studied up close: the Bestiary counts kills a tenth higher (sim/monsters.js);
     bathhouse    moods at the hall settle a little faster (sim/hall.js tickHall).
   (Round 6, 31 Oct: the hall of heroes' lift trimmed from .04 to .03 and the bathhouse's from a tenth to 7%, with the
   roads', to slow the Treasury II pace gain a touch.)
   Each costs a little a day to keep; unpaid for three days a wing is shut (its boon sleeps) until it is paid, never
   sold. The overlap rules: wings are not rooms (no tiers, no part of the hall's condition or of a raid's goals; the
   Steward's floor holds the next room's price, so the rooms come first); the library keeps books, the archive (a room)
   the boss lore; the bathhouse is for the hale, the infirmary's spa for the wounded; the hall of heroes is not the
   trophy hall. Nothing here gives renown or levels.
   State: g.realm.tre.wings[id] = {start, until, done, by, cost, shut, unpaid, paidDay}. No dice. */
import { whole } from './numfmt.js';
import { HOUR, dayNo } from './realm.js';
import { trePrice, trePay, treFeed, treNote, stewardMay, stewardActed, treOpen, fixTreasury, mayBack, letBe, LET_BE } from './treasury.js';
import { hallStage } from './hallgrid.js';

export const WINGS = {
  library: {name: 'The library', base: 120000, daily: 100, days: 22, gives: 'The scholars\' studies take two thirds of the time and cost a fifth less.', done: 'its shelves fill and the scholars move in'},
  observatory: {name: 'The observatory', base: 140000, daily: 120, days: 26, gives: 'The weather read ahead: storms no longer bring more ambushes, and weather\'s mishaps on the road are 30% rarer.', done: 'the great glass turns to the sky'},
  heroes: {name: 'The hall of heroes', base: 200000, daily: 160, days: 30, gives: 'A portrait or a likeness of every hero who has served: moods rest a little higher at the hall.', done: 'every hero of the guild looks down from its walls'},
  menagerie: {name: 'The menagerie', base: 160000, daily: 220, days: 24, gives: 'Live beasts studied up close: the Bestiary counts kills a tenth higher.', done: 'the first beasts pace their pens'},
  bathhouse: {name: 'The bathhouse', base: 130000, daily: 160, days: 20, gives: 'Hot water and steam for the hale: moods at the hall settle a little faster.', done: 'the furnace is lit and the pools steam'}};
export const WING_TUNE = {stage: 2, unpaid: 3, mood: .03, calm: 1.07, kills: .1, study: {days: 2/3, cost: .8}};
const nowHour = g => Math.floor((g.clock || 0) / HOUR);
const money = v => whole(v);
export const fixWings = g => { const T = fixTreasury(g); if (!T) return {}; return T.wings || (T.wings = {}); };
const recOf = (g, id) => (((g.realm || {}).tre || {}).wings || {})[id] || null;
/* a wing that stands and is kept: its boon holds */
export const wingOn = (g, id) => { const w = recOf(g, id); return !!(w && w.done != null && !w.shut); };
/* a wing's state for the hall's layout: null (open ground), 'raising' or 'built' */
export const wingState = (g, id) => { const w = recOf(g, id); return !w || w.start > nowHour(g) ? null : w.done != null ? 'built' : 'raising'; };
export const wingCost = (g, id) => trePrice(g, WINGS[id].base, 1, 5000);
export const wingDaily = (g, id) => trePrice(g, WINGS[id].daily, 1, 5);
export const wingBusy = g => Object.values(fixWings(g)).some(w => w.done == null);
export function whyNotWing(g, id){
  if (!WINGS[id]) return 'No such wing.'; if (!treOpen(g, 'wings')) return 'New wings wait for rank B.';
  if (hallStage(g) < WING_TUNE.stage) return 'The grounds must be restored first.';
  if (recOf(g, id)) return 'It is the guild\'s already.'; if (wingBusy(g)) return 'One wing at a time: the builders are busy.';
  if ((g.gold || 0) < wingCost(g, id)) return 'Not enough gold.'; return null;
}
/* raise a wing: 'you' or 'steward'; null when begun, else why not */
export function buildWing(g, id, by){
  const why = by === 'steward' && letBe(g, 'wing:' + id) ? LET_BE : whyNotWing(g, id); if (why) return why; const W = WINGS[id], cost = wingCost(g, id), H = nowHour(g);
  trePay(g, cost, 'wings', `${W.name} for the Guild Quarter`);
  fixWings(g)[id] = {start: H, until: H + W.days*24, done: null, by, cost, back: mayBack(g), shut: false, unpaid: 0, paidDay: dayNo(g)};
  treFeed(g, `${by === 'steward' ? 'The Steward pays for' : 'The guild pays for'} ${W.name.replace(/^The /, 'a new ')} in the Guild Quarter: ${money(cost)} gold, then ${money(wingDaily(g, id))} a day to keep. The builders mark out the plot and raise the scaffolding; about ${W.days} days of work.`, {good: true});
  return null;
}
/* each day: a wing finished; each wing's keep paid, or shut until it can be */
export function wingsDay(g){
  const H = nowHour(g), day = dayNo(g);
  for (const [id, w] of Object.entries(fixWings(g))){ const W = WINGS[id]; if (!W) continue;
    if (w.done == null && H >= w.until){ w.done = H; treFeed(g, `${W.name} is finished in the Guild Quarter: ${W.done}. ${W.gives}`, {good: true}); treNote(g, 'wings', `${W.name} finished`); }
    if (w.done == null || w.paidDay === day) continue; w.paidDay = day; const d = wingDaily(g, id);
    if ((g.gold || 0) >= d){ trePay(g, d, 'wings', null); if (w.shut){ w.shut = false; treFeed(g, `${W.name} opens again now its keep is paid.`); } w.unpaid = 0; }
    else if (!w.shut && ++w.unpaid >= WING_TUNE.unpaid){ w.shut = true; treFeed(g, `The coffers cannot keep ${W.name.replace(/^The /, 'the ')}: it is shut up until they can. Nothing is lost.`, {bad: true}); } }
}
/* the Steward (Build): the next wing in order, with its first month's keep in hand too */
export const WING_ORDER = ['library', 'bathhouse', 'observatory', 'menagerie', 'heroes'];
export function stewardWings(g){
  if (!treOpen(g, 'wings') || wingBusy(g) || hallStage(g) < WING_TUNE.stage) return false;
  const id = WING_ORDER.find(k => !recOf(g, k)); if (!id) return false;
  if (!stewardMay(g, 'wings', wingCost(g, id) + 30*wingDaily(g, id))) return false;
  if (buildWing(g, id, 'steward')) return false; stewardActed(g); return true;
}
/* the wings' state for the hall view's cache */
export const wingsKey = g => WING_ORDER.map(id => wingState(g, id) || '-').join('') + (Object.values(fixWings(g)).some(w => w.shut) ? 's' : '');
