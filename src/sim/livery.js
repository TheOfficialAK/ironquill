/* Livery and decor (Treasury II, H4, iq-m5-046; the spec docs/m5-treasury-spec.md). Purely for looks: the guild's colours
   (eight heraldic pairs) and five pieces of decor for the Guild Quarter and the Company. From rank D. New colours are
   sewn in a few days (the hall's banners, the chapter houses' and the wings', the guild's pennants and labels on the
   realm map); decor is put up by the household and the hall's carpenters:
     lanes     banners down the lanes;        flowers   flower beds along the lanes and before the great hall;
     lamps     lamps along every lane;        cases     trophy cases in the trophy hall (once it stands);
     standard  the Company's own standard, carried by its leader on the realm map.
   The colours and decor are for the look (a room's finishing touches below do one small thing each: sim/touches.js); the views draw it (view/hallmap.js, view/buildart.js, view/realmmap.js).
   State: g.livery = {cols: [c1, c2] | null, pend: {cols, ready}, decor: {id: {start, ready, by}}}. No dice. */
import { whole } from './numfmt.js';
import { HOUR } from './realm.js';
import { trePrice, trePay, treFeed, treNote, stewardMay, stewardActed, treOpen } from './treasury.js';
import { themeLivery } from './themes.js';      // a themed season's colours (M6.4)
import { SLOTS, SLOT_COST, TOUCH_ROOMS, TOUCH_ORDER, touchOf, touchOn } from './touches.js';      // each room's own touches and what they do (the owner, 12 Dec)
import { LIVERY, guildCols, HERALDRY_DEFAULT, HERALDRY_DIVS, HERALDRY_EMS, heraldryOf, heraldryKey } from './heraldry.js';      // (the colours and the banner's design in a small module the start page can read, iq-m5-088)
export { LIVERY, guildCols, HERALDRY_DEFAULT, HERALDRY_DIVS, HERALDRY_EMS, heraldryOf, heraldryKey };

export const DECOR = {
  lanes: {name: 'Banners down the lanes', base: 20000, days: 3, what: 'The guild\'s banners on poles down both sides of the lanes.'},
  flowers: {name: 'Flower beds', base: 25000, days: 5, what: 'Beds of flowers along the lanes and before the great hall.'},
  lamps: {name: 'Lamps along the lanes', base: 25000, days: 4, what: 'Iron lamps down every lane, lit at dusk.'},
  cases: {name: 'Trophy cases', base: 30000, days: 6, what: 'Glass-fronted cases in the trophy hall for the smaller prizes.', needs: 'trophy'},
  standard: {name: 'The Company\'s standard', base: 40000, days: 5, what: 'A standard in the guild\'s colours, carried by the Company\'s leader wherever it goes.'}};
