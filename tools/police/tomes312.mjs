// TOMES AND DEEDS (iq-m5-312; the user, 17 Nov, "all as recommended"): a book under COLLECTIONS of the rare skills as the
// guild has come by them (src/sim/tomebook.js, view/collectsheet.js tomesSheet). The policing's pass:
//   data    the book under COLLECTIONS with its row in the table of sheets (opened from COLLECTIONS, two taps from the
//           Guild screen), drawn by the HUD, in the offline shell; its tips each with a HOW leading to the handbook's page
//           on rare skills; no boon of its own (no book share, every boon the same with the book full and empty); the talk
//           bank's situation for tomes and deeds; a new guild's book names no rare skill and counts nothing left
//   sim     a guild given heroes at the levels that matter, tomes found through the game's own roll and read off the
//           shelf, deeds of legend done through its own code (a named monster, a Deathmark, a relic on a podium, a Bestiary
//           chapter made whole) and the rite: every tome found or read in the book, with who it went to or who it waits
//           for and at what level; every deed done named with its hero and its day; the rite with its day; no unlearned
//           skill's name anywhere on the sheet as it renders or in its tips; no count of what is left; the reading writes
//           nothing and reads the same twice; an old save (no tome log, no chapter days, and the saves in the corpus)
//           reads its tomes back from the heroes, the same twice, with nothing written
// The canary: the same judge set against a book that names an unlearned skill, counts what is left, drops a deed's day
// or leaves out a tome: each must be caught, and the clean book must pass (canary()). Run on its own:
// node tools/police/tomes312.mjs
import path from 'path';
import fs from 'fs';
import zlib from 'zlib';
import { ROOT, F, read } from './lib.mjs';
import { setupFail } from './honest.mjs';
const imp = f => import(path.join(ROOT, f));
const AREA = 'tomes and deeds (iq-m5-312)', AT = 'src/sim/tomebook.js';
const TIP_KEYS = ['tomeBook', 'tomeShelf', 'tomeRead', 'rareDeeds', 'rareDeedHint', 'rareRite'];
/* a count of what is left (never in the book): "3 deeds left", "2 of 5", "out of 4", "remaining", "still to come" */
export const LEFT = /\b\d+\s+(more|left|to go)\b|\b(left to|remain(s|ing)?|still to come|to go)\b|\b\d+\s*(of|\/)\s*\d+\b|\bout of\s+\d/i;

/* the sheet as it renders: every word drawn and every tip it offers, on a stub canvas (the font and the plates as the game draws them) */
export async function renderBook(g){ if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};
  const CS = await imp('src/view/collectsheet.js'), was = globalThis.__IQ_AUDIT, A = globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], hits: []}, tips = [];
  const ctx = new Proxy({}, {get: (t, k) => k in t ? t[k] : (typeof k === 'string' ? (() => ({})) : undefined), set: (t, k, v) => (t[k] = v, true)});
  const h = {guild: g, modal: {k: 'tomes'}, hits: [], tipT: (c, s, x, y, col, al, tip) => { A.texts.push({str: s}); tips.push(tip); return 0; }, tipHit: (x, y, w, hh, tip) => tips.push(tip),
    tb: (c, s, x, w, col, gap, tip) => ({h: 10, draw: () => { A.texts.push({str: s}); tips.push(tip); }}), pagedBlocks: (c, key, B) => { let y = 0; for (const b of B){ b.draw(y); y += b.h; } }};
  try { CS.tomesSheet(h, ctx, 0, 0, 300, 640, () => {}); } finally { globalThis.__IQ_AUDIT = was; }
  return {text: A.texts.map(t => String(t.str)).join(' ').replace(/\s+/g, ' '), tips: [...new Set(tips.filter(Boolean))]}; }

