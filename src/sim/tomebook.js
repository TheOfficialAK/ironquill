/* TOMES AND DEEDS, a book under COLLECTIONS (iq-m5-312; the user, 17 Nov, "all as recommended"): the rare skills as the
   guild has come by them, read only from the save.
     the tomes   every mastery tome the guild has found: those on the archive shelf (g.tomes) with who each waits for and at
                 what level, and those read (g.tomeLog, sim/skills.js noteTome; an older save's read back from the heroes'
                 h.rare.tomes), with who read it, the day and the rank;
     the deeds   each calling's deeds of legend (the legendary skills' deeds, the mythic ones of CG2 among them): a deed done
                 named with the hero and the day it was done, a deed not yet done a hint, never a count of what is left;
     the rite    the heroes who took the rite of the Ascended at the Ashgate, and the day.
   A rare skill is named only once a hero of the guild has learned it; until then it is "a rare skill of the <calling>"
   (the user, 30 Oct: rare skills stay hidden until learned). The book gives no boon. Pure reading: nothing here writes to
   the guild (tools/police/tomes312.mjs). */
import { RARE, skillOf, known, MAX_RANK } from './skills.js';
import { CALLINGS, className } from './classes.js';
import { onDay } from './calendar.js';
import { RELICS } from './relics.js';
import { FAMILIES } from './monsters.js';

const cw = cls => className(cls).toLowerCase();
const a = cls => /^[aeiou]/i.test(cw(cls)) ? 'an' : 'a';
const listOf = L => L.length < 2 ? (L[0] || '') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
const mid = s => String(s || '').replace(/^The /, 'the ');      // a place's name mid-sentence
/* who knows a rare skill now: the heroes of the guild who have learned it, strongest first */
let KNOW = null;      // (while the book is read: every hero's rare skills, worked out once)
function knowMap(g){ if (KNOW && KNOW.g === g) return KNOW.m; const m = {}, H = Object.entries(g.heroes || {}).filter(([, h]) => h).sort((x, y) => ((y[1].lv || 1) - (x[1].lv || 1)) || (x[0] < y[0] ? -1 : 1));
  for (const [n, h] of H) for (const [id, r] of Object.entries(known(h, g))) if (r > 0 && RARE[h.cls] && RARE[h.cls][id]) (m[id] || (m[id] = [])).push(n);
  return m; }
function reading(g, fn){ const was = KNOW; KNOW = {g, m: knowMap(g)}; try { return fn(); } finally { KNOW = was; } }
export function knowers(g, id){ return (knowMap(g)[id] || []).slice(); }
/* a skill as the book may say it: its name once learned, else what it is */
export function skillWord(g, id, kind){ const S = skillOf(id); if (!S) return 'a rare skill';
  return knowers(g, id).length ? S.name : `${kind === 'M' ? 'a mastery skill' : 'a rare skill'} of the ${cw(S.cls)}`; }
const cap = s => s.replace(/^./, c => c.toUpperCase());

/* what each deed of legend is, said when it is done, and its hint while it is not (a hint: never the skill, never a count) */
export const DEED_DONE = {named: 'a named monster slain with the Company', champion: 'crowned Champion of the King\'s Lists', deathmark: 'a Deathmark battle won',
  bestiary: 'a chapter of the Bestiary made whole', mythic: 'a mythic master slain with the Company', elder: 'an elder beast brought down in the hunt',
  rifthard: 'the hardest kind of Hollow Rift closed'};
export const DEED_HINT = {named: 'a foe that once downed one of ours and lived to take a name', deathmark: 'a Deathmark fight won',
  bestiary: 'a chapter of the Bestiary made whole', relic: 'a certain relic standing on a podium in the hall',
  mythic: 'something past the deepest grade, slain with the Company', elder: 'one of the elder beasts, brought down with the Company',
  rifthard: 'the worst kind of Rift, closed with the Company'};
const hintKey = d => String(d || '').startsWith('relic:') ? 'relic' : d;

