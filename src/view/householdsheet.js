/* The household and the pack on screen (iq-m5-041), drawn in the HUD's own style by the UI engine's rules (one page when
   it fits, else pages with arrows; every line in full; numbers tinted by font.text):
   - householdTab: the household's sheet (the Guild screen's HOUSEHOLD tile, iq-m5-176): the lodge and its beds, who hires (the Steward by the Purse, or you),
     each kind of helper with how many, their wage and what they give, HIRE and LET GO when hiring is in your hands, who
     is out on an errand, the wages in the ledger;
   - packBlocks: the Company sheet's PACK tab: what the Company carries home, who each piece is for, the gems, relics and
     curios, and what happened to the pack lately.
   A tap on a kind of helper, the lodge, the wages or the pack opens a brief popup saying what it is and what it is for
   (HOUSEHOLD_TIPS in sim/household.js, PACK_TIPS in sim/pack.js; the glossary helper wires the same words app-wide). */
import { whole } from '../sim/numfmt.js';
import { careStock } from '../sim/care.js';
import { onDay, dateWord } from '../sim/calendar.js';
import { nine, blit } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { ROLES, ROLE_ORDER, HOUSEHOLD_TIPS, members, countOf, wantOf, stewardWant, beds, lodgeUp, roleOpen, staffed, householdWages, householdLine, whyNoHire, hireHelper, letGo, errandsOut, whereWord, stateOf } from '../sim/household.js';
import { fixPack, packLine, PACK, packCap, PACK_TIPS, companyAway } from '../sim/pack.js';
import { gearVerdict } from '../sim/verdict.js';      // the one verdict, as the item card's (14 Dec)
import { placeName } from '../sim/company.js';
import { period } from '../sim/ledger.js';
import { gemName } from '../sim/forge.js';
import { RELICS } from '../sim/relics.js';
import { STAGES, hallStage } from '../sim/hallgrid.js';
import { itemIcon } from './gearart.js';
import { tipOf, HOW_COL } from './tips.js';
import { householdHead, householdGroups } from './guildlists.js';      // the household in the shared menu pattern (iq-m5-335h)
import { headBox, stickTitles } from './mustersheet.js';

const RCOL = {com: '#bdb6cc', anc: '#ffcf5a', leg: '#f39a48', exa: '#f0708f', epi: '#d08af0', rar: '#6aaef4', unc: '#7fd06a'};
const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a';
const n1 = v => whole((Math.round(v*10)/10));
const say = (h, text) => { h.note = {text, t: 0}; };

/* the brief popup as a block on the sheet's page (so the UI engine sizes the sheet to it): a term's title, what it is and
   what it is for; a tap anywhere on the sheet closes it */
/* the glossary's key for each of the household's own popups, so they show the same HOW as the tips */
const HH_KEY = {household: 'household', lodge: 'lodge', wages: 'householdWages', novice: 'helper:novice', porter: 'helper:porter', cook: 'helper:cook', clerk: 'helper:clerk', courier: 'helper:courier',
  scout: 'helper:scout', aide: 'helper:healer', apprentice: 'helper:apprentice', groom: 'helper:groom', gardener: 'helper:gardener', chapter: 'helper:steward'};
