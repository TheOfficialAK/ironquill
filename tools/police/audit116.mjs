// The realism and World Builder audit's leftovers (iq-m5-116): checks for what was fixed, so it cannot come back.
//   flames()  every fire's flame sits on its source: a sprite with a fire's light has its flame's foot on the sprite's own
//             pixels (the atlas read here), the wall torch's cup and the walls-down cresset's bowl under their flames,
//             the realm map's torch posts lit at their bracket (the user, 3 Nov: "fire still floats above its torch or
//             brazier in places")
import fs from 'fs';
import zlib from 'zlib';
import path from 'path';
import { F, ROOT, read } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

/* the atlas as RGBA (a plain 8-bit RGBA PNG, as tools/art writes it) */
let ATLAS = null;
export function atlas(){ return ATLAS || (ATLAS = png(ROOT + '/assets/atlas.png')); }
/* any plain 8-bit RGBA or RGB PNG as RGBA (the atlas's pages: tools/police/atlaspage.mjs) */
export function png(file){
  const b = fs.readFileSync(file); let p = 8, W = 0, H = 0, ct = 0; const idat = [];
  while (p < b.length){ const n = b.readUInt32BE(p), t = b.toString('ascii', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n);
    if (t === 'IHDR'){ W = d.readUInt32BE(0); H = d.readUInt32BE(4); ct = d[9]; } else if (t === 'IDAT') idat.push(d); else if (t === 'IEND') break; p += 12 + n; }
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), out = Buffer.alloc(W*H*4), row = W*bpp; let prev = Buffer.alloc(row);
  for (let y = 0; y < H; y++){ const f = raw[y*(row + 1)], line = Buffer.from(raw.subarray(y*(row + 1) + 1, (y + 1)*(row + 1)));
    for (let i = 0; i < row; i++){ const a = i >= bpp ? line[i - bpp] : 0, up = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      line[i] = (line[i] + (f === 1 ? a : f === 2 ? up : f === 3 ? (a + up) >> 1 : f === 4 ? ((pa, pb, pc) => pa <= pb && pa <= pc ? a : pb <= pc ? up : c)(Math.abs(up - c), Math.abs(a - c), Math.abs(a + up - 2*c)) : 0)) & 255; }
    for (let x = 0; x < W; x++){ const o = (y*W + x)*4; line.copy(out, o, x*bpp, x*bpp + bpp); if (bpp === 3) out[o + 3] = 255; } prev = line; }
  return {W, H, px: out, alpha: (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : out[(y*W + x)*4 + 3]};
}

