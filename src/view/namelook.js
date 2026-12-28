/* The name is the look (iq-m5-304, the Armoury Plan's G8; docs/designs/gear-design.html section 6). Every lower piece's
   name has a word in it the game never drew: now it is drawn, on the hero, as the icon and on the floor.
   - common, wear: Rusted (rust blooming up from the lower edge), Battered (a dent and a bent rim), Cracked (a dark seam
     and a cord binding), Old (faded dye and a patch); rarity read by shape: common patched and rusted
   - uncommon, make: Iron (plain iron), Sturdy (a thicker rim and rivets), Worn (smoothed edges), Plain (no trim),
     Militia (a town's badge in its colour); clean
   - rare, material: Ashen, Grave-iron, Bone-charm, Cinder, Sexton's, Tallow-gold, Gloam, each its own ramp, etched
   - epic, a house device: the seven "of ..." houses, each a small emblem in its own trim colour
   - and on any piece: a maker's mark (two pixels of device) on a piece made at a forge, commissioned or bought, the
     guild's banner colours on one forged at the hall (and on the Company's shields by the BANNER sheet's switch); scuffs
     while the hero's gear waits to be mended; a brighter edge for each tempering; a glint for each gem set in it.
   Every look is read from what the piece already records, never touching the sim. A look is a derived sprite: the base
   layer's pixels recoloured and marked once, painted on the painted sheet (gfx/tabletop.js paintedSheet makes room for
   them) and given a META entry `<base>~<look>`, so every drawing path (blit, spr, the rig, the backs) takes it as any
   sprite. With no room left, or no canvas (node), the base is used. */
import { MAKES, makeOf } from '../sim/makes.js';      /* the regions' makes (iq-m5-353) */
import { META, painted, pageImg } from '../gfx/draw.js';
import { SETS } from '../sim/setdata.js';      /* a whole set's colour on its wearer's shield */

export const NAMELOOK = {on: true, guild: null, device: false, company: new Set(), worn: new Set(), made: 0, failed: 0};
const WEAR = {Rusted: 'rust', Battered: 'dent', Cracked: 'crack', Old: 'fade'}, MAKE = {Iron: 'iron', Sturdy: 'sturdy', Worn: 'smooth', Plain: 'plain', Militia: 'militia'};
const MAT = {'Ashen': 'ashen', 'Grave-iron': 'grave', 'Bone-charm': 'bone', 'Cinder': 'cinder', 'Sexton\'s': 'sexton', 'Tallow-gold': 'tallow', 'Gloam': 'gloam'};
const HOUSE = {'the Pale Watch': 'watch', 'the Drowned Moon': 'moon', 'Hollowmere': 'mere', 'the Sixth Dawn': 'dawn', 'the Ashen Court': 'court', 'Quiet Bells': 'bell', 'the Low Kings': 'kings'};
/* the ramps, darkest first (hue-shifted: warm lights, cool darks; never black) */
export const RAMPS = {rust: ['#4a2a22', '#7a3e26', '#a85e32', '#c8844a'], ashen: ['#34343c', '#5e5e68', '#8e8e98', '#c4c2c8'], grave: ['#1e2430', '#323a46', '#4a5462', '#9eb0bc'],
  bone: ['#6a5e4a', '#a0937a', '#cfc3a4', '#eee4ca'], cinder: ['#1c1820', '#2e2628', '#4a3830', '#7e4c32'], sexton: ['#16141c', '#26232c', '#3c3844', '#6a6672'],
  tallow: ['#5a4824', '#94793a', '#c8a95a', '#eed894'], gloam: ['#281e3a', '#463664', '#6a589a', '#a68ecc'], iron: ['#2a2e36', '#4a505a', '#727a84', '#a8aeb6']};
/* the houses' devices: a 3 by 3 mark and its two trim colours */
export const DEVICES = {watch: ['010111111', '#d8e4f0', '#6a7a8c'], moon: ['110100110', '#8ac8e8', '#2a5a7a'], mere: ['000101010', '#7ac88a', '#2a5a3a'],
  dawn: ['101010101', '#f8d070', '#a8742a'], court: ['101111111', '#d8784a', '#6a2a1e'], bell: ['010111111', '#e0c880', '#7a6030'], kings: ['101010010', '#b08ae0', '#4a2a7a']};
const GEM_COL = {ruby: '#ff4a5a', sapphire: '#5a8aff', emerald: '#4ae08a', topaz: '#ffd04a', onyx: '#b0a0c8'};
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };

