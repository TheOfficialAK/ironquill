/* Town works that matter (iq-m5-341, the user's T1A and T2A, signed off 28 Nov).

   T1A Prosperity. Every work the guild finishes in a town adds to its prosperity (PROSPER.pts by kind), and the town
   climbs in steps you can see: as it was, Thriving, Prosperous, Flourishing (PROSPER.steps). At each step it grows (more
   people about its streets and stalls on its square, a new quarter of homes laid out at an edge by the World Builder:
   view/citymap.js growTown, src/world/grow.js), its shops stock a rarity higher (sim/services.js shelf), its tavern offers
   better recruits (recruitsAt), and a service it lacked opens in a building of its own (src/world/works.js p_*, sim/works.js
   worksServices), which stays open for good once opened (the user, 29 Nov). It slides back: burned by the Ashen Cult (PROSPER.burn points, and a step down while it lies scorched),
   or neglected (no Company stay and no new work for PROSPER.neglect days: a point lost every PROSPER.slip days after);
   cared for again, it wins its points back slowly (one every PROSPER.mend days). Nothing here pays gold or renown: the
   Treasury's caps and the three-month road are untouched.

   T2A Works with a purpose, each one you can watch doing it (the hooks are where the thing happens):
     watchtower  its beacon is lit a night early when the Cult means to fall on the town (sim/cultwarn.js), and its watch
                 fights beside the Company there (sim/changes.js cultRaids: fewer hurt)
     gatehouse   shuts and holds: a raid that falls on the town anyway burns less, and the town is half as long rebuilding
                 (sim/works.js afterRaid)
     chapel      its priest tends the Company's wounded while it stays in the town (here, chapelHour: a light wound mends
                 half as fast again)
     markethall  travelling merchants bring rare stock to its market (sim/services.js shelf: two pieces a rarity up)
     crafthall   its masters take on the guild's forge orders (sim/forge.js forgeTick: a tenth quicker a hall, two at most)
     monument    the guild's statue raises the town's regard every week (here, prosperityDay)
     waystation  an inn the guild raised on a road (sim/roads.js): the Company rests there instead of camping under the
                 hedge (here, innHour: a little mood, a light wound eased), once a journey

   State: g.life.places[id].pros = {lost, step, svcs: [], slip, mend, said}; read by src/world/works.js worksOf and
   sim/workuse.js. Deterministic, no dice; time away runs it the same way (sim/treasuryhub.js). */
import { HOUR, DAY, dayNo } from './realm.js';
import { placeById } from './world.js';
import { addRegard } from './places.js';
import { treFeed } from './treasury.js';
import { PROSPER_OPENS } from '../world/works.js';
import { prosperStep, workDone, PROSPER_PTS, PROSPER_BURN, prosperPoints } from './workuse.js';
import { roadSafe } from './roads.js';
import { fixCompany } from './company.js';
import { partyAt } from './trip.js';

export const PROSPER = {
  pts: PROSPER_PTS,
  steps: [0, 3, 6, 10],      // the points each step wants
  names: ['as it was', 'Thriving', 'Prosperous', 'Flourishing'],
  burn: PROSPER_BURN, neglect: 60, slip: 30, mend: 10,
  shelf: 1, recruitLv: 1, recruitAcumen: .03,      // a step's shops and tavern (sim/services.js)
  statue: 2,      // regard a week by the guild's statue
  chapel: .5, chapelGrave: 24,      // a priest's hours mended a hour, on wounds of under a day
  inn: {mood: .04, mend: 2}};

