/* What the screens say of a recruit's bout (sim/tryout.js, view/yardbout.js): the line under a recruit in the tavern that
   sends them to the yard, the hall card's words while it is on, and the card at its close: what you saw, HIRE, another of
   ours to try them against, or back to the tavern. View only. */
import { foesFor, whyNot } from '../sim/tryout.js';
import { recruitTag, stewardWanted } from '../sim/wanted.js';
import { className } from '../sim/classes.js';
import { guildBeds } from '../sim/hall.js';
import { text as T, wrap } from '../gfx/font.js';
import { nine } from '../gfx/draw.js';
import { whole } from '../sim/numfmt.js';

const GOLD = '#f2c55e', CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GREEN = '#8fd46a', first = n => String(n).split(' ')[0];
/* the tavern's line: WATCH A BOUT, or why there is none now */
export function boutLine(h, g, p, x, y, w){ const G = h.guild, no = whyNot(G, p);
  if (no){ const L = wrap(no, w); L.forEach((l, i) => h.tipT(g, l, x, y + i*10, FAINT, 'left', 'tryout')); return y + L.length*10; }
  const back = Object.assign({}, h.modal), y2 = h.goPara(g, p.seen ? `You have seen ${first(p.name)} fight.` : `See ${first(p.name)} fight before you pay.`, x, y, w, p.seen ? DIM : GOLD, p.seen ? 'WATCH AGAIN' : 'WATCH A BOUT', () => { h.boutBack = back; if (!h.onTryout || !h.onTryout(p)) h.note = {text: 'There is no room in the training yard for it now.', t: 0}; }, 'tryout');
  h.hits[h.hits.length - 1].tip = 'tryout'; return y2; }
/* the hall card while a bout is on: who meets whom, and how far they are */
export function boutRows(B, add){ const n = first(B.p.name), o = first(B.S.us[0]), two = B.S.mate ? `, with ${first(B.S.mate)}` : '';
  add(`A BOUT IN THE TRAINING YARD`, GOLD); add(`${B.p.name}, ${className(B.p.cls).toLowerCase()}${two}, against ${B.S.us.map(first).join(' and ')}.`, CREAM);
  add(B.phase === 'fight' ? `${n} fights with the skills and kit they would bring.` : B.phase === 'part' ? 'The bout is over.' : `${n} and ${o} are making ready.`, DIM); }
export const boutSkips = B => !B.skipping && B.phase !== 'part';
/* the card at its close, above the tab bar; returns the height left above it */
export function boutCard(h, g, W, bottom){ const B = h.bout, G = h.guild, p = B.p; if (B.phase !== 'part') return bottom;
  const w = W - 16, i = (G.recruits || []).indexOf(p), wl = stewardWanted(G), tag = recruitTag(G, p, wl), full = Object.keys(G.heroes).length >= guildBeds(G), poor = G.gold < p.fee;
  const L = [...B.seen.lines.flatMap(t => wrap(t, w - 16).map(l => [l, CREAM])), ...wrap(i < 0 ? G.heroes[p.name] ? `The Steward has already taken ${first(p.name)} on.` : `${first(p.name)} is no longer looking for work.` : tag.text, w - 16).map(l => [l, tag.ok ? GREEN : FAINT]), ...(full ? wrap('Every bed is taken. A bigger Barracks gives more.', w - 16).map(l => [l, FAINT]) : poor ? wrap(`Too little gold for a fee of ${whole(p.fee)}.`, w - 16).map(l => [l, FAINT]) : [])];
  const ch = 20 + L.length*10 + 28, y = bottom - ch; nine(g, 'slate', 8, y, w, ch, 4);
  T(g, p.name.toUpperCase(), 16, y + 7, GOLD); L.forEach(([l, c], j) => T(g, l, 16, y + 20 + j*10, c));
  const F = foesFor(G, p), k = F.indexOf(B.S.us[0]), nxs = i < 0 ? [] : [...F.slice(k + 1), ...F.slice(0, Math.max(0, k))].filter(n => !B.S.us.includes(n)), nx = nxs.find(n => n !== B.S.mate) || nxs[0] || null, by = y + ch - 24, n = 1 + (nx ? 1 : 0) + (i < 0 ? 0 : 1), bw = Math.floor((w - 16 - (n - 1)*4)/n); let bx = 16;
  const btn = (label, fn, col) => { h.button(g, bx, by, bw, label, null, col); const H = h.hits[h.hits.length - 1]; H.fn = fn; h.tallLast(); bx += bw + 4; };
  if (i >= 0) btn(`HIRE ${whole(p.fee)}G`, () => h.hireAsk(G, i, p, wl, () => { h.boutBack = null; h.onTryoutEnd && h.onTryoutEnd(true); }), full || poor ? FAINT : GOLD);
  if (nx) btn(`MEET ${first(nx).toUpperCase()}`, () => { h.onTryout && h.onTryout(p, nx); }, CREAM);
  btn('BACK', () => { const b = h.boutBack; h.boutBack = null; h.onTryoutEnd && h.onTryoutEnd(false); if (b) h.open(b); }, CREAM);
  h.hits.push({x: 8, y, w, h: ch, fn: () => {}}); return y - 2; }      // (the card's catch-all last: the first hit takes the tap)
