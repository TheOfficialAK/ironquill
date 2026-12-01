// The mass grammar (BC2 with the Quarter's rooms, iq-m5-307; the buildings design D1A, D2B): src/world/masses.js picks a
// building's masses, view/buildart.js paints them as one solid.
//   data  every Guild Quarter building (its real footprint from sim/hallgrid.js) at tiers I to V: its masses inside the
//         footprint, above the ground, the towers and stacks over the eaves, never two on the same ground, a round tower
//         square; the shaped uses have masses by their top tier; every town kind in every country shaped by its masses, never over its front door (R10b); the
//         sim's footprints and doors are the same with the grammar as without (nothing is read back from the view)
// Run on its own: node tools/police/masses307.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

export async function judge(mutate){ await imp('src/view/citymap.js'); const BA = await imp('src/view/buildart.js'), HG = await imp('src/sim/hallgrid.js'), M = await imp('src/world/masses.js');
  const bad = [], P = {id: 'hall', kind: 'guild'}, foot = Object.assign({}, HG.PLAN, HG.GROUNDS_B || {}, HG.WINGS_B || {}, HG.WARD_B || {}); let shaped = 0;
  for (const [id, f] of Object.entries(foot)){ if (!f || !f.svc) continue;
    for (let t = 1; t <= 5; t++){ const sp = BA.makeSpec({svc: f.svc, x: 0, y: 0, w: f.w, h: f.h, doors: [], tier: t}, P); let ms = sp.masses || []; if (mutate) ms = mutate(ms, sp);
      for (const e of M.massFaults(sp, ms)) bad.push(`tier ${t}: ${e}`); if (t === 5 && ms.length) shaped++;
      if (t === 5 && M.MASS_RULES[f.svc] && !ms.length && !sp.roof) bad.push(`${f.svc} has rules but no masses at tier V`); } }
  for (const style of ['village', 'town', 'capital', 'port', 'mining', 'hold', 'stilt']) for (const svc of M.LANDMARKS) for (const [w, hh] of [[9, 7], [6, 5], [12, 9]]){
    const sp = BA.makeSpec({svc, x: 0, y: 0, w, h: hh, doors: [[3, hh, 0, 1]]}, {id: 'p-' + style, kind: 'town', style}); let ms = sp.masses || []; if (mutate) ms = mutate(ms, sp);
    for (const e of M.massFaults(sp, ms)) bad.push(`${style} ${w}x${hh}: ${e}`); }
  for (const style of ['village', 'town', 'capital', 'port', 'mining', 'hold', 'stilt']) for (const svc of ['home', 'inn', 'tavern', 'apothecary', 'shrine', 'guild']) for (const [w, hh] of [[8, 4], [6, 5], [4, 4], [12, 9], [20, 15]]){      /* (R10b: every town kind in every country) */
    const sp = BA.makeSpec({svc, x: 0, y: 0, w, h: hh, doors: [[Math.floor(w/2), hh, 0, 1]]}, {id: 'p-' + style, kind: 'town', style}); let ms = sp.masses || []; if (mutate) ms = mutate(ms, sp);
    for (const e of M.massFaults(sp, ms)) bad.push(`${style} ${svc} ${w}x${hh}: ${e}`);
    const fd = (sp.doors || []).find(d => d.side === 'A'); if (fd) for (const m of ms) if (m.y1 >= hh - .05 && fd.at > m.x0 + .2 && fd.at < m.x1 - .2) bad.push(`${style} ${svc} ${w}x${hh}: a ${m.k} over the front door`); }
  const row = BA.makeSpec({svc: 'home', x: 3, y: 4, w: 8, h: 4, doors: [[5, 8, 0, 1]], tier: 1}, {id: 'p-town', kind: 'town', style: 'town'}); if (!(row.masses || []).length) bad.push('a town home in a row has no gable to the street (R10b)');
  return {bad, shaped}; }

export async function data(){ const out = [], {bad, shaped} = await judge();
  for (const b of bad.slice(0, 8)) out.push(F('error', 'the mass grammar', b, 'src/world/masses.js'));
  if (!bad.length) out.push(F('info', 'the mass grammar', `${shaped} Quarter buildings shaped by their masses at tier V, every mass inside its footprint; the towns' kinds shaped, never over a door.`, 'src/world/masses.js'));
  return out; }

/* the canary: a tower pushed out past its footprint and two masses on one ground must be caught */
export async function canary(){ const a = (await judge((ms, sp) => ms.length ? ms.map((m, i) => i ? m : Object.assign({}, m, {x1: sp.w + 2})) : ms)).bad.some(s => /outside its footprint/.test(s));
  const b = (await judge((ms) => ms.length ? ms.concat([Object.assign({}, ms[0])]) : ms)).bad.some(s => /same ground/.test(s));
  return a && b && !(await judge()).bad.length; }

if (import.meta.url === `file://${process.argv[1]}`){ for (const f of await data()) console.log(f.sev, f.text); console.log('canary', await canary()); }
