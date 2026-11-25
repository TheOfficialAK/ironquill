/* The Company's pack on a hero's page (iq-m5-067, the user, 1 Nov: "the hero page shows the Company's pack, so the
   player can see what is held"): what the Company carries (sim/pack.js) as a strip of tiles under the hero, gear by its
   icon and rarity ring, curios by their own picture, relics glowing, gems by their colour; tap one for what it is (its
   tip, with how it is got and what becomes of it). The whole PACK tab (the Company sheet) stays where the pack is sorted.
   One page: the tiles wrap into rows inside the hero page's paged blocks, never a scroll bar. */
import { fixPack, packLine, companyAway } from '../sim/pack.js';
import { blit } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { itemIcon } from './gearart.js';
import { drawCurio } from './curioart.js';
import { CURIOS } from '../sim/curios.js';      /* (a curio's tip only when it is a known curio; else the cabinet's, iq-m5-319) */
import { drawRelic } from './relicart.js';

const GOLD = '#e8b04a', DIM = '#a89c88', FAINT = '#6e6658';
const GEMC = {ruby: '#e84a4a', sapphire: '#4a7ae8', emerald: '#4ac87a', topaz: '#e8c84a', onyx: '#4a4458'};
/* the blocks for the hero page: a heading, the tiles in rows, the pack's line */
export function packStrip(h, g, x, w, B, maxRows, o = {}){      /* (o.brief: an empty pack one short line, the hero pages, iq-m5-334h) */      /* (maxRows: the hero page held to one page shows that many rows, the last tile +N opening the whole pack, 13 Nov) */
  const G = h.guild, P = fixPack(G), tiles = [];
  for (const it of P.items) tiles.push(it.kind === 'curio' ? {k: 'curio', it, tip: it.id && CURIOS[it.id] ? 'curio:' + it.id : 'cabinet'} : {k: 'gear', it, tip: {item: it}});
  for (const r of P.relics) tiles.push({k: 'relic', id: r.id, tip: 'relic:' + r.id});
  for (const q of P.gems) tiles.push({k: 'gem', gem: q.gem || q, tip: `gem:${(q.gem || q).k}:${(q.gem || q).t || 0}`});
  B.push({h: 14, draw: by => { h.tipT(g, 'THE COMPANY\'S PACK', x + 10, by + 3, GOLD, 'left', 'pack'); if (tiles.length) T(g, 'tap one for what it is', x + 16 + textWidth('THE COMPANY\'S PACK'), by + 3, FAINT); }});
  if (!tiles.length && o.brief){ B.pop(); B.push({h: 14, draw: by => { const lw = h.tipT(g, 'THE COMPANY\'S PACK', x + 10, by + 3, GOLD, 'left', 'pack'); h.tipT(g, 'empty', x + 16 + lw, by + 3, FAINT, 'left', 'pack'); }}); return; }
  if (!tiles.length){ const L = wrap(packLine(G) + (companyAway(G) ? ' What the Company buys or finds away from the hall travels in it.' : ''), w - 20); B.push({h: L.length*10 + 4, draw: by => { L.forEach((l, i) => T(g, l, x + 10, by + i*10, DIM)); h.tipHit(x + 6, by - 2, w - 12, L.length*10 + 2, 'pack'); }}); return; }
  const per = Math.max(1, Math.floor((w - 20 + 3)/27)); let more = 0;
  if (maxRows && tiles.length > maxRows*per){ more = tiles.length - (maxRows*per - 1); tiles.length = maxRows*per - 1; tiles.push({k: 'more'}); }
  const rows = Math.ceil(tiles.length/per);
  for (let r0 = 0; r0 < rows; r0++){ const row = tiles.slice(r0*per, r0*per + per);
    B.push({h: 27, draw: by => row.forEach((t, i) => { const sx = x + 10 + i*27, sy = by;
      blit(g, 'sslot', sx, sy); const now = performance.now()/1000;
      if (t.k === 'more'){ T(g, `+${more}`, sx + 12, sy + 8, GOLD, 'center'); h.hits.push({x: sx, y: sy, w: 25, h: 25, fn: () => h.open({k: 'company', tab: 'pack', prev: h.modal}), tip: 'pack'}); return; }
      if (t.k === 'gear'){ if (t.it.rar && t.it.rar !== 'com') blit(g, 'sring_' + t.it.rar, sx, sy); blit(g, itemIcon(t.it), sx + 1, sy + 1); }
      else if (t.k === 'curio') drawCurio(g, t.it.id, sx + 12, sy + 12, 2);
      else if (t.k === 'relic') drawRelic(g, t.id, sx + 12, sy + 13, now, 1);
      else { const c = GEMC[t.gem.k] || '#c8c8d8'; g.fillStyle = '#1a1620'; g.fillRect(sx + 7, sy + 7, 10, 10); g.fillStyle = c; g.fillRect(sx + 8, sy + 8, 8, 8); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(sx + 9, sy + 9, 3, 2); }
      h.hits.push({x: sx, y: sy, w: 25, h: 25, tip: t.tip}); })}); }
  const L = wrap(packLine(G), w - 20); B.push({h: L.length*10 + 6, draw: by => L.forEach((l, i) => T(g, l, x + 10, by + 3 + i*10, DIM))});
}
