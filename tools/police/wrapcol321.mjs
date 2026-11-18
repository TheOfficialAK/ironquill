// A wrapped line keeps its colour (iq-m5-321; the user, 18 Nov, on SINCE YOU LEFT's haul rows: "those text that line broken
// becomes a different text colour"). Static: in the view's code, the lines of a wrapped text (L = wrap(...)) painted with a
// colour chosen by the line's index (`i === 0 ? A : B`, `i ? A : B`, `i > 0 ? ...` inside L.forEach((l, i) => ...)) change
// colour wherever the text happens to break; a text of two colours is painted by where its characters lie
// (view/hud.js splitLines). Only numbers keep their own tint (gfx/legible.js). The canary: a snippet with the fault.
import { F, srcFiles, read } from './lib.mjs';

/* the faults in one file's source: [line, text] */
export function wrapColourFaults(src){ const out = [], wrapped = new Set();
  for (const m of src.matchAll(/\b([A-Za-z_$][\w$]*)\s*=\s*wrap\(/g)) wrapped.add(m[1]);
  for (const m of src.matchAll(/\b([A-Za-z_$][\w$]*)\.forEach\(\(\s*[A-Za-z_$][\w$]*\s*,\s*([A-Za-z_$][\w$]*)\s*\)\s*=>([^\n]*)/g)){
    const [, list, idx, body] = m; if (!wrapped.has(list)) continue;
    const re = new RegExp(`\\b${idx}\\s*(===|!==|==|>|<|>=|<=)\\s*\\d+\\s*\\?|\\b${idx}\\s*\\?\\s*[^:]*:`), seg = body.split(/;|\)\s*\)/)[0];
    if (re.test(body) && /\b(T|text|fillText)\(/.test(body)){ const line = src.slice(0, m.index).split('\n').length; out.push([line, m[0].slice(0, 120)]); } }
  return out; }

export async function staticCheck(){ const out = [];
  for (const f of srcFiles('src/view')) for (const [line, t] of wrapColourFaults(read(f))) out.push(F('error', 'ui', `A wrapped text is coloured by its line's index, so its colour changes where it breaks: "${t}"`, `${f}:${line}`, 'Paint it by where its characters lie (view/hud.js splitLines).'));
  return out; }

/* the canary: the haul row as it was before iq-m5-321 must be caught */
export function canary(){ const bad = "const L = wrap(`${r.name}: ${r.line}`, w - 50); L.forEach((l, i) => T(g, l, x + 32, by + i*10, i === 0 ? RCOL[r.it.rar] : r.col));";
  return wrapColourFaults(bad).length > 0; }

if (import.meta.url === `file://${process.argv[1]}`){ const r = await staticCheck(); console.log(r.length ? r.map(x => `${x.where} ${x.text}`).join('\n') : 'clean'); console.log('canary', canary() ? 'alive' : 'BLIND'); }