export const LIVERY_TUNE = {cols: 12000, colsDays: 3};
const nowHour = g => Math.floor((g.clock || 0) / HOUR);
const money = v => whole(v);
export const fixLivery = g => { const L = g.livery || (g.livery = {}); if (L.cols === undefined) L.cols = null; if (!L.decor) L.decor = {}; if (L.pend === undefined) L.pend = null; return L; };
/* the livery's name (the colours themselves, the old blue and gold until new ones are sewn: guildCols in sim/heraldry.js) */
/* the colours the guild can sew: the eight, and any themed season's it has earned (sim/themes.js, M6.4) */
export const liveryList = g => LIVERY.concat(themeLivery(g));
export const liveryName = g => (liveryList(g).find(q => q.cols.join() === guildCols(g).join()) || LIVERY[0]).name;
/* a piece of decor put up and ready */
export const decorOn = (g, id) => { const d = ((g && g.livery) || {}).decor; const q = d && d[id]; return !!(q && q.ready <= nowHour(g)); };
export const decorCost = (g, id) => trePrice(g, DECOR[id].base, 1, 1000);
export const coloursCost = g => trePrice(g, LIVERY_TUNE.cols, 1, 500);
export function whyNotDecor(g, id){
  if (!treOpen(g, 'livery')) return 'Livery and decor wait for rank D.'; const D = DECOR[id]; if (!D) return 'No such thing.';
  if (fixLivery(g).decor[id]) return 'It is up already.'; if (D.needs && !((g.rooms || {})[D.needs] > 0)) return 'The trophy hall must stand first.';
  if ((g.gold || 0) < decorCost(g, id)) return 'Not enough gold.'; return null;
}
export function buyDecor(g, id, by){
  const why = whyNotDecor(g, id); if (why) return why; const D = DECOR[id], cost = decorCost(g, id), H = nowHour(g);
  trePay(g, cost, 'livery', D.name); fixLivery(g).decor[id] = {start: H, ready: H + D.days*24, by};
  treFeed(g, `${by === 'steward' ? 'The Steward orders' : 'The guild orders'} ${D.name.replace(/^The /, 'the ').replace(/^[A-Z]/, c => c.toLowerCase())}: ${money(cost)} gold; ready in about ${D.days} days.`, {good: true});
  return null;
}
export function whyNotColours(g, id){
  if (!treOpen(g, 'livery')) return 'Livery and decor wait for rank D.'; const C = liveryList(g).find(q => q.id === id); if (!C) return 'No such colours.';
  const L = fixLivery(g); if (guildCols(g).join() === C.cols.join() && !L.pend) return 'Those are the guild\'s colours already.'; if (L.pend) return 'New banners are being sewn already.';
  if (!C.season && (g.gold || 0) < coloursCost(g)) return 'Not enough gold.'; return null;
}
/* new colours: sewn in a few days, then everywhere the guild goes */
export function setColours(g, id, by){
  const why = whyNotColours(g, id); if (why) return why; const C = liveryList(g).find(q => q.id === id), cost = C.season ? 0 : coloursCost(g);      // (a themed season's earned colours are sewn free, M6.4)
  if (cost) trePay(g, cost, 'livery', `New colours: ${C.name.toLowerCase()}`); fixLivery(g).pend = {cols: C.cols.slice(), ready: nowHour(g) + LIVERY_TUNE.colsDays*24, name: C.name};
  treFeed(g, `The guild takes new colours, ${C.name.toLowerCase()}: ${money(cost)} gold for banners, pennants and tabards, sewn in about ${LIVERY_TUNE.colsDays} days.`, {good: true});
  return null;
}
/* each hour: new colours hung once sewn */
export function liveryHour(g){
  finishHour(g);      // (a room's finishing touch just up, told with what it does)
  const L = g.livery; if (!L || !L.pend || nowHour(g) < L.pend.ready) return;
  L.cols = L.pend.cols; L.since = nowHour(g); treFeed(g, `The new banners are up: the guild flies ${L.pend.name.toLowerCase()} from the hall's roofs and on the road.`, {good: true}); treNote(g, 'livery', `New colours: ${L.pend.name.toLowerCase()}`); L.pend = null;
}
/* the Steward (Build): decor in its order (never the colours: those are the player's to choose) */
export const DECOR_ORDER = ['lanes', 'flowers', 'lamps', 'cases', 'standard'];
export function stewardLivery(g, maxT){
  if (!treOpen(g, 'livery')) return false; const id = DECOR_ORDER.find(k => !whyNotDecor(g, k) || (whyNotDecor(g, k) === 'Not enough gold.'));
  if (!id) return maxT ? stewardFinish(g, maxT) : false;      // (then a room's finishing touches, past tier V: iq-m5-341)
  if (!stewardMay(g, 'livery', decorCost(g, id))) return false; if (buyDecor(g, id, 'steward')) return false; stewardActed(g); return true;
}

/* past tier V (iq-m5-341, the user's 2A of 28 Nov): no tier more, but a room built to its top gains finishing touches,
   bought through the livery and put up by the hall's carpenters, glaziers and smiths in a few days. Since the owner's
   word of 12 Dec ("finishing touches should mean something") each room has three of its own, each with a small stated
   effect outside the fights (sim/touches.js TOUCHES: what each is, what it does and where the simulation reads it). Hung
   on the room's back walls (view/hallrooms.js hangWalls, each touch's own wall piece in view/walldeco.js).
   State: g.livery.rooms = {room: {slot: {start, ready, by, told}}}, the slots 'arras', 'rose' and 'door' as they always were */