/* the tomes: [{id, cls, lv, where: 'shelf'|'read', name (null until learned), day, from, who, read, rank, waits, old}] */
export function tomesOf(g){ return reading(g, () => tomesOf0(g)); }
function tomesOf0(g){ const out = [], log = Array.isArray(g.tomeLog) ? g.tomeLog : [];
  for (const t of (Array.isArray(g.tomes) ? g.tomes : [])){ const S = skillOf(t.id); if (!S) continue; const lv = S.lv;
    const mine = Object.entries(g.heroes || {}).filter(([, h]) => h && h.cls === S.cls && (((h.rare || {}).tomes || {})[t.id] || 0) < MAX_RANK);
    const ready = mine.filter(([, h]) => (h.lv || 1) >= lv).sort((x, y) => (y[1].lv || 1) - (x[1].lv || 1))[0];
    const near = mine.sort((x, y) => (y[1].lv || 1) - (x[1].lv || 1))[0];
    out.push({id: t.id, cls: S.cls, lv, where: 'shelf', name: knowers(g, t.id).length ? S.name : null, day: t.day || null, from: t.from || null,
      waits: ready ? {who: ready[0], ready: true} : near ? {who: near[0], lv: near[1].lv || 1} : null}); }
  const seen = {};
  for (let i = log.length - 1; i >= 0; i--){ const e = log[i], S = e && skillOf(e.id); if (!S) continue; const k = e.who + '|' + e.id; seen[k] = (seen[k] || 0) + 1;
    out.push({id: e.id, cls: S.cls, lv: S.lv, where: 'read', name: knowers(g, e.id).length ? S.name : null, day: e.day || null, from: e.from || null, who: e.who, read: e.read || null, rank: e.rank || null}); }
  // an older save (or the oldest tomes past the log): the ranks the heroes hold that the log does not account for
  for (const [n, h] of Object.entries(g.heroes || {})){ const T = (h && h.rare && h.rare.tomes) || {};
    for (const [id, r] of Object.entries(T)){ const S = skillOf(id), more = (r || 0) - (seen[n + '|' + id] || 0); if (!S || more <= 0) continue;
      out.push({id, cls: S.cls, lv: S.lv, where: 'read', name: knowers(g, id).length ? S.name : null, who: n, rank: r, n: more, old: true}); } }
  return out; }

/* a calling's deeds of legend: [{id, deed, key, name (null until learned), done: [{who, day}], day, learned: [names], hint}] */
export function deedsOf(g, cls){ return reading(g, () => deedsOf0(g, cls)); }
function deedsOf0(g, cls){ const out = [], mine = Object.entries(g.heroes || {}).filter(([, h]) => h && h.cls === cls), X = g.relics || {}, BZ = g.bestiary || {};
  for (const [id, row] of Object.entries(RARE[cls] || {})){ if (row[1] !== 'L') continue; const d = (row[7] || {}).deed || '', learned = knowers(g, id), e = {id, deed: d, key: hintKey(d), name: learned.length ? row[0] : null, learned, done: [], day: null};
    if (d.startsWith('relic:')){ const r = d.slice(6); if ((X.shown || []).includes(r)){ const o = (X.owned || []).find(q => q && q.id === r); e.day = (o && o.day) || null; e.relic = (RELICS[r] || [r])[0]; } }
    else {
      for (const [n, h] of mine){ const D = (h.rare && h.rare.deeds) || {}, ks = d === 'named' ? ['named', 'champion'] : [d];
        for (const k of ks) if (D[k]){ e.done.push({who: n, day: D[k], k}); break; } }
      if (d === 'bestiary'){ const fams = Object.keys(BZ.done || {}).filter(f => FAMILIES[f]); if (fams.length){ const on = BZ.doneOn || {}, f = fams.slice().sort((x, y) => (on[x] || 1e9) - (on[y] || 1e9))[0];
        e.chapter = FAMILIES[f].plural; e.day = on[f] || null; } } }
    e.done.sort((x, y) => (x.day || 0) - (y.day || 0) || (x.who < y.who ? -1 : 1));
    e.isDone = !!(e.done.length || e.relic || e.chapter);
    e.hint = DEED_HINT[e.key] || 'a deed of legend';
    out.push(e); }
  return out; }

