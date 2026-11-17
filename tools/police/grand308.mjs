// Grander late skills and foes (GR1 to GR4, iq-m5-308; the grandeur design D1B D2A D3A D4A D5A). Reads tables and source
// only, so it runs in the smoke tier; the white-out of every cast at its new size is held by skillfx98 (it draws them all).
//   fails  a skill or foe with no stature or one out of its band (a skill opening under level 16 above 0, a path's or a rare
//          tier's wrong, the Ascended under 4; servants, lieutenants, masters and the mythic out of order at any grade);
//          the caps passed (the dimming over a sixth, the shake over two pixels or a quarter second, the reach over 1.3);
//          the floor's marks drawn after the warnings, the warnings' rims not drawn again after every cast, the shake on the
//          interface; the dimming drawn in anything but a dark colour (stature adds no light)
import { F, read } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/view/stature.js';

export async function judge(o){ o = o || {}; const S = await imp(AT), K = await imp('src/sim/skills.js'), U = await imp('src/sim/subclasses.js');
  const skill = o.skill || S.skillStature, foe = o.foe || S.foeStature, STAT = o.STAT || S.STAT, src = o.src || {world: read('src/view/world.js'), hud: read('src/view/hud.js'), stat: read(AT)}, bad = [];
  const want = {M: 2, L: 3, A: 4};
  for (const c in K.SKILLS) for (const id in K.SKILLS[c]){ const lv = K.SKILLS[c][id][1], s = skill(id); if (!(s >= 0 && s <= 4)) bad.push(`${id} has no stature`); else if (lv < 16 && s) bad.push(`${id} opens at level ${lv} but has stature ${s}`); else if (lv >= 16 && s < 1) bad.push(`${id} opens at level ${lv} but has no stature`); }
  for (const c in K.RARE) for (const id in K.RARE[c]){ const t = K.RARE[c][id][1], s = skill(id); if (want[t] != null && s !== want[t]) bad.push(`${id} (${t}) has stature ${s}, not ${want[t]}`); }
  for (const [id, r] of Object.entries(U.SUB_SKILLS)){ const lv = r.row[1], w = lv >= 60 ? 3 : lv >= 30 ? 2 : 1; if (skill(id) !== w) bad.push(`the path skill ${id} (level ${lv}) has stature ${skill(id)}, not ${w}`); }
  for (const grade of [1, 3, 6, 8]){ const run = {grade}, a = foe({}, run), b = foe({lt: true}, run), c = foe({boss: true}, run), d = foe({mythic: true}, run), e = foe({bspec: {}}, run);
    if (!(a <= b && b < c && c < d) || d !== 4 || e !== 4) bad.push(`at Grade ${grade} the foes' statures are out of order (${a}, ${b}, ${c}, ${d}, ${e})`); }
  if (STAT.dimCap > 1/6 + 1e-9) bad.push(`the dimming reaches ${STAT.dimCap}, over a sixth`);
  if (STAT.shakePx > 2 || STAT.shakeLife > .25) bad.push(`the shake is ${STAT.shakePx} px for ${STAT.shakeLife} s, over two pixels or a quarter second`);
  if (Math.max(...STAT.reach) > 1.3) bad.push(`a cast's reach grows ${Math.max(...STAT.reach)} times, over 1.3`);
  const W = src.world, iM = W.indexOf('drawMarks(g'), iD = W.indexOf('drawDanger(g, z'), iF = W.lastIndexOf("drawSkillFx(g, f"), iR = W.indexOf('dangerRim(g');
  if (iM < 0 || iD < 0 || iM > iD) bad.push('the floor\'s marks are not drawn before the warnings');
  if (iR < 0 || iR < iF) bad.push('the warnings\' rims are not drawn again after every cast');
  if (/fxbudget/.test(src.foe || read('src/view/foefx.js'))) bad.push('the warnings take from the budget of light (they must never be weakened)');
  { const n0 = S.MARKS.length; S.scarAt(1, 1, 10, 0, '0,0,0', 4, {W: 3, H: 3, tiles: [2, 2, 2, 2, 2, 2, 2, 2, 2]}); if (S.MARKS.length !== n0){ S.MARKS.length = n0; bad.push('a scar is left on water'); } }
  if (/stature\.js/.test(src.hud)) bad.push('the interface reads the shake');
  if (!/shakeNow\(now\)/.test(W) || !/run\.inFight \? shakeNow/.test(W)) bad.push('the shake is not held to a fight');
  const dims = [...src.stat.matchAll(/rgba\((\d+),(\d+),(\d+),\$\{a\}\)/g)].map(m => [+m[1], +m[2], +m[3]]); if (!dims.length || dims.some(c => Math.max(...c) > 40)) bad.push('the dimming is drawn in a colour that is not dark');
  return bad; }

export async function data(){ const bad = await judge(), out = [];
  for (const b of bad.slice(0, 10)) out.push(F('error', 'grander casts', b, AT));
  if (!bad.length){ const S = await imp(AT), K = await imp('src/sim/skills.js'), U = await imp('src/sim/subclasses.js'), n = [0, 0, 0, 0, 0];
    const ids = []; for (const c in K.SKILLS) ids.push(...Object.keys(K.SKILLS[c])); for (const c in K.RARE) ids.push(...Object.keys(K.RARE[c])); ids.push(...Object.keys(U.SUB_SKILLS));
    for (const id of ids) n[S.skillStature(id)]++;
    out.push(F('info', 'grander casts', `${ids.length} skills by stature 0 to 4: ${n.join(', ')}; foes in order at every grade; the dimming at most a sixth, the shake two pixels for a quarter second in a fight only; warnings drawn over every cast.`, AT)); }
  return out; }

/* the canary: a level-1 skill made grand, the foes' order broken, the shake too strong, the rims before the casts: all caught */
export async function canary(){ const S = await imp(AT), w = read('src/view/world.js');
  const a = (await judge({skill: id => id === 'k_cleave' ? 4 : S.skillStature(id)})).some(s => /k_cleave/.test(s));
  const b = (await judge({foe: (f, r) => f.mythic ? 1 : S.foeStature(f, r)})).some(s => /out of order/.test(s));
  const c = (await judge({STAT: Object.assign({}, S.STAT, {shakePx: 5})})).some(s => /shake/.test(s));
  const d = (await judge({src: {world: w.replace(/dangerRim\(g/g, 'xx(g'), hud: '', stat: read(AT)}})).some(s => /rims/.test(s));
  return a && b && c && d && !(await judge()).length; }

if (import.meta.url === `file://${process.argv[1]}`){ for (const f of await data()) console.log(f.sev, f.text); console.log('canary', await canary()); }
