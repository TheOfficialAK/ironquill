/* THE GUILD'S BONDS (iq-m5-292; the user: "where can i see the bonds between heroes", and how bonds factor in). One sheet,
   read only: the Company's pairs together, the strongest friendships and any strains across the guild, a filter by
   hero, and one line on what each step does in play, read from the code (sim/bondread.js says where). Opened from the
   HEROES list (THE GUILD'S BONDS), the Guild screen's BONDS tile and SEE ALL by a hero's bonds on their own page
   (filtered to them); row 'bonds' in view/sheets.js. Drawn by the UI engine's rules: one page when it fits, else pages
   with arrows, never a scroll; every line in full. The filter's choice (m.hero) and the chooser (m.pop) live on the
   sheet's own modal, never the guild. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip, bar } from './header.js';
import { titled } from './sheets.js';
import { STEPS, STEP_DOES, companyPairs, friendships, strains, heroPairs, neutralCount, filterList, stepCounts, nameOf, isFounder, heroTies } from '../sim/bondread.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e';
export const WORD_COL = {Close: '#f2c55e', Friendly: '#8fd46a', Neutral: '#a39cba', Cool: '#9ccbd8', 'At odds': '#ff8a7a'};
const BAR_COL = {Close: '#c9a24a', Friendly: '#6aa84f', Neutral: '#6f6888', Cool: '#5f8fa8', 'At odds': '#c0504a'};
const BAR_W = 56;

function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }

/* a heading with its tip */
function head(h, g, x, w, label, tip){ return {h: 16, draw: by => { g.fillStyle = '#2a2536'; g.fillRect(x + 8, by + 11, w - 16, 1); h.tipT(g, label, x + 10, by + 1, GOLD, 'left', tip); }}; }
/* a pair: the names on the left (whole, wrapped), the word on the right with a small bar under it */
function pairRow(h, g, x, w, G, p, who){
  const ww = Math.max(BAR_W, textWidth(p.word)) + 8, label = who ? nameOf(G, who) : `${nameOf(G, p.a)} and ${nameOf(G, p.b)}`, L = wrap(label, w - 28 - ww), rh = Math.max(18, L.length*10 + 6);
  return {h: rh + 2, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, rh);
    L.forEach((l, i) => T(g, l, x + 13, by + 2 + i*10, CREAM));
    T(g, p.word, x + w - 13, by + 1, WORD_COL[p.word] || DIM, 'right'); bar(g, x + w - 13 - BAR_W, by + 11, BAR_W, p.bar, BAR_COL[p.word]);
    h.tipHit(x + 8, by - 2, w - 16, rh, 'bond:' + p.word); }};
}
/* a line of chips: [label, fn, tip] each, wrapped to the width */
function chips(h, g, x, w, list){
  const rows = [[]]; let used = 0; for (const c of list){ const cw = textWidth(c[0]) + 12 + 8; if (used + cw > w - 20 && rows[rows.length - 1].length){ rows.push([]); used = 0; } rows[rows.length - 1].push(c); used += cw; }
  return {h: rows.length*24 + 2, draw: by => rows.forEach((R, i) => { let cx = x + 10; for (const [label, fn, tip, col] of R){ cx += chip(h, g, cx, by + 4 + i*24, label, fn, col) + 8; h.withTip(tip); } })};
}

/* a hero's ties in words: closest and coldest (own: said of the hero whose bonds these are) */
function tieLine(G, t, own){ const c = t.close ? `closest to ${nameOf(G, t.close.other)} (${t.close.word})` : null, k = t.cold ? `coldest with ${nameOf(G, t.cold.other)} (${t.cold.word})` : null;
  const s = [c, k].filter(Boolean).join(', '); return own ? `${s.charAt(0).toUpperCase()}${s.slice(1)}.` : `${nameOf(G, t.name)}: ${s}.`; }
