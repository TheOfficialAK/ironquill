/* Greywater, the town by the hall: the guild board (the Steward's next pick, rumours, urgent contracts), the Drowned
   Lantern (recruits), the merchant (draughts and gear at fixed prices), the temple (mends wounds for gold) and the stables
   (faster travel). Prices follow the guild's level the way loot does. The town's standing with the guild grows with
   renown and sets how good the merchant's stock is. Everything is seeded from the hall clock, so it replays exactly. */
import { servedTier, byServed, servedEntries } from './served.js';      // resources first: the founders, then seats 5 and 6, then the rest (iq-m5-324b)
import { whole } from './numfmt.js';
import { anyCls } from './classes.js';
import { gainBook } from './skills.js';
import { rng, hashSeed } from './rng.js';
import { makeItem, sellPrice, canUse, score, slotFor, SLOTS, KIT } from './items.js';
import { powerAt, SITES, siteById, blocked, dayNo, DAY, HOUR, siteLevel } from './realm.js';
import { injured, guildLevel } from './hall.js';
import { priceMult, shiftThreat, squadBlow } from './cult.js';
import { the, The } from './words.js';
import { spend } from './ledger.js';
import { hhFx } from './household.js';
import { trePay, treNote } from './treasury.js';
import { hasTemple } from './works.js';
import { awayNames } from './company.js';
import { SCARS } from './people.js';
import { placeById } from './world.js';

/* the town's standing with the guild: 1 to 6, from renown */
export const STANDING = [0, 300, 3000, 20000, 100000, 400000];
export const STANDING_NAME = ['', 'Strangers', 'Known', 'Trusted', 'Honoured', 'Revered', 'Legendary'];
export function standing(g){ const r = (g.realm && g.realm.renown) || 0; let s = 1; for (let i = 1; i < STANDING.length; i++) if (r >= STANDING[i]) s = i + 1; return s; }
export const nextStanding = g => STANDING[standing(g)] ?? null;
/* prices grow with the guild's level, as gold found does */
export const priceScale = g => powerAt(guildLevel(g)) / 720 * priceMult(g);       // the Cult's fear raises prices from 70
export const draughtPrice = g => Math.max(4, Math.round(30 * priceScale(g) * hhFx(g).draught));      // the household's gardeners grow the herbs (sim/household.js)
export const STABLE = [{name: 'On foot', cost: 0, speed: 1}, {name: 'A pack mule', cost: 800, speed: .85}, {name: 'A covered wagon', cost: 6000, speed: .72}, {name: 'A guild coach', cost: 40000, speed: .6}];
export const mendCost = (g, h) => Math.max(5, Math.round(60 * priceScale(g) * Math.max(.2, ((h.injuredUntil || 0) - (g.clock || 0)) / DAY)));

export function freshTown(){ return {v: 1, stock: [], stockAt: -1, draughts: 0, urgent: null, log: []}; }
export function fixTown(g){ const T = g.town || (g.town = {}), D = freshTown(); for (const k in D) if (T[k] === undefined) T[k] = D[k]; return T; }     // in place

/* the merchant's shelf: six pieces at the guild's level, better with standing; restocked every two days */
const RARS = [null, [['com', 6], ['unc', 4]], [['com', 4], ['unc', 5], ['rar', 2]], [['unc', 5], ['rar', 4], ['epi', .6]], [['unc', 3], ['rar', 5], ['epi', 1.2], ['exa', .3]], [['rar', 5], ['epi', 1.8], ['exa', .7], ['leg', .4]], [['rar', 4], ['epi', 2], ['exa', 1], ['leg', .8]]];
export function restock(g){
  const T = fixTown(g), day = Math.floor((g.clock || 0) / (2*DAY)); if (T.stockAt === day && T.stock.length) return;
  T.stockAt = day; const r = rng(hashSeed('merchant', day, g.realm.seed)), lv = guildLevel(g), st = standing(g);
  const heroes = Object.values(g.heroes); T.stock = [];
  for (let i = 0; i < 6; i++){
    const h = heroes.length ? r.pick(heroes) : null, slot = r.pick(SLOTS.filter(s => s !== 'ring2'));
    const it = makeItem(r, Math.max(1, lv + r.int(-1, 1)), 0, r.weighted(RARS[st]), h ? wantFor(h.cls, slot, r) : null);
    it.uid = 'm' + day + '_' + i; it.price = Math.round(sellPrice(it) * 4 * priceMult(g)); T.stock.push(it);
  }
}
/* what each calling wears (sim/items.js KIT), read when used: the import is a cycle, so never copied at load (iq-m5-313) */
function wantFor(cls, slot, r){ const k = KIT[cls]; return {slot, kind: slot === 'weapon' ? r.pick(k.weapon) : slot === 'offhand' ? r.pick(k.offhand) : ['helm', 'chest', 'gloves', 'boots'].includes(slot) ? k.armour : slot}; }

