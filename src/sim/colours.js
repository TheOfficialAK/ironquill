/* Renown made visible (L1A, signed off by the user 28 Nov; iq-m5-345). The higher the guild's rank and a town's regard,
   the more its colours show there, and the more people read them:
     seen      the guild's recognition: by rank (none at F and E, a fifth at D, all of it at S), lifted a little by the
               Quarter's decor (each piece put up three in a hundred, five pieces at most), and reset by new colours: the
               day new banners are hung the realm knows them three tenths as well, back to whole over six weeks; the old
               blue and gold of a guild that never changed them are known in full
     show      in a town: the recognition by the town's standing (Strangers nothing, Known a quarter, Friends a half,
               Freemen four fifths, Heroes all of it); the views draw it (favours worn by townsfolk, banners over the
               guild's works, children in the guild's colours at a feast; view/guildlivery.js)
   What it does, each small and capped, never XP or renown:
     price     heroes in livery haggle better: at most 3 in a hundred off in a town that shows the colours in full
               (sim/services.js priceK)
     admirer   where the colours show well (a quarter or more), now and then one more recruit at the tavern who has
               come for the guild itself: loyal, a little sharper, a little happier on joining (sim/services.js recruitsAt)
     road      bandits, highwaymen and pirates read the colours: a famous guild is set upon a fifth less at most; a guild
               other guilds hate (the share of them that count it a Rival or Nemesis) is blocked on the road up to a third
               more by them (sim/events.js weightOf)
     home      the decor in the Quarter lifts the resting mood at home a little (a hundredth a piece, four at most), half
               of it while a raid's marks are on it, until mended (sim/hall.js; the marks are the raid's aftermath,
               g.realm.raids.after)
   Read only: nothing here writes the save (livery.js stamps g.livery.since when new colours are hung). No dice. */
import { rankIndex } from './ranks.js';
import { stepAt } from './places.js';

export const COLOURS = {rankFrom: 1, rankSpan: 5, decor: .03, decorMax: 5, newK: .3, learnDays: 42, show: [0, .25, .5, .8, 1],
  price: .03, admire: {at: .25, p: .55, acumen: .04}, road: {famous: .2, hated: .33, bandits: ['ambush', 'highwayman', 'banditcamp', 'pirates', 'rivalblock']},
  home: {per: .01, max: .04, marred: .5}};
const HOUR_S = 75, DAY_S = 1800;      /* (the realm's clock: an hour 75 s, a day 1,800 s; sim/realm.js) */
const nowHour = g => Math.floor(((g && g.clock) || 0) / HOUR_S);
/* the pieces of the Quarter's decor put up and ready (sim/livery.js DECOR; read here without its Treasury imports) */
export const decorCount = g => { const D = ((g && g.livery) || {}).decor || {}, H = nowHour(g); let n = 0; for (const k of Object.keys(D)) if (D[k] && D[k].ready <= H) n++; return Math.min(COLOURS.decorMax, n); };
/* how well the realm knows the guild's present colours: 1 for colours never changed, else from newK back to 1 over learnDays */
export function knownK(g){ const L = (g && g.livery) || {}; if (!L.cols || L.since == null) return 1;
  const days = Math.max(0, (nowHour(g) - L.since)/24); return Math.min(1, COLOURS.newK + (1 - COLOURS.newK)*days/COLOURS.learnDays); }
/* the guild's recognition, 0 to 1 */
export function seen(g){ if (!g || !g.realm) return 0; const ri = rankIndex(g.realm.rank || 'F'); const rk = Math.max(0, Math.min(1, (ri - COLOURS.rankFrom)/COLOURS.rankSpan)); if (!rk) return 0;
  return Math.min(1, rk*(1 + COLOURS.decor*decorCount(g))*knownK(g)); }
