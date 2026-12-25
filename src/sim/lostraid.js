/* A hall raid lost to monsters costs more (the user, 25 Dec, of the monster raids on his hall: "let's make it worse"). A
   raid that is won stays as it was, rooms wrecked and all; a raid lost to a horde (sim/monraid.js) or to a great beast at
   the gate (sim/gatebeast.js) leaves four things behind:
   1. longer repairs, and a bill: a room takes the masons twice as long, and they ask for a share of what its tier cost to
      build as they begin on it. The Steward pays it when his reserve stands afterwards; unpaid they work at half pace, and
      a room finished unpaid is finished, the bill let go. So a poor guild is slowed, never emptied. Your own hand may pay
      it out of the reserve (PAY THE MASONS on the room's page).
   2. a horde drags a few pieces from the stash down to its dungeon: the best that lie loose, never what a hero wears,
      what is locked, a keepsake, kept or ordered for somebody, made for somebody, or the last of a set piece its heroes
      want. They lie there whole for as long as it takes. The Company or a squad clearing that dungeon wins them back, and
      so does breaking a later horde from it at the gate; a carrier brings them home. No other guild touches them. A great
      beast takes nothing: it has no use for gear, and nowhere it could be won back from.
   3. low spirits for some days: moods at home settle lower. The Company and squads away take it to heart a little, never
      so far that it turns them home.
   4. renown for any loss, more when everyone went down; never below what the present rank needs (realm.js lossFrom).
   Nothing new comes for the hall while the masons are still at a lost raid's rooms (monraid.js monHour). A raid that set
   out before this build is settled on the old terms (plan.harsh, live.harsh), and rooms wrecked then mend as they did.
   State: a wrecked room's {lost, bill: {gold, mats}, paid}; g.realm.raids.mon.loot [{site, name, day, items}], .low
   {until, k}. Everything here is worked out from the raid's own result, on the realm's hours: no dice */
import { DAY, HOUR, siteById, dayNo, blocked, siteLevel, lossFrom, renownFor } from './realm.js';
import { ROOMS } from './hall.js';
import { reserve, matPrice } from './steward.js';
import { spend } from './ledger.js';
import { exposedItems, RAID_RENOWN_WINS } from './vault.js';
import { keptFor } from './gear.js';
import { lastOf } from './sets.js';
import { sendGoods } from './couriers.js';
import { addToStash } from './guild.js';
import { awayNames, pathBetween, legHours } from './company.js';
import { fixSquads, squadLv } from './squads.js';
import { lootOf, wrecksOf, wreckDays } from './wreck.js';
import { onDay } from './calendar.js';
import { whole } from './numfmt.js';
import { the, The } from './words.js';

export const LOST = {days: 2, most: 21,             // a lost raid's room takes the masons this many times a won one's; all its rooms together never more days than this, paid
  bill: .3, slow: .5,                               // the share of its tier's cost they ask; their pace while it is unpaid
  loot: [2, 4], share: .5,                          // pieces a horde drags off on a loss and when everyone went down; never more than this share of what lies loose
  low: [4, 6], k: [.4, .55],                        // days of low spirits, and how much lower moods settle at home
  away: .12, floor: -.3,                            // what those away take to heart at once, never below this (the Company turns home at -.35)
  renown: [.6, 1.5],                                // beside what a hall struck down whole cost before
  reach: 24};                                       // hours by road the Steward takes the Company for the pieces himself, with no squad up to it
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
const nDays = n => `${n} day${n === 1 ? '' : 's'}`;
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
const monOf = g => ((g.realm || {}).raids || {}).mon || {};

/* ---------------------------------------------------------------- the masons */
/* what the masons ask for a room: {gold, mats} */
export function billOf(g, id){ const c = ROOMS[id].cost[((g.rooms || {})[id] || 1) - 1]; if (!c) return {gold: 0, mats: {}};
  const mats = {}; for (const [k, n] of Object.entries(c[1])){ const m = Math.round(n*LOST.bill); if (m) mats[k] = m; } return {gold: Math.round(c[0]*LOST.bill/10)*10, mats}; }