const withHowOf = (tip, key) => { const t = key && tipOf(key); return t && t.how ? Object.assign({}, tip, {how: t.how}) : tip; };
export function tipBlock(h, g, tip, x, w, close){
  const pw = w - 24, rows = []; for (const l of wrap(tip.title, pw - 16)) rows.push([l, GOLD]); for (const l of wrap(tip.what, pw - 16)) rows.push([l, CREAM]); for (const l of wrap(tip.forWhat, pw - 16)) rows.push([l, DIM]);
  if (tip.how) for (const l of wrap(tip.how, pw - 16)) rows.push([l, HOW_COL]);      // and how (iq-m5-044)
  const ph = rows.length*10 + 12;
  return {h: ph + 6, draw: by => { nine(g, 'slate', x + 12, by, pw, ph, 4); rows.forEach(([l, c], i) => T(g, l, x + 20, by + 6 + i*10, c)); h.hits.unshift({x: x + 12, y: by, w: pw, h: ph, fn: close}); }};
}
/* ---------------------------------------------------------------- the household (the Guild screen's HOUSEHOLD tile) */
export function householdTab(h, g, x, y, w, ht){
  if (h.modal.tip && HOUSEHOLD_TIPS[h.modal.tip]){ const m = h.modal; h.pagedBlocks(g, 'householdtip', [tipBlock(h, g, withHowOf(HOUSEHOLD_TIPS[m.tip], HH_KEY[m.tip]), x, w, () => { m.tip = null; })], x, y, w, y + ht - 8); return; }      // the brief popup, alone on the page
  const G = h.guild, m = h.modal, B = [], save = () => h.onGuild && h.onGuild(), mine = G.charter && G.charter.stewardBuilds === false, L = members(G), st = hallStage(G);
  // letting one of them go, asked first on its own card; then UNDO a few seconds (iq-m5-324a, the user)
  if (m.letGo && ROLES[m.letGo]){ const role = m.letGo, who = members(G).filter(q => q.role === role && q.state !== 'chapter').sort((a, b) => b.id - a.id)[0];
    if (!who){ m.letGo = null; } else { const R = ROLES[role], CB = [];
      CB.push(h.tb(g, `LET GO ${who.name.toUpperCase()}?`, x + 10, w - 20, GOLD, 4));
      CB.push(h.tb(g, `${who.name}, ${/^[aeiou]/i.test(R.one) ? "an" : "a"} ${R.one}, leaves the household with a week's thanks, and ${R.board ? 'their board' : `${R.wage} gold a day`} is saved. What they did for the guild goes with them until another is hired.`, x + 10, w - 20, CREAM, 8));
      CB.push({h: 30, draw: by => { const bw = Math.floor((w - 30)/2); h.button(g, x + 10, by, bw, 'LET GO', null, '#ff9a8a'); h.hits[h.hits.length - 1].fn = () => { m.letGo = null;
          const nm = h.withUndo(`${who.name} has left the household.`, () => letGo(G, role)); save(); if (!nm) say(h, 'Nobody to let go.'); };
        h.button(g, x + 20 + bw, by, bw, 'KEEP THEM', null, GOLD); h.hits[h.hits.length - 1].fn = () => { m.letGo = null; }; }});
      h.pagedBlocks(g, 'householdgo', CB, x, y, w, y + ht - 8); return; } }
  const tipRow = (key, text, col, after) => { const tl = wrap(text, w - 20); return {h: tl.length*10 + (after || 0), draw: by => { tl.forEach((l, i) => T(g, l, x + 10, by + i*10, col)); h.hits.push({x: x + 6, y: by - 2, w: w - 12, h: tl.length*10 + 2, fn: () => { m.tip = key; }}); }}; };
  { const HD = householdHead(G, mine), bh = headBox(h, g, x, 0, w, HD.title, HD.body, HD.tip, true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, HD.title, HD.body, HD.tip)}); }      /* (who and the wages first, iq-m5-335h) */
  B.push(tipRow('household', householdLine(G), DIM, 4));
  B.push(tipRow('lodge', lodgeUp(G) ? `The household lodge, ${STAGES[st].toLowerCase()}: ${beds(G)} beds (more as the seat grows: 6, 18, then 40).` : 'The household lodge is a roofless foundation in the west of the Quarter. It is raised once the hall is restored.', FAINT, 4));
  B.push(mine ? tipRow('wages', 'Hiring is in your hands (the Charter\'s BUILDING AND HIRING). Hire and let go below.', FAINT, 6)
    : h.tbGo(g, `The Steward hires by the Purse (${G.charter.purse}), keeping the reserve in hand. To hire and let go yourself, put hiring in your hands on the Charter.`, x + 10, w - 20, FAINT, 6, 'HIRE MYSELF', () => h.open({k: 'charter', ct: 'money', prev: h.modal}), 'charter', 'householdWages'));      // (no dead end: the Charter a button away, the owner, 14 Dec)
  for (const [, gt, gtip, roles] of householdGroups(G)){ B.push({h: 16, title: true, draw: by => { h.tipT(g, gt, x + 10, by + 3, GOLD, 'left', gtip); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});      /* EMPLOYED, NONE HIRED YET, LATER (iq-m5-335h) */
  for (const role of roles){ const R = ROLES[role], open = roleOpen(G, role), have = countOf(G, role), want = wantOf(G, role);
    const head = `${R.name}  ·  ${have}${want ? ` of ${mine ? want : stewardWant(G, role)}` : ''}`, wage = R.board ? 'Wage: their board, half a gold a day' : `Wage: ${R.wage} gold a day each`;
    const noHire = mine && open ? whyNoHire(G, role) : null;      /* the HIRE button greyed, and why under the row */
    const sub = wrap(open ? `${R.fx} ${wage}.${want ? ` ${Math.round(staffed(G, role)*100)}% of the effect now.` : ''}${noHire ? ` ${noHire}` : ''}` : `They come with ${R.arrive}.`, w - (mine && open ? 96 : 30));
    const bh = 12 + sub.length*10 + 4;
    B.push({h: bh + 3, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by - 2, w - 16, bh);
      T(g, head, x + 14, by + 1, open ? CREAM : FAINT); sub.forEach((l, i) => T(g, l, x + 14, by + 11 + i*10, open ? DIM : FAINT));
      const rowHit = {x: x + 8, y: by - 2, w: w - 16, h: bh, fn: () => { m.tip = role; }};      /* (the row's own tap goes in after its buttons, so HIRE and LET GO are hit first: iq-m5-323c) */
      if (mine && open){ const bx = x + w - 78;
        h.button(g, bx, by, 64, 'HIRE', null, noHire ? FAINT : GOLD); h.hits[h.hits.length - 1].fn = () => { const why = whyNoHire(G, role); if (why){ say(h, why); return; } const q = hireHelper(G, role, 'you'); save(); say(h, q ? `${q.name} walks over from Greywater to join the household.` : 'Nobody could be taken on.'); };
        if (have && bh >= 46){ h.button(g, bx, by + 22, 64, 'LET GO', null, DIM); h.hits[h.hits.length - 1].fn = () => { m.letGo = role; }; } }
      h.hits.push(rowHit); }});
    if (mine && open && have && bh < 46) B.push({h: 24, draw: by => { h.button(g, x + w - 78, by, 64, 'LET GO', null, DIM); h.hits[h.hits.length - 1].fn = () => { m.letGo = role; }; }}); } }      /* (asked first on its card, iq-m5-324a) */
  // who is out now
  const out = L.filter(q => stateOf(G, q) !== 'home');
  if (out.length){ B.push({h: 12, draw: by => T(g, 'ON THE ROAD', x + 10, by + 2, FAINT)});
    for (const q of out.slice(0, 6)) B.push(h.tb(g, `${q.name}, ${ROLES[q.role].one}: ${whereWord(G, q)}.`, x + 10, w - 20, DIM, 2)); }
  { const P = period(G, 'week'), wk = P ? (P.o.household || 0) : 0; B.push(h.tb(g, `Household wages this week: ${whole(wk)} gold (in the ledger as Household). A day's wages now: ${n1(householdWages(G))} gold.`, x + 10, w - 20, FAINT, 4)); }
  const log = (((G.realm || {}).household || {}).log || []).slice(-2).reverse(); for (const e of log) B.push(h.tb(g, `${onDay(e.day, G)}: ${e.text}`, x + 10, w - 20, FAINT, 2));
  B.push(h.tb(g, 'They never fight: when raiders come they bar themselves in the chapel. Every errand is a journey, so a helper out on one is on the road, not in the Quarter.', x + 10, w - 20, FAINT, 2));
  h.pagedBlocks(g, 'household', stickTitles(B), x, y, w, y + ht - 8);
}
/* the popups are blocks on the page now (tipBlock); a tap anywhere else on the sheet closes one */
export function householdPop(h, g, x, y, w, ht){ const m = h.modal; if (m.tip) h.hits.push({x, y, w, h: ht, fn: () => { m.tip = null; }}); }

