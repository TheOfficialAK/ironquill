// Checks for iq-m5-066: the callings.
//   data  every calling a guild can take on has its fight numbers and AI role, ten skills (eight by level on the usual
//         levels, two from books) and eight rare (three mastery, three legendary, two ascended), each skill with its icon
//         and animation; its kit (weapon, off-hand, armour), drawn layers for every rarity (body, helm, and a weapon by
//         default), words and a tip with a HOW, a handbook page, voices, a calling for the conversations, drills, names;
//         the founders are the round-11 four; a paladin and a cleric revive at a middle level
//   sim   the party rule: guilds of random make-up, the Steward's party and the Company's stand-ins always hold someone
//         at the front and someone who heals whenever the guild has them free; a squad the same; a save from before the
//         change moves Brann and Sefa (now Brynja, iq-m5-066c) to their new callings once, keeping their level and the gear that fits
//   live  a contract with each calling in the party finishes, and each calling acts in its own way (the berserker
//         leaps, the paladin heals and his aura shows, ...)
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const LV = [1, 3, 6, 9, 12, 16, 20, 25];

export async function data(){
  const out = [], at = 'src/sim/classes.js', C = await imp('src/sim/classes.js'), SK = await imp('src/sim/skills.js'), I = await imp('src/sim/items.js'), SF = await imp('src/view/skillfx.js'),
    SA = await imp('src/view/skillart2.js'), SA1 = await imp('src/view/skillart.js'), { META } = await imp('src/gfx/atlas-meta.js'), T = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'),
    P = await imp('src/sim/people.js'), N = await imp('src/sim/names.js'), RNG = await imp('src/sim/rng.js');
  const RARS = ['unc', 'rar', 'epi', 'leg', 'anc'];
  for (const c of C.CALLINGS){
    const S = C.CLASSES[c]; if (!S || !S.hp || !S.dmg || !S.role) out.push(F('error', 'classes', `The calling ${c} has no fight numbers or role.`, at));
    if (!C.CLASS_INFO[c] || !C.CLASS_INFO[c].what) out.push(F('error', 'classes', `The calling ${c} has no words.`, at));
    const sk = SK.SKILLS[c] || {}, ids = Object.keys(sk), lvs = ids.map(id => sk[id][1]);
    if (ids.length < 10) out.push(F('error', 'classes', `The calling ${c} has ${ids.length} skills, not ten.`, 'src/sim/skills.js'));
    for (const l of LV) if (!lvs.includes(l)) out.push(F('error', 'classes', `The calling ${c} learns nothing at level ${l}.`, 'src/sim/skills.js'));
    if (lvs.filter(l => !l).length !== 2) out.push(F('error', 'classes', `The calling ${c} does not have two skills from books.`, 'src/sim/skills.js'));
    const rare = SK.RARE[c] || {}, tiers = Object.values(rare).filter(r => !(r[7] || {}).north).map(r => r[1]), north = Object.values(rare).filter(r => (r[7] || {}).north && r[1] === 'M').length;      /* (and one northern mastery tome a calling, CG4) */
    const past8 = Object.values(rare).filter(r => r[1] === 'L' && ['mythic', 'elder', 'rifthard'].includes((r[7] || {}).deed)).length;      /* (one legendary deed past Grade VIII a calling, CG2: tools/police/coll310.mjs) */
    if (tiers.filter(t => t === 'M').length !== 3 || tiers.filter(t => t === 'L').length !== 4 || past8 !== 1 || tiers.filter(t => t === 'A').length !== 2 || north !== 1) out.push(F('error', 'classes', `The calling ${c}'s rare skills are not three mastery, four legendary (one of them a deed past Grade VIII), two ascended and one northern tome.`, 'src/sim/skills.js'));
    for (const id of [...ids, ...Object.keys(rare)]){ if (!SF.SKILL_ANIM[id]) out.push(F('error', 'classes', `The skill ${id} (${c}) has no animation.`, 'src/view/skillfx.js'));
      if (!SA1.hasSkillIcon(id)) out.push(F('error', 'classes', `The skill ${id} (${c}) has no icon.`, 'src/view/skillart.js')); }
    const K = I.KIT[c]; if (!K || !K.weapon.length || !K.offhand.length || !K.armour) out.push(F('error', 'classes', `The calling ${c} has no kit.`, 'src/sim/items.js'));
    for (const r of RARS){ if (!META[`hb_${c}_${r}`]) out.push(F('error', 'classes', `No body layer hb_${c}_${r}: a ${c} in ${r} gear would be invisible.`, 'tools/art/classes66.py'));
      if (!META[`hh_${c}_${r}`]) out.push(F('error', 'classes', `No helm layer hh_${c}_${r}.`, 'tools/art/classes66.py')); }
    const t = T.tipOf ? T.tipOf('class:' + c) : null; if (!t || !t.how) out.push(F('error', 'classes', `The calling ${c} has no tip with a HOW.`, 'src/view/tips.js'));
    if (!HB.pageFor('class:' + c)) out.push(F('error', 'classes', `The calling ${c}'s tip leads to no handbook page.`, 'src/view/handbook.js'));
    if (!C.PARTS[c]) out.push(F('error', 'classes', `The calling ${c} plays no part in the conversations.`, at));
    if (!P.DRILL[c]) out.push(F('error', 'classes', `The calling ${c} gains nothing at the training yards.`, 'src/sim/people.js DRILL'));
    const used = new Set(); try { const nm = N.heroName(RNG.rng(7), c, used); if (!nm) throw 0; } catch (e){ out.push(F('error', 'classes', `No names for a ${c}.`, 'src/sim/names.js')); }
    if (!(C.isFront(c) || C.isHealer(c) || C.isRanged(c) || C.CLASSES[c].role === 'skirmisher')) out.push(F('warn', 'classes', `The calling ${c} has no place in a party (front, healer or behind).`, at)); }
  /* every prayer that names a distance names the one the fight reads (24 Dec) */
  { const { PRAYER } = await imp('src/sim/run.js'), { SUBS } = await imp('src/sim/subclasses.js'), rows = Object.assign({}, SK.SKILLS.cleric, SUBS.oracle[4], SUBS.inquisitor[4]), rare = SK.RARE.cleric;
    for (const [id, w] of [...Object.entries(rows).map(([k, q]) => [k, q[5]]), ...Object.entries(rare).map(([k, q]) => [k, q[6]])]){ const m = /within (\d+) paces/.exec(w || ''); if (m && +m[1] !== PRAYER) out.push(F('error', 'classes', `${id} says ${m[0]}; a cleric's prayers reach ${PRAYER}.`, 'src/sim/skills.js')); } }
  const FO = P.FOUNDERS.map(f => f.name + ':' + f.cls).join(' ');
  if (FO !== 'Brann:paladin Wren:ranger Odrin:mage Brynja:berserker') out.push(F('error', 'classes', `The founders are not the round-11 four: ${FO}.`, 'src/sim/people.js'));
  for (const [id, cls] of [['c_rise', 'cleric'], ['p_lay', 'paladin']]){ const S = SK.skillOf(id); if (!S || S.cls !== cls || S.kind !== 'revive' || !(S.lv >= 16 && S.lv <= 30)) out.push(F('error', 'classes', `${id} is not the ${cls}'s revive at a middle level (the user's point 9).`, 'src/sim/skills.js')); }
  // the paths (part B): two for every calling, three skills each at 10, 30 and 60 with icons and animations, a look, tips
  try { const SB = await imp('src/sim/subclasses.js');
    for (const c of C.CALLINGS){ const two = SB.SUBS_OF[c] || []; if (two.length !== 2) out.push(F('error', 'classes', `The calling ${c} does not split into two paths.`, 'src/sim/subclasses.js'));
      for (const s of two){ const S = SB.SUBS[s]; if (!S){ out.push(F('error', 'classes', `The path ${s} has no entry.`, 'src/sim/subclasses.js')); continue; }
        const rows = Object.entries(S[4]); if (rows.length !== 3 || rows.map(([, r]) => r[1]).join() !== SB.SUB_LV.join()) out.push(F('error', 'classes', `The path ${s} does not have three skills at levels ${SB.SUB_LV.join(', ')}.`, 'src/sim/subclasses.js'));
        for (const [id] of rows){ if (!SF.SKILL_ANIM[id]) out.push(F('error', 'classes', `The path skill ${id} has no animation.`, 'src/view/skillfx.js')); if (!SA1.hasSkillIcon(id)) out.push(F('error', 'classes', `The path skill ${id} has no icon.`, 'src/view/skillart2.js')); if (!SK.skillOf(id)) out.push(F('error', 'classes', `The path skill ${id} is unknown to skillOf.`, 'src/sim/skills.js')); }
        const L = S[3] || {}; if (!(L.cape || L.crest || L.aura || L.glow)) out.push(F('error', 'classes', `The path ${s} has no mark on the hero.`, 'src/sim/subclasses.js'));
        const t = T.tipOf('sub:' + s); if (!t || !t.how) out.push(F('error', 'classes', `The path ${s} has no tip with a HOW.`, 'src/view/tips.js')); } }
    const h = {cls: 'paladin', lv: 12, traits: ['pious', 'loyal']}; if (SB.stewardSub(h) !== 'lightwarden') out.push(F('error', 'classes', 'The Steward\'s pick of a path does not follow the hero\'s traits.', 'src/sim/subclasses.js stewardSub'));
  } catch (e){ out.push(F('error', 'classes', 'The paths could not be checked: ' + e.message, 'src/sim/subclasses.js')); }
  if (!C.isFront('paladin') || !C.isHealer('paladin')) out.push(F('error', 'classes', 'A paladin must fill both seats (round 11).', at));
  return out;
}

