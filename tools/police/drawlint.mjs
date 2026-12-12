// Drawing lint (iq-m5-405; the user, 12 Dec: "make it so the game constantly checks that this doesn't happen ever again",
// after a dungeon fight drew 9,401 calls a frame on his iPhone). Two patterns made most of the frame's cost found that day,
// and new code may not add more of them:
//   - a canvas made where it is not kept: document.createElement('canvas') or new OffscreenCanvas on a line that does not
//     keep it (x || (x = ...), ||=, ??=, a Map's set, a cache, an LRU, made once): a canvas made each frame is work, garbage
//     and canvas memory a phone does not have (the frame guard counts them as they are played, view/frameguard.js);
//   - drawing a pixel at a time in a loop: a loop on the line with fillRect(..., 1, 1), or a fillStyle set from a template
//     inside a loop, where the batched path (one Path2D a colour, filled once: view/weather.js drawSky, iq-m5-404) exists.
// Each file's count is held against its baseline (tools/police/drawlint.json, written as the code stood on 12 Dec): a file
// with more fails; one with fewer is noted so the baseline can come down. A pattern that is right where it is (made once
// and kept on a line the test cannot read, a loop that runs once a bake and never a frame) carries a comment with
// "(drawlint: ...)" saying why, and is not counted.
// Usage: node tools/police/drawlint.mjs [--write]   (--write: the baseline set to the code as it stands)
import fs from 'fs';
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { walkDir } from './deps.mjs';

const BASE = path.join(ROOT, 'tools/police/drawlint.json');
const MAKE = /document\.createElement\(\s*['"]canvas['"]\s*\)|new OffscreenCanvas\s*\(/g;
const KEPT = /if \(!|__IQ_|\|\|\s*\(|\|\|=|\?\?=|\.set\(|cache|kept|keep|lru|once|memo|pool|spare|reuse/i;
const LOOP = /\bfor\s*\(|\.forEach\(|\bwhile\s*\(/;
const PIXEL = /\.fillRect\([^()]*,\s*1\s*,\s*1\s*\)/;
const STYLE_T = /\.fillStyle\s*=\s*`/;
export function count(){ const out = {};
  for (const f of walkDir('src')){ if (!/\.js$/.test(f)) continue; const src = fs.readFileSync(path.join(ROOT, f), 'utf8'); let cv = 0, px = 0;
    for (const line of src.split('\n')){ if (/\(drawlint:/.test(line)) continue; const code = line.replace(/\/\*.*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/, '$1');
      const mk = code.match(MAKE); if (mk && !KEPT.test(code)) cv += mk.length;
      if (LOOP.test(code) && (PIXEL.test(code) || STYLE_T.test(code))) px++; }
    if (cv || px) out[f] = {canvas: cv, pixel: px}; }
  return out; }
export function check(){ const now = count(), out = []; let base = {};
  try { base = JSON.parse(fs.readFileSync(BASE, 'utf8')); } catch (e){ return [F('error', 'frames', 'The drawing lint has no baseline (tools/police/drawlint.json): run node tools/police/drawlint.mjs --write.', 'tools/police/drawlint.mjs')]; }
  const down = [];
  for (const f of new Set([...Object.keys(now), ...Object.keys(base)])){ const n = now[f] || {canvas: 0, pixel: 0}, b = base[f] || {canvas: 0, pixel: 0};
    if (n.canvas > b.canvas) out.push(F('error', 'frames', `${f} makes a canvas where it is not kept in ${n.canvas - b.canvas} more place(s) than before (${n.canvas}, baseline ${b.canvas}): a canvas made each frame costs a phone work and canvas memory. Keep it (x || (x = ...), a cache), or say why it is right with a "(drawlint: ...)" comment on the line.`, f));
    if (n.pixel > b.pixel) out.push(F('error', 'frames', `${f} draws a pixel at a time, or sets a fill from a template, inside a loop in ${n.pixel - b.pixel} more place(s) than before (${n.pixel}, baseline ${b.pixel}): batch it (one Path2D a colour, filled once, as view/weather.js drawSky), or say why it is right with a "(drawlint: ...)" comment.`, f));
    if (n.canvas < b.canvas || n.pixel < b.pixel) down.push(f); }
  if (down.length) out.push(F('info', 'frames', `The drawing lint: fewer than the baseline in ${down.join(', ')}; node tools/police/drawlint.mjs --write brings it down.`, 'tools/police/drawlint.json'));
  return out; }
/* every scene's budget is checked before a deploy: each scene the game's frame guard holds to a budget (main.js gk) has
   one (src/view/framebudget.js), and each budget is measured by a scene in the release checks (tools/sceneframe.cjs, its
   fights and its places), the full-screen page's by its page step; and the three groups are release checks */
export async function reach(){ const out = [], rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const { BUDGET } = await import(path.join(ROOT, 'src/view/framebudget.js')), SF = rd('tools/sceneframe.cjs'), MAIN = rd('src/main.js'), REG = rd('tools/police/registry.mjs');
  const gk = (MAIN.match(/const gk = ([^;]*);/) || [])[1]; if (!gk) out.push(F('error', 'frames', 'main.js no longer names the frame guard\'s scene (const gk = ...): the guard cannot hold the frame to its budget.', 'src/main.js'));
  else for (const k of new Set([...gk.matchAll(/'([a-z]+)'/g)].map(m => m[1]).filter(k => !['town', 'camp', 'bivouac', 'realm', 'run'].includes(k) || BUDGET[k] || k === 'run'))) if (k !== 'run' && !BUDGET[k]) out.push(F('error', 'frames', `The frame guard's scene "${k}" (main.js) has no budget in src/view/framebudget.js.`, 'src/view/framebudget.js'));
  const lists = [...SF.matchAll(/'((?:[a-z]+(?::[a-z]+)?(?:@[a-z]+)?,)+[a-z]+(?::[a-z]+)?(?:@[a-z]+)?)'/g)].map(m => m[1]).join(','), BK = Object.fromEntries([...((SF.match(/const BKEY = \{([^}]*)\}/) || [])[1] || '').matchAll(/(\w+): '(\w+)'/g)].map(m => [m[1], m[2]]));
  const tested = new Set(lists.split(',').map(x => x.split('@')[0].split(':')[0]).map(k => BK[k] || k)); if (/towns:south/.test(REG)) tested.add('town'); if (/BUD\.B\.sheet/.test(SF)) tested.add('sheet');
  for (const k of Object.keys(BUDGET)) if (!tested.has(k)) out.push(F('error', 'frames', `The frame budget for ${BUDGET[k].what} (${k}, src/view/framebudget.js) is not measured by any scene in the release checks (tools/sceneframe.cjs).`, 'tools/sceneframe.cjs'));
  for (const part of ["tools('scenes')", "tools('scenes', 'places')", "tools('scenes', 'towns:south')", "tools('scenes', 'towns:north')"]) if (!REG.includes(part)) out.push(F('error', 'frames', `The release checks no longer run ${part}: a scene's frames would go out unchecked.`, 'tools/police/registry.mjs'));
  return out; }
if (process.argv[1] && process.argv[1].endsWith('drawlint.mjs')){
  if (process.argv.includes('--write')){ const c = count(); fs.writeFileSync(BASE, JSON.stringify(c, null, 0).replace(/\},"/g, '},\n"') + '\n'); console.log(`baseline written: ${Object.keys(c).length} files`); }
  else { const r = check().concat(await reach()); for (const x of r) console.log(x.sev, x.text); console.log(r.some(x => x.sev === 'error') ? 'drawing lint FAIL' : 'drawing lint pass'); } }
