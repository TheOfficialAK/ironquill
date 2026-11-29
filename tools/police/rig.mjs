// Checks for iq-m5-065, movement and scale (the part-based rig, src/view/rig.js and src/view/rigdata.js):
//   data   every calling with every weapon and off-hand it can hold (sim/items.js KIT) has an attack, a cast and a
//          wind-up with frames; every pose the life engine, the closing beats and the puzzles ask for (anim.work) maps
//          to a cycle with frames; every attack's keys run in order from 0 to 1; every figure and beast in the atlas
//          that is drawn as a unit (heroes' bodies, townsfolk, the household, nurses, monsters, animals) maps to a figure
//          family with its regions or to a gait; every monster weapon has a style; the view draws through the rig and
//          keeps the switch back to the old drawing (ANIM.on); the bench seats a sitter at the hip (src/world/rules.js
//          BODY and SEAT) and is two cells long
import path from 'path';
import fs from 'fs';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));

export async function data(){
  await imp('src/sim/guild.js');      // (the sim's modules in their usual order)
  const out = [], at = 'src/view/rigdata.js', RD = await imp(at), I = await imp('src/sim/items.js'), C = await imp('src/sim/classes.js'), AM = await imp('src/gfx/atlas-meta.js');
  const frames = name => (RD.CYCLES[name] || []).length, atk = st => RD.ATTACKS[st] && RD.ATTACKS[st].keys.length >= 2;
  // every calling x every weapon kind it can hold (and its off-hand) x every pose: frames exist
  for (const cls of C.CALLINGS){ const K = I.KIT[cls]; if (!K){ out.push(F('error', 'rig', `The calling ${cls} has no kit to animate.`, 'src/sim/items.js KIT')); continue; }
    for (const wk of K.weapon) for (const ok of [null, ...K.offhand]){ const gear = {weapon: {kind: wk, name: 'Fine ' + wk, rar: 'unc'}, offhand: ok ? {kind: ok, name: ok, rar: 'unc'} : null};
      const st = RD.heroStyle(cls, gear), cs = RD.heroCast(cls, gear);
      if (!atk(st)) out.push(F('error', 'rig', `A ${cls} with a ${wk}${ok ? ' and a ' + ok : ''} attacks in the style "${st}", which has no frames.`, at));
      if (!atk(cs)) out.push(F('error', 'rig', `A ${cls} with a ${wk}${ok ? ' and a ' + ok : ''} casts in the style "${cs}", which has no frames.`, at));
      if (!RD.WINDUP[st]) out.push(F('error', 'rig', `The attack style "${st}" (${cls}, ${wk}) has no wind-up.`, at));
      if (ok && RD.PAIRED[ok] && !atk('dual')) out.push(F('error', 'rig', `Paired weapons (${cls}, ${ok}) have no off-hand blow.`, at)); }
    for (const p of ['walk', 'run', 'idle', 'crouch', 'tuck']) if (!frames(p)) out.push(F('error', 'rig', `The pose "${p}" has no frames.`, at)); }
  if (!atk('bash')) out.push(F('error', 'rig', 'The shield bash has no frames.', at));
  for (const [st, A] of Object.entries(RD.ATTACKS)){ const t = A.keys.map(k => k.t); if (t[0] !== 0 || t[t.length - 1] !== 1 || t.some((v, i) => i && v <= t[i - 1])) out.push(F('error', 'rig', `The attack "${st}" has keys out of order (they must run from 0 to 1).`, at)); if (!(A.dur > .15 && A.dur < 1.2)) out.push(F('warn', 'rig', `The attack "${st}" lasts ${A.dur}s.`, at)); }
  // every anim.work value the game sets maps to a pose with frames
  const src = ['src/sim/run.js', 'src/sim/puzzles.js', 'src/sim/questrun.js', 'src/sim/scene.js', 'src/view/citymap.js', 'src/view/hallmap.js', 'src/view/campmap.js', 'src/view/townstage.js', 'src/view/perform.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  const works = new Set(); for (const m of src.matchAll(/(?:anim\.work\s*=\s*|verb:\s*|B\('act',\s*'[a-z0-9]+',\s*)'([a-z]+)'/g)) works.add(m[1]);
  for (const w of works){ if (['pray', 'dance', 'stand'].includes(w) && !RD.WORK_POSE[w]) continue; const p = RD.WORK_POSE[w]; if (!p) out.push(F('error', 'rig', `Units are set to "${w}" (anim.work) but the rig has no pose for it.`, at + ' WORK_POSE')); else if (!frames(p)) out.push(F('error', 'rig', `The pose "${p}" (for "${w}") has no frames.`, at)); }
  // every unit kind in the atlas maps to a figure family or a gait
  const unitNames = Object.keys(AM.META).filter(n => /^(hb_|tf_|np_|hs_|a_|mb_|mq_|mc_|ms_|skel)/.test(n) && !/^a_(crown)/.test(n));
  for (const n of unitNames){ const f = RD.familyOf([n]); if (!f || !(RD.FAMILY[f] || RD.GAITS.includes(f) || f === 'upright')) out.push(F('error', 'rig', `The unit sprite "${n}" maps to no rig or gait.`, at + ' familyOf')); }
  for (const n of Object.keys(AM.META).filter(n => /^mw_/.test(n))) if (!RD.MON_STYLE[n]) out.push(F('error', 'rig', `The monster weapon "${n}" has no attack style.`, at + ' MON_STYLE'));
  // iq-m5-080 (the monsters redrawn): every family x role x body x head the builder can make is in the atlas, its biped
  // layers all on the monsters' grid the rig's regions are measured on (30x38, feet at 14,35), with a style for its
  // blow and frames for every pose it plays; the great forms and the old looks the view swaps in exist; a crown for
  // every beast, crawler and swarm
  { const M = await imp('src/sim/monsters.js'), META = AM.META, GRID = [30, 38, 14, 35], seen = new Set();
    for (const ref of [false, true]) for (const [fam, roles] of Object.entries(M.ROLEBODY)) for (const [role, looks] of Object.entries(roles)) for (const look of looks) for (let head = 0; head < 3; head++){
      M.REF353.on = ref; const L = M.layersFor({fam, look, role, el: 'physical', head}), key = L.join('|'); M.REF353.on = true;      /* (the old parts too: a master's look is made of them, iq-m5-353) */ if (seen.has(key)) continue; seen.add(key);
      for (const n of L) if (!META[n]) out.push(F('error', 'monsters', `The ${fam} ${role} (${look}) asks for sprite "${n}", which is not in the atlas.`, 'tools/art/monsters80.py'));
      if (L.length > 1){ for (const n of L) if (META[n] && META[n].slice(2).join() !== GRID.join()) out.push(F('error', 'monsters', `The layer "${n}" is not on the monsters' grid (${GRID.join(', ')}), so the rig would cut it wrong.`, 'tools/art/monsters80.py'));
        if (RD.familyOf(L) !== 'mon') out.push(F('error', 'monsters', `The ${fam} ${look} does not move on the monsters' rig.`, at + ' familyOf'));
        const w = L.find(n => /^mw_/.test(n)); if (!w || !atk(RD.MON_STYLE[w])) out.push(F('error', 'monsters', `The ${fam} ${role} (${look}) has no blow with frames.`, at + ' MON_STYLE')); }
      else { const f = RD.familyOf(L); if (!RD.GAITS.includes(f) && f !== 'mon') out.push(F('error', 'monsters', `The ${fam} ${look} (${L[0]}) has no gait.`, at + ' familyOf'));
        if (f !== 'mon' && !RD.CROWN_AT[L[0]]) out.push(F('warn', 'monsters', `A champion ${look} has no place for its crown.`, at + ' CROWN_AT')); } }
    for (const p of ['walk', 'run', 'idle']) if (!frames(p) || !(RD.GAIT[p] || []).length) out.push(F('error', 'monsters', `The pose "${p}" has no frames for monsters (figures or gaits).`, at));
    for (const [k, v] of Object.entries(RD.GREAT_LOOK)){ if (!META[v]) out.push(F('error', 'monsters', `The great form "${v}" is not in the atlas.`, 'tools/art/monsters80.py'));
      if (!seen.has(k)) out.push(F('error', 'monsters', `A great form stands in for "${k}", which the builder never makes.`, at + ' GREAT_LOOK')); }
    for (const [k, L] of Object.entries(RD.OLD_LOOK)) for (const n of L) if (!META[n] || !META[k]) out.push(F('error', 'monsters', `The old look "${k}" is drawn as "${n}", which is not in the atlas.`, at + ' OLD_LOOK'));
    if (!(RD.FAMILY.mon.head < RD.FAMILY.mon.legs && RD.FAMILY.mon.arm[1] > RD.FAMILY.mon.head && RD.FAMILY.mon.arm[2] < RD.FAMILY.mon.legs)) out.push(F('error', 'monsters', 'The monsters\' rig regions overlap (head, arm, legs).', at + ' FAMILY.mon')); }
  // the view draws through the rig, with the switch back
  const W = fs.readFileSync(path.join(ROOT, 'src/view/world.js'), 'utf8'), RG = fs.readFileSync(path.join(ROOT, 'src/view/rig.js'), 'utf8');
  if (!/rigDraw\(/.test(W)) out.push(F('error', 'rig', 'The world view does not draw units through the rig.', 'src/view/world.js'));
  if (!/ANIM\s*=\s*\{on:\s*true/.test(RG) || !/ANIM\.on/.test(W)) out.push(F('error', 'rig', 'The rig has lost its switch back to the old drawing (ANIM.on).', 'src/view/rig.js'));
  if (/from '\.\.\/sim\//.test(RG) || /\bg\.(heroes|realm|guild)\b/.test(RG)) out.push(F('error', 'rig', 'The rig reaches into the sim; it must only read what a unit shows.', 'src/view/rig.js'));
  // a bench seats two at the hip
  { const R = await imp('src/world/rules.js'), PA = await imp('src/view/propart.js');
    if (!R.BODY || !(R.BODY.seat > 0)) out.push(F('error', 'rig', 'The body\'s landmarks (BODY) are missing.', 'src/world/rules.js'));
    for (const id of ['bench', 'stonebench']){ const md = PA.MODELS[id](0, 1); if (Math.max(md.w, md.h) < 2) out.push(F('error', 'rig', `"${id}" is one cell long: two people cannot sit on it.`, 'src/view/propart.js'));
      const s = md.dims && md.dims.seat; if (!s || Math.abs(s/R.PERSON - R.BODY.seat) > .06) out.push(F('error', 'rig', `"${id}" has its seat at ${s ? (s/R.PERSON).toFixed(2) : 'nothing'} people; a sitter's hip is ${R.BODY.seat}.`, 'src/view/propart.js')); } }
  return out;
}