/* the look of a piece in words (the card's line) and as a key: [kind, word] parts. h: the hero it is drawn on, if any */
export function lookParts(it, who, set){ if (!it) return []; const out = [], nm = it.name || '';
  { const mk = makeOf(it); if (mk) out.push('x' + mk); }      // the region's make, under the name's own look (iq-m5-353, G18)
  if (it.rar === 'com'){ const w = Object.keys(WEAR).find(k => nm.startsWith(k + ' ')); if (w) out.push('w' + WEAR[w]); }
  if (it.rar === 'unc'){ const w = Object.keys(MAKE).find(k => nm.startsWith(k + ' ')); if (w) out.push('m' + MAKE[w]); }
  if (it.rar === 'rar'){ const w = Object.keys(MAT).find(k => nm.startsWith(k + ' ')); if (w) out.push('r' + MAT[w]); }
  if (it.rar === 'epi'){ const w = Object.keys(HOUSE).find(k => nm.endsWith(' of ' + k)); if (w) out.push('h' + HOUSE[w]); }
  if (set && it.kind === 'shield' && SETS[set]) out.push('c' + set);      // the shield of a hero in a whole set: its face in the set's colour (the user, 24 Dec), its shape, rim and device its own
  if (it.rar === 'exa') out.push('exalt');      // the epic's design in rose gold (453)
  if (it.forged) out.push(NAMELOOK.guild ? 'kg' : 'km'); else if (it.made || it.maker || it.mk) out.push('km');
  if (who && NAMELOOK.device && it.kind === 'shield' && NAMELOOK.company.has(who) && NAMELOOK.guild) out.push('dg');
  if (who && NAMELOOK.worn.has(who)) out.push('s');
  if (it.temper) out.push('t' + Math.min(5, it.temper));
  for (const q of it.sockets || []) if (q && GEM_COL[q.k]) out.push('g' + q.k);
  return out; }
export const lookKey = (it, who, set) => lookParts(it, who, set).join('.');
/* a sprite with a piece's look, or the sprite itself */
export function looked(n, it, who, set){ if (!NAMELOOK.on || !n || !META[n] || !it) return n; const k = lookKey(it, who, set); return k ? derive(n, k) : n; }

/* ---------------------------------------------------------------- the spare rows and the painting */
const R = {x: 0, y: 0, row: 0};
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
function place(w, h){ const c = painted, top = c && c.spare; if (top == null) return null; if (!R.y) R.y = top;
  if (R.x + w + 1 > c.width){ R.x = 0; R.y += R.row + 1; R.row = 0; } if (R.y + h > c.height) return null;
  const at = [R.x, R.y]; R.x += w + 1; R.row = Math.max(R.row, h); return at; }
/* the derived sprite `<n>~<key>`, painted once */
export function derive(n, k){ const d = n + '~' + k; if (META[d]) return d; if (META[d] === null) return n;
  const m = META[n], c = painted; if (!m || !c || c.spare == null || typeof c.getContext !== 'function'){ return n; }
  try { const [sx, sy, w, h] = m, at = place(w, h); if (!at){ META[d] = null; NAMELOOK.failed++; return n; }
    const q = c.getContext('2d'); let D;
    /* the base read from its own page; the derived look always lies on the painted sheet (iq-m5-418) */
    if (m[6] !== 2){ const t = document.createElement('canvas'); t.width = w; t.height = h; const tq = t.getContext('2d'); tq.drawImage(pageImg(m), sx, sy, w, h, 0, 0, w, h); D = tq.getImageData(0, 0, w, h); }
    else D = q.getImageData(sx, sy, w, h);
    paint(D.data, w, h, k.split('.'), hash(n + k), n); q.putImageData(D, at[0], at[1]);
    META[d] = [at[0], at[1], w, h, m[4], m[5], 2]; NAMELOOK.made++; return d; }
  catch (e){ META[d] = null; NAMELOOK.failed++; return n; } }
