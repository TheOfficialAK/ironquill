/* The Pilgrims' Way (iq-m5-116; round 7, the user: "the Pilgrims' Way stamp added when the Way is built";
   docs/m5-places-ideas.json pilgrims-way). A chain of seven temples and shrines across the five regions, each with its own
   saint. A pious hero, or one of the Company's clerics or paladins, has a pilgrim's scrip stamped at each when they pray,
   keep vigil, confess, tend the sick, seek a blessing or stand at the graves there (the life engine's own faith acts, so
   it never changes where the Company goes; the Steward does not steer for it). The whole Way earns the Pilgrim's Badge,
   once a hero: their resting mood a little higher for good (sim/people.js restingMood), and the badge on their page.
   Small and capped by design: nothing here touches a fight. State on the hero: h.scrip = {stamps: [place ids], badge: day} */
import { placeById } from './world.js';
import { dayNo } from './realm.js';
import { hasTrait } from './people.js';
import { saintOf } from './places.js';      // a village's own saint, whose wake it keeps (iq-m5-216)

export const WAY = [
  {place: 'highmoor', saint: 'Saint Aldhelm of the Dawn', at: 'the Cathedral of Dawn'},
  {place: 'town', saint: 'Saint Orra of the Grey', at: 'the temple of Greywater'},
  {place: 'millbrook', saint: 'Saint Wenna of the Mill', at: 'the wayside shrine at Millbrook'},
  {place: 'gullhaven', saint: 'Saint Brannoc of the Gulls', at: 'the cliff shrine at Gullhaven'},
  {place: 'reedmarsh', saint: 'Saint Ewyn of the Reeds', at: 'the stilt temple of Reedmarsh'},
  {place: 'cinderhold', saint: 'Saint Kett the Smith', at: 'the temple of Cinderhold'},
  {place: 'hrimgard', saint: 'Saint Hild of the Snows', at: 'the temple of Hrimgard'}];
export const PILGRIM = {acts: new Set(['pray', 'vigil', 'confess', 'tend', 'blessing', 'graves']), mood: .03, wake: .03};      // (wake: a wake mark's lift that day, iq-m5-216)
export const pilgrimOf = (h, cls) => !!h && (hasTrait(h, 'pious') || /^(cleric|paladin)$/.test(cls || h.cls) || !!(h.scrip && h.scrip.stamps && h.scrip.stamps.length));
export const wayAt = place => WAY.find(w => w.place === place) || null;
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };

/* a village wake (iq-m5-216, the history audit: "the Pilgrims' stamp at a village wake"; sim/pastimes.js wake, the life
   engine's 'wake' activity): a hero on the Way who walks in the saint's procession to the village shrine has the scrip
   marked with that saint's wake mark, once a village. Where the village is itself a station of the Way (Millbrook,
   Gullhaven), the procession to its shrine is an act of faith there and counts as that station's stamp. Elsewhere the
   wake mark is a lesser mark: it never stands for a station (the Pilgrim's Badge still wants all seven), but it lifts the
   hero's spirits that day (PILGRIM.wake) and the scrip carries it (h.scrip.wakes [{place, saint, day}]) */
export function wakeMark(g, h, name, place){
  if (!h || !pilgrimOf(h)) return null; const P = placeById(place); if (!P || P.kind !== 'village') return null;
  const S = h.scrip || (h.scrip = {stamps: []}), W = wayAt(place);
  if (W && !S.badge && !S.stamps.includes(place)) return pilgrimStamp(g, h, name, 'pray', place);
  const wakes = S.wakes || (S.wakes = []); if (wakes.some(q => q.place === place)) return null;
  const saint = saintOf(P); wakes.push({place, saint, day: dayNo(g)}); h.mood = Math.max(-1, Math.min(1, (h.mood || 0) + PILGRIM.wake));
  feed(g, `${name}'s pilgrim's scrip takes ${saint}'s wake mark at ${P.name}: a lesser mark than a station's, but one walked in the saint's own procession.`); return 'wake'; }
/* a hero's act of faith done (sim/life.js finish): a stamp on their scrip if this is a station of the Way they lack (a
   village wake's procession: wakeMark) */
export function pilgrimStamp(g, h, name, act, place){
  if (act === 'wake') return wakeMark(g, h, name, place);
  if (!h || !PILGRIM.acts.has(act) || !pilgrimOf(h)) return null; const W = wayAt(place); if (!W) return null;
  const S = h.scrip || (h.scrip = {stamps: []}); if (S.badge || S.stamps.includes(place)) return null;
  S.stamps.push(place); const first = name.split(' ')[0];
  if (S.stamps.length >= WAY.length){ S.badge = dayNo(g);
    feed(g, `${name}'s scrip takes its last stamp, ${W.saint}'s, at ${W.at}: the whole Pilgrims' Way is walked, and ${first} wears the Pilgrim's Badge from today.`, {good: true}); return 'badge'; }
  feed(g, `${name} has a pilgrim's scrip stamped with ${W.saint}'s mark at ${W.at}.`); return 'stamp'; }
/* the badge's lift to a hero's resting mood (sim/people.js restingMood) */
export const pilgrimMood = h => h && h.scrip && h.scrip.badge ? PILGRIM.mood : 0;
/* the scrip in words for the hero's page: the saints stamped by name (the Way is a known chain of seven shrines, named on
   its handbook page), or null */
export function scripLine(h){ const S = h && h.scrip; if (!S || !(S.stamps.length || (S.wakes && S.wakes.length))) return null;
  const and = P => P.length > 1 ? P.slice(0, -1).join(', ') + ' and ' + P[P.length - 1] : P[0], W = (S.wakes || []).map(q => (placeById(q.place) || {name: q.place}).name);
  const wk = W.length ? ` Wake marks from ${and(W)}.` : '';      // (a village wake's lesser marks, iq-m5-216)
  if (S.badge) return `Pilgrim's Badge: the whole Way walked.${wk}`;
  const P = S.stamps.map(id => (placeById(id) || {name: id}).name); return P.length ? `Pilgrim's scrip: stamped at ${and(P)}.${wk}` : `Pilgrim's scrip:${wk}`; }
export const PILGRIM_TIPS = {pilgrimsway: {title: 'The Pilgrims\' Way', what: 'Seven temples and shrines, each with its saint: Highmoor\'s cathedral, the temples of Greywater, Reedmarsh, Cinderhold and Hrimgard, the shrines at Millbrook and Gullhaven.',
  forWhat: 'A pious hero, a cleric or a paladin has a pilgrim\'s scrip stamped at each; the whole Way earns the Pilgrim\'s Badge, which lifts their resting mood for good.',
  how: 'Nothing to buy: stay in those towns and such a hero prays, keeps vigil or seeks a blessing there on their own, and the scrip is stamped. It shows on the hero\'s page.'},
  wakeMark: {title: 'A wake mark', what: 'A village wake\'s mark on a pilgrim\'s scrip: a hero on the Way who walks in the saint\'s procession has it marked, once a village. At Millbrook and Gullhaven, stations of the Way, the procession counts as that station\'s stamp.',
    forWhat: 'Elsewhere it is a lesser mark: it lifts the hero\'s spirits that day and stays on the scrip, but the Pilgrim\'s Badge still wants all seven stations.',
    how: 'Be in a village on its saint\'s day (its wake) with a pious hero, a cleric or a paladin in the Company: they walk the procession on their own. The marks show on the hero\'s page with the scrip.'}};
