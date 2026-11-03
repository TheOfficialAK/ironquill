// The language engine's pass (iq-m5-099; the user, 3 Nov: "the language engine isnt doing its job, every task needs to go
// through all the engines for a pass first"). On 1 Nov the user said the guild is just Godhand, yet the start page said
// THE GODHAND and lines said "the Godhand" mid-sentence: the rule lived only as prose. Every word rule the user has set
// is written once here (WORD_RULES) and read against every string the player can see, wherever it comes from:
//   static     every literal in src/ that reads as prose, with the guild's mark filled (only the rules the older
//              static checks do not hold: they keep theirs, see tools/police/rules.mjs)
//   tables     every exported table of every module in src/ (dialogue, conversations, barks, scenes, events, arcs,
//              the wall's parts, tips with their HOW, the handbook, skills, items, places), generated tips for every key,
//              a sample of hero chit-chat in every place, the calendar's words; the typesetter's line breaks (BINDS
//              holds every word the rule names, and wrap never ends a line on one) over all of it
//   sim        a guild played for days as time away plays it: every string in the save (the feed, the wall, the journal,
//              deeds, rivals' memories, items, results) read as the player reads it
//   rendered   tools/uiaudit.cjs runs every line it captures on screen through wordFaults ("words:" in its report)
//   since      tools/enginepass.mjs --since <ref>: the literals a branch adds, read the same way
// A rule here names the user's words and date. Add a rule whenever the user sets a new one about words.
import path from 'path';
import fs from 'fs';
import { ROOT, F, srcFiles, read, literals, prose } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
/* a finding tagged with the word rule it breaks (the rules ledger's entries own word rules by id: `words`) */
const FR = (rule, ...a) => Object.assign(F(...a), {rule});

/* every word rule, once: {id, re, says, sev, src}. `fill` false: the rule is about the mark itself, read before filling */
export const WORD_RULES = [
  {id: 'guild-article', re: /\bthe godhand\b/i, says: 'puts "the" before the guild\'s name', sev: 'error', src: 'the user, 1 and 3 Nov: "the guild is just Godhand"'},
  {id: 'football', re: /\b(football|soccer|offside|striker|goalkeeper|penalty kick|premier league)\b/i, says: 'is football content', sev: 'error', src: 'standing rule: no football content'},
  {id: 'dice', re: /\bnatural (20|1)\b|\bDC ?\d|\bd20\b|saving throw|perception check|\bspell slot/i, says: 'uses dice jargon (DC, natural 20, saving throw)', sev: 'error', src: 'dice in plain English (28 Oct)'},
  {id: 'day-n', re: /\b(Day|DAY) \d+\b|\bon day \d+\b/, says: 'shows a day number ("Day N") instead of the calendar\'s date', sev: 'error', src: 'the calendar (31 Oct, point 10)'},
  {id: 'year-one', re: /\bYear [01]\b/, says: 'says "Year 1" (the realm\'s years start at 1137)', sev: 'error', src: 'round 7 (30 Oct)'},
  {id: 'rooms', re: /\b\d+\s*(of|\/)\s*\d+\s*rooms\b|\brooms (seen|left|to go|remain)\b|\b\d+ (more )?rooms? (left|to go)\b/i, says: 'counts a dungeon\'s rooms', sev: 'error', src: 'dungeons keep their mystery (29 Oct)'},
  {id: 'floors', re: /\bfloor \d+ of \d+\b|\bF\d+\/\d+\b|\b\d+ (more )?floors? (left|to go|remain)\b|\b\d+\s*(of|\/)\s*\d+\s*floors\b/i, says: 'counts the floors (how deep a dungeon goes stays unknown)', sev: 'error', src: 'dungeons keep their mystery (29 Oct); the user, 3 Nov: hide the total floors'},
  {id: 'steps', re: /\bstep \d+ of \d+\b|\b\d+\s*(of|\/)\s*\d+\s*(steps?|acts?)\b|\b\d+ (more )?(steps?|quests?) (left|to go|remain)\b/i, says: 'counts quests or quest steps', sev: 'error', src: 'journal and map (28 Oct)'},
  {id: 'tap-building', re: /\btap a building\b/i, says: 'says "Tap a building"', sev: 'error', src: 'buildings and town services, 6 (29 Oct)'},
  {id: 'the-the', re: /\b(the|The|THE) (The|THE) [A-Z]/, says: 'doubles the article ("the The")', sev: 'error', src: 'sim/words.js the()/The()'},
  {id: 'sefa', re: /\bSefa\b/, says: 'still names Sefa (renamed Brynja)', sev: 'error', src: 'round 12 (1 Nov)'},
  {id: 'delve', re: /\bdelv(e|es|ed|ing)\b/i, says: 'uses "delve" (renamed to a plain game word: ADVENTURE, a contract, a dungeon)', sev: 'error', src: 'round 6 (31 Oct)'},
  {id: 'rank-more', re: /\btap the rank for more\b/i, says: 'says "Tap the rank for more" (reworded)', sev: 'error', src: 'round 6 (31 Oct)'},
  {id: 'mark-left', re: /«[^»]*»/, says: 'leaves a mark unfilled', sev: 'error', src: 'the guild\'s name (1 Nov)'},
  {id: 'american', re: /\b(armor|honor|colors?|favor|gray|neighbor|theater|defense|traveler|marveled|center)\b/, says: 'uses American spelling', sev: 'warn', src: 'English (British) only'},
];
/* the words the typesetter's rule names (31 Oct): none of them may end a line */
export const BIND_WORDS = ['a', 'an', 'the', 'of', 'to', 'in', 'on', 'at', 'by', 'for', 'and', 'or'];

