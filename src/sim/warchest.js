/* The Treasury's war chest (iq-m5-276, M6.1; the M6 design's choice 25A, signed off 13 Nov): four things gold buys once
   raiding opens at rank C, each through the Treasury's guardrails (sim/treasury.js: priced by the guild's scale, booked
   in the ledger as The Treasury and by item, the Steward only by the Purse, above the floor, one act a day).
   - R1 fortifications: the Quarter's walls raised, a gatehouse and towers, then traps in the gate's approach, three tiers
     raised over days by the masons; each tier makes the defence stronger (sim/vault.js homeAdvantage reads fortTier;
     a raid begun after it is fought on the Quarter as it then stood, sim/hallgrid.js buildHall `fort`). Drawn tier by
     tier on the Quarter (view/hallmap.js fortDress). Build Purse.
   - R2 insurance on the vault: a premium each week; after a raid on the hall is lost, a share of the gold taken is paid
     back. And ransom for a stolen relic: while a guild holds a relic it took from us, it can be bought back. Save Purse.
   - R3 the war chest: gold set aside for raids; scouts and sellswords are paid from it before the coffers. The Steward
     fills it only while the Charter's RAIDS is THE STEWARD'S, and only by the Save Purse. What is in it can be taken back
     out at any time.
   - P4 sellswords: a band of two to four hired for the next raid, riding and fighting with the warband, then paid off.
     Never heroes of the guild: no wages, XP, wounds or beds.
   State g.realm.war (fort, fortAt, insure, chest, sell), empty on an older save. Deterministic: no dice here. */
import { DAY, HOUR, dayNo, rankIndex, siteById } from './realm.js';
import { trePay, trePrice, stewardMay, stewardActed, treNote } from './treasury.js';
import { earn } from './ledger.js';
import { guildLevel } from './hall.js';
import { RELICS, gainRelic } from './relics.js';
import { CALLINGS } from './classes.js';
import { whole } from './numfmt.js';

export const CHEST = {
  fort: {base: [6000, 14000, 30000], days: [4, 6, 8], def: [4, 8, 12]},       // R1: each tier's price (by the scale), days to raise, and the home advantage it adds (in points of a hundred)
  insure: {base: 250, back: .4, weeks: 1},                                       // R2: the week's premium; the share of the gold taken that is paid back
  ransom: {base: 5000},                                                          // R2: a relic's ransom
  chest: {step: 1500, want: 3},                                                  // R3: a deposit; the Steward keeps about three raids' costs in it
  sell: {base: 900, n: [2, 4]}};                                                 // P4: a band's hire for one raid (by the scale), two to four
export const FORT_WORD = ['The old low wall', 'The walls raised', 'A gatehouse and towers', 'Towers, gatehouse and traps'];
export const FORT_LINE = ['', 'The low wall raised to a man\'s height and mended all round, the gate hung with oak.', 'A gatehouse over the gate and towers at the corners: the gate held longer, and the watch sees farther.', 'Caltrops and pits in the gate\'s approach, and murder holes over it.'];
const fixW = g => { const R = g.realm; const W = R.war || (R.war = {}); if (W.fort == null) W.fort = 0; if (W.chest == null) W.chest = 0; return W; };
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const open = g => rankIndex(((g && g.realm) || {}).rank || 'F') >= 3;
export const chestOpen = open;

/* ---------------------------------------------------------------- R1 fortifications */
export const fortTier = g => { const W = g && g.realm && g.realm.war; return W ? W.fort || 0 : 0; };
/* a tier being raised: {tier, done} or null */
export const fortRaising = g => { const W = g && g.realm && g.realm.war; return W && W.fortAt ? W.fortAt : null; };
export const fortPrice = (g, t) => trePrice(g, CHEST.fort.base[t - 1] || 0);
export const fortDef = g => CHEST.fort.def[fortTier(g) - 1] || 0;
export function fortWhy(g){ const t = fortTier(g) + 1; if (!open(g)) return 'Opens at rank C.'; if (t > 3) return 'The Quarter is fortified as far as it goes.'; if (fortRaising(g)) return 'The masons are at work on the last tier.';
  if ((g.gold || 0) < fortPrice(g, t)) return 'The coffers cannot pay for it.'; return null; }
