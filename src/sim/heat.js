/* The Heat dial (iq-m5-203; the design of 8 Nov, docs/designs/m5-designs.md section 4, signed off "all as recommended":
   10A, 11A, 12A). The player's own say in how hard the Company's contracts are: a dial on the Charter from 0 to 5. Each
   step adds one modifier the grade allows, drawn from the grade's list and never the same set twice running; the player can
   bar any. The modifiers are the unlock ladder's own floor conditions (sim/ladder.js MODS) and elites' auras (AURAS), and
   four of Heat's own: Fortified (foes a tenth tougher), Short rations (fewer supplies carried in), Hunted (a wandering elite
   stalks one floor) and Tyrant (the master draws one more mechanic: a hook, HEAT_HOOKS.tyrant, for the new boss
   mechanics; until something registers it, Tyrant is never drawn).
   The dial opens at rank E; the steps it allows grow with the grade (STEPS). The Steward applies it to the Company's
   ordinary contracts (the player's pick too) and sets it aside for story steps and quests, quest dungeons and a site's first
   clear, and drops one step for the next contract after a loss (heatFor, called as the Company sets out, sim/trip.js).
   What it pays (12A): about an eighth more gold a step (HEAT_TUNE.gold), the same share more materials, finer finds within
   the grade's limit (HEAT_TUNE.find, read by sim/run.js and the summary model), and Heat deeds kept for the Book of Deeds.
   Never XP or renown, so the three-month road is never shortened. The summary model (sim/away.js) reads the same Heat,
   so a contract settled while you are away carries what one played would. Squads never carry Heat. */
import { rng, hashSeed } from './rng.js';
import { MODS, AURAS, ROMAN } from './ladder.js';
import { rankIndex } from './ranks.js';

export const HEAT_MAX = 5;
/* steps the grade allows (index = grade): 1 at II, 2 at III and IV, 3 at V and VI, 4 at VII, 5 at VIII */
export const STEPS = [0, 0, 1, 2, 2, 3, 3, 4, 5, 5, 5];
export const HEAT_TUNE = {gold: .12, mats: .12, find: .1, rank: 'E', fort: .1, rations: .6, hunted: 1, guard: .02, top: .15};      // guard: each step the floor's guardians (lieutenants and the master) stand this much stronger a grade (a tenth at Grade V, about a fifth at VIII: top adds a share a grade past VI, where the masters shrugged the rest off), so a step costs about five points of at-level wins at every grade (the modifiers alone barely touched a Grade VIII master)
/* Heat's own modifiers (grade: from which grade it can be drawn) */
export const OWN = {
  fortified: {name: 'Fortified', grade: 2, what: 'The foes have dug in and armed themselves: every foe is a tenth tougher, and hits a tenth harder.'},
  rations:   {name: 'Short rations', grade: 2, what: 'The packs go in light: fewer draughts, bandages, bread, torches and bombs than usual.'},
  hunted:    {name: 'Hunted', grade: 2, what: 'Something wanders one floor looking for the party: an elite that stalks them from room to room until it is put down.'},
  tyrant:    {name: 'Tyrant', grade: 3, hook: 'tyrant', what: 'The master draws one more of its dread mechanics into the fight.'}};
/* the Hollow Rifts' own conditions (sim/rifts.js, M6.5): met only inside a Rift, never on the Heat dial (not in ALL_MODS) */
export const RIFT_OWN = {
  riftborn: {name: 'Riftborn', grade: 2, rift: true, what: 'What came through the tear is not quite of this world: every foe a little tougher, wrapped in a violet light.'},
  hollow:   {name: 'The hollow air', grade: 2, rift: true, what: 'The air inside drinks warmth and wit: draughts and bandages go a little less far, and the packs feel lighter for it.'}};
/* hooks another build registers (the new boss mechanics: HEAT_HOOKS.tyrant(run, master) gives a master one more mechanic) */
export const HEAT_HOOKS = {tyrant: null};

