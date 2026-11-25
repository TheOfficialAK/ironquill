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
import { titled } from './sheets.js';
import { headBox, stickTitles } from './mustersheet.js';      // the shared pattern's head line (iq-m5-334w)
import { chip } from './header.js';      // a sheet's title shows its path (iq-m5-162)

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

/* the queue's own sheet (iq-m5-334w, the menus' sweep M7, the shared pattern): the head line (how many, the first and what it
   waits on), then the entries in your order as short rows, NEXT UP and AFTER IT: the room and its tier, its cost on the
   right, what it waits on under it, and UP, DOWN and REMOVE a thumb's size on the right; a tap on the row opens the room */
const ORD = ['FIRST', 'SECOND', 'THIRD', 'FOURTH', 'FIFTH', 'SIXTH', 'SEVENTH', 'EIGHTH'];
export function queueHead(G){ const S = queueState(G);
  if (!S.length) return {title: 'NOTHING QUEUED', body: queueRule(G)};
  const e = S[0]; return {title: `${S.length === 1 ? 'ONE IN YOUR QUEUE' : S.length + ' IN YOUR QUEUE'} · FIRST: ${cap(e.name).toUpperCase()}`, body: queueRule(G)}; }
export function buildQueueSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, save = () => h.onGuild && h.onGuild(), say = text => { h.note = {text, t: 0}; };
  panel(g, x, y, w, ht, 'YOUR BUILD QUEUE'); closeBtn();
  const B = [], S = queueState(G), HD = queueHead(G), RH = Math.max(h.thumb(0, 28), 20);
  { const bh = headBox(h, g, x, 0, w, HD.title, HD.body, 'buildQueue', true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, HD.title, HD.body, 'buildQueue')}); }
  if (!S.length) B.push(h.tbGo(g, 'Open a room and choose ADD TO YOUR QUEUE.', x + 10, w - 20, FAINT, 6, 'THE ROOMS', () => h.open(m.prev && m.prev.k === 'build' ? m.prev : {k: 'build', back: 'hallmap'}), 'build'));      // (the rooms, a button away, iq-m5-184)
  const button = (bx, by, bw, lb, fn, col) => { nine(g, 'plate', bx, by, bw, 14, 4); T(g, lb, bx + bw/2, by + 4, col, 'center'); h.hits.push({x: bx - 2, y: by - 4, w: bw + 4, h: 22, fn}); };      // a chip as wide as a thumb
  const head = (t, tip) => B.push({h: 16, title: true, draw: by => { h.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  const BTN = [['UP', -1], ['DOWN', 1], ['REMOVE', 0]], bws = BTN.map(([l]) => Math.max(textWidth(l) + 12, h.thumb())), BW = bws.reduce((a, b) => a + b, 0) + 2*4;
  S.forEach((e, i) => { if (i === 0) head('NEXT UP', 'buildQueueNext'); if (i === 1) head('AFTER IT, IN YOUR ORDER', 'buildQueueAfter');
    const right = `${whole(e.cost)} g`, rw = textWidth(right) + 8, nm = `${i + 1}.  ${cap(e.name)}`, NL = wrap(nm, w - 34 - BW - rw), L = wrap(e.why + (e.buy ? ' The short materials sent for are counted.' : ''), w - 34 - BW);
    const bh = Math.max(RH + 8, (NL.length + L.length)*10 + 7);
    B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = i ? '#1c1924' : '#221d2c'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = WAIT_COL[e.wait] || DIM; g.fillRect(x + 8, by, 3, bh);
      h.hits.push({x: x + 8, y: by, w: w - 22 - BW, h: bh, fn: () => h.open({k: e.room === 'vault' ? 'vault' : 'room', id: e.room, prev: m}), tip: 'room:' + e.room});
      NL.forEach((l, k) => T(g, l, x + 15, by + 3 + k*10, i ? CREAM : GOLD)); T(g, right, x + w - 18 - BW, by + 3, DIM, 'right');
      L.forEach((l, k) => T(g, l, x + 15, by + 3 + (NL.length + k)*10, WAIT_COL[e.wait] || DIM));
      let bx = x + w - 12 - BW; const cy = by + Math.round((bh - 14)/2);
      BTN.forEach(([lb, d], j) => { const off = d < 0 ? !i : d > 0 ? i >= S.length - 1 : false;
        button(bx, cy, bws[j], lb, () => { if (d){ if (moveQueued(G, i, d)){ save(); say(`${cap(e.name)} moves ${d < 0 ? 'up' : 'down'} the queue.`); } }
          else if (unqueue(G, i)){ save(); say(`${cap(e.name)} is taken out of the queue${S.some((z, k) => k !== i && z.room === e.room && z.tier > e.tier) ? ', with the tiers above it' : ''}.`); } }, off ? FAINT : d ? GOLD : DIM);
        const hit = h.hits[h.hits.length - 1]; hit.off = off; hit.tip = d ? 'buildQueueMove' : 'buildQueueRemove'; h.tallLast(); bx += bws[j] + 4; }); }}); });
  if (S.length < QUEUE_MAX) B.push(h.tb(g, `Up to ${QUEUE_MAX} entries. A room's tiers always keep their order.`, x + 10, w - 20, FAINT, 4));
  h.pagedBlocks(g, 'buildq', stickTitles(B), x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
