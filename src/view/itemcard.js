/* The item card (iq-m5-158, the equipment spec's decision 1A, signed off 7 Nov: "one full item card everywhere"). One
   component for every place a piece is shown: a hero's slot and its popup, the stash, the gear sheet's choices, shops,
   the pack, the forge, loot in the feed and on the floor, the auction and THE HAUL. Whatever opens a piece's tip
   ({item}) opens this card instead (view/hud.js tip), so every place has it at once.
   Top to bottom: the name in the rarity's colour in the big letters with its icon in its ring; rarity, base and slot;
   item power. The main number for the hero the card is for (damage a second, toughness or healing a second: sim/
   itemread.js, from the fight's own formulas) with its change against what they wear now, green or red with an arrow;
   for a weapon the blow and the pace. The base's trait after a diamond (sim/bases.js). The affixes, each with a small
   mark by kind (red offence, blue defence, green support, gold utility; a greater one gold with a star), room kept on
   the right for their ranges (the spec's 4A, a later build). The power of a legendary or ancestral piece. Sockets as
   round settings, empty or holding their gem, and the forge's marks. Who can wear it, what it sells and salvages for,
   and the wearer's gear condition. BEST FOR: every hero who could wear it with their own change (a tap makes the card
   theirs). The Steward's line. Tabs THIS PIECE and WORN NOW flip to the piece it would replace.
   The frame grows with the rarity, drawn in canvas: none for common, a thin rule for uncommon, studs for rare, corner
   brackets for epic, a crest for legendary, a double frame with crest, gem and glow for ancestral. It takes the
   sheet's width, pages itself when it runs past the screen (never a scroll bar), and every line opens its tip. View
   only: reading it changes nothing. */
import { gemWords } from '../sim/gemkeep.js';      // gems never lost (iq-m5-353)
import { MASTERWORKS } from '../sim/renowned.js';
import { renownLine, quirkWords, lookWords as renownLook } from '../sim/renownplay.js';      /* named epics and masterworks (iq-m5-353) */
import { siteById, GONE } from '../sim/realm.js';
import { packTag } from '../sim/pack.js';      // a packed piece's why (the Company sheet's PACK)
import { towerLookOpen, setTowerLook, nextTowerLook } from '../sim/climb.js';      /* the tower's look (R10 U8) */
import { dateWord } from '../sim/calendar.js';
import { liveDraw } from './framepace.js';      // something alive drawn: no quiet frame next (iq-m5-281)
import { whole } from '../sim/numfmt.js';
import { fitWord } from '../sim/fitting.js';
import { nine, blit, big } from '../gfx/draw.js';
import { text as T, textWidth, wrap, fit } from '../gfx/font.js';
import { itemIcon } from './gearart.js';
import { affixText, UNIQUE, STATS, canUse, sellPrice, salvageYield, MATERIALS, KIT, affixRange, topRoll, rollAt, pc, skillCalling, powerLine } from '../sim/items.js';
import { TYPES } from '../sim/types.js';
import { POWERS, PWR, powerRange, powerFor, altsOf, setPowerFor, powerText } from '../sim/powers.js';
import { wouldLearn } from '../sim/forge.js';
import { loadout } from '../sim/skills.js';
import { swornOf } from '../sim/itemread.js';
import { baseOf, paceWord, traitOf, TRAIT_WORDS, TRAIT_NAME, BASES } from '../sim/bases.js';
import { typeWord, typeTip } from '../sim/armourtype.js';
import { readFor, bestForAll, stewardWord, conditionOf, wearerOf, MAIN_WORD, pctWord, levelFor } from '../sim/itemread.js';
import { CLASSES, className } from '../sim/classes.js';
import { gemName, gemText, GEMS } from '../sim/forge.js';
import { the } from '../sim/words.js';
import { SETS, SET_COL, SET_POWERS } from '../sim/setdata.js';
import { setsWorn } from '../sim/items.js';
import { twoWords, fourWords, gotOf, wornBy, setFor, setReading } from '../sim/sets.js';
import { KINDS, PRIZES } from '../sim/beastdata.js';
import { rolledWhat } from '../sim/naming.js';
import { lookWords } from './namelook.js';      // the great beasts' prizes (iq-m5-277)

export const RCOL = {com: '#bdb6cc', anc: '#ffcf5a', leg: '#f39a48', epi: '#d08af0', rar: '#6aaef4', unc: '#7fd06a'};
export const RNAME = {com: 'Common', anc: 'Ancestral', leg: 'Legendary', epi: 'Epic', rar: 'Rare', unc: 'Uncommon'};
/* each rarity's ramp, lightest first (hue-shifted: warm lights, cool darks; never black) */
export const RAMP = {com: ['#e8e2f2', '#bdb6cc', '#6f6888', '#3a3448'], unc: ['#d4f4b0', '#7fd06a', '#4a8a3e', '#26422c'], rar: ['#d0e6ff', '#6aaef4', '#3a6ab0', '#22355e'],
  epi: ['#f4d8ff', '#d08af0', '#8a4ab0', '#432862'], leg: ['#ffdcaa', '#f39a48', '#b0582a', '#5a2c22'], anc: ['#fff2bc', '#ffcf5a', '#c08a2a', '#664218'],
  set: ['#c8fff0', '#4fd0b0', '#2a8a74', '#163e3a']};      // a set piece's sea-green (iq-m5-217): the legendary band's frame in its own colour
