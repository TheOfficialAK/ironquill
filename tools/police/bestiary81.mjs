// Checks for iq-m5-081, more kinds of monsters and masters (the user, 2 Nov: "more types of monsters/bosses (and their
// skills)"; iq-m5-080 left the beasts' and crawlers' masters drawn as their regular sprite made big):
//   data  every family has its grade, its trick (FAMILIES[].trait, costed by x), its words (what, how) and a tip with a HOW,
//         the forms it comes back in, its words for a returning named one; every look of every role in the atlas; every
//         family breeds somewhere at its grade and has a master at some lasting site; every master's great form in the
//         atlas, never a regular sprite made big (the beasts' and crawlers' great forms, GREAT_BEAST, on their gaits); every
//         master's own move (MASTER_MOVES) one the fight plays, named in plain words; a dragon only as M6's hook
//   live  one contract against each new family's master at its first grade finishes, its trick shows in the chronicle
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { setupFail } from './honest.mjs';      /* a check that cannot set up its case fails (iq-m5-213) */
const imp = f => import(path.join(ROOT, f));
const NEW = ['barrow', 'sylvan', 'bound', 'troll', 'giant', 'gloom', 'crone', 'wraith', 'brood', 'lurker'];
const TRAITS = ['wake', 'sun', 'burst', 'regen', 'slam', 'venom', 'hex', 'split', 'web', 'lurk'];

export async function data(){
  await imp('src/sim/guild.js');
  const out = [], M = await imp('src/sim/monsters.js'), ST = await imp('src/sim/settings.js'), Re = await imp('src/sim/realm.js'), AM = await imp('src/gfx/atlas-meta.js'), RD = await imp('src/view/rigdata.js'), TI = await imp('src/view/tips.js');
  const META = AM.META, at = 'src/sim/monsters.js';
  for (const f of NEW){ const Fm = M.FAMILIES[f];
    if (!Fm){ out.push(F('error', 'bestiary', `The family ${f} is missing.`, at)); continue; }
    if (!TRAITS.includes(Fm.trait)) out.push(F('error', 'bestiary', `The family ${f} has no trick the fight knows (${Fm.trait}).`, at + ' FAMILIES'));
    if (!(Fm.x >= 1 && Fm.x <= 1.2)) out.push(F('error', 'bestiary', `The family ${f}'s trick is not costed (x ${Fm.x}): its monsters would not cost what their slot did.`, at + ' statsFor'));
    if (!(Fm.grade >= 1 && Fm.grade <= 8)) out.push(F('error', 'bestiary', `The family ${f} has no first grade.`, at));
    if (!Fm.what || !Fm.how) out.push(F('error', 'bestiary', `The family ${f} has no words for its tip (what, how).`, at));
    const T = TI.tipOf('fam:' + f); if (!T || !T.how) out.push(F('error', 'tips', `The family ${f}'s tip has no HOW.`, 'src/view/tips.js'));
    if (!M.FORMS[f] || M.FORMS[f].length < 4) out.push(F('error', 'bestiary', `A named ${f} has no forms to come back in.`, at + ' FORMS'));
    for (const role of M.ROLES){ const looks = M.ROLEBODY[f] && M.ROLEBODY[f][role]; if (!looks || !looks.length){ out.push(F('error', 'bestiary', `No ${f} can be a ${role}.`, at + ' ROLEBODY')); continue; }
      for (const look of looks) for (let head = 0; head < 3; head++){ const L = M.layersFor({fam: f, look, role, el: 'physical', head}); for (const n of L) if (!META[n]) out.push(F('error', 'bestiary', `The ${f} ${role} (${look}) asks for "${n}", not in the atlas.`, 'tools/art/bestiary81.py'));
        const nm = M.monName({fam: f, look, role, el: 'physical'}); if (!nm || /undefined/.test(nm)) out.push(F('error', 'bestiary', `The ${f} ${role} (${look}) has no name.`, at + ' NOUN')); } }
    for (let s = 0; s < 12; s++){ const B = M.bossSpec({id: 'b81' + f + s, terrain: 'farm', grade: Math.max(Fm.grade, 4), family: f});
      if (B.layers.length !== 1 || !/^mg[qc]?_/.test(B.layers[0]) || !META[B.layers[0]]) out.push(F('error', 'bosses', `A ${f} master is not drawn in a great form of its own (${B.layers.join(', ')}).`, at + ' GREAT'));
      if (!B.move || !M.LT_MOVES[B.move.key] || !B.move.name) out.push(F('error', 'bosses', `A ${f} master carries no move of its own the fight plays.`, at + ' MASTER_MOVES'));
      for (const k of M.FRAME_MOVES[B.frame]) if (!B.moves[k]) out.push(F('error', 'bosses', `A ${f} master has no name for its ${k} move.`, at + ' FAM_WORDS'));
      const L = M.bossSpec({id: 'b81' + f + s, terrain: 'farm', grade: Math.max(Fm.grade, 4), family: f}, s % 2 ? 'sentinel' : 'gravecaller', s % 3); if (!L.move || !L.move.name) out.push(F('error', 'bosses', `A ${f} lieutenant has no move of its own.`, at + ' ltMove'));
      else if (B.move && L.move.name === B.move.name) out.push(F('error', 'bosses', `A ${f} lieutenant's move has its master's own name (${L.move.name}): lesser kin have lesser moves.`, at + ' FAM_WORDS'));
      else if (/^(Spore|Bile) /.test(L.move.name)) out.push(F('error', 'bosses', `A ${f} lieutenant's move is named for another family (${L.move.name}).`, at + ' ltMoveName')); } }
  // breeding and masters across the realm
  const breeds = {}, masters = {};
  for (const s of Re.SITES){ if (s.dyn) continue; for (const f of ST.famsOf(s)) if (M.famGrade(f) <= s.grade) breeds[f] = (breeds[f] || 0) + 1; const B = M.bossSpec(s); if (B) masters[B.fam] = (masters[B.fam] || 0) + 1; }
  for (const f of NEW){ if (!breeds[f]) out.push(F('error', 'bestiary', `No dungeon breeds the ${f} family at its grade.`, 'src/sim/settings.js')); if (!masters[f]) out.push(F('warn', 'bosses', `No lasting site has a ${f} master.`, 'src/sim/settings.js SITE_SET master')); }
  // the beasts' and crawlers' masters: great forms on their gaits, never their regular sprite drawn big
  for (const [look, n] of Object.entries(M.GREAT_BEAST)){ if (!META[n]) out.push(F('error', 'bosses', `The great ${look} "${n}" is not in the atlas.`, 'tools/art/bestiary81.py'));
    if (!RD.GAITS.includes(RD.familyOf([n]))) out.push(F('error', 'bosses', `The great ${look} has no gait.`, 'src/view/rigdata.js familyOf')); }
  for (const s of Re.SITES){ if (s.dyn) continue; const B = M.bossSpec(s); if (B && B.layers.length === 1 && /^m[qc]_/.test(B.layers[0])) out.push(F('error', 'bosses', `The master of ${s.name} is its kind's regular sprite drawn big (${B.layers[0]}).`, at + ' GREAT_BEAST')); }
  for (const [k, Mv] of Object.entries(M.MASTER_MOVES)) if (!M.LT_MOVES[Mv.key] || /[A-Z]{3}|_/.test(Mv.name)) out.push(F('error', 'bosses', `The master's move ${k} (${Mv.name}) is not one the fight plays, or not plain words.`, at + ' MASTER_MOVES'));
  // how each is drawn (iq-m5-112, view/foefx.js FOE_FX): every family's trick, every move its masters and lieutenants can
  // carry, and the beasts' and crawlers' masters' own, each an entry; danger red and orange, a foe's own good theirs
  { const FF = await imp('src/view/foefx.js'), FX = FF.FOE_FX;
    for (const k of ['gslam', 'breath', 'shout', 'elburst', 'hex', 'web', 'split', 'wake']) if (!FX[k]) out.push(F('error', 'foe fx', `The new families' trick "${k}" has no look (FOE_FX).`, 'src/view/foefx.js'));
    for (const f of NEW) for (const key of ['lash', 'burst', 'mend', 'call']){ const D = FX[f + '_' + key]; if (!D){ out.push(F('error', 'foe fx', `The ${f} move ${key} has no look of its own (FOE_FX ${f}_${key}).`, 'src/view/foefx.js')); continue; }
      if (D.side !== ((key === 'mend' || key === 'call') ? 'theirs' : 'danger')) out.push(F('error', 'foe fx', `${f}_${key} is on the wrong side (${D.side}).`, 'src/view/foefx.js')); }
    for (const [look, Mv] of Object.entries(M.MASTER_MOVES)) if (!M.FAMILIES[look] && !FX[look + '_' + Mv.key]) out.push(F('error', 'foe fx', `The ${look} master's ${Mv.name} has no look of its own (FOE_FX ${look}_${Mv.key}).`, 'src/view/foefx.js')); }
  if (M.FAMILIES.dragon) out.push(F('error', 'bestiary', 'Dragons are M6\'s world bosses, not a family of the dungeons.', at + ' WORLD_BOSS_HOOK'));
  out.push(F('info', 'bestiary', `${Object.keys(M.FAMILIES).length} families; the new ten breed at ${NEW.map(f => `${f} ${breeds[f] || 0}`).join(', ')} sites (counted by grade); masters: ${NEW.map(f => `${f} ${masters[f] || 0}`).join(', ')}.`, at));
  return out;
}

