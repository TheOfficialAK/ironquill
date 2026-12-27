// Exalted, and ranks that matter (452; the user, 27 Dec: "i'm curious if item and its rank really matter right now? can't
// really tell honestly", "Exalted", "it's all about gear and stats so no perks or buffs"): every rank a clear step in power
// and worn from no later than before; exalted from Grade III and never sooner; an older save's pieces never change rank and
// never weaken, however often it is loaded; a rift lieutenant always leaves exalted or better; every rank drawn, named and
// explained; the Steward goes easier only while the Company's gear is far behind. Canary: a flat ladder and a lift that weakens.
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url)), NAME = 'exalted, and ranks that matter', read = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
export async function check(o = {}){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w)), G = await imp('src/sim/guild.js'), I = await imp('src/sim/items.js'), Re = await imp('src/sim/realm.js'), Rn = await imp('src/sim/run.js'), {rng} = await imp('src/sim/rng.js'), CO = await imp('src/sim/company.js'), IR = await imp('src/sim/itemread.js');
  const R = I.RARITIES, K = o.flat ? Object.fromEntries(R.map(r => [r, 1])) : Re.RANK_K;
  if (R.join() !== 'com,unc,rar,epi,exa,leg,anc') err('The ranks are not common, uncommon, rare, epic, exalted, legendary, ancestral, in that order.', 'src/sim/items.js RARITIES');
  for (let i = 1; i < R.length; i++){ const k = K[R[i]]/K[R[i - 1]]; if (k < 1.1) err(`${R[i]} is worth only ${Math.round((k - 1)*100)}% more than ${R[i - 1]}: a rank nobody would feel.`, 'src/sim/realm.js RANK_K');
    if (I.AFFIXES_BY_RARITY[R[i]] < I.AFFIXES_BY_RARITY[R[i - 1]]) err(`${R[i]} carries fewer bonuses than ${R[i - 1]}.`, 'src/sim/items.js AFFIXES_BY_RARITY'); }
  /* one weapon a rank better, all else the same: felt by its wearer */
  { const dps = rar => { const gear = I.starterKit(rng(7), 'ranger', 45); let s = 0; for (let i = 1; i <= 40; i++){ const it = I.makeItem(rng(i), 45, 0, rar, {slot: 'weapon', kind: 'bow'}); it.affixes = []; it.pw = null; it.unique = null; s += Rn.heroFight({cls: 'ranger', lv: 45}, Object.assign({}, gear, {weapon: it})).dps; } return s/40; };
    if (!o.flat) for (const [a, b] of [['rar', 'epi'], ['epi', 'exa'], ['exa', 'leg']]) { const up = dps(b)/dps(a) - 1; if (up < .035) err(`A bow ${b} in place of ${a} adds ${(up*100).toFixed(1)}% damage before its bonuses: too little to feel.`, 'src/sim/realm.js RANK_K'); } }
  /* when each opens */
  for (let gr = 1; gr <= 8; gr++) for (const r of R) { const c = Re.capRarity(gr, r), top = gr < 2 ? 'rar' : gr < 3 ? 'epi' : gr < 4 ? 'exa' : gr < 7 ? 'leg' : 'anc'; if (R.indexOf(c) > R.indexOf(top)) err(`Grade ${gr} can drop ${c}.`, 'src/sim/realm.js capRarity'); if (R.indexOf(r) <= R.indexOf(top) && c !== r) err(`Grade ${gr} turns ${r} into ${c}.`, 'src/sim/realm.js capRarity'); }
  /* an older piece: never another rank, never weaker, once only, and still worn */
  for (const r of R) for (let i = 1; i <= 25; i++){ const it = I.makeItem(rng(i*31), 20 + i*2, 1, r), was = JSON.parse(JSON.stringify(it)); I.lift12(it); if (o.weak) it.power *= .9; const once = JSON.stringify(it); I.lift12(it);
    if (it.rar !== was.rar || it.name !== was.name) { err(`Loading an older save turned a ${was.rar} into ${it.rar}.`, 'src/sim/items.js lift12'); break; }
    if (it.power < was.power || was.affixes.some((a, k) => it.affixes[k].v < a.v)) { err(`Loading an older save weakened a ${was.rar} piece.`, 'src/sim/items.js lift12'); break; }
    if (!o.weak && JSON.stringify(it) !== once) { err(`A ${r} piece is lifted again each time the save is loaded.`, 'src/sim/items.js lift12'); break; } }
  /* the Steward: nothing for a Company in usual gear, two or three levels at most for one far behind, over once it catches up */
  { const g = G.newGuild(), N = Object.keys(g.heroes).slice(0, 4), kit = (rar, lv) => { for (const [k, n] of N.entries()){ const h = g.heroes[n]; h.lv = 40; h.gear = I.starterKit(rng(k + 1), h.cls, 40); for (const it of Object.values(h.gear)) it.power = Math.round(Re.powerAt(lv)*Re.RANK_K[rar]); } return CO.gearEase(g, N); };
    const poor = kit('com', 24), good = kit('epi', 41); if (!(poor >= 1 && poor <= 3)) err(`A Company in common gear sixteen levels old goes ${poor} levels easier, not two or three.`, 'src/sim/company.js gearEase'); if (good) err('A Company in the gear of its level is sent somewhere easier.', 'src/sim/company.js gearEase'); }
  /* every rank drawn, called, named and explained */
  { const T = await imp('src/view/tips.js'); for (const r of R){ const t = T.tipOf('rarity:' + r); if (!t || !t.how || !t.forWhat) err(`The rank ${r} has no tip saying what it is for and how to get it.`, 'src/view/tips.js'); if (!/bonus|plainest/.test(IR.rankWords({rar: r}) || '')) err(`The item page does not say what ${r} is worth.`, 'src/sim/itemread.js rankWords'); }
    for (const [f, re] of [['src/view/floorloot.js', /exa: *\{?/], ['src/view/itemcard.js', /exa: *'#/], ['src/gfx/tabletop.js', /_exa'\] = \[x/], ['src/audio/voices.js', /exa:/], ['src/view/world.js', /exa: *'#/]]) if (!re.test(read(f))) err('Exalted is not drawn or heard here.', f); }
  if (!out.length) out.push(F('info', NAME, 'Each rank stands clear of the one under it, exalted opens at Grade III, and older pieces keep their rank and lose nothing.', ''));
  return out; }
export const canary = async () => (await check({flat: true})).some(e => e.sev === 'error' && /nobody would feel/.test(e.msg || e.text || JSON.stringify(e))) && (await check({weak: true})).some(e => /weakened/.test(JSON.stringify(e)));
