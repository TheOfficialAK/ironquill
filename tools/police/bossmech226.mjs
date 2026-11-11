// New boss mechanics by grade (iq-m5-226; the design of 8 Nov, signed off all A). The policing's pass:
//   data  one mechanic opens at each grade from III to VIII; a master draws one at III and IV, two at V and VI, three at VII
//         and VIII (a mythic two more, Heat's Tyrant one more, from one grade up), the same draw every time for a site;
//         nothing below Grade III; every family has its words; every ground look is drawn (view/foefx.js FOE_FX); the
//         Tyrant hook registered; the talk's battle kinds in every voice and short; the tips with a HOW and the page
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/sim/bossmech.js';
export async function data(){
  const out = [], err = (t, w) => out.push(F('error', 'boss mechanics (iq-m5-226)', t, w || AT));
  const B = await imp(AT), H = await imp('src/sim/heat.js'), FX = await imp('src/view/foefx.js'), M = await imp('src/sim/monsters.js'), R = await imp('src/sim/realm.js'), T = await imp('src/sim/mechtalk.js'), V = await imp('src/sim/voices.js'), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  const grades = B.MECH_KEYS.map(k => B.MECHS[k].grade).join(','); if (grades !== '3,4,5,6,7,8') err(`The mechanics open at grades ${grades}, not one at each of III to VIII.`);
  if (typeof H.HEAT_HOOKS.tyrant !== 'function') err('Heat\'s Tyrant hook is not registered.', 'src/sim/heat.js');
  let n = 0, varied = {};
  for (const s of R.SITES.filter(x => !x.dyn)){ const f = M.siteBosses(s, []).final; if (!f) continue; n++;
    const k = B.mechDraw(s.grade, f.fam, {site: s.id, name: f.name}), k2 = B.mechDraw(s.grade, f.fam, {site: s.id, name: f.name}), want = B.MECH.count[s.grade] || 0;
    if (k.join() !== k2.join()) err(`${s.name}'s master draws differently twice.`);
    if (k.length !== want) err(`${s.name} (Grade ${s.grade}) draws ${k.length} mechanics, not ${want}.`);
    if (k.some(x => B.MECHS[x].grade > s.grade)) err(`${s.name} draws a mechanic above its grade.`);
    const t = B.mechDraw(s.grade, f.fam, {site: s.id, name: f.name, tyrant: true}); if (s.grade >= 3 && t.length !== want + 1) err(`${s.name}: Heat's Tyrant does not give one more.`);
    if (s.grade >= 3 && !k.every(x => t.includes(x))) err(`${s.name}: Heat's Tyrant changes the master's own ways instead of adding one.`);
    (varied[s.grade] = varied[s.grade] || new Set()).add(k.join('+')); }
  for (const g of [4, 5, 6, 7, 8]) if (varied[g] && varied[g].size < 2) err(`Every master at Grade ${g} has the same ways.`);
  for (const fam of Object.keys(M.FAMILIES)){ const W = B.famWords(fam); for (const k of ['mend', 'guard', 'rite', 'ward', 'twin', 'split']) if (!W[k]) err(`The family ${fam} has no word for its ${k}.`); }
  for (const [k, G] of Object.entries(B.GROUND)) if (!FX.FOE_FX[G.fx]) err(`The ground ${k} has no drawing (${G.fx}).`, 'src/view/foefx.js');
  const voices = Object.keys(V.VOICES);
  for (const [k, Bk] of Object.entries(T.MECH_TALK)){ for (const v of voices) if (!(Bk[v] || []).length) err(`The talk ${k} has no lines for the ${v} voice.`, 'src/sim/mechtalk.js');
    for (const L of Object.values(Bk)) for (const t of L) if (t.length > 40) err(`A ${k} line is longer than a quick word in a fight (${t.length} letters).`, 'src/sim/mechtalk.js'); }
  for (const k of B.MECH_KEYS) if (!(T.MECH_SHOUT[k] || []).length) err(`No call for what to do about ${k}.`, 'src/sim/mechtalk.js');
  for (const k of ['bossMech', 'bossFury']){ const tp = TIP.tipOf(k); if (!tp || !tp.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); }
  if (!HB.pageById('bossmech')) err('The handbook has no page for a master\'s ways.', 'src/view/handbook.js');
  if (B.MECH.hp*3 > .2) err('Masters lose more than a fifth of their health for their ways.');
  if (!out.length) out.push(F('info', 'boss mechanics (iq-m5-226)', `${n} masters' ways drawn: one at III and IV, two at V and VI, three at VII and VIII, the same each time; Tyrant one more; every family worded; ${Object.keys(T.MECH_TALK).length} battle kinds in every voice (counts only).`, AT));
  return out; }
