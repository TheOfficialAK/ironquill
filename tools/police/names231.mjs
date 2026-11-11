// A hero's first and family name never the same word (iq-m5-231, the parent's yes of 11 Nov: a recruit named "Lark
// Lark" was seen; Lark, Rook, Yarrow, Wick and Pell are both first names and family names in src/sim/names.js).
// The policing's pass:
//   data  every calling's names drawn from many seeds (the plain pair, the byname, the numbered tie) never repeat the
//         first name as the family name; the same seed draws the same names (seeded, deterministic); a hero already
//         named so in an old save keeps the name when the save is loaded (names are never redrawn)
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'names: never "Lark Lark" (iq-m5-231)';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/names.js'));
  const N = await imp('src/sim/names.js'), R = await imp('src/sim/rng.js'), S = await imp('src/sim/save.js');
  const { FIRST } = N.NAME_PARTS, same = n => { const p = n.split(' '); return p.length > 1 && p[0] === p[1]; };
  // many names a calling, and a crowded realm so the byname and the numbered tie are drawn too
  for (const cls of Object.keys(FIRST)){
    const used = new Set(), r = R.rng(R.hashSeed('names231', cls));
    for (let k = 0; k < 1500; k++){ const n = N.heroName(r, cls, used); if (same(n)){ err(`A ${cls} was named "${n}": the family name repeats the first name.`); break; } }
    const a = N.heroName(R.rng(R.hashSeed('again', cls)), cls, new Set()), b = N.heroName(R.rng(R.hashSeed('again', cls)), cls, new Set());
    if (a !== b) err(`The same seed named a ${cls} "${a}" and "${b}": names are not seeded.`);
  }
  // an old save's hero keeps the name it has
  { const G = await imp('src/sim/guild.js'), g = G.newGuild(); g.heroes['Lark Lark'] = Object.assign({}, Object.values(g.heroes)[0] || {cls: 'ranger', lv: 1, xp: 0});
    const L = S.loadGuild(JSON.stringify(g)); if (!L.guild || !L.guild.heroes['Lark Lark']) err('A hero named "Lark Lark" in an old save lost the name on loading.', 'src/sim/save.js'); }
  return out;
}
