/* The Guild's Handbook as a sheet (iq-m5-044; the user, 31 Oct: "please ensure each feature or part of the game is well
   explained so we know how to actually play or complete"; short since iq-m5-329). Opened from the HANDBOOK tile on the
   Guild screen, or from the handbook line of any tip. Two views, both under the UI engine's rules (sized to their words,
   paged with arrows, never a scroll bar, never cut short):
   - the contents (iq-m5-334p, the user, 25 Nov: "theres like 5 pages and 19 rows each at least, crazy stuff"): Common
     questions on top, then a row for each group by what the player needs (HB_GROUPS), each opening its short list of
     pages; any page two taps from the contents;
   - a group: its pages, a row each (CONTENTS goes back);
   - a page: CONTENTS (back to its group), PREVIOUS and NEXT chips round its group, the group's name over the title,
     WHAT IT IS, its key points (a tap on one opens the tip of its
     term, tinted in the line, or the page it names), WHERE, and GO THERE when one screen holds it. Common questions
     shows each question with its answer; a tap opens its page.
   The words are view/handbook.js. Draws only; nothing here changes the guild (GO THERE opens a sheet or a tab). */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { HANDBOOK, pageById, goOf, HB_GROUPS, hbGroup, groupOfPage } from './handbook.js';
import { tipOf } from './tips.js';
import { titled } from './sheets.js';      // a sheet's title shows its path (iq-m5-162)

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', TERM = '#9ccbd8';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
/* the word of a key point its tip is about: the tip's title as it stands in the line, else its first long word */
export function termIn(key, line){
  if (!key || key[0] === '>') return null; const t = tipOf(key); if (!t || !t.title) return null;
  const low = line.toLowerCase(), title = String(t.title).replace(/^(the|a|an) /i, '').toLowerCase();
  for (const s of [title, title.replace(/s$/, ''), ...title.split(/[^a-z']+/).filter(w => w.length >= 4)]){ const i = s ? low.indexOf(s) : -1; if (i >= 0) return [i, s.length]; }
  return null; }
/* GO THERE: a scene of the tab bar, or the sheet (over the handbook, so BACK returns to the page) */
export function goThere(h, P){ const G = goOf(P), m = h.modal; if (!G) return false;
  if (G.tab){ h.tabTo(G.tab); return true; }
  const gd = h.guild;
  if (G.k === 'forge' && !(gd && gd.rooms && gd.rooms.forge)){ h.open({k: 'room', id: 'forge', prev: m}); return true; }      // (no forge yet: its room's sheet, as the hall's FORGE plate does)
  h.open(Object.assign({}, G, {prev: m})); return true; }
export function handbookSheet(h, g, x, y, w, ht, closeBtn){
  const m = h.modal, P = m.page && pageById(m.page), B = [];
  panel(g, x, y, w, ht, 'THE GUILD\'S HANDBOOK'); closeBtn();
  const go = id => { m.page = id; m.pg = {}; if (id){ const G0 = groupOfPage(id); m.grp = G0 ? G0.id : null; } };
  const toGroup = id => { m.page = null; m.grp = id; m.pg = {}; };
  const row = (title, line, col, fn, dot) => { const tl = wrap(title, w - 44), ll = line ? wrap(line, w - 44) : [], rh = Math.max(h.thumb(2), (tl.length + ll.length)*10 + 8);
    return {h: rh + 3, draw: by => { nine(g, 'plate', x + 8, by, w - 16, rh, 4);
      const ty = by + Math.round((rh - (tl.length + ll.length)*10)/2) + 1;
      tl.forEach((l, j) => T(g, l, x + 16, ty + j*10, col)); ll.forEach((l, j) => T(g, l, x + 16, ty + (tl.length + j)*10, DIM));
      T(g, '›', x + w - 16, by + Math.round(rh/2) - 4, FAINT, 'right');
      h.hits.push({x: x + 8, y: by, w: w - 16, h: rh, fn}); }}; };
  if (!P && !hbGroup(m.grp)){
    // the contents: Common questions, then the groups by what the player needs
    B.push(h.tb(g, 'A short page for each part of the guild, by what you need.', x + 10, w - 44, FAINT, 6));
    const Qp = HANDBOOK.find(p => p.qa);
    if (Qp) B.push(row(Qp.title.toUpperCase(), 'What players ask most', GOLD, () => go(Qp.id)));
    B.push({h: 4, draw: () => {}});
    for (const Gp of HB_GROUPS) B.push(row(Gp.name, Gp.line, CREAM, () => toGroup(Gp.id)));
    h.pagedBlocks(g, 'hb_contents', B, x, y + 20, w, y + ht - 8);      // below the close button, so no row's plate meets it on a later page
    h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  if (!P){
    // a group: its pages, a row each
    const Gp = hbGroup(m.grp);
    B.push({h: 22, draw: by => { chip(h, g, x + 10, by + 2, 'CONTENTS', () => toGroup(null)); }});
    const gl = wrap(Gp.name, w - 20);
    B.push({h: gl.length*10 + 6, draw: by => { gl.forEach((l, j) => T(g, l, x + 10, by + j*10, GOLD)); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + gl.length*10 + 1, w - 20, 1); }});
    for (const id of Gp.pages){ const p = pageById(id); if (p) B.push(row(p.title, null, CREAM, () => go(id))); }
    h.pagedBlocks(g, 'hb_grp_' + Gp.id, B, x, y + 12, w, y + ht - 8);
    h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  const Gp = groupOfPage(P.id), ring = Gp ? Gp.pages.map(pageById).filter(Boolean) : HANDBOOK.filter(p => p.qa);
  const i = Math.max(0, ring.indexOf(P)), prev = ring[(i + ring.length - 1) % ring.length], next = ring[(i + 1) % ring.length];
  B.push({h: 22, draw: by => { chip(h, g, x + 10, by + 2, 'CONTENTS', () => toGroup(Gp ? Gp.id : null));
    if (ring.length > 1){ const nw = textWidth('NEXT') + 12, pw = textWidth('PREVIOUS') + 12;
      chip(h, g, x + w - 30 - nw, by + 2, 'NEXT', () => go(next.id)); chip(h, g, x + w - 36 - nw - pw, by + 2, 'PREVIOUS', () => go(prev.id)); } }});
  if (Gp){ const gl = wrap(Gp.name, w - 20); B.push({h: gl.length*10 + 1, draw: by => gl.forEach((l, j) => T(g, l, x + 10, by + j*10, FAINT))}); }
  const tl = wrap(P.title.toUpperCase(), w - 20);
  B.push({h: tl.length*10 + 6, draw: by => { tl.forEach((l, j) => T(g, l, x + 10, by + j*10, GOLD)); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + tl.length*10 + 1, w - 20, 1); }});
  const part = (label, text, col) => { const L = wrap(text, w - 20); B.push({h: 12 + L.length*10 + 5, draw: by => { T(g, label, x + 10, by, FAINT); L.forEach((l, j) => T(g, l, x + 10, by + 11 + j*10, col)); }}); };
  part('WHAT IT IS', P.what, CREAM);
  if (P.qa) for (const [q, a, id] of P.qa){ const Q = wrap(q, w - 32), A = wrap(a, w - 32), to = pageById(id), L = wrap('› ' + (to ? to.title.toUpperCase() : ''), w - 32), rh = (Q.length + A.length + L.length)*10 + 8;
    B.push({h: rh + 3, draw: by => { nine(g, 'plate', x + 8, by, w - 16, rh, 4);
      Q.forEach((l, j) => T(g, l, x + 14, by + 4 + j*10, GOLD)); A.forEach((l, j) => T(g, l, x + 14, by + 4 + (Q.length + j)*10, CREAM)); L.forEach((l, j) => T(g, l, x + 14, by + 4 + (Q.length + A.length + j)*10, TERM));
      h.hits.push({x: x + 8, y: by, w: w - 16, h: rh, fn: () => go(id)}); }}); }
  if (P.keys && P.keys.length){ B.push({h: 12, draw: by => T(g, 'KEY POINTS', x + 10, by, FAINT)});
    for (const [key, text] of P.keys){ const L = wrap(text, w - 30), rh = L.length*10 + 4, link = key[0] === '>' ? key.slice(1) : null;
      B.push({h: rh + 2, draw: by => { T(g, '·', x + 13, by + 1, GOLD);
        let done = false; L.forEach((l, j) => { const ly = by + 1 + j*10, tm = !done && termIn(key, l);
          if (!tm){ T(g, l, x + 20, ly, CREAM); return; }
          done = true; const a = l.slice(0, tm[0]), b = l.slice(tm[0], tm[0] + tm[1]), c = l.slice(tm[0] + tm[1]);
          const m = a.match(/^(.*\s)((?:a|an|the|of|to|in|on|at|by|and|or|for) )$/i), a1 = m ? m[1] : a;      /* a small word before the term is its own run, so the run never ends on it */
          T(g, a1, x + 20, ly, CREAM); if (m) T(g, m[2], x + 20 + textWidth(a1), ly, CREAM); T(g, b, x + 20 + textWidth(a), ly, TERM); T(g, c, x + 20 + textWidth(a + b), ly, CREAM); });
        if (link) h.hits.push({x: x + 8, y: by - 1, w: w - 16, h: rh + 2, fn: () => go(link)});
        else h.hits.push({x: x + 8, y: by - 1, w: w - 16, h: rh + 2, tip: key}); }}); }
    B.push({h: 4, draw: () => {}}); }
  part('WHERE', P.where, '#c9c1dc');
  if (goOf(P)) B.push({h: 24, draw: by => { h.button(g, x + 10, by + 2, w - 20, 'GO THERE', null); h.hits[h.hits.length - 1].fn = () => goThere(h, P); }});
  h.pagedBlocks(g, 'hb_' + P.id, B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
