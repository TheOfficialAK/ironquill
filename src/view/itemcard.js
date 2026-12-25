/* The item card (iq-m5-158, the equipment spec's decision 1A, signed off 7 Nov: "one full item card everywhere"). One
   component for every place a piece is shown: a hero's slot and its popup, the stash, the gear sheet's choices, shops,
   the pack, the forge, loot in the feed and on the floor, the auction and THE HAUL. Whatever opens a piece's tip
   ({item}) opens this card instead (view/hud.js tip), so every place has it at once.
   Easy to understand (433, the user, 25 Dec: "this is confusing. can we rework/redesign so the UI is easy to understand";
   then of the first try, "why is the worn by so big, is that the main text that should be big?"). One thing is big, the
   piece's name; under it, small, what it is and who has it on (or where it lies); then what it does, in short: bonuses,
   power, set. Then one line on a hero: how much stronger it makes the one who wears it, or, for a loose piece, a tile
   with who should wear it and what they take off (a tap shows that piece), or that nobody gains and what becomes of it
   (sim/verdict.js, the same as the shops, the pack and the stash). Everything else is behind two buttons, each a page
   with BACK: WHO COULD WEAR IT and MORE ABOUT IT (the numbers behind the gain, how good each bonus is, the set piece by
   piece, item power, callings and level, price, maker, looks, condition). Its act is the brass button at the foot
   (view/cardacts.js, or a shop's own BUY or ADD).
   The frame grows with the rarity, drawn in canvas: none for common, a thin rule for uncommon, studs for rare, corner
   brackets for epic, a crest for legendary, a double frame with crest, gem and glow for ancestral. It takes the
   sheet's width, pages itself when it runs past the screen (never a scroll bar), and every line opens its tip. View
   only: reading it changes nothing (its button's act is cardacts.js's). */
import { gemWords } from '../sim/gemkeep.js';      // gems never lost (iq-m5-353)
import { MASTERWORKS } from '../sim/renowned.js';
import { renownLine, quirkWords, lookWords as renownLook } from '../sim/renownplay.js';      /* named epics and masterworks (iq-m5-353) */
import { siteById, GONE } from '../sim/realm.js';
import { packTag } from '../sim/pack.js';      // a packed piece's why (the Company sheet's PACK)
import { keepLine } from '../sim/gearfirst.js';      // what the Steward does next with a stash piece
import { face } from './pickrow.js';
import { towerLookOpen, setTowerLook, nextTowerLook } from '../sim/climb.js';      /* the tower's look (R10 U8) */
import { dateWord } from '../sim/calendar.js';
import { liveDraw } from './framepace.js';
import { FEEL, stillMotion, feelSettled } from './tapfeel.js';      // the card rises and drops (14 Dec)
import { MOTION, ease } from './uiengine.js';      // something alive drawn: no quiet frame next (iq-m5-281)
import { whole } from '../sim/numfmt.js';
import { fitWord } from '../sim/fitting.js';
import { nine, blit, big } from '../gfx/draw.js';
import { text as T, textWidth, wrap, fit } from '../gfx/font.js';
import { itemIcon } from './gearart.js';
import { affixText, UNIQUE, STATS, canUse, sellPrice, salvageYield, MATERIALS, KIT, affixRange, topRoll, rollAt, pc, skillCalling, powerLine } from '../sim/items.js';
import { TYPES } from '../sim/types.js';
import { POWERS, PWR, powerRange, powerFor, altsOf, setPowerFor, powerText } from '../sim/powers.js';
import { wouldLearn } from '../sim/forge.js';
import { loadout, skillOf } from '../sim/skills.js';
import { swornOf } from '../sim/itemread.js';
import { baseOf, paceWord, traitOf, TRAIT_WORDS, TRAIT_NAME, BASES } from '../sim/bases.js';
import { typeWord, typeTip } from '../sim/armourtype.js';
import { readFor, conditionOf, wearerOf, levelFor } from '../sim/itemread.js';
import { gearVerdict, matsWord } from '../sim/verdict.js';      // one verdict for card, shops, pack and stash (the owner, 14 Dec)
import { fitGain, seatWeights } from '../sim/run.js';
import { cardActs } from './cardacts.js';
import { ON_BRASS } from '../gfx/iron.js';      // light letters on a brass button (412, the user 19 Dec: "black on yellow is weird")
import { CLASSES, className, isTank } from '../sim/classes.js';
import { gemName, gemText, GEMS } from '../sim/forge.js';
import { the } from '../sim/words.js';
import { SETS, SET_COL, SET_POWERS } from '../sim/setdata.js';
import { setsWorn, ALL_SLOTS } from '../sim/items.js';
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
const SLOTN = {helm: 'helm', chest: 'body armour', gloves: 'gloves', boots: 'boots'}, SLOTW = {keepsake: 'keepsake', keepsake2: 'keepsake', keepsake3: 'keepsake', weapon: 'weapon hand', offhand: 'off hand', helm: 'head', chest: 'body', gloves: 'hands', boots: 'feet', amulet: 'neck', ring: 'finger', ring2: 'finger', trinket: 'trinket'};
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
const WHERE = {pack: 'In the pack', shop: 'For sale', auction: 'At the auction', floor: 'Just found', found: 'Just found', haul: 'Just found'};      // where a loose piece lies, under its name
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
   o.other: the piece it is set against; o.page: the open card's page ('face' its front, 'who', 'more'), o.go(page)
   and o.flip(k) turn to one (k 'worn': the piece worn now); without a page, everything in one column, as a sheet draws it
   in place, WHO COULD WEAR IT (left out by o.noWho) and MORE ABOUT IT folded (o.st {all, det}). o.pick(name): a name under
   WHO COULD WEAR IT sets the card against that hero; o.chosen: one was picked. Tips through hud.tipHit. */
