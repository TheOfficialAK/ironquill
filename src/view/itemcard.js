/* The item card (iq-m5-158, the equipment spec's decision 1A, signed off 7 Nov: "one full item card everywhere"). One
   component for every place a piece is shown: a hero's slot and its popup, the stash, the gear sheet's choices, shops,
   the pack, the forge, loot in the feed and on the floor, the auction and THE HAUL. Whatever opens a piece's tip
   ({item}) opens this card instead (view/hud.js tip), so every place has it at once.
   Easy to understand (433, the user, 25 Dec: "this is confusing. can we rework/redesign so the UI is easy to understand";
   "why is the worn by so big, is that the main text that should be big?"; and "it doesnt need to show who else its better
   for ... just compare the current and the tapped item if not viewing the current. and then ensure all the ratio info is
   mentioned"). One thing is big, the piece's name; under it, small, what it is and who has it on (or where it lies). A
   piece a hero wears stands alone: what it does, and what it gives them. Any other piece is set beside the one worn in
   its slot, by the hero whose page is open, else the one of the Company who would use it: the two in columns, each kind
   of bonus on one line across, power by power and set by set; then what changes for that hero, overall and in damage,
   toughness and healing, up or down. Everything else is behind MORE ABOUT IT, a page with BACK (why the change reads as
   it does, how good each bonus is, the set piece by piece, what becomes of it, callings and level, price, maker, looks,
   condition). Its act is the brass button at the foot
   (view/cardacts.js, or a shop's own BUY or ADD).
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
import { keepLine } from '../sim/gearfirst.js';      // what the Steward does next with a stash piece
import { towerLookOpen, setTowerLook, nextTowerLook } from '../sim/climb.js';      /* the tower's look (R10 U8) */
import { dateWord } from '../sim/calendar.js';
import { liveDraw } from './framepace.js';
import { FEEL, stillMotion, feelSettled } from './tapfeel.js';      // the card rises and drops (14 Dec)
import { MOTION, ease } from './uiengine.js';      // something alive drawn: no quiet frame next (iq-m5-281)
import { whole, spct } from '../sim/numfmt.js';
import { fitWord } from '../sim/fitting.js';
import { nine, blit, big, bigWrap, BIG_LINE } from '../gfx/draw.js';
import { text as T, textWidth, wrap, fit } from '../gfx/font.js';
import { itemIcon, setWorn } from './gearart.js';
import { affixText, UNIQUE, STATS, canUse, sellPrice, salvageYield, MATERIALS, KIT, affixRange, topRoll, rollAt, pc, skillCalling, powerLine } from '../sim/items.js';
import { TYPES } from '../sim/types.js';
import { POWERS, PWR, powerRange, powerFor, altsOf, setPowerFor, powerText } from '../sim/powers.js';
import { wouldLearn } from '../sim/forge.js';
import { loadout, skillOf } from '../sim/skills.js';
import { swornOf } from '../sim/itemread.js';
import { baseOf, paceWord, traitOf, TRAIT_WORDS, TRAIT_NAME, BASES } from '../sim/bases.js';
import { typeWord, typeTip } from '../sim/armourtype.js';
import { readFor, conditionOf, wearerOf, levelFor, rankWords } from '../sim/itemread.js';
import { gearVerdict, matsWord } from '../sim/verdict.js';      // one verdict for card, shops, pack and stash (the owner, 14 Dec)
import { fitGain, seatWeights } from '../sim/run.js';
import { cardActs, wearWhy } from './cardacts.js';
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

