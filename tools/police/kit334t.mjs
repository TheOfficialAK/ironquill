// iq-m5-334t's checks (the user, 25 Nov: "refresh it but nothing too game changing. basic stuff"; "funny i somtimes have 2 keys"):
//   data  the rope and antidotes in the packs by length where called for (sim/itemuse.js packPlan, 15 Dec) with their words on the belt's sheet,
//         their tips and HOWs, their icons; the belt nine slots wide at most (a thumb's tap on the iPhone 16 Pro, 25
//         units a slot), the key only while held on its floor; a floor's key reset when the party goes down
//   sim   real contracts at Grades II to VI: never two keys on the belt, a key that rode down never opens a vault; every
//         rope and antidote used is drawn and kept, an antidote drunk only with poison in the hero, a rope only at a
//         crossing; nothing below none
import { F, read } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export async function data(){
  const out = [], err = (t, w) => out.push(F('error', 'ui', t, w));
  const IU = await imp('src/sim/itemuse.js'), MN = await imp('src/sim/monsters.js'), want = {cross: true, roster: [{fam: 'brood', el: 'poison'}], fams: MN.FAMILIES, party: [{cls: 'knight'}, {cls: 'ranger'}, {cls: 'mage'}, {cls: 'rogue'}]};      /* (15 Dec: packed by the Steward's list, sim/itemuse.js packPlan: rope where a crossing can be met, remedies against venom) */
  const p1 = IU.packPlan(Object.assign({floors: 1}, want)).n, p7 = IU.packPlan(Object.assign({floors: 7}, want)).n;
  for (const k of ['rope', 'antidote']){ if (!(p1[k] >= 1)) err(`A one-floor dungeon that calls for ${k} packs none.`, 'src/sim/itemuse.js packPlan'); if (!(p7[k] > p1[k])) err(`A long dungeon packs no more ${k} than a short one.`, 'src/sim/itemuse.js packPlan');
    if (!IU.USE_POSE[k]) err(`${k} has no pose when used.`, 'src/sim/itemuse.js USE_POSE');
    if (!IU.ITEM_TIPS[k] || !IU.ITEM_TIPS[k].how) err(`${k} has no tip with its HOW.`, 'src/sim/itemuse.js ITEM_TIPS');
    const run = {ilog: {[k]: {n: 2, who: ['Wren'], slips: 1}}, supplies: {[k]: 1}}; if (!IU.useLines(run, k).length || IU.useLines(run, k).some(l => /undefined|NaN/.test(l))) err(`The belt's sheet has no clean words for ${k}.`, 'src/sim/itemuse.js useLines'); }
  if (p1.pot_hp > 5) err('A one-floor dungeon is packed with too many draughts.', 'src/sim/itemuse.js packPlan');
  const M = await imp('src/gfx/atlas-meta.js'); for (const k of ['rope', 'antidote', 'key', 'scroll']) if (!M.META['c_' + k]) err(`No belt icon c_${k}.`, 'tools/art/kit334t.py');
  const H = read('src/view/hud.js'), T = read('src/view/tips.js');
  const SK = (H.match(/const SUP_KEYS = \[([^\]]+)\]/) || [])[1]; const n = SK ? SK.split(',').length : 0;
  if (!SK || n > 9) err(`The belt holds ${n} slots: more than nine do not leave a thumb's tap on the iPhone 16 Pro.`, 'src/view/hud.js SUP_KEYS');
  if (SK && (/'key'/.test(SK))) err('The vault key has a slot of its own on the belt: it should show only while held on its floor.', 'src/view/hud.js SUP_KEYS');
  if (!/const beltKeys = \(S, run\) => \{[^\n]*return S\.key > 0 \? K\.slice\(0, 8\)\.concat\('key'\) : K;/.test(H)) err('The belt does not show the key only while one is held.', 'src/view/hud.js beltKeys');
  for (const k of ['rope', 'antidote']){ if (!new RegExp(`\\n  ${k}: \\['`).test(H)) err(`The belt's sheet has no words for ${k}.`, 'src/view/hud.js SUPPLY'); if (!new RegExp(`\\n  ${k}: \\['`).test(T)) err(`${k} has no supply tip.`, 'src/view/tips.js SUPPLY_TIPS'); if (!new RegExp(`${k}: 'Packed`).test(T)) err(`${k} has no HOW.`, 'src/view/tips.js SUPPLY_HOW'); }
  const Rn = read('src/sim/run.js'); if (!/if \(run\.supplies\.key > 0\)\{ run\.supplies\.key = 0;/.test(Rn)) err('A floor\'s unused key is not left behind when the party goes down.', 'src/sim/run.js enterFloor');
  if (!out.length) out.push(F('info', 'ui', 'The kit refreshed: rope and antidotes packed by length with words, tips and icons; nine slots on the belt at most, the key only while held.', 'tools/police/kit334t.mjs'));
  return out; }
export async function sim(){
  const out = [], err = t => out.push(F('error', 'logic', t, 'sim/itemuse.js')), RO = await imp('tools/realopts.mjs'), R = await imp('src/sim/run.js');
  let n = 0, keys = 0, behind = 0; const used = {rope: 0, antidote: 0};
  for (const gr of [2, 4, 6]) for (const seed of [11, 41]){ const L = RO.gradeSites(gr), site = L[seed % L.length], o = RO.realOpts(site, seed*7919 + gr);
    const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
    const run = R.newRun(Object.assign({}, o, {seed: seed*7919 + gr, party})); let poisoned = new Set(); const here = {rope: 0, antidote: 0};
    while (!run.result && run.t < 12000){ for (const h of run.heroes) if (h.poison || h.rot) poisoned.add(h.id); R.step(run);
      if (run.supplies.key > 1) err(`Two keys on the belt (Grade ${gr}, floor ${run.floorIdx + 1}).`);
      if (run.supplies.key > 0 && !run.keyHeld) err(`A key on the belt that is not this floor's (Grade ${gr}, floor ${run.floorIdx + 1}).`);
      for (const k of ['rope', 'antidote']) if (run.supplies[k] < 0) err(`${k} went below none.`);
      for (const e of run.events) if (e.type === 'use'){ if (e.k === 'key') keys++;
        if (e.k === 'antidote'){ used.antidote++; here.antidote++; if (!poisoned.has(e.id)) err('A remedy drunk by a hero with no poison or grave rot in them.'); }
        if (e.k === 'rope'){ used.rope++; here.rope++; if (!(run.busy && run.busy.kind === 'puzzle')) err('A rope used away from a crossing.'); } }
      poisoned = new Set(run.heroes.filter(h => h.poison || h.rot).map(h => h.id)); }
    n++; behind += ((run.ilog || {}).key || {}).left || 0;
    for (const k of ['rope', 'antidote']) if (here[k] && !(((run.ilog || {})[k] || {}).n >= here[k])) err(`${k} used but not kept in the contract's record.`); }
  if (!keys) err('Six real contracts opened no vault: the check saw nothing.');
  if (!out.length) out.push(F('info', 'logic', `The kit refreshed: ${n} real contracts, ${keys} vaults opened, ${behind} keys left behind, ${used.rope} ropes tied, ${used.antidote} antidotes drunk; never two keys.`, 'sim/itemuse.js'));
  return out; }
