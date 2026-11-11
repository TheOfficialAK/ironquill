/* The player's build queue on screen (iq-m5-144, the user's point 15: "The player can queue builds (rooms) as well as
   letting the Steward choose"). The sim is sim/steward.js (fixQueue, queueRoom, unqueue, moveQueued, queueState).
   - buildQueueSheet: the queue's own sheet, opened from the Guild screen's HALL tab (YOUR BUILD QUEUE) and from a room's
     sheet: each entry in the player's order with what it waits on (the builders, gold, the reserve, the tier below, the
     entries before it), UP, DOWN and REMOVE, and a line on how the Steward works it under the Charter;
   - queuePlate: the HALL tab's plate (how many are queued and what the first waits on), a tap opens the sheet.
   Drawn in the HUD's style by the UI engine's rules: one page when it fits, else pages with arrows; every line in full. */
import { whole } from '../sim/numfmt.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { queueState, unqueue, moveQueued, QUEUE_MAX } from '../sim/steward.js';
import { ROOMS } from '../sim/hall.js';
import { titled } from './sheets.js';      // a sheet's title shows its path (iq-m5-162)

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070';
const WAIT_COL = {build: GREEN, site: DIM, gold: AMBER, reserve: AMBER, tier: DIM, turn: FAINT, rank: DIM};
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* how the Steward works the queue under the Charter's switch */
export function queueRule(G){
  const mine = G.charter && G.charter.stewardBuilds === false;
  return mine ? 'Building is in your hands (the Charter): the Steward builds only what you queue, first to last, and nothing of its own.'
    : `The Steward builds your queue first, top to bottom, by the Purse (${G.charter.purse}) and never below the reserve; when it is empty, it picks by the Purse again.`; }

/* the HALL tab's plate, one line (the HALL tab's own line says what the first waits on): a block of the given width */
export function queuePlate(h, g, x, w){
  const G = h.guild, S = queueState(G), right = `${S.length ? S.length + ' QUEUED' : 'EMPTY'}  ·  OPEN`;
  return {h: 18, draw: by => { nine(g, 'plate', x + 6, by, w - 12, 15, 4); h.tipT(g, 'YOUR BUILD QUEUE', x + 12, by + 4, GOLD, 'left', 'buildQueue'); T(g, right, x + w - 12, by + 4, S.length ? CREAM : DIM, 'right');
    h.hits.push({x: x + 6, y: by, w: w - 12, h: 15, fn: () => h.open({k: 'buildq', prev: h.modal})}); }}; }

/* the queue's own sheet */
export function buildQueueSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, save = () => h.onGuild && h.onGuild(), say = text => { h.note = {text, t: 0}; };
  panel(g, x, y, w, ht, 'YOUR BUILD QUEUE'); closeBtn();
  const B = [], S = queueState(G);
  B.push(h.tb(g, queueRule(G), x + 10, w - 20, DIM, 6, 'buildQueue'));
  if (!S.length) B.push(h.tbGo(g, 'Nothing is queued. Open a room and choose ADD TO YOUR QUEUE.', x + 10, w - 20, FAINT, 6, 'THE ROOMS', () => h.open(m.prev && m.prev.k === 'build' ? m.prev : {k: 'build', back: 'hallmap'}), 'build'));      // (the rooms, a button away, iq-m5-184)
  S.forEach((e, i) => { const R = ROOMS[e.room], L = wrap(e.why, w - 30), cost = `Cost ${whole(e.cost)} gold${e.buy ? ', the short materials sent for included' : ''}.`, CL = wrap(cost, w - 30);
    const bh = 12 + (L.length + CL.length)*10 + 26;
    B.push({h: bh + 4, draw: by => { g.fillStyle = i ? '#1c1924' : '#221d2c'; g.fillRect(x + 8, by - 2, w - 16, bh);
      h.tipT(g, `${i + 1}.  ${cap(e.name)}`, x + 14, by + 1, i ? CREAM : GOLD, 'left', 'room:' + e.room);
      L.forEach((l, k) => T(g, l, x + 14, by + 12 + k*10, WAIT_COL[e.wait] || DIM)); CL.forEach((l, k) => T(g, l, x + 14, by + 12 + (L.length + k)*10, FAINT));
      const yy = by + 12 + (L.length + CL.length)*10 + 2, bw = Math.floor((w - 36)/3);
      h.button(g, x + 14, yy, bw, 'UP', null, i ? GOLD : FAINT); h.hits[h.hits.length - 1].off = !i; h.hits[h.hits.length - 1].fn = () => { if (moveQueued(G, i, -1)){ save(); say(`${cap(e.name)} moves up the queue.`); } };
      h.button(g, x + 18 + bw, yy, bw, 'DOWN', null, i < S.length - 1 ? GOLD : FAINT); h.hits[h.hits.length - 1].off = i >= S.length - 1; h.hits[h.hits.length - 1].fn = () => { if (moveQueued(G, i, 1)){ save(); say(`${cap(e.name)} moves down the queue.`); } };
      h.button(g, x + 22 + bw*2, yy, bw, 'REMOVE', null, DIM); h.hits[h.hits.length - 1].fn = () => { if (unqueue(G, i)){ save(); say(`${cap(e.name)} is taken out of the queue${S.some((z, k) => k !== i && z.room === e.room && z.tier > e.tier) ? ', with the tiers above it' : ''}.`); } }; }}); });
  if (S.length < QUEUE_MAX) B.push(h.tb(g, `Up to ${QUEUE_MAX} entries. A room's tiers always keep their order.`, x + 10, w - 20, FAINT, 4));
  h.pagedBlocks(g, 'buildq', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