const FOLDS = new WeakMap();      // (a card drawn in place keeps its folds by the piece)
const foldsOf = it => { let f = FOLDS.get(it); if (!f){ f = {all: false, det: false}; FOLDS.set(it, f); } return f; };
/* how good a bonus or a power is for its kind, in a word (rollAt: where it sits in its range, 0 to 1) */
export const rollWord = at => at >= .9 ? 'the best' : at >= 2/3 ? 'strong' : at < 1/3 ? 'weak' : 'fair';
const first = n => String(n || '').split(' ')[0];
const NUMW = {dps: 'Damage', tough: 'Toughness', hps: 'Healing'};
/* what a hero's place in the party is judged by, in words (sim/run.js seatWeights, the Steward's own measure) */
const judged = cls => cls === 'cleric' ? 'A healer: healing counts most, then toughness.' : cls === 'paladin' ? 'Holds the front and heals: toughness and damage count most, then healing.' : isTank(cls) ? 'Holds the front: toughness counts most, then damage.' : 'A fighter: damage counts most, then toughness.';
/* The guild as it stands this moment (433, the user, 25 Dec, who tapped gloves a hero had on in a dungeon and read "Better
   for" someone else): a contract's heroes carry copies of their gear, and the guild's record takes them only once it is
   settled, so in a dungeon nothing they wore was ever found on them. The record with the live heroes' gear and level laid
   over it, made anew only when one of them changes; read only (what acts is given the record itself). */
const NOW = new WeakMap(); let nowN = 0;
export function nowGuild(hud, G){ if (!G || G.nowOf) return G; const run = hud && hud._run, L = run && !run.result ? (run.heroes || []).filter(h => h && h.ally == null && h.gear && G.heroes && G.heroes[h.name]) : []; if (!L.length) return G;
  const sig = L.flatMap(h => [h.name, h.lv, h.gear, ...Object.values(h.gear)]), c = NOW.get(G); if (c && c.run === run && c.all === G.heroes && c.sig.length === sig.length && c.sig.every((v, i) => v === sig[i])) return c.N;
  const N = Object.create(G); N.nowOf = ++nowN; N.record = G; N.heroes = Object.assign({}, G.heroes); for (const h of L) N.heroes[h.name] = Object.assign({}, G.heroes[h.name], {lv: h.lv || G.heroes[h.name].lv, gear: h.gear});
  NOW.set(G, {run, all: G.heroes, sig, N}); return N; }
/* who has a piece on: a hero of the guild, else anyone in the contract on screen (another guild's hero beside the Company) */
export function wearing(hud, G, it){ const W = wearerOf(G, it); if (W) return Object.assign(W, {h: G.heroes[W.name]});
  for (const h of (hud && hud._run && hud._run.heroes) || []) for (const s of ALL_SLOTS) if (h && (h.gear || {})[s] === it) return {name: h.name, slot: s, h, guild: h.ally != null ? h.guild : null};
  const R = G && G.record && wearerOf(G.record, it); return R ? Object.assign(R, {h: G.record.heroes[R.name]}) : null; }      // (a list still showing the record's gear while its hero is in a contract)
