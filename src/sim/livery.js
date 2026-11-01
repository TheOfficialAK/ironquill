/* Livery and decor (Treasury II, H4, iq-m5-046; the spec docs/m5-treasury-spec.md). Purely for looks: the guild's colours
   (eight heraldic pairs) and five pieces of decor for the Guild Quarter and the Company. From rank D. New colours are
   sewn in a few days (the hall's banners, the chapter houses' and the wings', the guild's pennants and labels on the
   realm map); decor is put up by the household and the hall's carpenters:
     lanes     banners down the lanes;        flowers   flower beds along the lanes and before the great hall;
     lamps     lamps along every lane;        cases     trophy cases in the trophy hall (once it stands);
     standard  the Company's own standard, carried by its leader on the realm map.
   Nothing in the simulation reads any of it: the views draw it (view/hallmap.js, view/buildart.js, view/realmmap.js).
   State: g.livery = {cols: [c1, c2] | null, pend: {cols, ready}, decor: {id: {start, ready, by}}}. No dice. */
import { HOUR } from './realm.js';
import { trePrice, trePay, treFeed, treNote, stewardMay, stewardActed, treOpen } from './treasury.js';

export const LIVERY = [
  {id: 'blue', name: 'Blue and gold', cols: ['#1e2a5a', '#e8b04a']}, {id: 'crimson', name: 'Crimson and silver', cols: ['#7a1e24', '#d8dce4']},
  {id: 'green', name: 'Green and gold', cols: ['#24502c', '#e8c860']}, {id: 'black', name: 'Black and gold', cols: ['#1c1a22', '#e0b040']},
  {id: 'purple', name: 'Purple and silver', cols: ['#4a2a6a', '#d0d0dc']}, {id: 'white', name: 'White and red', cols: ['#e8e4dc', '#a02828']},
  {id: 'ember', name: 'Sable and ember', cols: ['#2a2420', '#e06a2a']}, {id: 'sky', name: 'Sky and white', cols: ['#3a6aa0', '#f0f0f0']}];
export const DECOR = {
  lanes: {name: 'Banners down the lanes', base: 20000, days: 3, what: 'The guild\'s banners on poles down both sides of the lanes.'},
  flowers: {name: 'Flower beds', base: 25000, days: 5, what: 'Beds of flowers along the lanes and before the great hall.'},
  lamps: {name: 'Lamps along the lanes', base: 25000, days: 4, what: 'Iron lamps down every lane, lit at dusk.'},
  cases: {name: 'Trophy cases', base: 30000, days: 6, what: 'Glass-fronted cases in the trophy hall for the smaller prizes.', needs: 'trophy'},
  standard: {name: 'The Company\'s standard', base: 40000, days: 5, what: 'A standard in the guild\'s colours, carried by the Company\'s leader wherever it goes.'}};
export const LIVERY_TUNE = {cols: 12000, colsDays: 3};
const nowHour = g => Math.floor((g.clock || 0) / HOUR);
const money = v => Math.round(v).toLocaleString('en');
export const fixLivery = g => { const L = g.livery || (g.livery = {}); if (L.cols === undefined) L.cols = null; if (!L.decor) L.decor = {}; if (L.pend === undefined) L.pend = null; return L; };
/* the guild's colours now (the old blue and gold until new ones are sewn) */
export const guildCols = g => { const L = (g && g.livery) || {}; return L.cols || LIVERY[0].cols; };
export const liveryName = g => (LIVERY.find(q => q.cols.join() === guildCols(g).join()) || LIVERY[0]).name;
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
  if (!treOpen(g, 'livery')) return 'Livery and decor wait for rank D.'; const C = LIVERY.find(q => q.id === id); if (!C) return 'No such colours.';
  const L = fixLivery(g); if (guildCols(g).join() === C.cols.join() && !L.pend) return 'Those are the guild\'s colours already.'; if (L.pend) return 'New banners are being sewn already.';
  if ((g.gold || 0) < coloursCost(g)) return 'Not enough gold.'; return null;
}
/* new colours: sewn in a few days, then everywhere the guild goes */
export function setColours(g, id, by){
  const why = whyNotColours(g, id); if (why) return why; const C = LIVERY.find(q => q.id === id), cost = coloursCost(g);
  trePay(g, cost, 'livery', `New colours: ${C.name.toLowerCase()}`); fixLivery(g).pend = {cols: C.cols.slice(), ready: nowHour(g) + LIVERY_TUNE.colsDays*24, name: C.name};
  treFeed(g, `The guild takes new colours, ${C.name.toLowerCase()}: ${money(cost)} gold for banners, pennants and tabards, sewn in about ${LIVERY_TUNE.colsDays} days.`, {good: true});
  return null;
}
/* each hour: new colours hung once sewn */
export function liveryHour(g){
  const L = g.livery; if (!L || !L.pend || nowHour(g) < L.pend.ready) return;
  L.cols = L.pend.cols; treFeed(g, `The new banners are up: the guild flies ${L.pend.name.toLowerCase()} from the hall's roofs and on the road.`, {good: true}); treNote(g, 'livery', `New colours: ${L.pend.name.toLowerCase()}`); L.pend = null;
}
/* the Steward (Build): decor in its order (never the colours: those are the player's to choose) */
export const DECOR_ORDER = ['lanes', 'flowers', 'lamps', 'cases', 'standard'];
export function stewardLivery(g){
  if (!treOpen(g, 'livery')) return false; const id = DECOR_ORDER.find(k => !whyNotDecor(g, k) || (whyNotDecor(g, k) === 'Not enough gold.')); if (!id) return false;
  if (!stewardMay(g, 'livery', decorCost(g, id))) return false; if (buyDecor(g, id, 'steward')) return false; stewardActed(g); return true;
}
/* the banner's design (iq-m5-066e; the user, 1 Nov): a division of the field and an emblem, chosen for nothing and changed
   any time on the Guild screen (view/bannersheet.js); the colours stay the livery's (bought above). Cosmetic: nothing in
   the simulation reads it, no dice. g.heraldry = {div, em}; drawn by view/bannerart.js */
export const HERALDRY_DEFAULT = {div: 'plain', em: 'quill'};
export const HERALDRY_DIVS = ['plain', 'pale', 'fess', 'quarterly', 'bend', 'chevron', 'saltire', 'bordure'];
export const HERALDRY_EMS = ['none', 'quill', 'sword', 'tower', 'stag', 'wolf', 'sun', 'crown', 'key', 'anvil', 'tree', 'raven', 'rose'];
export const heraldryOf = g => { const H = (g && g.heraldry) || {}; return {div: HERALDRY_DIVS.includes(H.div) ? H.div : HERALDRY_DEFAULT.div, em: HERALDRY_EMS.includes(H.em) ? H.em : HERALDRY_DEFAULT.em}; };
export const heraldryKey = g => { const H = heraldryOf(g); return H.div + '/' + H.em; };
export function setHeraldry(g, div, em){ const H = heraldryOf(g); if (div && HERALDRY_DIVS.includes(div)) H.div = div; if (em && HERALDRY_EMS.includes(em)) H.em = em; g.heraldry = H; return H; }
/* the livery's state for the views' caches (the banner's design too) */
export const liveryKey = g => { const L = (g && g.livery) || {}; return guildCols(g).join('') + ':' + DECOR_ORDER.map(k => decorOn(g, k) ? 1 : 0).join('') + ':' + heraldryKey(g); };