/* buying from the shelf puts the piece in the stash */
export function buyItem(g, uid, intoStash){
  const T = fixTown(g), i = T.stock.findIndex(it => it.uid === uid); if (i < 0) return 'gone';
  const it = T.stock[i]; if (g.gold < it.price) return 'cost';
  spend(g, it.price, 'purchases'); T.stock.splice(i, 1); const c = Object.assign({}, it); delete c.price; intoStash(c);
  note(g, `Bought ${the(it.name)} at the merchant for ${it.price} gold.`); return 'ok';
}
export function buyDraughts(g, n){ const T = fixTown(g), cost = draughtPrice(g) * n; if (g.gold < cost) return 'cost'; spend(g, cost, 'purchases'); T.draughts += n; return 'ok'; }
export function buyStable(g, tier){ const R = g.realm, t = tier || (R.stable || 0) + 1, S = STABLE[t]; if (!S) return 'max'; if (t <= (R.stable || 0)) return 'have';      /* (the tier the player chose: never the next one by a second tap, never one the guild has, iq-m5-324) */ if (g.gold < S.cost) return 'cost'; spend(g, S.cost, 'purchases'); R.stable = t; note(g, `The guild buys ${S.name.toLowerCase()}: travel is ${Math.round((1 - S.speed)*100)}% faster.`); return 'ok'; }
export function mend(g, name){ const h = g.heroes[name]; if (!h || !injured(g, h)) return 'fine'; const c = mendCost(g, h); if (g.gold < c) return 'cost'; spend(g, c, 'purchases'); h.injuredUntil = g.clock; note(g, `The temple mends ${name} for ${c} gold.`); return 'ok'; }

/* before a contract the Steward shops by the Charter's Purse: draughts for the road, and a clear upgrade off the shelf */
export function stewardShop(g, intoStash){
  const T = fixTown(g), purse = (g.charter || {}).purse || 'Arm', p = draughtPrice(g);
  const want = {Arm: 4, Build: 2, Save: 0}[purse];
  if (T.draughts < want && g.gold > p * 12) buyDraughts(g, want - T.draughts);
  if (purse === 'Arm'){ restock(g);
    for (const it of T.stock.slice()){ if (g.gold < it.price * 3) continue;
      for (const [, h] of servedEntries(g)){ if (!canUse(h.cls, it, h.lv)) continue; const cur = h.gear[slotFor({cls: h.cls, gear: h.gear}, it)];
        if (score(it, h.cls) > score(cur, h.cls) * 1.15){ buyItem(g, it.uid, intoStash); break; } } } }
  // the Protect dial pays the temple to get the wounded back on their feet
  if ((g.charter || {}).care === 'Protect') for (const [n, h] of servedEntries(g)) if (injured(g, h) && g.gold > mendCost(g, h) * 4) mend(g, n);      /* (the founders first, iq-m5-324b) */
}
/* the draughts the guild has bought go with the next party */
export function takeDraughts(g){ const T = fixTown(g), n = T.draughts; T.draughts = 0; return n; }

/* urgent contracts: now and then a charted site is posted with a red ribbon, for half again the gold and renown if cleared
   within two days. Called once per in-game day. */
