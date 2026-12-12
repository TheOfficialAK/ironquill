/* The beds and the lodgings on screen (iq-m5-163, the guild growth's G1, signed off 7 Nov: "ok, all as proposed"). The
   sim is sim/hall.js (BEDS, LODGINGS, guildBeds, tierOpen) and sim/steward.js (the retainer, the Steward's hiring).
   - lodgeCell: the twelfth place in the HALL tab's grid of rooms: LODGINGS with the beds taken and the beds there are;
   - lodgingsSheet: the barracks and the four lodgings, each with its tier, its beds and the rank that opens it (a tap opens
     the room's own sheet, to raise it or queue it), the beds in all, who is on the retainer, and how the squads take heroes.
   Drawn in the HUD's style by the UI engine's rules: one page when it fits, else pages with arrows; every line in full. */
import { whole } from '../sim/numfmt.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { ROOMS, BEDS, LODGINGS, guildBeds, oldBeds, tierOpen, tierRank, maxTier, ROSTER_MAX, HIRE_PAST } from '../sim/hall.js';
import { onRetainer, RETAINER } from '../sim/steward.js';
import { pendingRecruits } from '../sim/services.js';
import { titled } from './sheets.js';      // a sheet's title shows its path (iq-m5-162)
import { bedPlan, bedsIn, bedsFull, bedsFullWords } from '../sim/beds.js';      // who sleeps where, by the 26 Nov rule, and every bed taken (12 Dec)
import { heroWhere } from '../sim/company.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
const ALL = ['barracks', ...LODGINGS];

/* the grid's cell: LODGINGS, and the beds taken of the beds there are */
export function lodgeCell(h, g, bx, by, cw, ch){
  const G = h.guild, n = Object.keys(G.heroes || {}).length, beds = guildBeds(G), nl = wrap('Lodgings', cw - 10);
  nine(g, 'slate', bx, by, cw, ch); nl.forEach((l, j) => T(g, l, bx + 5, by + 5 + j*9, CREAM));
  const bl = `${n} OF ${beds}`; T(g, bl, bx + 5, by + ch - 12, n >= beds ? GOLD : DIM);
  h.hits.push({x: bx, y: by, w: cw, h: ch, fn: () => h.open({k: 'lodgings', prev: h.modal}), tip: 'lodgings'}); }

/* who sleeps where tonight (the player, 12 Dec): the heroes at home given out by sim/beds.js bedPlan (the 26 Nov rule);
   {by: {room: [names]}, none: [names with no bed], away: count} */
export function sleepers(G){ const names = Object.keys(G.heroes || {}), home = names.filter(n => !heroWhere(G, n)), P = bedPlan(G, home), by = {};
  for (const n of home) if (P[n]) (by[P[n]] = by[P[n]] || []).push(n);
  return {by, none: home.filter(n => !P[n]), away: names.length - home.length}; }
const andList = a => a.length <= 1 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
const SHOW = 6;
const named = L => L.length > SHOW ? `${L.slice(0, SHOW).join(', ')} and ${L.length - SHOW} more` : andList(L);
/* the beds' lines on a sleeping room's card (the Barracks, a lodging): [label, words, tip]: the beds here and in all, who
   sleeps here tonight, and where everyone else is; every bed taken, how many short and the quickest way to more (FULL) */
const capsOf = G => new Set((((G.squads && G.squads.list) || []).map(q => q.leader)).filter(Boolean));
/* every bed taken, in words (sim/beds.js bedsFull, recruits on their way counted), or '' */
export const fullWords = G => bedsFullWords(bedsFull(G, pendingRecruits(G).length));
export function bedLines(G, id){ const n = Object.keys(G.heroes || {}).length, S = sleepers(G), here = S.by[id] || [], out = [];
  out.push(['BEDS', `${bedsIn(G, id)} here · ${guildBeds(G)} in all for ${n} hero${n === 1 ? '' : 'es'}.`, 'beds']);
  if (((G.rooms || {})[id] || 0) > 0 || id === 'barracks'){ const lent = id === 'captains' ? here.filter(q => !capsOf(G).has(q)).length : 0;
    out.push(['TONIGHT', (here.length ? `${here.length} asleep here: ${named(here)}.` : 'Nobody sleeps here tonight.') + (lent ? ` ${lent} of them in spare rooms the captains do not need, lent while every other bed is taken.` : ''), 'lodgings']); }
  const rest = ALL.filter(r => r !== id && (S.by[r] || []).length).map(r => `${(S.by[r] || []).length} in ${r === 'captains' ? 'Captains\' Row' : 'the ' + ROOMS[r].name}`);
  if (S.away) rest.push(`${S.away} away`);
  if (rest.length) out.push(['ELSEWHERE', andList(rest) + '.', 'lodgings']);
  if (S.none.length) out.push(['NO BED', `${named(S.none)} sleep${S.none.length === 1 ? 's' : ''} where they can and rest${S.none.length === 1 ? 's' : ''} more slowly: every bed is taken, Captains' Row's spare rooms too.`, 'beds']);
  const F = fullWords(G); if (F) out.push(['FULL', F, 'bedsfull']);
  return out; }