/* every modifier's key, name and words: 'mod:<k>', 'aura:<k>' and Heat's own */
export function heatInfo(k){
  if (!k) return null;
  if (k.startsWith('mod:')){ const M = MODS[k.slice(4)]; return M && {k, name: M.name, grade: M.grade, what: M.what, kind: 'floor'}; }
  if (k.startsWith('aura:')){ const A = AURAS[k.slice(5)]; return A && {k, name: A.name + ' elites', grade: A.grade, what: 'Every elite carries this aura. ' + A.what, kind: 'aura'}; }
  const O = OWN[k] || RIFT_OWN[k]; return O && {k, name: O.name, grade: O.grade, what: O.what, kind: O.rift ? 'rift' : 'own', hook: O.hook};
}
export const ALL_MODS = [...Object.keys(MODS).map(k => 'mod:' + k), ...Object.keys(AURAS).map(k => 'aura:' + k), ...Object.keys(OWN)];
const usable = k => { const I = heatInfo(k); return !!I && (!I.hook || !!HEAT_HOOKS[I.hook]); };
/* the grade's list, less what the player has barred (bar: the Charter's heatBar) and what cannot be drawn yet */
export function heatPool(grade, bar, floors){
  const B = new Set(bar || []);
  return ALL_MODS.filter(k => { const I = heatInfo(k); if (!I || I.grade > grade || B.has(k) || !usable(k)) return false;
    if (k === 'mod:collapsing' && (floors || 1) < 2) return false; return true; });
}
export const stepsAt = grade => STEPS[Math.max(0, Math.min(10, grade | 0))] || 0;

/* the guild's Heat records: the Charter's dial and bars, the last contract's set, the step dropped after a loss, deeds */
export function fixHeat(g){
  const C = g.charter || (g.charter = {}); if (C.heat == null) C.heat = 0; if (!Array.isArray(C.heatBar)) C.heatBar = [];
  const R = g.realm || (g.realm = {}); const H = R.heat || (R.heat = {});
  if (!Array.isArray(H.last)) H.last = []; if (H.drop == null) H.drop = 0; if (!H.deeds) H.deeds = {}; if (H.runs == null) H.runs = 0; if (H.won == null) H.won = 0; if (!H.sites || typeof H.sites !== 'object') H.sites = {};
  return H;
}
export const heatOpen = g => !!(g && g.realm && rankIndex(g.realm.rank || 'F') >= rankIndex(HEAT_TUNE.rank));
export function setHeat(g, n){ fixHeat(g); g.charter.heat = Math.max(0, Math.min(HEAT_MAX, n | 0)); return g.charter.heat; }
export function barMod(g, k, on){ fixHeat(g); const B = g.charter.heatBar, i = B.indexOf(k);
  if (on && i < 0 && ALL_MODS.includes(k)) B.push(k); if (!on && i >= 0) B.splice(i, 1); return B.slice(); }

/* how much Heat the Company carries into a contract, as it sets out (sim/trip.js): {n, mods, why} or {n: 0, why}.
   ctx: {quest: a story step or quest chose it, first: the site's first clear} */
export function heatFor(g, site, seed, floors, ctx){
  ctx = ctx || {}; const H = fixHeat(g), want = g.charter.heat | 0;
  if (!want) return {n: 0, why: null};
  if (!heatOpen(g)) return {n: 0, why: `the Heat dial opens at rank ${HEAT_TUNE.rank}`};
  if (ctx.quest) return {n: 0, want, why: 'set aside: a quest or a story step'};
  if (ctx.first) return {n: 0, want, why: 'set aside: a first clear'};
  const cap = stepsAt(site.grade); if (!cap) return {n: 0, want, why: `a Grade ${ROMAN[site.grade] || 'I'} contract takes no Heat`};
  let n = Math.min(want, cap); const dropped = H.drop && n > 0; if (dropped) n = Math.max(0, n - 1);
  const pool = heatPool(site.grade, g.charter.heatBar, floors);
  n = Math.min(n, pool.length); if (!n) return {n: 0, want, why: dropped ? 'one step dropped after a loss' : 'every modifier this grade allows is barred'};
  const mods = drawMods(pool, n, floors, H.last, seed, site.id);
  return {n, want, mods, why: dropped ? 'one step dropped after a loss' : n < want ? `Grade ${ROMAN[site.grade]} allows ${cap === 1 ? 'one step' : cap + ' steps'}` : null};
}
/* n modifiers from the pool, never the last contract's set (when the pool allows another), no more floor conditions than
   floors; from the contract's own stream, so a replay draws the same */