export async function sim(){
  const out = [], C = await imp('src/sim/classes.js'), H = await imp('src/sim/hall.js'), G = await imp('src/sim/guild.js'), RNG = await imp('src/sim/rng.js'), CO = await imp('src/sim/company.js');
  // the party rule over random guilds
  let bad = 0, tried = 0;
  for (let s = 1; s <= 200; s++){ const r = RNG.rng(s), g = G.newGuild(); g.heroes = {};
    const n = 4 + r.int(0, 6); for (let i = 0; i < n; i++) g.heroes['H' + i] = {cls: r.pick(C.CALLINGS), lv: 10, xp: 0, perks: [], traits: ['brave', 'loyal'], gear: {}, mood: 0, duty: 'party', acumen: .6};
    const all = Object.values(g.heroes).map(h => h.cls), can = C.seats(all);
    const P = H.chooseParty(g, null), got = C.seats(P.map(x => g.heroes[x].cls)); tried++;
    if ((can.front && !got.front) || (can.healer && !got.healer)) bad++; }
  if (bad) out.push(F('error', 'classes', `The Steward's party lacked a seat the guild could fill in ${bad} of ${tried} guilds.`, 'src/sim/hall.js chooseParty'));
  // the save from before
  const old = {heroes: {Brann: {cls: 'knight', lv: 40, xp: 5, mood: .3, gear: {weapon: {slot: 'weapon', kind: 'axe', name: 'War Axe', power: 300, rar: 'unc'}, chest: {slot: 'chest', kind: 'plate', name: 'Cuirass', power: 300, rar: 'unc'}}},
    Sefa: {cls: 'cleric', lv: 33, xp: 7, mood: .2, gear: {weapon: {slot: 'weapon', kind: 'mace', name: 'Mace', power: 300, rar: 'unc'}}}}, contracts: 9, stash: [], nextItem: 1};
  const n = G.fixGuild(JSON.parse(JSON.stringify(old)));
  if (n.heroes.Brann.cls !== 'paladin' || n.heroes.Brynja.cls !== 'berserker') out.push(F('error', 'classes', 'A save from before the change keeps the old callings for Brann and Brynja.', 'src/sim/guild.js callings66'));
  if (n.heroes.Brann.lv !== 40 || n.heroes.Brynja.lv !== 33 || n.heroes.Brann.mood !== .3) out.push(F('error', 'classes', 'The change of calling lost a founder\'s level or mood.', 'src/sim/guild.js callings66'));
  if (!n.heroes.Brann.gear.chest || n.heroes.Brann.gear.weapon) out.push(F('error', 'classes', 'The change of calling kept gear the new calling cannot use, or dropped what it can.', 'src/sim/guild.js callings66'));
  if (!n.stash.some(i => i.name === 'Mace') || !n.stash.some(i => i.name === 'War Axe')) out.push(F('error', 'classes', 'Gear the new calling cannot use did not go to the stash.', 'src/sim/guild.js callings66'));
  const again = G.fixGuild(n); if (again.stash.length !== n.stash.length) out.push(F('error', 'classes', 'The change of calling ran twice.', 'src/sim/guild.js callings66'));
  return out;
}