/* the rite of the Ascended: [{who, day, skills: [names learned]}] */
export function riteOf(g){ const out = [];
  for (const [n, h] of Object.entries(g.heroes || {})){ const r = h && h.rare && h.rare.rite; if (!r) continue;
    const K = known(h, g), A = Object.entries(RARE[h.cls] || {}).filter(([id, row]) => row[1] === 'A' && K[id]).map(([, row]) => row[0]);
    out.push({who: n, day: r, cls: h.cls, lv: h.lv || 1, skills: A}); }
  return out.sort((x, y) => (x.day - y.day) || (x.who < y.who ? -1 : 1)); }

/* the book's lines, as the sheet draws them: [{k: 'note'|'head'|'sub'|'line'|'hint', text, tip, good}] (tools/police/tomes312.mjs
   reads them for names that should not be there and for counts) */
export function bookLines(g){ return reading(g, () => bookLines0(g)); }
function bookLines0(g){ const B = [], put = (k, text, tip, o) => B.push(Object.assign({k, text, tip}, o || {}));
  put('note', 'The mastery tomes the guild has found, and each calling\'s deeds of legend. A rare skill is named here once a hero of the guild has learned it.', 'tomeBook');
  // the tomes
  put('head', 'MASTERY TOMES', 'tomeShelf'); const T = tomesOf(g);
  if (!T.length) put('hint', 'No mastery tome found yet. They come out of the deepest dungeons, now and then.', 'tomeShelf');
  for (const t of T.filter(q => q.where === 'shelf')){ const what = t.name ? `${t.name}, a mastery tome for ${a(t.cls)} ${cw(t.cls)}` : `A mastery tome for ${a(t.cls)} ${cw(t.cls)}`;
    const since = t.day ? ` on the archive shelf since ${onDay(t.day, g)}${t.from ? `, from ${mid(t.from)}` : ''}` : ' on the archive shelf';
    const W = t.waits, wait = !W ? ` The guild has no ${cw(t.cls)} to read it yet; it waits for one of level ${t.lv}.` : W.ready ? ` ${W.who} reads it after the Company's next contract.` : ` It waits for ${W.who}, level ${W.lv}, to reach level ${t.lv}.`;
    put('line', `${what} of level ${t.lv} or more,${since}.${wait}`, t.name ? 'skill:' + t.id : 'tomeShelf'); }
  for (const t of T.filter(q => q.where === 'read')){ const what = t.name || cap(`a mastery skill of the ${cw(t.cls)}`);
    if (t.old) put('line', `${what}: read by ${t.who}, now at rank ${t.rank}, before the book kept its days.`, t.name ? 'skill:' + t.id : 'tomeRead', {good: true});
    else put('line', `${what}: read by ${t.who}${t.read ? ` on ${onDay(t.read, g)}` : ''}${t.rank ? `, to rank ${t.rank}` : ''}${t.from ? `; found in ${mid(t.from)}${t.day ? ` on ${onDay(t.day, g)}` : ''}` : ''}.`, t.name ? 'skill:' + t.id : 'tomeRead', {good: true}); }
  // the deeds of legend, calling by calling: those the guild has heroes of first
  put('head', 'DEEDS OF LEGEND', 'rareDeeds');
  const has = c => Object.values(g.heroes || {}).some(h => h && h.cls === c), order = CALLINGS.filter(has).concat(CALLINGS.filter(c => !has(c)));
  for (const c of order){ put('sub', className(c).toUpperCase(), 'class:' + c);
    if (!has(c)) put('hint', `No ${cw(c)} in the guild yet. From level 50 ${a(c)} ${cw(c)} learns rare skills by deeds of legend.`, 'rareDeedHint');
    for (const e of deedsOf(g, c)){ const what = e.name || cap(`a rare skill of the ${cw(c)}`);
      if (!e.isDone){ put('hint', `${what}, for ${e.hint}.`, 'rareDeedHint'); continue; }
      const tip = e.name ? 'skill:' + e.id : 'rareDeedHint';
      const waits = e.name ? '' : has(c) ? ` It waits for ${a(c)} ${cw(c)} of level 50.` : '';
      if (e.relic) put('line', `${what}: ${e.relic} on a podium in the hall${e.day ? ` since ${onDay(e.day, g)}` : ''}${e.learned.length ? `; learned by ${listOf(e.learned)}` : ''}.${waits}`, tip, {good: true});
      else if (e.chapter && !e.done.length) put('line', `${what}: the Bestiary's chapter on ${e.chapter} made whole${e.day ? ` on ${onDay(e.day, g)}` : ', before the book kept its days'}${e.learned.length ? `; learned by ${listOf(e.learned)}` : ''}.${waits}`, tip, {good: true});
      else { const who = e.done.map(q => `${q.who} on ${onDay(q.day, g)}${q.k === 'champion' ? ' (crowned Champion of the King\'s Lists)' : ''}`);
        const notYet = e.done.filter(q => !e.learned.includes(q.who)).map(q => q.who);
        put('line', `${what}, for ${DEED_DONE[e.deed] || 'a deed of legend'}: ${listOf(who)}.${notYet.length ? ` ${listOf(notYet)} learn${notYet.length > 1 ? '' : 's'} it at level 50.` : ''}`, tip, {good: true}); } } }
  // the rite
  put('head', 'THE RITE OF THE ASCENDED', 'rareRite'); const R = riteOf(g);
  if (!R.length) put('hint', 'The rite waits at the Ashgate, at the main story\'s end. A hero of level 100 who has taken it learns the rarest skills of their calling.', 'rareRite');
  for (const r of R) put('line', `${r.who} took the rite on ${onDay(r.day, g)}${r.skills.length ? `; learned ${listOf(r.skills)}` : `; the rarest skills of the ${cw(r.cls)} wait for level 100`}.`, 'rareRite', {good: true});
  return B; }

