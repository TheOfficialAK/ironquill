/* The squads' own quests (iq-m5-071, the user, 2 Nov: "they are fully autonomous and will do their own set of quests and
   all, which will not push the company's story or quest forward but at least earn respective rewards for the guild, but
   lesser"). A squad that is rested and fit reads the notice boards of the towns the guild knows and may take up work of
   its own instead of a contract:
     - bounty:  a beast troubling a town's farms and roads, hunted in the country round it;
     - escort:  a merchant's wagons from one town to another;
     - deliver: goods for a town's merchant, carried from the hall's end of the Vellmarch;
     - lair:    a town asks for a lair near it to be cleared (a squad's contract at that site, with the town's purse on top).
   Squads choose for themselves (by their own stream, sim/squads.js), never a story arc, never one of the Company's quests,
   never a quest dungeon, and nothing they do moves the quest log or the arcs. They travel the real roads there and back
   (every journey a path: hall, the town, the work, home), keep the road's hours, and are turned back like a contract when
   the hall is threatened. The pay is the town's purse, of which the guild keeps a tenth like a squad's contract, a quarter
   of the renown a like deed would bring, and a little XP for those who went; a failed hunt or a lost wagon pays nothing
   and may leave a light wound. Seeded from the hall clock: the same hours give the same quests and the same endings. */
import { says, its, mid } from './squadnames.js';
import { rng, hashSeed } from './rng.js';
import { GRADES, HOUR, numScale, xpNeed, gainXp, dayNo, pathLen, siteById, renownFor, gradeOfLevel } from './realm.js';
import { PLACES, placeById } from './world.js';
import { knownPlaces } from './services.js';
import { earn } from './ledger.js';
import { relicPower } from './relics.js';
import { injured } from './hall.js';

/* the tuning: how often a ready squad takes a quest rather than a contract, the reach of the boards (hours from the hall,
   and an escort's leg on: kept short, so a squad is never long from the hall's defence), the purses (gold at level 10,
   scaled like everything by numScale), renown as a share of a like contract's win (Grade I or II) before the squads'
   quarter, XP as a share of a level, the odds. SQQ_ODDS=0 in a tool's environment turns the quests off to compare */
export const SQQ_TUNE = {odds: globalThis.process && process.env && process.env.SQQ_ODDS != null ? +process.env.SQQ_ODDS : .3, reach: 12, leg: 8, lvCap: 22, share: .1, renownShare: .25,
  purse: {bounty: 220, escort: 260, deliver: 110, lair: 150}, renown: {bounty: 1, escort: .8, deliver: .4, lair: .6},
  xp: {bounty: .03, escort: .025, deliver: .012, lair: 0}, hunt: [4, 8], hand: 1, wound: [6, 14]};
export const SQQ_KINDS = {
  bounty: {word: 'a bounty', line: 'a beast troubling a town, hunted in the country round it'},
  escort: {word: 'an escort', line: 'a merchant\'s wagons taken safely from one town to another'},
  deliver: {word: 'a delivery', line: 'goods carried to a town\'s merchant'},
  lair: {word: 'a lair to clear', line: 'a town\'s request to clear a lair near it'}};
/* the beasts of each region the boards put a price on */
const BEASTS = {vellmarch: ['a wolf pack', 'a rogue boar', 'a hill bear', 'a pack of wild dogs'], heartland: ['a great boar', 'a wolf pack', 'a lynx that takes the lambs', 'a rogue bull'],
  gloamfen: ['a fen lurker', 'a giant pike in the channels', 'a nest of marsh adders', 'a bog hound'], cinder: ['an ash lizard', 'a cinder hound pack', 'a rock wyrmling'],
  frostspine: ['a snow bear', 'a frost wolf pack', 'a ridge cat'], meres: ['a pike that has had two dogs', 'a bear that swims out to the islands', 'a wolf pack on the ice road'], sound: ['an eel as long as the ferry', 'a pack of marsh dogs', 'a gull that takes lambs'], downs: ['a ram that has killed a dog', 'a wolf pack in the warrens', 'a badger the size of a calf']};