/* the bill as it can be paid now: the materials the guild has, and gold for the rest at what the merchants ask */
export function billNow(g, b){ const mats = {}; let gold = b.gold; for (const [k, n] of Object.entries(b.mats || {})){ const have = Math.min(n, (g.materials || {})[k] || 0); if (have) mats[k] = have; gold += (n - have)*matPrice(g, k); } return {gold, mats}; }
const lostRooms = g => Object.entries(wrecksOf(g)).filter(([, w]) => w.lost && (g.clock || 0) < w.until).sort((a, b) => a[1].until - b[1].until);
export const stillMending = g => lostRooms(g).length > 0;
const owes = w => !!w && !!w.lost && !w.paid;
/* why the masons cannot be paid now (null: they can). own: your own hand, which may go below the Steward's reserve */
export function payWhy(g, id, own){ const w = wrecksOf(g)[id]; if (!owes(w) || (g.clock || 0) >= w.until) return 'There is no bill to pay.'; const c = billNow(g, w.bill).gold;
  if (g.gold < c) return `The masons ask ${whole(c)} gold and the guild has ${whole(g.gold)}.`; if (!own && g.gold - c < reserve(g)) return `Paying would take the coffers below the Steward's reserve of ${whole(reserve(g))} gold.`; return null; }
export function payMasons(g, id, own){ const w = wrecksOf(g)[id]; if (payWhy(g, id, own)) return null; const c = billNow(g, w.bill);
  spend(g, c.gold, 'repairs'); for (const [k, n] of Object.entries(c.mats)) g.materials[k] -= n; w.paid = {day: dayNo(g), gold: c.gold, mats: c.mats};
  feed(g, `${own ? 'You pay' : 'The Steward pays'} the masons for the ${ROOMS[id].name}: ${costWords(c)}. They work at their full pace on it.`, {good: true}); return c; }
export const costWords = c => list([`${whole(c.gold)} gold`, ...Object.entries(c.mats || {}).map(([k, n]) => k === 'ember' ? `${n} Ember shard${n > 1 ? 's' : ''}` : `${n} ${k}`)]);
/* an hour of the masons' work: the room they are at asks for its bill, and goes slower without it (every later room waits) */
export function masonsHour(g){ const L = lostRooms(g); if (!L.length) return; const [id, w] = L[0]; if (!owes(w)) return;
  if (payMasons(g, id)) return;
  for (const [, q] of L) q.until += HOUR*(1 - LOST.slow);
  if (!w.asked){ w.asked = 1; feed(g, `The masons ask ${costWords(billNow(g, w.bill))} for the ${ROOMS[id].name}, and the Steward cannot pay it without breaking into his reserve. They go on at half pace until he can.`, {bad: true}); } }
/* the wreckRooms of a lost raid: one after another, each with its bill (monraid.js wreckRooms gives the days) */
export function billRooms(g, ids){ for (const id of ids){ const w = wrecksOf(g)[id]; if (w) Object.assign(w, {lost: 1, bill: billOf(g, id), paid: null}); } }

/* ---------------------------------------------------------------- the pieces dragged off */
/* may a horde carry this piece off? (a set piece is asked again as each one goes) */
export const mayDrag = (g, it) => !it.locked && !it.keepsake && !it.forHero && !it.cid && !it.maker && !keptFor(g, it) && !lastOf(g, it);
/* the pieces a horde takes, out of the stash already */
function dragOff(g, wiped){ const free = exposedItems(g).filter(it => mayDrag(g, it)), n = Math.min(LOST.loot[wiped ? 1 : 0], Math.ceil(free.length*LOST.share)), out = [];
  for (const it of free){ if (out.length >= n) break; if (!mayDrag(g, it)) continue; out.push(it); g.stash = g.stash.filter(q => q !== it); } return out; }
/* a dungeon's loot won back (sim/guild.js settleSite on a clear by the Company or a squad; monraid.js when a horde from it
   is broken at the gate): a carrier sets out for the hall with it */
export function winBack(g, id, who){ const M = monOf(g), L = lootOf(g).find(q => q.site === id); if (!L) return null; const s = siteById(id);
  M.loot = lootOf(g).filter(q => q !== L); sendGoods(g, id, {items: L.items, what: L.items.map(it => it.name)}, 'loot');
  feed(g, `${who || 'The Company'} found what the horde dragged off in ${the(s ? s.name : L.name)}: ${list(L.items.map(it => it.name))}. A carrier is bringing ${L.items.length > 1 ? 'them' : 'it'} home to the hall.`, {good: true, site: id}); return L; }
/* a dungeon gone from the map (none that stirs ever goes, so only a safety): scouts bring the pieces home */
export function lootHour(g){ for (const L of lootOf(g).slice()){ const s = siteById(L.site); if (s && !s.gone) continue; monOf(g).loot = lootOf(g).filter(q => q !== L); for (const it of L.items) addToStash(g, it);
  feed(g, `The guild's scouts found what the horde from ${L.name} left behind: ${list(L.items.map(it => it.name))}, back in the stash.`, {good: true}); } }
