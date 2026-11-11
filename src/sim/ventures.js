/* Trade ventures (Treasury II, K4, iq-m5-046; the spec docs/m5-treasury-spec.md). From rank C the guild may back a
   caravan between two towns the Company knows, or a ship's cargo between two ports: three routes are offered each week
   (by the realm's seed), with a small or a large share. The goods travel the real roads, rivers and sea lanes (sim/
   travel.js; laden carts go slower), are traded for two days at the far end, and the proceeds come home by the guild's
   letter. Its fortune is drawn from its own seeded stream when it sets out and told when it happens on the way:
     fair      65%  a modest return, 5 to 12% on the share;
     poor      20%  a poor market or a toll too many: 10 to 35% lost;
     lost       8%  bandits, a wreck, a fire in the warehouse: 60 to 100% lost;
     windfall   7%  a scarcity at the far end: 30 to 70% on the share.
   With the broker's 4% that is a little under what was put in, on average: never a money engine (the policing checks
   it), but usually a modest gain and a story either way. At most two under way. Returns go in the ledger as Estates
   and ventures (sim/ledger.js IN_KINDS.holdings). The overlap rules: ventures carry goods, never items (the trading
   post sells adventurers' finds, the auction its lots); the changing world's caravans are their own.
   State: g.realm.tre.ventures = [{id, from, to, mode, goods, stake, fee, start, end, back, at, fate, k, told, state}]. */
import { whole } from './numfmt.js';
import { rng, hashSeed } from './rng.js';
import { HOUR, dayNo } from './realm.js';
import { PLACES, placeById } from './world.js';
import { pathBetween, legHours } from './company.js';
import { legAt } from './travel.js';
import { earn } from './ledger.js';
import { trePrice, trePay, treFeed, treNote, stewardMay, stewardActed, treOpen, fixTreasury } from './treasury.js';

export const VENTURE_TUNE = {small: 15000, large: 45000, fee: .04, open: 2, slow: 1.4, trade: 48, window: 7, rest: 14,
  fates: [['fair', 65, .05, .12], ['poor', 20, -.35, -.1], ['lost', 8, -1, -.6], ['windfall', 7, .3, .7]]};
const GOODS = {town: 'wool and cheese', highmoor: 'cloth and glassware', saltmere: 'salt fish and rope', cinderhold: 'iron and coal', hrimgard: 'furs and amber', reedmarsh: 'eels and reed mats',
  millbrook: 'flour', thornby: 'apples and cider', fenwick: 'peat', ashby: 'charcoal', coldwater: 'hides', gullhaven: 'oysters and salt',
  varrowmill: 'flour', ashcombe: 'horses', morrandt: 'pelts'};
const LINES = {fair: ['The {goods} sold well enough in {to}', 'A steady market in {to} for the {goods}'], poor: ['The {goods} met a glut in {to} and a toll too many on the way', 'Rain spoiled part of the {goods} before {to}'],
  lost: ['Bandits took the {goods} on the road to {to}', 'A fire in a {to} warehouse took the {goods}'], windfall: ['{to} was short of {goods}, and paid what was asked', 'The {goods} reached {to} the week the price doubled']};