const GOODS = ['salt and lamp oil', 'a smith\'s iron', 'bolts of wool', 'a cask of the hall\'s ale', 'seed corn', 'medicines for the temple', 'a crate of books', 'nails and hinges'];
const placeOf = id => id === 'town' ? PLACES.find(p => p.id === 'town') : placeById(id);
const regionOf = id => (placeOf(id) || {}).region || 'vellmarch';
const nameOf = id => (placeOf(id) || {name: id}).name;

/* two planned paths one after the other, as one journey (their points, legs, hours) */
export function joinPath(a, b){
  const la = pathLen(a), lb = pathLen(b), L = (la + lb) || 1, ha = a.hours || 0, hb = b.hours || 0, H = (ha + hb) || 1;
  const legsOf = p => p.legs && p.legs.length ? p.legs : [{t0: 0, t1: 1, l0: 0, l1: 1, mode: 'foot'}];
  const out = a.map(p => p.slice()).concat(b.slice(1).map(p => p.slice()));
  out.legs = legsOf(a).map(Q => Object.assign({}, Q, {t0: Q.t0*ha/H, t1: Q.t1*ha/H, l0: Q.l0*la/L, l1: Q.l1*la/L}))
    .concat(legsOf(b).map(Q => Object.assign({}, Q, {t0: (ha + Q.t0*hb)/H, t1: (ha + Q.t1*hb)/H, l0: (la + Q.l0*lb)/L, l1: (la + Q.l1*lb)/L})));
  out.hours = ha + hb; out.fare = (a.fare || 0) + (b.fare || 0); out.cut = la/L; return out;
}
/* the share of a journey's hours (its legs, nights in them) by which a share l of its length is covered */
export function timeAtLen(legs, l){
  if (!legs || !legs.length) return l;
  for (const Q of legs) if (Q.l1 >= l - 1e-9 && Q.l1 > Q.l0){ const k = (l - Q.l0)/(Q.l1 - Q.l0); return Q.t0 + (Q.t1 - Q.t0)*Math.max(0, Math.min(1, k)); }
  return 1;
}

/* the quest a squad finds on the boards this hour, or null. lv: the squad's level; sites: the contracts it could take
   (sim/squads.js, the same rules: no Deathmark, nowhere another of the guild's parties is, no quest dungeon);
   hoursTo(a, b): the road's hours between two places */