/* the dungeons with the guild's pieces in them that nobody of the guild is bound for */
const waiting = g => lootOf(g).map(L => siteById(L.site)).filter(s => s && !blocked(g, s) && !fixSquads(g).list.some(q => q.trip && q.trip.site === s.id));
/* a squad taking contracts goes for them on purpose, when it is up to it (squads.js squadsHour; c its candidates) */
export const lootForSquad = (g, c) => waiting(g).find(s => c.includes(s)) || null;
/* the Steward takes the Company himself only when it is near by, about the dungeon's level, and no squad is up to it
   (company.js questSite): nothing calls it back from far away */
export function lootForCompany(g, lv){ const at = ((g.realm || {}).trip || {}).place || 'hall';
  return waiting(g).find(s => { if (Math.abs(siteLevel(g, s) - lv) > 6 || fixSquads(g).list.some(q => siteLevel(g, s) <= squadLv(g, q) + 2)) return false; const p = at === s.id ? null : pathBetween(at, s.id, g); return !p || legHours(g, p) <= LOST.reach; }) || null; }

/* ---------------------------------------------------------------- the loss itself */
/* out is the raid's record (vault.js settleRaid), its rooms already with the masons; site the horde's dungeon, null for a
   great beast. Returns the words that follow in the feed, and a line of its own after them */
export function takeLoss(g, out, gr, site){
  const RL = g.realm, M = monOf(g), t = g.clock || 0, w = out.wiped ? 1 : 0; let say = '';
  if (out.wrecked.length){ billRooms(g, out.wrecked); const b = out.wrecked.map(id => billOf(g, id)), gold = b.reduce((a, q) => a + q.gold, 0); out.bill = gold; say += ` They will ask about ${whole(gold)} gold and materials for it, and work at half pace unpaid.`; }
  if (site){ say += ' The gold and the trophies were never touched.\n'; const items = dragOff(g, !!w); out.taken = items.map(it => it.name); out.lootAt = the(site.name);
    if (items.length){ const L = lootOf(g).find(q => q.site === site.id); if (L){ L.items.push(...items); L.day = dayNo(g); } else M.loot = [...lootOf(g), {site: site.id, name: the(site.name), day: dayNo(g), items}];
      say += `The horde dragged ${list(out.taken)} from the stash off to ${out.lootAt}. Clear it and ${items.length > 1 ? 'they come' : 'it comes'} home.`; }
    else say += 'The horde found nothing loose in the stash worth carrying.'; }
  else say += ' The gold, the stash and the trophies were never touched.\n';
  const until = t + LOST.low[w]*DAY, k = LOST.k[w], L0 = M.low && t < M.low.until ? M.low : null; M.low = {until: Math.max(until, L0 ? L0.until : 0), k: Math.max(k, L0 ? L0.k : 0)}; out.low = LOST.low[w];
  const gone = new Set(awayNames(g)); for (const [n, h] of Object.entries(g.heroes || {})){ const m = h.mood || 0; h.mood = gone.has(n) ? Math.min(m, Math.max(LOST.floor, m - LOST.away)) : Math.max(-1, m - k/2); }
  say += ` The guild is shaken: spirits stay low for about ${nDays(out.low)}.`;
  out.renown = lossFrom(RL.renown, RL.rank, Math.round(LOST.renown[w]*(Math.min(RL.renown*.03, RAID_RENOWN_WINS*renownFor({grade: gr, floors: 1}, {won: true, floors: 1})) + 2*gr*gr))); RL.renown -= out.renown;
  if (out.renown) say += ` -${whole(out.renown)} renown.`;
  return say.split('\n').map((q, i) => i ? q.trim() : q); }      /* [the raid's own line goes on with this, a second line for the feed] */

/* ---------------------------------------------------------------- said on the screens */
/* a wrecked room's bill on its own page (view/hud.js): {text, why: null when your own hand can pay it now, cost} or null */
export function billLine(g, id){ const w = wrecksOf(g)[id]; if (!w || !w.lost || (g.clock || 0) >= w.until) return null;
  if (w.paid) return {text: `The masons are paid for it: ${costWords(w.paid)}. They work at their full pace.`, paid: true};
  const first = (lostRooms(g)[0] || [])[0] === id, c = billNow(g, w.bill), sw = payWhy(g, id);
  return {text: `The masons ask ${costWords(c)}. ${first ? (sw ? `${sw} They work at half pace until they are paid, and never stop.` : 'The Steward pays them within the hour.') : 'They ask for it when they begin here; the rooms wrecked before it come first.'}`, why: payWhy(g, id, true), cost: c}; }
