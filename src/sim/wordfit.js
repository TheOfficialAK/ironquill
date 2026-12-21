// Words that fit the speaker (iq-m5-232; the history audit's prevention kind 6, signed off 11 Nov). One gate for every
// filled line: what a line asks of whoever says it (its tags: a blade, a bow, a staff or spells, a shield, prayers or
// healing, a lute, being awake, a he or a she, a founder's own story) checked against the speaker and the moment.
//
// The tags are read from the words themselves (TAGS), so every bank old and new is held without marking it up; a line
// may also carry them written in, as {#bow} or {#awake} (stripped by plainLine before it is shown). The old scattered
// tests now ask this one: the conversations' casting (sim/talk.js suits and partFit), the training yard's lines
// (view/kitwords.js lineFits) and every bubble a contract or a scene shows (sim/run.js bubble). The language engine's
// property test fills each bank with every calling, weapon kind and sex and fails a line its own choosing would give to
// someone it does not fit (tools/police/language.mjs wordsFit).
import { MURMURS } from './awake.js';
import { KIT } from './items.js';
/* the longest line a bubble takes (as sim/talk.js TALK_FIT; a number here, talk.js importing this file) */
export const FIT_LEN = 84;

/* what each calling carries in the weapon hand when its gear does not say (as view/kitwords.js) */
export const BY_CLS = {knight: 'sword', paladin: 'mace', berserker: 'axe', ranger: 'bow', rogue: 'dagger', mage: 'staff', warlock: 'staff', cleric: 'mace', bard: 'lute'};
export const EDGED = new Set(['sword', 'dagger', 'axe', 'hatchet']);
export const FOUNDER_SEX = {Brann: 'm', Wren: 'f', Odrin: 'm', Brynja: 'f'};
const CASTERS = new Set(['mage', 'warlock']), DEVOUT = new Set(['cleric', 'paladin']), HEALS = new Set(['cleric', 'paladin', 'bard']), SHIELDED = new Set(['knight', 'paladin']);
export const kitOf = h => { if (!h) return null; const it = h.gear && h.gear.weapon; return (it && it.kind) || BY_CLS[h.cls] || null; };
const offOf = h => h && h.gear && (h.gear.offhand || h.gear.off);
const hasShield = h => { const o = offOf(h); return o ? o.kind === 'shield' : SHIELDED.has(h && h.cls); };
const hasLute = h => { const o = offOf(h); return o ? o.kind === 'lute' : h && h.cls === 'bard'; };

/* each tag: the words in a speaker's own mouth that ask for it (first person, so "watch his blade" asks nothing of the
   speaker), and the test of the speaker */