/* how much the colours show in a town, 0 to 1 */
export function show(g, placeId){ const s = seen(g); if (!s) return 0; let st = 0; try { st = stepAt(g, placeId); } catch (e) { st = 0; } return s*(COLOURS.show[st] || 0); }
/* the haggle: a price multiplier in a town (1 down to 0.97) */
export const colourPrice = (g, placeId) => 1 - COLOURS.price*show(g, placeId);
/* the road: a danger's weight multiplier by the colours (a famous guild set upon less, a hated one blocked more) */
export function hatedShare(g){ const L = ((g && g.realm && g.realm.rivals && g.realm.rivals.list) || []).filter(q => q.alive !== false); if (!L.length) return 0; return L.filter(q => (q.stand || 0) < -20).length/L.length; }
export function colourRoadK(g, e){ if (!e || !e.danger || !COLOURS.road.bandits.includes(e.id)) return 1; const s = seen(g); let k = 1 - COLOURS.road.famous*s;
  if (e.id === 'rivalblock') k *= 1 + COLOURS.road.hated*hatedShare(g); return k; }
/* a raid's marks on the livery, until mended (the aftermath of sim/vault.js settleRaid) */
export const marred = g => { const A = g && g.realm && g.realm.raids && g.realm.raids.after; return !!(A && ((g.clock || 0) < A.until)); };
/* the decor's lift to the resting mood at home */
export const homeLift = g => { const n = decorCount(g); if (!n) return 0; const v = Math.min(COLOURS.home.max, n*COLOURS.home.per); return marred(g) ? v*COLOURS.home.marred : v; };
/* an admirer comes to a tavern where the colours show: the chance from the town's show, decided from its own stream (r) */
export const admirerHere = (g, placeId, r) => { const s = show(g, placeId); return s >= COLOURS.admire.at && r() < s*COLOURS.admire.p; };
/* the words for a town's sheet and the tips */
export function showWord(v){ return v >= .75 ? 'Everyone here knows the guild\'s colours' : v >= .45 ? 'The guild\'s colours are well known here' : v >= .2 ? 'Some here know the guild\'s colours' : v > 0 ? 'A few here know the guild\'s colours' : 'Nobody here knows the guild\'s colours yet'; }
export function seenLine(g){ const s = seen(g), k = knownK(g); if (!s) return k < 1 ? 'New colours: the realm is still learning them.' : 'The guild is not known by its colours yet (from rank D).';
  return (k < .99 ? 'The realm is still learning the new colours. ' : '') + `Known by its colours: ${Math.round(s*100)} in a hundred.`; }
export const daysKnown = g => { const L = (g && g.livery) || {}; return L.since == null ? null : Math.max(0, Math.floor((nowHour(g) - L.since)/24)); };
export { DAY_S };
/* the tips (view/tips.js addTips) */
export const COLOUR_TIPS = {
  colours: {title: 'The guild\'s colours', what: 'How well the realm knows the guild by its colours: by its rank (from rank D), and in each town by the town\'s standing. Townsfolk wear the guild\'s favour, banners fly over its works, children wear its colours at a feast.',
    forWhat: 'Small and capped: heroes in livery haggle a little better (up to 3 in a hundred), an admirer now and then comes to the tavern to join, bandits and highwaymen set upon a famous guild less, and guilds that hate it block its road more. Never XP or renown.',
    how: 'Rise in rank and raise a town\'s standing. The Quarter\'s decor (TREASURY, HOLDINGS, LIVERY AND DECOR) helps a little. New colours start almost unknown and are learnt again over about six weeks, so change them only if you mean it.', page: 'tre-holdings'},
  colourAdmirer: {title: 'Come for the guild', what: 'A recruit who came to the tavern because of the guild\'s colours: loyal, a little sharper, glad to join.',
    forWhat: 'One more face at the tavern where the colours are well known; hired like any other.', how: 'Seen where the guild\'s colours show a quarter or more: a town that thinks well of a guild of good rank.', page: 'tre-holdings'},
  colourMarks: {title: 'A raid\'s marks', what: 'Banners torn, shields hacked and the gate\'s flag slashed after raiders came to the hall.',
    forWhat: 'While the marks are up the decor lifts spirits at home half as much.', how: 'The household and the masons mend them within a day or two of the raid; nothing to do but wait.', page: 'tre-holdings'}};