export async function live({n = 1} = {}){
  const out = [], R = await imp('src/sim/run.js'), M = await imp('src/sim/monsters.js'), Re = await imp('src/sim/realm.js');
  const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
  for (const f of NEW){ const gr = Math.max(2, M.famGrade(f)), G = Re.GRADES[gr], pool = Re.SITES.filter(s => s.grade === gr && !s.dyn);
    for (let k = 0; k < n; k++){ const site = Object.assign({}, pool[k % pool.length], {family: f}), lts = Array.from({length: G.floors}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller');
      const bosses = M.siteBosses(site, lts.slice(0, G.floors - 1)), g = {contracts: 3 + k}; M.fixMonsters(g); const ros = M.directorRoster(g, site, 81 + k);
      const run = R.newRun({seed: 8100 + k*31 + gr, level: site.level, grade: gr, floors: G.floors, finalBoss: bosses.final.kind, deathmark: G.deathmark, lts, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), monsters: {list: ros.list, champ: null}, bosses, site: site.id});
      while (!run.result && run.t < 12000) R.step(run);
      if (!run.result) out.push(F('error', 'bestiary', `A contract against a ${f} master did not finish.`, 'src/sim/run.js'));
      const slain = (run.result && run.result.monsters && run.result.monsters.slain || []).filter(q => q.fam === f).length;
      if (!slain) out.push(setupFail('bestiary', `A contract against a ${f} master slew none of the family.`, 'src/sim/monsters.js directorRoster')); } }
  return out;
}