/* the one verdict (sim/verdict.js) for the guild as it stands; whoever has a piece on, it is theirs */
const verdictNow = (G, it, where, W) => { const V = gearVerdict(G, it, where); return !V || !W || V.k === 'worn' ? V : Object.assign({}, V, {k: 'worn', who: W.name, line: `Worn by ${W.name}.`, all: V.all.filter(b => b.name !== W.name), gainers: V.gainers.filter(b => b.name !== W.name)}); };
const stronger = v => Math.abs(v) < .0005 ? 'no change' : `${pc(Math.abs(v))} ${v > 0 ? 'stronger' : 'weaker'}`;
/* does the card open on a swap for a hero: the one it goes to or is kept for, or one the player asked about */
const swapFor = (V, chosen) => !!V && (chosen || ['give', 'soon', 'kept', 'made'].includes(V.k));
export function cardRows(hud, g, G, it, o, x, w){
  o = o || {}; G = nowGuild(hud, G); const rows = [], iw = w - 20, X = x + 10, tip = (a, b, c, d, k) => hud && hud.tipHit && hud.tipHit(a, b, c, d, k), st = o.st || foldsOf(o.subject || it);
  const line = (t, col, k, ind, gap) => { const L = wrap(t, iw - (ind || 0)); rows.push({h: L.length*10 + (gap || 0), draw: by => { L.forEach((l, i) => T(g, l, X + (ind || 0), by + i*10, col)); if (k) tip(X - 2, by - 2, iw + 4, L.length*10 + 2, k); }}); };
  const gap = n => rows.push({h: n, draw: () => {}});
  const rule = () => rows.push({h: 6, draw: by => { g.fillStyle = '#3a404c'; g.fillRect(X, by + 2, iw, 1); }});
  const TB = hud && hud.thumb ? Math.max(24, hud.thumb(0)) : 24;      // (a button a thumb can tap)
  const button = (label, fn, k, on) => rows.push({h: TB + 4, draw: by => { nine(g, 'plate', X, by + 2, iw, TB, 4); T(g, fit(label, iw - 8), X + iw/2, by + 2 + Math.round(TB/2) - 3, on ? GOLD : CREAM, 'center'); if (hud && hud.hits) hud.hits.push({x: X, y: by + 2, w: iw, h: TB, fn, tip: k}); }});
  /* one or two buttons side by side: [label, fn, tip, lit] */
  const pair = L => rows.push({h: TB + 4, draw: by => { const n = L.length, bw = Math.floor((iw - 6*(n - 1))/n); L.forEach(([label, fn, k, on], i) => { const bx = X + i*(bw + 6); nine(g, 'plate', bx, by + 2, bw, TB, 4); T(g, fit(label, bw - 8), bx + bw/2, by + 2 + Math.round(TB/2) - 3, on ? GOLD : CREAM, 'center'); if (hud && hud.hits) hud.hits.push({x: bx, y: by + 2, w: bw, h: TB, fn, tip: k}); }); }});
  const title = (t, right, k, rk) => rows.push({h: 13, draw: by => { const a = T(g, t, X, by, GOLD); tip(X - 2, by - 2, a + 4, 12, k); if (right){ const b = T(g, right, X + iw, by, FAINT, 'right'); tip(X + iw - b - 2, by - 2, b + 4, 12, rk || k); } }});
  const subj = o.subject || it, W = wearing(hud, G, it), V = verdictNow(G, subj, o.subject && o.subject !== it ? null : o.where, subj === it ? W : null);
  const pickB = V ? (V.gainers[0] || V.all.find(b => b.lvOk) || V.all[0]) : null;
  const who = W ? W.name : o.who && G.heroes[o.who] ? o.who : V && V.k === 'give' ? V.who : (pickB || {}).name, hh = W ? W.h : who && G.heroes[who], fn = first(who);

  /* the name, the one big thing; under it, small, what it is and whose it is (or where it lies) */
  const head = () => {
    const NL = []; let cur = ''; for (const wd of it.name.split(' ')){ const t = cur ? cur + ' ' + wd : wd; if (cur && textWidth(t)*1.9 > iw - 60) { NL.push(cur); cur = wd; } else cur = t; } if (cur) NL.push(cur);
    const base = baseOf(it), kw = base ? base.toLowerCase() : KINDW[it.kind] || it.kind, noun = SLOTN[it.slot] ? kw.includes(SLOTN[it.slot]) ? '' : ' ' + SLOTN[it.slot] : it.slot === 'offhand' && KINDW[it.kind] !== 'shield' && ['dagger', 'hatchet'].includes(it.kind) ? ' for the off hand' : '';
    const sub = `${it.set ? 'Set piece,' : RNAME[it.rar]} ${kw}${noun}`, ncol = it.set ? SET_COL : RCOL[it.rar], at = it === subj && !W ? (G.stash || []).includes(it) ? 'In the stash' : WHERE[o.where] : null;
    const own = W ? wrap(`Worn by ${W.name}${W.guild ? ` of ${W.guild}` : ''}`, iw - 58) : at ? [at] : [], ny = NL.length*15 + 4, th = ny + 11 + own.length*11, up = Math.max(0, Math.round((48 - th)/2));
    rows.push({h: Math.max(48, th) + 4, draw: by => { g.save(); g.translate(X, by); g.scale(2, 2); blit(g, 'sslot', 0, 0); if (it.rar !== 'com') blit(g, 'sring_' + it.rar, 0, 0); blit(g, itemIcon(it), 1, 1); g.restore(); const y = by + up;      /* (the piece itself at twice its size) */
      NL.forEach((l, i) => big(g, l, X + 56, y - 2 + i*15, ncol)); tip(X - 2, y - 2, iw + 4, ny, 'itemCard');
      const a = T(g, sub, X + 57, y + ny, DIM); tip(X + 55, y + ny - 2, a + 4, 12, it.set ? 'itemSet' : 'rarity:' + it.rar);
      own.forEach((l, i) => T(g, l, X + 57, y + ny + 11 + i*11, W ? CREAM : FAINT)); if (own.length) tip(X + 55, y + ny + 9, iw - 55, own.length*11 + 2, W ? 'wornStays' : 'itemCard'); }});
  };

  /* the numbers behind how much stronger, for the hero: healing, toughness, damage */
  const numbers = (h, R) => { const SW = seatWeights(h.cls), keys = ['dps', 'tough', 'hps'].filter(k => (R.was[k] > 0 || R.now[k] > 0) && (SW[k] || Math.abs(R.ch[k]) >= .005)).sort((a, c) => (SW[c] || 0) - (SW[a] || 0)), nw = Math.max(...keys.map(k => textWidth(NUMW[k]))) + 20;
      for (const k of keys){ const v = R.ch[k], z = Math.abs(v) < .0005, t = z ? 'no change' : `${pc(Math.abs(v))} ${v > 0 ? 'more' : 'less'}`, cnt = !!SW[k];
        rows.push({h: 11, draw: by => { if (!z) arrow(g, X + 1, by + (v > 0 ? 0 : 3), v > 0, !cnt ? FAINT : v > 0 ? GREEN : RED); T(g, NUMW[k], X + 12, by, cnt ? CREAM : FAINT); const a = T(g, t, X + nw, by, cnt ? CREAM : FAINT); if (!cnt) T(g, `not counted for ${fn}`, X + iw, by, FAINT, 'right'); tip(X - 2, by - 2, nw + a + 4, 12, k); }}); }
      gap(2); line(judged(h.cls), FAINT, 'overallGain'); };
  /* a loose piece set against what one hero wears (sim/run.js fitGain, the Steward's own measure) */
  const deal = () => { const R = readFor(hh, subj, o.slot), canNow = canUse(hh.cls, subj, hh.lv || 1), b = V && V.all.find(q => q.name === who), F = fitGain(hh, subj, R.slot), gn = F.gain, none = Math.abs(gn) < .0005, moved = F.main != null;
    return {R, F, gn, none, moved, canNow, ok: b && b.slot === R.slot ? b.ok : F.ok && canNow, word: none ? 'No stronger' : `${pc(Math.abs(gn))} ${moved ? gn > 0 ? 'stronger' : 'weaker' : gn > 0 ? 'better' : 'worse'}`}; };
  /* who it is for and what they take off, in one tile: a tap shows the piece it replaces */
  const swap = HL => { const D = deal(), c = D.R.cur, go = c && o.page && o.flip, fc = who, tw = iw - 44 - (c ? 42 : 0), col = D.ok ? GREEN : D.gn < 0 && !D.none ? RED : DIM;
    const t2 = `${D.word}${c ? ` than ${c.name}` : ', and nothing is worn there now'}${D.ok || D.none || D.gn < 0 || !D.canNow ? '' : D.F.down ? `, but ${NUMW[D.F.cm].toLowerCase()} falls` : ': too little to swap for'}`;
    const L1 = wrap(HL ? HL[0] : `For ${who}`, tw), L2 = wrap(t2, tw), th = (L1.length + L2.length)*10 + 2, h = Math.max(TB, th + 14, 38);
    rows.push({h: h + 6, draw: by => { const y = by + 2, ty = y + Math.round((h - th)/2) + 1; nine(g, 'plate', X, y, iw, h, 4); face(g, fc, hh, X + 7, y + Math.round((h - 26)/2), false);
      L1.forEach((l, i) => T(g, l, X + 40, ty + i*10, CREAM)); L2.forEach((l, i) => T(g, l, X + 40, ty + 2 + (L1.length + i)*10, col));
      if (c){ const sx = X + iw - (go ? 40 : 30), sy = y + Math.round((h - 24)/2); blit(g, 'sslot', sx, sy); if (c.rar !== 'com') blit(g, 'sring_' + c.rar, sx, sy); blit(g, itemIcon(c), sx + 1, sy + 1); }
      if (go){ T(g, '›', X + iw - 6, y + Math.round(h/2) - 3, GOLD, 'right'); if (hud && hud.hits) hud.hits.push({x: X, y, w: iw, h, fn: () => o.flip('worn'), tip: 'wornNow'}); } else tip(X, y, iw, h, HL ? HL[2] : 'overallGain'); }});
    if (!D.canNow) line(`${who} can wear it from level ${levelFor(subj.power)}.`, GOLD, 'itemWho', 0, 2); };
  /* the numbers behind the tile: those their place is judged by first and always said, one that is not counted marked so
     (433: a healer's page showed toughness and damage up 2.4% and 3.1% over "+0.8% overall" and left out the healing, up
     0.5%, that the 0.8% is mostly made of) */
  const swapNum = () => { const D = deal(), {F, gn, ok, none, canNow} = D;
    line(`${D.word}${ok || none || gn < 0 || !canNow ? none ? '' : ' overall' : F.down ? ` overall, but ${NUMW[F.cm].toLowerCase()} falls: not worth it` : ' overall: too little to swap for'}${D.R.cur ? `${none ? ' ' : ', '}than ${D.R.cur.name}`.replace(', than', ' than') : ''}.`.replace('falls: not worth it than', 'falls, than').replace('too little to swap for than', 'too little to swap for, than'), ok ? GREEN : gn < 0 && !none ? RED : CREAM, 'overallGain', 0, 2);
    if (V && V.k === 'give' && V.who === who && Math.abs(V.gain - gn) >= .0005) line(`${stronger(V.gain).replace(/^./, c => c.toUpperCase())} than the piece already waiting for ${fn} in the stash.`, DIM, 'overallGain');
    if (!D.moved) line('Their numbers in a fight stay the same: it is weighed by its bonuses.', DIM, 'overallGain'); else numbers(hh, D.R); };
  /* what it does for the hero who wears it: with it on against nothing in its place, by the same measure as a swap */
  const bareNum = () => { const bare = Object.assign({}, hh, {gear: Object.assign({}, hh.gear)}); delete bare.gear[W.slot]; const F = fitGain(bare, it, W.slot); return {F, R0: readFor(bare, it, W.slot), moved: F.main != null && Math.abs(F.gain) >= .0005}; };
  const wornLine = () => { if (!hh || !W) return; const {F, moved} = bareNum(); if (!moved) return; const up = F.gain > 0, t = `Makes ${fn} ${pc(Math.abs(F.gain))} ${up ? 'stronger' : 'weaker'}`; rows.push({h: 14, draw: by => { arrow(g, X + 1, by + 2 + (up ? 0 : 3), up, up ? GREEN : RED); const a = T(g, t, X + 12, by + 2, up ? GREEN : RED); tip(X - 2, by, a + 18, 12, 'overallGain'); }}); };
  const wornNum = () => { if (!hh || !W) return; const R = readFor(hh, it, W.slot), {F, R0, moved} = bareNum();
    if (!moved) line('Their numbers in a fight are the same without it: it is worn for its bonuses.', DIM, 'overallGain', 0, 2);
    else { line(`${pc(Math.abs(F.gain))} ${F.gain > 0 ? 'stronger' : 'weaker'} with it on.`, F.gain > 0 ? GREEN : RED, 'overallGain', 0, 2); numbers(hh, R0); }
    line(`${NUMW[R.main]} a second with all their gear on: ${num(R.now[R.main])}.`.replace('Toughness a second', 'Toughness'), DIM, R.main); };

  /* what it does: a weapon's blow, the base's trait, the bonuses with how good each is, sockets and the forge's marks, a
     legendary's power, a named piece's quirk, a set. The front says it in short; full (MORE ABOUT IT) adds how good each
     bonus is, those the worn piece lacks, the forge's marks and the set piece by piece */
  const does = full => { const n0 = rows.length, other = o.other && (V && V.k === 'worn' || swapFor(V, o.chosen)) ? o.other : null;
    if (it.slot === 'weapon' && hh && canUse(hh.cls, it)){ const c = CLASSES[hh.cls], B = readFor(hh, it).now, mid = (c.dmg[0] + c.dmg[1])/2, lo = c.dmg[0]/mid*B.blow, hi = c.dmg[1]/mid*B.blow, pw = paceWord(it);
      line(`${num(lo)} to ${num(hi)} a blow  ·  ${(1/B.period).toFixed(1)} a second${pw ? '  ·  ' + pw : ''}`, CREAM, pw ? 'pace:' + (BASES[baseOf(it)] || {}).pace : 'dps', 0, 2); }
    { const t = traitOf(it); if (t){ const L = wrap(TRAIT_WORDS[t], iw - 10); rows.push({h: L.length*10 + 2, draw: by => { g.fillStyle = '#c8962a'; g.fillRect(X + 2, by + 1, 1, 5); g.fillRect(X + 1, by + 2, 3, 3); g.fillStyle = '#ffe08a'; g.fillRect(X + 2, by + 2, 1, 1);
        L.forEach((l, i) => T(g, l, X + 10, by + i*10, '#e8d29a')); tip(X - 2, by - 2, iw + 4, L.length*10 + 2, 'base:' + t); }}); } }
    if ((it.affixes || []).length){
      for (const a of it.affixes){ const R = affixRange(a), top = topRoll(a), rw0 = full && R ? rollWord(rollAt(a)) : null, diff = full && other && !(o.other.affixes || []).some(b => b.st === a.st), rw = rw0 ? textWidth(rw0) + 10 + (a.greater ? 8 : 0) + (diff ? 6 : 0) : (a.greater ? 8 : 0) + (diff ? 6 : 0);      // (the star and the change mark take room too: the word never runs into the affix, iq-m5-203)
        const sc = a.st === 'skill' && a.sk ? skillCalling(a.sk) : null, tail = sc && (!hh || hh.cls !== sc) ? ` (a ${className(sc).toLowerCase()}'s skill)` : '';
        const L = wrap(affixText(a) + tail, iw - 12 - rw - 4), sw = full && a.st === 'sworn' && who ? swornOf(G, who) : null;
        rows.push({h: L.length*10 + (full ? 1 : 2), draw: by => { amark(g, X, by + 1, a); L.forEach((l, i) => T(g, l, X + 10, by + i*10, a.greater ? GOLD : CREAM));
          let rx = X + iw - (diff ? 6 : 0);
          if (a.greater){ T(g, '*', rx, by, GOLD, 'right'); rx -= 8; }
          if (rw0){ const tw = T(g, rw0, rx, by, top ? GOLD : FAINT, 'right'); tip(rx - tw - 2, by - 2, tw + 4, 12, top ? 'topRoll' : 'rollWord'); }
          if (diff){ g.fillStyle = GOLD; g.fillRect(X + iw - 2, by + 3, 2, 2); }
          tip(X - 2, by - 2, iw - rw - 4, L.length*10 + 2, a.greater ? 'greaterRoll' : 'stat:' + a.st); }});
        if (sw) line(sw.length ? `Sworn friends: ${sw.join(', ')}` : 'No close friend yet: the affix waits for one.', sw.length ? DIM : FAINT, 'swornWho', 10); } }
    { const S = it.sockets || []; if (S.length){ rule();
        for (const q of S){ const t = q ? `${gemName(q)}: ${gemText(q)}` : 'An empty socket', L = wrap(t, iw - 12);
          rows.push({h: L.length*10, draw: by => { socket(g, X, by, q); L.forEach((l, i) => T(g, l, X + 11, by + i*10, q ? CREAM : FAINT)); tip(X - 2, by - 2, iw + 4, L.length*10 + 2, q ? 'gem:' + q.k : 'socket'); }}); } }
      if (it.lining) line('Lined with ash-feather: 15% less harm from fire. One lined piece a hero.', '#ffb070', 'ashLined');      /* (iq-m5-353) */
      if (full && gemWords(it)) line(gemWords(it).replace(/^./, c => c.toUpperCase()) + '.', '#c8b890', 'gemsKept');      /* gems never lost (iq-m5-353) */
      else if (full && it.gemsIn) line(`${it.gemsIn === 1 ? 'A gem' : it.gemsIn + ' gems'} moved in from the piece it replaced.`, '#c8b890', 'gemsKept');
      if (full && it.temper) line(temperWord(it.temper) + ' at the forge.', '#c8b890', 'forgeMark');
      if (full && it.finish) line(it.finish === 'star' ? 'Star-forged at Starfall: one affix at the top of its range.' : 'Rime-forged at Frostwold: one affix at the top of its range.', it.finish === 'star' ? '#ffe8a8' : '#bfe6ff', 'ascFinish');      /* (R9, sim/ascension.js) */
      if (full && it.made && it.made.line) line(it.made.line, '#c8b890', 'tre:commission'); }
    if (it.fit && fitWord(it.fit)) line(fitWord(it.fit), '#c8b890', 'fitting');      // a local craft against a dungeon weather (sim/wayfare.js, iq-m5-189)
    { const PL = powerLine(it, hh); if (PL){ const L = wrap(PL.text, iw); let why = null, idle = null;
        if (it.pw && hh){ const E = powerFor(it.pw.id, it.pw.v, hh.cls, it.slot), P = E && PWR[E.id];
          if (!E){ idle = `Does nothing for ${fn}`; why = `A power for another type of hero: it does nothing for ${who}.`; }
          else if (P[4]){ let car = null; try { car = loadout(hh, G).map(q => q.id); } catch (e) { car = null; } if (car && !car.includes(P[4])){ const S = skillOf(P[4]); idle = S ? `Not working: ${fn} does not use ${S.name}` : `Not working for ${fn} now`; why = `${who} does not carry the skill it changes: it rests until they do.`; } } }
        const R = full && PL.pid ? powerRange(PL.pid, PL.anc) : null, nm = full || PL.name !== it.name ? 12 : 2, rt = PL.range, at = R ? Math.max(0, Math.min(1, (PL.v - R[0])/((R[1] - R[0]) || 1))) : 0; rule();
        rows.push({h: nm + L.length*10, draw: by => { if (nm > 2){ const nw = T(g, PL.name.toUpperCase(), X, by, POW); tip(X - 2, by - 2, nw + 4, 12, PL.tip); }
          if (rt && R){ const rw1 = rollWord(at), tw = T(g, rw1, X + iw, by, at >= .9 ? GOLD : FAINT, 'right'); tip(X + iw - tw - 2, by - 2, tw + 4, 12, 'powerRange'); }
          L.forEach((l, i) => T(g, l, X, by + nm + i*10, idle ? FAINT : '#f6c896')); tip(X - 2, by + nm - 2, iw + 4, L.length*10 + 2, PL.own ? PL.tip : 'legPower'); }});
        if (idle) line(full ? why : idle + '.', full ? DIM : GOLD, 'powerIdle'); } }
    if ((it.named || it.mw) && (full || quirkWords(it) && it.qk)){ const rl = full && renownLine(it), qk = quirkWords(it), D = it.qk; rule();
      if (rl) line(rl, '#e8c878', it.named ? 'namedEpic' : 'masterwork');
      if (qk && D) line(`Its quirk: ${qk} (${statWord(D)}).`, DIM, 'quirk'); }
    if (it.set && SETS[it.set.id]){ const S = SETS[it.set.id], sid = it.set.id, worn = hh ? (setsWorn(hh.gear || {})[sid] || []) : [], n = worn.length, got = gotOf(G, sid), np = S.pieces.length, NW = ['', 'one', 'two', 'three', 'four', 'five']; rule();
      rows.push({h: 12, draw: by => { const a = T(g, S.name.toUpperCase(), X, by, SET_COL); tip(X - 2, by - 2, a + 4, 12, 'iset:' + sid); if (hh){ const t = n ? `${who} wears ${n >= np ? 'all ' + NW[np] : NW[n]}` : `${who} wears none`; T(g, t, X + iw, by, FAINT, 'right'); } }});
      // WORN BY (iq-m5-302, the Armoury Plan's G6): the set's type of hero, its callings and the paths that join it
      if (full){ const L = wrap(wornBy(sid), iw); rows.push({h: L.length*10 + 2, draw: by => { L.forEach((l, i) => T(g, l, X, by + i*10, DIM)); tip(X - 2, by - 2, iw + 4, L.length*10 + 2, S.type ? 'htype:' + S.type : 'wornBy'); }}); }
      // the pieces held and missing, as small pictures for the hero the card is read for: bright worn, dimmer the guild's, dark not found yet
      rows.push({h: 24, draw: by => { S.pieces.forEach((q, p) => { const on = worn.includes(p), seen = got.includes(p), x = X + p*22;
          g.fillStyle = on ? SET_COL : seen ? '#2a5a52' : '#2a2834'; g.fillRect(x, by, 20, 20); g.fillStyle = '#16141e'; g.fillRect(x + 1, by + 1, 18, 18);
          g.save(); g.globalAlpha = on ? 1 : seen ? .55 : .22; blit(g, itemIcon({slot: q[0], kind: q[0], rar: 'leg', set: {id: sid, p}, ic: q[2]}), x + 2, by + 2); g.restore();
          if (!seen){ g.fillStyle = FAINT; g.fillRect(x + 9, by + 6, 2, 5); g.fillRect(x + 9, by + 13, 2, 2); }
          tip(x - 1, by - 1, 22, 22, 'setHeld'); }); }});
      if (full) S.pieces.forEach(([sl, nm], p) => { const on = worn.includes(p), seen = got.includes(p);
        rows.push({h: 10, draw: by => { g.fillStyle = on ? SET_COL : seen ? '#3a6a60' : '#2a2a36'; g.fillRect(X + 2, by + 2, 4, 4); if (on){ g.fillStyle = '#c8fff0'; g.fillRect(X + 2, by + 2, 1, 1); }
          T(g, nm + (on ? '' : seen ? '' : '  (not found yet)'), X + 10, by, on ? CREAM : seen ? DIM : FAINT); tip(X - 2, by - 2, iw + 4, 10, 'iset:' + sid); }}); });
      const fits = !hh || setFor(sid, hh), SA = hh && !fits ? setPowerFor(sid, Math.max(n, np), hh) : null;      // (another type's set on this hero: their own type's nearest power, the 12 Dec ask)
      const four = hh && fits ? `${SET_POWERS[S.power][0]}: ${setReading(sid, hh, who).replace(/^([A-Z])(?=[a-z])/, c => c.toLowerCase())}` : SA ? `${PWR[SA.id][0]}: ${powerText(SA.id, SA.v).replace(/^([A-Z])(?=[a-z])/, c => c.toLowerCase())}` : fourWords(sid);
      const L2 = wrap(`Two pieces: ${twoWords(sid)}.`, iw), L4 = wrap(`All ${NW[np]}: ${four}`, iw), c2 = n >= 2 ? '#a8f0dc' : FAINT, c4 = n >= np && (fits || SA) ? '#a8f0dc' : FAINT;
      rows.push({h: L2.length*10 + 2, draw: by => { L2.forEach((l, i) => T(g, l, X, by + 2 + i*10, c2)); tip(X - 2, by, iw + 4, L2.length*10 + 2, 'itemSet'); }});
      rows.push({h: L4.length*10, draw: by => { L4.forEach((l, i) => T(g, l, X, by + i*10, c4)); tip(X - 2, by - 2, iw + 4, L4.length*10 + 2, 'itemSet'); }});
      if (!full){ if (hh && !fits && !SA) line(`The full set does nothing for ${fn}.`, GOLD, 'wornBy'); }
      else if (hh && !fits) line(SA ? `Made for ${TYPES[S.type] ? TYPES[S.type].many : 'another type'}: ${fourWords(sid)} For ${who}, the whole set gives ${PWR[SA.id][0]}.` : `Not of ${who}'s type: the whole set's power does nothing for ${who}, though two pieces still give their stats.`, FAINT, SA ? 'powerTurns' : 'wornBy');
      if (full && !W) line('A second copy of a set piece salvages into its set\'s seal; four seals make a missing piece at the forge.', '#c8b890', 'setSeal'); }
    if (full && other && (it.affixes || []).some(a => !(other.affixes || []).some(b => b.st === a.st))) line(`A gold dot: a bonus ${other.name} does not have.`, FAINT, 'itemCard');
    if (rows.length === n0) line('A plain piece: no bonuses of its own, only its item power.', DIM, 'power'); };

  /* WHO COULD WEAR IT (the owner, 14 Dec: "no wall of red rows"): the one it goes to, then the others it betters by how much;
     SHOW ALL lists everyone who could wear it; a tap sets the card against that hero. (412, 19 Dec) Worn gear is never
     offered to another hero. (433: the names read out of order, 0.8, 0.2, 0.6, being in the guild's order for gear: the
     order is said, and only the first keeps it) */
  const whoList = all => { if (!V || !V.all.length){ line('Nobody in the guild can wear this kind of piece.', DIM, 'whoGains'); return; }
    if (!own){ const c = V.all.length, n = V.gainers.length; line(`${c === 1 ? 'One hero' : c + ' heroes'} could wear it, ${n ? n + ' would gain' : 'nobody would gain'}.`, DIM, 'whoGains', 0, 3); }
    if (V.k === 'give') line('Gear goes to the founders first, then the rest of the Company, then the guild.', FAINT, 'whoGains', 0, 3);
    const G1 = V.gainers.filter(b => !b.worn).sort((a, b) => ((V.k === 'give' && b.name === V.who) - (V.k === 'give' && a.name === V.who)) || b.gain - a.gain), rest = V.all.filter(b => !b.worn && !G1.includes(b)), every = all || !G1.length;
    for (const b of every ? [...G1, ...rest] : G1){ const h = G.heroes[b.name], next = V.k === 'give' && b.name === V.who, t = b.kept ? 'kept for someone else' : !b.lvOk ? `from level ${b.from}` : stronger(b.gain), col = b.ok ? GREEN : FAINT;
      const sub = next ? 'first in line' : b.ok || b.kept || !b.lvOk || b.gain <= 0 ? '' : 'too little to swap for', rw = Math.max(textWidth(t), textWidth(sub)), NL = wrap(b.name, iw - rw - 16), RH = Math.max(NL.length*10 + 14, hud && hud.thumb ? hud.thumb(0, 28) : 24);      /* (a row a thumb can tap: 28 CSS px) */
      rows.push({h: RH + 2, draw: by => { g.fillStyle = b.name === who && !W ? 'rgba(242,197,94,.14)' : '#252a32'; g.fillRect(X - 2, by, iw + 4, RH); const ty = by + Math.round((RH - NL.length*10 - 10)/2) + 1;
        NL.forEach((l, i) => T(g, l, X + 4, ty + i*10, b.ok ? CREAM : DIM)); T(g, `${className(h.cls)}, level ${h.lv || 1}`, X + 4, ty + NL.length*10, FAINT); T(g, t, X + iw - 4, sub ? ty : ty + 5, col, 'right'); if (sub) T(g, sub, X + iw - 4, ty + 10, next ? GOLD : FAINT, 'right');
        if (hud && hud.hits) (o.pick ? hud.hits.push({x: X - 2, y: by, w: iw + 4, h: RH, fn: () => o.pick(b.name), tip: 'whoGains'}) : tip(X - 2, by, iw + 4, RH, 'whoGains')); }}); }
    if (o.page && G1.length && rest.length) button(all ? 'SHOW ONLY WHO GAINS' : `SHOW ALL ${G1.length + rest.length}`, () => { st.all = !st.all; }, 'whoGains', all); };

  /* MORE ABOUT IT: the fine print, nothing you need to choose by */
  const more = HL => {
    if (o.next) line(o.next, CREAM, 'stewardLine', 0, 3);
    if (HL && HL[3]) line(HL[3], DIM, HL[2], 0, 3);
    if (hh && (own || sw)){ title(`FOR ${who.toUpperCase()}`, null, 'overallGain'); if (own) wornNum(); else swapNum(); if (own) line(stays, FAINT, 'wornStays'); rule(); }
    title('ALL IT DOES', null, 'itemCard'); does(true); rule(); title('THE FINE PRINT', null, 'cardDetails');
    const cur = !W && hh && swapFor(V, o.chosen) && canUse(hh.cls, it) ? readFor(hh, it, o.slot).cur : null;
    line(`Slot: ${SLOTW[it.slot] || it.slot}. Item power ${num(it.power)}${cur && cur !== it ? `. ${cur.name}: ${num(cur.power)}` : ''}.`, CREAM, 'power');
    line(`${whoWears(it)}, from level ${levelFor(it.power)}.`, DIM, 'itemWho');
    line(`Sells for ${num(sellPrice(it))} gold, or salvages into ${matsWord(it)}.`, DIM, 'worth');
    if (it.locked) line('Locked in the treasure room: never sold, scrapped or stolen.', GOLD, 'locked');
    if (it.beast && PRIZES[it.beast]) line(`Taken from ${KINDS[it.beast] ? KINDS[it.beast].name : 'a great beast'}: ${PRIZES[it.beast].what}.`, '#e6a26a', 'beastPrize');      // a great beast's prize, its own piece (iq-m5-277)
    { const tw = typeWord(it); if (tw) line(`Worn as ${tw}.`, DIM, typeTip(it)); }      // how it is made (iq-m5-242)
    // the name is the look (iq-m5-304, G8): a named legendary's base and power under its name, what its name shows, who made it
    { const rw = it.dn ? rolledWhat(it) : null; if (rw) line(rw[0].toUpperCase() + rw.slice(1) + '.', '#e8c89a', 'rolledName');
      if (it.wasUnique) line('One of a kind: the guild holds the unique of its kind already, so this one came as its own.', '#c8b890', 'oneOfAKind');
      const lw = lookWords(it); if (lw) line(lw, DIM, 'nameLook');
      const mk = madeBy(it); if (mk) line(mk, '#c8b890', 'makerMark');
      const fw = fromWords(it); if (fw) line(fw, '#c8b890', 'itemFrom'); }      /* where a legendary came from (iq-m5-324a) */
    const C = conditionOf(G, it); if (C) line(C.text, C.text.includes('being mended') ? '#ffb070' : DIM, C.tip);
    if (it.named || it.mw){ const lk = renownLook(it); if (lk) line(`To look at: ${lk}.`, FAINT, it.named ? 'namedEpic' : 'masterwork'); }
    { const PL = powerLine(it, hh); if (PL){
      const A = it.pw && !PL.own ? altsOf(it.pw.id, it.slot) : null;
      if (A){ const home = POWERS[it.pw.id][1], cw = c => className(c).toLowerCase();
        if (PL.turned) line(`Made for a ${cw(home)}: ${PL.home.name}. ${PL.home.text} For ${who}, a ${cw(hh.cls)}, it is ${PL.name}.`, FAINT, 'powerTurns');
        const others = Object.keys(A).filter(c => c !== home && (!hh || c !== hh.cls) && canUse(c, it)).map(c => `${className(c)} ${POWERS[A[c]][0]}`);
        if (others.length) line(`For other callings: ${others.join('  ·  ')}.`, FAINT, 'powerTurns'); }
      if (it.imprinted) line('Imprinted at the forge from the Armourer\'s Roll.', '#c8b890', 'imprint');
      const wl = it.pw && !W ? wouldLearn(G, it) : null; if (wl) line(wl === 'new' ? 'The forge has not learned this power: salvaging the piece teaches it to the Armourer\'s Roll.' : 'Stronger than the Armourer\'s Roll holds: salvaging it teaches the forge the stronger.', '#c8b890', 'rollLearn'); } }
  };

  const own = !!W, stays = W && W.guild ? `It belongs to ${W.guild}.` : `Worn gear is not offered to anyone else: ${first(who)} keeps it until something better for them turns up.`;
  const sw = !own && it === subj && hh && canUse(hh.cls, it) && (!o.page || swapFor(V, o.chosen)), HL = own ? null : headline(G, V, who, o.chosen || !o.page), whoL = own ? 'WHO ELSE COULD USE IT' : 'WHO COULD WEAR IT';
  if (o.page === 'who' || o.page === 'more'){ head(); rule();
    if (o.page === 'who'){ title(whoL, null, 'whoGains'); if (own) line(stays, DIM, 'wornStays', 0, 4); whoList(!!st.all); }
    else more(HL);
    return rows; }
  head(); rule(); does(); gap(2);
  if (own) wornLine(); else if (sw) swap(HL); else if (HL && o.page && (!V || V.all.length)){ rule(); line(HL[0], HL[1], HL[2], 0, 2); }
  if (it.locked && !(V && V.k === 'locked')) line('Locked in the treasure room.', GOLD, 'locked', 0, 2);
  gap(2);
  if (o.page){      // the open card's front
    const B = V && !(W && W.guild) && (own ? V.all.some(b => !b.worn) : it === subj && V.all.length) ? [[whoL, () => o.go('who'), 'whoGains']] : [];
    if (!own && V && !V.all.length) line('Nobody in the guild can wear this kind of piece.', DIM, 'whoGains', 0, 2);
    pair([...B, ['MORE ABOUT IT', () => o.go('more'), 'cardDetails']]);
    return rows; }
  const wl = !own && !o.noWho && V && V.k !== 'worn' && V.all.length;
  pair([...(wl ? [[st.all ? 'HIDE WHO COULD WEAR IT' : whoL, () => { st.all = !st.all; }, 'whoGains', st.all]] : []), [st.det ? 'HIDE MORE ABOUT IT' : 'MORE ABOUT IT', () => { st.det = !st.det; }, 'cardDetails', st.det]]);
  if (wl && st.all) whoList(true); if (st.det) more(HL);
  return rows;
}

