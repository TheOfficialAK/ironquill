/* Monuments (Treasury II, F2, iq-m5-046; the spec docs/m5-treasury-spec.md). The guild raises a statue of the Company in
   the square of a town it saved: one where the Company drove the Ashen Cult off (sim/changes.js, a raid held), one it
   rebuilt with the guild's gold (sim/works.js), or one that counts it among the Heroes of the town (sim/places.js, the
   top step). The town's masons carve it over a fortnight and more: a works record of kind monument, placed by the World
   Builder in the square (src/world/works.js monument: scaffolding, stone and a cart, then the statue on the same spot),
   in person while the Company is there, else by a letter of credit that goes by courier (the town works' own way,
   sim/works.js letterOf). One a town; it is the town's masons' work, so it waits for a work under way there and one
   under way holds the town's works, but it never counts among the town's works (its needs come first). And a founders'
   memorial in the Guild Quarter's square (sim/hallgrid.js), carved by the hall's masons.
   What it gives: regard in that town, the unveiling told in the feed and remarked on by a rival guild on the wall, and a
   little renown inside the Treasury's season cap (sim/treasury.js treRenown). Seen for good.
   State: g.realm.works[place] (kind 'monument', with until, due, begin, cost, by, names); g.realm.tre.memorial =
   {start, until, done, by, cost, names}. One seeded stream (the rival who remarks on it); nothing else rolls dice. */
import { whole } from './numfmt.js';
import { placeById, PLACES } from './world.js';
import { TOWNS } from '../world/towns.js';
import { addWork, finishWork } from '../world/works.js';
import { HOUR, dayNo } from './realm.js';
import { rng, hashSeed } from './rng.js';
import { addRegard, stepAt } from './places.js';
import { trePrice, trePay, treFeed, treNote, treRenown, stewardMay, stewardActed, treOpen, fixTreasury, mayBack, letBe, LET_BE } from './treasury.js';
import { worksIn, underWay, letterOf } from './works.js';
import { fixCompany } from './company.js';
import { rivalSays } from './rivals.js';

export const MONUMENT_TUNE = {base: 45000, days: 16, regard: 10, renown: 6, memorial: {base: 80000, days: 20, renown: 10}};
const SIZE_K = {village: .7, town: 1, stilt: .9, hold: 1.2, mining: 1.3, port: 1.4, capital: 1.7};
const nowHour = g => Math.floor((g.clock || 0) / HOUR);
const money = v => whole(v);
const names = g => (fixCompany(g).members || []).filter(n => g.heroes[n]).slice(0, 4);
const listOf = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || 'the Company';