export async function flames(){
  const out = [], at = 'src/world/catalogue.js', CAT = await imp('src/world/catalogue.js'), { META } = await imp('src/gfx/atlas-meta.js'), A = atlas();
  // the sprites with a fire's light: each has its flame's place, and the flame's foot is on the sprite (an opaque pixel
  // within two columns of the anchor, at the foot's row or the one under it); a prop that is not f_ is drawn 6 lower than
  // its spot (view/world.js), which the flame's lift does not move with: counted (13 Nov, the iron brazier's flame hung over its bowl unseen)
  const fires = Object.keys(CAT.CATALOGUE || {}).length ? Object.keys(CAT.CATALOGUE) : Object.keys(CAT.FLAME).concat(['brazier', 'f_brazier_stone', 'f_cookfire', 'campfire']);
  let n = 0;
  for (const id of [...new Set(fires)]){ const L = CAT.lightSpec(id); if (!L || L.k !== 'fire' || !META[id]) continue; n++;
    const FL = CAT.flameOf(id); if (!FL){ out.push(F('error', 'fire on its source', `${id} gives a fire's light but has no flame place (FLAME in catalogue.js): its flame would be drawn 12 pixels up whatever it is.`, at)); continue; }
    const [sx, sy, w, h, ax, ay] = META[id], off = id.startsWith('f_') ? 0 : 6, fy = ay - FL.lift - off, px = (x, y) => { const o = ((sy + y)*A.W + sx + x)*4; return [A.px[o], A.px[o + 1], A.px[o + 2], A.px[o + 3]]; };
    // the fuel: glowing coals (orange) within two rows of the flame's foot, or a fire on the ground (a cook's fire under its pot)
    let coal = false; for (let dy = -2; dy <= 2; dy++) for (let dx = -4; dx <= 4; dx++){ const x = ax + dx, y = fy + dy; if (x < 0 || y < 0 || x >= w || y >= h) continue; const [r, g, b, a] = px(x, y); if (a > 200 && r > 180 && g > 60 && g < 200 && b < 90) coal = true; }
    if (!coal && FL.lift > 3) out.push(F('error', 'fire on its source', `${id}'s flame stands ${FL.lift} pixels above its foot, away from any coals on the sprite: it floats.`, at)); }
  // the wall torch: its flame's foot (view/world.js torchCup: 4 across, 3 down from the sprite's top-left) on the torch's cup
  { const t = META.itorch; if (t){ const [sx, sy] = t; let on = false; for (let dy = 0; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (A.alpha(sx + 4 + dx, sy + 3 + dy) > 128) on = true;
      if (!on) out.push(F('error', 'fire on its source', 'The wall torch\'s flame (view/world.js torchCup) is not on the torch\'s cup.', 'src/view/world.js')); } }
  // the walls-down cresset: the flame's foot on the bowl's rim (the cresset's bowl is drawn from y - CUT - 1 to y - CUT)
  { const src = read('src/view/world.js'), m = src.match(/function torchCup\(dc, x, y\)\{ if \(dc\.cut\) return \[[^\]]*?y \+ 8 - CUT - (\d+)\]/), c = src.match(/function cresset\(g, x, y\)\{[^}]*?Y = Math\.round\(y - CUT\)/);
    if (!m || !c || +m[1] > 1) out.push(F('error', 'fire on its source', `On a wall cut down, the torch's flame stands ${m ? m[1] : '?'} pixels above the cresset's bowl (y + 8 - CUT): it floats over it.`, 'src/view/world.js')); }
  // the realm map's torch posts: lit at the bracket's height (the post is 11 pixels, its bracket 8 up; the flame 9 up)
  { const src = read('src/view/realmart.js'), bad = [...src.matchAll(/put\(torchPost\(\), ([^;]*?)\); light\(([^)]*?)'torch'\)/g)].filter(m => +m[2].split(',')[2] !== 9);
    if (bad.length) out.push(F('error', 'fire on its source', `${bad.length} torch post${bad.length > 1 ? 's' : ''} on the realm map lit away from the bracket (the flame must stand at height 9).`, 'src/view/realmart.js')); }
  // the held torch: the flame's foot on the pitch-wrapped head (iq-m5-137: the torch redrawn; drawn on a probe, the flame's
  // lowest row straight over the head's top row, over the head's columns)
  { const HL = await import(path.join(ROOT, 'src/view/heldlight.js')), R = [], g = {set fillStyle(c){ this.c = c; }, fillRect(x, y, w, h){ R.push({x, y, w, h, c: this.c}); }}; HL.drawTorch(g, [40, 40], 1, 1, 0, 0);
    const head = R.filter(r => r.c === '#3a2a22'), fl = R.filter(r => r.c === '#c8401e'), hTop = Math.min(...head.map(r => r.y)), fBot = Math.max(...fl.map(r => r.y + r.h - 1));
    const over = fl.length && head.length && fl.some(f => head.some(h => f.x < h.x + h.w && h.x < f.x + f.w));
    if (!head.length || !fl.length || fBot !== hTop - 1 || !over) out.push(F('error', 'fire on its source', 'The held torch\'s flame does not start on its head (view/heldlight.js drawTorch).', 'src/view/heldlight.js')); }
  out.push(F('info', 'fire on its source', `Flames on their sources: ${n} sprites with a fire's light, the wall torch, the walls-down cresset, the realm map's torch posts and the held torch.`, at));
  return out;
}

if (import.meta.url === 'file://' + process.argv[1]){ const r = await flames(); for (const f of r) console.log(f.sev, f.text); }

/* the rest of the audit's leftovers held: the towns' and scenes' season by the calendar's month; a scene's own things for
   the eye (a toll's chain, a wedding's arch) in the catalogue and the model book; every older site's kind with its own
   walls; the Pilgrims' Way's stations each with a temple or shrine; a rescue's fighter can ask to join */
