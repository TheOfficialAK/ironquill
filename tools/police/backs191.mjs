// Checks for iq-m5-195, true back views (the Polish and facing rule: every directional asset in every facing it needs):
//   data   every hero layer of every calling, rarity and band (the body and face, every hairstyle and colour and its cut
//          under headgear, the callings' clothes, both headgears, the armour at bands 2 and 3, the boots at every band),
//          every path's cape, every off-hand that differs from behind, and every townsperson, household member and nurse
//          has a back drawn of its own (`<name>_bk`, never the old covered face): the back differs from the front, shows
//          no face (none of the eye colours the faces are drawn with), stands on the same feet and keeps within a few
//          pixels of the front's outline from its anchor; what is not drawn twice is said (HERO_ART.backs: gloves, crests,
//          tomes and the like read the same, a beard is hidden) and no back is a copy of its front; every look the game
//          composes (a spread of recruits of every calling in every rarity and band, with a path, and the people) has a
//          back for every layer (view/backs.js backLayers), and the rig takes it for view 'back' (view/rig.js)
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
import { loadPages } from './atlaspage.mjs';
const imp = f => import(path.join(ROOT, f));
const RARS = ['unc', 'rar', 'epi', 'leg', 'anc'], ART = 'tools/art/backs191.py';
const EYES = new Set(['42,22,14', '37,20,13']);      // (tools/art/heroes82.py EYE, EYE2; view/rig.js backData looks for them)
export async function data(){
  const out = [], { META, HERO_ART } = await imp('src/gfx/atlas-meta.js'), C = await imp('src/sim/classes.js'), BK = await imp('src/view/backs.js'), PG = loadPages();
  if (!HERO_ART || !HERO_ART.backs) return [F('error', 'backs', 'The atlas carries no HERO_ART.backs (what reads the same from behind, what is hidden).', 'tools/art/sprites.py')];
  const px = n => { const [x, y, w, h] = META[n], A = PG[META[n].length > 6 && (META[n][6] === 3 || META[n][6] === 1) ? (META[n][6] === 3 ? 3 : 2) : 1]; const o = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){ const k = ((y + j)*A.W + x + i)*4;      /* (each sprite read from its own page, R6)*/ o.push(A.px[k], A.px[k + 1], A.px[k + 2], A.px[k + 3]); } return o; };
  const box = n => { const m = META[n]; return [-m[4], -m[5], m[2] - m[4], m[3] - m[5]]; };      // left, top, right, bottom from the anchor
  const want = [];      // every layer that must have a back drawn
  for (const cls of C.CALLINGS) for (const r of RARS){ want.push(`hb_${cls}_${r}`, `hh_${cls}_${r}`, `hh_${cls}_${r}_3`, `ha_${cls}_${r}_2`, `ha_${cls}_${r}_3`); for (const b of [1, 2, 3]) want.push(`hbt_${cls}_${r}_${b}`); }
  for (const t of HERO_ART.tones) for (const f of HERO_ART.faces) want.push(`hk_${t}_${f}`);
  for (const h of HERO_ART.hair) for (const c of HERO_ART.hairCol) want.push(`hr_${h}_${c}`, `hr_${h}_${c}_c`);
  for (const p of Object.keys(HERO_ART.paths || {})) if (HERO_ART.paths[p][0]) want.push('hc_' + p);
  for (const n of Object.keys(META)) if (/^(tf_|hs_|np_)/.test(n) && !/_bk$/.test(n) && n !== 'tf_cart') want.push(n);
  for (const n of Object.keys(META)) if (/^ho_.*(shield_(heater|kite)|quiver|lute_lute|u_(orra|endless|silverstring))/.test(n) && !/_(bk|sd)$/.test(n)) want.push(n);
  let drawn = 0;
  for (const n of want){
    if (!META[n]){ out.push(F('error', 'backs', `The layer "${n}" is not in the atlas.`, 'tools/art/heroes82.py')); continue; }
    const b = n + '_bk'; if (!META[b]){ out.push(F('error', 'backs', `"${n}" has no back drawn ("${b}"): seen from behind it would fall back to the old covered face.`, ART)); continue; }
    drawn++;
    const P = px(n), Q = px(b), same = META[n][2] === META[b][2] && META[n][3] === META[b][3] && META[n][4] === META[b][4] && META[n][5] === META[b][5] && P.every((v, i) => v === Q[i]);
    if (same) out.push(F('error', 'backs', `The back of "${n}" is a copy of its front.`, ART));
    for (let i = 0; i < Q.length; i += 4) if (Q[i + 3] > 40 && EYES.has(`${Q[i]},${Q[i + 1]},${Q[i + 2]}`)){ out.push(F('error', 'backs', `The back of "${n}" shows a face (an eye's colour).`, ART)); break; }
    const f = box(n), k = box(b), body = /^(hk_|hb_|tf_|hs_|np_)/.test(n), lim = /^(hc_|ho_|hr_|ha_)/.test(n) ? 6 : 3;
    if (body && f[3] !== k[3]) out.push(F('error', 'backs', `The back of "${n}" does not stand on the front's feet (its foot row ${k[3]}, the front's ${f[3]}).`, ART));
    if (Math.abs(f[0] - k[0]) > lim || Math.abs(f[2] - k[2]) > lim || Math.abs(f[1] - k[1]) > lim + 1) out.push(F('error', 'backs', `The back of "${n}" strays from the front's outline (left, top, right ${k[0]}, ${k[1]}, ${k[2]} against ${f[0]}, ${f[1]}, ${f[2]}): the anchors no longer match.`, ART));
  }
  if (HERO_ART.backs.dup && HERO_ART.backs.dup.length) out.push(F('error', 'backs', `Backs drawn the same as their fronts were dropped and fall back: ${HERO_ART.backs.dup.slice(0, 6).join(', ')}.`, ART));
  // every layer a hero or one of the people can wear resolves from behind (a back of its own, the same, or hidden); a shield's side-on picture (_sd, iq-m5-428) is never seen from behind: its shield's own back is
  const lost = Object.keys(META).filter(n => /^(hk_|hr_|hd_|hb_|hh_|ha_|hgl_|hbt_|hc_|hp_|ho_|tf_|hs_|np_)/.test(n) && !/_(bk|sd)$/.test(n) && n !== 'tf_cart' && BK.backName(n) == null);
  if (lost.length) out.push(F('error', 'backs', `${lost.length} layers have no back and say nothing of it (${lost.slice(0, 6).join(', ')}): a look wearing one keeps the old covered face.`, 'src/view/backs.js'));
  for (const n of Object.keys(META)) if (/^hd_/.test(n) && !/_bk$/.test(n) && BK.backName(n) !== '') out.push(F('error', 'backs', `A beard ("${n}") would be drawn from behind.`, 'src/view/backs.js'));
  // the looks the game composes: recruits of every calling in every rarity and band, with a path, and the people
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};      // (the view's art makes images when loaded)
  const GA = await imp('src/view/gearart.js'), S = await imp('src/sim/subclasses.js'), N = await imp('src/sim/names.js'), R = (await imp('src/sim/rng.js')).rng(191), used = new Set();
  let looks = 0;
  for (const cls of C.CALLINGS) for (const r of RARS) for (const band of [1, 2, 3]){
    const pw = band === 1 ? 100 : band === 2 ? 400 : 900, it = (slot, kind) => ({slot, kind, name: 'Fine ' + kind, rar: r, power: pw});
    const h = {name: N.heroName(R, cls, used), cls, sub: band === 1 ? null : (S.SUBS_OF[cls] || [])[band % 2], gear: {chest: it('chest', 'chest'), helm: it('helm', 'helm'), boots: it('boots', 'boots'), gloves: it('gloves', 'gloves')}};
    const L = GA.gearLayers(h), body = L.filter(n => !/^(hw_|ho_)/.test(n)), B = BK.backLayers(body); looks++;
    if (!B) out.push(F('error', 'backs', `A ${cls} in ${r} gear at band ${band} (${body.join(', ')}) has a layer with no back.`, 'src/view/backs.js'));
    else if (B.some(n => /^hk_|^hb_/.test(n) && !/_bk$/.test(n))) out.push(F('error', 'backs', `A ${cls} from behind is drawn with its front body (${B.join(', ')}).`, 'src/view/backs.js'));
  }
  const rig = read('src/view/rig.js');
  if (!/backLayers\(bodyN\)/.test(rig) || !/L\.B = L\.mkB\(\)/.test(rig)) out.push(F('error', 'backs', 'The rig no longer takes the drawn back for view \'back\' (backLayers in buildLook, composed by L.mkB when first seen from behind).', 'src/view/rig.js'));
  if (!/crowd && !L\.trueBack/.test(rig)) out.push(F('error', 'backs', 'The people (a crowd) are never seen from behind though their backs are drawn.', 'src/view/rig.js'));
  out.push(F('info', 'backs', `${drawn} backs drawn of ${want.length} wanted; ${looks} composed looks checked; the atlas ${PG[1].W} x ${PG[1].H}.`, ART));
  return out;
}