export function bondsSheet(h, g, x, y, w, ht){
  const G = h.guild, m = h.modal, B = [], tb = (s, col, tip, after) => B.push(h.tb(g, s, x + 10, w - 20, col, after == null ? 4 : after, tip));
  panel(g, x, y, w, ht, 'THE GUILD\'S BONDS');
  if (m.hero && !(G.heroes || {})[m.hero]) m.hero = null;      // a hero since let go: back to the whole guild
  // the chooser: every hero, the Company first, then by name; a tap filters the sheet to them
  if (m.pop === 'pick'){
    tb('Choose a hero to see every bond they have.', DIM, 'bondsFilter', 6);
    for (const n of filterList(G)){ const L = wrap(nameOf(G, n) + (isFounder(n) ? ', a founder' : ''), w - 40), rh = Math.max(h.thumb(), L.length*10 + 8), on = m.hero === n;
      B.push({h: rh + 3, draw: by => { g.fillStyle = on ? '#2e4a2a' : '#1c1924'; g.fillRect(x + 8, by - 1, w - 16, rh);
        L.forEach((l, i) => T(g, l, x + 14, by + Math.round((rh - L.length*10)/2) + i*10, on ? GOLD : CREAM));
        h.hits.push({x: x + 8, y: by - 1, w: w - 16, h: rh, fn: () => { m.hero = n; m.pop = null; }, tip: 'bondsFilter'}); }}); }
    h.pagedBlocks(g, 'bonds_pick', B, x, y + 14, w, y + ht - 8);
    h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  const pick = () => { m.pop = 'pick'; };
  if (m.hero){
    // one hero's bonds
    const P = heroPairs(G, m.hero), others = neutralCount(G, m.hero), shown = P.filter(p => p.word !== 'Neutral');
    tb(`${nameOf(G, m.hero)}'s bonds, strongest first.`, CREAM, 'bondsFilter', 2);
    { const t = heroTies(G).find(e => e.name === m.hero); if (t) tb(tieLine(G, t, true), DIM, 'bondsTies', 2); }
    B.push(chips(h, g, x, w, [['CHOOSE A HERO', pick, 'bondsFilter'], ['ALL HEROES', () => { m.hero = null; }, 'bondsSheet', DIM]]));
    for (const p of shown) B.push(pairRow(h, g, x, w, G, p, p.other));
    tb(shown.length ? `Neutral with ${others === 1 ? 'one other' : others ? `the ${others} others` : 'nobody else'} in the guild.` : `Neutral with everyone in the guild so far.`, FAINT, 'bond:Neutral', 6);
  } else {
    const C = stepCounts(G), any = STEPS.filter(s => s !== 'Neutral' && C[s]);
    tb('How close the guild\'s heroes have grown. Closer friends fight better beside each other.', DIM, 'bondsSheet', 2);
    B.push(chips(h, g, x, w, [['CHOOSE A HERO', pick, 'bondsFilter']]));
    // the Company's pairs together
    const CP = companyPairs(G);
    B.push(head(h, g, x, w, 'THE COMPANY', 'bondsCompany'));
    if (CP.length){ const b0 = B.length; for (const p of CP) B.push(pairRow(h, g, x, w, G, p)); for (let i = b0; i < B.length; i++) B[i].keep = 'bondsco'; }      // the Company's pairs on one page, never split
    else tb('No Company yet.', FAINT, 'bondsCompany');
    // the strongest friendships and any strains across the whole guild
    const F = friendships(G), S = strains(G);
    B.push(head(h, g, x, w, 'THE STRONGEST FRIENDSHIPS', 'bondsFriends'));
    if (F.length) for (const p of F) B.push(pairRow(h, g, x, w, G, p)); else tb('None yet: no two heroes are Friendly so far.', FAINT, 'bondsGrow');
    B.push(head(h, g, x, w, 'STRAINS', 'bondsStrains'));
    if (S.length) for (const p of S) B.push(pairRow(h, g, x, w, G, p)); else tb('None: no two heroes are Cool or At odds.', FAINT, 'bondsStrains');
    if (!any.length && !CP.some(p => p.word !== 'Neutral')) tb('Every bond is Neutral so far: they grow as heroes fight and live side by side.', FAINT, 'bondsGrow');
    // each hero's closest and coldest ties across the whole guild, the squads and those at home too (iq-m5-332)
    const TI = heroTies(G); B.push(head(h, g, x, w, 'EACH HERO\'S TIES', 'bondsTies'));
    if (TI.length) for (const t of TI){ const L = wrap(tieLine(G, t), w - 30), rh = L.length*10 + 4; B.push({h: rh + 1, draw: by => { L.forEach((l, i) => T(g, l, x + 13, by + i*10, CREAM)); h.tipHit(x + 8, by - 1, w - 16, rh, 'bondsTies'); }}); }
    else tb('Nobody has grown close or cold to anyone yet.', FAINT, 'bondsTies');
  }
  // what each step does in play, and how bonds grow and wear
  B.push(head(h, g, x, w, 'WHAT EACH STEP DOES', 'bondsSteps'));
  for (const s of STEPS){ const L = wrap(STEP_DOES[s], w - 34);
    B.push({h: 10 + L.length*10 + 4, draw: by => { h.tipT(g, s.toUpperCase(), x + 12, by, WORD_COL[s], 'left', 'bond:' + s); L.forEach((l, i) => T(g, l, x + 16, by + 10 + i*10, FAINT)); h.tipHit(x + 10, by + 8, w - 24, L.length*10 + 2, 'bond:' + s); }}); }
  B.push(head(h, g, x, w, 'HOW THEY GROW AND WEAR', 'bondsGrow'));
  tb('They grow between everyone in the guild: fights side by side in the Company or a squad, days at home in the Quarter, a Party Finder run or a hunt shared, talk on the road and evenings in town.', FAINT, 'bondsGrow');
  tb('A close squad does a little better on its contracts and a cold one a little worse, never by much.', FAINT, 'bondsSquads');
  tb('A pair kept apart for a fortnight or more eases slowly back towards Neutral, never all the way; quarrels, gloating and grudges wear bonds down.', FAINT, 'bondsWear', 6);
  h.pagedBlocks(g, m.hero ? 'bonds_hero' : 'bonds', B, x, y + 14, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
