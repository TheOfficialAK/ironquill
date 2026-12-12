/* Who sleeps where, and the beds the guild can add next. One plan for the sim and the Quarter alike (view/quarterday.js
   lodgePlan is this one): the heroes at home tonight shared out among the lodgings as the 26 Nov rule has it (iq-m5-335p;
   the user: "do heroes actually use the beds or it's just for show"):
     - the Company's own in the Barracks (the founders' first home), as many as its beds hold;
     - each captain in a room of their own on Captains' Row;
     - each squad together, the largest first, in the lodging furthest under its share of the beds;
     - everyone else one by one to whichever lodging is furthest under its share; a lodging never asked for more than its beds;
     - (12 Dec, decided under the player's word "you have autonomy": nobody counted as housed goes bedless) a hero still
       without a bed takes a spare room on Captains' Row, the captains keeping first claim.
   A hero left over has no bed: they sleep where they can (the guest house, a pallet by the great hall's hearth) and let
   stress out more slowly at home (sim/stress.js NO_BED). Pure and deterministic: the same guild and names give the same
   plan, no dice. Every guild by the same rules. */
import { BEDS, ROOMS, LODGINGS, ROSTER_MAX, guildBeds, roomBeds, tierOpen, tierRank, maxTier, projectCost } from './hall.js';

/* the lodgings a hero may be given by share (Captains' Row apart: the captains' first) */
export const SLEEP_IN = ['barracks', 'bunkhouse', 'dormer', 'longbarracks', 'keep'];
/* a hero at home with no bed lets stress out at this share of a bedded hero's rate */
export const NO_BED = .75;
const tierOf = (g, id) => (((g && g.rooms) || {})[id] || 0) | 0;
/* the beds a lodging gives: its tier's and one for each of its perks (as sim/hall.js guildBeds counts them) */
export const bedsIn = (g, id) => { const B = BEDS[id]; if (!B) return 0; return B[Math.min(tierOf(g, id), B.length - 1)] + ((((g && g.perks) || {})[id]) || 0); };
/* the plan: {name: room} for the names at home (the rest have no bed tonight). bedsOf(room): the beds there (the sim's
   bedsIn by default; the Quarter passes the bunks it draws) */
export function bedPlan(g, home, bedsOf){ bedsOf = bedsOf || (id => bedsIn(g, id)); const out = {}, beds = {}, got = {}; let total = 0;
  for (const r of SLEEP_IN){ beds[r] = bedsOf(r) | 0; got[r] = 0; total += beds[r]; }
  const at = new Set(home), left = new Set(home), give = (n, r) => { out[n] = r; got[r]++; left.delete(n); };
  const room = r => beds[r] - got[r];
  // the Company's own: the Barracks (the founders' first home), as many as its beds hold
  for (const n of ((g.company && g.company.members) || [])) if (left.has(n) && room('barracks') > 0) give(n, 'barracks');
  // the captains: their own rooms on Captains' Row
  const capBeds = bedsOf('captains') | 0; let caps = 0;
  const squads = ((g.squads && g.squads.list) || []).slice().sort((a, b) => (a.id || 0) - (b.id || 0));
  if (capBeds) for (const q of squads) if (q.leader && left.has(q.leader) && caps < capBeds){ out[q.leader] = 'captains'; left.delete(q.leader); caps++; }
  if (total){
    const need = r => (beds[r] ? (got[r] + 1)/beds[r] : Infinity);      // (how full it would be with one more: the emptiest by share first)
    const best = size => SLEEP_IN.filter(r => room(r) >= size).sort((a, b) => (got[a]/Math.max(1, beds[a])) - (got[b]/Math.max(1, beds[b])) || beds[b] - beds[a])[0];
    // each squad together, the largest first
    const groups = squads.map(q => (q.members || []).filter(n => left.has(n) && at.has(n))).filter(m => m.length).sort((a, b) => b.length - a.length || (a[0] < b[0] ? -1 : 1));
    for (const m of groups){ const r = best(m.length); if (r) for (const n of m) give(n, r); }
    // everyone else, one by one to the lodging furthest under its share
    for (const n of [...left].sort()){ const r = SLEEP_IN.filter(q => room(q) > 0).sort((a, b) => need(a) - need(b) || beds[b] - beds[a])[0]; if (!r) break; give(n, r); } }
  // a spare room on Captains' Row for whoever is still without a bed (12 Dec), once every captain has theirs
  for (const n of [...left].sort()){ if (caps >= capBeds) break; out[n] = 'captains'; left.delete(n); caps++; }
  return out; }
