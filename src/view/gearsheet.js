/* A hero's gear slot, in the player's hands (iq-m5-063; the user's points 5, 20 and 24): the popup on the hero page when a
   slot is tapped. The worn piece with its words; TAKE OFF, GIVE TO, SWAP and ALLOW UPGRADES; then WHAT FITS HERE: every
   piece that fits from the stash, the pack and the other heroes in the same place, each with what it would change and
   WEAR, SWAP or TAKE. GIVE TO and SWAP list the heroes here who can wear it. It pages itself (never a scroll bar) when the
   list is longer than the room. The rules are in sim/gear.js; this only draws and calls them. */
import { nine, blit } from '../gfx/draw.js';
import { text as T, textWidth, wrap, fit } from '../gfx/font.js';
import { heroSheetStats } from '../sim/run.js';
import { itemIcon } from './gearart.js';
import { affixText, UNIQUE, num } from '../sim/items.js';
import { gearSpot, slotChoices, wearPiece, takeOff, takersOf, givePiece, allowUpgrades, SPOT_WORD, STORE_WORD } from '../sim/gear.js';
import { tipOf } from './tips.js';
import { the, The } from '../sim/words.js';
import { cardRows } from './itemcard.js';
import { readFor, MAIN_WORD, pctWord } from '../sim/itemread.js';

