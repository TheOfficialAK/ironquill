// The four skill slots in the player's hands (iq-m5-314; the user, 17 Nov: "unequipping and equipping skills ... its
// misleading and doesnt let me know if its actually being done").
//   data   for every calling at several levels: a skill set down leaves its slot free and is never picked back by the
//          Steward, carrying fills a free slot, with all four full nothing moves until a slot is chosen, a chosen slot
//          replaces only that slot, a free slot given back to the Steward fills, a list with no marks (every old save)
//          reads exactly as before, and the tips carry a HOW
// The canary: a loadout that lets the Steward pick a skill set down straight back must be caught (canary()).
// Run on its own: node tools/police/skillslots314.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

export function slotFaults(S, CL){
  const out = [], ids = h => S.loadout(h).map(z => z.id);
  for (const cls of CL) for (const lv of [3, 12, 30, 60]){ const h = {cls, lv}, K = Object.keys(S.known(h)).filter(id => !(S.isPassive && S.isPassive(id))), at = `${cls} level ${lv}`;
    const before = ids(h); if (before.length < Math.min(4, K.length)) out.push(F('error', 'logic', `A fresh ${at} carries ${before.length} skills with ${K.length} known.`, 'src/sim/skills.js loadout'));
    if (!before.length) continue;
    const down = before[0]; S.setDownSkill(h, down);
    const sl = S.loadoutSlots(h); if (sl[0]) out.push(F('error', 'logic', `A ${at}: the slot of a skill set down is not free.`, 'src/sim/skills.js setDownSkill'));
    if (ids(h).includes(down)) out.push(F('error', 'logic', `A ${at}: the Steward picked a skill set down straight back.`, 'src/sim/skills.js loadoutSlots'));
    const other = K.find(id => !ids(h).includes(id) && id !== down);
    if (other){ const r = S.carrySkill(h, other); if (!r.ok || r.slot !== 0 || S.loadoutSlots(h)[0].id !== other || S.loadoutSlots(h)[0].by !== 'you') out.push(F('error', 'logic', `A ${at}: carrying a skill did not fill the free slot as chosen by you.`, 'src/sim/skills.js carrySkill'));
      if (ids(h).includes(down)) out.push(F('error', 'logic', `A ${at}: a skill set down came back once another was carried.`, 'src/sim/skills.js handSlots')); }
    const full = S.loadoutSlots(h).every(Boolean), spare = K.find(id => !ids(h).includes(id));
    if (full && spare){ const was = ids(h).join(), r = S.carrySkill(h, spare); if (r.ok || ids(h).join() !== was) out.push(F('error', 'logic', `A ${at}: carrying with four full moved a skill without a slot chosen.`, 'src/sim/skills.js carrySkill'));
      const r2 = S.carrySkill(h, spare, undefined, 2), now = S.loadoutSlots(h); if (!r2.ok || !now[2] || now[2].id !== spare) out.push(F('error', 'logic', `A ${at}: a chosen slot was not replaced.`, 'src/sim/skills.js carrySkill')); }
    S.setDownSkill(h, ids(h)[0]); const fi = S.loadoutSlots(h).findIndex(z => !z); if (fi >= 0){ const left = K.filter(id => !ids(h).includes(id) && !(h.loadout || []).includes('-' + id)); S.stewardSlot(h, fi); if (left.length && !S.loadoutSlots(h)[fi]) out.push(F('error', 'logic', `A ${at}: a slot given back to the Steward stayed free.`, 'src/sim/skills.js stewardSlot')); }
    const old = {cls, lv, loadout: K.slice(0, 2)}, r = S.loadoutSlots(old); if (r.slice(0, 2).some((z, i) => !z || z.id !== K[i] || z.by !== 'you')) out.push(F('error', 'logic', `A ${at}: an old list of chosen skills is no longer read first.`, 'src/sim/skills.js loadoutSlots')); }
  return out;
}
export async function data(){
  const S = await imp('src/sim/skills.js'), C = await imp('src/sim/classes.js'), TP = await imp('src/view/tips.js'), out = slotFaults(S, C.CALLINGS);
  for (const k of ['carried', 'freeSlot']){ const t = TP.tipOf(k); if (!t || !t.what || !t.how) out.push(F('error', 'language', `The tip '${k}' is missing or has no HOW.`, 'src/view/tips.js')); }
  return out;
}
/* a loadout that lets the Steward re-pick what was set down must be caught */
export async function canary(){
  const S = await imp('src/sim/skills.js'), bad = Object.assign({}, S, {setDownSkill: (h, id) => { h.loadout = (h.loadout || []).filter(x => x !== id); }});
  return slotFaults(bad, ['ranger']).length > 0;
}
if (import.meta.url === `file://${process.argv[1]}`) data().then(f => { for (const x of f) console.log(x.level || x.sev || '', x.msg || x.text || JSON.stringify(x)); console.log(f.length ? `${f.length} faults` : 'skill slots hold'); });
