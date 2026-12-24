/* The item card (iq-m5-158, the equipment spec's decision 1A, signed off 7 Nov: "one full item card everywhere"). One
   component for every place a piece is shown: a hero's slot and its popup, the stash, the gear sheet's choices, shops,
   the pack, the forge, loot in the feed and on the floor, the auction and THE HAUL. Whatever opens a piece's tip
   ({item}) opens this card instead (view/hud.js tip), so every place has it at once.
   Made plain (the owner, 14 Dec: "tapping a equipment launched a window i don't know what to make of"). Top to bottom:
   THE VERDICT in the big letters, the one the shops, the pack and the stash say too (sim/verdict.js: "Better for Hazel
   Redd: +3% overall", or nobody gains and it is sold or scrapped), with its act as the main brass button at the foot
   (view/cardacts.js, or a shop's own BUY or ADD); the name in the rarity's colour with its icon, rarity, base and slot,
   item power; ONE COMPARE against what the card's hero wears, the two pieces side by side (a tap on a column shows that
   piece's card), the overall change first (the Steward's own measure, sim/run.js fitGain) and then the two or three of
   their numbers that move most in plain words; for a weapon the blow and the pace; the base's trait; the affixes, each
   with a small mark by kind and how well it rolled in a word; a legendary's power; a named piece's story; a set;
   sockets and forge marks; WHO GAINS, three heroes it betters with SHOW ALL for the rest; and DETAILS, folded: how it
   looks, who made it, who can wear it from which level, what it sells and salvages for, the wearer's condition.
   (412, the owner, 19 Dec: the page in a clear order) now top to bottom: what it is (name, rarity, base, slot, item power)
   with the verdict under it; the compare against what is worn; its stats (trait, affixes, sockets, forge marks); its
   power (a legendary's, a named piece's, a set's); who can use it (WHO GAINS on a loose piece only: worn gear is never
   offered to another hero; the callings and the level); DETAILS folded; last what it sells and salvages for.
   The frame grows with the rarity, drawn in canvas: none for common, a thin rule for uncommon, studs for rare, corner
   brackets for epic, a crest for legendary, a double frame with crest, gem and glow for ancestral. It takes the
   sheet's width, pages itself when it runs past the screen (never a scroll bar), and every line opens its tip. View
   only: reading it changes nothing (its button's act is cardacts.js's). */
import { setKnown, openShow } from './setshow.js'; import { chip } from './header.js';
import { gemWords } from '../sim/gemkeep.js';      // gems never lost (iq-m5-353)
import { MASTERWORKS } from '../sim/renowned.js';
import { renownLine, quirkWords, lookWords as renownLook } from '../sim/renownplay.js';      /* named epics and masterworks (iq-m5-353) */
import { siteById, GONE } from '../sim/realm.js';
import { packTag } from '../sim/pack.js';      // a packed piece's why (the Company sheet's PACK)
import { towerLookOpen, setTowerLook, nextTowerLook } from '../sim/climb.js';      /* the tower's look (R10 U8) */
import { dateWord } from '../sim/calendar.js';
import { liveDraw } from './framepace.js';
import { FEEL, stillMotion, feelSettled } from './tapfeel.js';      // the card rises and drops (14 Dec)
import { MOTION, ease } from './uiengine.js';      // something alive drawn: no quiet frame next (iq-m5-281)
import { whole } from '../sim/numfmt.js';
import { fitWord } from '../sim/fitting.js';
import { nine, blit, big } from '../gfx/draw.js';
import { text as T, textWidth, wrap, fit } from '../gfx/font.js';
import { itemIcon, setBody } from './gearart.js';
import { affixText, UNIQUE, STATS, canUse, sellPrice, salvageYield, MATERIALS, KIT, affixRange, topRoll, rollAt, pc, skillCalling, powerLine } from '../sim/items.js';
import { TYPES } from '../sim/types.js';
import { POWERS, PWR, powerRange, powerFor, altsOf, setPowerFor, powerText } from '../sim/powers.js';
import { wouldLearn } from '../sim/forge.js';
import { loadout } from '../sim/skills.js';
import { swornOf } from '../sim/itemread.js';
import { baseOf, paceWord, traitOf, TRAIT_WORDS, TRAIT_NAME, BASES } from '../sim/bases.js';
import { typeWord, typeTip } from '../sim/armourtype.js';
import { readFor, conditionOf, wearerOf, MAIN_WORD, levelFor } from '../sim/itemread.js';
import { gearVerdict, gainWord, matsWord } from '../sim/verdict.js';      // one verdict for card, shops, pack and stash (the owner, 14 Dec)
import { fitGain, seatWeights } from '../sim/run.js';
import { cardActs } from './cardacts.js';
import { ON_BRASS } from '../gfx/iron.js';      // light letters on a brass button (412, the user 19 Dec: "black on yellow is weird")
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
export const RAMP = {com: ['#e6e8ec', '#bdb6cc', '#707684', '#3a404c'], unc: ['#d4f4b0', '#7fd06a', '#4a8a3e', '#26422c'], rar: ['#d0e6ff', '#6aaef4', '#3a6ab0', '#22355e'],
  epi: ['#f4d8ff', '#d08af0', '#8a4ab0', '#432862'], leg: ['#ffdcaa', '#f39a48', '#b0582a', '#5a2c22'], anc: ['#fff2bc', '#ffcf5a', '#c08a2a', '#664218'],
  set: ['#c8fff0', '#4fd0b0', '#2a8a74', '#163e3a']};      // a set piece's sea-green (iq-m5-217): the legendary band's frame in its own colour