const recOf = (g, id) => { const L = g.life || (g.life = {}), P = L.places || (L.places = {}); return P[id] || (P[id] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1}); };
const prosOf = rec => rec.pros || (rec.pros = {lost: 0, step: 0, svcs: [], slip: 0, mend: 0});
const nowHour = g => Math.floor((g.clock || 0)/HOUR);
/* the works' points in a place (finished ones) */
export { prosperPoints };
const stepFor = pts => { let s = 0; for (let k = 0; k < PROSPER.steps.length; k++) if (pts >= PROSPER.steps[k]) s = k; return s; };
const scorchedNow = (g, id) => { const r = g.life && g.life.places && g.life.places[id]; return !!(r && r.scorched && !(r.rebuilt && r.rebuilt >= (r.raidedAt || 0))); };
/* what the town has now, for the sheets: {step, name, pts, next, lost, svcs, scorched} */
export function prosperityOf(g, placeId){ const rec = ((g.life && g.life.places) || {})[placeId], p = rec && rec.pros, pts = prosperPoints(g, placeId), lost = p ? p.lost | 0 : 0, step = prosperStep(g, placeId);
  return {step, name: PROSPER.names[step], pts: Math.max(0, pts - lost), next: step + 1 < PROSPER.steps.length ? PROSPER.steps[step + 1] : null, lost, svcs: (p && p.svcs || []).slice(), scorched: scorchedNow(g, placeId)}; }
/* the next service the town lacks, in order (sim/world.js services, the chapel's healer counted) */
function nextService(g, P, had){ const have = new Set(P.services.concat(had)); if (workDone(g, P.id, 'chapel')) have.add('temple');
  return PROSPER_OPENS.find(s => !have.has(s)) || null; }
/* each day (sim/treasuryhub.js treasuryDay): every town with the guild's works climbs or slides */
export function prosperityDay(g){
  const R = g.realm; if (!R || !R.works) return; const H = nowHour(g), day = dayNo(g);
  for (const id of Object.keys(R.works)){ const P = placeById(id); if (!P || P.dyn) continue;
    const pts = prosperPoints(g, id), rec = recOf(g, id); if (!pts && !rec.pros) continue; const p = prosOf(rec);
    // cared for: the Company stayed or a work was finished within PROSPER.neglect days
    const lastWork = Math.max(-1e9, ...R.works[id].filter(w => w && w.done != null).map(w => w.done)), care = Math.max(rec.last != null ? rec.last : -1e9, lastWork), cared = H - care <= PROSPER.neglect*24, burnt = scorchedNow(g, id);
    if (!cared){ p.mend = 0; if (++p.slip >= PROSPER.slip){ p.slip = 0; if (p.lost < pts) p.lost++; } }
    else { p.slip = 0; if (!burnt && p.lost > 0 && ++p.mend >= PROSPER.mend){ p.mend = 0; p.lost--; } }
    p.lost = Math.max(0, Math.min(pts, p.lost)); let st = stepFor(pts - p.lost); if (burnt) st = Math.max(0, st - 1);
    if (st !== p.step){ const up = st > p.step; p.step = st;
      if (up){ const had = p.svcs.length; while (p.svcs.length < st){ const s = nextService(g, P, p.svcs); if (!s) break; p.svcs.push(s); }
        const opened = p.svcs.length > had ? p.svcs[p.svcs.length - 1] : null; addRegard(rec, 3);      /* (a step won back opens nothing new: its shop never shut) */
        treFeed(g, `${P.name} is ${PROSPER.names[st].toLowerCase()} now, with the works the guild has given it: new families settle at its edge, more stalls trade on its square, its shops stock finer pieces and better hands look for work at its tavern${opened ? `, and ${SVC_WORD[opened] || 'a new shop'} opens its doors` : ''}.`, {good: true}); }
      else treFeed(g, `${P.name} slips back to ${st ? PROSPER.names[st].toLowerCase() : 'what it was'}${burnt ? ', the Cult\'s fires still black on its roofs' : ': nobody from the guild has come by in a long while'}. Its shops stock plainer pieces and its tavern's recruits plainer${p.svcs.length ? `, though ${p.svcs.length > 1 ? 'the shops the guild\'s works opened stay' : 'the shop the guild\'s works opened stays'} open` : ''}.`, {bad: true}); }
    // the guild's statue: the town's regard a little higher every week
    if (day % 7 === 0 && workDone(g, id, 'monument')) addRegard(rec, PROSPER.statue); }
}
const SVC_WORD = {apothecary: 'an apothecary', smithy: 'a smithy', stables: 'stables', jeweller: 'a jeweller', library: 'a reading room', board: 'a notice board'};