export function drawMods(pool, n, floors, last, seed, sid){
  const r = rng(hashSeed('heat', (seed >>> 0) || 0, sid || '')), key = a => a.slice().sort().join('|'), lastK = key(last || []);
  let out = null;
  for (let t = 0; t < 10; t++){
    const sh = r.shuffle(pool.slice()), pick = []; let fl = 0;
    for (const k of sh){ if (pick.length >= n) break; if (k.startsWith('mod:')){ if (fl >= Math.max(1, floors | 0)) continue; fl++; } pick.push(k); }
    out = pick; if (key(pick) !== lastK) break;
  }
  return out || [];
}
/* the contract's Heat laid on the unlock ladder's plan (sim/trip.js contractOpts; tools build it the same way): floor
   conditions take the floors in turn (collapsing never the last), every elite carries the Heat's auras, Hunted's floor */
export function applyHeat(plan, heat, floors, seed){
  if (!heat || !heat.n || !plan) return plan;
  const NF = Math.max(1, floors | 0), conds = heat.mods.filter(k => k.startsWith('mod:')).map(k => k.slice(4)), auras = heat.mods.filter(k => k.startsWith('aura:')).map(k => k.slice(5));
  if (conds.length) for (let f = 0; f < NF; f++){ let c = conds[f % conds.length]; if (MODS[c].notLast && f === NF - 1){ const o = conds.find(q => !MODS[q].notLast); c = o || null; } if (c) plan.mods[f] = c; }
  if (auras.length){ plan.heatAuras = auras.slice(); plan.auras = [...new Set(auras.concat(plan.auras || []))].slice(0, Math.max(2, auras.length)); }
  if (heat.mods.includes('hunted')){ const r = rng(hashSeed('hunted', (seed >>> 0) || 0)); plan.hunted = {floor: NF > 1 ? Math.floor(r()*(NF - 1)) : 0}; }
  plan.heat = heat.n;
  return plan;
}
/* the run's Heat (sim/run.js reads it): multipliers for the foes, the packs and the finds */
export function heatRun(heat, grade){
  if (!heat || !heat.n) return null; const M = heat.mods || [];
  return {n: heat.n, mods: M.slice(), guard: 1 + HEAT_TUNE.guard*Math.max(2, grade || 3)*(1 + HEAT_TUNE.top*Math.max(0, (grade || 3) - 6))*heat.n, fort: (M.includes('fortified') ? 1 + HEAT_TUNE.fort : 1)*(M.includes('riftborn') ? 1 + RIFT_TUNE.born : 1), rations: (M.includes('rations') ? HEAT_TUNE.rations : 1)*(M.includes('hollow') ? RIFT_TUNE.hollow : 1), rift: !!heat.rift, findK: 1 + HEAT_TUNE.find*heat.n, tyrant: M.includes('tyrant')};
}
/* the Rifts' own conditions in numbers (riftborn: foes this much tougher; hollow: the packs carried in this share) */
export const RIFT_TUNE = {born: .08, hollow: .8};
export const goldK = n => 1 + HEAT_TUNE.gold*(n || 0);
export const findK = n => 1 + HEAT_TUNE.find*(n || 0);
/* "Heat 2: Cursed, Hunted" (the contract card, the dungeon's header) */
export function heatWords(heat){ if (!heat || !heat.n) return ''; return `${heat.rift ? 'Rift' : 'Heat ' + heat.n}: ${heat.mods.map(k => (heatInfo(k) || {name: k}).name).join(', ')}`; }
/* what each modifier does, in a few plain words, for the dungeon's card (iq-m5-330c, the user: "the header card is vague"):
   every modifier the Heat dial, the unlock ladder or a Rift can lay has its words here (held by tools/police/dcard330c.mjs) */
