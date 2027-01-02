// Checks for iq-m5-209 (the user, 11 Nov: back views for monsters; the knight's armour band 2 a coloured look):
//   data   every biped monster's body ('mb_') and head ('mh_'), every great form a master is drawn in ('mg_') and the M1
//          crypt's three bosses has a back of its own (`<name>_bk`, tools/art/monbacks209.py): it differs from the front,
//          shows no face (none of the colours the front shows only in its face: eyes, sockets, a mouth, a mask, a hollow),
//          a body's back changes what the front shows on its chest, stands on the front's feet and keeps within a few pixels
//          of its outline from the anchor; every beast, crawler and swarm on its gait (and the Storm Roc) is said to read the
//          same whichever way it goes (HERO_ART.backs.side) and has no back (but the great beasts and the brood-queen, which
//          have their own, iq-m5-333b, and which the rig turns to); every look the monster builder makes, every great
//          form and the M1 crypt's old looks resolve from behind (view/backs.js backLayers), and the rig takes the back for
//          the monsters (view/rig.js buildLook: 'mon' and 'upright'); the knight's band 2 (and 3) differs in hue from band 1,
//          front and back (a coloured brigandine under the steel, tools/art/heroes82.py ha)
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
import { atlas } from './audit116.mjs';
import { loadPages } from './atlaspage.mjs';
const imp = f => import(path.join(ROOT, f));
const ART = 'tools/art/monbacks209.py';
// where each great form's face is (sprite x0, y0, x1, y1; the heads' own is FACE_H)
const FACE_H = [15, 7, 19, 13];
const FACE = {mg_shard_heart: [27, 21, 43, 37], mg_storm_mother: [29, 9, 39, 18], mg_gaunt_jarl: [19, 8, 29, 17], mg_fin_wife: [22, 9, 29, 16], mg_aurora_crown: [24, 11, 33, 20],      /* (the north's masters, M6.8) */
  mg_undead_lich: [19, 6, 23, 12], mg_undead_knight: [14, 5, 22, 9], mg_undead_ghoulking: [23, 10, 29, 16], mg_cultist_hierophant: [19, 6, 23, 12],
  mg_cultist_pyre: [19, 6, 23, 12], mg_cultist_headsman: [19, 5, 23, 12], mg_fey_lord: [19, 7, 22, 12], mg_demon_lord: [19, 7, 22, 12], mg_drowned_captain: [19, 9, 22, 12],
  mg_petitioner_usher: [17, 15, 25, 27], mg_folded_shepherd: [21, 15, 30, 25], mg_wicker_foster: [32, 26, 43, 37], mg_donor_patron: [21, 29, 33, 41], mg_hauler_jarl: [22, 34, 33, 43], mg_wrecker_keeper: [33, 27, 51, 48], mg_karn_forewoman: [21, 31, 36, 52], mg_karn_knocker: [28, 45, 43, 59], mg_karn_tilter: [41, 32, 57, 47], mg_karn_renttaker: [31, 18, 38, 24], mg_karn_gaffer: [39, 32, 48, 37], mg_karn_patternmaker: [26, 21, 33, 28], mg_karn_twincast: [18, 11, 63, 31], mg_karn_twinpale: [18, 2, 33, 18], mg_karn_twinred: [16, 13, 31, 31], mg_chalkborn_poles: [23, 8, 35, 28], mg_stoked_overseer: [24, 14, 35, 28], gravecaller: [16, 5, 20, 11], sentinel: [13, 5, 21, 5], warden: [16, 7, 19, 11], mg_giant_jarl_x: [27, 3, 34, 11], mg_undead_ghoulking_x: [22, 8, 31, 17], mg_cultist_hierophant_x: [19, 2, 25, 9], mb_gaunt_body_x: [5, 4, 12, 11], mb_aurora_body2_x: [19, 3, 25, 10], mb_moon_were_x: [9, 6, 18, 14], mb_shard_plate_x: [16, 2, 22, 8], mb_fin_body_x: [17, 8, 26, 16], mg_lightless_matron_x: [12, 1, 18, 8], mg_wraith_queen_x: [13, 2, 20, 11], mg_fungal_bloom: [14, 14, 21, 17], mg_construct_colossus: [16, 9, 21, 11],
  mg_barrow_thane: [19, 7, 23, 13], mg_sylvan_elder: [16, 8, 20, 11], mg_bound_great: [16, 8, 20, 9], mg_troll_old: [21, 7, 26, 12], mg_giant_jarl: [20, 7, 23, 11],
  mg_gloom_seer: [18, 8, 22, 12], mg_crone_mother: [17, 7, 22, 12], mg_wraith_queen: [19, 8, 21, 9], mg_blight_greyheart: [28, 9, 34, 13], mg_rime_hollowwind: [19, 11, 29, 27],
  mg_lightless_matron: [18, 8, 22, 13], mg_lightless_hulk: [25, 9, 31, 16], mg_blight_elder: [18, 7, 22, 11], mg_blight_rotking: [18, 7, 22, 11], mg_rime_driftlord: [17, 7, 22, 12],      /* the epic families' masters drawn great (iq-m5-330b) */
  mg_nixen_bride: [25, 27, 33, 36], mg_heronkin_lantern: [23, 7, 33, 12], mg_gb_ossuary: [20, 6, 30, 16], mg_gb_ash: [20, 8, 30, 16], mg_gb_mountain: [20, 8, 30, 14], mg_gb_root: [20, 9, 30, 17], mg_gb_engine: [19, 7, 31, 13]};      /* (the giants beyond a lair, iq-m5-277) */
