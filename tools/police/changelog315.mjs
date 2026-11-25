/* WHAT'S NEW (iq-m5-315; the user, 17 Nov: "a small updates changelog in settings ... rolling 5. short and sweet"):
   src/sim/changelog.js newest first, each entry a version token, a date and one to three short lines, and the top entry
   the build's own APP_VERSION, so every release adds its entry; the sheet's row, its tip and its place on SETTINGS.
   Run on its own: node tools/police/changelog315.mjs */
import { F, read } from './lib.mjs';
import { setupFail } from './honest.mjs';

const TOKEN = /^iq-m5-(\d{3})([a-z]?)$/, DATE = /^\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/, LONG = 120;
const order = v => { const m = TOKEN.exec(v); return m ? +m[1] + (m[2] ? (m[2].charCodeAt(0) - 96)/100 : 0) : NaN; };

export async function data(){
  const out = [], A = 'changelog', FIX = 'src/sim/changelog.js: each release adds its entry at the top, its version the same as APP_VERSION in index.html.';
  let C; try { C = await import('../../src/sim/changelog.js'); } catch (e){ return [setupFail(A, `src/sim/changelog.js would not load: ${e.message}`)]; }
  const L = C.CHANGELOG, app = (read('index.html').match(/APP_VERSION\s*=\s*'([^']+)'/) || [])[1];
  if (!Array.isArray(L) || !L.length) return [setupFail(A, 'CHANGELOG is empty or not a list')];
  if (!app) return [setupFail(A, 'no APP_VERSION in index.html')];
  const seen = new Set();
  L.forEach((e, i) => { const at = `CHANGELOG[${i}] ${e && e.v}`;
    if (!e || !TOKEN.test(e.v)) out.push(F('error', A, `${at}: the version is not a build token (iq-m5-NNN)`, 'src/sim/changelog.js', FIX));
    if (seen.has(e && e.v)) out.push(F('error', A, `${at}: the version is listed twice`, 'src/sim/changelog.js', FIX)); seen.add(e && e.v);
    if (!e || !DATE.test(e.date || '')) out.push(F('error', A, `${at}: no date like "17 Nov"`, 'src/sim/changelog.js', FIX));
    const ls = (e && e.lines) || []; if (!Array.isArray(ls) || ls.length < 1 || ls.length > 3) out.push(F('error', A, `${at}: ${ls.length} lines (one to three, short and sweet)`, 'src/sim/changelog.js', FIX));
    for (const l of Array.isArray(ls) ? ls : []){ if (typeof l !== 'string' || !l.trim()) out.push(F('error', A, `${at}: an empty line`, 'src/sim/changelog.js', FIX));
      else { if (l.length > LONG) out.push(F('error', A, `${at}: a line of ${l.length} letters (at most ${LONG}): "${l}"`, 'src/sim/changelog.js', FIX));
        if (/\.(js|mjs|cjs|py|json)\b|`|\bsrc\//.test(l)) out.push(F('error', A, `${at}: names a file or code: "${l}"`, 'src/sim/changelog.js', FIX));
        if (/\b\d+ (rooms?|floors?|steps?)\b/i.test(l)) out.push(F('error', A, `${at}: counts rooms, floors or steps: "${l}"`, 'src/sim/changelog.js', FIX)); } }
    if (i && order(L[i - 1].v) <= order(e.v)) out.push(F('error', A, `${at}: not newest first (after ${L[i - 1].v})`, 'src/sim/changelog.js', FIX)); });
  if (L[0].v !== app) out.push(F('error', A, `the newest entry is ${L[0].v} but APP_VERSION is ${app}: this release has no entry in WHAT'S NEW`, 'src/sim/changelog.js', FIX));
  if (typeof C.shownLog !== 'function' || C.shownLog().length !== Math.min(5, L.length)) out.push(F('error', A, 'the sheet does not show the newest five', 'src/sim/changelog.js', 'shownLog() is CHANGELOG.slice(0, 5).'));
  // the sheet: its row, its tip, its door on SETTINGS
  const sh = read('src/view/sheets.js'), hud = read('src/view/hud.js'), up = read('src/view/update.js');
  if (!/changelog: \{name: 'WHAT\\'S NEW', tab: 'guild', from: \['settings'(, 'guildgroup')?\]\}/.test(sh)) out.push(F('error', A, 'WHAT\'S NEW has no row in the table of sheets, opened from SETTINGS', 'src/view/sheets.js'));
  if (!/k: 'changelog', prev: this\.modal/.test(hud) || !/changelogSheet\(g, x, y, w, h\)\{/.test(hud)) out.push(F('error', A, 'SETTINGS has no WHAT\'S NEW button, or the sheet is not drawn', 'src/view/hud.js'));
  if (!/changelog: \{title: 'What\\'s new'/.test(up)) out.push(F('error', A, 'WHAT\'S NEW has no tip', 'src/view/update.js'));
  return out; }

if (import.meta.url === `file://${process.argv[1]}`) data().then(r => { for (const f of r) console.log(f.sev, f.area, f.text); console.log(r.some(f => f.sev === 'error') ? 'FAIL' : 'the changelog holds'); });