/* ------------------------------------------------------------------ the card open over the screen
   hud.cardOpen = {it, who, where, acts, tab, view, pg, st}: drawn last (after the sheets), the game running behind it.
   view 'who' or 'more' is one of its pages, tab 'worn' the piece it would replace, BACK at the foot from either. At the
   front's foot its main button in brass (view/cardacts.js, or the shop's own acts) and CLOSE. A tap outside closes it;
   the pager turns pages; each line opens its tip over it. */
/* the line on a loose piece's front, [words, colour, tip, a smaller line kept for MORE ABOUT IT]: the verdict
   (sim/verdict.js) with its figure left to the tile, or the answer for the hero the player asked about */
function headline(G, V, n, chosen){
  if (!V) return null;
  if (chosen && n && n !== V.who){ const b = V.all.find(q => q.name === n), under = V.k === 'give' ? `First in line for it: ${V.who}, ${stronger(V.gain)}.` : V.line;
    return b && b.ok ? [`Also better for ${n}`, GREEN, 'whoGains', under] : [b && !b.lvOk ? `${n} cannot wear it yet` : `Not better for ${n}`, CREAM, 'whoGains', under]; }
  if (V.k === 'give') return [`Better for ${V.who}`, GREEN, V.tip, V.most ? `First in line for gear. ${V.most.replace('gain most: +', 'gain more: ')}` : null];
  return [V.line, ['kept', 'made', 'soon', 'worn'].includes(V.k) ? GOLD : CREAM, V.tip, null]; }