export function townDay(g){
  const T = fixTown(g), day = dayNo(g), r = rng(hashSeed('urgent', day, g.realm.seed));
  if (T.urgent && T.urgent.until < g.clock){ g.realm.feed.push({day, text: `The urgent notice for ${siteById(T.urgent.site).name} came down unanswered.`}); T.urgent = null; }
  if (!T.urgent && r() < .3 && !(T.urgentNext > g.clock)){ const cands = SITES.filter(s => !blocked(g, s) && (!g.realm.trip || g.realm.trip.site !== s.id));
    if (cands.length){ const s = r.pick(cands); T.urgent = {site: s.id, until: g.clock + 2*DAY, why: r.pick(URGENT)}; g.realm.feed.push({day, text: `Urgent on the notice board: ${s.name}. ${T.urgent.why}`}); } }
  // now and then a trainer passes through with a skill book to sell; the Steward buys it when the coffers allow
  const tr = rng(hashSeed('trainer', day, g.realm.seed)), lv = Math.max(1, ...Object.values(g.heroes).map(h => h.lv || 1)), price = Math.round(200 * (1 + lv/6));
  if (tr() < .08){ const cls = anyCls(tr);
    if ((g.charter || {}).purse !== 'Save' && g.gold >= price*4){ spend(g, price, 'purchases'); gainBook(g, tr, `Bought for ${price} gold from a ${cls}s' trainer passing through Greywater`, cls); }
    else g.realm.feed.push({day, text: `A trainer passed through Greywater with a ${cls}'s skill book for ${price} gold. ${(g.charter || {}).purse === 'Save' ? 'The Purse is set to Save, so the Steward let it go.' : 'The coffers could not spare it.'}`}); }
  restock(g);
}
const URGENT = ['A farmer\'s boy went in after a dare.', 'Lights were seen moving at night.', 'A merchant\'s cart vanished on the road past it.', 'The dead were heard singing.', 'A priest asks for it to be cleansed before the feast day.', 'Two hunters never came back.'];
/* a cleared urgent contract pays its bonus */
export function urgentBonus(g, siteId, won, bySquad){
  const T = fixTown(g); if (!won || !T.urgent || T.urgent.site !== siteId || T.urgent.until < g.clock) return 1;
  if (bySquad) T.urgentNext = T.urgent.until;      // (a squad's answer frees the board no sooner than the notice would have come down: the next is posted as often as before, iq-m5-327)
  T.urgent = null; if (bySquad) squadBlow(g, -6, ((siteById(siteId) || {}).grade || 2)/3, 'urgent'); else shiftThreat(g, -6, 'urgent'); return 1.5;      // (the Company's the full six: iq-m5-327; a squad's a tenth of it, weighed by the site's grade against a Grade III, under the squads' daily cap: 412, the user 19 Dec, until then two)
}
function note(g, text){ g.notes = g.notes || []; g.notes.push({t: Date.now(), text}); if (g.notes.length > 20) g.notes.shift(); }
export { siteLevel, HOUR };

/* ---------------------------------------------------------------- scar care (Treasury C2, iq-m5-045) */
/* A hero scarred in a Deathmark fall (round 3: a scar with an upside and a downside) can be tended over days at a
   temple (any place with one, or the chapel the guild built in a village) or in the hall's own chapel: the downside
   fades for good, the upside stays (h.scarCare[scar] = 'done'; sim/run.js leaves out the scar's harm). The tending goes
   on only while the hero is there: at the hall while they are home, at a temple while the Company rests in that town
   (or while they mend there on their own, sim/rejoin.js); it waits while they are away, and picks up when they are back.
   Paid once from the Treasury (Arm), by the guild's price scale. State: g.realm.scarCare = [{hero, sc, place, need, got}]. */
