import { whole } from './numfmt.js';
/* The Muster: squads at scale (iq-m5-173, the guild growth's G2; the user signed off the proposal on 7 Nov, "ok, all as
   proposed": C1 squads of four under captains, set going by the Steward on standing orders, one Muster board; D1 squads
   pay their own way; E1 the squads' renown in one pooled share with a ceiling).
   - Captains: a hero of level 20 or more with the knack for leading (acumen and the traits that steady others) leads a
     squad and lodges on Captains' Row once it is raised. The guild's first squads, as many as the old barracks gave
     (sim/squads.js oldCap), may form under the best hand of the squad as before; every squad past them needs a captain.
     So the number of squads follows the beds and the captains, up to SQUAD_MAX (about twenty-three at a hundred heroes).
   - Standing orders (ORDERS): set once on the Muster board, or left to the Steward, who sets them by the Charter
     (sim/squads.js stewardOrders). Each works through the systems that were there: squad contracts settled by the
     summary model, the squads' own quests from the towns' boards, the hall's defence, the training yard.
   - The renown pool (POOL): every squad's renown (its contracts, its quests, a named foe it brings down) and its kills
     towards the Bestiary go into one pooled share: with more squads earning than POOL.squads, each one's share is cut so
     that all of them together bring what POOL.squads squads do (twenty squads about what one or two did before G2), and a
     squad's chance at a book, a tome or a relic shares the same pool. The three-month road holds (the user's rule).
   - Squads pay their own way (sim/steward.js): a squad keeps its takings in its own purse (q.purse), its members' wages
     are paid from it first, and the guild keeps its tenth as before; a squad whose purse runs dry after a loss comes home
     to rest a while on half a wage (q.resting), the little it costs the guild.
   Pure: no dice and nothing but the guild read, so every module may import it (sim/hall.js reads the captains for the
   guild's level). */

/* who has the knack for leading a squad: acumen, and the traits others follow; a captain from level 20 */
export const CAPTAIN = {lv: 20, knack: .55};
const KNACK = {brave: .05, loyal: .05, vigilant: .05, cheerful: .03, pious: .02, curious: .02, strong: .02, cautious: .01, lazy: -.12, greedy: -.06, grumpy: -.05, superstitious: -.02};
export const knack = h => Math.round(((h && h.acumen) || .5) * 100 + ((h && h.traits) || []).reduce((a, t) => a + (KNACK[t] || 0)*100, 0)) / 100;
export const canCaptain = h => !!h && (h.lv || 1) >= CAPTAIN.lv && knack(h) >= CAPTAIN.knack;
/* the most squads a guild runs, whatever its beds and captains */
export const SQUAD_MAX = 23;
/* the squads' captains now: each squad led by one who has the knack (names) */
/* the captain the player chose (iq-m5-324b, the user, 21 Nov): the Steward picks a squad's captain as before, the best
   lead among those with the knack, but on the Muster board you may pick another; a chosen captain is kept, marked chosen
   by you, unless they leave the squad, are gravely wounded or join the Company (sim/squads.js form) */
export function captainWhy(g, q, name){ const h = (g.heroes || {})[name]; if (!q || !h) return 'Not in the guild.'; if (!q.members.includes(name)) return 'Not in this squad.';
  if (q.trip) return 'The squad is out: change its captain once it is home.';
  if ((h.lv || 1) < CAPTAIN.lv) return `Level ${h.lv || 1}: a captain leads from level ${CAPTAIN.lv}.`;
  if (knack(h) < CAPTAIN.knack) return 'Has not the knack for leading yet: acumen and steadying traits.'; return null; }
export function setCaptain(g, id, name){ const q = ((g.squads && g.squads.list) || []).find(z => z.id === id); if (!q) return 'No such squad.';
  if (!name){ q.capt = null; return null; } const why = captainWhy(g, q, name); if (why) return why; q.capt = name; q.leader = name; return null; }
export const captainByYou = q => !!(q && q.capt && q.capt === q.leader);
/* a chosen captain still stands: in the squad, not gravely wounded, not in the Company */
export function keepCaptain(g, q){ if (!q || !q.capt) return; const h = (g.heroes || {})[q.capt], C = ((g.company || {}).members || []);
  if (!h || !q.members.includes(q.capt) || C.includes(q.capt) || (h.graveUntil && h.graveUntil > (g.clock || 0)) || !canCaptain(h)) q.capt = null; }