export const MOD_SHORT = {'mod:dark': 'less light, shorter sight', 'mod:cursed': 'healing a fifth weaker', 'mod:burning': 'fire flares underfoot',
  'mod:flooded': 'slow wading in the low rooms', 'mod:collapsing': 'the roof falls once its guardian dies', 'mod:echoing': 'the slain may rise as shades',
  'aura:fire': 'its elites burn those beside them', 'aura:frost': 'its elites slow those near them', 'aura:rot': 'its elites spread sickness that halves healing',
  'aura:shadow': 'its elites drain those beside them', 'aura:thorns': 'its elites cut whoever strikes them', 'aura:storm': 'its elites throw lightning',
  'aura:blood': 'its elites mend their kin', 'aura:hallow': 'its elites shield their kin from harm', 'aura:void': 'its elites drag heroes to them',
  fortified: 'the foes are hardier', rations: 'the packs went in light', hunted: 'an elite stalks the party', tyrant: 'the master has one more trick',
  riftborn: 'the foes are tougher', hollow: 'draughts and bandages do less'};
export const modShort = k => MOD_SHORT[k] || ((heatInfo(k) || {}).name || k).toLowerCase();
/* the card's line: "A Hollow Rift: its elites spread sickness that halves healing; the foes are hardier" */
export function heatCardLine(heat){ if (!heat || !heat.n) return ''; return `${heat.rift ? 'A Hollow Rift' : 'Heat ' + heat.n}: ${heat.mods.map(modShort).join('; ')}`; }
/* the step's words on the Charter's dial */
export const STEP_WORDS = ['Off: contracts as they come', 'One modifier: a little more to it, a little more in the packs home', 'Two modifiers', 'Three modifiers: hard going', 'Four modifiers: for a strong Company', 'Five modifiers: a real test'];

/* a contract has ended (sim/guild.js settle, the Company's only): the Heat's extra gold and materials, the deeds, the step
   dropped after a loss, the set kept so the next is another. Returns what it added */