export const SCAR_TUNE = {base: 4000, hours: 36, hallHours: 48};
export const scarCareCost = g => Math.max(60, Math.round(SCAR_TUNE.base * priceScale(g)));
export const fixScarCare = g => { const R = g.realm; if (!R) return []; if (!Array.isArray(R.scarCare)) R.scarCare = []; return R.scarCare; };
/* a hero's scars not yet tended, and not being tended now */
export const untended = (g, name) => { const h = g.heroes[name]; if (!h) return []; return (h.scars || []).filter(sc => !(h.scarCare || {})[sc] && !fixScarCare(g).some(q => q.hero === name && q.sc === sc)); };
/* where scar care is given: the hall once its chapel stands, and every place with healers */
export const careHere = (g, place) => place === 'hall' ? ((g.rooms || {}).chapel || 0) > 0 : hasTemple(g, place);
/* is a hero at a place now (at the hall: home; elsewhere: resting there with the Company, or mending there alone) */
export function heroAt(g, name, place){
  const T = g.realm.trip, R = g.realm;
  if (place === 'hall') return !awayNames(g).includes(name);
  if (T && T.phase === 'home' && T.place === place && ((T.party || []).includes(name) || (T.carry || []).includes(name))) return true;
  return ((R.rejoin) || []).some(q => q.name === name && q.to === place && q.phase === 'mend');
}
/* begin tending a hero's scar at a place: 'you' or 'steward'; returns null when begun, else why not */
export function beginScarCare(g, name, sc, place, by){
  const h = g.heroes[name]; if (!h || !(h.scars || []).includes(sc)) return 'No such scar.';
  if (!untended(g, name).includes(sc)) return 'That scar is tended already, or being tended.';
  if (!careHere(g, place)) return place === 'hall' ? 'The hall needs its chapel for that.' : 'There are no healers here.';
  if (!heroAt(g, name, place)) return `${name} must be there to be tended.`;
  const cost = scarCareCost(g); if (g.gold < cost) return 'Not enough gold.';
  trePay(g, cost, 'scar', `Scar care for ${name}`);
  const need = place === 'hall' ? SCAR_TUNE.hallHours : SCAR_TUNE.hours;
  fixScarCare(g).push({hero: name, sc, place, need, got: 0, start: g.clock || 0, by});
  const S = SCARS[sc] || ['a scar'], where = place === 'hall' ? 'the hall\'s chapel' : `the temple in ${placeById(place) ? placeById(place).name : 'town'}`;
  tFeed(g, `${by === 'steward' ? 'The Steward pays' : 'The guild pays'} ${money(cost)} gold for ${name}'s scar (${S[0]}) to be tended at ${where}: about ${Math.round(need/24*10)/10} days while ${name} stays there.`);
  return null;
}
const money = n => whole(n);
const tFeed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
/* each hour: those being tended who are there get an hour's care; a scar fully tended loses its harm */
export function scarHour(g){
  const L = fixScarCare(g);
  for (const q of L.slice()){ const h = g.heroes[q.hero]; if (!h || !(h.scars || []).includes(q.sc)){ L.splice(L.indexOf(q), 1); continue; }
    if (!heroAt(g, q.hero, q.place)) continue; q.got++;
    if (q.got >= q.need){ L.splice(L.indexOf(q), 1); h.scarCare = Object.assign({}, h.scarCare || {}, {[q.sc]: 'done'}); const S = SCARS[q.sc] || ['The scar', ''];
      tFeed(g, `${q.hero}'s scar is tended: ${S[0]} keeps its upside, and the old harm is gone.`, {good: true}); treNote(g, 'scar', `${q.hero}'s scar tended`); } }
}
/* the Steward (Arm): a scarred hero at a place that can tend them, out of what is left over */
export function stewardScar(g, may, acted){
  const cost = scarCareCost(g);
  for (const name of byServed(g, Object.keys(g.heroes))){ const L = untended(g, name); if (!L.length) continue;      /* (resources first, iq-m5-324b) */
    const T = g.realm.trip, places = ['hall'].concat(T && T.phase === 'home' && T.place && T.place !== 'hall' ? [T.place] : []);
    for (const p of places){ if (!careHere(g, p) || !heroAt(g, name, p)) continue; if (!may(g, 'scar', cost)) return false;
      if (!beginScarCare(g, name, L[0], p, 'steward')){ acted(g); return true; } } }
  return false;
}