export const FINISH_ORDER = SLOTS;
const ROOM_WORD = {yard: 'training yard', maproom: 'Map Room', trophy: 'trophy hall', barracks: 'barracks', armoury: 'armoury'};
const roomWord = room => ROOM_WORD[room] || room;
/* the rooms that take finishing touches; the vault and the lodgings keep plain walls */
export const FINISH_ROOMS = TOUCH_ROOMS;
/* a room's touch in a slot, with its slot's price and days: {name, piece, what, fx, k, eff, base, days} */
export const finishOf = (room, k) => { const T = touchOf(room, k); return T ? Object.assign({}, T, SLOT_COST[k]) : null; };
/* the old name, kept for the views: the slots' prices and days */
export const FINISH = SLOT_COST;
const roomsOf = g => { const L = fixLivery(g); return L.rooms || (L.rooms = {}); };
export const finishOn = touchOn;
/* the pieces up in a room now, in their order (view/hallrooms.js reads it) */
export const finishesOf = (g, room) => FINISH_ORDER.filter(k => finishOn(g, room, k) && touchOf(room, k)).map(k => touchOf(room, k).piece);
export const finishCost = (g, k) => trePrice(g, SLOT_COST[k].base, 1, 1000);
export function whyNotFinish(g, room, k, maxT){
  if (!treOpen(g, 'livery')) return 'Livery and decor wait for rank D.'; const F = finishOf(room, k); if (!FINISH_ROOMS.includes(room)) return 'This room keeps plain walls.'; if (!F) return 'No such thing.';
  if (((g.rooms || {})[room] || 0) < maxT) return 'Finishing touches come once the room is built to its top tier.';
  if ((roomsOf(g)[room] || {})[k]) return 'It is up already.'; if ((g.gold || 0) < finishCost(g, k)) return 'Not enough gold.'; return null;
}
export const lowerA = s => s[0].toLowerCase() + s.slice(1);      // (a touch's name inside a line: "the guild orders a great hearth")
export function buyFinish(g, room, k, by, maxT){
  const why = whyNotFinish(g, room, k, maxT); if (why) return why; const F = finishOf(room, k), cost = finishCost(g, k), H = nowHour(g), R = roomsOf(g);
  trePay(g, cost, 'livery', `${F.name} for the ${roomWord(room)}`); (R[room] || (R[room] = {}))[k] = {start: H, ready: H + F.days*24, by};
  treFeed(g, `${by === 'steward' ? 'The Steward orders' : 'The guild orders'} ${lowerA(F.name)} for the ${roomWord(room)}: ${money(cost)} gold; up in about ${F.days} days. Once up, ${F.eff}.`, {good: true});
  return null;
}
/* each hour: a touch just up is told in the feed with what it does now (one put up long before, in an older save, is
   marked told without a word) */
export function finishHour(g){
  const R = ((g && g.livery) || {}).rooms; if (!R) return; const H = nowHour(g);
  for (const room of FINISH_ROOMS) for (const k of FINISH_ORDER){ const q = (R[room] || {})[k], F = touchOf(room, k); if (!q || q.told || !F || q.ready > H) continue;
    q.told = true; if (H - q.ready > 48) continue;
    treFeed(g, `Put up in the ${roomWord(room)}: ${lowerA(F.name)}. ${F.eff[0].toUpperCase() + F.eff.slice(1)}.`, {good: true}); }
}
/* the Steward (Build), once every piece of decor is up: one finishing touch at a time, the most useful first (sim/touches.js
   TOUCH_ORDER) */
