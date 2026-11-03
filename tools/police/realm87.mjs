// The realm map raised to Cinderhold's standard, the policing's pass (iq-m5-087, the user's 3 Nov: "make sure the realm
// map looks equally good too"; the realism audit's realm-map findings). On the map's own rules (src/world/rules.js) and
// its source (view/realmmap.js, view/realmart.js), so it never needs a browser:
//   seasons   the map's months follow the calendar's (sim/calendar.js MONTHS): spring's leaves fresh and in blossom,
//             summer's green, autumn's turning, winter's bare; no autumn colour, no ricks and no lowland snow out of
//             their season; the snow line lower in winter than in summer; autumn's palettes in the woods only behind
//             the autumn branch; no snow on the Cinder Reach's warm ground; what falls follows the ground (sleet, snow)
//   night     deep night falls by 21:00 and lifts by 6:30; the homes' windows thin out (a quarter or fewer lit by
//             midnight, a few late ones after it, none by day); the inns, the great houses, the lamps and the watch's
//             fires drawn by their own kinds
//   scatter   rock in outcrops (crags) only where the rock field runs high, never a boulder in every cell; no single
//             rocks scattered per cell; the woods in stands with clearings; the hedgerow trees in runs, not at corners
//   fog       banked fog over the low wet ground (a density, not a flat wash), and the morning mist
//   labels    a region's name kept off the towns themselves and the sites, not only their names
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const src = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
export async function data(){
  const out = [], RU = await imp('src/world/rules.js'), CA = await imp('src/sim/calendar.js'), MAP = 'src/view/realmmap.js', err = (t, w = 'src/world/rules.js') => out.push(F('error', 'realm map', t, w));
  // ---- seasons
  const S = RU.REALM_SEASON; if (!S || S.length !== CA.MONTHS.length) err(`The realm map has ${S ? S.length : 0} months' looks for the calendar's ${CA.MONTHS.length} months.`);
  const LEAF = {spring: ['bud', 'fresh'], summer: ['summer'], autumn: ['turn', 'autumn', 'fall'], winter: ['bare']};
  (S || []).forEach((m, i) => { const M = CA.MONTHS[i], sea = M.season;
    if (!LEAF[sea].includes(m.leaf)) err(`${M.name} (${sea}): the woods are drawn "${m.leaf}" on the realm map.`);
    if (m.turn && sea !== 'autumn') err(`${M.name} (${sea}): woods turned gold and red out of autumn.`);
    if (m.bloom && sea !== 'spring') err(`${M.name} (${sea}): blossom out of spring.`);
    if (m.lowSnow && sea !== 'winter') err(`${M.name} (${sea}): snow on the lowland out of winter.`);
    if (m.rick && sea !== 'summer' && sea !== 'autumn') err(`${M.name} (${sea}): haystacks out of the harvest.`);
    if (sea === 'spring' && !m.flowers) err(`${M.name}: no flowers in a spring meadow.`); });
  if (S && !(Math.max(...S.filter((m, i) => CA.MONTHS[i].season === 'winter').map(m => m.snow)) > Math.max(...S.filter((m, i) => CA.MONTHS[i].season === 'summer').map(m => m.snow)))) err('The snow line is no lower in winter than in summer.');
  const map = src(MAP), art = src('src/view/realmart.js');
  { const lp = (map.match(/const leafPal = \(x, y, h, reg, green\) => \{[\s\S]*?return green; \};/) || [''])[0];
    if (!lp) err('The woods\' leaves (leafPal) are no longer drawn by the month.', MAP);
    else { const autumnOnly = lp.split('\n').filter(l => /\? 3 :|\? 6 :|\? 7 :/.test(l)); if (autumnOnly.some(l => !/if \(autumnal\)/.test(l))) err('Autumn\'s palettes (3, 6, 7) reach the woods outside the autumn branch of leafPal.', MAP); } }
  if (!/setSeason\(g\)/.test(map) || !/seasonAt\(today\(g\)\)/.test(map)) err('The realm map no longer takes its month from the calendar (World.setSeason).', MAP);
  if (!/rg !== 3/.test(map) || !/rg === 'cinder'\) return false/.test(map)) err('Snow may lie on the Cinder Reach\'s warm ground (the region check is gone from the ground or snowCover).', MAP);
  if (!/precipCols/.test(map) || !/flake/.test(map)) err('What falls no longer follows the ground: rain over snow (sleet and snow are gone).', MAP);
  // ---- night
  if (!(RU.nightK(21.5) === 1 && RU.nightK(2) === 1 && RU.nightK(12) === 0 && RU.nightK(7) === 0)) err('Night does not fall by 21:00 and lift by 6:30 (nightK).');
  if (!(RU.winShare(12) === 0 && RU.winShare(20) >= .6 && RU.winShare(23.5) <= .3 && RU.winShare(2) <= .1)) err(`The homes' windows do not thin out through the night (winShare: supper ${RU.winShare(20)}, 23:30 ${RU.winShare(23.5)}, 2:00 ${RU.winShare(2)}, noon ${RU.winShare(12)}).`);
  if (!/winShare\(hour\)/.test(map) || !/Wd\.places\.watch/.test(map)) err('The windows are not lit by the hour, or the watch fires are gone.', MAP);
  { const m = map.match(/c\.globalAlpha = NK\*([.\d]+); c\.fillStyle = 'rgb\((\d+),(\d+),(\d+)\)'/); if (!m) err('The night\'s grade is gone.', MAP); else { const a = +m[1], L = (+m[2] + +m[3] + +m[4])/3; if (a < .7 || L > 70) err(`The night is too bright: multiplied by a shade of ${L.toFixed(0)} at ${a}.`, MAP); } }
  // ---- scatter
  { const m = map.match(/THR = \{([^}]*)\}/); if (!m) err('The outcrops\' rock field (THR) is gone.', MAP); else for (const [, k, v] of m[1].matchAll(/(\w+): ([.\d]+)/g)) if (+v < .6) err(`Outcrops on ${k} where the rock field passes ${v}: half the ground, polka dots again.`, MAP); }
  if (/place\(x, y, A\.rock\([^)]*\)\); else/.test(map)) err('Single rocks are scattered cell by cell again (A.rock in the cell loop).', MAP);
  if (/f\.u < 4 && f\.v < 4 && h < \.5/.test(map)) err('A tree at every field\'s corner again (lollipop rows).', MAP);
  if (!/export function crag\(/.test(art)) err('The crags (rock outcrops) are gone from the art.', 'src/view/realmart.js');
  // ---- fog and labels
  if (!/fogLayer\(/.test(map) || !/fogTile\(/.test(map)) err('The banked fog is gone (fogLayer, fogTile).', MAP);
  if (!/for \(const h of Wd\.places\.hits\)\{ const \[x, y\] = S\(h\.x, h\.y\); taken\.push/.test(map)) err('A region\'s name may lie over a town again (the towns\' spread is not kept out).', MAP);
  out.push(F('info', 'realm map', `Seasons by the calendar: ${(S || []).map((m, i) => CA.MONTHS[i].name + ' ' + m.leaf).join(', ')}; night from 21:00, a quarter of the windows or fewer lit by midnight.`, MAP));
  return out;
}