/* the names at home with no bed tonight, by the sim's beds */
export const bedless = (g, home) => { const P = bedPlan(g, home); return home.filter(n => !P[n]); };

/* ---------------- every bed taken (the player, 12 Dec: "i meant reach to get MORE beds easier"): how many short and the
   quickest way to more. The way: the next tier of the Barracks or a lodging the guild can raise now (its rank open, not at
   its top, not going up already), the cheapest in gold first, then the fewest days. null while a bed is free, or once the
   hall holds ROSTER_MAX. {roster, beds, short, next: {room, name, tier, gold, days, add} | null, busy: the room going up
   that adds beds, rank: the rank the next beds wait on when none can be raised now} */
export const bedRooms = () => ['barracks', ...LODGINGS];      /* (read late: sim/hall.js is still loading when this module first runs) */
export function bedsNext(g){ const R = (g && g.rooms) || {}, P = g && g.project; let best = null, wait = null;
  for (const id of bedRooms()){ const t = (R[id] || 0) + 1; if (t > maxTier(id) || (P && P.room === id)) continue;
    if (!tierOpen(g, id, t)){ const rk = tierRank(id, t); if (!wait || RANKS.indexOf(rk) < RANKS.indexOf(wait)) wait = rk; continue; }
    const c = projectCost(g, id, null), add = BEDS[id][t] - BEDS[id][t - 1]; if (!c || add <= 0) continue;      // (the list price: what the player reads on the room's sheet)
    const o = {room: id, name: ROOMS[id].name, tier: t, gold: c.gold, days: c.days, add};
    if (!best || o.gold < best.gold || (o.gold === best.gold && o.days < best.days)) best = o; }
  const busy = P && BEDS[P.room] && (BEDS[P.room][P.tier] || 0) > (BEDS[P.room][P.tier - 1] || 0) ? {room: P.room, name: ROOMS[P.room].name, tier: P.tier, add: BEDS[P.room][P.tier] - BEDS[P.room][P.tier - 1]} : null;
  return {next: best, busy, rank: best ? null : wait}; }
const RANKS = 'FEDCBAS';
/* every bed taken (pending: recruits on their way counted too), or null while one is free or the hall is at its hundred */
export function bedsFull(g, pending){ const roster = Object.keys((g && g.heroes) || {}).length + (pending | 0), beds = guildBeds(g);
  if (roster < beds || beds >= ROSTER_MAX || roomBeds(g) >= ROSTER_MAX) return null;
  return Object.assign({roster, beds, short: roster - beds}, bedsNext(g)); }
/* the words for it: "Every bed is taken (48 of 48). Quickest to more: the Dormer House, 3,000 gold and 6 days for 12 beds." */
const gold = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const theName = n => /^Captains/.test(n) ? n : 'the ' + n;
export function bedsFullWords(F){ if (!F) return '';
  const head = F.short > 0 ? `${F.short} hero${F.short === 1 ? '' : 'es'} short of a bed (${F.roster} for ${F.beds}).` : `Every bed is taken (${F.beds} of ${F.beds}).`;
  const busy = F.busy ? `${theName(F.busy.name).replace(/^t/, 'T')} going up adds ${F.busy.add}.` : '';
  const nx = F.next ? `${busy ? 'Next quickest' : 'Quickest to more'}: ${theName(F.next.name)}${F.next.tier > 1 ? ' tier ' + F.next.tier : ''}, ${gold(F.next.gold)} gold and ${F.next.days} day${F.next.days === 1 ? '' : 's'} for ${F.next.add} bed${F.next.add === 1 ? '' : 's'}.`
    : F.rank ? `The next beds open at rank ${F.rank}.` : '';
  return [head, busy, nx].filter(Boolean).join(' '); }