export const TAGS = {
  bow:    {re: /\b(my|our) (bow|bows|bowstring|string|quiver|arrows?|fletching)\b|\bnock(ing|ed)?\b|\bI loose\b/i, ok: h => kitOf(h) === 'bow', why: 'speaks of their bow without one'},
  blade:  {re: /\b(my|our) (sword|blade|steel|axe|dagger|knife|knives|daggers)\b/i, ok: h => EDGED.has(kitOf(h)), why: 'speaks of their blade without one'},
  staff:  {re: /\b(my|our) (staff|spells?|magic|wand|cantrips?|incantations?|grimoire|mana)\b|\bmy fire\b|\bthe fire was mine\b/i, ok: h => CASTERS.has(h.cls) || kitOf(h) === 'staff', why: 'speaks of their spells or staff without them'},
  shield: {re: /\b(my|our) shield\b|\bbehind my shield\b/i, ok: hasShield, why: 'speaks of their shield without one'},
  prayer: {re: /\b(my|our) prayers?\b|\bI(?:'ll| will)? pray\b|\bI prayed\b/i, ok: h => DEVOUT.has(h.cls), why: 'prays, and is not one who does'},
  heal:   {re: /\b(?:I(?:'ll| will| can)?|let me) (heal|mend|patch) (you|them|him|her|that|it|this)\b|\bmy (healing|salves)\b/i, ok: h => HEALS.has(h.cls), why: 'offers to heal, and cannot'},
  lute:   {re: /\b(my|our) (lute|harp|song ?book)\b/i, ok: hasLute, why: 'speaks of their lute without one'}};
/* a founder's own story, by part letter (as sim/talk.js LORE_RE): only that founder tells it in the first person */
export const LORE = {Brann: /\b(Millbrook|the goose|the Ridge)\b/, Wren: /\b(stilts|my aunt)\b/, Odrin: /\b(my knees|my age|forty years|my treatise|the archivist|my tutors)\b/i, Brynja: /\b(my gran|my mother|my brothers)\b/i};
export const GENDER = {m: /\b(he|him|his|himself)\b/i, f: /\b(she|her|hers|herself)\b/i};
const INLINE = /\{#(\w+)\}/g;
export const plainLine = t => String(t || '').replace(INLINE, '').replace(/ {2,}/g, ' ').trim();

/* the tags a line carries: those its words ask for and those written in */
export function tagsOf(line){ const t = String(line || ''); let out = TAGC.get(t); if (out) return out; out = new Set();
  for (const [k, R] of Object.entries(TAGS)) if (R.re.test(t)) out.add(k);
  for (const m of t.matchAll(INLINE)) out.add(m[1]);
  if (TAGC.size > 20000) TAGC.clear(); TAGC.set(t, out); return out; }
/* a line's tags and plain length read once (wishlist 1, frame headroom: choosing a conversation read every line of every
   candidate through every tag's pattern on the one frame, 20 to 70 ms; the same answer, kept). Read only, never changed */
const TAGC = new Map(), PLAINC = new Map();
const plainLen = t => { let n = PLAINC.get(t); if (n == null){ n = plainLine(t).length; if (PLAINC.size > 20000) PLAINC.clear(); PLAINC.set(t, n); } return n; };

/* may this speaker say this line now? null when they may, else why not. h: the speaker (a hero: name, cls, gear; anyone
   else is not held to a calling); m: the moment ({asleep, about: the one the line calls he or she, part: a conversation's
   part letter, own: true when the line tells the speaker's own story}) */
export function unfit(line, h, m){
  const t = String(line || ''); if (!t || !h) return null; m = m || {};
  if (plainLen(t) > FIT_LEN) return `longer than a bubble takes (${plainLen(t)} letters, at most ${FIT_LEN})`;
  if ((m.asleep != null ? m.asleep : h.asleep || h.sleep) && !MURMURS.includes(plainLine(t)) && !/^z+\.?$/i.test(t)) return 'speaks while asleep';
  const tags = tagsOf(t); if (tags.has('awake') && (h.asleep || m.asleep)) return 'needs to be awake';
  if (h.cls && h.team !== 1) for (const k of tags){ const R = TAGS[k]; if (R && !R.ok(h)) return R.why; }
  for (const [n, re] of Object.entries(LORE)) if (re.test(t) && h.name !== n && m.own) return `tells ${n}'s own story`;
  if (m.about){ const sex = FOUNDER_SEX[m.about.name || m.about];
    for (const [s, re] of Object.entries(GENDER)) if (re.test(t) && (!sex || sex !== s)) return sex ? `calls ${m.about.name || m.about} ${s === 'm' ? 'he' : 'she'}` : `calls ${m.about.name || m.about} he or she (heroes are not gendered)`; }
  return null; }
export const fits = (line, h, m) => !unfit(line, h, m);
/* the first of several candidate lines that fits, or null */
export function firstFit(lines, h, m){ for (const t of lines || []) if (t && fits(t, h, m)) return t; return null; }
/* what each calling may carry, weapon hand and off hand, for the property test (sim/items.js KIT, the game's own) */
/* made on first read: sim/items.js is reached through a cycle, so its KIT is never read at load (iq-m5-313) */
let CARRIES_ = null; const carries = () => CARRIES_ || (CARRIES_ = Object.fromEntries(Object.entries(KIT).map(([c, k]) => [c, k.weapon.flatMap(w => k.offhand.map(o => [w, o]))])));
export const CARRIES = new Proxy({}, {get: (o, k) => carries()[k], has: (o, k) => k in carries(), ownKeys: () => Reflect.ownKeys(carries()), getOwnPropertyDescriptor: (o, k) => Object.getOwnPropertyDescriptor(carries(), k)});
