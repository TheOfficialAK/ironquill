/* TWO PATHS (29 Dec, sim/roomways.js): a big room's page of its two ways of working. On top how it works now, or what the
   masons are at with its tick to take it back; under it the two paths, each with what stands there, what it gives and what it
   costs, a tap ordering it once the gold is confirmed; last, the room put back as it was. Opened from the room's own sheet. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { sheetHead } from './ironhead.js';
import { titled } from './sheets.js';
import { undoBlocks } from './takeback.js';
import { askFirst } from './askfirst.js';
import { ROOMS } from '../sim/hall.js';
import { whole } from '../sim/numfmt.js';
import { the, The } from '../sim/words.js';
import { WAY, WAYS, wayOf, wayPending, wayCost, wayWhy, setWay, wayBack, daysLeft, waySuits } from '../sim/roomways.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070';
const up = s => s[0].toUpperCase() + s.slice(1), dw = d => d < 1 ? `${Math.max(1, Math.round(d*24))} hours` : `${Math.round(d*10)/10} day${Math.round(d*10) === 10 ? '' : 's'}`;

/* the line on the room's own sheet: its path now, what is on the way, or that it has two to choose from; null for a room with none */
export function wayLine(G, id){ if (!WAYS[id] || !((G.rooms || {})[id] > 0)) return null; const P = wayPending(G, id), k = wayOf(G, id);
  if (G.rooms[id] < WAY.tier) return {text: `At tier ${WAY.tier} it can take one of two paths.`, col: FAINT, open: false};
  return {text: P ? `${P.k ? WAYS[id][P.k].name : 'As it was'}: ready in ${dw(daysLeft(G, id))}.` : k ? `${WAYS[id][k].name}. ${WAYS[id][k].gain}; ${WAYS[id][k].cost}.` : 'Two paths to choose from. Until you pick, it works as it always has.', col: P ? GOLD : k ? GREEN : DIM, open: true}; }

export function roomwaySheet(h, g, x, y, w, ht){ const G = h.guild, id = h.modal.id, D = WAYS[id], R = the(ROOMS[id].name), P = wayPending(G, id), k = wayOf(G, id), B = [];
  const tb = (s, col, tip, after = 4) => B.push(h.tb(g, s, x + 10, w - 20, col, after, tip)), done = t => { h.note = {text: t, t: 0}; h.onGuild && h.onGuild(); };
  nine(g, 'slate', x, y, w, ht); sheetHead(g, x, y, w, titled('TWO PATHS', w - 20, textWidth));
  tb(D.ask, CREAM, 'roomWays', 3);
  if (P){ tb(P.k ? `The masons are fitting it out: ${WAYS[id][P.k].name}, ready in ${dw(daysLeft(G, id))}. Until then ${R} works ${k ? 'by its old path' : 'as it always has'}.` : `The masons are putting ${R} back as it was, done in ${dw(daysLeft(G, id))}.`, GOLD, 'roomWays', 3);
    for (const b of undoBlocks(h, g, x, w, P.k ? WAYS[id][P.k].name.toUpperCase() : 'BACK AS IT WAS', wayBack(G, id), 'The masons put their tools away.', 'roomWays')) B.push(b); }
  else if (!k) tb(`Until you pick, ${R} works as it always has.`, DIM, 'roomWays', 4);
  const S = !P && waySuits(G, id);
  for (const q of ['a', 'b']) B.push(card(q, S && S[0] === q ? S[1] : null));
  if (k && !P) B.push(row('PUT IT BACK AS IT WAS', [['Free, and the masons take a day. The other path costs gold as before.', DIM]], () => { const no = setWay(G, id, null); done(no || `${The(ROOMS[id].name)} is being put back as it was.`); }, 'roomWays'));
  h.pagedBlocks(g, 'roomway', B, x, y + 14, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}});

  function card(q, suits){ const W = D[q], on = k === q, soon = P && P.k === q, why = on || soon ? null : wayWhy(G, id, q), n = wayCost(id);
    const L = [[W.what, DIM], [`${W.gain}.`, GREEN], [`In return, ${W.cost}.`, AMBER]]; if (suits && !on) L.push([`It would suit you now: ${suits}.`, CREAM]);
    L.push(on ? [soon || !P ? 'It works this way now.' : 'It works this way until the masons are done.', GOLD] : soon ? ['On its way.', GOLD] : why && !P ? [`${whole(n)} gold. ${why}`, FAINT] : [`${whole(n)} gold, ${WAY.days} days of the masons' work.`, why ? FAINT : CREAM]);
    return row(W.name.toUpperCase(), L, on || soon ? null : why ? () => { h.note = {text: why, t: 0}; } : () => askFirst(h, {title: `${W.name} for ${R}?`, lines: [`${whole(n)} gold is spent now, and the masons take ${WAY.days} days.`, `${W.gain}; ${W.cost}.`, 'You can take it back until they are done, and change it later.'], yes: 'ORDER IT',
      act: () => { const no = setWay(G, id, q); done(no || `The masons start on it: ${W.name}.`); }}), `way:${id}:${q}`, on || soon); }
  function row(name, L, fn, tip, on){ const P2 = L.map(([s, c]) => [wrap(up(s), w - 36), c]), n = P2.reduce((a, z) => a + z[0].length, 0), bh = 16 + n*10 + 3;
    return {h: bh + 4, row: true, draw: by => { nine(g, 'plate', x + 8, by - 2, w - 16, bh, 4); if (on){ g.fillStyle = GREEN; g.fillRect(x + 11, by + 2, 2, bh - 8); } T(g, name, x + 16, by + 3, GOLD); let ly = by + 14; for (const [l, c] of P2) for (const s of l){ T(g, s, x + 16, ly, c); ly += 10; }
      h.hits.push({x: x + 8, y: by - 2, w: w - 16, h: bh, fn: fn || (() => {}), tip}); }}; } }
