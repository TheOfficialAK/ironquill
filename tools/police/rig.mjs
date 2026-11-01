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
  const src = ['src/sim/run.js', 'src/sim/puzzles.js', 'src/sim/questrun.js', 'src/sim/scene.js', 'src/view/citymap.js', 'src/view/hallmap.js', 'src/view/campmap.js', 'src/view/townstage.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  const works = new Set(); for (const m of src.matchAll(/(?:anim\.work\s*=\s*|verb:\s*|B\('act',\s*'[a-z0-9]+',\s*)'([a-z]+)'/g)) works.add(m[1]);
  for (const w of works){ if (['pray', 'dance', 'stand'].includes(w) && !RD.WORK_POSE[w]) continue; const p = RD.WORK_POSE[w]; if (!p) out.push(F('error', 'rig', `Units are set to "${w}" (anim.work) but the rig has no pose for it.`, at + ' WORK_POSE')); else if (!frames(p)) out.push(F('error', 'rig', `The pose "${p}" (for "${w}") has no frames.`, at)); }
  // every unit kind in the atlas maps to a figure family or a gait
  const unitNames = Object.keys(AM.META).filter(n => /^(hb_|tf_|np_|hs_|a_|mb_|mq_|mc_|ms_|skel)/.test(n) && !/^a_(crown)/.test(n));
  for (const n of unitNames){ const f = RD.familyOf([n]); if (!f || !(RD.FAMILY[f] || RD.GAITS.includes(f) || f === 'upright')) out.push(F('error', 'rig', `The unit sprite "${n}" maps to no rig or gait.`, at + ' familyOf')); }
  for (const n of Object.keys(AM.META).filter(n => /^mw_/.test(n))) if (!RD.MON_STYLE[n]) out.push(F('error', 'rig', `The monster weapon "${n}" has no attack style.`, at + ' MON_STYLE'));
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
