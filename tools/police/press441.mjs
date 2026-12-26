// A press lights the button and nothing past its edges (the user, 27 Dec, of a dialog's CANCEL: "can we avoid these glowing
// boxes"). The game's own cards, tabs, chips, foot bar and bottom bar are drawn on a small canvas in a process of its own,
// every one of their tap areas is pressed, and what changed is read: every pixel must lie on a plate drawn there, or be a
// bright word's of a row that has none; a page that changes under the finger keeps nothing lit. And a finishing touch's name
// inside a sentence begins with a small letter ("Order A hiring board for the Tavern?", the same photo).
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { F as LF } from './lib.mjs';
const ME = fileURLToPath(import.meta.url), ROOT = path.resolve(path.dirname(ME), '../..');
const F = (sev, msg, file) => LF(sev, 'a press lights the button alone', msg, file);
const W = 402, H = 500, SEEN = 9;      /* (a change of this much over the three colours is seen) */

async function child(was){ await import('./canvaslite.mjs'); globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || (() => 0);
  const T = await import('../../src/view/tapfeel.js'), { Hud } = await import('../../src/view/hud.js'), { askCard, askFirst } = await import('../../src/view/askfirst.js'), { chip } = await import('../../src/view/header.js'), { text } = await import('../../src/gfx/font.js');
  const hud = () => { const h = Object.create(Hud.prototype); Object.assign(h, {hits: [], mode: 'realm', _modal: {k: 'realm'}, waits: () => [], thumb: () => 34, bottom: 20, guild: {stash: []}}); return h; };
  const scenes = {
    'a dialog': (h, g) => { if (!h.ask) askFirst(h, {title: 'Order a hiring board for the Tavern?', lines: ['30,000 gold is spent now; it is up in about 6 days.'], yes: 'ORDER IT', act(){}}); askCard(h, g, W, H, 60); },
    'a sheet\'s foot': (h, g) => h.sheetFoot(g, W, 420, h.modal),
    'a sheet\'s foot with its act': (h, g) => { h.footAct = {label: 'SEND', fn(){}}; h.sheetFoot(g, W, 420, h.modal); },
    'a row of tabs': (h, g) => h.tabs(g, 16, 80, 360, [['a', 'WORK'], ['b', 'MAKE'], ['c', 'THE FORGE']], 'a', () => {}),
    'a chip': (h, g) => chip(h, g, 60, 120, 'CHANGE', () => h.n++),
    'the bottom bar': (h, g) => { h.drawNav(g, W, H, H - 60); h.hits.push(...h.navHits); },
    'a row of words': (h, g) => { g.fillStyle = '#252a32'; g.fillRect(16, 200, 360, 34); text(g, 'Brynja Stormhald', 24, 212, '#e6e8ec'); h.hits.push({x: 16, y: 200, w: 360, h: 34, fn(){}}); } };
  const out = [];
  for (const [name, draw] of Object.entries(scenes)){ const h = hud(), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const frame = () => { g.fillStyle = '#1c2026'; g.fillRect(0, 0, W, H); h.hits = []; draw(h, g); };
    globalThis.__IQ_PLATES = null; frame(); const n = h.hits.filter(q => q.fn && !q.bg).length; let pressed = 0, over = 0, lit = 0, dead = 0, left = 0;
    for (let i = 0; i < n; i++){ const q = h.hits.filter(z => z.fn && !z.bg)[i]; T.FEEL.press = null; T.feelDown(h, q.x + q.w/2, q.y + q.h/2, W, H*4, 1); if (!T.FEEL.press) continue; pressed++;
      frame(); const L = globalThis.__IQ_PLATES.slice(), P = T.FEEL.press, base = g.getImageData(0, 0, W, H).data.slice(); if (was) globalThis.__IQ_PLATES.push(Object.assign({g}, P.hit)); T.drawFeel(h, g, W, H); const now = g.getImageData(0, 0, W, H).data; let some = 0;
      const mine = L.filter(o => o.w*o.h < .5*W*H && o.x + 1 >= P.hit.x - 4 && o.x + o.w <= P.hit.x + P.hit.w + 5);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const o = (y*W + x)*4, d = Math.abs(now[o] - base[o]) + Math.abs(now[o + 1] - base[o + 1]) + Math.abs(now[o + 2] - base[o + 2]); if (d <= SEEN) continue; some++;
        if (base[o] + base[o + 1] + base[o + 2] > 300 && x >= P.hit.x && x < P.hit.x + P.hit.w && y >= P.hit.y && y < P.hit.y + P.hit.h) continue;      /* (a word) */
        if (!mine.some(m => x >= Math.floor(m.x) && x < Math.ceil(m.x + m.w) && y >= Math.floor(m.y) && y < Math.ceil(m.y + m.h))) over++; }
      if (some) lit++; else dead++;
      /* the page changes under the finger, still down: another sheet whose buttons stand in the same place */
      frame(); const page = h._modal; if (!was) h._modal = {k: 'realm'}; T.FEEL.press = P; T.drawFeel(h, g, W, H); if (T.FEEL.press) left++; h._modal = page; }
    out.push({name, pressed, lit, dead, over, left}); }
  console.log(JSON.stringify(out)); }
if (process.argv[1] === ME && process.argv[2] === '--child') await child(process.argv[3] === '--was');

const run = was => JSON.parse(execFileSync(process.execPath, [ME, '--child', ...(was ? ['--was'] : [])], {cwd: ROOT, encoding: 'utf8', timeout: 120000}).trim().split('\n').pop());
function judge(R){ const out = [];
  for (const q of R){ if (!q.pressed || q.dead) out.push(F('error', `${q.name}: ${q.pressed ? q.dead + ' of ' + q.pressed + ' presses light' : 'nothing can be pressed; a press lights'} nothing.`, 'src/view/tapfeel.js'));
    if (q.over) out.push(F('error', `${q.name}: a press lights ${q.over} pixels past the button's edges.`, 'src/view/tapfeel.js plateOf')); if (q.left) out.push(F('error', `${q.name}: ${q.left} presses stay lit after the page changed under the finger.`, 'src/view/tapfeel.js drawPress')); }
  return out; }
/* a touch's name after a small letter and a space, as it is written */
const bigName = s => (s.match(/[a-z,] \$\{F\.name\}|Order \$\{F\.name\}/g) || []).length;
export function check(){ let R; try { R = run(); } catch (e){ return [F('error', 'The presses did not run: ' + String(e.message).slice(0, 300))]; } const out = judge(R);
  for (const f of ['src/view/hud.js', 'src/sim/livery.js']) if (bigName(fs.readFileSync(path.join(ROOT, f), 'utf8'))) out.push(F('error', 'A finishing touch\'s name stands inside a sentence with a capital (livery.js lowerA).', f));
  if (!out.length) out.push(F('info', `${R.reduce((a, q) => a + q.pressed, 0)} buttons, tabs, chips and rows pressed on ${R.length} pieces of the game's own interface: each lit within its edges, none left lit.`)); return out; }
/* the whole tap area lit, as it was, and a light left on a new page must each be caught */
export function canary(){ const R = run(true), D = R.find(q => q.name === 'a dialog'); if (!D.over) return 'a light past a dialog\'s button is not seen'; if (!R.some(q => q.left)) return 'a light left after the page changed is not seen';
  if (!bigName('title: `Order ${F.name} for`')) return 'a capital inside a sentence is not seen'; return judge(R).length ? true : 'nothing is failed'; }
if (process.argv[1] === ME && process.argv[2] !== '--child') console.log(run(process.argv[2] === '--was'), check(), canary());
