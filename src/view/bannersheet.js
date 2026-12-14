/* The guild's banner designer (iq-m5-066e; the user, 1 Nov: "We should be able to change the guild banner design as
   well"). Opened from the Guild screen's BANNER tile (iq-m5-176; the Charter's BANNER row before). One sheet under
   the UI engine's rules (sized to its content, paged with arrows when the screen is short, a BACK bar, nothing cut):
   - the banner as it is now, large, and at its real sizes: on the hall's walls, on the realm map, the Company's standard;
   - DIVISION: eight ways to lay the two colours out (plain, per pale, per fess, quarterly, per bend, per chevron, a
     saltire, a bordure), each tile the banner drawn that way;
   - EMBLEM: twelve hand-drawn emblems or none, each tile the banner with it;
   - the colours: the livery's (bought in the Treasury from rank D, never here: that gold sink is kept).
   - the guild's NAME with RENAME at its top (iq-m5-176: the name and the banner in one place, the proposal's BANNER).
   A tap on a tile changes the design at once, for nothing (sim/livery.js setHeraldry). Cosmetic only. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { DIVISIONS, PLAYER_EMBLEMS, cloth, flagAt, divName, emName } from './bannerart.js';
import { guildCols, heraldryOf, setHeraldry, liveryName, markOpen, setMark } from '../sim/livery.js';
import { treOpen } from '../sim/treasury.js';
import { titled } from './sheets.js';
import { DEFAULT_NAME } from '../sim/guildname.js';      // a sheet's title shows its path (iq-m5-162)

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
/* the design in words: "Per pale, a wolf's head" */
export const bannerWords = G => { const H = heraldryOf(G), e = H.em === 'none' ? '' : emName(H.em).replace(/^A /, 'a ').replace(/^An /, 'an ');
  return H.div === 'plain' ? (e ? e.charAt(0).toUpperCase() + e.slice(1) + ' on a plain field' : 'A plain field') : divName(H.div) + (e ? ', ' + e : ''); };
