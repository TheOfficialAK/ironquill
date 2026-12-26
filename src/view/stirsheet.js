/* A dungeon stirring (iq-m5-437, sim/stirsquad.js): the lasting bar that says so on every screen until it is dealt with, and
   the page it opens: how long is left, the Steward's reckoning, which squads can clear it in time (his pick in gold, only a
   suggestion) and why the others cannot, the one on its way with CALL IT BACK, SHOW ON MAP and LET THEM COME. Paged, never
   scrolled. The bar and the page's row: hud.js stirBar, view/sheets.js 'stirsquad'. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { sheetHead } from './ironhead.js';
import { titled } from './sheets.js';
import { siteLevel, HOUR } from '../sim/realm.js';
import { reckon } from '../sim/monraid.js';
import { says } from '../sim/squadnames.js';
import { the, The } from '../sim/words.js';
import { stirNow, stirSquads, sendStir, stirBack, stirLet, stirWords } from '../sim/stirsquad.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff9a8a', AMBER = '#ffb070';
const hw = n => `${n} hour${n === 1 ? '' : 's'}`;

/* its words kept a phrase to a line where they do not all fit on one */
const packed = (s, w) => { const L = []; for (const q of s.split(/\s+·\s+/)){ const n = L.length - 1, one = n >= 0 ? L[n] + '  ·  ' + q : q; if (n >= 0 && textWidth(one) <= w) L[n] = one; else L.push(q); } return L.flatMap(l => wrap(l, w)); };

/* the bar under a screen's header (a dungeon, a town, a camp, a road scene): only while nobody has seen to it. The height it took */
export function stirBar(h, g, x, y, w){
  const Z = stirNow(h.guild); if (!Z || Z.dealt) return 0;
  const L = packed(stirWords(Z), w - 16), bh = L.length*10 + 10, tw = Math.min(w, Math.max(...L.map(l => textWidth(l))) + 14);
  g.fillStyle = '#0a0b0e'; g.fillRect(x, y, tw, bh); g.fillStyle = '#3a2414'; g.fillRect(x + 1, y + 1, tw - 2, bh - 2); g.fillStyle = '#f39a48'; g.fillRect(x + 1, y + 1, 3, bh - 2);
  L.forEach((l, i) => T(g, l, x + 8, y + 5 + i*10, AMBER)); h.hits.push({x, y, w: tw, h: bh, fn: () => h.open({k: 'stirsquad'}), tip: 'monStir'}); return bh + 4; }      /* (tall enough for a thumb between an epic's line and its cards, 441) */
/* the same as a chip over the foot of the map and the hall: there from first to last, green once it is in hand */
export function stirChip(h, g, W, ry){
  const Z = stirNow(h.guild); if (!Z) return; const ok = Z.squad || Z.company, L = packed(stirWords(Z), W - 28), ch = L.length*10 + 4, y = ry - (ch - 14), tw = Math.min(W - 16, Math.max(...L.map(l => textWidth(l))) + 20), x = W - 8 - tw - 2;
  g.fillStyle = '#0a0b0e'; g.fillRect(x, y - 1, tw + 2, ch + 2); g.fillStyle = Z.dealt ? '#1e2620' : '#3a2414'; g.fillRect(x + 1, y, tw, ch); g.fillStyle = ok ? GREEN : '#f39a48'; g.fillRect(x + 1, y, 3, ch);
  L.forEach((l, i) => T(g, l, x + 8, y + 4 + i*10, ok ? GREEN : Z.let ? DIM : AMBER)); h.hits.push({x, y: y - 2, w: tw + 4, h: ch + 4, fn: () => h.open({k: 'stirsquad'}), tip: 'monStir'}); h.tallLast(); }