function stewardFinish(g, MAXT){
  for (const [room, k] of TOUCH_ORDER){ const why = whyNotFinish(g, room, k, MAXT(room)); if (why && why !== 'Not enough gold.') continue;
    if (!stewardMay(g, 'livery', finishCost(g, k))) return false; if (buyFinish(g, room, k, 'steward', MAXT(room))) return false; stewardActed(g); return true; }
  return false; }
const ROOM_TIP_NAME = {barracks: 'Barracks', tavern: 'Tavern', infirmary: 'Infirmary', yard: 'Training yard', archive: 'Archive', forge: 'Forge', armoury: 'Armoury', chapel: 'Chapel', maproom: 'Map Room', trophy: 'Trophy hall'};
const nameList = room => { const N = FINISH_ORDER.map((k, i) => i ? lowerA(touchOf(room, k).name) : touchOf(room, k).name); return `${N[0]}, ${N[1]} and ${N[2]}`; };
export const FINISH_TIPS = Object.assign({
  roomFinish: {title: 'Finishing touches', what: 'A room built to its top tier takes no tier more, but can be finished with three touches of its own, each hung on its back walls.', forWhat: 'Each does one small thing: rest, mending, training, mood, renown, costs or learning. None touches a fight.',
    how: 'Open the room on HALL, BUILD and buy a touch once it is fully built (rank D, through the Treasury\'s livery); under the Build Purse the Steward adds them once the lanes\' decor is up.', page: 'prosperity'}},
  Object.fromEntries(FINISH_ROOMS.map(room => ['roomFinish:' + room, {title: `${ROOM_TIP_NAME[room]} touches`, what: `${nameList(room)}, for the ${roomWord(room)} at its top tier.`,
    forWhat: FINISH_ORDER.map(k => { const e = touchOf(room, k).eff; return e[0].toUpperCase() + e.slice(1); }).join('. ') + '.',
    how: 'Open the room on HALL, BUILD once it is fully built and buy each touch; it is up in four to six days.', page: 'prosperity'}])));
/* the touches up, for the views' caches ('t2': each room's own pieces since the owner's word of 12 Dec, so a cache from before
   is never taken for them) */
export const finishKey = g => { const R = ((g && g.livery) || {}).rooms || {}; return 't2:' + Object.keys(R).sort().map(r => r + FINISH_ORDER.map(k => finishOn(g, r, k) ? 1 : 0).join('')).join(','); };
/* the banner's design (iq-m5-066e; the user, 1 Nov): a division of the field and an emblem, chosen for nothing and changed
   any time on the Guild screen (view/bannersheet.js); the colours stay the livery's (bought above). Cosmetic: nothing in
   the simulation reads it, no dice. g.heraldry = {div, em}; drawn by view/bannerart.js */
export function setHeraldry(g, div, em){ const H = heraldryOf(g); if (div && HERALDRY_DIVS.includes(div)) H.div = div; if (em && HERALDRY_EMS.includes(em)) H.em = em; g.heraldry = H; return H; }
/* the Unending's marks (R10 U8): the star once the guild has reached floor 10 of the Spire, the root-knot floor 10 of the Roots; added or taken off on the banner designer */
export const markOpen = (g, m) => { const R = ((g && g.realm && g.realm.unending) || {}).records || {}, way = m === 'star' ? 'spire' : 'roots'; return ((R[way] || {}).you || {}).floor >= 10; };
export function setMark(g, m, on){ if (!markOpen(g, m)) return 'The mark is earned at floor 10 of ' + (m === 'star' ? 'the Spire.' : 'the Roots.'); const H = heraldryOf(g), L = new Set(H.marks || []); if (on) L.add(m); else L.delete(m); g.heraldry = Object.assign({div: H.div, em: H.em}, L.size ? {marks: [...L]} : {}); return null; }
/* the livery's state for the views' caches (the banner's design too) */
export const liveryKey = g => { const L = (g && g.livery) || {}; return guildCols(g).join('') + ':' + DECOR_ORDER.map(k => decorOn(g, k) ? 1 : 0).join('') + ':' + heraldryKey(g) + ':' + finishKey(g); };