const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff9a8a', POW = '#f3a85a';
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
   cardRows(hud, g, G, it, o, x, w): the card's rows [{h, draw(by)}] for a piece, for the hero o.who (else the one the
   verdict gives it to, else its wearer, else the one it suits best). o.where: 'stash', 'pack', 'shop', 'floor', 'auction',
   'haul', 'worn' (said by the opener); o.subject: the piece the card is about when it shows the piece worn now (it);
   o.other: the piece it is set against; o.pick(name): a name under WHO GAINS sets the card against that hero; o.flip(k):
   the compare's columns (null this piece, 'worn' the piece worn now), o.shown the one shown; o.st: the card's folds
   {all, det}. Tips through hud.tipHit.
   The card made plain (the owner, 14 Dec: "tapping a equipment launched a window i don't know what to make of"): the
   verdict on top (drawCardOpen, sim/verdict.js); one compare against what the hero wears, side by side, the overall
   change first and then the two or three numbers that move most; WHO GAINS, three then SHOW ALL; each affix said as how
   well it rolled, never a range of numbers; the fine print folded under DETAILS. */
const FOLDS = new WeakMap();      // (a card drawn in place keeps its folds by the piece)
const foldsOf = it => { let f = FOLDS.get(it); if (!f){ f = {all: false, det: false}; FOLDS.set(it, f); } return f; };
/* how well an affix or a power rolled, in a word (rollAt: where it sits in its range, 0 to 1) */
export const rollWord = at => at >= .9 ? 'top roll' : at >= 2/3 ? 'rolled high' : at < 1/3 ? 'rolled low' : 'middling';
export function cardRows(hud, g, G, it, o, x, w){
  o = o || {}; const rows = [], iw = w - 20, X = x + 10, tip = (a, b, c, d, k) => hud && hud.tipHit && hud.tipHit(a, b, c, d, k), st = o.st || foldsOf(o.subject || it);
  const line = (t, col, k, ind, gap) => { const L = wrap(t, iw - (ind || 0)); rows.push({h: L.length*10 + (gap || 0), draw: by => { L.forEach((l, i) => T(g, l, X + (ind || 0), by + i*10, col)); if (k) tip(X - 2, by - 2, iw + 4, L.length*10 + 2, k); }}); };
  const gap = n => rows.push({h: n, draw: () => {}});
  const rule = () => rows.push({h: 6, draw: by => { g.fillStyle = '#3a404c'; g.fillRect(X, by + 2, iw, 1); }});
  const TB = hud && hud.thumb ? Math.max(20, hud.thumb(0)) : 20;      // (a button a thumb can tap)
  const button = (label, fn, k, on) => rows.push({h: TB + 4, draw: by => { nine(g, 'plate', X, by + 2, iw, TB, 4); T(g, fit(label, iw - 8), X + iw/2, by + 2 + Math.round(TB/2) - 3, on ? GOLD : CREAM, 'center'); if (hud && hud.hits) hud.hits.push({x: X, y: by + 2, w: iw, h: TB, fn, tip: k}); }});
  const subj = o.subject || it, V = gearVerdict(G, subj, o.subject && o.subject !== it ? null : o.where), W = wearerOf(G, it);
  const pickB = V ? (V.gainers[0] || V.all.find(b => b.lvOk) || V.all[0]) : null;
  const who = o.who && G.heroes[o.who] ? o.who : V && V.k === 'give' ? V.who : W ? W.name : (pickB || {}).name, hh = who && G.heroes[who];
  // the name, its icon in its ring, rarity, base and slot, power
  { const NL = []; let cur = ''; for (const wd of it.name.split(' ')){ const t = cur ? cur + ' ' + wd : wd; if (cur && textWidth(t)*1.9 > iw - 30) { NL.push(cur); cur = wd; } else cur = t; } if (cur) NL.push(cur);
    const base = baseOf(it), kw = base ? base.toLowerCase() : KINDW[it.kind] || it.kind, sub = `${it.set ? 'Set piece,' : RNAME[it.rar]} ${kw}  ·  ${SLOTW[it.slot] || it.slot}`, ncol = it.set ? SET_COL : RCOL[it.rar];
    rows.push({h: Math.max(26, NL.length*15 + 2), draw: by => { blit(g, 'sslot', X, by); if (it.rar !== 'com') blit(g, 'sring_' + it.rar, X, by); blit(g, itemIcon(it), X + 1, by + 1);
      NL.forEach((l, i) => big(g, l, X + 28, by - 2 + i*15, ncol)); tip(X - 2, by - 2, iw + 4, NL.length*15 + 2, 'itemCard'); }});
    rows.push({h: 10, draw: by => { const a = T(g, sub, X, by, DIM); tip(X - 2, by - 2, a + 4, 12, it.set ? 'itemSet' : 'rarity:' + it.rar); }});
    if (it.beast && PRIZES[it.beast]) line(`Taken from ${KINDS[it.beast] ? KINDS[it.beast].name : 'a great beast'}: ${PRIZES[it.beast].what}.`, '#e6a26a', 'beastPrize');      // a great beast's prize, its own piece (iq-m5-277)
    rows.push({h: 12, draw: by => { const a = T(g, `Item power ${num(it.power)}`, X, by, DIM); tip(X - 2, by - 2, a + 4, 12, 'power'); if (it.locked){ T(g, 'LOCKED', X + iw, by, GOLD, 'right'); tip(X + iw - 40, by - 2, 42, 12, 'locked'); } }}); }
  for (const r of o.lead || []) rows.push(r);      /* (412) the open card's verdict, under what the piece is (drawCardOpen) */
  // one compare against what the card's hero wears: the two pieces side by side, the overall change first (sim/run.js
  // fitGain, the Steward's own measure), then the two or three of the hero's numbers that move most, in plain words
  if (hh && canUse(hh.cls, subj)){
    const R = readFor(hh, subj, o.slot), same = R.cur === subj, canNow = canUse(hh.cls, subj, hh.lv || 1), b = V && V.all.find(q => q.name === who), F = same ? null : fitGain(hh, subj, R.slot);
    rule();
    rows.push({h: 10, draw: by => { const a = T(g, `FOR ${who.toUpperCase()}${same ? ', WORN NOW' : R.cur ? '' : ', AN EMPTY SLOT NOW'}`, X, by, FAINT); tip(X - 2, by - 2, a + 4, 12, same ? 'wornNow' : 'cardChange'); }});
    if (R.cur && !same){ const cw = Math.floor((iw - 6)/2), cols = [[subj, null, 'THIS PIECE'], [R.cur, 'worn', 'WORN NOW']], NLs = cols.map(([p]) => wrap(p.name, cw - 36)), ch = 16 + Math.max(...NLs.map(L => Math.max(24, L.length*10 + 12)));
      rows.push({h: ch + 4, draw: by => cols.forEach(([p, k, lab], i) => { const cx = X + i*(cw + 6), on = (o.shown || null) === k, L = NLs[i], cy = by + 2;
        nine(g, 'plate', cx, cy, cw, ch, 4, on ? 'tabOn' : null); T(g, lab, cx + 6, cy + 4, on ? GOLD : FAINT);
        blit(g, 'sslot', cx + 6, cy + 14); if (p.rar !== 'com') blit(g, 'sring_' + p.rar, cx + 6, cy + 14); blit(g, itemIcon(p), cx + 7, cy + 15);
        L.forEach((l, j) => T(g, l, cx + 32, cy + 14 + j*10, p.set ? SET_COL : RCOL[p.rar] || CREAM)); T(g, `power ${num(p.power)}`, cx + 32, cy + 14 + L.length*10, DIM);
        if (hud && hud.hits && o.flip) hud.hits.push({x: cx, y: cy, w: cw, h: ch, fn: () => o.flip(k), tip: k ? 'wornNow' : 'itemCard'}); })}); }
    if (!same){ const gn = b ? b.gain : F.gain, ok = b ? b.ok : F.ok, none = Math.abs(gn) < .0005;
      const word = !canNow ? `${who} wears it from level ${levelFor(subj.power)}` : ok ? 'overall: better' : none ? 'no change overall' : gn > 0 ? 'overall: too small to count' : 'overall: worse';
      rows.push({h: 18, draw: by => { const bw = none ? 0 : big(g, gainWord(gn), X, by - 1, ok ? GREEN : gn < 0 ? RED : CREAM) + 6, ww = T(g, word, X + bw, by + 5, ok ? GREEN : DIM); tip(X - 2, by - 2, bw + ww + 8, 18, 'overallGain'); }});
      const SW = seatWeights(hh.cls), keys = ['dps', 'tough', 'hps'].filter(k => R.was[k] > 0 && Math.abs(R.ch[k]) >= .005).sort((a, c) => (SW[c] || .1)*Math.abs(R.ch[c]) - (SW[a] || .1)*Math.abs(R.ch[a])).slice(0, 3);
      if (keys.length){ const t = keys.map(k => `${MAIN_WORD[k]} ${R.ch[k] > 0 ? 'up' : 'down'} ${pc(Math.abs(R.ch[k]))}`).join('  ·  '); line(t[0].toUpperCase() + t.slice(1), DIM, 'cardChange'); } }
    else rows.push({h: 18, draw: by => { const bw = big(g, num(R.now[R.main]), X, by - 1, CREAM), ww = T(g, MAIN_WORD[R.main], X + bw + 6, by + 5, DIM); tip(X - 2, by - 2, bw + ww + 12, 18, R.main); }});
    if (subj.slot === 'weapon' && it === subj){ const c = CLASSES[hh.cls], B = R.now, lo = c.dmg[0]/((c.dmg[0] + c.dmg[1])/2)*B.blow, hi = c.dmg[1]/((c.dmg[0] + c.dmg[1])/2)*B.blow, pw = paceWord(it);
      line(`${num(lo)} to ${num(hi)} a blow  ·  ${(1/B.period).toFixed(1)} a second${pw ? '  ·  ' + pw : ''}`, DIM, pw ? 'pace:' + (BASES[baseOf(it)] || {}).pace : 'dps'); }
  }
  // the base's trait (weapon, shield, the body's armour kind)
  /* (412, the owner, 19 Dec: the item page "in a clear order") what the piece is, the compare against what is worn, its
     stats (the base's trait, the affixes, sockets and forge marks), its power (a legendary's, a named piece's, a set's),
     who can use it, then what it sells and salvages for; the fine print still folded under DETAILS */
  if (traitOf(it) || (it.affixes || []).length) rule();
  { const t = traitOf(it); if (t){ const L = wrap(TRAIT_WORDS[t], iw - 10); rows.push({h: L.length*10 + 2, draw: by => { g.fillStyle = '#c8962a'; g.fillRect(X + 2, by + 1, 1, 5); g.fillRect(X + 1, by + 2, 3, 3); g.fillStyle = '#ffe08a'; g.fillRect(X + 2, by + 2, 1, 1);
      L.forEach((l, i) => T(g, l, X + 10, by + i*10, '#e8d29a')); tip(X - 2, by - 2, iw + 4, L.length*10 + 2, 'base:' + t); }}); } }
  // the affixes, each with its mark and how well it rolled said on the right in a word (rolled high, middling, rolled
  // low, a top roll in gold; the owner, 14 Dec: the ranges and their bars read as noise), a star for a greater one
  // (iq-m5-170, the spec's 4A); a gold dot marks one the other piece lacks; a skill-tied one names its calling, a sworn friend who
  if ((it.affixes || []).length){
    for (const a of it.affixes){ const R = affixRange(a), top = topRoll(a), rw0 = R ? rollWord(rollAt(a)) : null, diff = o.other && !(o.other.affixes || []).some(b => b.st === a.st), rw = rw0 ? textWidth(rw0) + 10 + (a.greater ? 8 : 0) + (diff ? 6 : 0) : (a.greater ? 8 : 0) + (diff ? 6 : 0);      // (the star and the change mark take room too: the word never runs into the affix, iq-m5-203)
      const sc = a.st === 'skill' && a.sk ? skillCalling(a.sk) : null, tail = sc && (!hh || hh.cls !== sc) ? ` (a ${className(sc).toLowerCase()}'s skill)` : '';
      const L = wrap(affixText(a) + tail, iw - 12 - rw - 4), sw = a.st === 'sworn' && who ? swornOf(G, who) : null;
      rows.push({h: Math.max(L.length*10, 11), draw: by => { amark(g, X, by + 1, a); L.forEach((l, i) => T(g, l, X + 10, by + i*10, a.greater ? GOLD : CREAM));
        let rx = X + iw - (diff ? 6 : 0);
        if (a.greater){ T(g, '*', rx, by, GOLD, 'right'); rx -= 8; }
        if (rw0){ const tw = T(g, rw0, rx, by, top ? GOLD : FAINT, 'right'); tip(rx - tw - 2, by - 2, tw + 4, 12, top ? 'topRoll' : 'rollWord'); }
        if (diff){ g.fillStyle = GOLD; g.fillRect(X + iw - 2, by + 3, 2, 2); }
        tip(X - 2, by - 2, iw - rw - 4, L.length*10 + 2, a.greater ? 'greaterRoll' : 'stat:' + a.st); }});
      if (sw) line(sw.length ? `Sworn friends: ${sw.join(', ')}` : 'No close friend yet: the affix waits for one.', sw.length ? DIM : FAINT, 'swornWho', 10); } }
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
  // a legendary or ancestral piece's power: a named unique's own, or a power of the library with its strength and how
  // well it rolled in a word (iq-m5-199, the spec's 5A; the bar under its range gone, the owner, 14 Dec); a power made for another calling shows as the
  // card's hero's own (sim/powers.js powerFor, the user's 12 Dec ask), its first face and the other callings' under it,
  // dimmed; a skill the hero does not carry says why it rests
  { const PL = powerLine(it, hh); if (PL){ const L = wrap(PL.text, iw); rule();
      const R = PL.pid ? powerRange(PL.pid, PL.anc) : null, rt = PL.range, at = R ? Math.max(0, Math.min(1, (PL.v - R[0])/((R[1] - R[0]) || 1))) : 0;
      rows.push({h: 12 + L.length*10, draw: by => { const nw = T(g, PL.name.toUpperCase(), X, by, POW); tip(X - 2, by - 2, nw + 4, 12, PL.tip);
        if (rt && R){ const rw1 = rollWord(at), tw = T(g, rw1, X + iw, by, at >= .9 ? GOLD : FAINT, 'right'); tip(X + iw - tw - 2, by - 2, tw + 4, 12, 'powerRange'); }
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
    if (setKnown(G, sid)) rows.push({h: 24, draw: by => { chip(hud, g, X, by + 2, 'SEE THE SET', () => { hud.cardOpen = null; openShow(hud, sid); }); hud.withTip('setShow'); }});      // its showpiece (24 Dec, view/setshow.js)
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
  // WHO CAN USE IT. WHO GAINS (the owner, 14 Dec: "no wall of red rows"): the heroes it betters, in the order gear goes, three
  // of them; SHOW ALL lists everyone who could wear it with their overall change, those it would not better faint; a tap sets
  // the card against that hero. (412, the owner, 19 Dec, of an equipped legendary tome: worn gear is never offered to another
  // hero; "it's either better or it's not") Only a loose piece (the stash, the pack, a shop, the floor) lists who gains; a worn
  // one says it stays on its wearer until something better for them replaces it
  rule();
  if (V && V.k === 'worn') line(`${V.who} wears it. Worn gear is not offered to anyone else: it moves on only when something better for ${String(V.who).split(' ')[0]} replaces it.`, DIM, 'wornStays');
  else if (V && V.all.length){ const rest = V.all.filter(b => !b.worn), show = st.all ? V.all : V.gainers.slice(0, 3);
    rows.push({h: 10, draw: by => { const a = T(g, V.gainers.length ? 'WHO GAINS' : 'WHO GAINS: NOBODY NOW', X, by, FAINT); tip(X - 2, by - 2, a + 4, 12, 'whoGains'); }});
    for (const b of show){ const t = b.worn ? `${b.name}: wears it` : b.kept ? `${b.name}: kept for someone else` : !b.lvOk ? `${b.name}: from level ${b.from}` : b.ok ? `${b.name}: ${gainWord(b.gain)} overall` : Math.abs(b.gain) < .0005 ? `${b.name}: no change` : `${b.name}: ${gainWord(b.gain)}${b.gain > 0 ? ', too small to count' : ''}`;
      const col = b.worn ? GOLD : b.ok ? GREEN : FAINT, TL = wrap(t, iw - 6), RH = Math.max(TL.length*10 + 1, hud && o.pick && hud.thumb ? Math.max(11, hud.thumb(0, 28)) : 11), ry = Math.floor((RH - TL.length*10 - 1)/2);      /* (a row a thumb can tap: 28 CSS px, the user's decision of 11 Nov; a long name wraps whole, never squeezed, iq-m5-335a) */
      rows.push({h: RH, draw: by => { if (b.name === who){ g.fillStyle = 'rgba(242,197,94,.12)'; g.fillRect(X - 2, by - 2, iw + 4, RH); } TL.forEach((l, i) => T(g, l, X + 4, by + ry + i*10, col));
        if (hud && hud.hits && o.pick) hud.hits.push({x: X - 2, y: by - 2, w: iw + 4, h: RH, fn: () => o.pick(b.name), tip: 'whoGains'}); }}); }
    if (st.all || rest.length > show.filter(b => !b.worn).length) button(st.all ? 'SHOW FEWER' : `SHOW ALL ${rest.length}`, () => { st.all = !st.all; }, 'whoGains', st.all); }
  line(`${whoWears(it)}, from level ${levelFor(it.power)}.`, DIM, 'itemWho');      /* (412: out of DETAILS, with who can use it) */
  // DETAILS, folded until tapped: how it is made and looks, who made it, where it was found, the wearer's condition
  rule(); button(st.det ? 'HIDE DETAILS' : 'DETAILS', () => { st.det = !st.det; }, 'cardDetails', st.det);
  if (st.det){
    if (setBody(it)) line('Seen on any hero who wears it.', DIM, 'iset:' + it.set.id); else { const tw = typeWord(it); if (tw) line(`Worn as ${tw}.`, DIM, typeTip(it)); }      // how it is made (iq-m5-242)
    // the name is the look (iq-m5-304, G8): a named legendary's base and power under its name, what its name shows, who made it
    { const rw = it.dn ? rolledWhat(it) : null; if (rw) line(rw[0].toUpperCase() + rw.slice(1) + '.', '#e8c89a', 'rolledName');
      if (it.wasUnique) line('One of a kind: the guild holds the unique of its kind already, so this one came as its own.', '#c8b890', 'oneOfAKind');
      const lw = lookWords(it); if (lw) line(lw, DIM, 'nameLook');
      const mk = madeBy(it); if (mk) line(mk, '#c8b890', 'makerMark');
      const fw = fromWords(it); if (fw) line(fw, '#c8b890', 'itemFrom'); }      /* where a legendary came from (iq-m5-324a) */
    const C = conditionOf(G, it); if (C) line(C.text, C.text.includes('being mended') ? '#ffb070' : DIM, C.tip); }
  // last, what it sells and salvages for (412: out of DETAILS, over the card's SELL or SCRAP)
  gap(4); line(`Sells for ${num(sellPrice(it))} gold  ·  salvages into ${matsWord(it)}`, DIM, 'worth');
  return rows;
}

/* ------------------------------------------------------------------ the card open over the screen
   hud.cardOpen = {it, who, where, acts, tab, pg, st}: drawn last (after the sheets), the game running behind it. On top,
   the verdict in the big letters (sim/verdict.js: who it is better for, or that nobody gains and what becomes of it);
   then the rows; at the foot its main button in brass (view/cardacts.js, or the shop's own acts) and CLOSE. A tap
   outside closes it; the compare's columns flip to the piece worn now and back; the pager turns pages; each line opens
   its tip over it. */
/* The card comes and goes (the owner, 14 Dec: "the item card pops up as a sudden full window"): it rises out of where it
   was tapped (O.from: the shelf's piece, the row) over MOTION.card, opening from a small box there to its full size while
   the dim behind fades in; closed, it drops away and fades over MOTION.cardOut (out: {t0}, drawn by hud.js with no taps
   and no part of the layout; returns false once gone). Its taps follow it while it moves. Under the system's reduce
   motion it only fades; the UI audit (and anything it measures) reads it at rest; a tool may pin a moment (FEEL.hold.card) */
export function drawCardOpen(hud, g, W, H, top, bottom, out){
  const O = hud.cardOpen, G = hud.guild; if (!O || !G) return false;
  if (globalThis.__IQ_AUDIT){ const A = globalThis.__IQ_AUDIT; A.texts.length = 0; A.boxes.length = 0; if (A.fills) A.fills.length = 0; }      // what was drawn underneath is covered
  const now = performance.now()/1000; liveDraw();
  const pin = FEEL.hold && FEEL.hold.card != null ? Math.max(0, Math.min(1, FEEL.hold.card)) : null, rest = feelSettled() && pin == null;
  const p = rest ? 1 : pin != null ? ease(pin) : out ? 1 - ease((now - out.t0)/MOTION.cardOut) : ease((now - (O.at || 0))/MOTION.card);
  if (out && p <= 0) return false;
  g.fillStyle = `rgba(8,9,11,${(.66*p).toFixed(3)})`; g.fillRect(0, 0, W, H);
  const keep = hud.hits; hud.hits = [];
  if (!O.st) O.st = {all: false, det: false};
  const x = 12, w = W - 24, it0 = O.it, V = gearVerdict(G, it0, O.where), Wr = wearerOf(G, it0);
  const pickB = V ? (V.gainers[0] || V.all.find(b => b.lvOk) || V.all[0]) : null;
  const who = O.who && G.heroes[O.who] ? O.who : V && V.k === 'give' ? V.who : Wr ? Wr.name : pickB ? pickB.name : null, hh = who ? G.heroes[who] : null;
  // what it would replace on the card's hero (the compare's second column)
  let cur = null, sl = null; if (hh && canUse(hh.cls, it0) && !(Wr && Wr.name === who)){ const R = readFor(hh, it0); cur = R.cur; sl = R.slot; }
  const flip = !!cur && cur !== it0, it = flip && O.tab === 'worn' ? cur : it0;
  // the verdict, in the big letters (each line wrapped at the big letters' width); (412, the owner, 19 Dec: the page in a
  // clear order) a row of the card under what the piece is, no longer over its name
  const vcol = !V ? CREAM : V.k === 'give' ? GREEN : ['kept', 'made', 'soon', 'worn'].includes(V.k) ? GOLD : CREAM, VL = V ? wrap(V.line, Math.floor((w - 20)/1.9)) : [], VM = V && V.most ? wrap(V.most, w - 20) : [], VH = VL.length ? VL.length*15 + VM.length*10 + 6 : 0;      /* (VM: who would gain most, under a 'next in line' verdict) */
  const lead = VL.length ? [{h: VH, draw: by0 => { const by = by0 + 6; VL.forEach((l, i) => big(g, l, x + 10, by - 2 + i*15, vcol)); VM.forEach((l, i) => T(g, l, x + 10, by + VL.length*15 - 1 + i*10, DIM)); hud.tipHit && hud.tipHit(x + 8, by - 2, w - 16, VL.length*15 + VM.length*10, V.tip); }}] : [];
  const rows = cardRows(hud, g, G, it, {who, where: it === it0 ? O.where : 'worn', subject: it0, other: flip ? (it === it0 ? cur : it0) : null, slot: sl, shown: it === it0 ? null : 'worn', st: O.st, lead,
    pick: n => { O.who = n; O.tab = null; O.pg = 0; }, flip: k => { O.tab = k; }}, x, w);
  hud.hits = [];      // (rows were made, not drawn: their hits come as they draw)
  // the foot: the main act in brass (a shop's own, else the verdict's), the tower's look, CLOSE
  const acts = (O.acts || cardActs(hud, G, it0, V)).slice(0, 2), tl = it === it0 && (towerLookOpen(G, 'spire') || towerLookOpen(G, 'roots'));
  const TT = hud && hud.thumb ? Math.max(20, hud.thumb(0)) : 20, FOOT = TT + 8, PAGER = 24, room = Math.max(120, H - top - bottom - 20) - FOOT - 14;
  const pages = []; { let cur2 = [], ch = 0; const need = rows.reduce((a, r) => a + r.h, 0), lim = need > room ? room - PAGER : room;
    for (const r of rows){ if (ch + r.h > lim && cur2.length){ pages.push(cur2); cur2 = []; ch = 0; } cur2.push(r); ch += r.h; } if (cur2.length) pages.push(cur2); }
  const pg = Math.min(O.pg || 0, pages.length - 1), bodyH = pages.length > 1 ? Math.max(...pages.map(p => p.reduce((a, r) => a + r.h, 0))) + PAGER : pages[0].reduce((a, r) => a + r.h, 0);
  const ph = bodyH + FOOT + 14, py = Math.max(top + 8, H - bottom - ph - 8);
  // the motion: opening, a box grows from the tapped point to the card, the card's middle travelling with it; closing, it drops
  let dy = 0, box = null; const moving = p < 1 && !stillMotion();
  if (moving && !out){ const F = O.from || {x: W/2, y: py + ph/2}, sx = Math.max(x, Math.min(x + w - 60, F.x - 30)), sy = Math.max(top, Math.min(H - 30, F.y - 15));
    box = {x: Math.round(sx + (x - sx)*p), y: Math.round(sy + (py - sy)*p), w: Math.round(60 + (w - 60)*p), h: Math.round(30 + (ph - 30)*p)}; dy = Math.round(box.y + box.h/2 - (py + ph/2)); }
  else if (moving) dy = Math.round((1 - p)*Math.min(48, H - py));
  g.save(); if (p < 1) g.globalAlpha = Math.min(1, p*1.6); if (dy) g.translate(0, dy);
  if (box){ g.beginPath(); g.rect(box.x, box.y - dy, box.w, box.h); g.clip(); }
  drawFrame(g, x, py, w, ph, it.set ? 'set' : it.rar, now);
  if (globalThis.__IQ_AUDIT && globalThis.__IQ_AUDIT.boxes) globalThis.__IQ_AUDIT.boxes.push({x, y: py, w, h: ph, solid: true, kind: 'card'});
  let by = py + 10;
  for (const r of pages[pg]){ r.draw(by); by += r.h; }
  if (pages.length > 1) hud.pager(g, x, py + 10 + bodyH - PAGER + 2, w, pg, pages.length, v => { O.pg = v; });
  const fy = py + ph - FOOT, F = acts.map(a => ({label: a.label, main: !!a.main, tip: a.tip, fn: () => { const d0 = FEEL.denied; a.fn(); if (FEEL.denied === d0) hud.cardOpen = null; }}));      /* (refused, it stays open and the button says why: view/tapfeel.js feelDeny) */
  if (tl) F.push({label: 'LOOK: ' + (it0.tlook === 'spire' ? 'THE SPIRE' : it0.tlook === 'roots' ? 'THE ROOTS' : 'PLAIN'), on: !!it0.tlook, tip: 'towerLook', fn: () => { setTowerLook(G, it0, nextTowerLook(G, it0)); }});      // the tower's look: free, a look only
  F.push({label: 'CLOSE', fn: () => { hud.cardOpen = null; }});
  { const gapF = 6, bw = Math.floor((w - 20 - gapF*(F.length - 1))/F.length); F.forEach((f, i) => { const bx = x + 10 + i*(bw + gapF);
      nine(g, 'plate', bx, fy, bw, TT, 4, f.main ? 'brass' : null); T(g, fit(f.label, bw - 8), bx + bw/2, fy + Math.round(TT/2) - 3, f.main ? ON_BRASS : f.on || f.label === 'CLOSE' ? GOLD : CREAM, 'center');
      hud.hits.push({x: bx, y: fy, w: bw, h: TT, fn: f.fn, tip: f.tip}); }); }
  g.restore();
  hud.hits.push({x, y: py, w, h: ph, fn: () => {}}, {x: 0, y: 0, w: W, h: H, fn: () => { hud.cardOpen = null; }});
  const mine = hud.hits; if (dy) for (const q of mine) if (q.w < W || q.h < H) q.y += dy;      // (its taps where it is drawn while it moves)
  hud.hits = keep; hud.hits.unshift(...mine);
  hud.cardBox = {x, y: py, w, h: ph};
  return true;
}
/* a card's rows drawn in place (a slot's popup, THE HAUL's open row): returns the height used */
export function drawCardInline(hud, g, G, it, o, x, y, w){ const rows = cardRows(hud, g, G, it, o, x, w); let by = y; for (const r of rows){ r.draw(by); by += r.h; } return by - y; }