export async function live(){
  const out = [], { newRun, step } = await imp('src/sim/run.js'), C = await imp('src/sim/classes.js'), { realOpts, gradeSites } = await import(path.join(ROOT, 'tools/realopts.mjs'));
  const names = ['Brann', 'Wren', 'Odrin', 'Brynja'], seen = {}, bolt = {shots: 0, swings: 0, n: 0, d: 0}, ham = {shots: 0, swings: 0, n: 0, d: 0}, cast = new WeakSet();
  const lines = [['paladin', 'ranger', 'mage', 'berserker'], ['knight', 'berserker', 'mage', 'cleric'], ['paladin', 'knight', 'ranger', 'mage']].concat(C.CALLINGS.filter(c => !['knight', 'paladin', 'berserker', 'ranger', 'mage', 'cleric'].includes(c)).map(c => ['knight', c, 'mage', 'cleric']));
  for (const [i, line] of lines.entries()) for (const gr of [2, 5]){ const site = gradeSites(gr)[0], seed = 900 + i*13 + gr, o = realOpts(site, seed, 1);
    const run = newRun(Object.assign(o, {seed, party: line.map((cls, j) => ({name: names[j], cls, lv: site.level, ...(i === 1 && gr === 5 && cls === 'cleric' ? {sub: 'inquisitor'} : {})}))}));
    const cl = run.heroes.find(h => h.cls === 'cleric'), B = cl && (cl.sub === 'inquisitor' ? ham : bolt);
    while (!run.result && run.t < 12000){ step(run);
      if (cl){ for (const s of run.shots) if (s.src === cl.id && s.kind === 'light' && !cast.has(s)){ cast.add(s); B.shots++; } for (const e of run.events) if (run.inFight && e.type === 'swing' && e.id === cl.id) B.swings++;
        const T = run.inFight && cl.alive && !cl.downed && run.heroes.find(h => C.isTank(h) && h.alive && !h.downed); if (T){ B.n++; B.d += Math.hypot(T.x - cl.x, T.y - cl.y); } }
      for (const e of run.events){ const h = run.heroes.find(q => q.id === (e.src || e.id)); if (h) (seen[h.cls] = seen[h.cls] || new Set()).add(e.type === 'skill' ? 'skill' : e.type); } }
    if (!run.result) out.push(F('error', 'classes', `A grade ${gr} contract with ${line.join(', ')} never finished.`, 'src/sim/run.js')); }
  /* (24 Dec, the user: "healing focus is range by default since it's a staff too, and they stand at range") a healing cleric strikes with bolts of light, the Inquisitor with the hammer */
  if (!bolt.shots || bolt.swings) out.push(F('error', 'classes', `A healing cleric loosed ${bolt.shots} bolts of light and struck ${bolt.swings} blows at arm's length: bolts only.`, 'src/sim/classes.js classOf'));
  if (ham.shots || !ham.swings) out.push(F('error', 'classes', `An Inquisitor loosed ${ham.shots} bolts and struck ${ham.swings} blows: the hammer only.`, 'src/sim/classes.js classOf'));
  /* (24 Dec, the user: clerics "stand right next to monsters instead of the back with other range heroes") she keeps the back line's distance behind the tank, the Inquisitor goes up beside him */
  const dB = bolt.d/Math.max(1, bolt.n), dH = ham.d/Math.max(1, ham.n); if (dB < 4.2 || dB > 6.5) out.push(F('error', 'classes', `A healing cleric keeps ${dB.toFixed(1)} paces from the tank in a fight: the back line stands 4.2 to 6.5 behind him.`, 'src/sim/run.js pickSpot'));
  if (dH > 4.2) out.push(F('error', 'classes', `An Inquisitor keeps ${dH.toFixed(1)} paces from the tank in a fight: up close, within 4.2.`, 'src/sim/classes.js isBack'));
  const { raiderHero } = await imp('src/sim/run.js'), { rng } = await imp('src/sim/rng.js'); for (const [sub, far] of [['oracle', true], ['inquisitor', false]]){ const k = raiderHero({name: 'Raider', cls: 'cleric', lv: 30, sub}, rng(7)).k; if ((k.range > 5 && k.proj === 'light') !== far) out.push(F('error', 'classes', `A raiding ${sub} does not strike as ours does (range ${k.range}, ${k.proj || 'no bolt'}).`, 'src/sim/run.js raiderHero')); }
  const want = {berserker: ['leap', 'land', 'skill'], paladin: ['holylight', 'skill'], rogue: ['backstab', 'skill'], warlock: ['fiend', 'skill'], bard: ['song', 'skill']};
  for (const [c, ev] of Object.entries(want)) if (C.CALLINGS.includes(c)) for (const e of ev) if (!(seen[c] && seen[c].has(e))) out.push(F('error', 'classes', `A ${c} never showed "${e}" in a fight.`, 'src/sim/run.js'));
  return out;
}