const hueOf = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return [0, 0];
  const h = mx === r ? ((g - b)/d + 6) % 6 : mx === g ? (b - r)/d + 2 : (r - g)/d + 4; return [h*60, d/mx]; };
export async function data(){
  const out = [], { META, HERO_ART } = await imp('src/gfx/atlas-meta.js'), BK = await imp('src/view/backs.js'), RD = await imp('src/view/rigdata.js'), PG = loadPages(), A = PG[1];
  const B = HERO_ART && HERO_ART.backs || {};
  if (!B.side) out.push(F('error', 'monbacks', 'HERO_ART.backs says nothing of the beasts on their gaits (side): which monsters read the same whichever way they go.', 'tools/art/backs191.py'));
  const SIDE = new RegExp(B.side || '^$');
  const sp = n => { const [x, y, w, h, ax, ay] = META[n], A = PG[META[n].length > 6 && (META[n][6] === 3 || META[n][6] === 1) ? (META[n][6] === 3 ? 3 : 2) : 1]; const px = new Map(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){ const k = ((y + j)*A.W + x + i)*4; if (A.px[k + 3] > 40) px.set(i + ',' + j, `${A.px[k]},${A.px[k + 1]},${A.px[k + 2]}`); } return {w, h, ax, ay, px}; };
  const box = s => { let l = 1e9, t = 1e9, r = -1e9, b = -1e9; for (const k of s.px.keys()){ const [x, y] = k.split(',').map(Number); l = Math.min(l, x - s.ax); r = Math.max(r, x - s.ax); t = Math.min(t, y - s.ay); b = Math.max(b, y - s.ay); } return [l, t, r, b]; };
  const want = Object.keys(META).filter(n => /^(mb_|mh_|mg_)/.test(n) && !/_bk$/.test(n) && !SIDE.test(n)).concat(['gravecaller', 'sentinel', 'warden']);
  let drawn = 0;
  for (const n of want){
    if (!META[n + '_bk']){ out.push(F('error', 'monbacks', `The monster look "${n}" has no back drawn ("${n}_bk"): seen walking away it is drawn from its front.`, ART)); continue; }
    drawn++;
    const f = sp(n), k = sp(n + '_bk');
    if (f.w !== k.w || f.h !== k.h || f.ax !== k.ax || f.ay !== k.ay){ out.push(F('error', 'monbacks', `The back of "${n}" is not on the front's canvas and anchor.`, ART)); continue; }
    let diff = 0; for (const [p, c] of f.px) if (k.px.get(p) !== c) diff++; for (const p of k.px.keys()) if (!f.px.has(p)) diff++;
    if (!diff){ out.push(F('error', 'monbacks', `The back of "${n}" is a copy of its front.`, ART)); continue; }
    // no face: the colours the front shows only in its face are gone from there
    const fb = /^mh_/.test(n) ? FACE_H : FACE[n];
    if (fb){ const [x0, y0, x1, y1] = fb, inF = p => { const [x, y] = p.split(',').map(Number); return x >= x0 && x <= x1 && y >= y0 && y <= y1; };
      const outside = new Set(); for (const [p, c] of f.px) if (!inF(p)) outside.add(c);
      const only = new Set(); for (const [p, c] of f.px) if (inF(p) && !outside.has(c)) only.add(c);
      const own = new Set(); for (const [p, c] of k.px) if (!inF(p)) own.add(c);      // (a colour the back wears elsewhere is its own: its cover's shade)
      const edge = p => { const [x, y] = p.split(',').map(Number); return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !k.px.has((x + dx) + ',' + (y + dy))); };   // (its outline)
      const left = [...k.px].filter(([p, c]) => inF(p) && only.has(c) && f.px.get(p) === c && !own.has(c) && !edge(p));      // (a face pixel left where it was)
      const glint = left.filter(([p, c]) => { const [r, g, b] = c.split(',').map(Number), [, sat] = hueOf(r, g, b); return Math.max(r, g, b) > 200 && (sat > .45 || r + g + b > 660); });      // an eye's light
      if (glint.length || left.length > 3) out.push(F('error', 'monbacks', `The back of "${n}" still shows its face (${left.length} pixels of the face's own colours, e.g. rgb(${left[0][1]})).`, ART)); }
    else if (!/^mb_/.test(n)) out.push(F('error', 'monbacks', `"${n}" has no face box in the check: say where its face is.`, 'tools/police/monbacks209.mjs'));
    if (/^mb_/.test(n)){ let ch = 0; for (const [p, c] of f.px){ const [x, y] = p.split(',').map(Number); if (x >= 10 && x <= 18 && y >= 14 && y <= 24 && k.px.get(p) !== c) ch++; }
      if (ch < 10) out.push(F('error', 'monbacks', `The back of "${n}" keeps the front's chest (${ch} pixels changed between the shoulders and the hips).`, ART)); }
    // the feet and the outline kept
    const a = box(f), b = box(k), lim = /^mh_/.test(n) ? 6 : 4;
    if (!/^mh_/.test(n) && a[3] !== b[3]) out.push(F('error', 'monbacks', `The back of "${n}" does not stand on the front's feet (its foot row ${b[3]}, the front's ${a[3]}).`, ART));
    if (Math.abs(a[0] - b[0]) > lim || Math.abs(a[2] - b[2]) > lim || Math.abs(a[1] - b[1]) > lim) out.push(F('error', 'monbacks', `The back of "${n}" strays from the front's outline (${b.slice(0, 3).join(', ')} against ${a.slice(0, 3).join(', ')}).`, ART));
  }
  // the beasts on their gaits: side-on, no back, said so
  const gaits = Object.keys(META).filter(n => /^(mq_|mc_|ms_|mgq_|mgc_)/.test(n) && !/_bk$/.test(n)).concat(['mg_crag_stormroc']);
  for (const n of gaits){
    if (!SIDE.test(n)) out.push(F('error', 'monbacks', `"${n}" is drawn side-on but HERO_ART.backs.side does not say it reads the same either way.`, 'tools/art/backs191.py'));
    // (iq-m5-333b: the great beasts and the brood-queen are drawn from behind too, tools/art/beasts333b.py, and the rig
    // turns them to it walking away up the screen, view/rig.js; every other beast keeps side-on with no back)
    if (META[n + '_bk'] && !/^(mgq_wb_|mgc_wb_|mgc_gb_)/.test(n)) out.push(F('error', 'monbacks', `"${n}" is side-on yet has a back drawn: the rig never turns it.`, ART));
    if (!META[n + '_bk'] && /^(mgq_wb_|mgc_wb_|mgc_gb_)/.test(n)) out.push(F('error', 'monbacks', `The great beast "${n}" has no back drawn (tools/art/beasts333b.py).`, 'tools/art/beasts333b.py'));
    if (!/^mg_/.test(n) && !RD.GAITS.includes(RD.familyOf([n]))) out.push(F('error', 'monbacks', `"${n}" is not on a gait (view/rigdata.js familyOf) though it has no back.`, 'src/view/rigdata.js'));
  }
  // every look the monster builder makes resolves from behind
  const src = read('src/sim/monsters.js'), looks = [];
  for (const m of src.matchAll(/heads: \[([^\]]+)\], base: '([^']+)', hp: '([^']+)'/g)) for (const h of m[1].split(',').map(s => s.trim().replace(/'/g, ''))) looks.push([m[2], m[3] + h]);
  for (const v of Object.values(RD.GREAT_LOOK)) looks.push([v]);
  for (const v of Object.values(RD.OLD_LOOK)) looks.push(v.filter(n => !/^mw_/.test(n)));
  for (const n of ['gravecaller', 'sentinel', 'warden']) looks.push([n]);
  for (const s of src.matchAll(/layers: \['(mg_[a-z_]+)'\]/g)) if (!SIDE.test(s[1])) looks.push([s[1]]);
  let bad = 0;
  for (const L of looks){ const b = BK.backLayers(L); if (!b || b.some(n => !/_bk$/.test(n))){ bad++; out.push(F('error', 'monbacks', `The look ${L.join(' + ')} has no true back (${b ? b.join(', ') : 'a layer with none'}).`, 'src/view/backs.js')); } }
  if (looks.length < 60) out.push(F('error', 'monbacks', `Only ${looks.length} monster looks found in src/sim/monsters.js: the check no longer reads them.`, 'tools/police/monbacks209.mjs'));
  const rig = read('src/view/rig.js');
  if (!/fam === 'mon' \|\| fam === 'upright'\) \? backLayers\(bodyN\)/.test(rig)) out.push(F('error', 'monbacks', 'The rig no longer takes the monsters\' drawn backs (buildLook: backLayers for \'mon\' and \'upright\').', 'src/view/rig.js'));
  if (!/L\.gait && META\[layers\[0\] \+ '_bk'\] && viewOf\(/.test(rig)) out.push(F('error', 'monbacks', 'The rig no longer turns a great beast to its own back walking away (rigDraw0: a gait look with a \'_bk\', iq-m5-333b).', 'src/view/rig.js'));
  // the knight's band 2 against band 1, front and back: a hue of its own over the chest
  const RARS = ['unc', 'rar', 'epi', 'leg', 'anc'];
  const chest = (names) => { const hs = []; let n = 0;
    const comp = new Map(); for (const nm of names){ if (!META[nm]) continue; const s = sp(nm); for (const [p, c] of s.px){ const [x, y] = p.split(',').map(Number); comp.set((x - s.ax) + ',' + (y - s.ay), c); } }
    for (const [p, c] of comp){ const [rx, ry] = p.split(',').map(Number); if (rx < -4 || rx > 4 || ry < -23 || ry > -13) continue; const [h, sat] = hueOf(...c.split(',').map(Number)); if (sat > .3){ hs.push(h); n++; } }
    const sx = hs.reduce((a, h) => a + Math.cos(h*Math.PI/180), 0), sy = hs.reduce((a, h) => a + Math.sin(h*Math.PI/180), 0);
    return {n, h: (Math.atan2(sy, sx)*180/Math.PI + 360) % 360}; };
  for (const r of RARS) for (const bk of ['', '_bk']){
    const b1 = chest([`hb_knight_${r}${bk}`]), b2 = chest([`hb_knight_${r}${bk}`, `ha_knight_${r}_2${bk}`]);
    const dh = Math.min(Math.abs(b1.h - b2.h), 360 - Math.abs(b1.h - b2.h));
    if (b2.n < 15 || (b1.n >= 15 && dh < 30)) out.push(F('error', 'monbacks', `The knight's band 2 in ${r}${bk ? ' from behind' : ''} reads like band 1 over the chest (hue ${Math.round(b1.h)} against ${Math.round(b2.h)}, ${b2.n} coloured pixels).`, 'tools/art/heroes82.py'));
  }
  out.push(F('info', 'monbacks', `${drawn} monster backs drawn of ${want.length} wanted; ${gaits.length} side-on looks on their gaits; ${looks.length - bad} of ${looks.length} monster looks resolve from behind.`, ART));
  return out;
}