export const RCOL = {com: '#bdb6cc', anc: '#ffcf5a', leg: '#f39a48', exa: '#f0708f', epi: '#d08af0', rar: '#6aaef4', unc: '#7fd06a'};
export const RNAME = {com: 'Common', anc: 'Ancestral', leg: 'Legendary', exa: 'Exalted', epi: 'Epic', rar: 'Rare', unc: 'Uncommon'};
/* each rarity's ramp, lightest first (hue-shifted: warm lights, cool darks; never black) */
export const RAMP = {com: ['#e6e8ec', '#bdb6cc', '#707684', '#3a404c'], unc: ['#d4f4b0', '#7fd06a', '#4a8a3e', '#26422c'], rar: ['#d0e6ff', '#6aaef4', '#3a6ab0', '#22355e'],
  epi: ['#f4d8ff', '#d08af0', '#8a4ab0', '#432862'], exa: ['#ffd6de', '#f0708f', '#a83a5e', '#521c34'], leg: ['#ffdcaa', '#f39a48', '#b0582a', '#5a2c22'], anc: ['#fff2bc', '#ffcf5a', '#c08a2a', '#664218'],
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
  if (rar === 'epi' || rar === 'exa' || rar === 'leg' || rar === 'anc'){      // corner brackets, an L of two tones with a lit edge
    const L = rar === 'epi' ? 8 : 10;
    for (const [cx, cy, dx, dy] of [[x + 1, y + 1, 1, 1], [x + w - 2, y + 1, -1, 1], [x + 1, y + h - 2, 1, -1], [x + w - 2, y + h - 2, -1, -1]]){
      for (let i = 0; i < L; i++){ px(R[3], cx + dx*i, cy); px(R[3], cx, cy + dy*i); px(i < 3 ? R[0] : R[1], cx + dx*i, cy + dy); px(i < 3 ? R[0] : R[1], cx + dx, cy + dy*i); } } }
  if (rar === 'exa'){ const cx = Math.round(x + w/2), cy = y + 2; for (let r = -3; r <= 3; r++){ const k = 3 - Math.abs(r); for (let c = -k; c <= k; c++) px(Math.abs(c) === k ? R[3] : c < 0 ? R[0] : R[1], cx + c, cy + r); } }      // a cut stone at the top, short of a legendary's crest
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
   cardRows(hud, g, G, it, o, x, w): the card's rows [{h, draw(by)}] for a piece, set against what the hero o.who wears
   (else its wearer alone, else the one cardHero names). o.where: 'stash', 'pack', 'shop', 'floor', 'auction', 'haul',
   'worn' (said by the opener); o.slot: the slot it is read for; o.page: the open card's page ('face' its front, 'more'),
   o.go(page) turns to one, o.flip('worn') to the piece worn now; without a page, everything in one column, as a sheet
   draws it in place, MORE ABOUT IT folded (o.st {det}). Tips through hud.tipHit. */
const FOLDS = new WeakMap();      // (a card drawn in place keeps its folds by the piece)
const foldsOf = it => { let f = FOLDS.get(it); if (!f){ f = {det: false}; FOLDS.set(it, f); } return f; };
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
/* whose worn piece a loose one is set beside when no hero's page is open: the one it is kept or made for, else the one of
   the Company it goes to, else the one of the Company it does most for; null when none of them can wear it */
export function cardHero(G, V){ if (!V) return null; if (V.k === 'kept' || V.k === 'made') return G.heroes[V.who] ? V.who : null; const M = (G.company || {}).members || [];
  if ((V.k === 'give' || V.k === 'soon') && M.includes(V.who)) return V.who; const b = V.all.find(q => !q.worn && M.includes(q.name)); return b ? b.name : null; }
export function cardRows(hud, g, G, it, o, x, w){
  o = o || {}; G = nowGuild(hud, G); const rows = [], iw = w - 20, X = x + 10, tip = (a, b, c, d, k) => hud && hud.tipHit && hud.tipHit(a, b, c, d, k), st = o.st || foldsOf(it);
  const line = (t, col, k, ind, gap) => { const L = wrap(t, iw - (ind || 0)); rows.push({h: L.length*10 + (gap || 0), draw: by => { L.forEach((l, i) => T(g, l, X + (ind || 0), by + i*10, col)); if (k) tip(X - 2, by - 2, iw + 4, L.length*10 + 2, k); }}); };
  const gap = n => rows.push({h: n, draw: () => {}});
  const rule = () => rows.push({h: 6, draw: by => { g.fillStyle = '#3a404c'; g.fillRect(X, by + 2, iw, 1); }});
  const TB = hud && hud.thumb ? Math.max(24, hud.thumb(0)) : 24;      // (a button a thumb can tap)
  const button = (label, fn, k, on) => rows.push({h: TB + 4, draw: by => { nine(g, 'plate', X, by + 2, iw, TB, 4); T(g, fit(label, iw - 8), X + iw/2, by + 2 + Math.round(TB/2) - 3, on ? GOLD : CREAM, 'center'); if (hud && hud.hits) hud.hits.push({x: X, y: by + 2, w: iw, h: TB, fn, tip: k}); }});
  const title = (t, right, k, rk) => rows.push({h: 13, draw: by => { const a = T(g, t, X, by, GOLD); tip(X - 2, by - 2, a + 4, 12, k); if (right){ const b = T(g, right, X + iw, by, FAINT, 'right'); tip(X + iw - b - 2, by - 2, b + 4, 12, rk || k); } }});
  const W = wearing(hud, G, it), V = verdictNow(G, it, o.where, W), own = !!W;
  const who = W ? W.name : o.who && G.heroes[o.who] && canUse(G.heroes[o.who].cls, it) ? o.who : cardHero(G, V), hh = W ? W.h : who && G.heroes[who], fn = first(who);
  const R = hh && canUse(hh.cls, it) && !own ? readFor(hh, it, o.slot) : null, cur = R && R.cur !== it ? R.cur : null;

  /* the name, the one big thing; under it, small, what it is and whose it is (or where it lies) */
  const head = () => {
    const NL = bigWrap(it.name, iw - 58);
    const base = baseOf(it), kw = base ? base.toLowerCase() : KINDW[it.kind] || it.kind, noun = SLOTN[it.slot] ? kw.includes(SLOTN[it.slot]) ? '' : ' ' + SLOTN[it.slot] : it.slot === 'offhand' && KINDW[it.kind] !== 'shield' && ['dagger', 'hatchet'].includes(it.kind) ? ' for the off hand' : '';
    const sub = `${it.set ? 'Set piece,' : RNAME[it.rar]} ${kw}${noun}`, ncol = it.set ? SET_COL : RCOL[it.rar], at = W ? null : (G.stash || []).includes(it) ? 'In the stash' : WHERE[o.where];
    const own = W ? wrap(`Worn by ${W.name}${W.guild ? ` of ${W.guild}` : ''}`, iw - 58) : [...(at ? [at] : []), ...(V && ((V.k === 'kept' && !it.wearOn) || V.k === 'made') ? wrap(V.line, iw - 58) : [])], ny = NL.length*BIG_LINE + 4, th = ny + 11 + own.length*11, up = Math.max(0, Math.round((48 - th)/2));
    rows.push({h: Math.max(48, th) + 4, draw: by => { g.save(); g.translate(X, by); g.scale(2, 2); blit(g, 'sslot', 0, 0); if (it.rar !== 'com') blit(g, 'sring_' + it.rar, 0, 0); blit(g, itemIcon(it), 1, 1); g.restore(); const y = by + up;      /* (the piece itself at twice its size) */
      NL.forEach((l, i) => big(g, l, X + 56, y - 2 + i*BIG_LINE, ncol)); tip(X - 2, y - 2, iw + 4, ny, 'itemCard');
      const a = T(g, sub, X + 57, y + ny, DIM); tip(X + 55, y + ny - 2, a + 4, 12, it.set ? 'itemSet' : 'rarity:' + it.rar);
      own.forEach((l, i) => T(g, l, X + 57, y + ny + 11 + i*11, W ? CREAM : FAINT)); if (own.length) tip(X + 55, y + ny + 9, iw - 55, own.length*11 + 2, W ? 'wornStays' : 'itemCard'); }});
  };

  /* what changes for the hero: overall (sim/run.js fitGain, the Steward's own measure), then every number it moves, up or
     down; one their place is not judged by is marked so (a healer's damage and toughness rose 3.1% and 2.4% over an overall
     0.8% that was mostly healing, and the card left the healing out) */
  const strip = (t, F, R0) => { const SW = seatWeights(hh.cls), C = [['Overall', F.gain, true, 'overallGain'], ...['dps', 'tough', 'hps'].filter(k => R0.was[k] > 0 || R0.now[k] > 0).map(k => [NUMW[k], R0.ch[k], !!SW[k], k])];
    const L = wrap(t, iw), n = C.length, cw = Math.floor((iw - 4*(n - 1))/n), ch = C.some(c => !c[2]) ? 37 : 27;
    rows.push({h: L.length*10 + 3, draw: by => { L.forEach((l, i) => T(g, l, X, by + i*10, GOLD)); tip(X - 2, by - 2, iw + 4, L.length*10 + 2, 'cardChange'); }});
    rows.push({h: ch + 4, draw: by => C.forEach(([lab, v, cnt, k], i) => { const cx = X + i*(cw + 4), z = Math.abs(v) < .0005, col = z ? DIM : !cnt ? FAINT : v > 0 ? GREEN : RED, val = z ? 'same' : spct(v), vw = textWidth(val) + (z ? 0 : 11), vx = cx + Math.round((cw - vw)/2);
      g.fillStyle = i ? '#252a32' : '#333a46'; g.fillRect(cx, by, cw, ch); T(g, lab, cx + cw/2, by + 4, i ? DIM : CREAM, 'center'); if (!z) arrow(g, vx, by + 15 + (v > 0 ? 0 : 3), v > 0, col); T(g, val, vx + (z ? 0 : 11), by + 15, col);
      if (!cnt) T(g, 'not counted', cx + cw/2, by + 26, FAINT, 'center'); tip(cx, by, cw, ch, k); })});
    if (F.main == null && Math.abs(F.gain) >= .0005) line('Weighed by its bonuses: the numbers in a fight stay the same.', DIM, 'overallGain', 0, 2); };
  /* what the wearer gets from it: with it on against nothing in its place */
  const bare = () => { const b = Object.assign({}, hh, {gear: Object.assign({}, hh.gear)}); delete b.gear[W.slot]; return b; };
  /* why the change reads as it does, and what follows from it (MORE ABOUT IT) */
  const why = () => { if (own){ const r = readFor(hh, it, W.slot); line(`${NUMW[r.main]}${r.main === 'tough' ? '' : ' a second'} with all their gear on: ${num(r.now[r.main])}.`, CREAM, r.main); }
    else { const F = fitGain(hh, it, R.slot), b = V && V.all.find(q => q.name === who), ok = b && b.slot === R.slot ? b.ok : F.ok;
      if (!ok && F.gain > .0005 && canUse(hh.cls, it, hh.lv || 1)) line(F.down ? `${NUMW[F.cm]} falls, so the Steward does not swap it in.` : 'Too small a gain for the Steward to swap it in.', CREAM, 'stewardLine');
      if (V && V.k === 'give' && V.who === who && Math.abs(V.gain - F.gain) >= .0005) line(`A better one already waits for ${fn} in the stash: over that, this is ${spct(V.gain)}.`, CREAM, 'overallGain'); }
    line(judged(hh.cls), DIM, 'overallGain');
    if (own) line(W.guild ? `It belongs to ${W.guild}.` : `${fn} keeps it until something better for them turns up.`, DIM, 'wornStays'); };

  /* a weapon's blow in the hero's hands, a legendary's power for them, a set as far as they wear it: said by one column or two */
  const blowOf = (p, B) => { const c = CLASSES[hh.cls], mid = (c.dmg[0] + c.dmg[1])/2, pw = paceWord(p); return [`${num(c.dmg[0]/mid*B.blow)} to ${num(c.dmg[1]/mid*B.blow)} a blow`, `${(1/B.period).toFixed(1)} a second${pw ? '  ·  ' + pw : ''}`, pw ? 'pace:' + (BASES[baseOf(p)] || {}).pace : 'dps']; };
  const powOf = p => { const PL = powerLine(p, hh); if (!PL) return null; let why = null, idle = null;
    if (p.pw && hh){ const E = powerFor(p.pw.id, p.pw.v, hh.cls, p.slot), P = E && PWR[E.id];
      if (!E){ idle = `Does nothing for ${fn}`; why = `A power for another type of hero: it does nothing for ${who}.`; }
      else if (P[4]){ let car = null; try { car = loadout(hh, G).map(q => q.id); } catch (e) { car = null; } if (car && !car.includes(P[4])){ const S = skillOf(P[4]); idle = S ? `Not working: ${fn} does not use ${S.name}` : `Not working for ${fn} now`; why = `${who} does not carry the skill it changes: it rests until they do.`; } } }
    return {PL, idle, why, named: PL.name !== p.name}; };
  const NW = ['', 'one', 'two', 'three', 'four', 'five'], low = t => t.replace(/^([A-Z])(?=[a-z])/, c => c.toLowerCase());
  const setOf = (p, gear) => { const S = p.set && SETS[p.set.id]; if (!S) return null; const sid = p.set.id, worn = hh ? (setsWorn(gear || {})[sid] || []) : [], n = worn.length, np = S.pieces.length;
    const fits = !hh || setFor(sid, hh), SA = hh && !fits ? setPowerFor(sid, Math.max(n, np), hh) : null;      // (another type's set on this hero: their own type's nearest power, the 12 Dec ask)
    const four = hh && fits ? `${SET_POWERS[S.power][0]}: ${low(setReading(sid, hh, who))}` : SA ? `${PWR[SA.id][0]}: ${low(powerText(SA.id, SA.v))}` : fourWords(sid);
    return {S, sid, worn, n, np, fits, SA, two: `Two pieces: ${twoWords(sid)}.`, all: `All ${NW[np]}: ${four}`, c2: n >= 2 ? '#a8f0dc' : FAINT, c4: n >= np && (fits || SA) ? '#a8f0dc' : FAINT}; };

  /* the two pieces side by side: the one worn now on the left (a tap on it reads it whole), this one on the right, line by
     line, each kind of bonus across from its like; a small arrow where this one gives more or less */
  const beside = () => { const cw = Math.floor((iw - 11)/2), XR = X + cw + 11, S = [cur, it], xs = [X, XR];
    const two = (cells, d) => { const Ls = cells.map((c, i) => c ? wrap(c[0], cw - (i && d ? 11 : 0)) : []), h = Math.max(...Ls.map(l => l.length))*10 + 3; if (h < 10) return;
      rows.push({h, draw: by => { g.fillStyle = '#3a404c'; g.fillRect(X + cw + 5, by - 1, 1, h); if (d) arrow(g, XR - 1, by + (d > 0 ? 0 : 3), d > 0, d > 0 ? GREEN : RED);
        cells.forEach((c, i) => { if (!c) return; const x0 = xs[i] + (i && d ? 11 : 0); Ls[i].forEach((l, j) => T(g, l, x0, by + j*10, c[1])); tip(xs[i] - 2, by - 2, cw + 4, Ls[i].length*10 + 2, c[2]); }); }}); };
    const none = t => [t, FAINT, 'itemCard'], sub = f => { const c = S.map(f); if (c.some(Boolean)) two(c); };
    { const go = o.page && o.flip, N = S.map((p, i) => wrap(p.name, cw - 28 - (!i && go ? 8 : 0))), h = Math.max(25, 11 + Math.max(...N.map(n => n.length))*10), th = Math.max(h + 2, hud && hud.thumb && go ? hud.thumb(0) : 0);      // (its tap a thumb's height, over the line under it)
      rows.push({h: h + 3, draw: by => { g.fillStyle = '#3a404c'; g.fillRect(X + cw + 5, by, 1, h + 2); S.forEach((p, i) => { const x0 = xs[i]; blit(g, 'sslot', x0, by + 1); if (p.rar !== 'com') blit(g, 'sring_' + p.rar, x0, by + 1); blit(g, itemIcon(p), x0 + 1, by + 2);
          T(g, i ? 'This one' : `${fn} wears now`, x0 + 28, by, i ? CREAM : DIM); N[i].forEach((l, j) => T(g, l, x0 + 28, by + 11 + j*10, p.set ? SET_COL : RCOL[p.rar])); });
        if (go){ T(g, '›', X + cw - 1, by + 11, GOLD, 'right'); if (hud && hud.hits) hud.hits.push({x: X - 2, y: by - 1, w: cw + 4, h: th, fn: () => o.flip('worn'), tip: 'wornNow'}); } else tip(X - 2, by - 1, cw + 4, h + 2, 'wornNow'); tip(XR - 2, by - 1, cw + 4, h + 2, 'itemCard'); }}); }
    two(S.map(p => [`Item power ${num(p.power)}`, CREAM, 'power']), Math.sign(Math.round(it.power) - Math.round(cur.power)));
    if (it.slot === 'weapon'){ const B = [blowOf(cur, R.was), blowOf(it, R.now)]; two(B.map(b => [b[0], CREAM, 'dps'])); two(B.map(b => [b[1], CREAM, b[2]])); }
    sub(p => { const t = traitOf(p); return t ? [TRAIT_WORDS[t], '#e8d29a', 'base:' + t] : null; });
    { const L = (cur.affixes || []).slice(), key = a => a.st + (a.sk || ''), cell = a => { const sc = a.st === 'skill' && a.sk ? skillCalling(a.sk) : null; return [affixText(a) + (sc && hh.cls !== sc ? ` (a ${className(sc).toLowerCase()}'s skill)` : ''), a.greater ? GOLD : CREAM, a.greater ? 'greaterRoll' : 'stat:' + a.st]; };
      for (const a of it.affixes || []){ const j = L.findIndex(b => key(b) === key(a)), b = j >= 0 ? L.splice(j, 1)[0] : null, ta = affixText(a); two([b ? cell(b) : none('none'), cell(a)], !b ? 1 : affixText(b) === ta ? 0 : Math.sign(a.v - b.v)); }
      for (const b of L) two([cell(b), none('none')], -1); }
    { const G2 = S.map(p => p.sockets || []); for (let i = 0; i < Math.max(G2[0].length, G2[1].length); i++) two(G2.map(q => i >= q.length ? null : q[i] ? [`${gemName(q[i])}: ${gemText(q[i])}`, '#c8b890', 'gem:' + q[i].k] : ['An empty socket', FAINT, 'socket'])); }
    sub(p => p.lining ? ['Lined with ash-feather: 15% less harm from fire.', '#ffb070', 'ashLined'] : null);
    sub(p => p.fit && fitWord(p.fit) ? [fitWord(p.fit), '#c8b890', 'fitting'] : null);
    { const P = S.map(powOf); if (P.some(Boolean)){ gap(2); two(P.map(q => q ? [(q.named ? q.PL.name : 'Its power').toUpperCase(), POW, q.PL.tip] : none('No power'))); two(P.map(q => q && [q.PL.text, q.idle ? FAINT : '#f6c896', q.PL.own ? q.PL.tip : 'legPower'])); if (P.some(q => q && q.idle)) two(P.map(q => q && q.idle ? [q.idle + '.', GOLD, 'powerIdle'] : null)); } }
    sub(p => quirkWords(p) && p.qk ? [`Its quirk: ${quirkWords(p)} (${statWord(p.qk)}).`, DIM, 'quirk'] : null);
    { const Q = [setOf(cur, hh.gear), setOf(it, Object.assign({}, hh.gear, {[R.slot]: it}))]; if (Q.some(Boolean)){ gap(2);
        two(Q.map(q => q ? [q.S.name.toUpperCase(), SET_COL, 'iset:' + q.sid] : none('No set'))); two(Q.map((q, i) => q && [`${q.n} of ${q.np} ${i ? 'worn with this' : 'worn'}`, CREAM, 'itemSet']));
        two(Q.map(q => q && [q.two, q.c2, 'itemSet'])); two(Q.map(q => q && [q.all, q.c4, 'itemSet'])); if (Q.some(q => q && !q.fits && !q.SA)) two(Q.map(q => q && !q.fits && !q.SA ? [`The full set does nothing for ${fn}.`, GOLD, 'wornBy'] : null));
        if (Q[1] && setKnown(G, Q[1].sid)) rows.push({h: 24, draw: by => { g.fillStyle = '#3a404c'; g.fillRect(X + cw + 5, by - 1, 1, 24); chip(hud, g, XR, by + 2, 'SEE THE SET', () => { hud.cardOpen = null; openShow(hud, Q[1].sid); }); hud.withTip('setShow'); }}); } } };

  /* what it does: a weapon's blow, the base's trait, the bonuses with how good each is, sockets and the forge's marks, a
     legendary's power, a named piece's quirk, a set. The front of a piece on its own says it in short; full (MORE ABOUT IT)
     adds how good each bonus is, the forge's marks and the set piece by piece */
  const does = full => { const n0 = rows.length;
    if (it.slot === 'weapon' && hh && canUse(hh.cls, it)){ const B = blowOf(it, readFor(hh, it, W ? W.slot : o.slot).now); line(`${B[0]}  ·  ${B[1]}`, CREAM, B[2], 0, 2); }
    { const t = traitOf(it); if (t){ const L = wrap(TRAIT_WORDS[t], iw - 10); rows.push({h: L.length*10 + 2, draw: by => { g.fillStyle = '#c8962a'; g.fillRect(X + 2, by + 1, 1, 5); g.fillRect(X + 1, by + 2, 3, 3); g.fillStyle = '#ffe08a'; g.fillRect(X + 2, by + 2, 1, 1);
        L.forEach((l, i) => T(g, l, X + 10, by + i*10, '#e8d29a')); tip(X - 2, by - 2, iw + 4, L.length*10 + 2, 'base:' + t); }}); } }
    if ((it.affixes || []).length){
      for (const a of it.affixes){ const R = affixRange(a), top = topRoll(a), rw0 = full && R ? rollWord(rollAt(a)) : null, rw = (rw0 ? textWidth(rw0) + 10 : 0) + (a.greater ? 8 : 0);      // (the star takes room too: the word never runs into the affix, iq-m5-203)
        const sc = a.st === 'skill' && a.sk ? skillCalling(a.sk) : null, tail = sc && (!hh || hh.cls !== sc) ? ` (a ${className(sc).toLowerCase()}'s skill)` : '';
        const L = wrap(affixText(a) + tail, iw - 12 - rw - 4), sw = full && a.st === 'sworn' && who ? swornOf(G, who) : null;
        rows.push({h: L.length*10 + (full ? 1 : 2), draw: by => { amark(g, X, by + 1, a); L.forEach((l, i) => T(g, l, X + 10, by + i*10, a.greater ? GOLD : CREAM));
          let rx = X + iw;
          if (a.greater){ T(g, '*', rx, by, GOLD, 'right'); rx -= 8; }
          if (rw0){ const tw = T(g, rw0, rx, by, top ? GOLD : FAINT, 'right'); tip(rx - tw - 2, by - 2, tw + 4, 12, top ? 'topRoll' : 'rollWord'); }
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
    { const Q = powOf(it); if (Q){ const {PL, idle} = Q, L = wrap(PL.text, iw);
        const PR = full && PL.pid ? powerRange(PL.pid, PL.anc) : null, nm = full || Q.named ? 12 : 2, at = PR ? Math.max(0, Math.min(1, (PL.v - PR[0])/((PR[1] - PR[0]) || 1))) : 0; rule();
        rows.push({h: nm + L.length*10, draw: by => { if (nm > 2){ const nw = T(g, PL.name.toUpperCase(), X, by, POW); tip(X - 2, by - 2, nw + 4, 12, PL.tip); }
          if (PL.range && PR){ const rw1 = rollWord(at), tw = T(g, rw1, X + iw, by, at >= .9 ? GOLD : FAINT, 'right'); tip(X + iw - tw - 2, by - 2, tw + 4, 12, 'powerRange'); }
          L.forEach((l, i) => T(g, l, X, by + nm + i*10, idle ? FAINT : '#f6c896')); tip(X - 2, by + nm - 2, iw + 4, L.length*10 + 2, PL.own ? PL.tip : 'legPower'); }});
        if (idle) line(full ? Q.why : idle + '.', full ? DIM : GOLD, 'powerIdle'); } }
    if ((it.named || it.mw) && (full || quirkWords(it) && it.qk)){ const rl = full && renownLine(it), qk = quirkWords(it), D = it.qk; rule();
      if (rl) line(rl, '#e8c878', it.named ? 'namedEpic' : 'masterwork');
      if (qk && D) line(`Its quirk: ${qk} (${statWord(D)}).`, DIM, 'quirk'); }
    if (it.set && SETS[it.set.id]){ const Q = setOf(it, hh && hh.gear), {S, sid, worn, n, np, fits, SA} = Q, got = gotOf(G, sid); rule();
      rows.push({h: 12, draw: by => { const a = T(g, S.name.toUpperCase(), X, by, SET_COL); tip(X - 2, by - 2, a + 4, 12, 'iset:' + sid); if (hh){ const t = n ? `${who} wears ${n >= np ? 'all ' + NW[np] : NW[n]}` : `${who} wears none`; T(g, t, X + iw, by, FAINT, 'right'); } }});
      if (setKnown(G, sid)) rows.push({h: 24, draw: by => { chip(hud, g, X, by + 2, 'SEE THE SET', () => { hud.cardOpen = null; openShow(hud, sid); }); hud.withTip('setShow'); }});      // its showpiece (24 Dec, view/setshow.js)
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
      const L2 = wrap(Q.two, iw), L4 = wrap(Q.all, iw);
      rows.push({h: L2.length*10 + 2, draw: by => { L2.forEach((l, i) => T(g, l, X, by + 2 + i*10, Q.c2)); tip(X - 2, by, iw + 4, L2.length*10 + 2, 'itemSet'); }});
      rows.push({h: L4.length*10, draw: by => { L4.forEach((l, i) => T(g, l, X, by + i*10, Q.c4)); tip(X - 2, by - 2, iw + 4, L4.length*10 + 2, 'itemSet'); }});
      if (!full){ if (hh && !fits && !SA) line(`The full set does nothing for ${fn}.`, GOLD, 'wornBy'); }
      else if (hh && !fits) line(SA ? `Made for ${TYPES[S.type] ? TYPES[S.type].many : 'another type'}: ${fourWords(sid)} For ${who}, the whole set gives ${PWR[SA.id][0]}.` : `Not of ${who}'s type: the whole set's power does nothing for ${who}, though two pieces still give their stats.`, FAINT, SA ? 'powerTurns' : 'wornBy');
      if (full && !W) line('A second copy of a set piece salvages into its set\'s seal; four seals make a missing piece at the forge.', '#c8b890', 'setSeal'); }
    if (rows.length === n0) line('A plain piece: no bonuses of its own, only its item power.', DIM, 'power'); };

  /* MORE ABOUT IT: the fine print, nothing you need to choose by */
  const more = () => {
    if (o.next) line(o.next, CREAM, 'stewardLine', 0, 3);
    if (V && !own && !['kept', 'made'].includes(V.k)){ if (V.k !== 'give' && V.k !== 'soon') line(V.line, CREAM, V.tip, 0, 3); else if (V.who !== who) line('The Steward hands it to whoever in the guild it helps next.', CREAM, 'verdict', 0, 3); }
    if (hh && (own || R)){ title(`FOR ${who.toUpperCase()}`, null, 'overallGain'); why(); rule(); }
    title('ALL IT DOES', null, 'itemCard'); does(true); rule(); title('THE FINE PRINT', null, 'cardDetails');
    line(`Slot: ${SLOTW[it.slot] || it.slot}. Item power ${num(it.power)}.`, CREAM, 'power');
    line(`${whoWears(it)}, from level ${levelFor(it.power, it.rar)}.`, DIM, 'itemWho');
    line(`Sells for ${num(sellPrice(it))} gold, or salvages into ${matsWord(it)}.`, DIM, 'worth');
    if (it.locked) line('Locked in the treasure room: never sold, scrapped or stolen.', GOLD, 'locked');
    if (it.beast && PRIZES[it.beast]) line(`Taken from ${KINDS[it.beast] ? KINDS[it.beast].name : 'a great beast'}: ${PRIZES[it.beast].what}.`, '#e6a26a', 'beastPrize');      // a great beast's prize, its own piece (iq-m5-277)
    if (setWorn(it)) line('Seen on any hero who wears it.', DIM, 'iset:' + it.set.id); else { const tw = typeWord(it); if (tw) line(`Worn as ${tw}.`, DIM, typeTip(it)); }      // how it is made (iq-m5-242)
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

  head(); { const rw = rankWords(it); if (rw && o.page !== 'more') line(rw, RCOL[it.rar], 'rarity:' + it.rar, 0, 1); } rule();
  if (o.page === 'more'){ more(); return rows; }
  if (cur){ beside(); rule(); strip(`WHAT CHANGES FOR ${who.toUpperCase()}`, fitGain(hh, it, R.slot), R); }
  else { does(); rule();
    if (own && hh){ const b = bare(); strip(`WHAT IT GIVES ${who.toUpperCase()}`, fitGain(b, it, W.slot), readFor(b, it, W.slot)); }
    else if (R){ line(`${who} wears nothing there now.`, CREAM, 'wornNow', 0, 2); strip(`WHAT CHANGES FOR ${who.toUpperCase()}`, fitGain(hh, it, R.slot), R); }
    else if (V && V.k !== 'worn') line(`Nobody in the ${V.all.length ? 'Company' : 'guild'} can wear it.`, CREAM, 'itemWho', 0, 2); }
  if (o.why) line(o.why, GOLD, 'wearIt', 0, 2); else if (R && !canUse(hh.cls, it, hh.lv || 1)) line(`${who} can wear it from level ${levelFor(it.power, it.rar)}.`, GOLD, 'itemWho', 0, 2);
  if (own && o.page && it.pinned) line('Your choice: it stays on until something better comes in.', GOLD, 'chosen', 0, 2);
  if (it.locked) line('Locked in the treasure room.', GOLD, 'locked', 0, 2);
  gap(2); if (o.page) button('MORE ABOUT IT', () => o.go('more'), 'cardDetails'); else { button(st.det ? 'HIDE MORE ABOUT IT' : 'MORE ABOUT IT', () => { st.det = !st.det; }, 'cardDetails', st.det); if (st.det) more(); }
  return rows;
}

/* ------------------------------------------------------------------ the card open over the screen
   hud.cardOpen = {it, who, where, acts, tab, view, pg}: drawn last (after the sheets), the game running behind it.
   view 'more' is its other page, tab 'worn' the piece worn now, BACK at the foot from either. At the
   front's foot its main button in brass (view/cardacts.js, or the shop's own acts) and CLOSE. A tap outside closes it;
   the pager turns pages; each line opens its tip over it. */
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
  const x = 12, w = W - 24, it0 = O.it, Wr = wearing(hud, G, it0), V0 = verdictNow(G, it0, O.where, Wr), Ow = O.who && O.who.name || O.who;
  const who = Wr ? Wr.name : Ow && G.heroes[Ow] && canUse(G.heroes[Ow].cls, it0) ? Ow : cardHero(G, V0), hh = !Wr && who ? G.heroes[who] : null;
  const cur = hh ? readFor(hh, it0, O.slot).cur : null, worn = !!cur && cur !== it0 && O.tab === 'worn', it = worn ? cur : it0, V = worn ? null : V0, page = O.view || 'face';      // (the piece worn now, a tap on it away)
  const slot = Wr ? Wr.slot : hh ? readFor(hh, it0, O.slot).slot : O.slot, why = hh && !worn ? O.acts ? `You can put it on ${first(who)} once it is bought.` : wearWhy(G0, who, slot, it0, V0) : null;
  const acts = page !== 'face' || worn ? [] : (O.acts || cardActs(hud, G0, it0, V, {who, slot})).slice(0, 2);
  const rows = cardRows(hud, g, G, it, {who, where: worn ? 'worn' : O.where, slot: O.slot, page, why, next: page === 'more' && !worn && V0 && V0.who === who ? nextStep(G, V, it0, O.where) : null,
    go: v => { O.view = v; O.pg = 0; }, flip: k => { O.tab = k; O.view = null; O.pg = 0; }}, x, w);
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
  const fy = py + ph - FOOT, F = acts.map(a => ({label: a.label, main: !!a.main, tip: a.tip, fn: () => { const d0 = FEEL.denied; a.fn(); if (FEEL.denied === d0 && !a.stay) hud.cardOpen = null; }}));      /* (refused, it stays open and the button says why: view/tapfeel.js feelDeny) */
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
