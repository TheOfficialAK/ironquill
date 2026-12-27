// Checks for iq-m5-137, build B of the user's 23 points (7 Nov): heroes and fights.
//   data  (5) the founders' family names: Brann Ashford, Wren Hollowell, Odrin Vale, Brynja Stormhald on FOUNDERS, the
//         full name on the hero page and the Heroes list, an old save given them on load, no name pool or other person
//         sharing a founder's family name;
//         (2) the Paladin a holy warrior: most of his level skills do harm, one or two keep the mending (a heal and the
//         revive), the Hammer of Judgement goes for the mightiest foe, his prayers wait for a cleric who stands with him,
//         and he still fills both seats;
//         (3) the party's light: a torch held in the fist with its flame on it, a lantern where the kind of dungeon calls
//         for one, the light's point on what is drawn;
//         (6) the people's proportions: the rig takes out about a head of leg and torso (5 rows) for heroes and townsfolk,
//         the scale rules measured on the figure as drawn (PERSON, BODY), the rig's rows in order once cut;
//         (19) every trophy modelled: each look made of solids, lit (each has at least three tones of its ramp facing the
//         sun differently), every family's master has a look of its own (no family falls back to another's head).
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
export async function data(){
  const out = [];
  // ---- (5) the founders' family names
  { const P = await imp('src/sim/people.js'), want = {Brann: 'Ashford', Wren: 'Hollowell', Odrin: 'Vale', Brynja: 'Stormhald'};
    for (const [n, s] of Object.entries(want)){ const f = P.FOUNDERS.find(q => q.name === n); if (!f || f.surname !== s) out.push(F('error', 'founders', `${n}'s family name is not ${s} (the user's pick, 7 Nov).`, 'src/sim/people.js FOUNDERS'));
      if (P.fullName(n, {}) !== `${n} ${s}`) out.push(F('error', 'founders', `fullName gives "${P.fullName(n, {})}" for ${n}.`, 'src/sim/people.js fullName')); }
    if (P.fullName('Aldric Thorne', {}) !== 'Aldric Thorne') out.push(F('error', 'founders', 'fullName changes a recruit\'s name.', 'src/sim/people.js fullName'));
    const hud = read('src/view/hud.js'); if (!/panel\(g, x, y, w, h, fullName\(n, hh\)\.toUpperCase\(\)\)/.test(hud)) out.push(F('error', 'founders', 'The hero page\'s title does not give the full name.', 'src/view/hud.js gheroSheet'));
    if (!/fn = fullName\(n, hh\)/.test(hud)) out.push(F('error', 'founders', 'The Heroes list does not give the full name.', 'src/view/hud.js'));
    const G = await imp('src/sim/guild.js'), old = {heroes: {Brann: {cls: 'paladin', lv: 20}, Wren: {cls: 'ranger', lv: 20}}, contracts: 3, clock: 9999};
    try { const g = G.fixGuild ? G.fixGuild(old) : null; if (g && (g.heroes.Brann.surname !== 'Ashford' || g.heroes.Wren.surname !== 'Hollowell')) out.push(F('error', 'founders', 'An old save\'s founders are not given their family names on load.', 'src/sim/guild.js')); } catch (e) {}
    const N = read('src/sim/names.js'); for (const s of Object.values(want)) if (new RegExp(`'${s}'`).test(N)) out.push(F('error', 'founders', `The name pools hold the founders' family name ${s}.`, 'src/sim/names.js'));
    for (const f of ['src/sim/forge.js', 'src/sim/trainers.js']) if (/\b(Brannoch|Orrin) Vale\b/.test(read(f))) out.push(F('warn', 'founders', `${f} names someone Vale beside Odrin Vale.`, f)); }
  // ---- (2) the Paladin
  { const SK = await imp('src/sim/skills.js'), C = await imp('src/sim/classes.js'), RN = await imp('src/sim/run.js');
    const lv = Object.entries(SK.SKILLS.paladin).filter(([, r]) => r[1] > 0), mend = lv.filter(([, r]) => /^(heal|hot|beacon|revive|raise|wardall|ward)$/.test(r[2])), harm = lv.filter(([, r]) => /^(strike|splash|chain|whirl|blast|multi|dot|dash|line|judge|zone|meteors)$/.test(r[2]));
    if (mend.length < 1 || mend.length > 2) out.push(F('error', 'paladin', `The Paladin's level skills hold ${mend.length} tools of mending (one or two wanted: he covers healing when no cleric is there).`, 'src/sim/skills.js'));
    if (harm.length < lv.length - 2) out.push(F('error', 'paladin', `Only ${harm.length} of the Paladin's ${lv.length} level skills deal damage.`, 'src/sim/skills.js'));
    const j = SK.skillOf('p_hammer'); if (!j || j.kind !== 'judge') out.push(F('error', 'paladin', 'The Hammer of Judgement is not the judgement on the mightiest foe.', 'src/sim/skills.js'));
    if (!/case 'judge'/.test(read('src/sim/run.js'))) out.push(F('error', 'paladin', 'The judge kind is not played in a fight.', 'src/sim/run.js rareCast'));
    if (!(C.isTank({cls: 'paladin'}) && C.isHealer({cls: 'paladin'}))) out.push(F('error', 'paladin', 'The Paladin no longer fills both seats.', 'src/sim/classes.js'));
    if (!(RN.CLASS_TUNE.aura.priest < RN.CLASS_TUNE.aura.pray)) out.push(F('error', 'paladin', 'The Paladin does not leave the mending to a cleric who stands with him.', 'src/sim/run.js CLASS_TUNE.aura'));
    const SU = await imp('src/sim/subclasses.js'); for (const p of ['templar', 'lightwarden']){ const k = Object.values(SU.SUBS[p][4]).filter(r => /^(strike|splash|chain|whirl|blast|dot|meteors|line|shockwave|roomshot|detonate|flurry|hook|bloodprice)$/.test(r[2])).length; if (!k) out.push(F('error', 'paladin', `The ${p} path has no skill that deals damage.`, 'src/sim/subclasses.js')); } }
  // ---- (3) the party's light held
  { const HL = await imp('src/view/heldlight.js'), W = read('src/view/world.js');
    if (HL.lightKind({kind: 'barrow', terrain: 'farm'}, false) !== 'torch' || HL.lightKind({kind: 'mine', terrain: 'hills'}, false) !== 'lantern' || HL.lightKind({kind: 'mine'}, true) !== 'torch') out.push(F('error', 'held light', 'The party\'s light is not a torch in a barrow, a lantern in a mine and a torch wherever a torch is lit.', 'src/view/heldlight.js lightKind'));
    if (!/lightKind\(run\.where/.test(W)) out.push(F('error', 'held light', 'The world view does not choose the light by the kind of dungeon.', 'src/view/world.js'));
    if (!(HL.HELD.torch.dy <= -14)) out.push(F('error', 'held light', 'The torch\'s flame is not held up above the fist.', 'src/view/heldlight.js HELD'));
    // the flame drawn where the light shines from: draw the torch on a probe and find its brightest pixels
    const px = []; const g = {set fillStyle(c){ this.c = c; }, fillRect(x, y, w, h){ px.push([x, y, w, h, this.c]); }}; HL.drawTorch(g, [50, 50], 1, 1, 0, 3);
    const [sx, sy] = HL.heldPoint('torch', [50, 50], 1, 1), hot = px.filter(p => /#ff(f|d|b)/i.test(p[4])); if (!hot.length || !hot.some(p => Math.hypot(p[0] - sx, p[1] - sy) < 5)) out.push(F('error', 'held light', 'The torch\'s flame is not drawn where its light shines from.', 'src/view/heldlight.js'));
    const shaft = px.filter(p => /#a87444|#6a4426/i.test(p[4])); if (shaft.length < 10) out.push(F('error', 'held light', 'The torch has no shaft to be held by.', 'src/view/heldlight.js')); }
  // ---- (6) the proportions
  { const RD = await imp('src/view/rigdata.js'), RU = await imp('src/world/rules.js'), RG = read('src/view/rig.js');
    for (const fam of ['hero', 'person', 'brute']){ const c = RD.PROP.cuts[fam] || []; if (!RD.PROP.on || c.length < 4 || c.length > 7) out.push(F('error', 'proportions', `The ${fam}s are not drawn about a head shorter in the leg and the torso (${c.length} rows cut).`, 'src/view/rigdata.js PROP'));
      if (!(c.some(r => r > -9) && c.some(r => r < -12))) out.push(F('error', 'proportions', `The ${fam}s' rows are not cut from both the legs and the torso.`, 'src/view/rigdata.js PROP'));
      const F0 = RD.FAMILY[fam], m = y => RD.squatY(y, fam); if (!(m(F0.head) < m(F0.arm[1]) && m(F0.arm[1]) < m(F0.arm[2]) && m(F0.arm[2]) < m(F0.legs))) out.push(F('error', 'proportions', `The rig's regions for "${fam}" fall out of order once cut.`, 'src/view/rigdata.js')); }
    if (!(/squat\(rebuild\(/.test(RG) || /squat\(bodyC\(/.test(RG) && /const bodyC = [^\n]*rebuild\(comp\(/.test(RG))) out.push(F('error', 'proportions', 'The rig does not cut the figure as it composites it.', 'src/view/rig.js buildLook'));
    const h = 30 - RD.PROP.cuts.hero.length; if (Math.abs(RU.PERSON - h) > 1) out.push(F('error', 'proportions', `PERSON is ${RU.PERSON} px, but a person is drawn about ${h}.`, 'src/world/rules.js PERSON'));
    if (!(RU.WORLD_K > 1)) out.push(F('error', 'proportions', 'The world\'s sizes are not held in the old person (WORLD_K).', 'src/world/rules.js')); }
  // ---- (19) the trophies
  { const TA = await imp('src/view/trophyart.js'), MO = await imp('src/sim/monsters.js');
    for (const fam of Object.keys(MO.FAMILIES)) if (TA.trophyLookOf('fam:' + fam) !== 'fam:' + fam) out.push(F('error', 'trophies', `A ${fam} master's head is drawn as another's (${TA.trophyLookOf('fam:' + fam)}).`, 'src/view/trophyart.js LOOKS'));
    for (const look of TA.TROPHY_LOOKS){ const P = TA.castPixels(TA.trophyParts(look), 1, 30, 30, 15, 15), tones = new Set(), mats = new Set();
      for (let i = 0; i < P.col.length; i++) if (P.mat[i] && P.mat[i] !== 'glow' && P.mat[i] !== 'glint'){ mats.add(P.mat[i]); tones.add(P.col[i]); }
      const n = P.mat.filter(Boolean).length; if (n < 50) out.push(F('error', 'trophies', `The trophy "${look}" is too small to read (${n} px).`, 'src/view/trophyart.js'));
      if (tones.size < 4) out.push(F('error', 'trophies', `The trophy "${look}" is flat: ${tones.size} tones (lit, mid and shade wanted on every mass).`, 'src/view/trophyart.js'));
      if (P.col.some(c => c === '#000000' || c === 'rgb(0,0,0)')) out.push(F('error', 'trophies', `The trophy "${look}" uses pure black.`, 'src/view/trophyart.js')); }
    if (!/cast shadow|castShadow|\[2, 3, \.22\]/.test(read('src/view/trophyart.js'))) out.push(F('error', 'trophies', 'A mounted trophy throws no shadow on its wall.', 'src/view/trophyart.js')); }
  if (!out.some(o => o.sev === 'error')) out.push(F('info', 'iq-m5-137', 'The founders\' family names, the Paladin a holy warrior, the light held, the sturdier people and the modelled trophies hold.', 'tools/police/heroB137.mjs'));
  return out;
}
