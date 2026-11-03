/* The Company's people for the start page's lit scenes (iq-m5-088; the user, 3 Nov: "the Company's people at the realism
   of iq-m5-082's heroes, not cartoon figures"): each a figure built of solids for view/startray.js (torso, shoulders,
   arms and hands, head and neck, the face's eyes, brows and beard in the skin's own material) in the gear of their
   calling's kin (sim/classes.js: the front in plate with a tabard in the guild's colours and an open helm, the hunter
   hooded with a bow, the caster in a robe and brimmed hat with a staff whose stone glows, the wild in fur with an axe),
   each material lit by the scene's real lights (steel catching highlights, cloth soft, skin warm). Seated facing us at
   a table, or standing with their backs to us. View only. */
import { mat } from './startray.js';

const KIN = {knight: 'front', paladin: 'front', cleric: 'caster', berserker: 'wild', ranger: 'hunter', rogue: 'hunter', mage: 'caster', warlock: 'caster', bard: 'hunter'};
export const kinOf = cls => KIN[cls] || 'front';
const SKIN = [[226, 182, 150], [198, 150, 116], [168, 120, 90], [236, 196, 168]];
const C = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
/* robe colours by calling, so two casters at one table are told apart */
const ROBE = {mage: '#34407a', cleric: '#d8d2c4', warlock: '#4a2a5a', bard: '#7a3a2a'};
/* the face on a head's front: eyes, brows, a mouth's shadow, a beard where they wear one (local to the head's centre) */
function faceMat(skin, o){ return (p, n, P) => { const x = p[0] - P.c[0], z = p[2] - P.c[2], front = -n[1];
  if (front > .55){ if (Math.abs(Math.abs(x) - 1.3) < .55 && Math.abs(z - .6) < .45) return {c: [40, 30, 34], spec: .4, pow: 30};      // eyes
    if (Math.abs(Math.abs(x) - 1.3) < .9 && z > 1.15 && z < 1.6) return {c: o.hair.map(v => v*.85), spec: .02};      // brows
    if (o.beard && z < -.6) return {c: o.hair, spec: .03, pow: 8};
    if (Math.abs(x) < .9 && Math.abs(z + 1.5) < .3) return {c: skin.map(v => v*.6)}; }      // the mouth
  if (z > 2.2 || (front < -.2 && z > -1.5)) return {c: o.hair, spec: .05, pow: 10};      // the hair over the crown and the back
  return {c: skin, spec: .1, pow: 14}; }; }