const SHIP_LOST = ['A storm off the coast sent the cargo of {goods} to the bottom', 'Pirates took the ship and the {goods} with it'];
const nowHour = g => Math.floor((g.clock || 0) / HOUR);
const money = v => whole(v);
export const fixVentures = g => { const T = fixTreasury(g); if (!T) return []; return T.ventures || (T.ventures = []); };
export const venturesOut = g => fixVentures(g).filter(v => v.state === 'out');
export const shareOf = (g, size) => trePrice(g, VENTURE_TUNE[size], 1, 1000);
const known = g => PLACES.filter(P => !P.dyn && (P.id === 'town' || ((((g.life || {}).places || {})[P.id]) || {}).visits > 0)).map(P => P.id).sort();
/* the week's three routes among the towns the Company knows: [{from, to, mode, goods}] */
export function ventureRoutes(g){
  if (!treOpen(g, 'ventures')) return []; const K = known(g); if (K.length < 2) return [];
  const pairs = []; for (let i = 0; i < K.length; i++) for (let j = 0; j < K.length; j++) if (i !== j) pairs.push([K[i], K[j]]);
  const r = rng(hashSeed('ventures', g.realm.seed, Math.floor(dayNo(g)/VENTURE_TUNE.window))); r.shuffle(pairs);
  return pairs.slice(0, 3).map(([from, to]) => { const P = pathBetween(from, to, g), ship = (P.legs || []).some(L => L.mode === 'ship' && L.t1 - L.t0 > .4);
    return {from, to, mode: ship ? 'ship' : 'caravan', goods: GOODS[from] || 'grain', hours: Math.round(legHours(g, P)*VENTURE_TUNE.slow)}; });
}
const name = id => id === 'town' ? 'Greywater' : (placeById(id) || {name: 'a town'}).name;
export function whyNotVenture(g, k, size){
  if (!treOpen(g, 'ventures')) return 'The brokers deal with guilds of rank C and up.'; if (venturesOut(g).length >= VENTURE_TUNE.open) return 'Two ventures are under way already.';
  const R = ventureRoutes(g)[k]; if (!R) return 'No such route this week.'; if (venturesOut(g).some(v => v.from === R.from && v.to === R.to)) return 'The guild has goods on that road already.';
  const s = shareOf(g, size); if ((g.gold || 0) < Math.round(s*(1 + VENTURE_TUNE.fee))) return 'Not enough gold.'; return null;
}
/* back a venture on the week's route k: 'small' or 'large', by 'you' or 'steward'; null when done, else why not */
export function backVenture(g, k, size, by){
  const why = whyNotVenture(g, k, size); if (why) return why; const R = ventureRoutes(g)[k], stake = shareOf(g, size), fee = Math.round(stake*VENTURE_TUNE.fee), L = fixVentures(g), H = nowHour(g);
  const id = `v${dayNo(g)}_${L.length}`, r = rng(hashSeed('venture', g.realm.seed, id)), F = r.weighted(VENTURE_TUNE.fates.map(f => [f, f[1]])), kk = Math.round((F[2] + r()*(F[3] - F[2]))*100)/100;
  trePay(g, stake, 'ventures', null); trePay(g, fee, 'ventures', `A ${R.mode} of ${R.goods} from ${name(R.from)} to ${name(R.to)}`);
  const end = H + R.hours, back = end + VENTURE_TUNE.trade;
  L.push({id, from: R.from, to: R.to, mode: R.mode, goods: R.goods, stake, fee, start: H, end, back, at: H + Math.round(R.hours*(.3 + r()*.5)), fate: F[0], k: kk, told: false, state: 'out', by});
  treFeed(g, `${by === 'steward' ? 'The Steward backs' : 'The guild backs'} a ${R.mode === 'ship' ? 'ship\'s cargo' : 'caravan'} of ${R.goods} from ${name(R.from)} to ${name(R.to)}: a share of ${money(stake)} gold and the broker's ${money(fee)}. About ${Math.max(1, Math.round(R.hours/24))} day${Math.round(R.hours/24) > 1 ? 's' : ''} on the way and two of trading.`, {good: true});
  if (L.length > 30) L.splice(0, L.length - 30); return null;
}
/* each hour: the fortune told on the way; the proceeds home after the trading */
export function venturesHour(g){
  const H = nowHour(g);
  for (const v of venturesOut(g)){ const fill = t => t.replace('{goods}', v.goods).replace('{to}', name(v.to));
    if (!v.told && H >= v.at){ v.told = true; const r = rng(hashSeed('ventureline', g.realm.seed, v.id)), set = v.fate === 'lost' && v.mode === 'ship' ? SHIP_LOST : LINES[v.fate];
      treFeed(g, `The guild's ${v.mode === 'ship' ? 'cargo' : 'caravan'} of ${v.goods}: ${fill(r.pick(set))}.`, {good: v.fate === 'windfall' || v.fate === 'fair', bad: v.fate === 'lost'}); }
    if (H < v.back) continue; v.state = 'done'; const got = Math.max(0, Math.round(v.stake*(1 + v.k)));
    if (got) earn(g, got, 'holdings'); v.got = got;
    treFeed(g, got ? `The proceeds of the ${v.goods} come home from ${name(v.to)}: ${money(got)} gold on a share of ${money(v.stake)}${got > v.stake ? '' : ', a loss the guild can bear'}.` : `Nothing comes home from the venture to ${name(v.to)}: the share of ${money(v.stake)} is lost. The guild shrugs it off.`, {good: got > v.stake, bad: !got});
    treNote(g, 'ventures', `The venture to ${name(v.to)}: ${got >= v.stake ? '+' : '-'}${money(Math.abs(got - v.stake))}`); }
}
/* where a venture is on the map: {x, y, dx, dy, mode} on the way, or null (trading, or home) */
export function ventureAt(g, v){
  const H = (g.clock || 0)/HOUR; if (v.state !== 'out' || H >= v.end) return null;
  const P = v._p || Object.defineProperty(v, '_p', {value: pathBetween(v.from, v.to, g), enumerable: false, writable: true, configurable: true})._p;
  if (!P || P.length < 2) return null; const f = Math.max(0, Math.min(1, (H - v.start)/Math.max(1, v.end - v.start))), at = legAt(P.legs, f);
  let L = 0; const seg = []; for (let i = 1; i < P.length; i++){ const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); L += d; }
  let want = at.l*L; for (let i = 1; i < P.length; i++){ if (want <= seg[i - 1] || i === P.length - 1){ const t = seg[i - 1] ? Math.min(1, want/seg[i - 1]) : 0, a = P[i - 1], b = P[i]; return {x: a[0] + (b[0] - a[0])*t, y: a[1] + (b[1] - a[1])*t, dx: b[0] - a[0], dy: b[1] - a[1], mode: at.mode}; } want -= seg[i - 1]; }
  return null;
}
/* the expected return of a share, with the broker's fee (the policing: below 1, a sink on average) */
export const ventureEV = () => { let t = 0, w = 0; for (const [, p, lo, hi] of VENTURE_TUNE.fates){ t += p*(1 + (lo + hi)/2); w += p; } return t/w/(1 + VENTURE_TUNE.fee); };
/* the Steward (Save): the first of the week's routes, a small share, while one or none is out */
export function stewardVentures(g){
  if (!treOpen(g, 'ventures') || venturesOut(g).length >= 1) return false;
  const lastBy = fixVentures(g).filter(v => v.by === 'steward').slice(-1)[0]; if (lastBy && (g.clock || 0)/HOUR < lastBy.back + VENTURE_TUNE.rest*24) return false;      // (now and then: a fortnight between the Steward's ventures)
  const R = ventureRoutes(g); const k = R.findIndex((q, i) => !whyNotVenture(g, i, 'small')); if (k < 0) return false;
  if (!stewardMay(g, 'ventures', shareOf(g, 'small')*(1 + VENTURE_TUNE.fee))) return false; if (backVenture(g, k, 'small', 'steward')) return false; stewardActed(g); return true;
}
