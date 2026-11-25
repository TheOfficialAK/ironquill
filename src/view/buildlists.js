/* BUILD made clear (iq-m5-334w; the menus' design signed off 25 Nov, the shared pattern M3 A, the sweep M7): the pure part,
   which the HALL tab's BUILD sheet (view/hud.js hallTab) and YOUR BUILD QUEUE (view/buildqsheet.js) draw and the policing
   reads. Reads only; nothing here changes the guild.
   - buildGroups: the rooms in groups, READY TO RAISE (not raised, and the guild can pay now), NEXT TIER (raised, the next
     tier paid for now), WAITING ON RANK OR GOLD, AT THEIR TOP; the room going up is the sheet's head, not a row. Each row
     the room, its tier and the one fact that matters (the cost and the days, or what it waits on), a second line only
     when it is in your queue or the Steward's next;
   - buildHead: the head line, what is going up and how far (the site's stage, view/buildsite.js), else what can be
     started now. */
import { ROOMS, ROOM_ORDER, LODGINGS, maxTier, projectCost, canAfford, tierOpen, tierRank, buildSpeed, injured } from '../sim/hall.js';
import { fixQueue, stewardPlan } from '../sim/steward.js';
import { stageOf, siteLine } from './buildsite.js';
import { whole } from '../sim/numfmt.js';

/* the groups, in the design's order: [key, title, tip] */
export const BUILD_GROUPS = [['ready', 'READY TO RAISE', 'buildGroup:ready'], ['next', 'NEXT TIER', 'buildGroup:next'], ['wait', 'WAITING ON RANK OR GOLD', 'buildGroup:wait'], ['top', 'AT THEIR TOP', 'buildGroup:top']];
/* every room the BUILD sheet lists: the eleven, then the lodgings once one is raised or its first tier is open */
export function buildRooms(G){ return [...ROOM_ORDER, ...LODGINGS.filter(id => ((G.rooms || {})[id] || 0) > 0 || tierOpen(G, id, 1))]; }
const tierWord = (id, t) => id === 'vault' ? `level ${t}` : `tier ${t}`;
/* a room's row: {id, name, tierText, right, sub, k, col} (col: 'ok' | 'gold' | 'rank' | 'top') */
export function roomRow(G, id, opts){
  const R = ROOMS[id], t = (G.rooms || {})[id] || 0, top = maxTier(id), P = G.project, busy = P && P.room === id;
  const tierText = t ? `${tierWord(id, t)} of ${top}` : 'not raised';
  const o = opts || {materials: (G.charter || {}).purse === 'Build', craftsmen: false};
  const Q = fixQueue(G), qi = Q.findIndex(e => e.room === id), SP = stewardPlan(G);
  const sub = qi >= 0 ? `In your queue, ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][qi] || 'later'}${Q[qi].tier > t + 1 ? ` (${tierWord(id, Q[qi].tier)})` : ''}.`
    : SP && !SP.queued && SP.room === id ? 'The Steward\'s next by the Purse.' : '';
  if (busy) return {id, name: R.name, tierText, right: 'GOING UP', sub, k: 'busy', col: 'ok'};
  if (t >= top) return {id, name: R.name, tierText, right: 'AT ITS TOP', sub: '', k: 'top', col: 'top'};
  if (!tierOpen(G, id, t + 1)) return {id, name: R.name, tierText, right: `RANK ${tierRank(id, t + 1)}`, sub, k: 'wait', col: 'rank'};
  const c = projectCost(G, id, o), pay = `${whole(c.gold)} g · ${c.days} ${c.days === 1 ? 'day' : 'days'}`;
  if (canAfford(G, c)) return {id, name: R.name, tierText, right: pay, sub, k: t ? 'next' : 'ready', col: 'ok'};
  const short = Math.max(0, c.gold - (G.gold || 0));
  return {id, name: R.name, tierText, right: pay, sub: sub || (short ? `${whole(short)} gold short.` : 'Short of materials.'), k: 'wait', col: 'gold'}; }
/* the groups: [key, title, tip, [rows]], the empty ones left out; the room going up is not among them */
export function buildGroups(G){
  const rows = buildRooms(G).map(id => roomRow(G, id)).filter(r => r.k !== 'busy');
  return BUILD_GROUPS.map(([k, t, tip]) => [k, t, tip, rows.filter(r => r.k === k)]).filter(q => q[3].length); }
/* how many rooms could be started now (paid for, open, the builders free or not) */
export const readyCount = G => buildGroups(G).filter(q => q[0] === 'ready' || q[0] === 'next').reduce((a, q) => a + q[3].length, 0);
/* the head line: {title, body, frac (or null)} */
export function buildHead(G){
  const P = G.project, n = P ? 0 : readyCount(G);
  if (P){ const R = ROOMS[P.room], sp = buildSpeed(G), left = Math.max(0, (P.days - P.done) / Math.max(.01, sp)), retier = ((G.rooms || {})[P.room] || 0) > 0;
    const workers = Object.values(G.heroes || {}).filter(hh => hh.duty === 'build' && !injured(G, hh)).length, st = siteLine({stage: stageOf(P), retier});
    const dl = left < 1 ? 'under a day left' : `${left.toFixed(1)} days left`;
    return {title: `GOING UP: ${R.name.toUpperCase()}${P.tier > 1 ? (P.room === 'vault' ? ', LEVEL ' : ', TIER ') + P.tier : ''} · ${dl.toUpperCase()}`,
      body: `${st ? 'On the site now: ' + st.charAt(0).toLowerCase() + st.slice(1) + '. ' : ''}Speed ${sp.toFixed(1)}x, ${workers ? workers + (workers === 1 ? ' hero' : ' heroes') + ' on the Build job' : 'nobody on the Build job'}${P.craftsmen ? ', craftsmen hired' : ''}. The next room starts once it is done.`,
      frac: Math.min(1, (P.done || 0) / P.days)}; }
  return {title: n ? `NOTHING GOING UP · ${n === 1 ? 'ONE ROOM' : n + ' ROOMS'} READY TO START` : 'NOTHING GOING UP',
    body: n ? 'Tap a room below to raise it or queue it; the builders take one at a time.' : 'No room can be paid for yet: each waits on rank or gold, as its row says.', frac: null}; }
