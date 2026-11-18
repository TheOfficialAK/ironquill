// Static checks: what the source says, without running the game. Text the player reads, art it asks for, the offline
// shell, and the handoff's code map.
import fs from 'fs';
import path from 'path';
import { ROOT, F, srcFiles, read, literals, prose } from './lib.mjs';

const FOUNDERS = ['Brann', 'Wren', 'Odrin', 'Brynja'];
/* files where a founder's name is part of the logic (who the founders are, their fixed voices and acumen), not a line */
const FOUNDER_OK = new Set(['src/sim/people.js', 'src/sim/voices.js', 'src/sim/talk.js', 'src/sim/names.js', 'src/sim/guild.js', 'src/sim/company.js',
  'src/sim/newtalk.js', 'src/sim/alastair.js', 'src/sim/alastairtalk.js']);      // (a newcomer's conversations cast the founders themselves, and wait for any founder they name: tools/police/talk147.mjs, iq-m5-147; the Master Emeritus's family speak of Brann, his old pupil and the Guild Master, never of whoever is there, iq-m5-321)

export async function textRules(){
  const out = [];
  for (const f of srcFiles()){ const src = read(f);
    for (const {s, line, q} of literals(src)){
      if (q === '`' && /\b[Tt]he \$\{[^}]*\.(name|title)\}/.test(s)) out.push(F('warn', 'text', `"the" before a name that may already start with "The" ("into the The Quiet Bells"): ${s.slice(0, 70)}`, `${f}:${line}`, 'Use the()/The() from src/sim/words.js.'));
      { const at0 = `${f}:${line}`;      // dungeons keep their mystery (29 Oct): no room counts; hints describe only what works
        if ((q === '`' && /\brooms?\b/i.test(s) && /\$\{[^}]*(rooms\.length|roomSeen|roomsLeft)[^}]*\}/.test(s)) || /\b\d+\s*(of|\/)\s*\d+\s*rooms\b|\brooms (seen|left)\b/i.test(s)) out.push(F('error', 'text', `Player text shows how many rooms a floor has or has left: "${s.slice(0, 80)}"`, at0, 'Dungeons keep their mystery (the user, 29 Oct): never count rooms.'));
        // the realm's calendar (the user, 31 Oct): dates read "3 Thawmoot, Year 1137" (src/sim/calendar.js), never "Day 12"
        if (f !== 'src/sim/ledger.js' && f !== 'src/sim/calendar.js' && (/\b[Dd]ay \$\{|\bDAY \$\{|\b[Dd]ays \$\{[^}]*\} to \$\{/.test(s) || /^\s*(DAY|Day)\s*$/.test(s) || /\b(Day|DAY) \d+\b/.test(s))) out.push(F('error', 'text', `Player text shows a day number ("Day N") instead of the calendar's date: "${s.slice(0, 80)}"`, at0, 'Say the date with onDay(day, guild) or dateWord(day) from src/sim/calendar.js.'));
        if (/\btap a building\b/i.test(s)) out.push(F('error', 'text', `A hint says "Tap a building": "${s.slice(0, 80)}"`, at0, 'Buildings stay shut (29 Oct); hints describe only what works.')); }
      if (!prose(s)) continue; const at = `${f}:${line}`;
      if (/\bnatural (20|1)\b|\bDC ?\d|\bd20\b|saving throw|perception check|\bspell slot/i.test(s)) out.push(F('warn', 'text', `D&D jargon the player reads: "${s.slice(0, 80)}"`, at, 'Say it in plain English (LUCKY!, SPOTTED IT, SHRUGS IT OFF), per the dice rule.'));
      if (/\b(football|soccer|offside|striker|goalkeeper|penalty kick|premier league)\b/i.test(s)) out.push(F('error', 'text', `Football content: "${s.slice(0, 80)}"`, at, 'The user asked for no football content.'));
      if (/\b(armor|honor|colors?|favor|gray|neighbor|theater|defense|traveler|marveled)\b/.test(s) && !/^[a-z]+$/.test(s)) out.push(F('info', 'text', `American spelling in player text: "${s.slice(0, 80)}"`, at, 'The game is written in British English.'));
      if (!FOUNDER_OK.has(f) && f !== 'src/sim/banter.js'){ const m = s.match(new RegExp(`\\b(${FOUNDERS.join('|')})\\b`)); if (m && s.trim() !== m[1]) out.push(F('warn', 'dialogue', `A line names the founder ${m[1]}, whoever is actually there: "${s.slice(0, 90)}"`, at, 'Use the hero who is present (a placeholder), or say it without a name.')); }
      if (/ {2,}\S/.test(s.replace(/^\s+/, '')) && !/  ·  /.test(s) && s.length < 200 && !/^\s|\s{3,}/.test(s)) out.push(F('info', 'text', `Double space in "${s.slice(0, 60)}"`, at));
    } }
  // the written conversations' other tables are not run through the name filling, so a founder named there is named wrongly
  const B = await import(path.join(ROOT, 'src/sim/banter.js'));
  const scan = (label, arr) => { for (const s of arr) if (typeof s === 'string'){ const m = s.match(new RegExp(`\\b(${FOUNDERS.join('|')})\\b`)); if (m) out.push(F('warn', 'dialogue', `${label} names the founder ${m[1]} for any hero: "${s.slice(0, 80)}"`, 'src/sim/banter.js', 'These tables are not name-filled; write the line without a founder\'s name.')); } };
  for (const [k, v] of Object.entries(B.SOLO || {})) scan(`SOLO.${k}`, v);
  for (const [k, v] of Object.entries(B.EQUIP || {})) for (const [c, a] of Object.entries(v)) scan(`EQUIP.${k}.${c}`, a);
  (B.THEMES || []).forEach((t, i) => { scan(`THEMES ${i} question`, t.ask || []); for (const v of Object.values(t.ans || {})) scan(`THEMES ${i} answer`, [].concat(v)); });
  // conversations: every name placeholder must be someone cast in that conversation, never the speaker naming themself
  for (const c of B.CONVOS || []){ const cast = new Set(c.cast || []);
    for (const [L, t] of c.lines){ for (const m of t.matchAll(/\{([A-Z])\}/g)){ if (!cast.has(m[1])) out.push(F('error', 'dialogue', `Conversation ${c.id}: {${m[1]}} is named but nobody of that calling is in it: "${t.slice(0, 70)}"`, 'src/sim/banter.js', 'Name only heroes cast in the conversation.'));
        else if (m[1] === L) out.push(F('warn', 'dialogue', `Conversation ${c.id}: the speaker names themself: "${t.slice(0, 70)}"`, 'src/sim/banter.js')); } } }
  return out; }