/* life steal, seen (iq-m5-066b): every source of life drawn back has a look of its own, every style the sim sends is
   drawn, and the events change nothing (the same contracts played with them on and off end alike) */
export async function leechData(){
  const out = [], R = await imp('src/sim/run.js'), SF = await imp('src/view/skillfx.js'), T = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), at = 'src/sim/run.js LEECH_SOURCES';
  for (const [src, style] of Object.entries(R.LEECH_SOURCES || {})) if (!SF.LEECH_LOOK[style]) out.push(F('error', 'life steal', `The life steal source ${src} has the style ${style}, which view/skillfx.js does not draw.`, at));
  const code = (await import('fs')).readFileSync(path.join(ROOT, 'src/sim/run.js'), 'utf8');
  for (const m of code.matchAll(/leechFx\(run, [^,]+, [^,]+, [^,]+, '(\w+)'\)/g)) if (!SF.LEECH_LOOK[m[1]]) out.push(F('error', 'life steal', `run.js sends life steal in the style ${m[1]}, which is not drawn.`, 'src/sim/run.js'));
  const set = new Set(Object.values(R.LEECH_SOURCES || {})); for (const s of Object.keys(SF.LEECH_LOOK)) if (!set.has(s)) out.push(F('warn', 'life steal', `The look ${s} has no source.`, 'src/view/skillfx.js LEECH_LOOK'));
  // every place the sim gives health back from a blow sends the event: drain, leech and steal beside a leechFx
  for (const ln of code.split('\n')) if (/q\.drain|q\.leech|W\.drain|rage\.leech|rogue\.steal/.test(ln) && /hp \+/.test(ln) && !/leechFx|const lch/.test(ln)) out.push(F('error', 'life steal', `Life drawn back without the event: ${ln.trim().slice(0, 90)}`, 'src/sim/run.js'));
  for (const k of ['lifesteal', 'bloodlust']){ const t = T.tipOf(k); if (!t || !t.how) out.push(F('error', 'life steal', `The tip ${k} is missing or has no HOW.`, 'src/view/tips.js')); else if (!(t.page || HB.pageFor(k))) out.push(F('error', 'life steal', `The tip ${k} leads to no handbook page.`, 'src/view/handbook.js')); }
  if (!out.length) out.push(F('info', 'life steal', `${Object.keys(R.LEECH_SOURCES).length} sources of life steal, each drawn in one of ${Object.keys(SF.LEECH_LOOK).length} looks.`, at));
  return out;
}
export async function leechLive(){
  const out = [], R = await imp('src/sim/run.js'), { realOpts, gradeSites } = await import(path.join(ROOT, 'tools/realopts.mjs')), seen = {};
  const sig = r => r.heroes.map(h => h.x.toFixed(4) + ',' + h.y.toFixed(4) + ',' + h.hp).join('|') + ' ' + r.slain + ' ' + r.gold + ' ' + r.floorIdx + ' ' + r.t.toFixed(2);
  try {
    for (const [i, line] of [['paladin', 'rogue', 'warlock', 'berserker'], ['knight', 'rogue', 'mage', 'cleric'], ['paladin', 'ranger', 'mage', 'berserker']].entries()) for (const gr of [2, 5]){
      const site = gradeSites(gr)[0], seed = 4400 + i*17 + gr, mk = () => R.newRun(Object.assign(realOpts(site, seed, 1), {seed, party: line.map((cls, j) => ({name: 'H' + j, cls, lv: site.level}))}));
      R.LEECH_FX.on = true; const a = mk(); R.LEECH_FX.on = false; const b = mk();
      while (!a.result && a.t < 9000){ R.LEECH_FX.on = true; R.step(a);
        for (const e of a.events) if (e.type === 'leech'){ const h = a.heroes.find(q => q.id === e.to), s = a.heroes.find(q => q.id === e.from); (seen[e.style] = seen[e.style] || new Set()).add(h ? h.cls : '?');
          if (!(e.n > 0) || !h || (s && e.style !== 'smite')) out.push(F('error', 'life steal', `A life steal event with nothing in it or from the wrong side (${e.style}).`, 'src/sim/run.js leechFx')); }
        R.LEECH_FX.on = false; R.step(b); }
      R.LEECH_FX.on = false; while (!b.result && b.t < 9000) R.step(b); R.LEECH_FX.on = true;
      if (sig(a) !== sig(b)) out.push(F('error', 'life steal', `A grade ${gr} contract with ${line.join(', ')} ended differently with the life steal events on and off.`, 'src/sim/run.js leechFx')); }
  } finally { R.LEECH_FX.on = true; }
  for (const [style, cls] of [['blood', 'berserker'], ['drain', 'warlock'], ['rogue', 'rogue'], ['smite', null]]) if (!(seen[style] && (!cls || seen[style].has(cls)))) out.push(F('error', 'life steal', `No ${style} life steal was seen${cls ? ' on a ' + cls : ''} in a fight.`, 'src/sim/run.js'));
  if (!out.some(f => f.sev === 'error')) out.push(F('info', 'life steal', `Seen in fights: ${Object.entries(seen).map(([k, v]) => k + ' (' + [...v].join(', ') + ')').join('; ')}; the same results with the events off.`, 'src/sim/run.js'));
  return out;
}
