/* THE MAKERS' HALLS (iq-m5-219): Larkspire's four makers and their six one-of-a-kind pieces, and the leaf-runes. In person
   while the Company is in Larkspire (or staying there on the Greenway), by the Wealdkin runner once the Greenway is open.
   Each counter says what it makes, what it does, its price and the standing it wants; nothing is bought by the Steward.
   Paged, never scrolled; every line wrapped in full. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { titled } from './sheets.js';
import { askFirst } from './askfirst.js';      // a purchase asked first (iq-m5-406)
import { counters, whyNotPiece, buyPiece, makersHere, runnerOpen, MAKERS_AT, RUNE_STEP, runePrice, runeSlots, whyNotRune, setRune, fixMakers } from '../sim/makers.js';
import { MAKER_POWERS } from '../sim/powers.js';
import { standingAt, STEPS } from '../sim/places.js';
import { addToStash } from '../sim/guild.js';
import { goods } from '../sim/pack.js';
import { whole } from '../sim/numfmt.js';
const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
const n = v => whole(v);
const say = (h, text) => { h.note = {text, t: 0}; };
const btn = (h, g, x, y, w, label, fn, col) => { h.button(g, x, y, w, label, null, col); h.hits[h.hits.length - 1].fn = fn; };
const RUNES = Object.keys(MAKER_POWERS);
export function makersSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, B = [], here = makersHere(G), run = runnerOpen(G), how = here ? 'person' : run ? 'runner' : null, st = standingAt(G, MAKERS_AT);
  panel(g, x, y, w, ht, 'THE MAKERS\' HALLS'); closeBtn();
  B.push(h.tb(g, here ? `The Company is in Larkspire: the makers sell in person. The Wealdkin call the guild ${st.name}.` : run ? `A Wealdkin runner carries what you buy here home to the hall by the Greenway. The Wealdkin call the guild ${st.name}.` : `The makers sell only in person, while the Company is in Larkspire, until the Greenway is open.`, x + 10, w - 44, DIM, 6, 'makers'));
  for (const C of counters(G)){ const no = how ? whyNotPiece(G, C.id, how) : whyNotPiece(G, C.id, 'person'), L1 = wrap(C.what, w - 30), L0 = wrap(`${C.name}  ·  ${C.maker}`, w - 30);
    const tag = C.sold ? 'THE GUILD HAS IT' : !C.open ? `FOR THOSE CALLED ${C.step.toUpperCase()}` : `${n(C.price)} GOLD  ·  ${C.wears.toUpperCase()}`;
    B.push({h: 10*L0.length + 10*L1.length + 34, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, 10*L0.length + 10*L1.length + 32);
      L0.forEach((l, i) => T(g, l, x + 14, by + 1 + i*10, C.sold ? FAINT : CREAM)); L1.forEach((l, i) => T(g, l, x + 14, by + 1 + (L0.length + i)*10, FAINT)); const yy = by + 1 + (L0.length + L1.length)*10;
      T(g, tag, x + 14, yy + 4, C.sold ? FAINT : C.open ? GOLD : DIM); h.tipHit && h.tipHit(x + 8, by - 2, w - 16, 12, 'makers');
      if (!C.sold && how){ const label = how === 'person' ? 'BUY' : 'SEND BY RUNNER', bw = textWidth(label) + 18;
        btn(h, g, x + w - 14 - bw, yy, bw, label, () => { const buy = () => { const r = buyPiece(G, C.id, how, it => goods(G, it, 'bought', q => addToStash(G, q))); say(h, r.text); if (r.ok) h.onGuild && h.onGuild(); };
          if (no){ buy(); return; } askFirst(h, {title: `Buy ${C.name}?`, lines: [`${n(C.price)} gold goes to ${C.maker}${how === 'person' ? '' : ', and a runner brings it to the hall'}.`, 'The gold is not given back.'], yes: label, act: buy}); }, no ? FAINT : GOLD);      /* (asked first, iq-m5-406) */ } }}); }
  // the leaf-runes: at the top step, in person, one a hero
  B.push(h.tb(g, `LEAF-RUNES  ·  ${n(runePrice(G))} GOLD`, x + 10, w - 20, GOLD, 2, 'leafRune'));
  if (st.step < RUNE_STEP) B.push(h.tb(g, `Cut only for those the Wealdkin call ${STEPS[RUNE_STEP]}; the guild is ${st.name} with them.`, x + 10, w - 20, FAINT, 4));
  else if (!here) B.push(h.tb(g, 'Cut in person only, while the Company is in Larkspire.', x + 10, w - 20, FAINT, 4));
  else { const M = fixMakers(G), heroes = ((G.company || {}).members || []).filter(q => G.heroes[q] && !M.runes[q]);
    if (!heroes.length) B.push(h.tb(g, 'Every hero with the Company carries a leaf-rune already.', x + 10, w - 20, FAINT, 4));
    else { m.rh = heroes.includes(m.rh) ? m.rh : heroes[0]; const slots = runeSlots(G, m.rh); m.rs = slots.includes(m.rs) ? m.rs : slots[0]; m.rr = RUNES.includes(m.rr) ? m.rr : RUNES[0];
      const it = m.rs ? G.heroes[m.rh].gear[m.rs] : null, cyc = (arr, v) => arr[(arr.indexOf(v) + 1) % arr.length];
      B.push(h.tb(g, `Hero: ${m.rh}  ·  Piece: ${it ? it.name : 'none that can take one'}  ·  Rune: ${MAKER_POWERS[m.rr][0]}`, x + 10, w - 20, CREAM, 2));
      B.push({h: 22, draw: by => { const bw = Math.floor((w - 40)/4);
        btn(h, g, x + 10, by + 2, bw, 'HERO', () => { m.rh = cyc(heroes, m.rh); }, DIM); btn(h, g, x + 16 + bw, by + 2, bw, 'PIECE', () => { if (slots.length) m.rs = cyc(slots, m.rs); }, DIM);
        btn(h, g, x + 22 + 2*bw, by + 2, bw, 'RUNE', () => { m.rr = cyc(RUNES, m.rr); }, DIM);
        btn(h, g, x + 28 + 3*bw, by + 2, bw, 'CUT IT', () => { const r = setRune(G, m.rh, m.rr, m.rs); say(h, r.text); if (r.ok) h.onGuild && h.onGuild(); }, whyNotRune(G, m.rh, m.rr, m.rs) ? FAINT : GREEN); }});
      { const why = whyNotRune(G, m.rh, m.rr, m.rs); if (why) B.push(h.tb(g, why, x + 10, w - 20, FAINT, 4, 'leafRune')); } } }      /* (why CUT IT is grey, said beside it: the owner, 14 Dec) */
  h.pagedBlocks(g, 'makers', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