/* the judge: the book's lines (and its render, when given) against the guild. Returns [findings] */
export async function judge(g, lines, rendered){ const out = [], err = t => out.push(F('error', AREA, t, AT));
  const S = await imp('src/sim/skills.js'), TB = await imp('src/sim/tomebook.js'), TP = await imp('src/view/tips.js'), CAL = await imp('src/sim/calendar.js'), CL = await imp('src/sim/classes.js');
  const all = lines.map(l => l.text).join(' \n ');
  const headAt = k => lines.findIndex(l => l.k === 'head' && l.text === k);
  // every tome found or read in the book
  const T = TB.tomesOf(g), a = headAt('MASTERY TOMES'), b = headAt('DEEDS OF LEGEND'), tomeLines = a >= 0 && b > a ? lines.slice(a + 1, b).filter(l => l.k === 'line') : [];
  if (a < 0 || b < 0) err('The book has no MASTERY TOMES or DEEDS OF LEGEND.');
  if (tomeLines.length !== T.length) err(`The book shows ${tomeLines.length} tomes, the guild has ${T.length} (on the shelf and read).`);
  const valid = (g.tomes || []).filter(t => S.skillOf(t.id)); if (T.filter(t => t.where === 'shelf').length !== valid.length) err('A tome on the archive shelf is missing from the book.');
  { let ranks = 0; for (const h of Object.values(g.heroes || {})) for (const r of Object.values((h && h.rare && h.rare.tomes) || {})) ranks += r || 0;
    const shown = T.filter(t => t.where === 'read').reduce((s, t) => s + (t.n || 1), 0); if (shown < ranks) err(`The heroes have read ${ranks} tomes, the book shows ${shown}.`); }
  for (const e of g.tomeLog || []) if (S.skillOf(e.id) && !tomeLines.some(l => l.text.includes(e.who) && (!e.read || l.text.includes(CAL.onDay(e.read, g))))) err(`A tome read by ${e.who} is not in the book with its day.`);
  for (const t of T.filter(q => q.where === 'shelf')){ const W = t.waits, at = tomeLines.filter(l => /archive shelf/.test(l.text));
    if (!at.some(l => l.text.includes(`level ${t.lv}`) && (!W || l.text.includes(W.who)))) err(`A tome on the shelf does not say who it waits for and at what level (${t.cls}, level ${t.lv}).`); }
  // every deed done named with its hero and its day; the rite with its day
  for (const c of CL.CALLINGS) for (const e of TB.deedsOf(g, c)){ if (!e.isDone) continue;
    for (const q of e.done) if (!lines.some(l => l.k === 'line' && l.text.includes(q.who) && l.text.includes(CAL.onDay(q.day, g)))) err(`The deed of ${q.who} (${e.deed}) is not named with the hero and the day.`);
    if (!e.done.length && e.day && !lines.some(l => l.k === 'line' && l.text.includes(CAL.onDay(e.day, g)))) err(`A deed of the ${c}'s (${e.deed}) is not shown with its day.`);
    for (const n of e.learned) if (!lines.some(l => l.k === 'line' && l.text.includes(n) && l.text.includes(e.name || '\u0000'))) err(`${n} learned a legendary skill by a deed, and the book does not say so.`); }
  for (const [n, h] of Object.entries(g.heroes || {})){ const D = (h && h.rare && h.rare.deeds) || {};
    for (const [id, row] of Object.entries(S.RARE[h.cls] || {})){ const d = (row[7] || {}).deed; if (row[1] !== 'L' || !d || d.startsWith('relic:') || d === 'bestiary') continue; const k = d === 'named' ? (D.named || D.champion) : D[d];
      if (k && !lines.some(l => l.k === 'line' && l.text.includes(n))) err(`${n} did a deed of legend (${d}) and the book does not name them.`); }
    if (h && h.rare && h.rare.rite && !lines.some(l => l.text.includes(n) && /rite/.test(l.text) && l.text.includes(CAL.onDay(h.rare.rite, g)))) err(`${n} took the rite of the Ascended and the book does not say when.`); }
  // no unlearned skill's name, on the lines, the sheet as it renders, or its tips
  const known = new Set(); for (const h of Object.values(g.heroes || {})) if (h) for (const id of Object.keys(S.known(h, g))) known.add(id);
  const GN = await imp('src/sim/guildname.js'), esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const hidden = Object.values(S.RARE).flatMap(c => Object.entries(c)).filter(([id]) => !known.has(id)).flatMap(([id, r]) => [...new Set([r[0], GN.fillGuild(r[0])])].map(nm => [id, new RegExp(`(?<![A-Za-z])${esc(nm)}(?![A-Za-z])`)]));
  const tipText = k => { const t = TP.tipOf(k); return t ? [t.title, t.what, t.forWhat, t.how, t.more].filter(Boolean).join(' ') : ''; };
  const tipKeys = [...new Set(lines.map(l => l.tip).concat(rendered ? rendered.tips : []))];
  for (const k of tipKeys) if (/^skill:/.test(k) && !known.has(k.slice(6))) err(`The book offers the tip of a rare skill nobody has learned (${k}).`);
  const where = [['the book\'s lines', all], ...(rendered ? [['the sheet as it renders', rendered.text]] : []), ...tipKeys.filter(k => !/^skill:/.test(k)).map(k => [`the tip ${k}`, tipText(k)])];
  for (const [w, txt] of where) for (const [id, re] of hidden) if (re.test(txt)) err(`${w} names a rare skill nobody in the guild has learned (${id}).`);
  // never a count of what is left
  for (const l of lines) if (LEFT.test(l.text)) err(`The book counts what is left: a ${l.k} line reads like a count.`);
  if (rendered && LEFT.test(rendered.text)) err('The sheet as it renders counts what is left.');
  return out; }

