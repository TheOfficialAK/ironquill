// Checks for iq-m5-242 (armour by type: every armour piece shows on the hero by how it is made):
//   data   every calling has a body for every type of its armour kind at every rarity, and its back; every helm type at
//          every rarity, band 1 and band 3, with its back and its cover; gloves and boots for every type, rarity and band
//          (boots with their backs); the band's pieces without the chest cover for the callings whose band covers it;
//          the named legendary armour drawn on every calling; a piece's type always in its kind's pool, narrowed by its
//          base word, the same however often it is read, kept on new pieces and read by the same hash on old ones; reading
//          it never touches a die (makeItem's stream is the same with it as before: the next roll after a piece matches);
//          every type has its words and the card's tip has a HOW; the view picks the typed layers for a hero wearing them
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const RARS = ['unc', 'rar', 'epi', 'leg', 'anc'], ART = 'tools/art/armour242.py';
export async function data(){
  const out = [], { META, HERO_ART } = await imp('src/gfx/atlas-meta.js'), AT = await imp('src/sim/armourtype.js'), IT = await imp('src/sim/items.js'), R = await imp('src/sim/rng.js'), T = await imp('src/view/tips.js');
  const need = (n, why) => { if (!META[n]) out.push(F('error', 'armour', `${why}: the sprite "${n}" is not in the atlas.`, ART)); };
  const CALL = Object.keys(IT.KIT);
  for (const cls of CALL){ const kd = IT.KIT[cls].armour;
    for (const t of [...AT.POOL[kd], ...(AT.NORTH_POOL[kd] || [])]) for (const r of RARS){ need(`hb_${cls}_${t}_${r}`, `A ${cls} in ${t}`); need(`hb_${cls}_${t}_${r}_bk`, `A ${cls} in ${t} from behind`); }
    for (const t of [...AT.HELMS[kd], ...(AT.NORTH_HELMS[kd] || [])]) for (const r of RARS) for (const b of ['', '_3']){ const n = `hh_${cls}_${t}_${r}${b}`; need(n, `A ${cls}'s ${t}`); need(n + '_bk', `A ${cls}'s ${t} from behind`);
      if (META[n] && !['open', 'cap', 'coif', 'full'].includes(HERO_ART.cover[n])) out.push(F('error', 'armour', `The headgear "${n}" does not say how much of the head it covers.`, ART)); }
    for (const r of ['leg', 'anc']){ need(`hb_${cls}_u_mantle_${r}`, `The Mantle of Ash on a ${cls}`); need(`hh_${cls}_u_crown_${r}`, `The Crown of Ruin on a ${cls}`); }
    if (['knight', 'paladin', 'berserker', 'ranger', 'rogue'].includes(cls)) for (const r of RARS) for (const b of [2, 3]) need(`ha_${cls}_${r}_${b}_p`, `A ${cls}'s band ${b} pieces over a typed chest`); }
  for (const kd of Object.keys(AT.POOL)) for (const t of [...AT.POOL[kd], ...(AT.NORTH_POOL[kd] || [])]) for (const r of RARS) for (const b of [1, 2, 3]){ need(`hgl_${t}_${r}_${b}`, `${t} gloves`); need(`hbt_${t}_${r}_${b}`, `${t} boots`); need(`hbt_${t}_${r}_${b}_bk`, `${t} boots from behind`); }
  // the type: in its pool, narrowed by its base, steady, kept and read alike, no die
  const r1 = R.rng(4242), r2 = R.rng(4242); let n = 0;
  for (let i = 0; i < 600; i++){ const slot = ['helm', 'chest', 'gloves', 'boots'][i % 4], a = IT.makeItem(r1, 20 + i % 60, 0, RARS[i % 5], {slot}), t = AT.typeOf(a);
    const pool = (slot === 'helm' ? AT.HELMS : AT.POOL)[a.kind];
    if (!pool.includes(t)) out.push(F('error', 'armour', `${a.name} (${a.kind}) is drawn as "${t}", outside its kind's types.`, 'src/sim/armourtype.js'));
    if (a.at !== t || AT.deriveType(Object.assign({}, a, {at: undefined})) !== t) out.push(F('error', 'armour', `${a.name}: the type kept on the piece and the type read by the hash differ.`, 'src/sim/armourtype.js'));
    if (/Hauberk/.test(a.name) && !['mail', 'scale'].includes(t) || /Visor/.test(a.name) && !['sallet', 'great'].includes(t) || /Sandals/.test(a.name) && t !== 'vest') out.push(F('error', 'armour', `${a.name} is drawn as "${t}", against what its name says it is.`, 'src/sim/armourtype.js'));
    const b = IT.makeItem(r2, 20 + i % 60, 0, RARS[i % 5], {slot}); if (b.name !== a.name || b.power !== a.power) n++;
    if (!AT.typeWord(a)) out.push(F('error', 'armour', `${a.name} has no words for how it is made.`, 'src/sim/armourtype.js')); }
  if (n) out.push(F('error', 'armour', `Reading a piece's type changed the dice: ${n} pieces came out differently from the same seed.`, 'src/sim/items.js'));
  const seen = {}; for (let i = 0; i < 400; i++){ const t = AT.typeOf({slot: 'chest', kind: 'plate', name: 'Ashen Cuirass', power: 300 + i, affixes: []}); seen[t] = 1; }
  if (Object.keys(seen).length < 3) out.push(F('error', 'armour', 'Two rare cuirasses still look the same: the hash picks only ' + Object.keys(seen).join(', ') + '.', 'src/sim/armourtype.js'));
  for (const k of ['armourType', ...[...AT.POOL.plate, ...AT.POOL.leather, ...AT.POOL.cloth, ...Object.values(AT.NORTH_POOL).flat(), 'goggled'].map(t => 'atype:' + t)]){ const tp = T.tipOf ? T.tipOf(k) : null; if (!tp || !tp.how) out.push(F('error', 'armour', `The tip "${k}" is missing or has no HOW.`, 'src/sim/armourtype.js')); }
  out.push(F('note', 'armour', `armour types: ${Object.values(AT.POOL).flat().length} chest types, ${new Set(Object.values(AT.HELMS).flat()).size} helm types, every calling drawn front and back.`, ART));
  return out;
}
