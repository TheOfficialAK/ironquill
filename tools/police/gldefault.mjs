/* GPU drawing by default (the user, 15 Dec: "WebGL, if it works, it should be the default"): gfx/glbatch.js glChoice picks the
   graphics chip unless the player chose Classic (Settings or ?gl=0) or this device's chip failed twice before; a GPU pick in
   Settings (or ?gl=1) is tried whatever came before. main.js falls back to Classic for the session when the self-test fails,
   the chip's context is lost, a frame fails on the chip or the chip reports an error, and remembers each failure.
   The browser half (GPU chosen with no word from the player, then Classic taking over when the chip is lost) is in
   tools/sceneframe.cjs's GPU run. Run on its own: node tools/police/gldefault.mjs */
import { F, read } from './lib.mjs';
import { setupFail } from './honest.mjs';

export async function data(){
  const out = [], A = 'GPU by default', G = 'src/gfx/glbatch.js';
  let C; try { C = await import('../../src/gfx/glbatch.js'); } catch (e){ return [setupFail(A, `${G} would not load: ${e.message}`)]; }
  if (typeof C.glChoice !== 'function') return [setupFail(A, `${G} has no glChoice`)];
  const cases = [[{}, true, 'a new player, nothing chosen'], [{fails: 1}, true, 'one failure before'], [{q: '?gl=0'}, false, '?gl=0'], [{pref: 'classic'}, false, 'Classic chosen in Settings'],
    [{fails: 2}, false, 'the chip failed twice before'], [{fails: 3, pref: 'gpu'}, true, 'GPU picked in Settings after failures'], [{q: '?dev=1&gl=1', fails: 9}, true, '?gl=1'], [{pref: 'gpu', q: '?gl=0'}, false, '?gl=0 over a GPU pick']];
  for (const [o, want, what] of cases){ const r = C.glChoice(o); if (!r || r.want !== want) out.push(F('error', A, `${what}: the game would ${r && r.want ? 'try the graphics chip' : 'draw in Classic'}, not ${want ? 'the chip' : 'Classic'}`, G, 'glChoice: the chip by default; Classic on the player\'s pick, ?gl=0 or two failures; GPU picked tried always')); }
  const M = read('src/main.js'), H = read('src/view/hud.js');
  const need = [[/glChoice\(\{q: location\.search, pref: lsGet\('ironquill\.drawing'\), fails:/, 'main.js asks glChoice with the player\'s pick and the failures'],
    [/webglcontextlost[^\n]*toClassic\(/, 'a lost context sends the game to Classic'], [/function toClassic\([^)]*\)\{[^\n]*glFail\(\)/, 'every fall to Classic is remembered (glFail)'],
    [/GL\.on && \/gfx\\\/glbatch\\\.js\/\.test[^\n]*toClassic\(/, 'a frame failing on the chip sends the game to Classic'], [/getError\(\)[^\n]*toClassic\(/, 'an error the chip reports sends the game to Classic']];
  for (const [re, what] of need) if (!re.test(M)) out.push(F('error', A, `src/main.js: ${what} — not found`, 'src/main.js', 'keep the fallback wired (gfx/glbatch.js glChoice, toClassic)'));
  if (/bufferSubData\(/.test(read(G).replace(/\/\*[\s\S]*?\*\//g, ''))) out.push(F('error', A, 'a draw\'s corners are written over a buffer the last draw still uses', G, 'Chip.flush: a small store of its own each draw (gl.bufferData); Apple\'s engine copies the whole old one otherwise, and the hall on an iPhone waits on it'));
  /* the lists shared (425): in a full hall nearly every change of blend or smoothing was a list of its own to the chip, some 400 a frame against 100 */
  for (const [re, what] of [[/blend === 1 && \(this\.side \|\| !this\.fb \|\| this\.fb\.solid\)[^\n]*this\.K = 8192/, 'an added picture on the screen breaks the list again'], [/bindSampler\(3, this\.lin\)/, 'a smoothed picture breaks the list again'], [/again \|\| s\.layer < 0\) this\.flush/, 'a new picture breaks the list again']]) if (!re.test(read(G))) out.push(F('error', A, what, G, 'Chip.use and Chip.put: one list for the pictures of the shared pages'));
  if (!/g\.aside && g\.aside\(/.test(read('src/view/gearart.js'))) out.push(F('error', A, 'a glow behind the body turns the chip from the screen to a picture of its own and back', 'src/view/gearart.js', 'behind(): BatchContext.aside, the frame\'s glows made together'));
  if (!/cur = localStorage\.getItem\('ironquill\.drawing'\) === 'classic' \? '0' : '1'/.test(H)) out.push(F('error', A, 'SETTINGS does not show GPU as the default drawing', 'src/view/hud.js', 'DRAWING: GPU unless the player chose CLASSIC'));
  if (!/\['1', 'GPU', 'drawing'\], \['0', 'CLASSIC', 'drawing'\]/.test(H)) out.push(F('error', A, 'SETTINGS has no GPU and CLASSIC choice', 'src/view/hud.js', 'DRAWING: GPU and CLASSIC, the player can always force Classic'));
  return out; }

if (import.meta.url === `file://${process.argv[1]}`) data().then(r => { for (const f of r) console.log(f.level || f[0], f.msg || JSON.stringify(f)); console.log(r.length ? 'FAIL' : 'pass'); });