/* why the guild may raise a statue in a town (it saved it), or null */
export function savedWhy(g, placeId){
  const D = (g.realm && g.realm.dyn) || {};
  if ((D.raids || []).some(q => q.place === placeId && q.held)) return 'The Company drove the Ashen Cult out of it.';
  if (worksIn(g, placeId).some(w => w.kind === 'rebuild' && w.done != null)) return 'The guild rebuilt what the Cult burned.';
  if (stepAt(g, placeId) >= 4) return 'It counts the guild among the Heroes of the town.';
  return null;
}
/* a statue here: the town's record of it (or null) */
export const statueOf = (g, placeId) => worksIn(g, placeId).find(w => w.kind === 'monument') || null;
export const monumentCost = (g, placeId) => trePrice(g, MONUMENT_TUNE.base, SIZE_K[(placeById(placeId) || {}).kind] || 1, 2000);
export const monumentDays = placeId => Math.max(8, Math.round(MONUMENT_TUNE.days*Math.sqrt(SIZE_K[(placeById(placeId) || {}).kind] || 1)));
/* the towns where a statue may go now: [{place, why, cost, days}] (lasting places with room in the square) */
export function monumentPlaces(g){
  if (!treOpen(g, 'monument')) return [];
  return PLACES.filter(P => !P.dyn && TOWNS[P.id] && (TOWNS[P.id].canBuild || []).includes('monument') && !statueOf(g, P.id)).map(P => ({place: P.id, why: savedWhy(g, P.id)})).filter(q => q.why)
    .map(q => Object.assign(q, {cost: monumentCost(g, q.place), days: monumentDays(q.place)}));
}
export function whyNotMonument(g, placeId){
  if (!treOpen(g, 'monument')) return 'Statues wait for rank C.'; if (statueOf(g, placeId)) return 'The guild\'s statue stands here already.';
  if (!savedWhy(g, placeId)) return 'Only a town the Company saved raises its statue.'; if (underWay(g, placeId)) return 'One work at a time: the town\'s masons are busy.';
  if (!(TOWNS[placeId] && (TOWNS[placeId].canBuild || []).includes('monument'))) return 'The square has no room for it.';
  const L = letterOf(g, placeId); if ((g.gold || 0) < monumentCost(g, placeId) + L.fee) return 'Not enough gold.'; return null;
}
/* raise a statue in a town: 'you' or 'steward'; null when begun, else why not */
export function fundMonument(g, placeId, by){
  const why = by === 'steward' && letBe(g, 'monument:' + placeId) ? LET_BE : whyNotMonument(g, placeId); if (why) return why;
  const P = placeById(placeId), cost = monumentCost(g, placeId), L = letterOf(g, placeId), days = monumentDays(placeId);
  if (L.fee) trePay(g, L.fee, 'monument', null);
  trePay(g, cost, 'monument', `A statue of the Company in ${P.name}`);
  const H = nowHour(g), begin = H + L.hours, w = addWork(g, placeId, {kind: 'monument', id: 'monument', start: begin}); if (!w) return 'That cannot be done now.';
  Object.assign(w, {begin, until: begin + days*24, due: begin + days*24, cost, back: mayBack(g, L.hours, L.fee), by, names: names(g)});
  treFeed(g, `${by === 'steward' ? 'The Steward commissions' : 'The guild commissions'} a statue of ${listOf(w.names)} for the square of ${P.name}: ${money(cost)} gold; ${L.person ? 'the masons start today' : `a letter of credit goes by courier, and the masons start when it arrives (about ${L.hours} h)`}, about ${days} days of work.`, {good: true});
  return null;
}
/* the founders' memorial in the Guild Quarter */
export const memorialState = g => { const M = (((g || {}).realm || {}).tre || {}).memorial; return !M || M.start > nowHour(g) ? null : M.done != null ? 'built' : 'raising'; };
export const memorialCost = g => trePrice(g, MONUMENT_TUNE.memorial.base, 1, 3000);
export function whyNotMemorial(g){ if (!treOpen(g, 'monument')) return 'Statues wait for rank C.'; if (fixTreasury(g).memorial) return 'It stands in the square already.'; if ((g.gold || 0) < memorialCost(g)) return 'Not enough gold.'; return null; }
export function fundMemorial(g, by){
  const why = by === 'steward' && letBe(g, 'memorial') ? LET_BE : whyNotMemorial(g); if (why) return why; const cost = memorialCost(g), H = nowHour(g), T = fixTreasury(g), N = names(g);
  trePay(g, cost, 'monument', 'The founders\' memorial in the Guild Quarter');
  T.memorial = {start: H, until: H + MONUMENT_TUNE.memorial.days*24, done: null, by, cost, back: mayBack(g), names: N};
  treFeed(g, `${by === 'steward' ? 'The Steward commissions' : 'The guild commissions'} the founders' memorial for the Guild Quarter's square: ${money(cost)} gold, about ${MONUMENT_TUNE.memorial.days} days of the masons' work.`, {good: true});
  return null;
}
/* each day: statues and the memorial unveiled */
export function monumentsDay(g){
  const H = nowHour(g);
  for (const [placeId, L] of Object.entries((g.realm && g.realm.works) || {})) for (const w of L){ if (w.kind !== 'monument' || w.done != null || w.until == null || H < w.until) continue;
    finishWork(g, placeId, w.id); const P = placeById(placeId); if (!P) continue;
    const L0 = g.life || (g.life = {}), PL = L0.places || (L0.places = {}), rec = PL[placeId] || (PL[placeId] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1}); addRegard(rec, MONUMENT_TUNE.regard);
    const rn = treRenown(g, MONUMENT_TUNE.renown + 2*(P.size || 1));
    treFeed(g, `The statue of ${listOf((w.names || []).filter(n => g.heroes[n]))} is unveiled in the square of ${P.name}, to cheers and a little ale${rn ? `; the story goes round the realm (+${rn} renown)` : ''}.`, {good: true});
    treNote(g, 'monument', `The statue in ${P.name} unveiled`); remark(g, P); }
  const M = (g.realm.tre || {}).memorial; if (M && M.done == null && H >= M.until){ M.done = H; const rn = treRenown(g, MONUMENT_TUNE.memorial.renown);
    treFeed(g, `The founders' memorial is unveiled in the Guild Quarter's square: ${listOf((M.names || []).filter(n => g.heroes[n]))} in stone, for every guild that passes the gate to see${rn ? ` (+${rn} renown)` : ''}.`, {good: true}); treNote(g, 'monument', 'The founders\' memorial unveiled'); }
}
/* a rival guild remarks on a statue (the wall) */
function remark(g, P){
  const list = ((g.realm.rivals || {}).list || []).filter(q => q.alive); if (!list.length) return;
  const r = rng(hashSeed('statuewall', g.realm.seed, P.id)); rivalSays(g, r.pick(list), 'statue', {town: P.name}, r);
}
/* the Steward (Build): the town the guild stands best in first, then the memorial */
export function stewardMonuments(g){
  if (!treOpen(g, 'monument')) return false;
  if (Object.values(g.realm.works || {}).some(L => L.some(w => w.kind === 'monument' && w.done == null && w.by === 'steward'))) return false;      // one at a time
  const regard = id => ((((g.life || {}).places || {})[id]) || {}).regard || 0;
  const cand = monumentPlaces(g).filter(q => !underWay(g, q.place)).sort((a, b) => regard(b.place) - regard(a.place) || (a.place < b.place ? -1 : 1))[0];
  if (cand){ const L = letterOf(g, cand.place); if (!stewardMay(g, 'monument', cand.cost + L.fee)) return false; if (fundMonument(g, cand.place, 'steward')) return false; stewardActed(g); return true; }
  if (!fixTreasury(g).memorial){ if (!stewardMay(g, 'monument', memorialCost(g))) return false; if (fundMemorial(g, 'steward')) return false; stewardActed(g); return true; }
  return false;
}