export function heatSettle(g, run, earnFn, dayNo, salvageYield){
  if (run.squadName || !g.realm) return null;
  const H = fixHeat(g), heat = run.ropts && run.ropts.heat || run.heat0 || null, R = run.result || {};
  if (!(heat && heat.rift)) H.drop = R.won ? 0 : 1;      // (a Hollow Rift's conditions are its own, sim/rifts.js: paid as Heat, never the dial's step, set or deeds)
  if (!heat || !heat.n) return null;
  if (!heat.rift){ H.last = heat.mods.slice(); H.runs++; }
  const gold = Math.round((R.gold || 0)*HEAT_TUNE.gold*heat.n);
  if (gold > 0){ earnFn(g, gold, 'contracts'); R.gold = (R.gold || 0) + gold; R.heatGold = gold; }
  const mats = {}; for (const it of run.items || []){ const y = salvageYield(it) || {}; for (const k in y) mats[k] = (mats[k] || 0) + y[k]; }
  const got = {}; for (const k in mats){ const v = Math.round(mats[k]*HEAT_TUNE.mats*heat.n); if (v > 0){ got[k] = v; g.materials[k] = (g.materials[k] || 0) + v; } }
  if (Object.keys(got).length) R.heatMats = got;
  if (R.won && !heat.rift){ H.won++;
    const D = H.deeds, day = dayNo(g), fresh = [], down = (run.heroes || []).some(h => h.downed || h.dead);
    const sid = run.site || (run.ropts || {}).site; if (sid){ const S = H.sites || (H.sites = {}); if (!(S[sid] >= heat.n)) S[sid] = heat.n; }      // the highest step each dungeon was cleared at (the Book of Deeds' Heat chapter, iq-m5-261)
    const k1 = 'won' + heat.n; if (!D[k1]){ D[k1] = day; fresh.push(`a contract won at Heat ${heat.n}`); }
    if (!down){ const k2 = 'clean' + heat.n; if (!D[k2]){ D[k2] = day; fresh.push(`Heat ${heat.n} with nobody down`); } }
    if (heat.n >= 5 && R.grade >= 8 || heat.n >= 5 && (run.ropts || {}).grade >= 8){ if (!D.top){ D.top = day; fresh.push('the hardest Heat in the deepest dungeon'); } }
    for (const f of fresh) g.realm.feed.push({day, text: `A Heat deed for the guild's book: ${f}.`, good: true}); }
  return {gold, mats: got};
}
/* the deeds kept for the Book of Deeds (the Collections build reads them): [{k, day, words}] */
export function heatDeeds(g){ const D = (g.realm && g.realm.heat && g.realm.heat.deeds) || {};
  return Object.entries(D).map(([k, day]) => ({k, day, words: k === 'top' ? 'The hardest Heat in the deepest dungeon' : k.startsWith('won') ? `A contract won at Heat ${k.slice(3)}` : `Heat ${k.slice(5)} with nobody down`})); }

/* the summary model's reading of Heat (sim/away.js): each step takes about this share off the master's fight, so a
   contract settled while away is lost about as much more often as a played one (about five points a step; measured with
   MON=1 HEAT=n tools/gradetest.mjs and tools/heataway199.mjs) */
export const HEAT_AWAY = {fight: .95};

/* the tips (view/tips.js) */
export function heatTips(){
  const T = {
    heat: {title: 'The Heat dial', what: 'Your own say in how hard the Company\'s contracts are: from 0 to 5, each step adds one modifier the dungeon\'s grade allows.', forWhat: 'Bigger rewards for harder going: about an eighth more gold and materials a step and finer finds, never XP or renown.', how: `Set it on the Charter (the CHARTER tile on the Guild screen), from rank ${HEAT_TUNE.rank}. The Steward applies it to ordinary contracts, never quests or first clears. Grade II allows one step, VIII five.`, page: 'heat'},
    heatBar: {title: 'Barred modifiers', what: 'Modifiers the Heat dial never draws for the Company.', forWhat: 'Keep Heat to the kinds of hardship you like watching.', how: 'Tap a modifier on the Charter\'s Heat list to bar it, tap again to let it back.', page: 'heat'},
    heatDeed: {title: 'Heat deeds', what: 'The guild\'s marks for contracts won under Heat: a first win at each step, a step with nobody down, the hardest Heat in the deepest dungeon.', forWhat: 'A record of what the Company dared, kept in the Book of Deeds\' chapter Heat and Commissions, with each dungeon cleared at Heat 3 and at Heat 5.', how: 'Turn the Heat dial up on the Charter and win the Company\'s contracts: Heat 3 is allowed from Grade V, Heat 5 only at Grade VIII. See them under COLLECTIONS, THE BOOK OF DEEDS.', page: 'heat'}};
  for (const k of ALL_MODS){ const I = heatInfo(k); T['heat:' + k] = {title: I.name, what: I.what, forWhat: 'One step of Heat: harder going for more in the packs home.', how: `Drawn by the Heat dial from Grade ${ROMAN[Math.max(2, I.grade)]} contracts on${I.hook ? ', once the masters\' new mechanics are in the game' : ''}. Bar it on the Charter if you would rather not see it.`, page: 'heat'}; }
  return T;
}