/* what a lodging's line says: its tier, its beds now and next, or the rank that opens it */
function lineOf(G, id){
  const R = ROOMS[id], t = (G.rooms || {})[id] || 0, top = maxTier(id), busy = G.project && G.project.room === id;
  const head = t ? `TIER ${t} OF ${top}` : busy ? 'BEING RAISED' : 'NOT BUILT';
  let say;
  if (t >= top) say = `${BEDS[id][t]} beds. Fully built.`;
  else if (!tierOpen(G, id, t + 1)) say = `${t ? BEDS[id][t] + ' beds now; ' : ''}${t ? 'tier ' + (t + 1) : 'it'} opens at rank ${tierRank(id, t + 1)}, with ${BEDS[id][t + 1]} beds.`;
  else say = `${t ? BEDS[id][t] + ' beds now; ' : ''}${t ? 'tier ' + (t + 1) : 'raised'}, ${BEDS[id][t + 1]} beds, for ${whole(ROOMS[id].cost[t][0])} gold.`;
  return {name: R.name, head, say, on: t > 0}; }

export function lodgingsSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, B = [], n = Object.keys(G.heroes || {}).length, beds = guildBeds(G), perks = (G.perks || {}).barracks || 0, comes = pendingRecruits(G).length;
  panel(g, x, y, w, ht, 'LODGINGS'); closeBtn();
  B.push(h.tb(g, `${n} of ${beds} beds taken${comes ? `, and ${comes} on the way to the hall` : ''}. The barracks gives beds through five tiers for gold alone; each lodging opens at its rank. ${perks ? `The barracks' perk adds ${perks} more. ` : ''}A guild houses ${ROSTER_MAX} heroes at most.`, x + 10, w - 20, DIM, 6, 'beds'));
  { const S = sleepers(G), parts = ALL.filter(r => (S.by[r] || []).length).map(r => `${S.by[r].length} in ${r === 'captains' ? 'Captains\' Row' : 'the ' + ROOMS[r].name}`);
    if (S.away) parts.push(`${S.away} away`); if (S.none.length) parts.push(`${S.none.length} with no bed, resting more slowly`);
    B.push(h.tb(g, `Tonight: ${parts.length ? andList(parts) : 'nobody at home'}.`, x + 10, w - 20, CREAM, 6, 'lodgings')); }
  { const F = fullWords(G); if (F) B.push(h.tb(g, F, x + 10, w - 20, GOLD, 6, 'bedsfull')); }      // (every bed taken: how many short and the quickest way to more, 12 Dec)
  for (const id of ALL){ const L = lineOf(G, id), SL = wrap(L.say, w - 30), bh = 12 + SL.length*10 + 4;
    B.push({h: bh + 4, draw: by => { g.fillStyle = L.on ? '#221d2c' : '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, bh);
      h.tipT(g, L.name, x + 14, by + 1, L.on ? GOLD : CREAM, 'left', 'room:' + id); T(g, L.head, x + w - 14, by + 1, L.on ? GOLD : FAINT, 'right');
      SL.forEach((l, k) => T(g, l, x + 14, by + 12 + k*10, L.on ? CREAM : DIM));
      h.hits.push({x: x + 8, y: by - 2, w: w - 16, h: bh, fn: () => h.open({k: 'room', id, prev: h.modal}), tip: 'room:' + id}); }}); }
  const R = onRetainer(G).length;
  B.push(h.tb(g, R ? `${R} hero${R === 1 ? '' : 'es'} at home outside the Company and the squads draw${R === 1 ? 's' : ''} ${RETAINER === .5 ? 'half a' : 'part of a'} wage: the retainer.` : 'Nobody is on the retainer: every hero rides with the Company or a squad.', x + 10, w - 20, DIM, 4, 'retainer'));
  if (!HIRE_PAST) B.push(h.tb(g, `The squads take heroes as the old barracks held them (${oldBeds(G)} in all, in the order they joined); the rest stay at home to train, guard and build.`, x + 10, w - 20, FAINT, 4, 'squads'));
  else B.push(h.tb(g, 'Every hero outside the Company on the Squads job serves in a squad of four, the first few under their best hand and the rest under captains, who lodge on Captains\' Row once it is raised.', x + 10, w - 20, FAINT, 4, 'captain'));
  if (HIRE_PAST) B.push({h: 26, draw: by => { const bw = Math.min(w - 20, 170), bx = Math.round(x + w/2 - bw/2); h.button(g, bx, by + 2, bw, 'THE MUSTER BOARD', null); h.hits[h.hits.length - 1].fn = () => h.open({k: 'muster', prev: h.modal}); h.withTip('muster'); }});
  if (!HIRE_PAST) B.push(h.tb(g, `The Steward, and anyone who asks to join, fill only those ${oldBeds(G)} beds for now: the beds past them are yours to fill, hiring in person.`, x + 10, w - 20, FAINT, 4, 'beds'));
  B.push(h.tb(g, 'Open one to raise it or add it to your build queue.', x + 10, w - 20, FAINT, 4));
  h.pagedBlocks(g, 'lodgings', B, x, y + 24, w, y + ht - 8);      // (clear of the close button)
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
