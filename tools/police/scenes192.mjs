// Checks for iq-m5-185: places as scenes, with portraits (agreed 25 Oct; open items 3c).
//   data    the portrait rig: every expression of a spread of looks (heroes of every calling, townsfolk of every trade,
//           rivals) paints a bust that fills its box, with no pure black, no half-transparent pixel and a small palette;
//           a blink changes only the eyes, speaking only the mouth, a breath only the shoulders; a bust turned the other
//           way is lit again from the upper left (not a mirror of the lit picture); two people never look the same;
//           a woman's name has a woman's face and no beard; the scenes' layouts at every phone width: the shop's
//           shelves, rack, stands and keeper inside the scene and never overlapping, every ware on exactly one bay;
//           the tavern's seats and the board's notices inside their frames and never overlapping; the tips with a HOW
//           and a handbook page
//   static  the sheets draw the scenes and the busts: a town's shop, tavern and board (view/servicesheet.js),
//           Greywater's merchant and the Guild screen's NOTICES (view/hud.js), the keeper's talk card with portraits
//           either side, the quest card's giver, the hero page; the new files in the offline shell
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const A = 'scenes and portraits', at = 'src/view/bustrig.js';
const diffBox = (a, b, W, H) => { let x0 = W, y0 = H, x1 = -1, y1 = -1, n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = (y*W + x)*4; if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]){ n++; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } } return {n, x0, y0, x1, y1}; };
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