export function stirSheet(h, g, x, y, w, ht){
  const G = h.guild, Z = stirNow(G), B = [], tb = (s, col, tip, after = 4) => B.push(h.tb(g, s, x + 10, w - 20, col, after, tip)), done = (text, ok) => { h.note = {text, t: 0}; if (ok !== false) h.onGuild && h.onGuild(); };
  nine(g, 'slate', x, y, w, ht); sheetHead(g, x, y, w, titled('A DUNGEON STIRS', w - 20, textWidth));
  if (!Z) tb('Nothing is stirring near the hall now.', FAINT, 'monStir');
  else { const {s, S} = Z, D = the(s.name), but = (label, col, fn, tip, hh = 24) => B.push({h: hh, draw: by => { h.button(g, x + 10, by, w - 20, label, null, col); Object.assign(h.hits[h.hits.length - 1], {fn, tip}); }});
    tb(`${The(s.name)}  ·  level ${siteLevel(G, s)}`, GOLD, 'site:' + s.id, 3);
    tb(Z.left > 0 ? `Its monsters march on «G»'s hall in ${hw(Z.left)}. Clear it before then and nothing comes.` : 'Its monsters are ready to march. Clear it now and nothing comes.', RED, 'monStir');
    tb(reckon(G), DIM, 'monStir', 6);
    if (Z.squad){ const q = Z.squad, T0 = q.trip, a = Math.max(1, Math.ceil(((Z.inside ? T0.done : T0.arrive) - G.clock)/HOUR));
      tb(Z.inside ? `${says(q.name, 'is')} inside, and through it in about ${hw(a)}.` : `${says(q.name, 'is')} on the way: there in about ${hw(a)}.`, GREEN, 'stirSquad');
      if (!Z.inside) but('CALL IT BACK', GREEN, () => { const b = stirBack(G); done(b ? `${says(b.name, 'turns')} back.` : 'It is too late to call it back.', !!b); }, 'stirSquad', 30); }
    else if (Z.company) tb('The Company is bound there to clear it.', GREEN, 'stirSquad', 6);
    const rows = stirSquads(G), ok = rows.filter(z => z.can), no = rows.filter(z => !z.can && !(Z.squad && z.id === Z.squad.id));
    if (!Z.squad){ B.push({h: 12, draw: by => h.tipT(g, 'SEND A SQUAD', x + 10, by, GOLD, 'left', 'stirSquad')});
      if (!ok.length) tb(rows.length ? `No squad can clear it in time. The Company still can, if you send it: SHOW ON MAP, then tap ${D}.` : 'The guild has no squads yet.', AMBER, 'stirSquad');
      for (const z of ok){ const L = wrap([z.pick ? 'The Steward\'s pick' : null, `${z.n} fit, level ${z.lv}`, z.hurt ? `${z.hurt} mending` : null, z.job, z.beaten ? 'beaten back from it once already' : z.hard ? 'under the dungeon\'s level: a hard fight for it' : null].filter(Boolean).join(' · '), w - 28), L2 = wrap(`Through it with ${hw(z.spare)} to spare`, w - 28);
        B.push({h: 25 + (L.length + L2.length)*10 + 3, draw: by => { h.button(g, x + 10, by, w - 20, `SEND ${z.name.toUpperCase()} · ${z.hours} H`, null, z.pick ? GOLD : CREAM); Object.assign(h.hits[h.hits.length - 1], {fn: () => { const why = sendStir(G, z.id); done(why || `${says(z.name, 'sets out')} for ${D}: about ${hw(z.hours)} there and through it.`, !why); }, tip: 'stirSquad'});
          L.concat(L2).forEach((l, i) => T(g, l, x + 14, by + 23 + i*10, i < L.length ? (z.hard || z.beaten ? AMBER : z.pick ? GOLD : DIM) : FAINT)); }}); } }
    if (!Z.squad && no.length > 1 && no.every(z => z.why === no[0].why)) tb(`Every squad: ${no[0].why}.`, FAINT, 'stirSquad', 2);
    else if (!Z.squad){ for (const z of no.slice(0, 5)) tb(`${z.name}: ${z.why}.`, FAINT, 'stirSquad', 2); if (no.length > 5) tb(`And ${no.length - 5} more squad${no.length === 6 ? '' : 's'} that cannot go.`, FAINT, 'stirSquad', 2); }
    B.push({h: 5, draw: () => {}});
    but('SHOW ON MAP', null, () => h.glideTo(s.id), 'showOnMap', Z.squad || Z.company ? 24 : 38);
    if (!Z.squad && !Z.company) but(S.let ? 'LET THEM COME: CANCEL' : 'LET THEM COME', S.let ? GREEN : null, () => { stirLet(G, !S.let); done(S.let ? 'You mean to meet them at the hall.' : 'The warning is back.'); }, 'stirLet'); }
  h.pagedBlocks(g, 'stirsquad', B, x, y + 14, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); }