/* a big banner, scaled up by whole pixels */
function bigBanner(g, G, x, y, k){ const cv = cloth(heraldryOf(G), guildCols(G), 15, 18, 'hang'); g.imageSmoothingEnabled = false; g.drawImage(cv, x, y, cv.width*k, cv.height*k); }
export function bannerSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, H = heraldryOf(G), cols = guildCols(G), B = [], m = h.modal;
  panel(g, x, y, w, ht, 'THE GUILD\'S BANNER'); closeBtn();
  const set = (div, em) => { setHeraldry(G, div, em); h.onGuild && h.onGuild(); };
  // the guild's name: tap RENAME to change it (iq-m5-176, from the Charter)
  { const nl = wrap(G.name || DEFAULT_NAME, w - 130); B.push({h: Math.max(24, nl.length*10 + 8), draw: by => { h.tipT(g, 'NAME', x + 10, by + 6, DIM, 'left', 'banner'); nl.forEach((l, i) => T(g, l, x + 50, by + 6 + i*10, GOLD));
    h.button(g, x + w - 84, by, 74, 'RENAME', null); h.hits[h.hits.length - 1].fn = () => { h.onRename && h.onRename(); }; }}); }
  B.push(h.tb(g, 'Lay the guild\'s two colours out as you like: a division of the field and an emblem. It costs nothing and can be changed any time; the hall, the map, the Company\'s standard and every flag of the guild follow at once.', x + 10, w - 44, FAINT, 6, 'banner'));
  // the banner now: large, then at the sizes it flies at
  B.push({h: 70, draw: by => { bigBanner(g, G, x + 12, by, 3); const words = wrap(bannerWords(G) + '.', w - 90); words.forEach((l, i) => T(g, l, x + 70, by + 2 + i*10, GOLD));
    const sy = by + 8 + words.length*10, sizes = [['HALL', 9, 22, 'hang'], ['MAP', 6, 4, 'flag'], ['STANDARD', 8, 6, 'tail']]; let sx = x + 70;
    for (const [lab, W, Hh, sh] of sizes){ const cw = Math.max(textWidth(lab), W + 6) + 10;
      g.fillStyle = '#3a2a1a'; g.fillRect(sx + 1, sy + 4, 1, 28); flagAt(g, sx + 2, sy + 4, H, cols, W, Hh, 0, sh); T(g, lab, sx, sy + 36, FAINT); sx += cw; } }});
  // the divisions and the emblems as tiles
  const tile = 30, gap = 4, per = Math.max(4, Math.floor((w - 20 + gap)/(tile + gap)));
  const grid = (label, tip, list, on, pick, design) => { B.push({h: 14, draw: by => h.tipT(g, label, x + 10, by + 2, DIM, 'left', tip)});
    for (let r = 0; r*per < list.length; r++){ const row = list.slice(r*per, r*per + per);
      B.push({h: tile + gap, draw: by => row.forEach((q, i) => { const bx = x + 10 + i*(tile + gap), sel = on(q);
        nine(g, 'plate', bx, by, tile, tile, 4); if (sel){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx + .5, by + .5, tile - 1, tile - 1); }
        const cv = cloth(design(q), cols, 13, 16, 'hang'); g.drawImage(cv, bx + Math.round((tile - cv.width)/2), by + Math.round((tile - cv.height)/2));
        h.hits.push({x: bx, y: by, w: tile, h: tile, fn: () => pick(q), tip: tip + ':' + q.id}); })}); } };
  grid('DIVISION', 'banner:division', DIVISIONS, q => q.id === H.div, q => set(q.id, null), q => ({div: q.id, em: H.em}));
  grid('EMBLEM', 'banner:emblem', PLAYER_EMBLEMS, q => q.id === H.em, q => set(null, q.id), q => ({div: H.div, em: q.id}));
  // the Unending's marks (R10 U8): the star and the root-knot, each earned at floor 10 of its way, added or taken off here
  if ((G.realm || {}).unending) for (const [m, nm, way] of [['star', 'THE STAR MARK', 'the Spire'], ['knot', 'THE ROOT-KNOT MARK', 'the Roots']]){ const ok = markOpen(G, m), on = !!(H.marks || []).includes(m);
    B.push(ok ? h.tbGo(g, on ? `${nm.charAt(0) + nm.slice(1).toLowerCase()} is in the banner's upper corner.` : `${nm.charAt(0) + nm.slice(1).toLowerCase()} may be added, earned in ${way}.`, x + 10, w - 20, CREAM, 4, on ? 'TAKE IT OFF' : 'ADD IT', () => { setMark(G, m, !on); h.onGuild && h.onGuild(); }, null, 'bannerMark')
      : h.tb(g, `${nm.charAt(0) + nm.slice(1).toLowerCase()}: earned at floor 10 of ${way}.`, x + 10, w - 20, FAINT, 4, 'bannerMark')); }
  // the name of the tile last chosen, and the colours (the livery's)
  B.push(h.tb(g, `Division: ${divName(H.div)}. Emblem: ${emName(H.em)}.`, x + 10, w - 20, CREAM, 4));
  B.push(treOpen(G, 'livery') ? h.tbGo(g, `Colours: ${liveryName(G).toLowerCase()}, the guild's livery. New colours are sewn through the Treasury's livery.`, x + 10, w - 20, FAINT, 4, 'LIVERY', () => h.open({k: 'treasury', tab: 'holdings', pop: 'livery', prev: h.modal}), 'treasury', 'tre:livery')      // (its button there and then, iq-m5-184; to the livery's own page, not HOLDINGS' list: the owner, 14 Dec)
    : h.tb(g, `Colours: ${liveryName(G).toLowerCase()}, the guild's livery. New colours can be sewn through the Treasury once the guild reaches rank D.`, x + 10, w - 20, FAINT, 4, 'tre:livery'));
  // the guild's device on the Company's shields (iq-m5-304, the Armoury Plan's G8): a switch, look only
  { const on = !!((G.settings || {}).shieldDevice); B.push({h: 26, draw: by => { h.tipT(g, 'SHIELDS', x + 10, by + 8, DIM, 'left', 'shieldDevice');
      h.button(g, x + w - 150, by + 2, 140, on ? 'SHIELDS SHOW: DEVICE' : 'SHIELDS SHOW: PLAIN', null, on ? GOLD : null); h.hits[h.hits.length - 1].fn = () => { (G.settings || (G.settings = {})).shieldDevice = !on; h.onGuild && h.onGuild(); }; h.withTip('shieldDevice'); }}); }
  h.pagedBlocks(g, 'banner', B, x, y + 14, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
  void m;
}