const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff9a8a', POW = '#f3a85a';
const SLOTW = {keepsake: 'keepsake', keepsake2: 'keepsake', keepsake3: 'keepsake', weapon: 'weapon hand', offhand: 'off hand', helm: 'head', chest: 'body', gloves: 'hands', boots: 'feet', amulet: 'neck', ring: 'finger', ring2: 'finger', trinket: 'trinket'};
const KINDW = {keepsake: 'keepsake', sword: 'sword', axe: 'axe', bow: 'bow', staff: 'staff', mace: 'mace', shield: 'shield', quiver: 'quiver', tome: 'tome', hatchet: 'hand axe', dagger: 'dagger', lute: 'lute', plate: 'plate', leather: 'leather', cloth: 'cloth', ring: 'ring', amulet: 'amulet', trinket: 'trinket'};
/* an affix's kind, for its mark: offence, defence, support or utility */
const AKIND = {dmg: 'o', aspd: 'o', crit: 'o', critDmg: 'o', boss: 'o', adds: 'o', pierce: 'o', stagger: 'o', vs_undead: 'o', vs_cultist: 'o', vs_beast: 'o',
  hp: 'd', armour: 'd', block: 'd', thorns: 'd', save: 'd', leech: 's', potion: 's', mend: 's', heal: 's', ward: 's', cdr: 's', move: 'u', spot: 'u', gold: 'u', find: 'u', search: 'u',
  finisher: 'o', close: 'o', far: 'o', bleed: 'o', sear: 'o', sworn: 'o', chill: 'd', shoulder: 'd', skill: 's', wind: 's', road: 'u'};      // (the fight affixes, iq-m5-170)
const AKCOL = {o: ['#ff9a7a', '#c84a3a', '#5e2222'], d: ['#a8d0ff', '#4a7ad0', '#22305e'], s: ['#b8f0a0', '#4aa84a', '#1e4a2a'], u: ['#ffe08a', '#c8962a', '#5a3a18']};
/* who can wear a piece, in words ("Knights, paladins and berserkers") */
function whoWears(it){ const c = Object.keys(KIT).filter(k => canUse(k, it)).map(k => className(k).toLowerCase() + 's');
  if (c.length >= Object.keys(KIT).length) return 'Anyone'; if (!c.length) return 'Nobody'; const s = c.length === 1 ? c[0] : c.slice(0, -1).join(', ') + ' and ' + c[c.length - 1]; return s[0].toUpperCase() + s.slice(1); }
const num = v => whole(v);
/* where a legendary or an ancestral piece came from (iq-m5-324a): found by whom, where and when; a piece without the
   record (one found before it was kept) says nothing */
const fromWords = it => { const F = it.from; if (!F || F.how !== 'found' || F.day == null) return null; const S = F.where && (siteById(F.where) || (GONE.has(F.where) ? {name: GONE.get(F.where)} : null));
  return `Found by ${F.who}${F.squad ? ` of ${F.squad}` : ''}${S ? ` in ${S.name}` : ''} on ${dateWord(F.day)}.`; };
/* who made a piece, for the card (iq-m5-304): the guild's forge, a commission, a maker, a shop */
const statWord = D => { const S = STATS[D.st]; return S ? S[2](D.v) : ''; };
const madeBy = it => it.mw && MASTERWORKS[it.mw] ? `Made by ${MASTERWORKS[it.mw].maker}: their mark on it.` : it.arms ? 'Taken in a raid from its guild\'s own vault: they will ride to take it back.' : it.forged ? 'Made by the «G» forge: the guild\'s colours on it.' : it.maker || it.made ? null : it.mk ? `Bought in ${it.mk}: its smith\'s mark on it.` : null;
/* an affix's range in words for the card's right edge: "15-22%" */
const rangeText = R => `${pc(R[0]).replace('%', '')}-${pc(R[1])}`;
const temperWord = n => n === 1 ? 'Tempered once' : n === 2 ? 'Tempered twice' : `Tempered ${['', '', '', 'three', 'four', 'five'][n] || n} times`;

