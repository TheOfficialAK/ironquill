// Passives always on (iq-m5-318; the user, 18 Nov, choosing A: "this is how games work").
//   data   for every calling and path at several levels: no passive is ever in one of the four slots (fresh, an old list
//          that named one, a marked list that named one, CARRY IT refused); every passive known goes into the fight
//          (fightSkills), and a fight's hero gets its stat when nothing carries it (run.js refresh); the item card's numbers
//          read it too (heroFight); the tips carry a HOW
// The canary: a loadout that lets a passive into a slot must be caught (canary()).
// Run on its own: node tools/police/passive318.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

export function passiveFaults(S, CL, SUBS_OF){
  const out = [];
  for (const cls of CL) for (const sub of [null, ...(SUBS_OF[cls] || [])]) for (const lv of [12, 30, 60]){
    const h = {cls, lv, sub}, at = `${cls}${sub ? ' (' + sub + ')' : ''} level ${lv}`, K = Object.keys(S.known(h)), pas = K.filter(S.isPassive);
    const inSlot = hh => S.loadoutSlots(hh).some(z => z && S.isPassive(z.id));
    if (inSlot(h)) out.push(F('error', 'logic', `A fresh ${at} carries a passive in a slot.`, 'src/sim/skills.js stewardOrder'));
    if (!pas.length) continue;
    if (inSlot({cls, lv, sub, loadout: [pas[0]]})) out.push(F('error', 'logic', `A ${at}: an old save's list naming a passive still puts it in a slot.`, 'src/sim/skills.js oldLoadout'));
    if (inSlot({cls, lv, sub, loadout: [pas[0], '*', '*', '*']})) out.push(F('error', 'logic', `A ${at}: a marked list naming a passive still puts it in a slot.`, 'src/sim/skills.js loadoutSlots'));
    const hc = {cls, lv, sub}; const r = S.carrySkill(hc, pas[0]); if (r.ok || inSlot(hc)) out.push(F('error', 'logic', `A ${at}: CARRY IT put a passive in a slot.`, 'src/sim/skills.js carrySkill'));
    const fs = S.fightSkills(h).map(q => q.id); for (const id of pas) if (!fs.includes(id)) out.push(F('error', 'logic', `A ${at}: the passive ${id} is known but not taken into the fight.`, 'src/sim/skills.js fightSkills'));
    const act = K.filter(id => !S.isPassive(id)); if (S.loadout(h).length < Math.min(4, act.length)) out.push(F('error', 'logic', `A ${at}: fewer than four active skills carried with ${act.length} known.`, 'src/sim/skills.js loadout'));
  }
  return out;
}
export async function data(){
  const S = await imp('src/sim/skills.js'), C = await imp('src/sim/classes.js'), SB = await imp('src/sim/subclasses.js'), TP = await imp('src/view/tips.js'), R = await imp('src/sim/run.js');
  const out = passiveFaults(S, C.CALLINGS, SB.SUBS_OF);
  // in a fight: a knight of level 40 knows Guardian; his four carried are actives, and his armour still has the +5%
  const p = {name: 'Test', cls: 'knight', lv: 40}, run = R.newRun({seed: 4242, party: [p, {name: 'Test2', cls: 'cleric', lv: 40}], level: 40, grade: 3});
  const h = run.heroes[0], g = (h.skills || []).find(q => q.id === 'k_guard');
  if (!g) out.push(F('error', 'logic', 'A knight of level 40 goes into a fight without Guardian, a passive he knows.', 'src/sim/run.js newRun'));
  else if (S.loadout(p).some(z => z.id === 'k_guard')) out.push(F('error', 'logic', 'Guardian is carried in a slot.', 'src/sim/skills.js loadout'));
  else if (!(h.st && h.st.armour >= .05 - 1e-9)) out.push(F('error', 'logic', 'Guardian known but not carried: its armour is not on the knight in the fight.', 'src/sim/run.js refresh'));
  { const A = R.heroFight({cls: 'knight', lv: 40, gear: h.gear}), B = R.heroFight({cls: 'knight', lv: 11, gear: h.gear});
    if (!(A.tough > 0 && B.tough > 0)) out.push(F('error', 'logic', 'heroFight gave no toughness.', 'src/sim/run.js heroFight')); }
  for (const k of ['passiveSkills', 'skill:k_guard', 'skill:s_aim']){ const t = TP.tipOf(k); if (!t || !t.what || !t.how || !/always on/i.test(t.forWhat + ' ' + t.what + ' ' + t.how)) out.push(F('error', 'language', `The tip '${k}' is missing, has no HOW or does not say it is always on.`, 'src/view/tips.js')); }
  return out;
}
/* a loadout that lets a passive into a slot must be caught */
export async function canary(){
  const S = await imp('src/sim/skills.js'), C = await imp('src/sim/classes.js'), SB = await imp('src/sim/subclasses.js');
  const first = h => { const K = S.known(h); return Object.keys(K).sort((a, b) => S.isPassive(b) - S.isPassive(a)).slice(0, 4).map(id => ({id, rank: K[id], by: 'steward'})); }, bad = Object.assign({}, S, {loadoutSlots: first, loadout: first});
  return passiveFaults(bad, ['knight'], SB.SUBS_OF).length > 0;
}
if (import.meta.url === `file://${process.argv[1]}`) data().then(f => { for (const x of f) console.log(x.level || x.sev || '', x.msg || x.text || JSON.stringify(x)); console.log(f.length ? `${f.length} faults` : 'passives always on'); });