/* a captained squad's small, rough edge (iq-m5-324b): the summary model's odds up a few points by the captain's knack (at
   most CAPT.odds), lighter losses when a contract goes wrong, fewer contracts picked beyond its level, spirits and stress
   settling a little faster. Never on the renown pool's ceiling */
export const CAPT = {odds: .05, per: .1, downs: 1, haul: .15, gold: .88, over: 1.5, calm: .06};
export const captainK = (g, q) => { const h = q && (g.heroes || {})[q.leader]; if (!canCaptain(h)) return 0; return Math.max(0, Math.min(CAPT.odds, .02 + (knack(h) - CAPTAIN.knack)*CAPT.per)); };
export const captainsOf = g => ((g && g.squads && g.squads.list) || []).filter(q => q.leader && canCaptain((g.heroes || {})[q.leader])).map(q => q.leader);
/* a captain's lodging: Captains' Row once it is raised, a house for each of its beds (the earliest squads first) */
export function captainLodges(g, name){ const t = ((g && g.rooms) || {}).captains || 0; if (!t) return false; const beds = [0, 4, 8, 12][Math.min(3, t)];
  const C = ((g.squads && g.squads.list) || []).filter(q => canCaptain((g.heroes || {})[q.leader])).sort((a, b) => a.id - b.id).map(q => q.leader);
  const i = C.indexOf(name); return i >= 0 && i < beds; }

/* ---------------------------------------------------------------- standing orders */
export const ORDERS = {
  contracts: {word: 'TAKE CONTRACTS', say: 'take contracts', line: 'Contracts a touch under their level, never a Deathmark, and now and then work of their own from a town\'s notice board.', earns: true, out: true},
  bestiary: {word: 'HUNT FOR THE BESTIARY', say: 'hunt for the Bestiary', line: 'Contracts where the Bestiary has most to learn: the families the guild has met least.', earns: true, out: true},
  roads: {word: 'WORK THE ROADS', say: 'work the roads', line: 'Escorts and bounties from the towns\' notice boards; a contract only when the boards have nothing.', earns: true, out: true},
  guard: {word: 'GUARD THE HALL', say: 'guard the hall', line: 'They stay at the hall and are first to its defence; a quiet watch teaches a little.', earns: false, out: false},
  train: {word: 'TRAIN', say: 'train', line: 'They stay at the hall and drill in the training yard.', earns: false, out: false},
  follow: {word: 'FOLLOW THE COMPANY', say: 'follow the Company', line: 'A day behind the Company, they take the contract nearest to where it went, close at hand if it needs carrying out.', earns: true, out: true}};
export const ORDER_KEYS = Object.keys(ORDERS);
/* a squad's order as it stands: guarding the hall while the Steward has called it home for a raid (q.raidCall, sim/
   raidcall.js, iq-m5-197), the player's when set, else the Steward's, else contracts */
export const NIGHT_AS = {deep: 'contracts', one: 'contracts', build: 'train', rest: 'train'};      /* (an order for the night, sim/nightorders.js, for the squads left to the Steward: q.night) */
export const NIGHT_HANDS = {squads: 3, most: 12, each: .15};      /* the squads that lend their hands to the building, how many hands it can use, and what each adds (hall.js buildSpeed) */
export const nightHands = (g, can) => Math.min(NIGHT_HANDS.most, ((g.squads && g.squads.list) || []).filter(q => q.night === 'build' && !q.trip && !q.raidCall && !q.order).flatMap(q => q.members).filter(n => g.heroes[n] && can(g.heroes[n])).length);
export const orderOf = q => (q && q.raidCall ? 'guard' : q && ORDERS[q.order] ? q.order : q && NIGHT_AS[q.night] ? NIGHT_AS[q.night] : q && ORDERS[q.steward] ? q.steward : 'contracts');
export const orderByYou = q => !!(q && ORDERS[q.order]);
/* the player sets an order, or leaves it to the Steward (null) */
export function setOrder(g, id, order){ const q = ((g.squads && g.squads.list) || []).find(z => z.id === id); if (!q) return false;
  q.order = order && ORDERS[order] ? order : null; return true; }