export function raiseFort(g, by){ const why = fortWhy(g); if (why) return why; const W = fixW(g), t = W.fort + 1, cost = fortPrice(g, t);
  if (!trePay(g, cost, 'fort', `${FORT_WORD[t]} for the Quarter`)) return 'The coffers cannot pay for it.';
  W.fortAt = {tier: t, start: g.clock || 0, done: (g.clock || 0) + CHEST.fort.days[t - 1]*DAY};
  feed(g, `${by === 'steward' ? 'The Steward has the masons begin' : 'The masons begin'} ${FORT_WORD[t].replace(/^./, c => c.toLowerCase())} round the Quarter: ${CHEST.fort.days[t - 1]} days' work.`);
  return null; }
/* ---------------------------------------------------------------- R2 insurance and ransom */
export const insurePrice = g => trePrice(g, CHEST.insure.base);
export const insured = g => { const W = g && g.realm && g.realm.war; return !!(W && W.insure && W.insure.until > (g.clock || 0)); };
export function takeInsurance(g){ if (!open(g)) return 'Opens at rank C.'; const W = fixW(g), p = insurePrice(g);
  if (!trePay(g, p, 'insure', 'A week\'s insurance on the vault')) return 'The coffers cannot pay for it.';
  W.insure = {until: Math.max(W.insure && W.insure.until || 0, g.clock || 0) + 7*DAY, auto: W.insure ? W.insure.auto !== false : true}; return null; }
export function stopInsurance(g){ const W = fixW(g); if (W.insure) W.insure.auto = false; }
/* after a raid on the hall is lost (sim/vault.js settleRaid): the share paid back */
export function insurePayout(g, gold){ if (!insured(g) || !(gold > 0)) return 0; const n = Math.round(gold*CHEST.insure.back); earn(g, n, 'raids');
  treNote(g, 'insure', `The insurers paid back ${whole(n)} gold after the raid`); feed(g, `The insurers pay back ${whole(n)} of the gold the raiders took.`, {good: true}); return n; }
/* a relic a guild took from us and still holds: its ransom, and buying it back */
export function ransoms(g){ const out = [], seen = new Set(), mine = new Set((((g.relics || {}).owned) || []).map(o => o.id));
  for (const l of ((g.realm.raids || {}).log || [])){ if (l.won || !l.relic || seen.has(l.relic) || mine.has(l.relic)) continue;
    const q = ((g.realm.rivals || {}).list || []).find(z => z.alive && z.name === l.by && (z.relics || []).includes(l.relic)); if (q){ seen.add(l.relic); out.push({q, id: l.relic}); } }
  return out; }
export const ransomPrice = g => trePrice(g, CHEST.ransom.base);
export function payRansom(g, q, id){ if (!q || !(q.relics || []).includes(id)) return 'They no longer hold it.'; const p = ransomPrice(g);
  if (!trePay(g, p, 'ransom', `The ransom for ${RELICS[id][0]}`)) return 'The coffers cannot pay the ransom.';
  q.relics = q.relics.filter(z => z !== id); q.gold = (q.gold || 0) + p;
  gainRelic(g, id, `Ransomed from ${q.name}`); return null; }
/* ---------------------------------------------------------------- R3 the war chest */
export const chestOf = g => { const W = g && g.realm && g.realm.war; return W ? W.chest || 0 : 0; };
export const chestStep = g => trePrice(g, CHEST.chest.step);
export function fillChest(g, n){ if (!open(g)) return 'Opens at rank C.'; n = Math.round(n || chestStep(g)); if (!trePay(g, n, 'chest', 'Into the war chest')) return 'The coffers cannot spare it.'; fixW(g).chest += n; return null; }
export function emptyChest(g){ const W = fixW(g), n = W.chest || 0; if (!n) return 'The war chest is empty.'; W.chest = 0; earn(g, n, 'other'); treNote(g, 'chest', `${whole(n)} gold taken back out of the war chest`); return null; }
/* pay a raid's cost: from the war chest first, then the coffers (booked as the Treasury's raids). True when paid */
export function chestPay(g, n, what){ n = Math.round(n); if (!(n > 0)) return true; const W = fixW(g), fromChest = Math.min(W.chest || 0, n);
  if ((g.gold || 0) < n - fromChest) return false;
  W.chest -= fromChest; if (n - fromChest > 0) trePay(g, n - fromChest, 'raids', what); else treNote(g, 'raids', `${what} (from the war chest)`);
  return true; }