/* ------------------------------------------------------------------ the frame, by rarity (drawn in canvas) */
export function drawFrame(g, x, y, w, h, rar0, now){
  nine(g, 'slate', x, y, w, h, 4);
  const R = RAMP[rar0] || RAMP.com, rar = rar0 === 'set' ? 'leg' : rar0, px = (c, a, b, ww, hh) => { g.fillStyle = c; g.fillRect(Math.round(a), Math.round(b), ww || 1, hh || 1); };
  if (rar === 'com') return;
  // a thin rule inside the slate: lit along the top and left, its shade along the bottom and right
  const rule = (k, c0, c1) => { px(c0, x + k, y + k, w - 2*k, 1); px(c0, x + k, y + k, 1, h - 2*k); px(c1, x + k, y + h - k - 1, w - 2*k, 1); px(c1, x + w - k - 1, y + k, 1, h - 2*k); };
  rule(3, R[2], R[3]);
  if (rar === 'anc') rule(5, R[1], R[2]);
  if (rar === 'rar'){ for (const [sx, sy] of [[x + 2, y + 2], [x + w - 4, y + 2], [x + 2, y + h - 4], [x + w - 4, y + h - 4], [x + w/2 - 1, y + 2], [x + w/2 - 1, y + h - 4]]){ px(R[3], sx, sy, 2, 2); px(R[0], sx, sy); px(R[1], sx + 1, sy); } }
  if (rar === 'epi' || rar === 'leg' || rar === 'anc'){      // corner brackets, an L of two tones with a lit edge
    const L = rar === 'epi' ? 8 : 10;
    for (const [cx, cy, dx, dy] of [[x + 1, y + 1, 1, 1], [x + w - 2, y + 1, -1, 1], [x + 1, y + h - 2, 1, -1], [x + w - 2, y + h - 2, -1, -1]]){
      for (let i = 0; i < L; i++){ px(R[3], cx + dx*i, cy); px(R[3], cx, cy + dy*i); px(i < 3 ? R[0] : R[1], cx + dx*i, cy + dy); px(i < 3 ? R[0] : R[1], cx + dx, cy + dy*i); } } }
  if (rar === 'leg' || rar === 'anc'){      // a crest at the top: a small pointed shield over the rule
    const cx = Math.round(x + w/2), cy = y - 3;
    for (let r = 0; r < 9; r++){ const half = r < 5 ? 4 : 8 - r; for (let c = -half; c <= half; c++) px(c === -half || c === half || r === 0 ? R[3] : c < 0 ? R[1] : R[2], cx + c, cy + r); }
    px(R[0], cx - 2, cy + 1, 2, 1); px(R[0], cx - 3, cy + 2, 1, 2);
    if (rar === 'anc'){ px('#7a2a3a', cx - 1, cy + 3, 3, 3); px('#e0505a', cx - 1, cy + 3, 2, 2); px('#ffd0d0', cx - 1, cy + 3); }      // the crest's gem
  }
  if (rar === 'anc' && now != null){      // a slow glow along the top edge
    const a = .1 + .06*Math.sin(now*1.6); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, y, 0, y + 22); gr.addColorStop(0, `rgba(255,207,90,${a.toFixed(3)})`); gr.addColorStop(1, 'rgba(255,207,90,0)'); g.fillStyle = gr; g.fillRect(x + 6, y + 6, w - 12, 16); g.restore(); }
}
/* a small arrow, up (green) or down (red) */
function arrow(g, x, y, up, col){ g.fillStyle = col; for (let i = 0; i < 4; i++) g.fillRect(x + 3 - i, up ? y + i : y + 3 - i, 1 + 2*i, 1); g.fillRect(x + 2, up ? y + 4 : y - 2, 3, 2); }
/* an affix's mark: a small square in its kind's ramp, a star for a greater one */
function amark(g, x, y, a){ const C = AKCOL[AKIND[a.st] || 'u']; g.fillStyle = C[2]; g.fillRect(x, y, 5, 5); g.fillStyle = a.greater ? '#ffcf5a' : C[1]; g.fillRect(x + 1, y + 1, 3, 3); g.fillStyle = a.greater ? '#fff2bc' : C[0]; g.fillRect(x + 1, y + 1, 1, 1); }
/* a socket: a round setting, empty or holding its gem */
function socket(g, x, y, q){ g.fillStyle = '#2a2436'; g.fillRect(x + 1, y, 5, 7); g.fillRect(x, y + 1, 7, 5); g.fillStyle = '#7a7090'; g.fillRect(x + 1, y + 1, 5, 1); g.fillRect(x + 1, y + 1, 1, 4);
  if (!q){ g.fillStyle = '#120e1a'; g.fillRect(x + 2, y + 2, 3, 3); return; }
  const c = (GEMS[q.k] || {}).col || '#ccc'; g.fillStyle = c; g.fillRect(x + 2, y + 2, 3, 3); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x + 2, y + 2, 1, 1); }

/* ------------------------------------------------------------------ the rows
   cardRows(hud, g, G, it, o, x, w): the card's rows [{h, draw(by)}] for a piece, for the hero o.who (else its wearer,
   else the one it suits best). o.where: 'stash', 'pack', 'shop', 'floor', 'auction', 'haul' (said by the opener);
   o.other: the piece it is set against (the WORN NOW tab); o.pick(name): BEST FOR's tap. Tips through hud.tipHit. */