const RCOL = {com: '#bdb6cc', anc: '#ffcf5a', leg: '#f39a48', epi: '#d08af0', rar: '#6aaef4', unc: '#7fd06a'};
const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff9a8a';
export const SLOT_WORD = {weapon: 'weapon', offhand: 'off-hand', helm: 'helm', chest: 'chest', gloves: 'gloves', boots: 'boots', amulet: 'amulet', ring: 'ring', ring2: 'second ring', trinket: 'trinket'};
const WHY = {where: 'Not here: gear changes hands only between heroes in the same place.', gone: 'That piece is not here any more.', fit: 'They cannot wear that.', full: 'The pack is full.'};
/* what a piece would change on a hero, in plain words ("+12 health, -3 damage"), or '' */
export function changeLine(hh, sl, it){
  const gear = hh.gear || {}, A0 = heroSheetStats(Object.assign({}, hh, {gear})), A1 = heroSheetStats(Object.assign({}, hh, {gear: Object.assign({}, gear, {[sl]: it || undefined})})), d = [];
  for (const [k, nm] of [['hp', 'health'], ['dmg', 'damage'], ['armour', 'armour'], ['heal', 'healing']]) if (A1[k] != null && A0[k] != null && A1[k] !== A0[k]) d.push(`${A1[k] > A0[k] ? '+' : ''}${num(A1[k] - A0[k])}${k === 'armour' ? '%' : ''} ${nm}`);
  return d.join(', ');
}
const better = s => /^\+/.test(s) && !/-\d/.test(s);
/* the slot popup: h the HUD, m the hero page's modal (m.pop = {k: 'slot', id, sub, pg}), hh the hero, n their name */
export function slotPop(h, g, m, hh, n, x, y, w, ht){
  const G = h.guild, sl = m.pop.id, it = (hh.gear || {})[sl], spot = gearSpot(G, n), here = spot === 'hall' || spot === 'company', pw = w - 24, px = x + 12, rows = [], iw = pw - 16;
  const say = text => { h.note = {text, t: 0}; }, done = (r, text) => { if (r === 'ok'){ h.onGuild && h.onGuild(); say(text); m.pop = {k: 'slot', id: sl}; } else say(WHY[r] || 'That cannot be done now.'); };
  const line = (t, col, tip, gap) => { for (const [i, l] of wrap(t, iw).entries()) rows.push({h: 10, draw: (by, H) => { T(g, l, px + 8, by, col); if (tip && i === 0) h.tipHit(px + 6, by - 2, iw + 4, 12, tip); }}); if (gap) rows.push({h: gap, draw: () => {}}); };
  const buttons = (list, gap) => {      // a row of buttons that wraps to more rows, each sized to its word
    const W0 = list.map(b => textWidth(b.label) + 14), R = [[]]; let cw = 0; list.forEach((b, i) => { if (cw + W0[i] > iw && R[R.length - 1].length){ R.push([]); cw = 0; } R[R.length - 1].push([b, W0[i]]); cw += W0[i] + 4; });
    for (const r of R){ const spare = (iw - r.reduce((a, [, bw]) => a + bw + 4, -4))/r.length;
      const BH = Math.max(24, h.thumb ? h.thumb() : 24); rows.push({h: BH, draw: (by, H) => { let bx = px + 8; for (const [b, bw0] of r){ const bw = Math.floor(bw0 + spare); const oy = by + Math.round((BH - 24)/2); nine(g, 'plate', bx, oy, bw, 20, 4); T(g, fit(b.label, bw - 6), bx + bw/2, oy + 7, b.col || GOLD, 'center'); H.push({x: bx, y: by, w: bw, h: BH - 2, fn: b.fn, tip: b.tip}); bx += bw + 4; } }}); }
    if (gap) rows.push({h: gap, draw: () => {}}); };
  // the worn piece
  if (it){ for (const r of cardRows(h, g, G, it, {who: n, where: 'worn', slot: sl}, px, pw)) rows.push(r); }      // the worn piece's card (view/itemcard.js, iq-m5-158)
  else line(`Nothing worn as ${hh.cls === 'ranger' && sl === 'offhand' ? 'a quiver' : 'the ' + SLOT_WORD[sl]}.`, FAINT);
  rows.push({h: 3, draw: () => {}});
  if (!here){ line(`${n} is ${SPOT_WORD[spot]}: gear changes hands only between heroes in the same place${spot === 'dungeon' ? ', once they are out' : ''}.`, FAINT, 'slotList'); }
  else if (m.pop.sub === 'give' || m.pop.sub === 'swap'){
    const swap = m.pop.sub === 'swap', L = takersOf(G, n, sl).filter(t => !swap || t.swap);
    line(swap ? `SWAP ${The(it.name).toUpperCase()} WITH` : `GIVE ${The(it.name).toUpperCase()} TO`, GOLD, swap ? 'swapWith' : 'giveTo', 2);
    if (!L.length) line(swap ? 'Nobody here wears something this hero could wear in its place.' : `Nobody ${SPOT_WORD[spot]} can wear it.`, FAINT);
    for (const t of L){ const o = G.heroes[t.name], cl = changeLine(o, t.slot, it), back = swap && t.back ? changeLine(hh, sl, t.back) : '';
      const txt = `${t.name}: ${cl || 'no change'}${swap && t.back ? `; ${n} gets ${the(t.back.name)}${back ? ` (${back})` : ''}` : t.back ? `; ${the(t.back.name)} goes into ${STORE_WORD[spot]}` : ''}.`, L2 = wrap(txt, iw - 68);
      const RH = Math.max(h.thumb ? h.thumb() : 24, L2.length*10 + 4); rows.push({h: RH, draw: (by, H) => { L2.forEach((l, i) => T(g, l, px + 8, by + 2 + i*10, i === 0 && better(cl) ? GREEN : DIM)); const bx = px + pw - 70;
        nine(g, 'plate', bx, by, 62, 20, 4); T(g, swap ? 'SWAP' : 'GIVE', bx + 31, by + 7, GOLD, 'center');
        H.push({x: bx, y: by - 1, w: 62, h: RH - 2, fn: () => done(givePiece(G, n, sl, t.name, swap), swap ? `${n} and ${t.name} swap: ${t.name} wears ${the(it.name)}.` : `${n} gives ${the(it.name)} to ${t.name}.`), tip: swap ? 'swapWith' : 'giveTo'}); }}); }
    buttons([{label: 'BACK TO THE SLOT', col: DIM, fn: () => { m.pop = {k: 'slot', id: sl}; }}]); }
  else {
    const T0 = it ? takersOf(G, n, sl) : [];
    const acts = [];
    if (it) acts.push({label: 'TAKE OFF', fn: () => done(takeOff(G, n, sl), `${n} takes off ${the(it.name)}: it goes into ${STORE_WORD[spot]}.`), tip: 'takeOff'});
    if (it && T0.length) acts.push({label: 'GIVE TO', fn: () => { m.pop = {k: 'slot', id: sl, sub: 'give'}; }, tip: 'giveTo'});
    if (it && T0.some(t => t.swap)) acts.push({label: 'SWAP', fn: () => { m.pop = {k: 'slot', id: sl, sub: 'swap'}; }, tip: 'swapWith'});
    if (it && it.pinned) acts.push({label: 'ALLOW UPGRADES', col: DIM, fn: () => done(allowUpgrades(G, n, sl, true), `The Steward may fit something better over ${the(it.name)}.`), tip: 'chosen'});
    if (acts.length) buttons(acts, 2);
    const C = slotChoices(G, n, sl);
    line(C.length ? `WHAT FITS HERE  ·  ${C.length}` : 'WHAT FITS HERE', GOLD, 'slotList');
    if (!C.length) line(`Nothing in ${STORE_WORD[spot]} or worn by anyone ${SPOT_WORD[spot]} fits ${n}'s ${SLOT_WORD[sl]}.`, FAINT);
    for (const c of C){ const R0 = readFor(hh, c.it, sl), d0 = R0.ch[R0.main], cl = Math.abs(d0) >= .0005 ? `${pctWord(d0)} ${MAIN_WORD[R0.main]}` : '', from = c.from === 'stash' ? 'in the stash' : c.from === 'pack' ? 'in the pack' : `worn by ${c.from}`;
      const nl = wrap(`${c.it.name}  ·  ${c.it.power}`, iw - 92), dl = wrap(`${cl || 'no change'}  ·  ${from}${c.it.keepFor === n ? ', kept for ' + n : ''}`, iw - 92), lab = c.from === 'stash' || c.from === 'pack' ? 'WEAR' : c.swap ? 'SWAP' : 'TAKE';
      const RH = Math.max(h.thumb ? h.thumb() : 24, (nl.length + dl.length)*10 + 4); rows.push({h: RH, draw: (by, H) => {      /* (a thumb's tap a row, iq-m5-215) */ blit(g, 'sslot', px + 8, by); if (c.it.rar !== 'com') blit(g, 'sring_' + c.it.rar, px + 8, by); blit(g, itemIcon(c.it), px + 9, by + 1);
        nl.forEach((l, i) => T(g, l, px + 32, by + 1 + i*10, RCOL[c.it.rar] || CREAM)); dl.forEach((l, i) => T(g, l, px + 32, by + 1 + (nl.length + i)*10, better(cl) ? GREEN : cl ? RED : FAINT));
        H.push({x: px + 6, y: by - 1, w: iw - 60, h: RH - 2, tip: {item: c.it, who: n}});
        const bx = px + pw - 66; nine(g, 'plate', bx, by, 58, 20, 4); T(g, lab, bx + 29, by + 7, lab === 'WEAR' ? GREEN : GOLD, 'center');
        H.push({x: bx, y: by - 1, w: 58, h: RH - 2, fn: () => done(wearPiece(G, n, sl, c.it), lab === 'SWAP' ? `${n} and ${c.from} swap: ${n} wears ${the(c.it.name)}.` : lab === 'TAKE' ? `${n} takes ${the(c.it.name)} from ${c.from}.` : `${n} now wears ${the(c.it.name)}.`), tip: 'slotList'}); }}); } }
  // the popup's box: up to most of the page, paged when the rows will not fit (the UI engine: never a scroll bar)
  const maxH = Math.max(120, ht - 40), PAGER = 24, pages = [];
  { let cur = [], ch = 0; const room = maxH - 12; const need = rows.reduce((a, r) => a + r.h, 0), lim = need > room ? room - PAGER : room;
    for (const r of rows){ if (ch + r.h > lim && cur.length){ pages.push(cur); cur = []; ch = 0; } cur.push(r); ch += r.h; } if (cur.length) pages.push(cur); }
  const pg = Math.min(m.pop.pg || 0, pages.length - 1), P = pages[pg] || [], ph = (pages.length > 1 ? Math.max(...pages.map(p => p.reduce((a, r) => a + r.h, 0))) + PAGER : P.reduce((a, r) => a + r.h, 0)) + 12, py = y + ht - ph - 14;
  g.fillStyle = 'rgba(7,6,10,.55)'; g.fillRect(x + 2, y + 12, w - 4, ht - 14);
  { const A = globalThis.__IQ_AUDIT; if (A){ const inside = t => t && t.x != null && t.x + (t.w || 0) > px && t.x < px + pw && t.y + (t.h || 10) > py && t.y < py + ph;      // the page under the popup is covered (the UI audit)
      for (const k of ['texts', 'boxes', 'fills']) if (A[k]) for (let i = A[k].length - 1; i >= 0; i--) if (inside(A[k][i])) A[k].splice(i, 1); } }
  nine(g, 'slate', px, py, pw, ph, 4); const H = []; let by = py + 6;
  { const n0 = h.hits.length; for (const r of P){ r.draw(by, H); by += r.h; } H.unshift(...h.hits.splice(n0)); }      // (the card's lines' tips, ahead of the popup's catch-all)
  const Hh = h.hits; h.hits = [];
  if (pages.length > 1) h.pager(g, px, py + ph - PAGER - 2, pw, pg, pages.length, v => { m.pop.pg = v; });
  const pagerHits = h.hits; h.hits = Hh;
  h.hits.unshift(...H, ...pagerHits, {x: px, y: py, w: pw, h: ph, fn: () => {}}, {x, y, w, h: ht, fn: () => { m.pop = null; }});
}