export const lowDays = g => { const L = monOf(g).low; return L && (g.clock || 0) < L.until ? Math.max(1, Math.ceil((L.until - (g.clock || 0))/DAY)) : 0; };
export const lowLine = g => { const d = lowDays(g); return d ? `The guild is shaken by the raid it lost: moods at the hall settle lower for about ${nDays(d)} more.` : null; };
/* what lies in a dungeon, on its own sheet; and every dungeon that holds something, for the treasure room */
export const lootLine = (g, id) => { const L = lootOf(g).find(q => q.site === id); return L ? `The horde from here dragged ${list(L.items.map(it => it.name))} out of «G»'s stash. Clear it, with the Company or a squad, and ${L.items.length > 1 ? 'they come' : 'it comes'} home.` : null; };
/* the last raid lost, in a line for the treasure room and the note as it ends */
export function lossWords(L){ return list([(L.wrecked || []).length ? `${L.wrecked.length} room${L.wrecked.length > 1 ? 's' : ''} wrecked` : '', (L.taken || []).length ? `${L.taken.length} piece${L.taken.length > 1 ? 's' : ''} carried off to ${L.lootAt}` : '', L.renown ? `${whole(L.renown)} renown lost` : ''].filter(Boolean)); }
/* the quest book's entry (sim/questlog.js questLog): one a dungeon, for as long as the pieces lie there. PURSUE NOW sends
   the Company; otherwise a squad sees to it */
export function lootEntries(g){ const Q = g.qlog || {};
  return lootOf(g).map(L => { const s = siteById(L.site), key = 'horde:' + L.site, names = L.items.map(it => it.name), sq = fixSquads(g).list.find(q => q.trip && q.trip.site === L.site), many = names.length > 1, why = s ? blocked(g, s) : null;
    return {key, src: 'horde', kind: 'TAKEN BY A HORDE', tip: 'hordeLoot', main: false, title: `Out of ${L.name}`, state: 'accepted', tracked: Q.track === key, need: `Clear ${L.name}.`, now: `Clear ${L.name} and bring ${many ? 'them' : 'it'} home.`,
      where: s ? s.name : L.name, why: `${list(names)}, dragged out of the guild's stash when the hall was lost on ${onDay(L.day, g)}.`, target: {site: L.site, far: `${The(L.name)} is a squad's work`, chip: sq ? 'A SQUAD IS ON IT' : 'A SQUAD\'S WORK'}, by: 'the Steward', canDrop: false, story: null, giver: null, say: null,
      needs: [['LIES IN', `${L.name}${s ? `, a dungeon of level ${siteLevel(g, s)}` : ''}.`], ['WHO', 'The Company or any of the guild\'s squads. Clearing it brings everything home at once.']], terms: names, due: {none: 'No set day: it lies there until the guild comes for it.'}, beats: [], ahead: null, ask: null,
      stew: Q.track === key ? 'You asked for this one first. I will take the Company there as soon as the hall is safe and the wounded are seen to.' : sq ? 'A squad is on its way there now.' : why ? `It cannot be entered yet: ${why}.` : 'I send the first squad that is up to it. PURSUE NOW if you want the Company to go itself.'}; }); }
export const LOSTRAID_TIPS = {
  masonsBill: {title: 'The masons\' bill', what: 'After a raid the hall lost to monsters, the masons ask for gold and materials to mend each wrecked room, about a third of what its tier cost to build.', forWhat: 'Paid, they work at their full pace. Unpaid they go on at half pace, and a room they finish unpaid is finished all the same.',
    how: 'The Steward pays as they begin on a room, whenever his reserve still stands afterwards; short materials are bought in. PAY THE MASONS on the room\'s page pays at once, out of the reserve if need be. A raid you win brings no bill.', page: 'monsterraids'},
  hordeLoot: {title: 'Dragged off by a horde', what: 'Pieces from the guild\'s stash, carried down to the dungeon a horde came from when the hall was lost to it.', forWhat: 'They lie there whole for as long as it takes, and no other guild touches them.',
    how: 'Clear that dungeon with the Company or a squad and a carrier brings them home; breaking its next horde at the gate does too. The Steward sends a squad that is up to it, and PURSUE NOW in the quest book sends the Company. Locked pieces, keepsakes, pieces kept for a hero and the last of a set piece are never taken.', page: 'monsterraids'},
  hallShaken: {title: 'A shaken guild', what: 'The hall was lost to monsters, and everyone feels it.', forWhat: 'Moods at the hall settle lower for some days, longer if every defender fell; those out on the road take it to heart a little.',
    how: 'It passes by itself in four to six days. Wins, a chapel, the household\'s cooks and rest at home bring moods back sooner.', page: 'monsterraids'}};