export function cardRows(hud, g, G, it, o, x, w){
  o = o || {}; const rows = [], iw = w - 20, X = x + 10, tip = (a, b, c, d, k) => hud && hud.tipHit && hud.tipHit(a, b, c, d, k);
  const line = (t, col, k, ind, gap) => { const L = wrap(t, iw - (ind || 0)); rows.push({h: L.length*10 + (gap || 0), draw: by => { L.forEach((l, i) => T(g, l, X + (ind || 0), by + i*10, col)); if (k) tip(X - 2, by - 2, iw + 4, L.length*10 + 2, k); }}); };
  const gap = n => rows.push({h: n, draw: () => {}});
  const rule = () => rows.push({h: 6, draw: by => { g.fillStyle = '#3a3448'; g.fillRect(X, by + 2, iw, 1); }});
  const W = wearerOf(G, it), who = o.who && G.heroes[o.who] ? o.who : W ? W.name : (bestForAll(G, it).find(b => b.lvOk && b.d > 0) || bestForAll(G, it)[0] || {}).name, hh = who && G.heroes[who];
  // the name, its icon in its ring, rarity, base and slot, power
  { const NL = []; let cur = ''; for (const wd of it.name.split(' ')){ const t = cur ? cur + ' ' + wd : wd; if (cur && textWidth(t)*1.9 > iw - 30) { NL.push(cur); cur = wd; } else cur = t; } if (cur) NL.push(cur);
    const base = baseOf(it), kw = base ? base.toLowerCase() : KINDW[it.kind] || it.kind, sub = `${it.set ? 'Set piece,' : RNAME[it.rar]} ${kw}  ·  ${SLOTW[it.slot] || it.slot}`, ncol = it.set ? SET_COL : RCOL[it.rar];
    rows.push({h: Math.max(26, NL.length*15 + 2), draw: by => { blit(g, 'sslot', X, by); if (it.rar !== 'com') blit(g, 'sring_' + it.rar, X, by); blit(g, itemIcon(it), X + 1, by + 1);
      NL.forEach((l, i) => big(g, l, X + 28, by - 2 + i*15, ncol)); tip(X - 2, by - 2, iw + 4, NL.length*15 + 2, 'itemCard'); }});
    rows.push({h: 10, draw: by => { const a = T(g, sub, X, by, DIM); tip(X - 2, by - 2, a + 4, 12, it.set ? 'itemSet' : 'rarity:' + it.rar); }});
    { const tw = typeWord(it); if (tw) rows.push({h: 10, draw: by => { const a = T(g, `Worn as ${tw}`, X, by, DIM); tip(X - 2, by - 2, a + 4, 12, typeTip(it)); }}); }      // how it is made (iq-m5-242)
    // the name is the look (iq-m5-304, G8): a named legendary's base and power under its name, what its name shows, who made it
    { const rw = it.dn ? rolledWhat(it) : null; if (rw) line(rw[0].toUpperCase() + rw.slice(1) + '.', '#e8c89a', 'rolledName');
      if (it.wasUnique) line('One of a kind: the guild holds the unique of its kind already, so this one came as its own.', '#c8b890', 'oneOfAKind');
      const lw = lookWords(it); if (lw) line(lw, DIM, 'nameLook');
      const mk = madeBy(it); if (mk) line(mk, '#c8b890', 'makerMark');
      const fw = fromWords(it); if (fw) line(fw, '#c8b890', 'itemFrom'); }      /* where a legendary came from (iq-m5-324a) */
    if (it.beast && PRIZES[it.beast]) line(`Taken from ${KINDS[it.beast] ? KINDS[it.beast].name : 'a great beast'}: ${PRIZES[it.beast].what}.`, '#e6a26a', 'beastPrize');      // a great beast's prize, its own piece (iq-m5-277)
    rows.push({h: 12, draw: by => { const a = T(g, `Item power ${num(it.power)}`, X, by, DIM); tip(X - 2, by - 2, a + 4, 12, 'power'); if (it.locked){ T(g, 'LOCKED', X + iw, by, GOLD, 'right'); tip(X + iw - 40, by - 2, 42, 12, 'locked'); } }}); }
  // the main number for the hero the card is for, with its change; a weapon's blow and pace
  if (hh && canUse(hh.cls, it)){
    const R = readFor(hh, it, o.slot), d = R.ch[R.main], val = R.now[R.main], same = R.cur === it, canNow = canUse(hh.cls, it, hh.lv || 1);
    rule();
    rows.push({h: 10, draw: by => { const a = T(g, `FOR ${who.toUpperCase()}${same ? ', WORN NOW' : R.cur ? ', AGAINST ' + (R.cur.name.length > 26 ? 'WHAT THEY WEAR' : the(R.cur.name).toUpperCase()) : ', AN EMPTY SLOT'}`, X, by, FAINT); tip(X - 2, by - 2, a + 4, 12, same ? 'wornNow' : 'cardChange'); }});
    rows.push({h: 18, draw: by => { const vs = num(val), bw = big(g, vs, X, by - 1, CREAM); const wx = X + bw + 6; const ww = T(g, MAIN_WORD[R.main], wx, by + 5, DIM); tip(X - 2, by - 2, bw + ww + 12, 18, R.main);
      if (!same && Math.abs(d) >= .0005){ const up = d > 0, c = up ? GREEN : RED, ax = wx + ww + 8; arrow(g, ax, by + 5, up, c); T(g, pctWord(d), ax + 9, by + 5, c); tip(ax - 2, by, 50, 14, 'cardChange'); }
      else if (!same) T(g, 'no change', wx + ww + 8, by + 5, FAINT); }});
    if (!canNow) line(`${who} can wear it from level ${levelFor(it.power)}.`, '#ffb070', 'power');
    if (it.slot === 'weapon'){ const c = CLASSES[hh.cls], B = R.now, lo = c.dmg[0]/((c.dmg[0] + c.dmg[1])/2)*B.blow, hi = c.dmg[1]/((c.dmg[0] + c.dmg[1])/2)*B.blow, pw = paceWord(it);
      line(`${num(lo)} to ${num(hi)} a blow  ·  ${(1/B.period).toFixed(1)} a second${pw ? '  ·  ' + pw : ''}`, DIM, pw ? 'pace:' + (BASES[baseOf(it)] || {}).pace : 'dps'); }
    const others = ['dps', 'tough', 'hps'].filter(k => k !== R.main && R.now[k] > 0 && Math.abs(R.ch[k]) >= .005).map(k => `${pctWord(R.ch[k])} ${MAIN_WORD[k]}`);
    if (others.length && !same) line(others.join('  ·  '), DIM, 'cardChange');
  }
  // the base's trait (weapon, shield, the body's armour kind)
  { const t = traitOf(it); if (t){ const L = wrap(TRAIT_WORDS[t], iw - 10); rows.push({h: L.length*10 + 2, draw: by => { g.fillStyle = '#c8962a'; g.fillRect(X + 2, by + 1, 1, 5); g.fillRect(X + 1, by + 2, 3, 3); g.fillStyle = '#ffe08a'; g.fillRect(X + 2, by + 2, 1, 1);
      L.forEach((l, i) => T(g, l, X + 10, by + i*10, '#e8d29a')); tip(X - 2, by - 2, iw + 4, L.length*10 + 2, 'base:' + t); }}); } }
  // the affixes, each with its mark, its range on the right with a small bar for where the roll sits, a gold pip for a
  // top roll, a star for a greater one (iq-m5-170, the spec's 4A); a skill-tied one names its calling, a sworn friend who
  if ((it.affixes || []).length){ rule();
    for (const a of it.affixes){ const R = affixRange(a), rt = R ? rangeText(R) : null, top = topRoll(a), diff = o.other && !(o.other.affixes || []).some(b => b.st === a.st), rw = rt ? textWidth(rt) + 12 + (top ? 8 : 0) + (a.greater ? 8 : 0) + (diff ? 6 : 0) : 0;      // (the pip, the star and the change mark take room too: the range never runs into the words, iq-m5-203)
      const sc = a.st === 'skill' && a.sk ? skillCalling(a.sk) : null, tail = sc && (!hh || hh.cls !== sc) ? ` (a ${className(sc).toLowerCase()}'s skill)` : '';
      const L = wrap(affixText(a) + tail, iw - 12 - rw - 8), sw = a.st === 'sworn' && who ? swornOf(G, who) : null;
      rows.push({h: Math.max(L.length*10, R ? 15 : 10), draw: by => { amark(g, X, by + 1, a); L.forEach((l, i) => T(g, l, X + 10, by + i*10, a.greater ? GOLD : CREAM));
        let rx = X + iw - (diff ? 6 : 0);
        if (a.greater){ T(g, '*', rx, by, GOLD, 'right'); rx -= 8; }
        if (top){ g.fillStyle = '#7a5418'; g.fillRect(rx - 4, by + 2, 4, 4); g.fillStyle = GOLD; g.fillRect(rx - 4, by + 2, 3, 3); g.fillStyle = '#fff2bc'; g.fillRect(rx - 4, by + 2, 1, 1); tip(rx - 6, by - 1, 8, 9, 'topRoll'); rx -= 8; }
        if (rt){ const tw = T(g, rt, rx, by, FAINT, 'right'), bx = rx - tw, bwid = tw, at = Math.round(rollAt(a)*(bwid - 2));
          // the bar for where the roll sits, under the range and clear of its digits and their shadow (the user's photo, 11 Nov: the tick sat over them)
          g.fillStyle = '#3a3448'; g.fillRect(bx, by + 11, bwid, 1); g.fillStyle = top ? GOLD : '#a39cba'; g.fillRect(bx + at, by + 10, 2, 3);
          tip(bx - 2, by - 2, tw + 4, 14, 'affixRange'); }
        if (diff){ g.fillStyle = GOLD; g.fillRect(X + iw - 2, by + 3, 2, 2); }
        tip(X - 2, by - 2, iw - rw - 4, L.length*10 + 2, a.greater ? 'greaterRoll' : 'stat:' + a.st); }});
      if (sw) line(sw.length ? `Sworn friends: ${sw.join(', ')}` : 'No close friend yet: the affix waits for one.', sw.length ? DIM : FAINT, 'swornWho', 10); } }
  // a legendary or ancestral piece's power: a named unique's own, or a power of the library with its strength, the range
  // it rolls in and a bar for where it sits (iq-m5-199, the spec's 5A); a power made for another calling shows as the
  // card's hero's own (sim/powers.js powerFor, the user's 12 Dec ask), its first face and the other callings' under it,
  // dimmed; a skill the hero does not carry says why it rests
  { const PL = powerLine(it, hh); if (PL){ const L = wrap(PL.text, iw); rule();
      const R = PL.pid ? powerRange(PL.pid, PL.anc) : null, rt = PL.range, at = R ? Math.max(0, Math.min(1, (PL.v - R[0])/((R[1] - R[0]) || 1))) : 0;
      rows.push({h: 12 + L.length*10, draw: by => { const nw = T(g, PL.name.toUpperCase(), X, by, POW); tip(X - 2, by - 2, nw + 4, 12, PL.tip);
        if (rt){ const tw = T(g, rt, X + iw, by, FAINT, 'right'), bx = X + iw - tw, bp = Math.round(at*(tw - 2)); g.fillStyle = '#3a3448'; g.fillRect(bx, by + 9, tw, 1); g.fillStyle = POW; g.fillRect(bx + bp, by + 8, 2, 3); tip(bx - 2, by - 2, tw + 4, 14, 'powerRange'); }
        L.forEach((l, i) => T(g, l, X, by + 12 + i*10, '#f6c896')); tip(X - 2, by + 10, iw + 4, L.length*10 + 2, PL.own ? PL.tip : 'legPower'); }});
      const A = it.pw && !PL.own ? altsOf(it.pw.id, it.slot) : null;
      if (A){ const home = POWERS[it.pw.id][1], cw = c => className(c).toLowerCase();
        if (PL.turned) line(`Made for a ${cw(home)}: ${PL.home.name}. ${PL.home.text} For ${who}, a ${cw(hh.cls)}, it is ${PL.name}.`, FAINT, 'powerTurns');
        const others = Object.keys(A).filter(c => c !== home && (!hh || c !== hh.cls) && canUse(c, it)).map(c => `${className(c)} ${POWERS[A[c]][0]}`);
        if (others.length) line(`For other callings: ${others.join('  ·  ')}.`, FAINT, 'powerTurns'); }
      if (it.pw && hh){ const E = powerFor(it.pw.id, it.pw.v, hh.cls, it.slot), P = E && PWR[E.id]; let why = null;
        if (!E) why = `A power for another type of hero: it does nothing for ${who}.`;
        else if (P[4]){ let car = null; try { car = loadout(hh, G).map(q => q.id); } catch (e) { car = null; } if (car && !car.includes(P[4])) why = `${who} does not carry the skill it changes: it rests until they do.`; }
        if (why) line(why, FAINT, 'powerIdle'); }
      if (it.imprinted) line('Imprinted at the forge from the Armourer\'s Roll.', '#c8b890', 'imprint');
      const wl = it.pw && !wearerOf(G, it) ? wouldLearn(G, it) : null; if (wl) line(wl === 'new' ? 'The forge has not learned this power: salvaging the piece teaches it to the Armourer\'s Roll.' : 'Stronger than the Armourer\'s Roll holds: salvaging it teaches the forge the stronger.', '#c8b890', 'rollLearn'); } }
  // a named epic or a masterwork (iq-m5-353, G14 and G15): where it is from, its sure affix and its quirk
  if (it.named || it.mw){ const rl = renownLine(it), qk = quirkWords(it), D = it.qk; rule();
    if (rl) line(rl, '#e8c878', it.named ? 'namedEpic' : 'masterwork');
    if (qk && D) line(`Its quirk: ${qk} (${statWord(D)}).`, DIM, 'quirk');
    { const lk = renownLook(it); if (lk) line(`To look at: ${lk}.`, FAINT, it.named ? 'namedEpic' : 'masterwork'); } }
  // a set piece's set (iq-m5-217, the spec's 7A): its name in sea-green, the four pieces lit as the card's hero wears them,
  // the two- and four-piece bonuses lit once they are worn, and a word when the set is not made for this hero
  if (it.set && SETS[it.set.id]){ const S = SETS[it.set.id], sid = it.set.id, worn = hh ? (setsWorn(hh.gear || {})[sid] || []) : [], n = worn.length, got = gotOf(G, sid), np = S.pieces.length, NW = ['', 'one', 'two', 'three', 'four', 'five']; rule();
    rows.push({h: 12, draw: by => { const a = T(g, S.name.toUpperCase(), X, by, SET_COL); tip(X - 2, by - 2, a + 4, 12, 'iset:' + sid); if (hh){ const t = n ? `${who} wears ${n >= np ? 'all ' + NW[np] : NW[n]}` : `${who} wears none`; T(g, t, X + iw, by, FAINT, 'right'); } }});
    // WORN BY (iq-m5-302, the Armoury Plan's G6): the set's type of hero, its callings and the paths that join it
    { const L = wrap(wornBy(sid), iw); rows.push({h: L.length*10 + 2, draw: by => { L.forEach((l, i) => T(g, l, X, by + i*10, DIM)); tip(X - 2, by - 2, iw + 4, L.length*10 + 2, S.type ? 'htype:' + S.type : 'wornBy'); }}); }
    // the pieces held and missing, as small pictures for the hero the card is read for: bright worn, dimmer the guild's, dark not found yet
    rows.push({h: 24, draw: by => { S.pieces.forEach((q, p) => { const on = worn.includes(p), seen = got.includes(p), x = X + p*22;
        g.fillStyle = on ? SET_COL : seen ? '#2a5a52' : '#2a2834'; g.fillRect(x, by, 20, 20); g.fillStyle = '#16141e'; g.fillRect(x + 1, by + 1, 18, 18);
        g.save(); g.globalAlpha = on ? 1 : seen ? .55 : .22; blit(g, itemIcon({slot: q[0], kind: q[0], rar: 'leg', set: {id: sid, p}, ic: q[2]}), x + 2, by + 2); g.restore();
        if (!seen){ g.fillStyle = FAINT; g.fillRect(x + 9, by + 6, 2, 5); g.fillRect(x + 9, by + 13, 2, 2); }
        tip(x - 1, by - 1, 22, 22, 'setHeld'); }); }});
    S.pieces.forEach(([sl, nm], p) => { const on = worn.includes(p), seen = got.includes(p);
      rows.push({h: 10, draw: by => { g.fillStyle = on ? SET_COL : seen ? '#3a6a60' : '#2a2a36'; g.fillRect(X + 2, by + 2, 4, 4); if (on){ g.fillStyle = '#c8fff0'; g.fillRect(X + 2, by + 2, 1, 1); }
        T(g, nm + (on ? '' : seen ? '' : '  (not found yet)'), X + 10, by, on ? CREAM : seen ? DIM : FAINT); tip(X - 2, by - 2, iw + 4, 10, 'iset:' + sid); }}); });
    const fits = !hh || setFor(sid, hh), SA = hh && !fits ? setPowerFor(sid, Math.max(n, np), hh) : null;      // (another type's set on this hero: their own type's nearest power, the 12 Dec ask)
    const four = hh && fits ? `${SET_POWERS[S.power][0]}: ${setReading(sid, hh, who).replace(/^([A-Z])(?=[a-z])/, c => c.toLowerCase())}` : SA ? `${PWR[SA.id][0]}: ${powerText(SA.id, SA.v).replace(/^([A-Z])(?=[a-z])/, c => c.toLowerCase())}` : fourWords(sid);
    const L2 = wrap(`Two pieces: ${twoWords(sid)}.`, iw), L4 = wrap(`All ${NW[np]}: ${four}`, iw), c2 = n >= 2 ? '#a8f0dc' : FAINT, c4 = n >= np && (fits || SA) ? '#a8f0dc' : FAINT;
    rows.push({h: L2.length*10 + 2, draw: by => { L2.forEach((l, i) => T(g, l, X, by + 2 + i*10, c2)); tip(X - 2, by, iw + 4, L2.length*10 + 2, 'itemSet'); }});
    rows.push({h: L4.length*10, draw: by => { L4.forEach((l, i) => T(g, l, X, by + i*10, c4)); tip(X - 2, by - 2, iw + 4, L4.length*10 + 2, 'itemSet'); }});
    if (hh && !fits) line(SA ? `Made for ${TYPES[S.type] ? TYPES[S.type].many : 'another type'}: ${fourWords(sid)} For ${who}, the whole set gives ${PWR[SA.id][0]}.` : `Not of ${who}'s type: the whole set's power does nothing for ${who}, though two pieces still give their stats.`, FAINT, SA ? 'powerTurns' : 'wornBy');
    if (!wearerOf(G, it)) line('A second copy of a set piece salvages into its set\'s seal; four seals make a missing piece at the forge.', '#c8b890', 'setSeal'); }
  // sockets and the forge's marks
  { const S = it.sockets || []; if (S.length){ rule();
      for (const q of S){ const t = q ? `${gemName(q)}: ${gemText(q)}` : 'An empty socket', L = wrap(t, iw - 12);
        rows.push({h: L.length*10, draw: by => { socket(g, X, by, q); L.forEach((l, i) => T(g, l, X + 11, by + i*10, q ? CREAM : FAINT)); tip(X - 2, by - 2, iw + 4, L.length*10 + 2, q ? 'gem:' + q.k : 'socket'); }}); } }
    if (it.lining) line('Lined with ash-feather: 15% less harm from fire. One lined piece a hero.', '#ffb070', 'ashLined');      /* (iq-m5-353) */
    if (gemWords(it)) line(gemWords(it).replace(/^./, c => c.toUpperCase()) + '.', '#c8b890', 'gemsKept');      /* gems never lost (iq-m5-353) */
    else if (it.gemsIn) line(`${it.gemsIn === 1 ? 'A gem' : it.gemsIn + ' gems'} moved in from the piece it replaced.`, '#c8b890', 'gemsKept');
    if (it.temper) line(temperWord(it.temper) + ' at the forge.', '#c8b890', 'forgeMark');
    if (it.finish) line(it.finish === 'star' ? 'Star-forged at Starfall: one affix at the top of its range.' : 'Rime-forged at Frostwold: one affix at the top of its range.', it.finish === 'star' ? '#ffe8a8' : '#bfe6ff', 'ascFinish');      /* (R9, sim/ascension.js) */
    if (it.made && it.made.line) line(it.made.line, '#c8b890', 'tre:commission'); }
  if (it.fit && fitWord(it.fit)) line(fitWord(it.fit), '#c8b890', 'fitting');      // a local craft against a dungeon weather (sim/wayfare.js, iq-m5-189)
  // who can wear it and what it is worth; the wearer's condition
  rule();
  { const y0 = salvageYield(it) || {}, sv = Object.entries(y0).map(([k, v]) => `${v} ${MATERIALS[k].toLowerCase()}`).join(', ');
    line(`${whoWears(it)}, from level ${levelFor(it.power)}.`, DIM, 'itemWho');
    line(`Sells for ${num(sellPrice(it))} gold  ·  salvages into ${sv}`, DIM, 'worth');
    const C = conditionOf(G, it); if (C) line(C.text, C.text.includes('being mended') ? '#ffb070' : DIM, C.tip); }
  // BEST FOR: every hero who could wear it, with their own change; a tap makes the card theirs
  { const BF = bestForAll(G, it, W && W.name).slice(0, 8); if (BF.length){ rule(); rows.push({h: 10, draw: by => { const a = T(g, 'BEST FOR', X, by, FAINT); tip(X - 2, by - 2, a + 4, 12, 'bestFor'); }});
      for (const b of BF){ const t = b.worn ? `${b.name}: wears it` : !b.lvOk ? `${b.name}: from level ${b.from}` : `${b.name}: ${pctWord(b.d)} ${MAIN_WORD[b.main]}`, col = b.worn ? GOLD : !b.lvOk ? FAINT : b.d > .0005 ? GREEN : b.d < -.0005 ? RED : DIM;
        const TL = wrap(t, iw - 6), RH = Math.max(TL.length*10 + 1, hud && o.pick && hud.thumb ? Math.max(11, hud.thumb(0, 28)) : 11), ry = Math.floor((RH - TL.length*10 - 1)/2);      /* (a row a thumb can tap: 28 CSS px, the user's decision of 11 Nov; a long name wraps whole, never squeezed, iq-m5-335a) */
        rows.push({h: RH, draw: by => { const mine = b.name === who; if (mine){ g.fillStyle = 'rgba(242,197,94,.12)'; g.fillRect(X - 2, by - 2, iw + 4, RH); } TL.forEach((l, i) => T(g, l, X + 4, by + ry + i*10, col));
          if (hud && o.pick) hud.hits.push({x: X - 2, y: by - 2, w: iw + 4, h: RH, fn: () => o.pick(b.name), tip: 'bestFor'}); }}); } } }
  // the Steward's line
  { const S = stewardWord(G, it, o.where); rule(); if (o.where === 'pack') line(packTag(G, it).why, '#cfc6e4', 'pack'); else line(S.text, '#cfc6e4', S.tip); }      /* (in the pack: who it is for and why, in plain words, and where it came from; the user, 14 Dec) */
  return rows;
}

