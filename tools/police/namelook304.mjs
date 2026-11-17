// Checks for iq-m5-304, the Armoury Plan's G8, the name is the look (docs/designs/gear-design.html section 6):
//   data   every word a lower piece's name can carry (sim/items.js ADJ and OF) has its look; each look changes a test
//          sprite's pixels and never paints pure black; makers' marks, the guild's device, scuffs, tempering and gems
//          change it too; with no canvas (node) a piece keeps its base sprite; the card's words for every look; a rolled
//          legendary's line ("a longsword with Riposte"); the tips with a HOW and the handbook page
import './honest.mjs';
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const A = 'names and looks', at = 'src/view/namelook.js';

/* a small test sprite: a grey blade with a gold guard and a dark grip, on transparent */
function sprite(){ const w = 10, h = 20, px = new Uint8ClampedArray(w*h*4);
  for (let y = 1; y < 19; y++) for (let x = 3; x < 7; x++){ const i = (y*w + x)*4, c = y < 12 ? [150 + (x - 3)*20, 154 + (x - 3)*20, 166 + (x - 3)*18] : y < 14 ? [210, 170, 70] : [70, 50, 40]; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255; }
  return {px, w, h}; }
export async function data(){
  await imp('src/sim/guild.js');
  const out = [], NL = await imp(at), NM = await imp('src/sim/naming.js'), I = await imp('src/sim/items.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  const src = read('src/sim/items.js'), ADJ = JSON.parse(src.match(/const ADJ = (\{[^\n]*\});/)[1].replace(/'/g, '"').replace(/(\w+):/g, '"$1":').replace(/\\"/g, '\'').replace(/"s /g, '\'s ')), OF = JSON.parse(src.match(/const OF = (\[[^\n]*\]);/)[1].replace(/'/g, '"'));
  const parts = [];
  for (const [rar, L] of Object.entries(ADJ)) for (const w of L){ const p = NL.lookParts({rar, name: `${w} Longsword`, kind: 'sword', slot: 'weapon'}); if (!p.length) out.push(F('error', A, `"${w}" in a ${rar} piece's name is not drawn.`, at)); else parts.push(p[0]);
    if (!NL.lookWords({rar, name: `${w} Longsword`, kind: 'sword', slot: 'weapon'})) out.push(F('error', A, `The card has no words for the look of "${w}".`, at + ' WORDS')); }
  for (const w of OF){ const p = NL.lookParts({rar: 'epi', name: `Longsword of ${w}`, kind: 'sword', slot: 'weapon'}); if (!p.length) out.push(F('error', A, `The house "${w}" has no device.`, at + ' HOUSE')); else parts.push(p[0]); }
  NL.NAMELOOK.guild = ['#e8b04a', '#1e2a5a']; parts.push('kg', 'km', 'dg', 's', 't3', 'gruby');
  for (const p of parts){ const S = sprite(), before = S.px.slice(); NL.paint(S.px, S.w, S.h, [p], 77);
    let changed = 0, black = 0; for (let i = 0; i < S.px.length; i += 4){ if (S.px[i] !== before[i] || S.px[i + 1] !== before[i + 1] || S.px[i + 2] !== before[i + 2] || S.px[i + 3] !== before[i + 3]) changed++; if (S.px[i + 3] > 0 && S.px[i] + S.px[i + 1] + S.px[i + 2] === 0) black++; }
    if (!changed) out.push(F('error', A, `The look "${p}" changed no pixel of a test blade.`, at + ' paint'));
    if (black) out.push(F('error', A, `The look "${p}" painted pure black (${black} pixels): darks are coloured, never black.`, at + ' paint')); }
  const it = {rar: 'rar', name: 'Ashen Longsword', kind: 'sword', slot: 'weapon'}; if (NL.looked('ic_sword_long_rar', it) !== 'ic_sword_long_rar') out.push(F('error', A, 'With no canvas a piece did not keep its base sprite.', at + ' derive'));
  { const r = (await imp('src/sim/rng.js')).rng(3042); let n = 0; for (let i = 0; i < 40 && !n; i++){ const q = I.makeItem(r, 60, 0, 'leg'); if (!q.pw) continue; q.bn = q.name; q.dn = true; const w = NM.rolledWhat(q); if (!w || !/^an? [a-z ]+ with /.test(w)) out.push(F('error', A, `A named legendary's line reads "${w}".`, 'src/sim/naming.js rolledWhat')); n++; } }
  for (const k of ['nameLook', 'makerMark', 'shieldDevice', 'rolledName', 'oneOfAKind']){ const t = TP.tipOf(k); if (!t || !t.how || !t.page) out.push(F('error', A, `The tip "${k}" is missing, or its HOW or page.`, 'src/sim/naming.js')); }
  if (!HB.HANDBOOK.some(p => p.id === 'marks')) out.push(F('error', A, 'No handbook page for names, marks and wear.', 'src/view/handbook.js'));
  if (!out.length) out.push(F('info', A, `${parts.length} looks from names and marks, each drawn on a test blade and none black; the card's words and a named legendary's line; tips and the page.`, at));
  return out;
}