/* ---------------------------------------------------------------- the Company sheet's PACK tab: blocks for its pages */
export function packBlocks(h, g, x, w, B){
  if (h.modal.tip && PACK_TIPS[h.modal.tip]){ const m = h.modal; B.push(tipBlock(h, g, withHowOf(PACK_TIPS[m.tip], m.tip), x, w, () => { m.tip = null; })); return; }      // the brief popup, alone on the page
  const G = h.guild, m = h.modal, P = fixPack(G), gear = P.items.filter(it => it.kind !== 'curio'), cur = P.items.filter(it => it.kind === 'curio');
  const tipRow = (key, text, col, after) => { const tl = wrap(text, w - 20); return {h: tl.length*10 + (after || 0), draw: by => { tl.forEach((l, i) => T(g, l, x + 10, by + i*10, col)); h.hits.push({x: x + 6, y: by - 2, w: w - 12, h: tl.length*10 + 2, fn: () => { m.tip = key; }}); }}; };
  // the head in two short lines (the user, 14 Dec: "so confusing text diarrhoea"): the counts, then what happens to them;
  // the longer words are in each line's popup (a tap)
  { const cap = packCap(G), nG = gear.length, nR = P.relics.length, away = companyAway(G);
    const head = !nG && !P.gems.length && !nR && !cur.length ? packLine(G) : [`${nG} of ${cap.gear} gear`, `${P.gems.length} of ${cap.gems} gems`, nR ? (nR === 1 ? '1 relic' : `${nR} relics`) : '', cur.length ? `${cur.length} curio${cur.length > 1 ? 's' : ''}` : ''].filter(Boolean).join(', ') + '.';
    B.push(tipRow('packLoad', head, GOLD, 2));
    B.push(tipRow('wornAtOnce', away ? 'Better pieces go straight on; the rest is unpacked at the hall.' : 'At the hall the pack is unpacked into the stash.', FAINT, 2));
    B.push(h.tb(g, `Care for the hurt: ${careStock(G)}.`, x + 10, w - 20, DIM, 6, 'care')); }      // sim/care.js
  for (const it of gear){ const V = gearVerdict(G, it, 'pack'), who = V && V.k === 'give', nl = wrap(`${it.name}  ·  ${it.power}`, w - 50), sub = wrap(`${V ? V.line.replace(/\.$/, '') : 'Nobody gains from it'}  ·  ${it.got && it.got.how === 'bought' ? 'bought' : it.got && it.got.how === 'worn' ? 'taken off' : 'found'} at ${placeWord(it.got)}`, w - 50);
    B.push({h: Math.max(24, (nl.length + sub.length)*10 + 4) + 3, draw: by => { blit(g, 'sslot', x + 10, by); if (it.rar !== 'com') blit(g, 'sring_' + it.rar, x + 10, by); blit(g, itemIcon(it), x + 11, by + 1);
      nl.forEach((l, i) => T(g, l, x + 34, by + 2 + i*10, RCOL[it.rar] || CREAM)); sub.forEach((l, i) => T(g, l, x + 34, by + 2 + (nl.length + i)*10, who ? GREEN : FAINT));
      h.hits.push({x: x + 6, y: by - 2, w: w - 12, h: Math.max(24, (nl.length + sub.length)*10 + 4), fn: () => h.tip({item: it, where: 'pack'}), tip: {item: it}}); }}); }      /* (a piece in the pack opens its card, iq-m5-324a; its line is the card's one verdict, sim/verdict.js, 14 Dec) */
  if (P.gems.length) B.push(h.tb(g, `Gems: ${P.gems.map(q => gemName(q.gem)).join(', ')}.`, x + 10, w - 20, DIM, 4));
  for (const r of P.relics) B.push(h.tb(g, `A relic for a podium in the hall: ${RELICS[r.id][0]} (${r.from}).`, x + 10, w - 20, GOLD, 4));
  if (cur.length) B.push(tipRow('cabinet', `Curios for the archive's cabinet: ${cur.map(c => c.name).join(', ')}.`, DIM, 4));
      // (the Cabinet's one home is the Guild screen's CABINET, iq-m5-176; its tip says so)
  const log = P.log.slice(-4).reverse(); if (log.length){ B.push({h: 12, draw: by => T(g, 'LATELY', x + 10, by + 2, FAINT)}); for (const e of log) B.push(h.tb(g, `${onDay(e.day, G)}: ${e.text}`, x + 10, w - 20, FAINT, 2)); }
}
export function packPop(h, g, x, y, w, ht){ const m = h.modal; if (m.tip) h.hits.push({x, y, w, h: ht, fn: () => { m.tip = null; }}); }
const placeWord = got => { if (!got || !got.where) return 'the road'; return got.where === 'hall' ? 'the hall' : placeName(got.where); };
