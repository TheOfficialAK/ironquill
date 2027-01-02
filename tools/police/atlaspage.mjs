// The atlas's two pages (the Armoury Plan's G21: the first page is at its canvas's cap). A sprite whose META entry carries
// a seventh number 1 lies on assets/atlas2.png, every other on assets/atlas.png; one loader (src/gfx/draw.js pageImg).
// Held here: every entry names a page that exists, lies inside it (a page shorter than its entries is a stale
// copy, iq-m5-344b: the loader fetches it afresh, src/gfx/draw.js loadPage), does not overlap another on the same page, and reads
// back pixels from its own page (not blank there); no sprite is ever lost (the two pages together never fall below the 9,658 the first page
// held when the second came, 30 Nov; a sprite drawn again may move to the second page); and nothing in src/ draws straight from the first
// page's image without asking pageImg. Canary: a sprite flagged onto the second page whose pixels lie only on the first.
import fs from 'fs';
import path from 'path';
import { F, ROOT } from './lib.mjs';
import { png } from './audit116.mjs';
const A = 'the atlas\'s pages';
export const FIRST_FLOOR = 9658;
const pageOf = v => v.length > 6 && v[6] === 3 ? 3 : v.length > 6 && v[6] === 1 ? 2 : 1;
export function loadPages(root = ROOT){
  const P = {1: png(root + '/assets/atlas.png')}, f2 = root + '/assets/atlas2.png'; if (fs.existsSync(f2)) P[2] = png(f2); const f3 = root + '/assets/legend.png'; if (fs.existsSync(f3)) P[3] = png(f3); return P; }
/* the pure check: META against the decoded pages */
export function checkPages(META, P, at = 'src/gfx/atlas-meta.js'){
  const out = [], by = {1: [], 2: [], 3: []};
  for (const [n, v] of Object.entries(META)){
    if (v.length > 6 && v[6] !== 1 && v[6] !== 3){ out.push(F('error', A, `${n} names page ${v[6]}: only 1 (the second page), 3 (the legendary dungeons') or nothing (the first) is read.`, at)); continue; }
    const pg = pageOf(v), I = P[pg]; if (!I){ out.push(F('error', A, `${n} lies on page ${pg}, which has no image.`, at)); continue; }
    const [x, y, w, h] = v; if (x < 0 || y < 0 || x + w > I.W || y + h > I.H){ out.push(F('error', A, `${n} lies outside page ${pg} (${x},${y} ${w}x${h} on ${I.W}x${I.H})${y + h > I.H ? ': the page is shorter than its entries, a stale copy' : ''}.`, at)); continue; }
    let lit = 0; for (let yy = y; yy < y + h && !lit; yy++) for (let xx = x; xx < x + w; xx++) if (I.alpha(xx, yy)){ lit = 1; break; }
    if (!lit) out.push(F('error', A, `${n} reads back blank from page ${pg}: its pixels are not on the page it names.`, at));
    by[pg].push([x, y, w, h, n]); }
  for (const pg of [1, 2, 3]){ const L = by[pg].sort((a, b) => a[1] - b[1]); let bad = 0;
    for (let i = 0; i < L.length && bad < 5; i++){ const a = L[i];
      for (let j = i + 1; j < L.length && L[j][1] < a[1] + a[3]; j++){ const b = L[j];
        if (b[0] < a[0] + a[2] && a[0] < b[0] + b[2]){ out.push(F('error', A, `${a[4]} and ${b[4]} overlap on page ${pg}.`, at)); bad++; break; } } } }
  if (by[1].length + by[2].length < FIRST_FLOOR) out.push(F('error', A, `The two pages hold ${by[1].length + by[2].length} sprites, fewer than the ${FIRST_FLOOR} the first page had: a sprite was lost.`, at));      /* (a sprite may move to the second page when it is drawn again, as the old shields' backs did, offbacks23; none is ever lost) */
  return {out, n1: by[1].length, n2: by[2].length}; }
function srcFiles(d){ const r = []; for (const e of fs.readdirSync(d, {withFileTypes: true})){ const p = path.join(d, e.name); if (e.isDirectory()) r.push(...srcFiles(p)); else if (p.endsWith('.js')) r.push(p); } return r; }
export async function data(){
  const { META } = await import(new URL('../../src/gfx/atlas-meta.js', import.meta.url)), { out, n1, n2 } = checkPages(META, loadPages());
  for (const f of srcFiles(ROOT + '/src')){ const s = fs.readFileSync(f, 'utf8'); if (/drawImage\(\s*atlas\s*,/.test(s)) out.push(F('error', A, 'draws straight from the first page\'s image: a sprite on the second page would be read from the wrong page (use pageImg).', path.relative(ROOT, f))); }
  const sw = fs.readFileSync(ROOT + '/sw.js', 'utf8'); if (!sw.includes("'assets/atlas2.png'")) out.push(F('error', A, 'The second page is not in the offline shell.', 'sw.js SHELL'));
  if (!out.length) out.push(F('info', A, `${n1} sprites on the first page, ${n2} on the second; each reads back from its own page.`, 'src/gfx/atlas-meta.js'));
  return out; }
/* the canary: a real sprite's place flagged onto the second page, where nothing lies there; must be caught */
export async function canary(){
  const { META } = await import(new URL('../../src/gfx/atlas-meta.js', import.meta.url)), P = loadPages();
  const P2 = {1: P[1], 2: {W: P[1].W, H: P[1].H, alpha: () => 0}}, n = Object.keys(META).find(k => pageOf(META[k]) === 1);
  const bad = Object.assign({}, META, {[n]: META[n].slice(0, 6).concat([1])}), { out } = checkPages(bad, P2);
  const short = {1: Object.assign({}, P[1], {H: P[1].H - 8}), 2: P[2] || P2[2]}, stale = checkPages(META, short).out.some(f => f.sev === 'error' && /stale copy/.test(f.text));      /* a page cut short (iq-m5-344b) */
  if (!stale) return [F('error', 'canary', `the atlas's pages: a page shorter than its entries was not caught.`, 'tools/police/atlaspage.mjs')];
  return out.some(f => f.sev === 'error' && /reads back blank/.test(f.text)) ? [] : [F('error', 'canary', `the atlas's pages: a sprite flagged onto the second page with no pixels there was not caught.`, 'tools/police/atlaspage.mjs')]; }