export async function data(){
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const C = await imp('src/sim/collections.js'), S = await imp('src/view/sheets.js'), TP = await imp('src/view/tips.js'), G = await imp('src/sim/guild.js'), TB = await imp('src/sim/tomebook.js'), TK = await imp('src/sim/talkbank.js');
  const book = C.BOOKS.find(q => q[0] === 'tomes'); if (!book) err('COLLECTIONS has no book TOMES AND DEEDS.', 'src/sim/collections.js BOOKS');
  else if (!book[4](G.newGuild())) err('TOMES AND DEEDS is shut on a new guild.', 'src/sim/collections.js BOOKS');
  const row = S.SHEETS.tomes; if (!row || !(row.from || []).includes('collections') || row.tab !== 'guild') err('TOMES AND DEEDS has no row in the table of sheets, opened from COLLECTIONS on the GUILD tab.', 'src/view/sheets.js');
  if (S.SHEETS.collections && !(S.SHEETS.collections.from || []).includes('guild')) err('COLLECTIONS is not opened from the Guild screen: the book is more than two taps away.', 'src/view/sheets.js');
  if (!read('src/view/hud.js').includes("m.k === 'tomes'")) err('The HUD never draws the sheet TOMES AND DEEDS.', 'src/view/hud.js');
  if (!read('sw.js').includes("'src/sim/tomebook.js'")) err('src/sim/tomebook.js is not in the offline shell.', 'sw.js SHELL');
  if (!/pagedBlocks\(g, 'tomes'/.test(read('src/view/collectsheet.js'))) err('TOMES AND DEEDS does not page by the arrows (pagedBlocks).', 'src/view/collectsheet.js');
  for (const k of TIP_KEYS){ const t = TP.tipOf(k); if (!t || !t.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); else if (t.page !== 'rareskills') err(`The tip ${k} does not lead to the handbook's page on rare skills.`, 'src/view/handbook.js'); }
  // no boon of its own
  if (/collBoon|BOON_KINDS|gold\s*[+-]?=|renown|gainXp/.test(read(AT).replace(/\/\*[\s\S]*?\*\//g, ''))) err('The book reads or gives a boon: it gives none.');
  { const g = G.newGuild(); for (const k of Object.keys(C.BOON_KINDS)){ const s = C.shares(g, k, null); if (s.some(q => q.book === 'tomes')) err(`TOMES AND DEEDS gives a share of ${k}: it gives no boon.`, 'src/sim/collections.js'); } }
  // the talk for it
  { const T = TK.TOPICS.find(z => z.id === 'tome_deed'); if (!T || !((TK.FEATURES['iq-m5-312'] || {}).topics || []).includes('tome_deed')) err('The talk bank answers no situation for tomes and deeds (tome_deed under iq-m5-312).', 'src/sim/talkbank.js');
    else if (!TK.SAMPLES.tome_deed) err('The situation tome_deed has no samples for the policing.', 'src/sim/talkbank.js SAMPLES');
    else for (const v of TK.SAMPLES.tome_deed) if (!TK.linesOf(T, 'say', v).length) err(`The situation tome_deed has nothing to say for ${JSON.stringify(v)}.`, 'src/sim/talkbank.js'); }
  // a new guild's book
  { const g = G.newGuild(), L = TB.bookLines(g); for (const f of await judge(g, L, await renderBook(g))) out.push(f); }
  if (!out.length) out.push(F('info', AREA, 'TOMES AND DEEDS under COLLECTIONS, its row, its tips and its talk; no boon; a new guild\'s book names nothing unlearned and counts nothing left', AT));
  return out; }

/* the scenario: a guild whose heroes come by tomes and deeds through the game's own code */
export async function scenario(seed){
  const G = await imp('src/sim/guild.js'), S = await imp('src/sim/skills.js'), RE = await imp('src/sim/realm.js'), RL = await imp('src/sim/relics.js'), MO = await imp('src/sim/monsters.js');
  const g = G.newGuild(); g.realm.seed = seed; g.clock = RE.DAY*40;
  const N = Object.keys(g.heroes), by = c => N.find(n => g.heroes[n].cls === c);
  const mage = by('mage'), pal = by('paladin'), rng = by('ranger'), ber = by('berserker'); if (!mage || !pal || !rng || !ber) return {fail: 'the founders are not a mage, a paladin, a ranger and a berserker'};
  g.heroes[mage].lv = 72; g.heroes[pal].lv = 55; g.heroes[rng].lv = 45; g.heroes[ber].lv = 30;
  const g7 = RE.SITES.find(s => s.grade === 7); if (!g7) return {fail: 'no Grade VII site'};
  // a tome found by the game's roll (the first seed that gives one)
  let found = null; for (let s = 1; s < 4000 && !found; s++){ const c = JSON.parse(JSON.stringify(g)), run = {result: {won: true, monsters: {champion: {slain: true}}}, site: g7.id, seed: 'tomes312:' + seed + ':' + s};
    S.rollTome(c, run, run.seed); if ((c.tomes || []).length || (c.tomeLog || []).length) found = run; }
  if (!found) return {fail: 'the tome roll gave no tome in 4000 contracts'};
  S.rollTome(g, found, found.seed);
  const M = (cls, lv) => Object.entries(S.RARE[cls]).find(([, r]) => r[1] === 'M' && r[2] === lv)[0];
  g.clock += RE.DAY*3; const d0 = RE.dayNo(g);
  g.tomes.push({id: M('mage', 60), day: d0, from: 'the Crypt of Ash'}, {id: M('mage', 80), day: d0, from: 'the Crypt of Ash'}, {id: M('knight', 60), day: d0, from: 'the Highmoor auction'});
  g.clock += RE.DAY*2; S.rollTome(g, {result: {won: false}, site: g7.id, seed: 'x'}, 'x');      // the shelf handed out after a contract
  // deeds by the game's own code
  g.clock += RE.DAY; S.rareDeed(g, [pal, rng], ['named']); g.clock += RE.DAY*2; S.rareDeed(g, [ber], ['deathmark']);
  RL.fixRelics(g); g.relics.owned.push({id: 'crown', day: RE.dayNo(g), from: 'tomes312'}); if (!g.relics.shown.includes('crown')) g.relics.shown.push('crown');
  MO.fixMonsters(g); const fam = Object.keys(MO.FAMILIES)[0]; g.bestiary.done[fam] = true; (g.bestiary.doneOn = g.bestiary.doneOn || {})[fam] = RE.dayNo(g);
  g.clock += RE.DAY; g.heroes[mage].rare = g.heroes[mage].rare || {}; g.heroes[mage].rare.rite = RE.dayNo(g);
  return {g, names: {mage, pal, rng, ber}}; }

export async function sim(){
  const out = [], err = t => out.push(F('error', AREA, t, AT)), TB = await imp('src/sim/tomebook.js'), S = await imp('src/sim/skills.js');
  const A = await scenario(3120); if (A.fail) return [setupFail(AREA, 'The scenario could not be set up: ' + A.fail + '.', 'tools/police/tomes312.mjs')];
  const g = A.g, before = JSON.stringify(g), L = TB.bookLines(g), R = await renderBook(g);
  if (JSON.stringify(g) !== before) err('Reading the book wrote to the guild.');
  if (JSON.stringify(TB.bookLines(g)) !== JSON.stringify(L)) err('The book reads differently twice.');
  for (const f of await judge(g, L, R)) out.push(f);
  // what the scenario must show
  const T = TB.tomesOf(g); if (!T.some(t => t.where === 'read' && t.who === A.names.mage && t.name)) err('The mage\'s tome read is not named once learned.');
  if (!T.some(t => t.where === 'shelf' && t.waits && t.waits.who === A.names.mage && !t.name)) err('The mage\'s tome waiting for level 80 is not on the shelf with who it waits for.');
  if (!T.some(t => t.where === 'shelf' && !t.waits && t.cls === 'knight')) err('The knight\'s tome with no knight to read it is not on the shelf.');
  const rngDeed = TB.deedsOf(g, 'ranger').find(e => e.deed === 'named'); if (!rngDeed || rngDeed.name || !rngDeed.done.length) err('The ranger\'s deed done below level 50 is not shown done and unnamed.');
  const palDeed = TB.deedsOf(g, 'paladin').find(e => e.deed === 'named'); if (!palDeed || !palDeed.name) err('The paladin\'s deed done at level 55 is not named.');
  if (!TB.deedsOf(g, 'paladin').find(e => e.deed === 'relic:crown' && e.isDone && e.day)) err('The relic on its podium is not a deed done with its day.');
  if (!TB.deedsOf(g, 'mage').find(e => e.deed === 'bestiary' && e.isDone && e.day)) err('The Bestiary chapter made whole is not a deed done with its day.');
  // an old save: no tome log, no chapter days
  { const o = JSON.parse(before); delete o.tomeLog; if (o.bestiary) delete o.bestiary.doneOn; const was = JSON.stringify(o), L1 = TB.bookLines(o);
    if (JSON.stringify(o) !== was) err('Reading an old save\'s book wrote to it.'); if (JSON.stringify(TB.bookLines(o)) !== JSON.stringify(L1)) err('An old save\'s book reads differently twice.');
    if (!L1.some(l => /before the book kept its days/.test(l.text))) err('An old save\'s tomes are not read back from its heroes.');
    for (const f of await judge(o, L1, await renderBook(o))) out.push(Object.assign(f, {text: 'An old save: ' + f.text})); }
  // the saves in the corpus
  let n = 0; try { const SV = await imp('src/sim/save.js'), dir = path.join(ROOT, 'tools/savecorpus');
    for (const b of fs.readdirSync(dir)) for (const f of fs.readdirSync(path.join(dir, b))){ if (!/(day120|veteran)\.json\.br$/.test(f)) continue;
      const o = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, b, f))).toString()), Lg = SV.loadGuild(o.keys['ironquill.guild']), q = Lg.g || Lg.guild || Lg; if (!q || !q.heroes) continue; n++;
      const was = JSON.stringify(q), L2 = TB.bookLines(q); if (JSON.stringify(q) !== was) err(`${b}/${f}: reading the book wrote to the save.`);
      if (JSON.stringify(TB.bookLines(q)) !== JSON.stringify(L2)) err(`${b}/${f}: the book reads differently twice.`);
      for (const x of await judge(q, L2)) out.push(Object.assign(x, {text: `${b}/${f}: ${x.text}`})); } } catch (e) { err('Reading the corpus failed: ' + e.message); }
  if (!n) out.push(setupFail(AREA, 'No old saves in the corpus to read the book from.', 'tools/savecorpus'));
  if (!out.some(f => f.sev === 'error')) out.push(F('info', AREA, `${T.length} tomes (${T.filter(t => t.where === 'shelf').length} on the shelf) and ${['mage', 'paladin', 'ranger', 'berserker'].reduce((s, c) => s + TB.deedsOf(g, c).filter(e => e.isDone).length, 0)} deeds done, each with its hero and day; nothing unlearned named on the sheet or in its tips; nothing left counted; nothing written; an old save and ${n} saves of the corpus read back the same`, AT));
  return out; }