export async function artRefs(){
  const out = [], { META } = await import(path.join(ROOT, 'src/gfx/atlas-meta.js')), PA = await import(path.join(ROOT, 'src/view/propart.js'));
  const { spriteOf } = await import(path.join(ROOT, 'src/world/catalogue.js'));      // an entry may be drawn with another's sprite
  const models = new Set(Object.keys(PA.MODELS || {})), arcIds = new Set((await import(path.join(ROOT, 'src/sim/arcs.js'))).ARCS.map(a => a.id));
  for (const f of srcFiles()){ const src = read(f);
    const lines = src.split('\n');
    for (const {s, line} of literals(src)){
      if (arcIds.has(s) || (lines[line - 1] || '').includes(`id: '${s}'`)) continue;      // an id that happens to look like a sprite
      if (/^(f|tf|mq|mb|mh|mc|ms|mw|mx|a|d|np|i)_[a-z0-9]+(_[a-z0-9]+)*$/.test(s) && !META[s] && !META[spriteOf(s)] && !/^i_/.test(s)) out.push(F('error', 'art', `Sprite "${s}" is asked for but is not in the atlas (it would draw nothing).`, `${f}:${line}`, 'Add it in tools/art or fix the name.')); }
    for (const m of src.matchAll(/\b(?:obj|art|footprint)\(\s*'([a-z_0-9]+)'/g)){ if (!models.has(m[1])) out.push(F('error', 'art', `3D model "${m[1]}" is used but propart.js has no such model.`, `${f}:${src.slice(0, m.index).split('\n').length}`)); } }
  return out; }

export async function shell(){
  const out = [], sw = read('sw.js'), html = read('index.html');
  const v1 = (html.match(/APP_VERSION = '([^']+)'/) || [])[1], v2 = (sw.match(/VERSION = '([^']+)'/) || [])[1];
  if (v1 !== v2) out.push(F('error', 'release', `APP_VERSION (${v1}) and the service worker VERSION (${v2}) differ.`, 'index.html / sw.js', 'Bump them together on every release.'));
  const shellList = new Set([...sw.matchAll(/'(src\/[^']+\.js)'/g)].map(m => m[1]));
  for (const f of srcFiles()){ const p = f.replace(/\\/g, '/'); if (/firebase-config/.test(p)) continue; if (!shellList.has(p)) out.push(F('error', 'release', `${p} is not in the service worker's SHELL: the installed app breaks offline when it is needed.`, 'sw.js', 'Add it to SHELL.')); }
  for (const p of shellList) if (!fs.existsSync(path.join(ROOT, p))) out.push(F('error', 'release', `SHELL lists ${p}, which does not exist (the install fails).`, 'sw.js'));
  for (const p of [...sw.matchAll(/'((?:assets|icons)\/[^']+)'/g)].map(m => m[1])) if (!fs.existsSync(path.join(ROOT, p))) out.push(F('error', 'release', `SHELL lists ${p}, which does not exist.`, 'sw.js'));
  return out; }

export async function docs(){
  const out = [], md = read('CLAUDE.md');
  for (const m of md.matchAll(/`((?:sim|view|gfx|net)\/[a-z0-9_-]+\.js)`/g)) if (!fs.existsSync(path.join(ROOT, 'src', m[1]))) out.push(F('warn', 'docs', `CLAUDE.md's code map names src/${m[1]}, which does not exist.`, 'CLAUDE.md'));
  for (const m of md.matchAll(/`(tools\/[a-z0-9_./-]+\.(?:mjs|cjs|js|py))`/g)) if (!fs.existsSync(path.join(ROOT, m[1]))) out.push(F('warn', 'docs', `CLAUDE.md names ${m[1]}, which does not exist.`, 'CLAUDE.md'));
  for (const f of srcFiles()){ const short = f.replace(/^src\//, ''); if (/firebase-config|net\//.test(short)) continue; if (!md.includes(short) && !md.includes(path.basename(short))) out.push(F('info', 'docs', `${f} is not in CLAUDE.md's code map.`, 'CLAUDE.md', 'Keep the handoff current.')); }
  return out; }

/* every source file parses (a slip in a view file breaks the page but not the sim's tools: the realm map was broken once
   by a misplaced comment that only loading the page showed, 30 Oct) */
export async function syntax(){
  const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.m?js$/.test(e.name) ? [path.join(d, e.name)] : []);
  return parses([...walk(path.join(ROOT, 'src')), path.join(ROOT, 'sw.js')]); }
/* the files given (absolute paths) that do not parse, as findings: syntax()'s own test, also run by its canary (iq-m5-213) */
export async function parses(files){
  const { execFileSync } = await import('child_process'), out = [];
  for (const f of files){
    // the game's files are ES modules: checked as modules (a plain --check takes a broken module for a script and passes it, 30 Oct)
    try { execFileSync(process.execPath, f.endsWith('sw.js') ? ['--check', f] : ['--experimental-default-type=module', '--check', f], {stdio: 'pipe'}); }
    catch (e){ const msg = String(e.stderr || e.message).split('\n').filter(Boolean).slice(0, 3).join(' | '); out.push(F('error', 'static', `${path.relative(ROOT, f)} does not parse: ${msg}`, path.relative(ROOT, f))); } }
  return out; }