export function findQuest(g, q, lv, sites, hoursTo, r, o){
  if (r() >= (o && o.force ? 1 : SQQ_TUNE.odds)) return null;      // (o: a squad working the roads takes such work whenever the boards have it, iq-m5-173)
  const towns = knownPlaces(g).filter(id => { const P = placeOf(id); return P && !P.late && !(P.dyn && P.until) && hoursTo('hall', id) <= SQQ_TUNE.reach; });      /* (never from a caravan or fair that will be gone before the work is done, nor the later villages: more boards near the hall would quicken the squads' pace) */
  if (!towns.length) return null;
  const A = towns[r.int(0, towns.length - 1)], kinds = (o && o.kinds) || ['bounty', 'bounty', 'escort', 'deliver', 'lair'], kind = kinds[r.int(0, kinds.length - 1)];
  const qlv = Math.min(lv, SQQ_TUNE.lvCap), purse = Math.round(SQQ_TUNE.purse[kind]*numScale(qlv)/numScale(10)*(.85 + r()*.3));
  const Q = {kind, from: A, purse, lv: qlv, id: `${q.id}-${Math.floor((g.clock || 0)/HOUR)}`};
  if (kind === 'bounty'){ const B = BEASTS[regionOf(A)] || BEASTS.vellmarch; Q.beast = B[r.int(0, B.length - 1)]; Q.dest = A; }
  else if (kind === 'deliver'){ Q.goods = GOODS[r.int(0, GOODS.length - 1)]; Q.dest = A; }
  else if (kind === 'escort'){ const to = PLACES.filter(p => !p.dyn && !p.late && p.id !== A).map(p => p.id).filter(id => { const h = hoursTo(A, id); return h >= 2 && h <= SQQ_TUNE.leg; });
    if (!to.length) return null; Q.to = to[r.int(0, to.length - 1)]; Q.dest = Q.to; Q.goods = GOODS[r.int(0, GOODS.length - 1)]; }
  else { const near = sites.map(s => [s, hoursTo(A, s.id)]).filter(([, h]) => h <= 10).sort((a, b) => a[1] - b[1]);
    if (!near.length) return null; Q.site = near[0][0].id; Q.dest = Q.site; }
  Q.title = questTitle(Q);
  return Q;
}
/* a quest in a few words: "a bounty on a wolf pack round Millbrook" */
export function questTitle(Q){
  if (Q.kind === 'bounty') return `a bounty on ${Q.beast} round ${nameOf(Q.from)}`;
  if (Q.kind === 'escort') return `an escort for a merchant's wagons from ${nameOf(Q.from)} to ${nameOf(Q.to)}`;
  if (Q.kind === 'deliver') return `${Q.goods} to deliver to ${nameOf(Q.from)}`;
  return `${nameOf(Q.from)}'s request to clear ${(siteById(Q.site) || {name: 'a lair'}).name}`;
}
/* the hours of work where the quest ends (the hunt, the handing over; a lair: its floors, as a contract) */
export const taskHours = (Q, r) => Q.kind === 'bounty' ? r.int(SQQ_TUNE.hunt[0], SQQ_TUNE.hunt[1]) : Q.kind === 'lair' ? GRADES[(siteById(Q.site) || {grade: 1}).grade].floors*.8 : SQQ_TUNE.hand;
/* the odds a squad of level lv sees it done (a lair: settled as its contract) */
const odds = (Q, lv) => Q.kind === 'deliver' ? .95 : Q.kind === 'escort' ? Math.max(.6, Math.min(.95, .82 + .02*(lv - Q.lv))) : Math.max(.35, Math.min(.92, .7 + .03*(lv - Q.lv)));
/* a quest's end, settled when its work is done: the purse, the guild's share, renown, XP, a wound; returns the outcome.
   won: for a lair, whether its contract was won (sim/squads.js settles that first by the summary model) */