/* the pixels: each part in turn on the RGBA of the base */
export function paint(px, w, h, parts, seed, name){
  const A = i => px[i*4 + 3], idx = (x, y) => y*w + x, op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && A(idx(x, y)) > 40;
  const edge = (x, y) => op(x, y) && (!op(x - 1, y) || !op(x + 1, y) || !op(x, y - 1) || !op(x, y + 1));
  const rgb = i => [px[i*4], px[i*4 + 1], px[i*4 + 2]], set = (i, c, a) => { px[i*4] = c[0]; px[i*4 + 1] = c[1]; px[i*4 + 2] = c[2]; if (a != null) px[i*4 + 3] = a; };
  const lum = c => (c[0]*.3 + c[1]*.59 + c[2]*.11)/255, sat = c => { const M = Math.max(...c), m = Math.min(...c); return M ? (M - m)/M : 0; };
  const metal = c => sat(c) < .28, gold = c => c[0] > c[2] + 40 && c[1] > c[2] + 20 && sat(c) > .3;
  const ramp = (name, l) => { const Rr = RAMPS[name].map(hex); return Rr[Math.max(0, Math.min(Rr.length - 1, Math.floor(l*Rr.length*1.05)))]; };
  const mix = (c, d, t) => [Math.round(c[0] + (d[0] - c[0])*t), Math.round(c[1] + (d[1] - c[1])*t), Math.round(c[2] + (d[2] - c[2])*t)];
  let s = seed >>> 0; const rnd = () => { s = Math.imul(s ^ (s >>> 15), 2246822519) >>> 0; s = (s + 0x9e3779b9) >>> 0; return (s >>> 8)/16777216; };
  let cx = 0, cy = 0, n = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (op(x, y)){ cx += x; cy += y; n++; y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (!n) return; cx = Math.round(cx/n); cy = Math.round(cy/n); const span = Math.max(1, y1 - y0);
  const each = f => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const i = idx(x, y); if (A(i) > 40) f(x, y, i, rgb(i)); } };
  const nearest = (x0, y0q, ok) => { for (let r = 0; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ const x = x0 + dx, y = y0q + dy; if (op(x, y) && (!ok || ok(x, y))) return [x, y]; } return null; };
  let face = []; if (parts.some(q => q[0] === 'c')){
    /* a set's shield: its face is the commonest colour inside the rim, gold and steel too; the emblem, the rim and the studs keep theirs.
       From behind the boards stay wood and only the painted edge shows; side-on it is too thin to have an inside. Found on the bare shield, before frost or rust is laid over it */
    const back = /_bk$/.test(name || ''), hueOf = c => { const M = Math.max(...c), d = M - Math.min(...c); if (sat(c) < .2 || lum(c) > .8 && sat(c) < .4) return -1; return ((M === c[0] ? (c[1] - c[2])/d : M === c[1] ? 2 + (c[2] - c[0])/d : 4 + (c[0] - c[1])/d) + 6) % 6; };
    let P = []; each((x, y, i, c) => { if (back === edge(x, y)) P.push([lum(c), i, hueOf(c)]); }); if (!back && P.length < 14){ P = []; each((x, y, i, c) => P.push([lum(c), i, hueOf(c)])); }
    const near = (a, b) => a < 0 || b < 0 ? a === b : Math.min(Math.abs(a - b), 6 - Math.abs(a - b)) < .75; let F = P;
    if (!back){ let top = -1, best = null; for (const q of P){ const k = P.filter(r => near(q[2], r[2])).length; if (k > top){ top = k; best = q; } } F = P.filter(r => near(best[2], r[2]) || /_anc_/.test(name || '') && r[2] < 0 && r[0] < .62); }      /* (the grey gloss on an ancestral's dark face is part of the face) */
    face = F.map(q => q[1]); }
  for (const p of parts){ const t = p[0], v = p.slice(1);
    if (t === 'x' && MAKES[v]){ const M = MAKES[v], mr = l => { const Rr = M.metal.map(hex); return Rr[Math.max(0, Math.min(3, Math.floor(l*4.2)))]; }, cr = l => { const Rr = M.cloth.map(hex); return Rr[Math.max(0, Math.min(3, Math.floor(l*4.2)))]; };
      each((x, y, i, c) => { const l = lum(c); if (gold(c)) set(i, mix(c, hex(M.trim), .55)); else if (metal(c)) set(i, mix(c, mr(l), .7)); else if (sat(c) > .25) set(i, mix(c, cr(l), .6)); });
      const P = nearest(cx, y0 + 1, (x, y) => !edge(x, y)); if (P){ const T = hex(M.trim); set(idx(P[0], P[1]), T); if (M.mark !== 'stud' && op(P[0] + 1, P[1])) set(idx(P[0] + 1, P[1]), mix(T, [20, 16, 24], .4)); if ((M.mark === 'knot' || M.mark === 'bar' || M.mark === 'rune' || M.mark === 'feather' || M.mark === 'rope') && op(P[0], P[1] + 1)) set(idx(P[0], P[1] + 1), mix(T, [255, 250, 240], .3)); } }
    if (t === 'e') each((x, y, i, c) => { const l = lum(c), violet = c[2] > c[1] + 24 && c[0] > c[1] + 8; if (gold(c)) set(i, mix(c, hex(l > .55 ? '#ffc8bc' : '#c86a78'), .7)); else if (violet) set(i, mix(c, hex(l > .55 ? '#ffc0cc' : l > .3 ? '#d8506e' : '#6a1e3c'), .75)); });
    if (t === 'w'){
      if (v === 'rust') each((x, y, i, c) => { if (sat(c) > .5) return; const k = (y - y0)/span - .35; if (k > 0 && rnd() < k*2) set(i, ramp('rust', Math.min(1, lum(c)*1.3))); });
      if (v === 'dent'){ const ey = y0 + Math.floor(span*(.25 + rnd()*.4)); for (let x = 0; x < w; x++) if (edge(x, ey)){ set(idx(x, ey), [0, 0, 0], 0); const ix = op(x + 1, ey) ? x + 1 : x - 1; if (op(ix, ey)) set(idx(ix, ey), mix(rgb(idx(ix, ey)), [20, 16, 24], .5)); if (op(x, ey + 1)) set(idx(x, ey + 1), mix(rgb(idx(x, ey + 1)), [20, 16, 24], .35)); break; } }
      if (v === 'crack'){ let x = cx - 2, y = y0 + Math.floor(span*.3); for (let k = 0; k < span*.4; k++, y++){ if (op(x, y) && !edge(x, y)) set(idx(x, y), mix(rgb(idx(x, y)), [16, 12, 20], .6)); if (rnd() < .4) x += rnd() < .5 ? 1 : -1; }
        const by = y0 + Math.floor(span*.62); for (let x2 = 0; x2 < w; x2++) for (const yy of [by, by + 1]) if (op(x2, yy)) set(idx(x2, yy), yy === by ? hex('#b0905e') : hex('#6e5636')); }
      if (v === 'fade'){ each((x, y, i, c) => { const gr = lum(c)*255; set(i, mix(c, [gr + 14, gr + 12, gr + 8].map(q => Math.min(255, q)), .45)); });
        const P = nearest(cx + 1, cy + 1, (x, y) => !edge(x, y)); if (P) for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) if (op(P[0] + dx, P[1] + dy)) set(idx(P[0] + dx, P[1] + dy), dx === 1 && dy === 1 ? hex('#8a7a56') : hex('#5e5038')); } }
    if (t === 'm'){
      if (v === 'iron' || v === 'plain') each((x, y, i, c) => { if (gold(c) || (v === 'iron' && metal(c))) set(i, ramp('iron', lum(c))); });
      if (v === 'sturdy'){ const add = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!op(x, y) && (op(x + 1, y) || op(x, y - 1))) add.push([x, y]);
        for (const [x, y] of add.slice(0, 400)) if (rnd() < .5) set(idx(x, y), hex('#262230'), 255);
        for (const [dx, dy] of [[-2, -2], [2, 2]]){ const P = nearest(cx + dx, cy + dy, (x, y) => !edge(x, y)); if (P) set(idx(P[0], P[1]), hex('#dcdce4')); } }
      if (v === 'smooth') each((x, y, i, c) => { if (edge(x, y)) set(i, mix(c, [150, 146, 158], .35)); });
      if (v === 'militia'){ const P = nearest(cx, cy, (x, y) => !edge(x, y)); if (P) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) if (op(P[0] + dx, P[1] + dy)) set(idx(P[0] + dx, P[1] + dy), dx + dy ? hex('#3a6ab8') : hex('#9ac0f0')); } }
    if (t === 'r'){ const special = {bone: 'gold', sexton: 'dark'}[v];
      each((x, y, i, c) => { const l = lum(c); if (special === 'gold'){ if (gold(c) || (sat(c) > .2 && c[0] > c[2])) set(i, ramp('bone', l)); return; }
        if (special === 'dark'){ if (l < .35 || metal(c)) set(i, ramp('sexton', l*1.2)); return; } if (metal(c) || gold(c)) set(i, ramp(v, l)); });
      each((x, y, i, c) => { if (!edge(x, y) && (x*2 + y) % 5 === 0 && metal(c) && lum(c) > .25) set(i, mix(c, [235, 230, 240], .22)); });      // etched
      if (v === 'ashen') each((x, y, i) => { if (!edge(x, y) && rnd() < .035) set(i, hex(rnd() < .5 ? '#ff8a3a' : '#ffb85a')); });
      if (v === 'grave') each((x, y, i, c) => { if (edge(x, y) && (op(x, y + 1) && !op(x, y - 1))) set(i, hex('#a8bcc8')); }); }
    if (t === 'c' && SETS[v]){ const C = hex(SETS[v].col), up = Math.min(1.75, 250/Math.max(...C)), Rr = [mix(C, [26, 18, 44], .66), mix(C, [26, 18, 44], .36), C, C.map(q => Math.round(q*(1 + (up - 1)*.45))), mix(C.map(q => Math.round(q*up)), [255, 248, 228], .22)];
      const F = face.map(i => [lum(rgb(i)), i]); if (F.length){ const L = F.map(q => q[0]).sort((m, n) => m - n), lo = L[0], hi = Math.max(lo + .12, L[L.length - 1]); for (const [l, i] of F) set(i, Rr[Math.max(0, Math.min(4, Math.floor((l - lo)/(hi - lo)*(/_anc_/.test(name || '') ? 3.99 : 4.99))))]); } }
    if (t === 'h' && DEVICES[v]){ const [mask, c1, c2] = DEVICES[v], P = nearest(cx - 1, cy - 1, (x, y) => !edge(x, y)) || [cx, cy];
      for (let k = 0; k < 9; k++){ const x = P[0] + (k % 3), y = P[1] + Math.floor(k/3); if (!op(x, y)) continue; if (mask[k] === '1') set(idx(x, y), hex(k < 3 ? c1 : c2)); } }
    if (t === 'k'){ const P = nearest(Math.max(1, cx - 3), Math.max(1, cy - 3), (x, y) => !edge(x, y)); if (P){ const G = v === 'g' && NAMELOOK.guild ? NAMELOOK.guild : ['#e8d8a0', '#7a6a40'];
        set(idx(P[0], P[1]), hex(G[0])); if (op(P[0] + 1, P[1])) set(idx(P[0] + 1, P[1]), hex(G[1])); } }
    if (t === 'd' && NAMELOOK.guild){ const G = NAMELOOK.guild.map(hex), P = nearest(cx - 1, cy - 1, (x, y) => !edge(x, y)) || [cx, cy];
      for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 3; dx++){ const x = P[0] + dx, y = P[1] + dy; if (op(x, y) && !edge(x, y)) set(idx(x, y), (dx === 1) !== (dy < 2) ? G[0] : G[1]); } }
    if (t === 's') each((x, y, i, c) => { if (rnd() < .07) set(i, mix(c, [48, 40, 36], .45)); else if (edge(x, y) && y > y0 + span*.7 && rnd() < .3) set(i, mix(c, [92, 70, 48], .5)); });      // scuffs, mud at the hem
    if (t === 't'){ const k = Math.min(5, +v || 1)*.07; each((x, y, i, c) => { if (!edge(x, y) && (edge(x - 1, y) || edge(x, y - 1)) && metal(c)) set(i, mix(c, [250, 248, 255], k)); }); }
    if (t === 'g' && GEM_COL[v]){ const P = nearest(cx + Math.floor(rnd()*3) - 1, cy - 2 - Math.floor(rnd()*3), (x, y) => !edge(x, y)); if (P){ set(idx(P[0], P[1]), hex(GEM_COL[v])); if (op(P[0], P[1] - 1)) set(idx(P[0], P[1] - 1), mix(hex(GEM_COL[v]), [255, 255, 255], .6)); } } }
}
/* the look in words for the card ("Rust blooms up from its lower edge."), or null */
const WORDS = {exalt: 'Trimmed in rose gold.', wrust: 'Rust blooms up from its lower edge.', wdent: 'Dented, its rim bent.', wcrack: 'Cracked and bound with cord.', wfade: 'Faded, with a patch sewn on.',
  miron: 'Plain iron.', msturdy: 'A thick rim and extra rivets.', msmooth: 'Its edges worn smooth.', mplain: 'No trim at all.', mmilitia: 'A town badge in its colour.',
  rashen: 'Ash-grey metal with ember flecks, etched.', rgrave: 'Dark iron with a pale edge, etched.', rbone: 'Fitted in bone, etched.', rcinder: 'Soot-black and rust, etched.',
  rsexton: 'Black cloth and spade-iron, etched.', rtallow: 'Soft yellow metal, etched.', rgloam: 'Dusk-violet metal, etched.'};
export function lookWords(it){ const P = lookParts(it, null); const w = P.map(p => WORDS[p] || (p[0] === 'x' && MAKES[p.slice(1)] ? MAKES[p.slice(1)].name + ': ' + MAKES[p.slice(1)].what : null) || (p[0] === 'h' ? 'It bears its house\'s device.' : null)).filter(Boolean); return w.length ? w.join(' ') : null; }