/* a figure: at (x, y) on the floor at z, kind = calling, seated or standing, facing 'us' or 'away'; cols: the guild's two colours */
export function figure(S, x, y, z, cls, o = {}){
  const kin = kinOf(cls), seat = !!o.seated, away = o.facing === 'away', sd = o.seed || 0, fig = {};
  const skin = SKIN[sd % SKIN.length], hair = [[58, 40, 30], [120, 80, 44], [30, 26, 28], [150, 140, 130]][(sd*7 + 1) % 4], tab = C(o.cols ? o.cols[0] : '#1e2a5a'), trim = C(o.cols ? o.cols[1] : '#e8b04a');
  const k = {front: {body: mat.metal([150, 156, 172], {spec: .8, pow: 46}), cloak: mat.cloth(tab)}, hunter: {body: mat.cloth(cls === 'rogue' ? [56, 52, 60] : [74, 90, 58]), cloak: mat.cloth(cls === 'rogue' ? [40, 36, 44] : [58, 74, 46])},
    caster: {body: mat.cloth(C(ROBE[cls] || ROBE.mage)), cloak: mat.cloth(C(ROBE[cls] || ROBE.mage).map(v => v*.8))}, wild: {body: mat.cloth([118, 86, 60]), cloak: mat.cloth([96, 70, 48])}}[kin];
  const rim = {rim: true, fig};
  const base = seat ? z + 8 : z + 14;      // the hips: on a bench, or on long legs
  if (!seat){ for (const s of [-1.6, 1.6]) S.ell(x + s, y, z + 7, 1.9, 1.9, 7.5, kin === 'caster' ? k.body : mat.cloth([60, 52, 46]), rim); }      // legs (a robe hides them below)
  if (kin === 'caster' && !seat) S.ell(x, y, z + 9, 4.6, 3.6, 9, k.body, rim);
  S.ell(x, y, base + 8, kin === 'wild' ? 6.4 : 5.6, 3.8, 9.4, k.body, rim);      // the torso
  if (kin === 'front') S.box(x - 3.2, x + 3.2, y - 3.9, y - 3.4, base + 1, base + 13, (p) => ({c: Math.abs(p[0] - x) < .7 && p[2] > base + 5 ? trim : tab, spec: .05}), rim);      // the tabard in the guild's colours
  if (away || kin !== 'caster') S.ell(x, y + (away ? -.6 : 1), base + 11, 6.8, 2.6, 7, k.cloak, rim);      // a cloak over the back
  // shoulders: steel pauldrons for the front, fur for the wild
  for (const s of [-1, 1]) S.ell(x + s*5.4, y, base + 15, kin === 'front' ? 3.6 : 3, 3.2, kin === 'front' ? 2.8 : 2.6, kin === 'front' ? mat.metal([170, 176, 190], {spec: 1, pow: 60}) : kin === 'wild' ? mat.cloth([92, 70, 50]) : k.body, rim);
  if (kin === 'wild') S.ell(x, y + .5, base + 15.5, 8.4, 4.4, 3.4, mat.cloth([110, 86, 62]), rim);      // the fur mantle
  // arms: on the table before them, or hanging at their sides
  const armM = kin === 'wild' ? mat.skin(skin) : k.body;
  for (const s of [-1, 1]){ if (seat){ S.ell(x + s*5.6, y - 6, base + 9, 2.2, 6.4, 2.6, armM, rim); S.ell(x + s*4.6, y - 11.5, base + 6.4, 1.7, 1.8, 1.3, mat.skin(skin), rim); }
    else { S.ell(x + s*6, y, base + 8, 2, 2, 7, armM, rim); S.ell(x + s*6.2, y, base + .4, 1.5, 1.5, 1.6, mat.skin(skin), rim); } }
  // the neck and head; the face only when it is turned to us
  S.ell(x, y, base + 18, 1.8, 1.8, 2, mat.skin(skin), rim);
  const hz = base + 22.2, head = S.ell(x, y, hz, 3.3, 3.2, 3.9, away ? () => ({c: hair, spec: .05}) : faceMat(skin, {hair, beard: kin === 'wild' || (kin === 'front' && sd % 2)}), rim);
  if (kin === 'front') S.ell(x, y + .4, hz + 1.6, 3.8, 3.6, 3.2, mat.metal([176, 182, 196], {spec: 1.1, pow: 70}), Object.assign({clip: (px, py, pz) => pz > hz + .9 || away}, rim));      // an open helm
  if (kin === 'hunter') S.ell(x, y + .9, hz + .6, 4.1, 3.7, 4.6, k.cloak, Object.assign({clip: (px, py, pz) => away || py > y - 1.6 || pz > hz + 2.2 || Math.abs(px - x) > 2.7}, rim));      // the hood, open at the face
  if (kin === 'caster' && cls !== 'cleric'){ S.ell(x, y, hz + 3.4, 7.2, 6.6, .9, mat.cloth(C(ROBE[cls] || ROBE.mage).map(v => v*.7)), rim); S.ell(x, y + .5, hz + 6.4, 2.8, 2.8, 4.2, mat.cloth(C(ROBE[cls] || ROBE.mage).map(v => v*.75)), rim); }      // the brimmed hat
  if (kin === 'wild') S.ell(x, y + .8, hz + 1.2, 3.6, 3.3, 3.4, () => ({c: [150, 90, 50], spec: .05}), Object.assign({clip: (px, py, pz) => away || py > y - .4 || pz > hz + 2}, rim));      // wild red hair
  // what they carry
  const side = o.side || 1, wx = x + side*8.6;
  if (kin === 'hunter' && cls !== 'rogue'){ S.cyl(x - side*6.5, y + 2.6, .55, base + 2, base + 34, mat.plain([110, 76, 44], {spec: .2})); }      // the bow, slung
  if (kin === 'caster'){ S.cyl(wx, y - 1, .7, z, base + 34, mat.plain([108, 76, 46], {spec: .15})); const st = S.ell(wx, y - 1, base + 35.6, 1.5, 1.5, 1.5, mat.glow(cls === 'warlock' ? [190, 120, 255] : cls === 'cleric' ? [255, 236, 170] : [150, 240, 230]), {noShadow: true});
    fig.glow = [wx, y - 1, base + 35.6]; }
  if (kin === 'wild'){ S.cyl(wx, y - 1, .6, z, base + 30, mat.plain([96, 66, 40], {spec: .2})); S.box(wx - .6, wx + 4.6, y - 1.4, y - .6, base + 26, base + 31, mat.metal([180, 184, 196], {spec: 1, pow: 60})); }
  if (kin === 'front' && o.shield !== false && !seat) S.ell(x - side*7.2, y - 1.6, base + 6, 4.6, 1, 5.8, (p) => ({c: Math.hypot(p[0] - (x - side*7.2), p[2] - base - 6) < 1.4 ? [214, 170, 70] : tab, spec: .25, pow: 20}), rim);
  fig.head = [x, y, hz]; fig.kin = kin; return fig;
}