export async function leftovers(){
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};      /* before the imports (iq-m5-213: it had leaned on a stub an earlier check left) */
  const out = [], RU = await imp('src/world/rules.js'), SC = await imp('src/sim/scene.js'), CAT = await imp('src/world/catalogue.js'), { META } = await imp('src/gfx/atlas-meta.js');
  // seasons: the month decides (never autumn's golds in spring or summer, no snow on the Cinder Reach), and main.js sets it
  for (let m = 0; m < 12; m++){ const s = RU.viewSeason(m, 'vellmarch'); if (m <= 5 && s === 'autumn') out.push(F('error', 'seasons', `Month ${m}: the towns drawn in autumn.`, 'src/world/rules.js viewSeason'));
    if (RU.viewSeason(m, 'cinder') === 'winter') out.push(F('error', 'seasons', `Month ${m}: snow on the Cinder Reach's warm ground.`, 'src/world/rules.js viewSeason'));
    for (const t of ['f_autumn', 'f_autumn2', 'f_oak']) for (const h of [.1, .5, .9]){ const r = RU.seasonTree(t, m, h); if (m >= 1 && m <= 5 && /^f_autumn/.test(r)) out.push(F('error', 'seasons', `Month ${m}: a scene's ${t} drawn as ${r}.`, 'src/world/rules.js seasonTree')); } }
  if (!/SEASON\.now = [^;]*viewSeason\(/.test(read('src/main.js'))) out.push(F('error', 'seasons', 'main.js no longer sets SEASON.now from the calendar\'s month (viewSeason): the towns would be a green summer all year.', 'src/main.js'));
  // a scene's own things
  const fake = {W: 46, H: 32, spots: {mid: [23.5, 16]}};
  for (const [id, need] of [['toll', 'tollchain'], ['wedding', 'weddingarch']]){ const L = SC.sceneDress(id, fake); if (!L.some(o => o.type === need)) out.push(F('error', 'scene dress', `The ${id} scene lost its ${need}.`, 'src/sim/scene.js sceneDress'));
    for (const o of L) if (!CAT.CATALOGUE[o.type]) out.push(F('error', 'scene dress', `${o.type} (the ${id} scene) has no catalogue entry.`, 'src/world/catalogue.js')); }
  // dungeons by kind: every older site's kind has its walls (sprites that exist) or its rock
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};
  const SL = await imp('src/view/settinglook.js'), RL = await imp('src/sim/realm.js'), ST = await imp('src/sim/settings.js'), PZ = await imp('src/sim/puzzles.js');
  for (const s of RL.SITES){ if (ST.SITE_SET[s.id]) continue; const w = PZ.placeWhere(s), K = SL.CRYPT_KIND[w.kind === 'crypt' && w.terrain === 'marsh' ? 'fencrypt' : w.kind];
    if (!K) continue; if (K.tall && !META[K.tall + '0']) out.push(F('error', 'dungeon looks', `${s.name}'s walls (${K.tall}) have no sprite.`, 'src/view/settinglook.js CRYPT_KIND')); }
  // the Pilgrims' Way
  const PG = await imp('src/sim/pilgrims.js'), W = await imp('src/sim/world.js');
  for (const st of PG.WAY){ const P = W.placeById(st.place); if (!P || !(P.services || []).some(s => /temple|shrine/.test(s))) out.push(F('error', 'pilgrims', `The Way's station at ${st.place} has no temple or shrine.`, 'src/sim/pilgrims.js WAY')); }
  if (new Set(PG.WAY.map(w => w.place)).size !== PG.WAY.length) out.push(F('error', 'pilgrims', 'A town stands twice on the Pilgrims\' Way.', 'src/sim/pilgrims.js WAY'));
  { const regs = new Set(PG.WAY.map(w => (W.placeById(w.place) || {}).region)); if (regs.size < 5) out.push(F('error', 'pilgrims', `The Pilgrims' Way crosses ${regs.size} regions, not all five.`, 'src/sim/pilgrims.js WAY')); }
  // a recruit from a rescue: the town quests' captives (a guard's kin) can ask
  const QD = await imp('src/sim/questdungeons.js'); for (const role of ['the sergeant\'s son', 'a guard\'s daughter', 'foreman of the lost shift']) if (!QD.RESCUE_JOIN.fits.test(role)) out.push(F('error', 'rescue recruit', `"${role}" could never ask to join.`, 'src/sim/questdungeons.js RESCUE_JOIN'));
  out.push(F('info', 'audit leftovers', 'Seasons by the month, the scenes\' own things, dungeon looks by kind, the Pilgrims\' Way and a rescue\'s recruit held.', 'tools/police/audit116.mjs'));
  return out;
}

/* never a white-out in a busy fight (the others110 helper's find): real contracts in the browser, the canvas's mean
   brightness sampled through the fights; a frame that jumps past the threshold fails (tools/washout116.cjs). Skipped
   without a game server on PORT. The budget itself (view/fxbudget.js) is checked by reading: both flashes and both glows
   draw from it */
export async function washout(){
  const out = [], port = process.env.PORT || 8765, { execSync } = await import('child_process');
  for (const [f, need] of [['src/view/spells.js', ['takeFlash(', 'takeGlow(']], ['src/view/skillfx.js', ['takeFlash(', 'takeGlow(']], ['src/view/world.js', ['fxFrame(']]]){ const src = read(f); for (const n of need) if (!src.includes(n)) out.push(F('error', 'white-out', `${f} no longer draws its added light from the frame's budget (${n.replace('(', '')}).`, 'src/view/fxbudget.js')); }
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ out.push(F('info', 'white-out', `No game server on port ${port}: the white-out frames were not watched (tools/washout116.cjs).`, 'tools/washout116.cjs')); return out; }
  let txt = ''; try { txt = execSync(`node tools/washout116.cjs /tmp/police-washout 3`, {cwd: ROOT, timeout: 1500000, encoding: 'utf8', env: Object.assign({}, process.env, {PORT: String(port)})}); } catch (e){ txt = String(e.stdout || '') + String(e.message || ''); }
  const last = txt.trim().split('\n').slice(-2).join(' ');
  out.push(F(/no white-out/.test(txt) ? 'info' : 'error', 'white-out', /no white-out/.test(txt) ? `Fights watched frame by frame: ${last}` : `A fight washed the screen out: ${last}`, 'tools/washout116.cjs', 'see /tmp/police-washout'));
  return out;
}