/* ---------------------------------------------------------------- P4 sellswords */
export const sellPrice = g => trePrice(g, CHEST.sell.base);
export const sellswordsFor = g => { const W = g && g.realm && g.realm.war; return W && W.sell && !W.sell.used ? W.sell : null; };
const SELL_NAMES = ['Cutter', 'Black Ned', 'One-Ear', 'Hask', 'Moll', 'Brannoc', 'Tew', 'Grey Ilse', 'Rook', 'Jaspar', 'Old Ivo', 'Sallow Kit'];
export function hireSellswords(g, by){ if (!open(g)) return 'Opens at rank C.'; const W = fixW(g); if (sellswordsFor(g)) return 'A band is already hired for the next raid.';
  const lv = Math.max(1, guildLevel(g) - 2), day = dayNo(g), n = CHEST.sell.n[0] + (day % (CHEST.sell.n[1] - CHEST.sell.n[0] + 1)), cost = sellPrice(g)*n;
  if (!chestPay(g, cost, `A band of ${n} sellswords`)) return 'The war chest and the coffers cannot pay them.';
  const cls = ['knight', 'ranger', 'berserker', 'rogue', 'cleric'], list = []; for (let i = 0; i < n; i++) list.push({name: `${SELL_NAMES[(day + i*5) % SELL_NAMES.length]} the sellsword`, cls: cls[(day + i) % cls.length], lv});
  W.sell = {n, list, day, by: by || 'you', used: false};
  feed(g, `${by === 'steward' ? 'The Steward hires' : 'Hired:'} a band of ${n} sellswords to ride with the next warband.`); return null; }
/* ---------------------------------------------------------------- the day: fortifications finished, insurance renewed, the Steward's hand */
export function warchestDay(g){
  const W = g.realm && g.realm.war; if (!W) return;
  const F = W.fortAt; if (F && (g.clock || 0) >= F.done){ W.fort = F.tier; W.fortAt = null; W.fortDay = dayNo(g); treNote(g, 'fort', `${FORT_WORD[F.tier]} finished`); feed(g, `The masons finish: ${FORT_WORD[F.tier].replace(/^./, c => c.toLowerCase())}. ${FORT_LINE[F.tier]}`, {good: true}); }
  if (W.insure && W.insure.until <= (g.clock || 0) + DAY && W.insure.auto !== false){ if (takeInsurance(g)){ W.insure.auto = false; feed(g, 'The vault\'s insurance runs out: the coffers could not pay the week.', {bad: true}); } }
  if (W.sell && W.sell.used && dayNo(g) - W.sell.day > 0) W.sell = null;
}
/* the Steward's hand by the Purse: fortifications under Build, insurance and the war chest under Save (the chest only
   while the Charter's RAIDS is THE STEWARD'S); one Treasury act a day (sim/treasuryhub.js calls this in its turn) */
export function stewardWarchest(g){
  if (!open(g)) return false; const W = fixW(g), C = g.charter || {};
  const t = W.fort + 1; if (t <= 3 && !W.fortAt && stewardMay(g, 'fort', fortPrice(g, t))){ if (!raiseFort(g, 'steward')){ stewardActed(g); return true; } }
  if (!insured(g) && stewardMay(g, 'insure', insurePrice(g)*4)){ if (!takeInsurance(g)){ stewardActed(g); return true; } }
  if (C.raids === 'steward' && (W.chest || 0) < chestStep(g)*CHEST.chest.want && stewardMay(g, 'chest', chestStep(g))){ if (!fillChest(g)){ stewardActed(g); return true; } }
  return false;
}
export { HOUR, siteById, CALLINGS };