export async function data(){
  const out = [], R = await imp('src/view/bustrig.js'), HL = await imp('src/view/herolook.js'), FL = await imp('src/view/folklook.js'), T = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  // (the rig at 64 x 72 since iq-m5-334h: the rows and colours below are its own)
  // the specs as the views make them (view/portrait.js draws; its spec builders are mirrored here without the canvas)
  const CLS = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard'], NAMES = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Hesta Marl', 'Tobin Ashe', 'Kestrel Vane', 'Garrick Hode', 'Linnet Fay', 'Ulf Brask', 'Agnes Wold', 'Piet Crane', 'Edda Rusk', 'Hal Dunn', 'Ida Pell', 'Mott Brindle', 'Sela Wick', 'Rowan Tey'];
  const specs = []; NAMES.forEach((n, i) => specs.push([n + ' ' + CLS[i % CLS.length], R.specOf(HL.lookOf(n, CLS[i % CLS.length]), CLS[i % CLS.length])]));
  for (const k of Object.keys(R.GARB).filter(k => /^tf_/.test(k))) specs.push([k, R.specOf(HL.lookOf('Someone ' + k), k)]);
  specs.push(['rival', R.specOf(HL.lookOf('Vorn Hask'), 'rival', {garb: {col: '#3a7a5a'}})]);
  for (const helm of ['cap', 'coif', 'full']) specs.push(['helm ' + helm, R.specOf(HL.lookOf('Garrick Hode', 'knight'), 'knight', {helm, hat: null})]);
  let busts = 0, bad = []; const W = R.BUST_W, H = R.BUST_H, seen = new Map();
  for (const [nm, s] of specs){ const base = R.paintBust(s, {expr: 'neutral'}).d;
    for (const ex of R.EXPRS){ const d = R.paintBust(s, {expr: ex}).d; busts++; let filled = 0, black = 0, half = 0; const cols = new Set();
      for (let i = 0; i < d.length; i += 4){ if (d[i + 3] === 255){ filled++; cols.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); if (!d[i] && !d[i + 1] && !d[i + 2]) black++; } else if (d[i + 3]) half++; }
      if (filled < W*H*.42) bad.push(`${nm} ${ex}: only ${filled} pixels filled`); if (black) bad.push(`${nm} ${ex}: ${black} pure black pixels`); if (half) bad.push(`${nm} ${ex}: ${half} half-transparent pixels`); if (cols.size > 160) bad.push(`${nm} ${ex}: ${cols.size} colours`);
      if (ex !== 'neutral'){ const D = diffBox(base, d, W, H); if (!D.n && !/helm full/.test(nm)) bad.push(`${nm}: ${ex} looks the same as neutral`); if (D.n && D.y1 > 60) bad.push(`${nm}: ${ex} changes pixels below the face (row ${D.y1})`); } }
    const bl = diffBox(base, R.paintBust(s, {blink: 1}).d, W, H); if (!/helm full/.test(nm) && (!bl.n || bl.y1 - bl.y0 > 8)) bad.push(`${nm}: a blink changes ${bl.n} pixels over rows ${bl.y0}-${bl.y1}`);
    const op = diffBox(base, R.paintBust(s, {open: 1}).d, W, H); if (!/helm full/.test(nm) && (!op.n || op.y0 < 28 || op.y1 > 50 + (s.child ? 4 : 0))) bad.push(`${nm}: speaking changes rows ${op.y0}-${op.y1}`);
    const br = diffBox(base, R.paintBust(s, {breath: 1}).d, W, H); if (!br.n || br.y0 < 36) bad.push(`${nm}: a breath changes rows ${br.y0}-${br.y1}`);
    // turned the other way: lit again from the upper left, so never the lit picture mirrored
    const L = R.paintBust(s, {dir: -1}).d; let same = 0, n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = (y*W + x)*4, j = (y*W + (W - 1 - x))*4; if (!base[i + 3]) continue; n++; if (base[i] === L[j] && base[i + 1] === L[j + 1] && base[i + 2] === L[j + 2]) same++; }
    if (same/n > .97) bad.push(`${nm}: turned to the left it is the same picture mirrored (the light would come from the right)`);
    const key = Buffer.from(base).toString('base64'); if (seen.has(key)) bad.push(`${nm} looks exactly like ${seen.get(key)}`); else seen.set(key, nm); }
  for (const b of bad.slice(0, 12)) out.push(F('error', A, b, at)); if (bad.length > 12) out.push(F('error', A, `...and ${bad.length - 12} more faults in the busts.`, at));
  out.push(F('info', A, `${busts} busts painted (${specs.length} people, ${R.EXPRS.length} expressions), with blinks, breaths, speech and both facings.`, at));
  // a woman's name: a woman's face, never a beard (the townsfolk's spec as view/portrait.js folkSpec makes it)
  { const P = await imp('src/view/portrait.js'), Lf = await imp('src/sim/life.js'); let wrong = 0, n = 0, ex = '';
    for (const role of Object.keys(FL.LOOK)) for (const name of ['Maren Holt', 'Agnes Wold', 'Ulf Brask', 'Tobin Ashe', 'Hesta Marl', 'Garrick Hode']){ const s = P.folkSpec({id: role + name, name, role}), sex = Lf.sexOf(name); n++;
      if (sex === 'f' && (!/^f/.test(s.face) && !s.child || s.beard)){ wrong++; ex = `${name} the ${role}`; } }
    if (wrong) out.push(F('error', A, `${wrong} of ${n} townsfolk with a woman's name drawn with a man's face or a beard (e.g. ${ex}).`, 'src/view/portrait.js folkSpec')); }
  // the scenes' layouts at every width a sheet can be
  const LY = await imp('src/view/scenelayout.js'), lb = [];
  for (let w = 220; w <= 440; w += 6){ const L = LY.shopLayout(w), boxes = [...L.rack, ...L.shelves, ...L.stands];
    for (const b of boxes.concat([L.keeper])) if (b.x < 0 || b.y < 0 || b.x + b.w > w || b.y + b.h > L.H) lb.push(`shop at ${w}: a box at ${b.x},${b.y} outside the scene`);
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) if (overlap(boxes[i], boxes[j])) lb.push(`shop at ${w}: two wares' places overlap`);
    for (const n of [0, 1, 3, 7, 14, 25, 40]){ const items = Array.from({length: n}, (_, i) => ({uid: 'u' + i, slot: i % 3 ? 'chest' : 'weapon'})), shows = items.slice(0, Math.min(2, n)), placed = new Map(); let pages = 1;
      for (let p = 0; p < pages; p++){ const P = LY.placeWares(L, items, shows, p); pages = P.pages; for (const q of P.on){ if (q.where === 'stand' && p > 0) continue; placed.set(q.it.uid, (placed.get(q.it.uid) || 0) + 1); } }
      for (const it of items){ const k = placed.get(it.uid) || 0; if (k !== 1) lb.push(`shop at ${w} with ${n} wares: ${it.uid} shown on ${k} bays`); } }
    for (const n of [1, 2, 3, 4]){ const T2 = LY.tavernLayout(w, n); for (const s of T2.seats) if (s.cx - 28 < 0 || s.cx + 28 > w) lb.push(`tavern at ${w}: a table past the scene's side`); for (let i = 1; i < T2.seats.length; i++) if (T2.seats[i].cx - T2.seats[i - 1].cx < 58) lb.push(`tavern at ${w}: tables too close`); }
    for (const n of [1, 4, 8, 12]){ const notes = Array.from({length: n}, (_, i) => ({id: 'note' + i * 7, grade: 1 + i % 8})), B = LY.boardLayout(w, notes).boxes, Hb = LY.SCENE_H.board;
      for (const b of B) if (b.x < 8 || b.y < 8 || b.x + b.w > w - 8 || b.y + b.h > Hb - 8) lb.push(`board at ${w}: a notice past the frame`);
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) if (overlap(B[i], B[j])) lb.push(`board at ${w}: two notices overlap`); } }
  // every other counter (iq-m5-208): the keeper and each offer's spot inside the scene, no two overlapping, never over the
  // keeper, each offer on exactly one page, its label within its spot
  for (let w = 220; w <= 440; w += 6) for (const kind of LY.COUNTER_KINDS) for (const n of [0, 1, 2, 3, 5, 8, 12, 14]){ const widths = Array.from({length: n}, (_, i) => 26 + (i*17) % 40), L = LY.counterLayout(kind, w, widths), seen = new Map();
    if (L.keeper.x + L.keeper.w > L.x0 - 2) lb.push(`${kind} at ${w}: the keeper runs into the counter's offers`);
    for (const pg of L.pages){ for (const b of pg){ seen.set(b.i, (seen.get(b.i) || 0) + 1); if (b.x < 0 || b.y < 0 || b.x + b.w > w || b.y + b.h > L.H) lb.push(`${kind} at ${w}: an offer at ${b.x},${b.y} outside the scene`);
        if (kind !== 'stables' && b.w < Math.min(widths[b.i], L.x1 - L.x0)) lb.push(`${kind} at ${w}: an offer's spot narrower than its label`); if (overlap(b, L.keeper)) lb.push(`${kind} at ${w}: an offer over the keeper`); }
      for (let i = 0; i < pg.length; i++) for (let j = i + 1; j < pg.length; j++) if (overlap(pg[i], pg[j])) lb.push(`${kind} at ${w}: two offers overlap`); }
    for (let i = 0; i < n; i++) if (seen.get(i) !== 1) lb.push(`${kind} at ${w} with ${n} offers: offer ${i} on ${seen.get(i) || 0} pages`); }
  for (const b of [...new Set(lb)].slice(0, 10)) out.push(F('error', A, b, 'src/view/scenelayout.js'));
  // tips: what, a HOW and a page that exists
  { const pages = new Set(HB.HANDBOOK.map(p => p.id)); for (const k of ['shopScene', 'tavernScene', 'boardScene', 'templeScene', 'shrineScene', 'apothecaryScene', 'stablesScene', 'smithyScene', 'jewellerScene', 'libraryScene', 'portraits']){ const t = T.tipOf(k); if (!t || !t.how) out.push(F('error', A, `The tip "${k}" is missing or has no HOW.`, 'src/view/scenetips.js')); else if (t.page && !pages.has(t.page)) out.push(F('error', A, `The tip "${k}" names a handbook page "${t.page}" that does not exist.`, 'src/view/scenetips.js')); } }
  return out; }

export function statics(){
  const out = [], need = [['src/view/servicesheet.js', ['shopScene(', 'tavernScene(', 'boardScene(', 'counterScene(', 'bust(']], ['src/view/hud.js', ['shopScene(', 'boardScene(', 'counterScene(', 'heroPortrait(']], ['src/view/counterscene.js', ['bust(', 'counterLayout(']], ['src/view/talkcard.js', ['heroPortrait(', 'portrait(']], ['src/view/questsheet.js', ['portrait(']], ['src/view/portrait.js', ['paintBust(']]];
  for (const [f, list] of need){ const s = read(f); for (const k of list) if (!s.includes(k)) out.push(F('error', A, `${f} no longer draws ${k.replace('(', '')}: the scene or the portrait is gone from it.`, f)); }
  const sw = read('sw.js'); for (const f of ['src/view/bustrig.js', 'src/view/placescene.js', 'src/view/counterscene.js', 'src/view/scenetips.js', 'src/view/scenelayout.js', 'src/view/portrait.js']) if (!sw.includes(`'${f}'`)) out.push(F('error', A, `${f} is not in the offline shell (sw.js SHELL).`, 'sw.js'));
  return out; }
