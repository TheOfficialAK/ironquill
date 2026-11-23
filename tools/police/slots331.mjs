// Skill slots (iq-m5-331; the user, 23 Nov): four active skills carried, a fifth from level 40 and a sixth from level 80;
// passives never take a slot; the Steward fills a new slot by use; a locked slot shows the level that opens it.
//   data   for every calling and path at levels 1 to 100: as many slots as the level opens (4, 5 at 40, 6 at 80), each
//          filled while active skills are known, never a passive; a slot not yet open cannot be carried into or given to
//          the Steward; an old save's four-slot list (a slot set down, the skill set down kept past it) reads the same
//          four and its new slots fall to the Steward, never the skill set down; the tips, the handbook and the talk bank
//   sim    a fight at level 85 takes six active skills in, and more than four different ones are cast
// The canary: a loadout held to four at every level must be caught (canary()).
// Run on its own: node tools/police/slots331.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

export function slotsFaults(S, CL, SUBS_OF){
  const out = [], want = lv => lv >= 80 ? 6 : lv >= 40 ? 5 : 4;
  for (const cls of CL) for (const sub of [null, ...((SUBS_OF || {})[cls] || [])]) for (const lv of [1, 12, 39, 40, 79, 80, 100]){
    if (sub && lv < 10) continue; const h = {cls, lv, sub: sub || undefined}, at = `${cls}${sub ? ' (' + sub + ')' : ''} level ${lv}`;
    const K = Object.keys(S.known(h)).filter(id => !S.isPassive(id)), sl = S.loadoutSlots(h);
    if (sl.length !== want(lv)) out.push(F('error', 'logic', `A ${at} has ${sl.length} skill slots, not ${want(lv)}.`, 'src/sim/skills.js slotsFor'));
    if (sl.filter(Boolean).length < Math.min(want(lv), K.length)) out.push(F('error', 'logic', `A ${at} leaves a slot empty with ${K.length} active skills known.`, 'src/sim/skills.js loadoutSlots'));
    if (sl.some(z => z && S.isPassive(z.id))) out.push(F('error', 'logic', `A ${at} carries a passive in a slot.`, 'src/sim/skills.js loadoutSlots'));
    if (S.lockedSlots(h).length !== 6 - want(lv) || S.lockedSlots(h).some(z => z.lv !== S.slotOpensAt(z.i) || z.lv <= lv)) out.push(F('error', 'ui', `A ${at}: the locked slots and their levels are wrong.`, 'src/sim/skills.js lockedSlots'));
    if (want(lv) < 6 && K.length){ const r = S.carrySkill(h, K[0], undefined, 5); if (r.ok) out.push(F('error', 'logic', `A ${at} carried a skill into a slot not open yet.`, 'src/sim/skills.js carrySkill')); }
  }
  // an old save: a mage of 30 with slot 2 set down, the list as iq-m5-314 wrote it, then grown to 85
  for (const cls of CL){ const h = {cls, lv: 30}, s0 = S.loadoutSlots(h); if (!s0[1]) continue; const down = s0[1].id; S.setDownSkill(h, down); const four = S.loadoutSlots(h).map(z => z && z.id);
    h.lv = 85; const six = S.loadoutSlots(h), at = `An old ${cls}'s slots grown to level 85`;
    if (six.length !== 6) { out.push(F('error', 'logic', `${at}: ${six.length} slots.`, 'src/sim/skills.js loadoutSlots')); continue; }
    if (six[1]) out.push(F('error', 'logic', `${at}: the slot set down is filled again.`, 'src/sim/skills.js loadoutSlots'));
    if (six.some(z => z && z.id === down)) out.push(F('error', 'logic', `${at}: the skill set down was picked back.`, 'src/sim/skills.js loadoutSlots'));
    if (six.slice(4).some(z => z && z.by !== 'steward')) out.push(F('error', 'logic', `${at}: a new slot is not the Steward's.`, 'src/sim/skills.js loadoutSlots'));
    if ([0, 2, 3].some(i => (six[i] && six[i].id) !== four[i] && four[i] && S.known(h)[four[i]])) out.push(F('info', 'logic', `${at}: an earlier slot reads differently (the Steward's picks may move as skills are learned).`, 'src/sim/skills.js loadoutSlots'));
  }
  return out;
}
export async function data(){
  const S = await imp('src/sim/skills.js'), C = await imp('src/sim/classes.js'), SB = await imp('src/sim/subclasses.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), TB = await imp('src/sim/talkbank.js');
  const out = slotsFaults(S, C.CALLINGS, SB.SUBS_OF);
  for (const k of ['lockedSlot', 'carried', 'skills']){ const t = TP.tipOf(k); if (!t || !t.what || !t.how) out.push(F('error', 'language', `The tip '${k}' is missing or has no HOW.`, 'src/view/tips.js'));
    else if (!/40/.test(t.what + ' ' + t.forWhat + ' ' + t.how) || !/80/.test(t.what + ' ' + t.forWhat + ' ' + t.how)) out.push(F('error', 'language', `The tip '${k}' does not say the slots open at 40 and 80.`, 'src/view/tips.js')); }
  { const P = (HB.HANDBOOK || []).find(p => p.id === 'skills'), txt = P ? JSON.stringify(P) : ''; if (!/level 40/.test(txt) || !/level 80/.test(txt)) out.push(F('error', 'language', 'The handbook\'s skills page does not say a slot opens at levels 40 and 80.', 'src/view/handbook.js')); }
  { const T = (TB.TOPICS || []).find(t => t.id === 'slot_open'), FE = (TB.FEATURES || {})['iq-m5-331']; if (!T || !FE || !(FE.topics || []).includes('slot_open')) out.push(F('error', 'language', 'No talk for a slot opening (the talk bank\'s slot_open, FEATURES[\'iq-m5-331\']).', 'src/sim/talkbank.js')); }
  return out;
}
export async function sim(){
  const out = [], R = await imp('src/sim/run.js'), S = await imp('src/sim/skills.js');
  const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']].map(([name, cls]) => ({name, cls, lv: 85}));
  const run = R.newRun({seed: 3310, party, level: 85, grade: 8, floors: 1}), cast = new Map();
  for (const h of run.heroes){ const n = (h.skills || []).filter(q => q.kind !== 'passive').length; if (n !== 6) out.push(F('error', 'logic', `${h.name} (level 85) goes into a fight with ${n} active skills, not six.`, 'src/sim/run.js newRun')); }
  while (!run.result && run.t < 1500){ R.step(run); for (const e of run.events || []) if (e.type === 'skill'){ const s = cast.get(e.id) || new Set(); s.add(e.sid); cast.set(e.id, s); } run.events.length = 0; }
  const most = Math.max(0, ...[...cast.values()].map(s => s.size));
  if (most <= 4) out.push(F('error', 'logic', `In a fight at level 85 no hero cast more than ${most} different skills: the new slots are not used.`, 'src/sim/run.js skillStep'));
  return out;
}
/* a loadout held to four at every level must be caught */
export async function canary(){
  const S = await imp('src/sim/skills.js'), C = await imp('src/sim/classes.js');
  const four = h => S.loadoutSlots(Object.assign({}, h, {lv: Math.min(39, h.lv || 1)})), bad = Object.assign({}, S, {loadoutSlots: four, lockedSlots: h => S.lockedSlots(Object.assign({}, h, {lv: Math.min(39, h.lv || 1)}))});
  return slotsFaults(bad, ['mage'], {}).length > 0;
}
if (import.meta.url === `file://${process.argv[1]}`) Promise.all([data(), sim()]).then(([a, b]) => { const f = a.concat(b); for (const x of f) console.log(x.sev, x.text); console.log(f.filter(x => x.sev === 'error').length ? `${f.length} faults` : 'skill slots hold at 40 and 80'); });