/* the canary: the clean book passes, and each bad one is caught */
export async function canary(){ const TB = await imp('src/sim/tomebook.js'), S = await imp('src/sim/skills.js'), CAL = await imp('src/sim/calendar.js');
  const A = await scenario(3120); if (A.fail) return false; const g = A.g, L = TB.bookLines(g), errs = async (lines, r) => (await judge(g, lines, r)).filter(f => f.sev === 'error').length;
  if (await errs(L, await renderBook(g))) return false;
  const known = new Set(); for (const h of Object.values(g.heroes)) for (const id of Object.keys(S.known(h, g))) known.add(id);
  const hid = Object.values(S.RARE).flatMap(c => Object.entries(c)).find(([id, r]) => !known.has(id) && !/«/.test(r[0]));
  const copy = () => L.map(l => Object.assign({}, l)), hint = L.findIndex(l => l.k === 'hint'), deed = L.findIndex(l => l.k === 'line' && l.text.includes(A.names.pal) && /named monster/.test(l.text)), tome = L.findIndex(l => l.k === 'line' && /archive shelf/.test(l.text));
  if (hint < 0 || deed < 0 || tome < 0 || !hid) return false;
  const named = copy(); named[hint].text = named[hint].text.replace(/a rare skill of the \w+/i, hid[1][0]);
  const count = copy(); count[hint].text += ' Three deeds left for this calling, 2 of 5.';
  const noDay = copy(); noDay[deed].text = noDay[deed].text.replace(/ on [^:;.]*?(?=[.;])/, '');
  const noTome = copy(); noTome.splice(tome, 1);
  const tipped = copy(); tipped[hint].tip = 'skill:' + hid[0];
  for (const bad of [named, count, noDay, noTome, tipped]) if (!(await errs(bad))) return false;
  return true; }

if (import.meta.url === `file://${process.argv[1]}`){ for (const fn of [data, sim]) for (const f of await fn()) console.log(f.sev, f.text); console.log('canary', await canary() ? 'alive' : 'BLIND'); }
