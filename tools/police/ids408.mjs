// Checks for the Company's PACK read at a glance (iq-m5-408; the user, 14 Dec: "so confusing text diarrhoea", and on the
// pack: "it's either better or it's not. if no, pass to the next hero that needs it and it's better gear, if not, scrap,
// if not worth the scrap, sell"):
//   data   no raw place id on screen: a passing dungeon that closed and left the lists keeps its name (sim/changes.js
//          goneNames), and one with no name kept reads as words ("a rift since closed"), never "dyn…_rift583"; a packed
//          piece's tag is one of: for a hero (next stop, at the hall, yours to put on), kept for a hero by your hand, to
//          scrap or to sell, never a spare or a "not better yet"; its why names its place in words; the stash keeps no
//          spares and no "later"; no player-facing string says "by the Steward's reckoning"
//          (the UI audit also fails any screen that draws a raw dyn id)
import { F } from './lib.mjs';
import { readFileSync, readdirSync } from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'iq-m5-408';
const RAW = /\bdyn[0-9a-z]*_[a-z]+\d+/;

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/pack.js'));
  const CO = await imp('src/sim/company.js'), RL = await imp('src/sim/realm.js'), CH = await imp('src/sim/changes.js'), G = await imp('src/sim/guild.js'), PK = await imp('src/sim/pack.js'), GF = await imp('src/sim/gearfirst.js'), IT = await imp('src/sim/items.js'), RNG = await imp('src/sim/rng.js');
  for (const id of ['dyn19l35_rift583', 'dyn1_lair9', 'dyn0_crypt12', 'dyn7_war3']){ const w = CO.placeName(id); if (!w || RAW.test(w)) err(`A closed place reads as its raw id: "${w}".`, 'src/sim/company.js'); }
  const g = G.newGuild(); g.realm.dyn = Object.assign(g.realm.dyn || {}, {goneNames: {dyn9z_rift77: 'The Weeping Rift'}}); CH.syncDyn(g);
  if (CO.placeName('dyn9z_rift77') !== 'The Weeping Rift') err(`A closed rift's kept name is not used: "${CO.placeName('dyn9z_rift77')}".`, 'src/sim/changes.js');
  // a packed piece: one plain tag, its why with the place in words
  const r = RNG.rng(RNG.hashSeed('ids408')), lv = 12; for (const h of Object.values(g.heroes)) h.lv = lv; g.company = {members: Object.keys(g.heroes), seeded: true};
  g.realm.trip = {phase: 'home', place: 'town', party: (g.company.members || []).slice(), carry: [], events: [], mods: {}};
  const pieces = [['com', 2], ['rar', lv + 3], ['epi', lv]].map(([rar, l], i) => { const it = IT.makeItem(r, l, 0, rar, {slot: 'weapon', kind: IT.KIT.knight.weapon[0]}); it.uid = 'tst408_' + i; it.got = {at: 0, where: i ? 'dyn9z_rift77' : 'dyn3_cave5', how: 'found'}; return it; });
  for (const it of pieces){ const T = PK.packTag(g, it);
    if (!/^(For \S+(, next stop|, at the hall|, yours to put on)|Kept for \S+|To scrap|To sell)$/.test(T.tag)) err(`A packed piece's tag reads "${T.tag}": not one of who it is for, to scrap or to sell.`);
    if (/spare|not better yet|reckoning/i.test(T.tag + ' ' + T.why)) err(`A packed piece still reads as held: "${T.tag}: ${T.why}".`);
    if (RAW.test(T.why)) err(`A packed piece's why shows a raw place id: "${T.why}".`); }
  // the stash: kept only when better for someone or kept by your hand
  g.stash = pieces.map(q => Object.assign({}, q, {uid: q.uid + 's'})); const P = GF.stashPlan(g);
  for (const [, W] of P) if (!['kept', 'held', 'now'].includes(W.k)) err(`The stash keeps a piece as "${W.k}": only one better for someone now, or kept by your hand, stays.`, 'src/sim/gearfirst.js');
  // no player-facing words "by the Steward's reckoning"
  const walk = d => readdirSync(new URL('../../' + d, import.meta.url), {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : e.name.endsWith('.js') ? [d + '/' + e.name] : []);
  for (const f of [...walk('src/sim'), ...walk('src/view')]){ const t = readFileSync(new URL('../../' + f, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    if (/['"`][^'"`\n]*by the Steward\\?'s reckoning[^'"`\n]*['"`]/.test(t)) err('A line on screen still says "by the Steward\'s reckoning": say the reason in plain words.', f); }
  return out;
}