/* ---------------------------------------------------------------- the renown pool */
/* the squads' renown and Bestiary kills in one pooled share: all the squads earning together bring what `squads` squads'
   quarter shares would */
export const POOL = {squads: 1};
export const earners = g => ((g && g.squads && g.squads.list) || []).filter(q => ORDERS[orderOf(q)].earns || q.night && !q.order).length + .25*((g && g.realm && g.realm.loans) || []).filter(L => L.kind === 'finder').length;      // (a hero out on a Party Finder run earns into the pool as a quarter of a squad: iq-m5-211, E1)
export const poolK = g => Math.min(1, POOL.squads / Math.max(1, earners(g)));
/* what the pool has brought in (the Muster board): the renown of the last 28 days, by day */
export function notePool(g, renown){ const R = g && g.realm; if (!R || !renown) return; const P = R.sqPool || (R.sqPool = {days: []}), d = Math.floor((g.clock || 0) / 1800) + 1;
  const last = P.days[P.days.length - 1]; if (last && last[0] === d) last[1] += renown; else P.days.push([d, renown]);
  while (P.days.length && d - P.days[0][0] >= 28) P.days.shift(); P.all = (P.all || 0) + renown; }
export const poolSeason = g => { const P = (g && g.realm && g.realm.sqPool) || {days: []}, d = Math.floor((g.clock || 0) / 1800) + 1; return P.days.filter(([k]) => d - k < 28).reduce((a, [, v]) => a + v, 0); };
/* a squad's find (a book, a tome, a relic) shares the pool: kept when the contract's own draw falls inside the share */
export const poolKeeps = (seed, k) => k >= 1 || ((((seed >>> 0) * 2654435761) >>> 0) % 10000) / 10000 < k;

/* ---------------------------------------------------------------- the squads' purses */
/* a squad keeps up to `days` of its wages in its purse; past that it goes on its own kit and keep. A squad that comes
   home from a loss with less than `low` days of wages rests `rest` days on half a wage */
export const PURSE = {days: 28, low: 3, rest: 2};

const money = n => whole(n || 0);
const callOf = h => `${(h && h.cls) || 'hero'} ${(h && h.lv) || 1}`;

/* who leads a squad, short, under its name wherever it is shown (433) */
export const ledBy = (G, q) => `${canCaptain(G.heroes[q.leader]) ? 'Captain' : 'Led by'} ${String(q.leader || 'nobody').split(' ')[0]}`;
/* the Muster board's words (view/mustersheet.js): who leads a squad, its order and its purse */
export function leadLine(G, q){ const h = G.heroes[q.leader] || {};
  if (canCaptain(h)) return `Captain ${q.leader} (${callOf(h)}${captainByYou(q) ? ', chosen by you' : ''})${captainLodges(G, q.leader) ? ', who lodges on Captains\' Row' : ''}, with ${q.members.length - 1} more.`;
  return `Led by ${q.leader} (${callOf(h)}), with ${q.members.length - 1} more: a captain leads from level ${CAPTAIN.lv}.`; }
/* a squad's order, in words: the order and whose it is */
export const orderLine = q => q && q.raidCall ? `GUARD THE HALL: the Steward called it home for ${q.raidCall.by === 'The Ashen Cult' ? 'the Cult\'s assault' : `${q.raidCall.by}'s raid`}; back to ${ORDERS[q.order] ? 'your' : 'his'} order, ${ORDERS[ORDERS[q.order] ? q.order : ORDERS[q.steward] ? q.steward : 'contracts'].say}, once the raid and its two days of protection are past.` : `${ORDERS[orderOf(q)].word}: ${orderByYou(q) ? 'your order' : 'the Steward\'s choice'}${q.trip && !ORDERS[orderOf(q)].out ? ', once it is home' : ''}.`;
/* a squad's purse, in words */
export function purseLine(G, q){ if (q.resting && !q.trip) return `Purse ${money(q.purse)} gold. Home to rest after a loss: its heroes draw half a wage from the guild meanwhile.`;
  return `Purse ${money(q.purse)} gold: it pays its own heroes' wages first.`; }