/* ------------------------------------------------------------------ the card open over the screen
   hud.cardOpen = {it, who, where, tab, pg}: drawn last (after the sheets), the game running behind it. A tap outside
   closes it; CLOSE closes it; THIS PIECE / WORN NOW flip; the pager turns pages; each line opens its tip over it. */
export function drawCardOpen(hud, g, W, H, top, bottom){
  const O = hud.cardOpen, G = hud.guild; if (!O || !G) return;
  if (globalThis.__IQ_AUDIT){ const A = globalThis.__IQ_AUDIT; A.texts.length = 0; A.boxes.length = 0; if (A.fills) A.fills.length = 0; }      // what was drawn underneath is covered
  const now = performance.now()/1000; liveDraw();
  g.fillStyle = 'rgba(7,6,10,.66)'; g.fillRect(0, 0, W, H);
  const keep = hud.hits; hud.hits = [];
  const x = 12, w = W - 24, it0 = O.it, Wr = wearerOf(G, it0), who = O.who && G.heroes[O.who] ? O.who : Wr ? Wr.name : null;
  // what it would replace on the card's hero (for the WORN NOW tab)
  const hh = (who && G.heroes[who]) || null; let cur = null, sl = null;
  if (!hh){ const b = bestForAll(G, it0).find(q => q.lvOk && q.d > 0) || bestForAll(G, it0)[0]; if (b){ const R = b.R || readFor(G.heroes[b.name], it0); cur = R.cur; sl = R.slot; O.who = b.name; } }
  else if (!Wr || Wr.name !== who){ const R = readFor(hh, it0); cur = R.cur; sl = R.slot; }
  const tabs = cur && cur !== it0, it = tabs && O.tab === 'worn' ? cur : it0;
  const rows = cardRows(hud, g, G, it, {who: O.who || who, where: it === it0 ? O.where : 'worn', other: tabs ? (it === it0 ? cur : it0) : null, slot: sl, pick: n => { O.who = n; O.tab = null; O.pg = 0; }}, x, w);
  hud.hits = [];      // (rows were made, not drawn: their hits come as they draw)
  const TT = hud && hud.thumb ? Math.max(18, hud.thumb(0)) : 18, TAB = tabs ? TT + 4 : 0,      /* (the tabs a thumb's tap tall, iq-m5-215) */ FOOT = 28, PAGER = 24, room = Math.max(120, H - top - bottom - 20) - TAB - FOOT - 14;
  const pages = []; { let cur2 = [], ch = 0; const need = rows.reduce((a, r) => a + r.h, 0), lim = need > room ? room - PAGER : room;
    for (const r of rows){ if (ch + r.h > lim && cur2.length){ pages.push(cur2); cur2 = []; ch = 0; } cur2.push(r); ch += r.h; } if (cur2.length) pages.push(cur2); }
  const pg = Math.min(O.pg || 0, pages.length - 1), bodyH = pages.length > 1 ? Math.max(...pages.map(p => p.reduce((a, r) => a + r.h, 0))) + PAGER : pages[0].reduce((a, r) => a + r.h, 0);
  const ph = bodyH + TAB + FOOT + 14, py = Math.max(top + 8, H - bottom - ph - 8);
  drawFrame(g, x, py, w, ph, it.set ? 'set' : it.rar, now);
  if (globalThis.__IQ_AUDIT && globalThis.__IQ_AUDIT.boxes) globalThis.__IQ_AUDIT.boxes.push({x, y: py, w, h: ph, solid: true, kind: 'card'});
  let by = py + 10;
  if (tabs){ const tw = Math.floor((w - 24)/2);
    for (const [i, k, lab] of [[0, null, 'THIS PIECE'], [1, 'worn', 'WORN NOW']]){ const bx = x + 10 + i*(tw + 4), on = (O.tab || null) === k;
      nine(g, 'plate', bx, by, tw, TT, 4); T(g, fit(lab, tw - 8), bx + tw/2, by + Math.round(TT/2) - 3, on ? GOLD : FAINT, 'center'); if (on){ g.fillStyle = GOLD; g.fillRect(bx + 6, by + TT - 3, tw - 12, 1); }
      hud.hits.push({x: bx, y: by, w: tw, h: TT, fn: () => { O.tab = k; O.pg = 0; }, tip: k ? 'wornNow' : 'itemCard'}); }
    by += TAB; }
  for (const r of pages[pg]){ r.draw(by); by += r.h; }
  if (pages.length > 1) hud.pager(g, x, py + 10 + TAB + bodyH - PAGER + 2, w, pg, pages.length, v => { O.pg = v; });
  const tl = it === it0 && (towerLookOpen(G, 'spire') || towerLookOpen(G, 'roots')), bw = 120, bx = Math.round(x + w/2 - (tl ? bw + 4 : bw/2)), fy = py + ph - FOOT;
  if (tl){ const lx = bx + bw + 8, lab = 'LOOK: ' + (it0.tlook === 'spire' ? 'THE SPIRE' : it0.tlook === 'roots' ? 'THE ROOTS' : 'PLAIN');      // the tower's look: free, a look only
    nine(g, 'plate', lx, fy, bw, 20, 4); T(g, fit(lab, bw - 8), lx + bw/2, fy + 7, it0.tlook ? GOLD : FAINT, 'center');
    hud.hits.push({x: lx, y: fy, w: bw, h: 20, fn: () => { setTowerLook(G, it0, nextTowerLook(G, it0)); }, tip: 'towerLook'}); }
  nine(g, 'plate', bx, fy, bw, 20, 4); T(g, 'CLOSE', bx + bw/2, fy + 7, GOLD, 'center');
  hud.hits.push({x: bx, y: fy, w: bw, h: 20, fn: () => { hud.cardOpen = null; }});
  hud.hits.push({x, y: py, w, h: ph, fn: () => {}}, {x: 0, y: 0, w: W, h: H, fn: () => { hud.cardOpen = null; }});
  const mine = hud.hits; hud.hits = keep; hud.hits.unshift(...mine);
  hud.cardBox = {x, y: py, w, h: ph};
}
/* a card's rows drawn in place (a slot's popup, THE HAUL's open row): returns the height used */
export function drawCardInline(hud, g, G, it, o, x, y, w){ const rows = cardRows(hud, g, G, it, o, x, w); let by = y; for (const r of rows){ r.draw(by); by += r.h; } return by - y; }
