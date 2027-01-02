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
  {id: 'floors', re: /\bfloor \d+ of \d+\b|\bF\d+\/\d+\b|\b\d+ (more )?floors? (left|to go|remain)\b|\b\d+\s*(of|\/)\s*\d+\s*floors\b|\b(\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) (more )?(floors?|storeys?) (deep|down|below|underground)\b|\b\d+ (more )?levels? (deep|down|below|underground)\b/i,      /* (iq-m5-126: "N floors deep", "N floors down", "N levels deep": a site's tip said how deep it went) */ says: 'counts the floors (how deep a dungeon goes stays unknown)', sev: 'error', src: 'dungeons keep their mystery (29 Oct); the user, 3 Nov: hide the total floors'},
  {id: 'steps', re: /\bstep \d+ of \d+\b|\b\d+\s*(of|\/)\s*\d+\s*(steps?|acts?)\b|\b\d+ (more )?(steps?|quests?) (left|to go|remain)\b/i, says: 'counts quests or quest steps', sev: 'error', src: 'journal and map (28 Oct)'},
  {id: 'tap-building', re: /\btap a building\b/i, says: 'says "Tap a building"', sev: 'error', src: 'buildings and town services, 6 (29 Oct)'},
  {id: 'the-the', re: /\b(the|The|THE) (The|THE) [A-Z]/, says: 'doubles the article ("the The")', sev: 'error', src: 'sim/words.js the()/The()'},
  {id: 'sefa', re: /\bSefa\b/, says: 'still names Sefa (renamed Brynja)', sev: 'error', src: 'round 12 (1 Nov)'},
  {id: 'delve', re: /\bdelv(e|es|ed|ing)\b/i, says: 'uses "delve" (renamed to a plain game word: ADVENTURE, a contract, a dungeon)', sev: 'error', src: 'round 6 (31 Oct)'},
  {id: 'rank-more', re: /\btap the rank for more\b/i, says: 'says "Tap the rank for more" (reworded)', sev: 'error', src: 'round 6 (31 Oct)'},
  {id: 'mark-left', re: /«[^»]*»/, says: 'leaves a mark unfilled', sev: 'error', src: 'the guild\'s name (1 Nov)'},
  {id: 'cult-tale', re: /\b(its|the Cult's|the cult's|Cult's) last tale\b/i, says: 'calls the Ashen Cult\'s final chapter "its last tale" (say plainly: the hunt for its leader, the Ash Preacher, the last chapter of the Cult\'s story)', sev: 'error', src: 'the user\'s point 17 (7 Nov)'},
  {id: 'old-path', re: /\bGuild Board\b|\bGUILD BOARD\b|\b(CHARTER|HOUSEHOLD|COURIERS|JOURNAL|BESTIARY|HOUSES|WALL|NOTICES|TREASURY|ROOMS) tab\b|\bTHE HALL tab\b|\bJOURNAL\b|\bboard's (HOUSES|WALL|NOTICES|BESTIARY)\b|\bjournal's (LEGENDS|QUESTS)\b|\b[Tt]ap the rank on the Guild screen\b|\bRUNNING THE GUILD\b|\bTHE GUILD'S LOOK\b|\b(?:under|in) (?:THE WORLD|OTHER GUILDS|HELP) (?:on|\(on|\(the) (?:the )?Guild screen\b|\bGUILD, (?:THE WORLD|OTHER GUILDS|HELP)\b/, says: 'names a tab, plate or Guild group that no longer exists (the Guild screen is tiles since iq-m5-176: CHARTER, THE STORY in the quest book, NOTICES, THE WALL, BESTIARY, NOBLE HOUSES, OTHER GUILDS...; its groups since the menu tree pass, 15 Dec: ALLIES, RIVALS AND CALLS, SQUADS, HELPERS AND ORDERS, THE REALM AND THE YEAR, COLLECTIONS, LOOK, SETTINGS AND HELP)', sev: 'error', src: 'finding your way (7 Nov): no line may name a tab or plate that no longer exists'},
  {id: 'abilities', re: /\babilit(y|ies)\b/i, says: 'says "abilities" (the calling\'s own moves are its instincts; the user\'s word, 14 Nov)', sev: 'error', src: 'the user, 14 Nov: the hero page\'s ABILITIES renamed INSTINCTS'},
  {id: 'quests-path', re: /\bTHE STORY on the Guild screen\b|\ba town's QUESTS HERE\b|\bQUESTS HERE in a town\b/, says: 'names the quest book\'s old ways in (the Guild screen\'s tile is QUESTS and a town\'s chip QUESTS since iq-m5-289)', sev: 'error', src: 'the user, 14 Nov: "quests tab should be more easily seen and found"'},
  {id: 'long-decimal', re: /(?<![\w.])[+\-−]?\d+\.\d{3,}(?![\w.])/, says: 'shows a raw number with more than two decimals (whole numbers, or one decimal under 10, as the item card)', sev: 'error', src: 'the user\'s point 14 (11 Nov): "(+0.029947372828 power)"'},
  // raw values on any surface (iq-m5-215, the history audit's recommendation 7, signed off 11 Nov): one formatter, sim/numfmt.js
  {id: 'raw-value', re: /\b(NaN|undefined|Infinity)\b|\[object\b/, says: 'shows a raw value (NaN, undefined, Infinity or "[object")', sev: 'error', src: 'the history audit, 11 Nov (recommendation 7): one formatter for every number'},
  {id: 'raw-null', re: /(?<![\w'"`-])null(?![\w'"`-])/, says: 'shows "null"', sev: 'error', src: 'the history audit, 11 Nov (recommendation 7)'},
  {id: 'plus-minus', re: /\+\s?[-−]\s?\d/, says: 'shows "+-" before a number (the sign said twice, as "+-95 gold" was)', sev: 'error', src: 'the user, 30 Oct ("+-95 gold"), and the history audit (11 Nov)'},
  {id: 'minus-zero', re: /(?<![\w.\d−-])[-−]0(?![\d.,])/, says: 'shows "-0"', sev: 'error', src: 'the history audit, 11 Nov (recommendation 7)'},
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
const STATIC_NEW = new Set(['guild-article', 'year-one', 'floors', 'steps', 'sefa', 'delve', 'rank-more', 'cult-tale', 'old-path', 'abilities', 'quests-path']);
/* files whose words are about the words (the rules' own lists, the mark's machinery) */
const STATIC_SKIP = new Set(['src/sim/guildname.js', 'src/sim/numfmt.js']);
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
const TABLE_SKIP = /^src\/(main|boot|gfx\/atlas-meta|gfx\/font|net\/|world\/towns|sim\/guildname|sim\/numfmt)|rigdata|propart|buildart/;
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
    if (!file || !l.startsWith('+') || l.startsWith('+++') || STATIC_SKIP.has(file)) continue;      // (the files that write the rules' own words, as the static read skips them)
    for (const {s} of literals(l.slice(1))){ if (!prose(s) && !markLit(s)) continue; n++; const t = await asRead(s);
      for (const R of wordFaults(t)) out.push(FR(R.id, R.sev, 'language', `An added line ${R.says}: "${t.slice(0, 100)}"`, `${file}:${ln}`, `The rule: ${R.src}.`)); }
    ln++; }
  out.push(F('info', 'language', `${n} lines added since ${ref} read by every word rule.`, 'git diff'));
  return out; }

/* no dead ends (iq-m5-184, the UI redesign's build 4; the user signed off the proposal on 7 Nov, "ok, all as proposed": "a
   line that sends you somewhere ("from the Guild screen", "on the HALL tab") must sit beside a button that goes there,
   and no line may name a tab or plate that no longer exists"; the second half is the old-path rule above). A line that
   points: it names a place on screen by a capitalised name and what it is (the Guild screen, the HEROES tab, the Company
   sheet, a THE STORY tile, the BUILD plate). Pointing at the tab bar itself ("COMPANY at the bottom") is fine: the tab is
   the button. Tips and the Handbook's pages explain where things are and carry the HANDBOOK line; they are not held */
export const POINTS = /\b(?:on|in|from|at|under|via|through)\s+(?:the\s+|a\s+|its\s+|your\s+|their\s+)?(?:[A-Za-z]+'s\s+)?(?:Guild screen|guild board|[A-Z][A-Za-z']*(?:\s[A-Z][A-Za-z']*){0,2}(?:'s)?\s(?:tab|tile|plate|sheet|screen)s?)\b|\(\s*[A-Z][A-Z' ]{2,}\s(?:tab|tile|plate)\)/;
/* (the menus audit, 14 Dec) a button named in words where it is not ("HOLD THE RITE on their page", "TAKE IT ON in the
   quest book"), and a menu path in brackets ("(HEROES, SQUADS)"): both send the player off with no button */
export const NAMES_PATH = /\b[A-Z][A-Z']{2,}(?: [A-Z][A-Z']*){0,3} (?:on|in) (?:their|its|his|her|the) (?:page|card|quest book)\b|\(\s*[A-Z][A-Z']{2,}(?: [A-Z']+)*(?:,\s*[A-Z][A-Z']{2,}(?: [A-Z']+)*)+\s*\)/;
export const pointsAt = s => (POINTS.test(String(s)) || NAMES_PATH.test(String(s))) && !/\bat the bottom\b/i.test(String(s));
/* the files whose words explain rather than send (the glossary, the Handbook and their sheets) */
const DEAD_SKIP = /^src\/view\/(tips|handbook|handbooksheet|placetips|tipcard)\.js$/;
/* a source line drawn with its button: the helpers that put one beside the words (hud.js tbGo, goPara, waitLine) */
const WITH_BUTTON = /\b(tbGo|goPara|waitLine)\(/;
/* a line of a tip table (title, what, forWhat, how, more...) rather than a sheet's words */
const TIP_LINE = /\b(?:title|what|forWhat|how|more|finish|where|you|guild|why|say|means)\s*:\s*['`"]|\b[A-Z_]*(?:HOW|TIPS)[A-Z_]*\b/;
export async function deadEnds(){
  const out = []; let n = 0;
  for (const f of srcFiles('src').filter(f => /^src\/(view\/[^/]+|main)\.js$/.test(f) && !DEAD_SKIP.test(f))){ const src = read(f), lines = src.split('\n');
    for (const {s, line} of literals(src)){ if (!/[a-z]{2,} [a-z]{2,}/i.test(s) || !pointsAt(s)) continue; n++;
      const L = lines[line - 1] || ''; if (WITH_BUTTON.test(L) || TIP_LINE.test(L)) continue;
      out.push(FR('dead-end', 'error', 'language', `A line sends the player somewhere with no button beside it that goes there: "${s.slice(0, 110)}"`, `${f}:${line}`, 'Draw it with hud.tbGo or goPara (the words and the button that goes there), or say it without pointing. The rule: no dead ends (the UI redesign, 7 Nov).')); } }
  out.push(F('info', 'language', `No dead ends: ${n} lines on sheets and cards name a place on screen; ${n - out.length} sit beside the button that goes there.`, 'src/view, src/main.js'));
  return out; }
/* for tools/uiaudit.cjs: on a drawn screen, every paragraph that points must have a button that goes somewhere (a hit
   marked go) beside it, within a line or two. texts: the audit's {str, x, y, w, h}; hits: the HUD's. Returns lines */
export function deadRendered(texts, hits){
  const out = [], T = texts.filter(t => String(t.str || '').trim()).slice().sort((a, b) => a.y - b.y || a.x - b.x), used = new Set();
  for (const t of T){ if (used.has(t)) continue; const P = [t]; used.add(t);
    for (let k = 0; k < 6; k++){ const last = P[P.length - 1], nx = T.find(u => !used.has(u) && Math.abs(u.x - last.x) <= 1 && Math.abs(u.y - last.y - 10) <= 1); if (!nx) break; P.push(nx); used.add(nx); }
    const str = P.map(p => p.str.trim()).join(' '); if (!pointsAt(str)) continue;
    const y0 = P[0].y, y1 = P[P.length - 1].y + 10;
    if (!(hits || []).some(h => h.go && h.y < y1 + 24 && h.y + h.h > y0 - 24)) out.push(str); }
  return [...new Set(out.concat(offersRendered(texts, hits)))]; }
/* no dead ends on every screen (the menus audit, the owner, 14 Dec: "how do i add squads to the hunt? its these types of
   menu that is are unintuitive and has a dead end", then "do an audit of every feature that has a dead end menu"): a line
   that offers something to do (room for more, an open seat, hire below, owed a rite, can join) has a button that acts
   (a hit with a press, not a tooltip) beside it or within a few lines under it, unless the same line says why it cannot
   be done. hits: the HUD's, each marked act when it does something */
export const OFFERS = /\bRoom for \d+ more\b|\b(?:an |the )?open seats?\b|\b(?:hire|recruit|add|invite|choose|pick)\b[^.]{0,40}\bbelow\b|\bis owed\b|\bcan (?:join|be (?:built|raised|added|hired|held|taken up))\b|\b(?:\d+|no|one|two|three) (?:free )?(?:slots?|seats?|beds?) (?:free|open|left)\b/i;
const REASON = /\b(?:but|cannot|can't|not (?:yet|now|free|enough)|too (?:few|late|far)|only|needs?|until|once|full|none|nobody|no room)\b/i;
export function offersRendered(texts, hits){
  const out = [], T = texts.filter(t => String(t.str || '').trim()).slice().sort((a, b) => a.y - b.y || a.x - b.x), used = new Set();
  for (const t of T){ if (used.has(t)) continue; const P = [t]; used.add(t);
    for (let k = 0; k < 6; k++){ const last = P[P.length - 1], nx = T.find(u => !used.has(u) && Math.abs(u.x - last.x) <= 1 && Math.abs(u.y - last.y - 10) <= 1); if (!nx) break; P.push(nx); used.add(nx); }
    const str = P.map(p => p.str.trim()).join(' '); if (!OFFERS.test(str) || REASON.test(str)) continue;
    const y0 = P[0].y, y1 = P[P.length - 1].y + 10;
    if (!(hits || []).some(h => (h.act || h.go) && h.y < y1 + 60 && h.y + h.h > y0 - 24)) out.push(str); }
  return out; }

/* for tools/uiaudit.cjs: the lines drawn on a screen, as {str} records; returns ["rule: line"] */
export async function rendered(lines){
  const out = [];
  for (const s of new Set(lines.map(l => String(l.str || l).trim()).filter(Boolean))) for (const R of wordFaults(s)) if (R.sev === 'error') out.push(`${R.says}: ${s}`);
  return out; }

/* natural talk (iq-m5-114; the user, 3 Nov: hero chatter and conversations sound natural, never forced, scripted or fake,
   small talk included; light banter mid-fight is welcome, fitting how the fight is going). What heroes say in real
   contracts, road scenes, the hall, towns and round the fire (tools/police/naturaltalk.mjs), read for: a voice's stamp
   too often, names in too many lines, the same line again inside a stay, lines too long for a bubble, battle banter too
   long or too light for how the fight is going, cheer while a friend is down, stagey phrasing, exposition, a hero naming
   themself. The camp's happenings are read too, and reported as counts only (the user keeps them private) */
/* talk for every new feature (iq-m5-202; the user, 11 Nov: "for any of the new builds and features, ensure the language
   and conversations engines updates and improves its bank so it encompasses every reaction and change in situation
   accordingly"): every build since natural talk was set down has its situations in the talk bank (src/sim/talkbank.js
   FEATURES), and each, forced on in a played guild, gives heroes something to say and an exchange with a reply that
   follows, through the views' own calls; its battle kinds have every voice; its dungeon exchanges and the wall's posts
   exist; its live test never throws. A situation with no talk to draw on fails. Counts only: the lines stay private */
export const SITUATION_BUILDS = ['iq-m5-460', 'iq-m5-453', 'iq-m5-167', 'iq-m5-169', 'iq-m5-171', 'iq-m5-184', 'iq-m5-185', 'iq-m5-186', 'iq-m5-187', 'iq-m5-188', 'iq-m5-189', 'iq-m5-190', 'iq-m5-191', 'iq-m5-192', 'iq-m5-194', 'iq-m5-195', 'iq-m5-196', 'iq-m5-197', 'iq-m5-209', 'iq-m5-206', 'iq-m5-224', 'iq-m5-228', 'iq-m5-229', 'iq-m5-232', 'iq-m5-216', 'iq-m5-217', 'iq-m5-226', 'iq-m5-261', 'iq-m5-280', 'iq-m5-289a', 'iq-m5-276', 'iq-m5-312', 'm6-8'];
export const SITUATION_MIN = {say: 3, ex: 2, wired: 1, battle: 13, run: 2, wall: 4, leave: 3};
export async function situations(cover){
  const out = [], TB = await imp('src/sim/talkbank.js'), W = await imp('src/sim/wall.js'), at = 'src/sim/talkbank.js', bad = (what, where) => out.push(FR('natural', 'error', 'language', what, where || at, 'The rule: talk for every new feature (11 Nov).'));
  if (!cover){ cover = {}; const NT = await imp('tools/police/naturaltalk.mjs'); await NT.sampleSituations({cover}); }
  for (const b of SITUATION_BUILDS) if (!TB.FEATURES[b]) bad(`${b} has no situations in the talk bank (FEATURES): nobody would talk about it.`);
  let n = 0;
  for (const [b, F] of Object.entries(TB.FEATURES)){
    for (const id of F.topics || []){ const c = cover[id]; n++; if (!c){ bad(`${b}: situation ${id} is not in the bank.`); continue; }
      if (c.threw) bad(`${b}: situation ${id}'s test throws on a played guild (${c.threw}).`);
      if (c.say < SITUATION_MIN.say) bad(`${b}: situation ${id} gave heroes ${c.say} lines when forced on (at least ${SITUATION_MIN.say}).`);
      if (c.ex < SITUATION_MIN.ex) bad(`${b}: situation ${id} gave ${c.ex} exchanges with a reply (at least ${SITUATION_MIN.ex}).`);
      if (c.wired < SITUATION_MIN.wired) bad(`${b}: situation ${id} never reached the views' own talk (heroChat) when forced on.`, 'src/sim/chitchat.js'); }
    for (const k of F.battle || []){ const c = cover['battle:' + k]; if (!c || c.voices < SITUATION_MIN.battle) bad(`${b}: battle banter ${k} has ${c ? c.voices : 0} of 13 voices.`, 'src/sim/talk.js BATTLE'); }
    for (const k of F.run || []){ const c = cover['run:' + k]; if (!c || c.ex < SITUATION_MIN.run) bad(`${b}: the dungeon's exchange ${k} has ${c ? c.ex : 0} (at least ${SITUATION_MIN.run}).`, 'src/sim/talkrun.js'); }
    for (const k of F.wall || []){ const L = W.WALL_CORE[k]; if (!Array.isArray(L) || L.length < SITUATION_MIN.wall) bad(`${b}: the wall has ${L ? L.length : 0} posts on ${k} (at least ${SITUATION_MIN.wall}).`, 'src/sim/wall.js'); }
    if (F.leave) for (const k of Object.keys(TB.LEAVE_SAY)){ const c = cover['leave:' + k]; if (!c || c.n < SITUATION_MIN.leave) bad(`${b}: leaving together has ${c ? c.n : 0} lines for ${k}.`); } }
  const C = TB.bankCounts(); out.push(F('info', 'language', `Talk for every new feature: ${SITUATION_BUILDS.length} builds, ${n} situations forced on and heard; the bank holds ${C.say} lines, ${C.ex} exchanges, ${C.folk} for townsfolk, ${C.keeper} for keepers, ${C.house} for the household, ${C.leave} for leaving (counts only).`, at));
  return out; }
export const NATURAL = {stampShare: .12, nameShare: .15, repeatShare: .03, long: 84, offtopic: .03, replies: 20};      // (offtopic: the share of answers that may go off the line's topic; replies: the fewest answers to read, iq-m5-192)
export async function natural(o = {}){
  const out = [], NT = await imp('tools/police/naturaltalk.mjs'), at = 'src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js';
  { const V = await imp('src/sim/voices.js'); Object.assign(V.VIEW_MEM, V.newTalkMem()); }      /* the views' talk memory fresh, so what earlier checks in this process said never changes the lines sampled (iq-m5-213) */
  const cover = {}, streams = await NT.sampleAll({contracts: {grades: o.grades || [1, 4], secs: o.secs || 1200}, scenes: {max: o.scenes || 6}, views: {seeds: [5150], days: o.days || 5, perHour: 4}, situations: {cover}});      // (the new situations' talk read with the rest; their coverage is its own check, situations())
  // (the lines themselves stay private from the user, like the camp's happenings: findings give counts and where, never
  // a quote; node tools/talkaudit114.mjs --examples=N shows them to whoever is fixing them)
  const R = await NT.readStreams(streams, {examples: 3}), K = R.kinds, n = R.n || 1, ex = k => [...new Set((R.ex[k] || []).filter(e => e.src !== 'camp happenings').map(e => e.src))].join(', ') || 'heard';
  const priv = k => (R.bySrc['camp happenings'] && R.bySrc['camp happenings'].kinds[k]) || 0, pub = k => (K[k] || 0) - priv(k);
  const tell = (sev, k, what) => { if (pub(k)) out.push(FR('natural', sev, 'language', `${what}: ${pub(k)} in ${n} lines heard (in ${ex(k)}; node tools/talkaudit114.mjs --examples=4 lists them).`, at, 'The rule: natural talk (3 Nov).')); if (priv(k)) out.push(FR('natural', sev, 'language', `${what}: ${priv(k)} among the camp's happenings (counted only; they stay private).`, 'src/sim/campscenes.js', 'The rule: natural talk (3 Nov).')); };
  // long lines: the bubble's limit, a little past the audit's comfortable length
  const over = streams.flatMap(S => S.lines.filter(L => L.text && L.text.length > NATURAL.long).map(L => ({src: S.src, text: L.text})));
  const op = over.filter(x => x.src !== 'camp happenings'); if (op.length) out.push(FR('natural', 'error', 'language', `${op.length} lines heard are longer than a bubble takes (${NATURAL.long} letters), in ${[...new Set(op.map(x => x.src))].join(', ')}.`, at));
  if (over.length - op.length) out.push(FR('natural', 'error', 'language', `${over.length - op.length} lines among the camp's happenings are longer than a bubble takes (counted only).`, 'src/sim/campscenes.js'));
  tell('error', 'battle-long', 'Battle banter longer than a quick word (40 letters)');
  tell('error', 'battle-mood', 'Light battle banter while a friend is down or the fight goes badly');
  tell('error', 'mood-cheer', 'Cheer while a friend is down, after a loss or in a burned town');
  tell('error', 'self-name', 'A hero naming themself');
  tell('error', 'names-every-line', 'An exchange where every line names someone');
  tell('warn', 'stagey', 'Stagey phrasing nobody uses');
  tell('warn', 'exposition', 'Telling each other what both already know');
  tell('warn', 'stamp-repeat', 'A voice\'s stamp again within a few lines');
  if (R.stamped/n > NATURAL.stampShare) out.push(FR('natural', 'warn', 'language', `A voice's stamp (opener, closer, catchphrase, oath) in ${(100*R.stamped/n).toFixed(1)}% of lines (at most ${100*NATURAL.stampShare}%): a seasoning, not every line.`, 'src/sim/voices.js TALK_TUNE'));
  if (R.named/n > NATURAL.nameShare) out.push(FR('natural', 'warn', 'language', `A friend named in ${(100*R.named/n).toFixed(1)}% of lines (at most ${100*NATURAL.nameShare}%).`, 'src/sim/voices.js trimNames'));
  const rep = pub('repeat'), npub = n - ((R.bySrc['camp happenings'] || {}).n || 0); if (rep/Math.max(1, npub) > NATURAL.repeatShare) out.push(FR('natural', 'warn', 'language', `The same line again inside a stay: ${rep} of ${npub} lines heard (in ${ex('repeat')}).`, at));
  // replies follow the line (iq-m5-192, the rules ledger's gap): every answer read against the line it answers; an answer
  // on a topic of its own (food, gold, sleep, grief) to a line about another is off the line; a few may happen in a long
  // talk, more is scripted ping-pong
  { const off = pub('reply-offtopic'); if (R.replies < NATURAL.replies) out.push(FR('natural', 'warn', 'language', `Only ${R.replies} answers were heard to read against their lines (at least ${NATURAL.replies} wanted): the replies check has too little to go on.`, 'tools/police/naturaltalk.mjs'));
    else if (off > Math.max(1, NATURAL.offtopic*R.replies)) out.push(FR('natural', 'error', 'language', `Answers that do not follow the line: ${off} of ${R.replies} (at most ${100*NATURAL.offtopic}%), in ${ex('reply-offtopic')}.`, 'src/sim/mood.js ANSWER, src/sim/talk.js', 'The rule: natural talk (3 Nov), answers follow what was said.')); }
  out.push(F('info', 'language', `Natural talk: ${n} lines heard (${Object.entries(R.bySrc).map(([s, v]) => `${s} ${v.n}`).join(', ')}); answers ${R.replies} (${R.topical} with a topic each side), named ${(100*R.named/n).toFixed(1)}%, stamped ${(100*R.stamped/n).toFixed(1)}%, stiff ${(100*R.stiff/n).toFixed(1)}%; ` +
    Object.entries(K).filter(([k]) => k !== 'stiff').map(([k, v]) => `${k} ${v}`).join(', ') + '. By ear: node tools/talkaudit114.mjs --sample=40.', 'tools/talkaudit114.mjs'));
  return out; }

/* ---------------------------------------------------------------- words that fit the speaker (iq-m5-232; the history
   audit's prevention kind 6). The one gate (src/sim/wordfit.js) asked of every bank by property: each line filled for
   every calling its bank would give it to, with every kind of weapon that calling may carry, and for the founders and
   for heroes who are not (heroes are not gendered). A line its own choosing would give to someone it does not fit is a
   mismatch: an error where nothing stands between the bank and the screen, a note where the bubble's gate drops it.
   Counts and where only: the lines stay private. */
/* what a skill, a path, a calling, a set or a piece's power does is read on any hero who holds it, so it never says he or she
   (2 Jan; the user calls Corvina "she" where her page said "His lesser fiend"). Lines about one person stay as they are:
   the founders' own signatures, the sets' old tales, the Steward. */
const HE_SHE = /\b(he|she|him|her|his|hers|himself|herself)\b/i;
export const holderFaults = rows => rows.filter(([, t]) => HE_SHE.test(t));
export async function anyHolder(){
  const rows = [], put = (where, t) => rows.push([where, t]), from = async (f, ...names) => { const M = await imp(f); for (const n of names){ if (M[n] === undefined) throw new Error(`${f} no longer exports ${n}`); walk(`${f} ${n}`, M[n], put); } };
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};
  await import(path.join(ROOT, 'src/sim/guild.js'));
  await from('src/sim/skills.js', 'SKILLS', 'RARE'); await from('src/sim/subclasses.js', 'SUBS', 'SUB_TIPS'); await from('src/sim/subriders.js', 'RIDE');
  await from('src/sim/pathforms.js', 'FORMS', 'CROWNS', 'FORM_ON', 'FORM_TIPS'); await from('src/sim/classes.js', 'CLASS_INFO'); await from('src/sim/powers.js', 'POWERS');
  await from('src/sim/setdata.js', 'SET_POWERS'); await from('src/sim/items.js', 'UNIQUE'); await from('src/sim/bases.js', 'TRAIT_WORDS'); await from('src/view/hud.js', 'INSTINCTS');
  const T = await imp('src/view/tips.js'); for (const k of T.tipKeys()){ const t = T.tipOf(k); if (t && (t.page === 'callings' || /^(skill|sub|form|power|unique):/.test(k))) walk(`tip ${k}`, t, put); }
  const bad = holderFaults(rows);
  return [...bad.slice(0, 20).map(([w, t]) => F('error', 'language', `A skill's words say he or she, and any hero may hold it: "${t.slice(0, 120)}"`, w, 'Name the hero by calling, or leave the word out.')),
    F('info', 'language', `${rows.length} lines on what skills, paths, callings and powers do read for any hero; ${bad.length} say he or she.`, 'src')]; }

export async function wordsFit(){
  const out = [], WF = await imp('src/sim/wordfit.js'), CL = await imp('src/sim/classes.js'), R = await imp('src/sim/run.js'), BA = await imp('src/sim/banter.js'), TK = await imp('src/sim/talk.js');
  const NT = await imp('src/sim/newtalk.js'), CC = await imp('src/sim/chitchat.js'), MD = await imp('src/sim/mood.js'), at = 'src/sim/wordfit.js';
  const CALL = Object.keys(WF.CARRIES), FOUND = {Brann: 'paladin', Wren: 'ranger', Odrin: 'mage', Brynja: 'berserker'};
  const hero = (cls, kind, name) => { const [w, o] = Array.isArray(kind) ? kind : [kind, null]; return {name: name || 'Ash', cls, team: 0, gear: {weapon: {kind: w}, offhand: o ? {kind: o} : null}}; };
  const speakers = (calls, founders) => { const L = []; for (const c of calls) for (const k of WF.CARRIES[c]) L.push(hero(c, k));
    for (const n of founders || []) for (const k of WF.CARRIES[FOUND[n]]) L.push(hero(FOUND[n], k, n)); return L; };
  let lines = 0, combos = 0; const bad = {}, why = {}, gated = {};
  const fillT = t => String(t).replace(/\{[KRMCBNXYb]\}/g, 'Halvard').replace(/\{[^}#]*\}/g, '').replace(/^\w+\|(\w+\|)?/, '');      // (names at a long one's length; other slots left out, so a long line is long for sure; a bank's own keys taken off)
  const sweep = (bank, list, whoCan, m, sev) => { for (const t0 of list){ if (typeof t0 !== 'string' || !t0) continue; const t = fillT(t0); lines++;
    for (const h of whoCan){ combos++; const w = WF.unfit(t, h, m); if (!w) continue;
      const B = sev === 'gated' ? gated : bad; B[bank] = (B[bank] || 0) + 1; why[w] = (why[w] || 0) + 1; break; } } };
  // the calling's own shouts: each to every hero of that calling, whatever they carry (the bubble's gate holds them too)
  for (const [cls, set] of Object.entries(R.BARK)) for (const L of Object.values(set)) sweep('barks', L, speakers([cls]), {}, 'gated');
  // the written conversations: each part's own lines to whoever the casting allows (its callings, else any calling that plays the part)
  for (const c of BA.CONVOS){ const F = TK.partFit(c);
    for (const L of c.cast){ const own = c.lines.filter(l => l[0] === L).map(l => l[1]), f = F[L];
      const calls = f && f.own ? [] : f && f.cls ? f.cls : CALL.filter(k => (CL.PARTS[k] || []).includes(L));
      const fs = f && f.own ? [f.own] : Object.keys(FOUND).filter(n => (CL.FOUNDER_PART[n] === L || (CL.PARTS[FOUND[n]] || []).includes(L)) && (!f || !f.cls || f.cls.includes(FOUND[n])));
      // a mismatch is gated when the casting itself turns the hero away (sim/talk.js fitGate), with the founders there to play the rest
      for (const h of speakers(calls, fs)){ const bad1 = own.map(fillT).find(t => WF.unfit(t, h, {part: L})); lines += own.length; combos++; if (!bad1) continue;
        const st = [h, ...Object.entries(FOUND).filter(([n]) => n !== h.name).map(([n, c]) => hero(c, WF.CARRIES[c][0], n))], cast = TK.castWith(st, c);
        const B = cast && cast[L] === h ? bad : gated; B.conversations = (B.conversations || 0) + 1; const w = WF.unfit(bad1, h, {part: L}); why[w] = (why[w] || 0) + 1; } } }
  // a newcomer's conversations: the newcomer's own lines, any calling unless the conversation names one
  for (const c of NT.NEW_CONVOS){ const own = c.lines.filter(l => l[0] === 'N').map(l => l[1]); sweep('newcomers', own, speakers(c.cls ? [c.cls] : CALL), {part: 'N'}); }
  // the views' talk (chit-chat, the newcomer's own words, moods): spoken by anyone of any calling, with no bubble gate in between
  const flat = v => { const o = []; (function f(x, d){ if (d > 6 || x == null) return; if (typeof x === 'string') o.push(x); else if (Array.isArray(x)) x.forEach(y => f(y, d + 1)); else if (typeof x === 'object') Object.values(x).forEach(y => f(y, d + 1)); })(v, 0); return o; };
  sweep('chit-chat', flat(CC.CHITCHAT), speakers(CALL), {}); sweep('newcomers\' own words', flat([NT.NEW_EX, NT.NEW_SAY]), speakers(CALL), {});
  sweep('moods', flat([MD.SETUP, MD.REPLY]), speakers(CALL), {});
  { const FR = await imp('src/sim/talklines/friends.js'), cut = L => L.flatMap(x => String(x).split(' / ').map(t => t.replace(/^[NF]: /, '').replace(/\{cap\}/g, 'Halvard')));      // friends' talk (iq-m5-326): every line to anyone of any calling
    sweep('friends\' talk', cut(flat([FR.FRIENDS, FR.PAIRS.map(P => P.ex), FR.GROUP.map(G => G.lines), FR.NEWBIE, FR.SQUAD])), speakers(CALL), {}); }
  { const TR = await imp('src/sim/talkrun.js'); sweep('the dungeon\'s exchanges', flat(TR.RUN_BANK.map(E => E.ex)), speakers(CALL), {}, 'gated'); }
  { const PW = await imp('src/sim/powertalk.js'); sweep('legendary powers', flat([PW.POWER_TALK, PW.POWER_FIERCE]), speakers(CALL), {}, 'gated'); if (PW.FORGE_SAY) sweep('the forge\'s word', flat(PW.FORGE_SAY), speakers(CALL), {}); } if (TK.BATTLE) sweep('battle banter', flat(TK.BATTLE), speakers(CALL), {}, 'gated');
  // he and she: a conversation that calls someone he or she is the founders' alone (partFit locks every part)
  let gend = 0; for (const c of BA.CONVOS){ const all = c.lines.map(l => l[1]).join(' '); if (!/\b(he|him|his|she|her|hers|himself|herself)\b/i.test(all)) continue; const F = TK.partFit(c);
    if (c.cast.some(L => CL.FOUNDER_PART && Object.values(CL.FOUNDER_PART).includes(L) && !(F[L] && F[L].own))) gend++; }
  // the gate itself: a known-bad case it must catch (a canary)
  const canary = [['My arrows are spent.', hero('knight', ['sword', 'shield'])], ['Behind my shield!', hero('mage', ['staff', 'tome'])], ['I will pray for you.', hero('berserker', ['axe', 'hatchet'])], ['Up, all of you!', Object.assign(hero('ranger', ['bow', 'quiver']), {asleep: true})]];
  if (WF.FIT_LEN !== TK.TALK_FIT || WF.FIT_LEN !== NATURAL.long) out.push(F('error', 'language', `The bubble's length differs: the gate ${WF.FIT_LEN}, sim/talk.js TALK_FIT ${TK.TALK_FIT}, the natural-talk rule ${NATURAL.long}.`, at));
  canary.push(['x'.repeat(WF.FIT_LEN + 1), hero('knight', ['sword', 'shield'])]);
  const miss = canary.filter(([t, h]) => !WF.unfit(t, h)).length;
  if (miss) out.push(F('error', 'language', `The words gate let ${miss} of ${canary.length} known mismatches through.`, at));
  for (const [b, n] of Object.entries(bad)) out.push(F('error', 'language', `Words that do not fit the speaker: ${n} lines of the ${b} bank would be given to a hero they do not fit (a calling or a weapon the line asks for; node -e on src/sim/wordfit.js unfit lists them).`, at, `the bank's chooser offers them to every calling: tag or rewrite them, or have the chooser ask wordfit.fits`));
  if (gend) out.push(F('error', 'language', `${gend} conversations call someone he or she without being kept to the founders.`, 'src/sim/talk.js partFit'));
  out.push(F('info', 'language', `Words that fit the speaker: ${lines} lines filled for ${combos} speakers (every calling, weapon kind, founder or not); mismatches ${Object.values(bad).reduce((a, b) => a + b, 0)} where nothing gates them, ${Object.values(gated).reduce((a, b) => a + b, 0)} turned away by a gate (the casting or the bubble) (${Object.entries(gated).map(([b, n]) => `${b} ${n}`).join(', ') || 'none'}); reasons: ${Object.entries(why).map(([w, n]) => `${w} ${n}`).join(', ') || 'none'}.`, at));
  return out; }
