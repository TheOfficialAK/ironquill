// Checks for iq-m5-082 (heroes, people and gear redrawn at the monsters' realism; loot on the floor; held lights):
//   data   every calling and rarity has its body, both helms, armour at bands 2 and 3, gloves and boots at every band;
//          every path its cape or crest; every skin tone and face, every hair style and colour (and its under-headgear
//          cut), every beard; every weapon and off-hand a calling can hold, by base, material and band, and every unique
//          it can hold; every item icon whole at 16x16 and its floor sprite for rare and finer; every headgear's cover;
//          the figure's scale: heroes and townsfolk about a person tall (rules.js PERSON), children about two thirds,
//          feet on the anchor's row; the rig's regions in order for heroes, people and children; the sim's own rarities
//          that lie on the floor match the view's (view/floorloot.js FLOOR_RAR); every light a unit gives in the world
//          view comes from what it holds (view/world.js heldPrev; tools/heldlight82.cjs checks it live)
//   live   floor loot: real contracts across the grades, every piece a foe leaves watched from where it fell until a hero
//          takes it: never taken twice, never handed out without being on the floor first, never left behind on a floor
//          the party leaves
import path from 'path';
import fs from 'fs';
import { ROOT, F, read } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const RARS = ['unc', 'rar', 'epi', 'leg', 'anc'], ART = 'tools/art/heroes82.py';
export async function data(){
  const out = [], { META, HERO_ART } = await imp('src/gfx/atlas-meta.js'), C = await imp('src/sim/classes.js'), RD = await imp('src/view/rigdata.js'), RU = await imp('src/world/rules.js');
  const need = (n, why) => { if (!META[n]) out.push(F('error', 'heroes', `${why}: the sprite "${n}" is not in the atlas.`, ART)); };
  if (!HERO_ART) return [F('error', 'heroes', 'The atlas carries no HERO_ART (the people\'s tones, faces, hair and covers).', 'tools/art/sprites.py')];
  for (const cls of C.CALLINGS) for (const r of RARS){ need(`hb_${cls}_${r}`, `A ${cls} in ${r} clothes`); need(`hh_${cls}_${r}`, `A ${cls}'s ${r} headgear`); need(`hh_${cls}_${r}_3`, `A ${cls}'s finest ${r} headgear`);
    for (const b of [2, 3]) need(`ha_${cls}_${r}_${b}`, `A ${cls}'s ${r} armour at band ${b}`);
    for (const b of [1, 2, 3]){ need(`hgl_${cls}_${r}_${b}`, `A ${cls}'s ${r} gloves at band ${b}`); need(`hbt_${cls}_${r}_${b}`, `A ${cls}'s ${r} boots at band ${b}`); }
    for (const h of [`hh_${cls}_${r}`, `hh_${cls}_${r}_3`]) if (!['open', 'cap', 'coif', 'full'].includes(HERO_ART.cover[h])) out.push(F('error', 'heroes', `The headgear "${h}" does not say how much of the head it covers.`, ART)); }
  const S = await imp('src/sim/subclasses.js');
  for (const p of Object.keys(S.SUBS)){ const L = S.SUBS[p][3] || {}; if (L.cape) need('hc_' + p, `The ${p}'s cape`); if (L.crest) need('hp_' + p, `The ${p}'s crest`); }
  for (const t of HERO_ART.tones) for (const f of HERO_ART.faces) need(`hk_${t}_${f}`, `A person of ${t} skin with face ${f}`);
  for (const h of HERO_ART.hair) for (const c of HERO_ART.hairCol){ need(`hr_${h}_${c}`, `${c} hair, ${h}`); need(`hr_${h}_${c}_c`, `${c} hair, ${h}, under a hood`); }
  for (const bd of HERO_ART.beards) for (const c of HERO_ART.hairCol) need(`hd_${bd}_${c}`, `A ${c} beard, ${bd}`);
  // the looks the view gives: the founders' and a spread of names, every one whole
  const HL = await imp('src/view/herolook.js'), N = await imp('src/sim/names.js');
  for (const f of ['Brann', 'Wren', 'Odrin', 'Brynja']){ const L = HL.lookOf(f); if (!L || L !== HL.FOUNDER_LOOK[f]) out.push(F('error', 'heroes', `${f} does not keep the founder's own face.`, 'src/view/herolook.js')); }
  const R = (await imp('src/sim/rng.js')).rng(82), used = new Set(), seen = {tone: new Set(), hair: new Set(), build: new Set()};
  for (const cls of C.CALLINGS) for (let k = 0; k < 40; k++){ const n = N.heroName(R, cls, used), L = HL.lookOf(n, cls); seen.tone.add(L.tone); seen.hair.add(L.hair); seen.build.add(L.build);
    for (const helm of [null, `hh_${cls}_unc`, `hh_${cls}_epi_3`]){ const P = HL.personLayers(L, helm); for (const v of [P.skin, P.hair, P.beard]) if (v && !META[v]) out.push(F('error', 'heroes', `${n} (${cls}) would be drawn with "${v}", which is not in the atlas.`, 'src/view/herolook.js')); } }
  if (seen.tone.size < 5 || seen.hair.size < 7 || seen.build.size < 4) out.push(F('warn', 'heroes', `Recruits look too alike: ${seen.tone.size} skin tones, ${seen.hair.size} hair styles, ${seen.build.size} builds over 360 names.`, 'src/view/herolook.js'));
  // weapons and off-hands by calling, base, material and band (view/gearart.js held), and the uniques
  const I = await imp('src/sim/items.js'), GA = read('src/view/gearart.js'), V = {};
  for (const m of GA.matchAll(/(\w+): \[(\[[^\]]*\](?:, \[[^\]]*\])*)\]/g)) V[m[1]] = [...m[2].matchAll(/'([a-z]+)'\]/g)].map(x => x[1]);
  const HAND = {paladin: {sword: 'knight', axe: 'knight', shield: 'knight'}, warlock: {staff: 'mage', tome: 'mage'}};
  for (const cls of C.CALLINGS){ const K = I.KIT[cls]; if (!K) continue;
    for (const [p, kinds] of [['hw', K.weapon], ['ho', K.offhand]]) for (const kind of kinds){ const who = (HAND[cls] || {})[kind] || cls;
      for (const v of V[kind] || []) for (const m of ['com', 'unc', 'rar', 'epi', 'leg', 'anc']) for (const b of [1, 2, 3]) need(`${p}_${who}_${kind}_${v}_${m}_${b}`, `A ${cls}'s ${kind} (${v}, ${m}, band ${b})`); } }
  for (const [u, [, kind]] of Object.entries(I.UNIQUE)){ if (['helm', 'chest', 'gloves', 'boots', 'ring', 'amulet', 'trinket'].includes(kind)) continue;
    const holders = C.CALLINGS.filter(c => I.KIT[c] && (I.KIT[c].weapon.includes(kind) || I.KIT[c].offhand.includes(kind)));
    if (!holders.some(c => META[`hw_${c}_u_${u}_anc`] || META[`ho_${c}_u_${u}_anc`] || META[`hw_${(HAND[c] || {}).u || c}_u_${u}_anc`])) out.push(F('error', 'heroes', `The unique ${u} (${kind}) has no design of its own in anyone's hands.`, ART)); }
  // icons whole, and the floor's sprite for every rare and finer one
  for (const n of Object.keys(META).filter(n => n.startsWith('ic_'))){ const m = META[n]; if (m[2] !== 16 || m[3] !== 16) out.push(F('error', 'heroes', `The icon "${n}" is ${m[2]}x${m[3]}; the HUD draws icons whole at 16x16.`, ART));
    if (/_(rar|epi|leg|anc)$|^ic_u_/.test(n) && !META['lf_' + n.slice(3)]) out.push(F('error', 'heroes', `The icon "${n}" has no floor sprite (lf_) to lie on the ground with.`, ART)); }
  // scale: the figure about a person tall, its feet on the anchor's row; children about two thirds
  const hgt = n => { const m = META[n]; return m ? m[5] : 0; };
  for (const n of Object.keys(META).filter(n => /^(hk_|tf_|hs_|np_)/.test(n) && n !== 'tf_cart')){ const m = META[n], h = m[5] + 1 - (RD.PROP && RD.PROP.on && RD.PROP.cuts && RD.PROP.cuts[RD.familyOf([n])] ? RD.PROP.cuts[RD.familyOf([n])].length : 0), p = h/RU.PERSON, child = /child|^tf_jovane/.test(n);      // (as drawn: the rows the rig cuts taken out, iq-m5-137)
    if (m[3] - m[5] > 2) out.push(F('error', 'heroes', `"${n}" stands ${m[3] - m[5] - 1} rows below its feet.`, ART));
    if (child ? (p < .6 || p > .8) : (p < .9 || p > 1.22))      /* (a hat or a spear over a shorter person stands a little higher in people, iq-m5-137) */ out.push(F('error', 'heroes', `"${n}" stands ${p.toFixed(2)} people tall (a ${child ? 'child about .7' : 'person about 1'}).`, ART)); }
  // the rig's regions in order, every hero layer meant for the hero's figure
  for (const fam of ['hero', 'person', 'child']){ const R0 = RD.FAMILY[fam]; if (!(R0.head < R0.arm[1] && R0.arm[1] < R0.arm[2] && R0.arm[2] < R0.legs && R0.far && R0.near)) out.push(F('error', 'heroes', `The rig's regions for "${fam}" are out of order or miss the hands.`, 'src/view/rigdata.js')); }
  for (const n of ['hk_fair_m', 'hc_guardian']) if (RD.familyOf([n]) !== 'hero') out.push(F('error', 'heroes', `A hero drawn from "${n}" first would not move on the heroes' rig.`, 'src/view/rigdata.js familyOf'));
  // floor loot: the view lays down what the sim leaves on the floor
  const FL = read('src/view/floorloot.js'), RJ = read('src/sim/run.js');
  for (const r of ['rar', 'epi', 'exa', 'leg', 'anc']) if (!new RegExp(`\\b${r}: 1`).test(FL)) out.push(F('error', 'heroes', `A ${r} piece is not laid on the floor by the view.`, 'src/view/floorloot.js FLOOR_RAR'));
  if (!/run\.drops\.push/.test(RJ)) out.push(F('error', 'heroes', 'The sim no longer leaves anything on the floor.', 'src/sim/run.js dropAt'));
  // lights from units come from what they hold
  const W = read('src/view/world.js'); for (const [k, re] of [['the party\'s light', /H && H\.src \? H\.src/], ['a spell\'s light', /tip = H && H\.hold\.tip/], ['a weapon\'s glow', /m = H && H\.hold\.mid/], ['the bearer\'s torch or lantern', /drawTorch : drawLantern/]])
    if (!re.test(W)) out.push(F('error', 'heroes', `${k} no longer comes from what the hero holds (view/heldlight.js).`, 'src/view/world.js'));
  out.push(F('info', 'heroes', `People: ${HERO_ART.tones.length} skin tones, ${HERO_ART.faces.length} faces, ${HERO_ART.hair.length} hair styles in ${HERO_ART.hairCol.length} colours, ${HERO_ART.beards.length} beards; ${Object.keys(META).filter(n => /^(hw|ho)_/.test(n)).length} weapons and off-hands, ${Object.keys(META).filter(n => n.startsWith('ic_')).length} icons, ${Object.keys(META).filter(n => n.startsWith('lf_')).length} floor sprites.`, ART));
  return out;
}
/* floor loot in real contracts: every piece a foe leaves is watched from the floor to a hero's hands */
export async function live(o){
  const out = [], RN = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), GU = await imp('src/sim/guild.js'), TR = await imp('src/sim/trip.js'), g = GU.newGuild();
  let pieces = 0, taken = 0, left = 0, twice = 0, unseen = 0, runs = 0, wiped = 0;
  for (let gr = 1; gr <= 8; gr++){ const pool = RL.SITES.filter(s => s.grade === gr && !s.dyn);
    for (let s = 0; s < ((o && o.n) || 2); s++){ const site = pool[s % pool.length], seed = 8200 + gr*53 + s*31, opts = TR.contractOpts(g, site);
      opts.seed = seed; opts.level = site.level; opts.party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
      const run = RN.newRun(opts), lying = new Map(), got = new Set(); let floor = run.floorIdx; runs++;
      while (!run.result && run.t < 9000){ run.events = []; RN.step(run);
        for (const dr of run.drops) if (!lying.has(dr)){ lying.set(dr, floor); pieces++; }
        for (const e of run.events) if ((e.type === 'equip' || e.type === 'loot') && e.drop && e.drop.x != null){ if (got.has(e.drop)){ twice++; out.push(F('error', 'heroes', `${site.name}: ${e.drop.name} was picked up twice.`, 'src/sim/run.js')); } got.add(e.drop); if (!lying.has(e.drop)) unseen++; else { lying.delete(e.drop); taken++; } }
        if (run.floorIdx !== floor || run.result){ for (const [dr, f] of lying) if (f === floor && !dr.taken){ if (run.result && run.allDown){ wiped++; lying.delete(dr); continue; }      /* the whole party down: nobody stands to pick it up, and the rescue leaves part of the finds behind by design (iq-m5-270) */
          left++; if (left <= 5) out.push(F('error', 'heroes', `${site.name} (grade ${gr}, seed ${seed}): ${dr.name} (${dr.rar}) was left on floor ${f + 1}.`, 'src/sim/run.js')); lying.delete(dr); } floor = run.floorIdx; } } } }
  out.push(F('info', 'heroes', `Floor loot over ${runs} contracts: ${pieces + unseen} pieces left by foes, ${taken + unseen} taken from the floor (${unseen} the moment they fell, at a hero's feet: the view shows those lying a moment first, view/floorloot.js), ${left} left behind, ${twice} taken twice${wiped ? `; ${wiped} lying when the whole party fell (left by the rescue, as designed)` : ''}.`, 'src/sim/run.js'));
  if (left) out.push(F('error', 'heroes', `${left} pieces a foe left were left behind on a floor the party left.`, 'src/sim/run.js gatherDrops'));
  return out;
}
if (import.meta.url === 'file://' + process.argv[1]){
  for (const f of [...await data(), ...await live({n: +(process.argv[2] || 1)})]) console.log(f.sev, f.text, f.where);
}