/* each hour (sim/treasuryhub.js treasuryHour): the chapel's priest and the waystation's beds */
export function prosperityHour(g){ chapelHour(g); innHour(g); }
const members = g => (fixCompany(g).members || []).filter(n => g.heroes[n]);
function chapelHour(g){ const T = g.realm && g.realm.trip; if (!T || T.phase !== 'home' || !T.place || !workDone(g, T.place, 'chapel')) return; const P = placeById(T.place); if (!P) return;
  const now = g.clock || 0; let any = false;
  for (const n of members(g)){ const h = g.heroes[n], left = (h.injuredUntil || 0) - now; if (left <= 0 || left > PROSPER.chapelGrave*HOUR) continue; h.injuredUntil = Math.max(now, h.injuredUntil - PROSPER.chapel*HOUR); any = true; }
  const rec = recOf(g, T.place), p = prosOf(rec); if (any && p.said !== T.arrived){ p.said = T.arrived; treFeed(g, `The priest of the chapel the guild built in ${P.name} comes to tend the Company's wounded while it stays.`, {good: true}); } }
function innHour(g){ const T = g.realm && g.realm.trip; if (!T || (T.phase !== 'out' && T.phase !== 'back') || !Array.isArray(T.path) || T.innAt === T.start || T.waits) return;
  const at = partyAt(g); if (!at || at.mode !== 'camp') return;
  if (!roadSafe(g, T.path)) return; T.innAt = T.start; const now = g.clock || 0;
  for (const n of members(g)){ const h = g.heroes[n]; h.mood = Math.min(1, (h.mood || 0) + PROSPER.inn.mood); const left = (h.injuredUntil || 0) - now; if (left > 0 && left < 24*HOUR) h.injuredUntil -= Math.min(left, PROSPER.inn.mend*HOUR); }
  treFeed(g, 'The Company sleeps at the guild\'s waystation on the road tonight, in beds and by a fire, instead of under a hedge.', {good: true}); }
export const PROSPER_TIPS = {
  prosperity: {title: 'Prosperity', what: 'How well a town does with the works the guild has given it: as it was, Thriving, Prosperous, Flourishing.', forWhat: 'At each step more people come and more stalls trade, a new quarter of homes grows at its edge, its shops stock a rarity higher, its tavern offers better recruits, and a service it lacked opens, for good.',
    how: 'Fund works on the town\'s WORKS sheet (its card, or the Treasury\'s WORLD tab). Keep the Company calling: burned by the Cult, or left two months with no stay and no new work, it slides back (its stock and recruits poorer, a shop it opened staying open), and climbs again once cared for.', page: 'prosperity'},
  workPurpose: {title: 'What a work does', what: 'Each work the guild builds does a job: a watchtower warns of the Cult, a gatehouse holds, a chapel tends the wounded, a market hall brings rare stock, a craft hall takes forge orders, a statue lifts regard.', forWhat: 'Works that keep paying back in the towns the guild cares for; a waystation on a road gives the Company a bed for the night.',
    how: 'Fund it on the town\'s WORKS sheet (a waystation on the Treasury\'s ROADS); it works from the day it is finished, with nothing more to do.', page: 'prosperity'},
  worksPlaque: {title: 'The guild\'s plaque', what: 'A plaque beside every work the guild pays for, naming «G», in the town\'s own stone or timber; the guild\'s banner flies by its great works.', forWhat: 'So the town knows who gave it.',
    how: 'It goes up with the work when the builders finish; nothing to do.', page: 'prosperity'}};
export { DAY };
