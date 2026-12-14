/* The fitters' shop: which piece the local craft fits (iq-m5-216, the history audit's "built but partial", signed off 11 Nov:
   "a screen to pick which piece a local craft fits"). A local craft (sim/wayfare.js, Hrimgard's fur lining, Reedmarsh's
   oilcloth, Cinderhold's ash veil, Saltmere's sharkskin grip, Highmoor's silk padding) fits one worn piece once a stay
   against one dungeon weather. The Steward picks the most exposed hero's piece unless you choose one here: in person, while
   the Company stays in that town. Your pick is kept (g.realm.wayfare.fitFor) and taken when the hero next goes to the
   fitters this stay; the Steward's pick is marked so you can see what you would be changing.
   Opened from the fitters' shop's sheet (view/lifesheet.js buildingSheet, CHOOSE THE PIECE); its row in view/sheets.js
   ('fitpick'), its one bar at the foot BACK TO the shop. Paged, never scrolled; every line in full; a long press on a piece
   opens its item card. View only but for the choice itself (sim/wayfare.js setFitFor). */
import { nine, blit } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { itemIcon } from './gearart.js';
import { titled } from './sheets.js';
import { placeById } from '../sim/world.js';
import { companyPlace } from '../sim/company.js';
import { fitChoices, setFitFor } from '../sim/wayfare.js';
const SLOT_WORD = {weapon: 'weapon', offhand: 'off hand', helm: 'head', chest: 'chest', gloves: 'hands', boots: 'feet'};      // (the craft's slots, sim/fitting.js FIT)

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a';
const RCOL = {com: '#bdb6cc', anc: '#ffcf5a', leg: '#f39a48', epi: '#d08af0', rar: '#6aaef4', unc: '#7fd06a'};
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
/* the Company here, as the life engine has them (the trip's party in the town), else its members */
const partyHere = (G, place) => { const T0 = G.realm && G.realm.trip; return (T0 && T0.place === place && T0.party && T0.party.length ? T0.party : (G.company && G.company.members) || []).filter(n => G.heroes[n]); };

export function fitSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, P = placeById(m.place), here = companyPlace(G) === m.place;
  panel(g, x, y, w, ht, 'CHOOSE THE PIECE'); closeBtn();
  const C = fitChoices(G, m.place, partyHere(G, m.place)), F = C.F, B = [];
  if (!P || !F){ B.push(h.tb(g, 'No fitters work here.', x + 10, w - 20, FAINT)); h.pagedBlocks(g, 'fitpick', B, x, y + 20, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  B.push(h.tb(g, `The fitters of ${P.name} work ${F.what} into one piece against ${F.against} below ground, once a stay, for a small fee. Choose the piece; if you do not, the Steward picks the most exposed hero's.`, x + 10, w - 20, DIM, 6, 'fitPick'));
  if (!here) B.push(h.tb(g, `The piece is chosen in person, while the Company is in ${P.name}; it is not there now.`, x + 10, w - 20, FAINT, 6));      /* (away: the rows are shown, not offered: the owner, 14 Dec) */
  else if (C.done) B.push(h.tb(g, `This stay's fitting is done. A choice now waits for the Company's next stay in ${P.name}.`, x + 10, w - 20, FAINT, 6));
  const who = C.yours || C.steward;
  B.push(h.tb(g, who ? `${C.yours ? 'Your pick' : 'The Steward\'s pick'}: ${who.n}'s ${(C.rows.find(q => q.n === who.n && q.s === who.s) || {it: {name: 'piece'}}).it.name}.` : 'Every piece it could go on is fitted already.', x + 10, w - 20, C.yours ? GOLD : CREAM, 6));
  if (!C.rows.length) B.push(h.tb(g, 'Nobody of the Company here wears a piece this craft fits.', x + 10, w - 20, FAINT, 4));
  for (const q of C.rows){ const it = q.it, mine = C.yours && C.yours.n === q.n && C.yours.s === q.s, st = C.steward && C.steward.n === q.n && C.steward.s === q.s;      // (marked even under your pick: what you would be changing)
    const state = !q.ok ? (q.why === 'fitted' ? `Already has ${F.what}.` : `Another piece of ${q.n}'s has ${F.what}.`) : mine ? (here ? 'YOUR PICK: tap again to let the Steward choose.' : 'YOUR PICK.') : st ? (C.yours ? 'The Steward would have chosen this one.' : 'THE STEWARD\'S PICK.') : q.was ? `Has ${q.was}: this would take its place.` : here ? 'Tap to choose it.' : '';
    const L1 = wrap(`${q.n}: ${it.name} (${SLOT_WORD[q.s] || q.s})`, w - 50), L2 = state ? wrap(state, w - 50) : [], hh = Math.max(24, (L1.length + L2.length)*10 + 4) + 4;
    B.push({h: hh, draw: by => { const on = mine || (st && !C.yours);
      if (on) nine(g, 'plate', x + 6, by - 2, w - 12, hh - 2, 4);
      blit(g, 'sslot', x + 10, by); if (it.rar !== 'com') blit(g, 'sring_' + it.rar, x + 10, by); blit(g, itemIcon(it), x + 11, by + 1);
      L1.forEach((l, i) => T(g, l, x + 36, by + 2 + i*10, q.ok && here ? RCOL[it.rar] || CREAM : FAINT));
      L2.forEach((l, i) => T(g, l, x + 36, by + 2 + (L1.length + i)*10, !here ? FAINT : mine ? GOLD : st && !C.yours ? GREEN : q.ok ? DIM : FAINT));
      h.hits.push({x: x + 6, y: by - 2, w: w - 12, h: hh - 2, tip: {item: it}, fn: () => {
        if (!here){ h.note = {text: `Only in person: the Company is not in ${P.name}.`, t: 0}; return; }
        if (!q.ok){ h.note = {text: state, t: 0}; return; }
        const r = mine ? setFitFor(G, m.place, null, null, here) : setFitFor(G, m.place, q.n, q.s, here);
        h.note = {text: r !== 'ok' ? 'That piece cannot take this fitting.' : mine ? 'The Steward will choose the piece.' : `The fitters will take ${q.n}'s ${it.name} next.`, t: 0}; h.onGuild && h.onGuild(); }}); }}); }
  B.push(h.tb(g, 'A fitting never raises a stat: its wearer only feels that weather less below ground. A new fitting replaces an old one on the same piece.', x + 10, w - 20, FAINT, 4, 'fitting'));
  h.pagedBlocks(g, 'fitpick', B, x, y + 20, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