/* what happens next to a piece that has no button of its own here */
function nextStep(G, V, it, where){
  if (!V || V.k !== 'give') return null;
  if ((G.stash || []).includes(it)){ const t = (keepLine(G, it) || '').replace(/^For [^:]+: better than what they wear[.,]\s*/, ''); return t ? t[0].toUpperCase() + t.slice(1) : null; }
  return where === 'floor' ? 'If someone in the party gains from it, they put it on at once. If not, it goes home and the Steward hands it out.' : where === 'found' ? 'It comes home with the haul, and the Steward hands it out there.' : where === 'pack' ? 'It goes home in the pack, and the Steward hands it out there.' : null; }
/* The card comes and goes (the owner, 14 Dec: "the item card pops up as a sudden full window"): it rises out of where it
   was tapped (O.from: the shelf's piece, the row) over MOTION.card, opening from a small box there to its full size while
   the dim behind fades in; closed, it drops away and fades over MOTION.cardOut (out: {t0}, drawn by hud.js with no taps
   and no part of the layout; returns false once gone). Its taps follow it while it moves. Under the system's reduce
   motion it only fades; the UI audit (and anything it measures) reads it at rest; a tool may pin a moment (FEEL.hold.card) */
export function drawCardOpen(hud, g, W, H, top, bottom, out){
  const O = hud.cardOpen, G0 = hud.guild, G = nowGuild(hud, G0); if (!O || !G) return false;
  if (globalThis.__IQ_AUDIT){ const A = globalThis.__IQ_AUDIT; A.texts.length = 0; A.boxes.length = 0; if (A.fills) A.fills.length = 0; }      // what was drawn underneath is covered
  const now = performance.now()/1000; liveDraw();
  const pin = FEEL.hold && FEEL.hold.card != null ? Math.max(0, Math.min(1, FEEL.hold.card)) : null, rest = feelSettled() && pin == null;
  const p = rest ? 1 : pin != null ? ease(pin) : out ? 1 - ease((now - out.t0)/MOTION.cardOut) : ease((now - (O.at || 0))/MOTION.card);
  if (out && p <= 0) return false;
  g.fillStyle = `rgba(8,9,11,${(.66*p).toFixed(3)})`; g.fillRect(0, 0, W, H);
  const keep = hud.hits; hud.hits = [];
  if (!O.st) O.st = {all: false, det: false};
  const x = 12, w = W - 24, it0 = O.it, Wr = wearing(hud, G, it0), V0 = verdictNow(G, it0, O.where, Wr), Ow = O.who && O.who.name || O.who;
  const pickB = V0 ? (V0.gainers[0] || V0.all.find(b => b.lvOk) || V0.all[0]) : null, asked = !Wr && Ow && G.heroes[Ow] && canUse(G.heroes[Ow].cls, it0) ? Ow : null;
  const who = asked || (Wr ? Wr.name : V0 && V0.who && G.heroes[V0.who] ? V0.who : pickB ? pickB.name : null), hh = Wr ? Wr.h : who ? G.heroes[who] : null;
  // what it would replace on the card's hero, a tap on it away
  let cur = null, sl = null; if (hh && canUse(hh.cls, it0) && !(Wr && Wr.name === who)){ const R = readFor(hh, it0); cur = R.cur; sl = R.slot; }
  const worn = !!cur && cur !== it0 && O.tab === 'worn', it = worn ? cur : it0, V = worn ? gearVerdict(G, it, 'worn') : V0, page = O.view || 'face';
  const acts = page !== 'face' || worn ? [] : (O.acts || cardActs(hud, G0, it0, V)).slice(0, 2);
  const rows = cardRows(hud, g, G, it, {who, where: worn ? 'worn' : O.where, other: cur && cur !== it0 ? (worn ? it0 : cur) : null, slot: sl, st: O.st, page, chosen: !!asked,
    next: page === 'more' && !worn && !asked ? nextStep(G, V, it0, O.where) : null, go: v => { O.view = v; O.pg = 0; },
    pick: Wr ? null : n => { O.who = n; O.tab = null; O.view = null; O.pg = 0; }, flip: k => { O.tab = k; O.view = null; O.pg = 0; }}, x, w);
  hud.hits = [];      // (rows were made, not drawn: their hits come as they draw)
  // the foot: the main act in brass (a shop's own, else the verdict's), the tower's look, CLOSE; on another page BACK first
  const back = page !== 'face' || worn, tl = !back && (towerLookOpen(G, 'spire') || towerLookOpen(G, 'roots'));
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
  if (back) F.push({label: '‹ BACK', fn: () => { if (page !== 'face') O.view = null; else O.tab = null; O.pg = 0; }});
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