/* the book's tips (view/tips.js), each with a HOW, leading to the handbook's page on rare skills */
export const TOME_TIPS = {
  tomeBook: {title: 'Tomes and deeds', what: 'The guild\'s book of rare skills: every mastery tome it has found, each calling\'s deeds of legend, and the rite of the Ascended.', forWhat: 'A record only: it gives no boon. A rare skill is named here once a hero has learned it.',
    how: 'Open COLLECTIONS on the Guild screen, then TOMES AND DEEDS. It fills by itself as tomes are found and deeds are done.'},
  tomeShelf: {title: 'Mastery tomes', what: 'Rare books that teach one mastery skill of one calling, read at level 60, 70 or 80.', forWhat: 'A tome on the archive shelf waits for a hero of its calling to reach its level; another tome of a skill already known raises it a rank, to 5.',
    how: 'A tome comes now and then from the Company\'s won contracts in Grade VII and deeper dungeons, or from the Highmoor auction. The Steward gives it to the strongest hero who can read it, the Company first.'},
  tomeRead: {title: 'A tome read', what: 'A mastery tome a hero of the guild has read.', forWhat: 'The hero knows its skill, a rank higher for each tome of it read.',
    how: 'Read by itself after a contract, once a hero of its calling is at its level. Carry the skill from the hero\'s page.'},
  rareDeeds: {title: 'Deeds of legend', what: 'Great deeds that teach each calling its legendary skills, from level 50.', forWhat: 'Each hero who was there keeps the deed; at level 50 they learn its skill, a rank more every 12 levels past it.',
    how: 'Slay a named monster or win a Deathmark battle with the Company, make a Bestiary chapter whole, keep the right relic on a podium, and past Grade VIII slay a mythic master, bring down an elder beast or close the hardest Rift.'},
  rareDeedHint: {title: 'A deed of legend', what: 'A rare skill a hero of this calling could learn by a deed of legend.', forWhat: 'What it is stays unknown until a hero has learned it.',
    how: 'Follow the hint: take a hero of the calling there with the Company. At level 50 or more the skill is theirs.'},
  rareRite: {title: 'The rite of the Ascended', what: 'The old rite at the Ashgate that opens the rarest skills.', forWhat: 'A hero who has taken it learns the Ascended skills of their calling at level 100.',
    how: 'The Company takes it on shutting the Ashgate at the main story\'s end; a hero who later wins a fight with the Company at the Crypt of Ash takes it too.'}};
