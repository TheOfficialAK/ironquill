/* Livery and decor (Treasury II, H4, iq-m5-046; the spec docs/m5-treasury-spec.md). Purely for looks: the guild's colours
   (eight heraldic pairs) and five pieces of decor for the Guild Quarter and the Company. From rank D. New colours are
   sewn in a few days (the hall's banners, the chapter houses' and the wings', the guild's pennants and labels on the
   realm map); decor is put up by the household and the hall's carpenters:
     lanes     banners down the lanes;        flowers   flower beds along the lanes and before the great hall;
     lamps     lamps along every lane;        cases     trophy cases in the trophy hall (once it stands);
     standard  the Company's own standard, carried by its leader on the realm map.
   Nothing in the simulation reads any of it: the views draw it (view/hallmap.js, view/buildart.js, view/realmmap.js).
   State: g.livery = {cols: [c1, c2] | null, pend: {cols, ready}, decor: {id: {start, ready, by}}}. No dice. */
import { whole } from './numfmt.js';
import { HOUR } from './realm.js';
import { trePrice, trePay, treFeed, treNote, stewardMay, stewardActed, treOpen } from './treasury.js';
import { themeLivery } from './themes.js';      // a themed season's colours (M6.4)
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
   bought as decor and only for the look: a great woven arras of the guild's deeds, a stained rose window, a carved door.
   Put up by the hall's carpenters and glaziers in a few days, hung on the room's back walls (view/hallrooms.js
   hangWalls, the wall pieces wd_arras, wd_rose, wd_carveddoor in view/walldeco.js). Nothing in the simulation reads it.
   State: g.livery.rooms = {room: {piece: {start, ready, by}}} */
export const FINISH = {
  arras: {name: 'A woven arras', base: 30000, days: 6, piece: 'wd_arras', what: 'A great arras three panels wide, woven with the guild\'s arms and a scene of its deeds.'},
  rose: {name: 'A stained rose window', base: 26000, days: 5, piece: 'wd_rose', what: 'A round window of coloured glass in the guild\'s colours, set in carved stone.'},
  door: {name: 'A carved door', base: 22000, days: 4, piece: 'wd_carveddoor', what: 'An oak door into the room\'s back chamber, carved with knotwork and the guild\'s quill.'}};
export const FINISH_ORDER = ['arras', 'rose', 'door'];
const ROOM_WORD = {yard: 'training yard', maproom: 'Map Room', trophy: 'trophy hall', barracks: 'barracks', armoury: 'armoury'};
/* the rooms that take finishing touches; the vault and the lodgings keep plain walls */
export const FINISH_ROOMS = ['tavern', 'chapel', 'trophy', 'archive', 'forge', 'armoury', 'infirmary', 'barracks', 'yard', 'maproom'];
const roomsOf = g => { const L = fixLivery(g); return L.rooms || (L.rooms = {}); };
export const finishOn = (g, room, k) => { const q = ((((g && g.livery) || {}).rooms || {})[room] || {})[k]; return !!(q && q.ready <= nowHour(g)); };
/* the pieces up in a room now, in their order (view/hallrooms.js reads it) */
export const finishesOf = (g, room) => FINISH_ORDER.filter(k => finishOn(g, room, k)).map(k => FINISH[k].piece);
export const finishCost = (g, k) => trePrice(g, FINISH[k].base, 1, 1000);
export function whyNotFinish(g, room, k, maxT){
  if (!treOpen(g, 'livery')) return 'Livery and decor wait for rank D.'; const F = FINISH[k]; if (!F) return 'No such thing.';
  if (!FINISH_ROOMS.includes(room)) return 'This room keeps plain walls.'; if (((g.rooms || {})[room] || 0) < maxT) return 'Finishing touches come once the room is built to its top tier.';
  if ((roomsOf(g)[room] || {})[k]) return 'It is up already.'; if ((g.gold || 0) < finishCost(g, k)) return 'Not enough gold.'; return null;
}
export function buyFinish(g, room, k, by, maxT){
  const why = whyNotFinish(g, room, k, maxT); if (why) return why; const F = FINISH[k], cost = finishCost(g, k), H = nowHour(g), R = roomsOf(g);
  trePay(g, cost, 'livery', `${F.name} for the ${ROOM_WORD[room] || room}`); (R[room] || (R[room] = {}))[k] = {start: H, ready: H + F.days*24, by};
  treFeed(g, `${by === 'steward' ? 'The Steward orders' : 'The guild orders'} ${F.name.replace(/^A /, 'a ')} for the ${ROOM_WORD[room] || room}: ${money(cost)} gold; up in about ${F.days} days.`, {good: true});
  return null;
}
/* the Steward (Build), once every piece of decor is up: one finishing touch at a time, in the rooms' order */
function stewardFinish(g, MAXT){
  for (const room of FINISH_ROOMS) for (const k of FINISH_ORDER){ const why = whyNotFinish(g, room, k, MAXT(room)); if (why && why !== 'Not enough gold.') continue;
    if (!stewardMay(g, 'livery', finishCost(g, k))) return false; if (buyFinish(g, room, k, 'steward', MAXT(room))) return false; stewardActed(g); return true; }
  return false; }
export const FINISH_TIPS = {
  roomFinish: {title: 'Finishing touches', what: 'A room built to its top tier takes no tier more, but can be finished: a woven arras of the guild\'s deeds, a stained rose window, a carved door, each hung on its back walls.', forWhat: 'For the look only: nothing in play changes.',
    how: 'Open the room on HALL, BUILD and buy a piece once it is fully built (rank D, through the Treasury\'s livery); under the Build Purse the Steward adds them once the lanes\' decor is up.', page: 'prosperity'}};
export const finishKey = g => { const R = ((g && g.livery) || {}).rooms || {}; return Object.keys(R).sort().map(r => r + FINISH_ORDER.map(k => finishOn(g, r, k) ? 1 : 0).join('')).join(','); };
/* the banner's design (iq-m5-066e; the user, 1 Nov): a division of the field and an emblem, chosen for nothing and changed
   any time on the Guild screen (view/bannersheet.js); the colours stay the livery's (bought above). Cosmetic: nothing in
   the simulation reads it, no dice. g.heraldry = {div, em}; drawn by view/bannerart.js */
export function setHeraldry(g, div, em){ const H = heraldryOf(g); if (div && HERALDRY_DIVS.includes(div)) H.div = div; if (em && HERALDRY_EMS.includes(em)) H.em = em; g.heraldry = H; return H; }
/* the Unending's marks (R10 U8): the star once the guild has reached floor 10 of the Spire, the root-knot floor 10 of the Roots; added or taken off on the banner designer */
export const markOpen = (g, m) => { const R = ((g && g.realm && g.realm.unending) || {}).records || {}, way = m === 'star' ? 'spire' : 'roots'; return ((R[way] || {}).you || {}).floor >= 10; };
export function setMark(g, m, on){ if (!markOpen(g, m)) return 'The mark is earned at floor 10 of ' + (m === 'star' ? 'the Spire.' : 'the Roots.'); const H = heraldryOf(g), L = new Set(H.marks || []); if (on) L.add(m); else L.delete(m); g.heraldry = Object.assign({div: H.div, em: H.em}, L.size ? {marks: [...L]} : {}); return null; }
/* the livery's state for the views' caches (the banner's design too) */
export const liveryKey = g => { const L = (g && g.livery) || {}; return guildCols(g).join('') + ':' + DECOR_ORDER.map(k => decorOn(g, k) ? 1 : 0).join('') + ':' + heraldryKey(g) + ':' + finishKey(g); };
