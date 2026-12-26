// Words that can be read (441; the user, 27 Dec: the line under the start page's title "is not legible", then "the text
// bubble legibility" of a keeper's bubble):
//   start    every line of the start page against the painted pixels round its letters, on every page, by day, by night and
//            in snow, on the opening night sky and as one page gives way to another (tools/startwords.mjs)
//   dark     dark letters, which only ever stand on something light, never carry the dark shadow made for light ones: the
//            drawer itself (src/gfx/font.js text), and nobody asking it for one
import { execSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
import { F, ROOT } from './lib.mjs';
const NAME = 'words that can be read', walk = d => fs.readdirSync(path.join(ROOT, d), {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : /\.js$/.test(e.name) ? [d + '/' + e.name] : []);
export function start(was){ const L = execSync('node tools/startwords.mjs' + (was ? ' --was' : ''), {cwd: ROOT, encoding: 'utf8'}).split('\n').filter(l => l[0] === '{').map(l => JSON.parse(l)), end = L.pop(), out = [];
  if (!end || !(end.done > (was ? 10 : 500))) return [F('error', NAME, `Only ${end && end.done} readings of the start page's lines were taken.`, 'tools/startwords.mjs')];
  const seen = new Set(); for (const q of L){ if (seen.has(q.line)) continue; seen.add(q.line); out.push(F('error', NAME, `"${q.line}" on the start page stands ${q.v} to 1 against what is behind it (${q.where}): ${q.floor} wanted.`, 'src/view/startpage.js', 'Write it with rimmed (src/gfx/bigtext.js).')); }
  if (!out.length) out.push(F('info', NAME, `${end.done} readings of the start page's lines: all stand clear of what is behind them.`, 'src/view/startpage.js')); return out; }
/* a line's arguments, from the bracket on */
const args = (s, i) => { let d = 1, j = i; while (j < s.length && d){ d += '([{'.includes(s[j]) ? 1 : ')]}'.includes(s[j]) ? -1 : 0; j++; } return s.slice(i, j - 1); };
export async function dark(draw){ const out = [], {text, darkInk} = await import('../../src/gfx/font.js'), T = draw || text;
  const cols = c => { const seen = new Set(), g = {fillStyle: '', globalAlpha: 1, fillRect(){ seen.add(this.fillStyle); }}; T(g, 'Evening', 0, 0, c, 'left'); return [...seen]; };
  const src = draw ? [] : walk('src').map(p => [p, fs.readFileSync(path.join(ROOT, p), 'utf8')]), inks = new Set(['#3a2a1e', '#121018']); let n = 0;
  for (const [p, s] of src) for (const m of s.matchAll(/(?<![\w.])(T|text|big|doubled)\((?=\w{1,2}, )/g)){ const a = args(s, m.index + m[0].length), hex = a.match(/#[0-9a-f]{6}\b/gi) || [], at = p + ':' + s.slice(0, m.index).split('\n').length; n++;
    const own = hex.filter(h => darkInk(h)); if (!own.length) continue; const asked = /'(#[0-9a-f]{6})'\s*$|shadow:/i.test(a) && hex.length > 1;
    if (m[1] === 'big' || m[1] === 'doubled'){ if (!/shadow:/.test(a)) out.push(F('error', NAME, `Dark large letters with a dark shadow: ${own[0]}.`, at)); }
    else if (asked && hex.slice(0, -1).some(h => darkInk(h)) && darkInk(hex[hex.length - 1])) out.push(F('error', NAME, `Dark letters (${own[0]}) asked for with a dark shadow: they smear.`, at, 'Leave the shadow out.')); else if (!asked) own.forEach(h => inks.add(h)); }
  for (const c of inks) if (cols(c).length !== 1) out.push(F('error', NAME, `Dark letters (${c}) are drawn with a dark shadow under them: they smear on a light bubble.`, 'src/gfx/font.js'));
  if (!draw && cols('#e8e2f2').length !== 2) out.push(F('error', NAME, 'Light letters have lost their shadow.', 'src/gfx/font.js'));
  if (!draw && n < 800) out.push(F('error', NAME, `Only ${n} written lines were found in the source.`, 'tools/police/words441.mjs'));
  if (!out.length) out.push(F('info', NAME, `${n} written lines read; ${inks.size} dark inks, none with a dark shadow.`, 'src/gfx/font.js')); return out; }
/* the canaries: the start page's lines without their edge; a drawer that shadows whatever it writes */
export const startCanary = () => start(true).some(q => q.sev === 'error' && /A GUILD/.test(q.text));
export const darkCanary = async () => (await dark((g, s, x, y, c) => { g.fillStyle = 'rgba(8,4,2,.9)'; g.fillRect(0, 1, 1, 1); g.fillStyle = c; g.fillRect(0, 0, 1, 1); })).some(q => q.sev === 'error');
