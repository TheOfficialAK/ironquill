// Big text stays crisp (433; the user, 25 Dec, of the item page: "the bolded text looks a touch weird, ensure the planned
// builds account for it"). Large lines come only from src/gfx/bigtext.js, whose letters are whole pixels:
//   source   nothing else in src/ types with the browser's fonts or writes a line under a scale
//   letters  every letter there is, on whole pixels, painted once and laid in one call; no line of a name reaches the next,
//            and every name of an item, a place or a master fits the narrowest card
import fs from 'node:fs'; import path from 'node:path';
import { F, ROOT } from './lib.mjs';
const NAME = 'big text', imp = p => import(new URL('../../' + p, import.meta.url));
const PLUMBING = new Set(['src/gfx/glbatch.js', 'src/view/stillframe.js', 'src/view/frameguard.js']);      // (canvases that pass every call on)
const walk = d => fs.readdirSync(path.join(ROOT, d), {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : /\.js$/.test(e.name) ? [d + '/' + e.name] : []);
const bare = s => s.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const HOW = 'Write it with big or doubled (src/gfx/bigtext.js).';
export function scan(p, src){ const out = [], t = bare(src), at = i => p + ':' + t.slice(0, i).split('\n').length;
  for (const m of t.matchAll(/\.(fillText|strokeText)\(|\.font\s*=[^=]/g)) out.push(F('error', NAME, `Text typed with the browser's own font (${m[0].trim()}): its strokes fall between pixels on the phone.`, at(m.index), HOW));
  for (const m of t.matchAll(/\.scale\(/g)){ const end = t.indexOf('.restore(', m.index), seg = t.slice(m.index, Math.min(end < 0 ? t.length : end, m.index + 600)), w = /\b(T|text)\(\s*\w+\s*,/.exec(seg);
    if (w) out.push(F('error', NAME, 'A line written under a scale: a drawer of large text of its own.', at(m.index + w.index), HOW)); }
  return out; }
export const source = () => walk('src').filter(p => !PLUMBING.has(p)).flatMap(p => scan(p, fs.readFileSync(path.join(ROOT, p), 'utf8')));

export async function letters(){ const out = [], err = t => out.push(F('error', NAME, t, 'src/gfx/bigtext.js'));
  const calls = [], had = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const ctx = {fillStyle: '', fillRect: (...a) => calls.push(['fillRect', ...a]), drawImage: (...a) => calls.push(['drawImage', ...a])};
  globalThis.document = {createElement: () => ({width: 0, height: 0, getContext: () => ctx})};
  try {
    const B = await imp('src/gfx/bigtext.js'), Fo = await imp('src/gfx/font.js'); await imp('src/sim/guild.js');
    const RE = await imp('src/sim/realm.js'), IT = await imp('src/sim/items.js'), SD = await imp('src/sim/setdata.js'), MO = await imp('src/sim/monsters.js'), Rg = await imp('src/sim/rng.js');
    const Q = Fo.glyphOf('?'); for (let c = 32; c < 0x2200; c++){ const ch = String.fromCharCode(c); if (Fo.glyphOf(ch) !== Q && !B.BIG_CHARS.includes(ch)) err(`The big letters have no "${ch}", which the small ones have.`); }
    const all = B.BIG_CHARS.join('');
    for (const [name, draw, h] of [['big', () => B.big(ctx, all, 10.4, 7.6, '#fff', 'center'), B.BIG_LINE], ['doubled', () => B.doubled(ctx, all, 10.4, 7.6, '#fff', 'center'), 99]]){
      calls.length = 0; draw(); const paint = calls.filter(c => c[0] === 'fillRect'); if (!paint.length || calls.some(c => c.slice(1).some(v => typeof v === 'number' && !Number.isInteger(v)))) err(`${name} paints off the whole pixels, or nothing.`);
      const low = Math.max(...paint.map(c => c[2] + c[4])); if (low >= h) err(`${name}'s tails and shadow reach ${low} px down: into the next line, ${h} px on.`);
      calls.length = 0; draw(); if (calls.length !== 1 || calls[0][0] !== 'drawImage') err(`${name} takes ${calls.length} calls to lay a line already painted, not one.`); }
    const names = new Set(), r = Rg.rng(433); for (const id of SD.SET_IDS) for (const p of SD.SETS[id].pieces) names.add(p[1]);
    for (let i = 0; i < 3000; i++) names.add(IT.makeItem(r, 60, 5, ['rar', 'epi', 'leg', 'anc'][i % 4]).name);
    for (const s of RE.SITES){ names.add(s.name); names.add((MO.bossNameOf(s, 'boss') || '').replace(/^The /, '') + ' falls'); }
    const W = 210;      // (a name beside its picture on the narrowest screen, 320 units)
    for (const n of names){ for (const ch of n) if (!all.includes(ch)) err(`"${n}" has a "${ch}" the big letters lack.`); const L = B.bigWrap(n, W); if (L.some(l => B.bigWidth(l) > W)) err(`"${n}" runs past ${W} px.`); if (L.length > 2) err(`"${n}" takes ${L.length} lines.`); }
    out.push(F('info', NAME, `${names.size} names written large: all fit in two lines.`, 'src/gfx/bigtext.js'));
  } finally { if (had) Object.defineProperty(globalThis, 'document', had); else delete globalThis.document; }
  return out; }
/* the two old ways back, and a sprite drawn under a scale, which is no text */
export const canary = () => scan('x.js', "q.font = '20px Jersey'; q.fillText(s, 1, 1);").length === 2 && scan('x.js', 'g.save(); g.scale(2, 2); T(g, s, 0, 0, col); g.restore();').length === 1 && !scan('x.js', "g.scale(2, 2); blit(g, 'a', 0, 0); g.restore(); T(g, s, 0, 0);").length;