let GN = null;
async function gn(){ return GN || (GN = await imp('src/sim/guildname.js')); }
/* a line as the player reads it: the guild's mark filled with the default name, the founder's family with the realm's */
export async function asRead(s){ const G = await gn(); return G.fillGuild(String(s), G.DEFAULT_NAME); }
/* what is wrong with a line the player reads: [{id, says, sev}] (only: a set of rule ids to apply) */
export function wordFaults(text, only){
  const t = String(text), out = [];
  for (const R of WORD_RULES){ if (only && !only.has(R.id)) continue; if (R.re.test(t)) out.push(R); }
  return out; }

/* the rules the older static checks (static.mjs textRules, handbook.mjs, guildname.mjs) do not already hold for
   literals in src/ */
const STATIC_NEW = new Set(['guild-article', 'year-one', 'floors', 'steps', 'sefa', 'delve', 'rank-more']);
/* files whose words are about the words (the rules' own lists, the mark's machinery) */
const STATIC_SKIP = new Set(['src/sim/guildname.js']);
/* text that is not prose but still read: the start page's name in capitals, a header's place */
const markLit = s => /«[Gg]/.test(s);
export async function stat(){
  const out = [], seen = new Set();
  for (const f of srcFiles()){ if (STATIC_SKIP.has(f)) continue;
    for (const {s, line} of literals(read(f))){ if (!prose(s) && !markLit(s)) continue;
      const t = await asRead(s);
      for (const R of wordFaults(t, STATIC_NEW)){ if (R.id === 'delve' && !/[a-z]{2,} [a-z]{2,}/i.test(s)) continue; const k = R.id + t; if (seen.has(k)) continue; seen.add(k);
        out.push(FR(R.id, R.sev, 'language', `A line ${R.says}: "${t.slice(0, 100)}"`, `${f}:${line}`, `The rule: ${R.src}.`)); } } }
  // text cut short in code: a slice of a line with "..." put after it (27 Oct: every text in full)
  for (const f of srcFiles()){ const src = read(f), lines = src.split('\n');
    lines.forEach((l, i) => { if (/\.slice\([^)]*\)\s*\+\s*(['"`])(\.\.\.|…)\1/.test(l) || /\.substring?\([^)]*\)\s*\+\s*(['"`])(\.\.\.|…)\1/.test(l)) out.push(FR('cut', 'error', 'language', 'A line is cut short with "..." in the code: every text is shown in full (wrap it, or page it).', `${f}:${i + 1}`, 'The rule: Text (27 Oct).')); }); }
  return out; }

/* every string reachable from a value (depth-limited), with where it came from */
function walk(where, v, put, d = 0, seen = new Set()){
  if (d > 9 || v == null) return; if (typeof v === 'string') return put(where, v); if (typeof v === 'function') return;
  if (typeof v !== 'object' || seen.has(v)) return; seen.add(v);
  if (ArrayBuffer.isView(v) || v instanceof Map || v instanceof Set) return;
  if (Array.isArray(v)){ for (const x of v) walk(where, x, put, d + 1, seen); return; }
  for (const [k, x] of Object.entries(v)){ if (k === 're' || k === 'id' || k === 'key' || k === 'k') continue; walk(where, x, put, d + 1, seen); } }

/* modules whose exports are not player text (the art's masks, the atlas, the rules' own lists) */
const TABLE_SKIP = /^src\/(main|boot|gfx\/atlas-meta|gfx\/font|net\/|world\/towns|sim\/guildname)|rigdata|propart|buildart/;
export async function tables(){
  const out = [], hits = new Map(), G = await gn(); let n = 0, mods = 0;
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};      // (the view's art makes images when loaded; a module that fails to load stays failed for every later check)
  const put = (where, s) => { if (!prose(s) && !markLit(s)) return; n++; const t = G.fillGuild(s, G.DEFAULT_NAME);
    for (const R of wordFaults(t)){ if (R.id === 'american' && /^[a-z_]+$/.test(s)) continue; const k = R.id + '|' + t; if (!hits.has(k)) hits.set(k, {R, t, where}); } };
  for (const f of srcFiles()){ if (TABLE_SKIP.test(f)) continue; let M; try { M = await imp(f); } catch (e){ continue; } mods++;
    for (const [k, v] of Object.entries(M)) walk(`${f} ${k}`, v, put); }
  // tips as the card shows them (generated ones too) and their HOW; the handbook's pages
  { const T = await imp('src/view/tips.js'); for (const k of T.tipKeys()){ const t = T.tipOf(k); if (t) walk(`tip ${k}`, t, put); } }
  // hero chit-chat in every place, as the town, hall and camp ask for it
  { const CC = await imp('src/sim/chitchat.js'), GU = await imp('src/sim/guild.js'), RNG = await imp('src/sim/rng.js'), g = GU.newGuild(), r = RNG.rng(99);
    for (const name of Object.keys(g.heroes)) for (const where of ['town', 'hall', 'camp']) for (let i = 0; i < 25; i++){ let s = null; try { s = CC.heroChat(g, name, where, {place: 'town', mates: Object.keys(g.heroes), night: i % 3 === 0, wet: i % 4 === 0}, r); } catch (e){ s = null; } if (s) put(`chit-chat ${where}`, String(s)); } }
  // the calendar's words: the first day and a year on
  { const C = await imp('src/sim/calendar.js'); for (const d of [1, 2, 336, 337, 400]) put('calendar dateWord', `On ${C.dateWord(d)} the guild set out.`); }
  const L = [...hits.values()];
  for (const {R, t, where} of L.filter(h => h.R.sev === 'error').slice(0, 40)) out.push(FR(R.id, R.sev, 'language', `A line ${R.says}: "${t.slice(0, 100)}"`, where, `The rule: ${R.src}.`));
  for (const {R, t, where} of L.filter(h => h.R.sev !== 'error').slice(0, 12)) out.push(FR(R.id, R.sev, 'language', `A line ${R.says}: "${t.slice(0, 100)}"`, where, `The rule: ${R.src}.`));
  // the typesetter's line breaks (31 Oct): BINDS holds every word the rule names; wrap never ends a line on one
  { const FT = await imp('src/gfx/font.js'), at = 'src/gfx/font.js';
    for (const w of BIND_WORDS) if (!FT.BINDS.test(w)) out.push(FR('binds', 'error', 'language', `The typesetter's rule names "${w}", which BINDS lets end a line.`, at + ' BINDS'));
    const corpus = [], H = await imp('src/view/handbook.js'), T = await imp('src/view/tips.js');
    for (const p of H.HANDBOOK) for (const k of ['what', 'you', 'guild', 'finish', 'where']) if (p[k]) corpus.push(String(p[k]));
    for (const k of T.tipKeys().slice(0, 400)){ const t = T.tipOf(k); if (t) for (const x of [t.what, t.forWhat, t.how]) if (x) corpus.push(String(x)); }
    let bad = 0, ex = ''; for (const s of corpus) for (const w of [120, 160, 200, 236]){ const Ls = FT.wrap(s, w); for (let i = 0; i < Ls.length - 1; i++){ const last = Ls[i].trim().split(' ').pop(); if (BIND_WORDS.includes(last.toLowerCase()) && Ls[i].trim().includes(' ')){ bad++; if (!ex) ex = `"${Ls[i]}" / "${Ls[i + 1]}"`; } } }
    if (bad) out.push(FR('binds', 'error', 'language', `wrap ends ${bad} lines on a word that leans on the next, e.g. ${ex}.`, at + ' wrap', 'The rule: line breaks (31 Oct).'));
    out.push(F('info', 'language', `Line breaks: ${corpus.length} handbook and tip texts wrapped at four widths; ${bad} bad breaks.`, at)); }
  out.push(F('info', 'language', `The language engine read ${n} lines from ${mods} modules, every tip, chit-chat in three places and the calendar: ${L.length} faults.`, 'src'));
  return out; }

/* every string in a save */
const strings = (v, out = [], d = 0) => { if (d > 14 || v == null) return out; if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach(x => strings(x, out, d + 1)); else if (typeof v === 'object') for (const x of Object.values(v)) strings(x, out, d + 1); return out; };
export async function sim(o = {}){
  const out = [], { player } = await imp('tools/police/sim.mjs'), { HOUR } = await imp('src/sim/realm.js'), G = await gn(), seen = new Set();
  for (const seed of o.seeds || [5150]){
    const P = await player(seed); for (let h = 0; h < (o.days || 12)*24; h++) P.advance(HOUR);
    let n = 0; for (const s of new Set(strings(P.g))){ if (!prose(s) && !markLit(s)) continue; n++; const t = G.fillGuild(s, P.g.name || G.DEFAULT_NAME);
      for (const R of wordFaults(t)){ const k = R.id + t; if (seen.has(k)) continue; seen.add(k); if (seen.size > 40) break; out.push(FR(R.id, R.sev, 'language', `A line in the save ${R.says}: "${t.slice(0, 100)}"`, `seed ${seed}, ${o.days || 12} days`, `The rule: ${R.src}.`)); } }
    out.push(F('info', 'language', `A guild played ${o.days || 12} days (seed ${seed}): ${n} lines in its save read as the player reads them.`, 'tools/police/sim.mjs player')); }
  return out; }

/* the literals a branch adds since a git ref, read by every word rule (tools/enginepass.mjs --since) */
export async function since(ref){
  const { execFileSync } = await import('child_process'), out = [];
  // (from where the branch left ref to the working tree: what is committed and what is not yet)
  let diff = ''; try { const base = execFileSync('git', ['merge-base', ref, 'HEAD'], {cwd: ROOT, encoding: 'utf8'}).trim(); diff = execFileSync('git', ['diff', '-U0', base, '--', 'src'], {cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28}); } catch (e){ return [F('warn', 'language', `git diff against ${ref} failed: ${String(e.message).split('\n')[0]}`, '')]; }
  let file = null, ln = 0, n = 0;
  for (const l of diff.split('\n')){
    if (l.startsWith('+++ ')){ file = l.slice(6); continue; } const m = l.match(/^@@ -\d+(?:,\d+)? \+(\d+)/); if (m){ ln = +m[1]; continue; }
    if (!file || !l.startsWith('+') || l.startsWith('+++')) continue;
    for (const {s} of literals(l.slice(1))){ if (!prose(s) && !markLit(s)) continue; n++; const t = await asRead(s);
      for (const R of wordFaults(t)) out.push(FR(R.id, R.sev, 'language', `An added line ${R.says}: "${t.slice(0, 100)}"`, `${file}:${ln}`, `The rule: ${R.src}.`)); }
    ln++; }
  out.push(F('info', 'language', `${n} lines added since ${ref} read by every word rule.`, 'git diff'));
  return out; }

/* for tools/uiaudit.cjs: the lines drawn on a screen, as {str} records; returns ["rule: line"] */
export async function rendered(lines){
  const out = [];
  for (const s of new Set(lines.map(l => String(l.str || l).trim()).filter(Boolean))) for (const R of wordFaults(s)) if (R.sev === 'error') out.push(`${R.says}: ${s}`);
  return out; }
