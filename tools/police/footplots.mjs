/* FOOT-PLOTS (the art pass of 11 Dec; the user's picks: "every climbing guild gets a plot at the Foot, tiered by rank, and
   his own guild gets one too"; "the Unending is visible over the camp"): the Foot of the Unending as laid out holds a plot
   for each of the fourteen guilds that may climb (three compounds, five camps, six tents, every plot's things carrying the
   standing it is for), the guild's own pavilion flying its banner, the Unending's foot in the back corner with nothing
   built through it, and every guild there in a cloth of its own (no two in the very same colours).
   The canary: a Foot with a plot taken away. */
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const A0 = 'the Foot\'s guild plots';
export function judge(L, FC){ const out = [], P = L.footPlots || [], O = L.objs || [], n = [0, 0, 0];
  for (const q of P) n[q.tier]++;
  if (n[0] !== 3 || n[1] !== 5 || n[2] !== 6) out.push(F('error', A0, `the Foot lays ${n.join('/')} plots (compound/camp/tent), not 3/5/6.`, 'src/view/citymap.js footTown'));
  for (const q of P){ const mine = O.filter(o => o.climber === q.k); if (!mine.some(o => o.type === 'bannerpole')) out.push(F('error', A0, `plot ${q.k} flies no banner.`, 'src/view/citymap.js footTown'));
    if (q.tier < 2 && !mine.some(o => o.type === 'pavilion')) out.push(F('error', A0, `plot ${q.k} has no great tent.`, 'src/view/citymap.js footTown'));
    if (!q.cells.length) out.push(F('error', A0, `plot ${q.k} leaves its people nowhere to stand.`, 'src/view/citymap.js footTown')); }
  if (!O.some(o => o.type === 'bannerpole' && o.guild)) out.push(F('error', A0, 'the guild\'s own pavilion at the Foot flies no banner of its own.', 'src/view/citymap.js campLayout'));
  const T = O.find(o => o.type === 'unendbase'); if (!T) out.push(F('error', A0, 'the Unending\'s foot is not laid at the Foot.', 'src/view/citymap.js campLayout'));
  else for (const o of O) if (o !== T && o.x < T.x + T.w && T.x < o.x + o.w && o.y < T.y + T.h && T.y < o.y + o.h) out.push(F('error', A0, `a ${o.type} stands inside the Unending's foot.`, 'src/view/citymap.js campLayout'));
  if (FC){ const seen = new Map(); for (const c of FC){ const k = c.cols.join('|'); if (seen.has(k)) out.push(F('error', A0, `${c.name} and ${seen.get(k)} fly the very same colours at the Foot.`, 'src/view/citymap.js liveryApart')); seen.set(k, c.name); } }
  return out; }
/* a realm with every one of the fourteen guilds in a climb, the record stone ranking them */
async function climbers(CM){ const { newGuild } = await imp('src/sim/guild.js'), { rivalsHour } = await imp('src/sim/rivals.js'), { HOUR } = await imp('src/sim/realm.js');
  const g = newGuild(); g.realm.seed = 7; for (let h = 0; h < 6; h++){ g.clock += HOUR; rivalsHour(g); }
  const L = g.realm.rivals.list.filter(q => q.alive && !q.cult && q.banner); g.realm.unending = {records: {spire: Object.fromEntries(L.slice(0, 14).map((q, i) => ['q' + q.id, {floor: 60 - i*3}]))}};
  return CM.footClimbers(g); }
async function lay(){ const W = await imp('src/sim/world.js'), U = await imp('src/sim/unending.js'), CM = await imp('src/view/citymap.js');
  const fresh = W.placeById(U.FOOT_ID) ? null : U.FOOT_PLACE; if (fresh) W.PLACES.push(fresh);
  try { return {L: CM.buildCity(U.FOOT_ID), FC: await climbers(CM)}; } finally { if (fresh){ const k = W.PLACES.indexOf(fresh); if (k >= 0) W.PLACES.splice(k, 1); } } }
export async function world(){ const {L, FC} = await lay(), out = judge(L, FC); if (FC.length < 14) out.push(F('error', A0, `only ${FC.length} guilds read as climbing at the Foot (the check's realm should hold 14).`)); return out; }
export async function canary(){ const {L, FC} = await lay(); L.footPlots = L.footPlots.slice(1); return judge(L, FC); }