export function settleQuest(g, q, T, won, poolK){
  const Q = T.sq, names = (T.party || []).filter(n => g.heroes[n]), r = rng(hashSeed('squadq-end', q.id, T.start | 0, (g.realm || {}).seed || 0));
  const lv = names.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/Math.max(1, names.length);
  const ok = Q.kind === 'lair' ? !!won : r() < odds(Q, lv);
  const R = g.realm, out = {ok, gold: 0, renown: 0, hurt: null, keep: 0}, pk = poolK == null ? 1 : poolK;
  if (ok){
    const share = Math.round(Q.purse*Math.min(1, SQQ_TUNE.share*(1 + relicPower(g, 'squad'))));
    if (share > 0){ earn(g, share, 'squads'); out.gold = share; }
    out.keep = Math.max(0, Q.purse - share);      // the rest is the squad's own purse, which pays its wages (iq-m5-173, sim/squads.js)
    const rn0 = renownFor({grade: Math.min(2, gradeOfLevel(Q.lv)), floors: 1}, {won: true}, false)*SQQ_TUNE.renown[Q.kind]*SQQ_TUNE.renownShare*pk, rn = Q.kind === 'deliver' ? Math.round(rn0) : pk < 1 ? Math.round(rn0) : Math.max(1, Math.round(rn0));      // a quarter of what a like contract's win would bring (and the renown pool's share of it, iq-m5-173)
    if (rn){ R.renown += rn; out.renown = rn; }
    const xk = SQQ_TUNE.xp[Q.kind]; if (xk) for (const n of names){ const h = g.heroes[n]; gainXp(h, n, Math.round(xpNeed(h.lv || 1)*xk), g); }
  } else if (Q.kind !== 'lair' && Q.kind !== 'deliver' && names.length){
    const n = names[r.int(0, names.length - 1)], h = g.heroes[n];
    if (r() < .5 && !injured(g, h)){ h.injuredUntil = Math.max(h.injuredUntil || 0, (g.clock || 0) + r.int(SQQ_TUNE.wound[0], SQQ_TUNE.wound[1])*HOUR); out.hurt = n; } }
  q.quests = q.quests || {done: 0, failed: 0, gold: 0, renown: 0};
  q.quests[ok ? 'done' : 'failed']++; q.quests.gold += out.gold; q.quests.renown += out.renown;
  q.lastQuest = {day: dayNo(g), kind: Q.kind, title: Q.title, ok, gold: out.gold};
  return out;
}
/* the feed's words when a squad takes a quest up, and when it ends */
export const takeLine = (q, Q) => `${says(q.name, 'takes up')} ${Q.title}: work of ${its(q.name)} own, from the notice board in ${nameOf(Q.from)}.`;
export function endLine(q, Q, o){
  const pay = o.gold ? `: ${o.gold} gold for the guild${o.renown ? ' and a little renown' : ''}` : '';
  if (Q.kind === 'bounty') return o.ok ? `${q.name} brought down ${Q.beast} round ${nameOf(Q.from)}${pay}.` : `${q.name} lost the trail of ${Q.beast} round ${nameOf(Q.from)} and came away with nothing${o.hurt ? `; ${o.hurt} was mauled and must mend` : ''}.`;
  if (Q.kind === 'escort') return o.ok ? `${q.name} saw the merchant's wagons safe from ${nameOf(Q.from)} to ${nameOf(Q.to)}${pay}.` : `Bandits cut a wagon out of the train ${mid(q.name)} guarded on the road to ${nameOf(Q.to)}; the merchant would not pay${o.hurt ? `, and ${o.hurt} took a blow` : ''}.`;
  if (Q.kind === 'deliver') return o.ok ? `${q.name} delivered ${Q.goods} to ${nameOf(Q.from)}${pay}.` : `${q.name} reached ${nameOf(Q.from)} with ${Q.goods} spoiled by the road; nothing was paid.`;
  return o.ok ? `${nameOf(Q.from)} pays ${mid(q.name)} for clearing ${(siteById(Q.site) || {name: 'the lair'}).name}${pay}.` : `${q.name} could not clear ${(siteById(Q.site) || {name: 'the lair'}).name} for ${nameOf(Q.from)}, and the town's purse stays shut.`;
}
/* where a squad on a quest is, in words, by its phase */
export function questWhere(g, T, phase){
  const Q = T.sq, t = g.clock || 0;
  if (phase === 'out'){
    if (Q.kind === 'escort') return t < (T.viaAt || 0) ? `On the road to ${nameOf(Q.from)} to meet a merchant's wagons` : `Escorting a merchant's wagons from ${nameOf(Q.from)} to ${nameOf(Q.to)}`;
    if (Q.kind === 'lair') return t < (T.viaAt || 0) ? `On the road to ${nameOf(Q.from)}, asked to clear a lair` : `On the road to ${(siteById(Q.site) || {name: 'the lair'}).name}, for ${nameOf(Q.from)}`;
    if (Q.kind === 'bounty') return `On the road to ${nameOf(Q.from)} for a bounty on ${Q.beast}`;
    return `Carrying ${Q.goods} to ${nameOf(Q.from)}`; }
  if (phase === 'delve'){
    if (Q.kind === 'bounty') return `Hunting ${Q.beast} round ${nameOf(Q.from)}`;
    if (Q.kind === 'escort') return `Handing the wagons over in ${nameOf(Q.to)}`;
    if (Q.kind === 'deliver') return `Handing over ${Q.goods} in ${nameOf(Q.from)}`;
    return `Clearing ${(siteById(Q.site) || {name: 'a lair'}).name} for ${nameOf(Q.from)}`; }
  return null;
}
/* continuity: a quest names only real places and sites, and its journey starts and ends at the hall */
export function questFaults(g){
  const out = [];
  for (const q of (g.squads && g.squads.list) || []){ const T = q.trip; if (!T || !T.sq) continue; const Q = T.sq;
    if (!placeOf(Q.from)) out.push(`${q.name}'s quest names a town that is not there (${Q.from})`);
    if (Q.kind === 'lair' && !siteById(Q.site)) out.push(`${q.name}'s lair quest names a site that is not there (${Q.site})`);
    if (Q.kind === 'escort' && !placeOf(Q.to)) out.push(`${q.name}'s escort goes to a town that is not there (${Q.to})`); }
  return out;
}
