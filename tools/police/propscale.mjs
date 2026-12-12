// Every piece against a hero (iq-m5-403; the user, 12 Dec, of the Household Lodge: "the chair is obviously not scaled or
// the right size for the table"). The hall's old scale rules were written for a person 30 px tall and kept when heroes
// were drawn at 25, so the lodge's armchair stood 1.68 m beside a hero of 1.75 m and passed. This holds every piece of
// furniture and every prop people stand by to its size in life (src/world/sizes.js, centimetres for a hero of HERO_CM):
//   lines:      every 3D piece of the hall's, the estate's, the lodge's, the trophy hall's, the Quarter's, the towns' and
//               the dungeons' furniture has a line there, or is named in EXEMPT (the building's own parts, a camp's kit)
//   heights:    every variant of it stands inside its line (the ratio to a hero: cm/HERO_CM)
//   neighbours: in the hall as laid out (the lodge, the estate and the rest, at two conditions), each seat beside a table
//               sits to it: the top over the seat by a sitter's thighs, the seat's back no more than SEAT_TABLE.back of the
//               table's top over the floor (a high-backed piece SEAT_TABLE.highBack)
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const SZ = 'src/world/sizes.js', PA_ = 'src/view/propart.js';
const STREET = ['bench', 'settle', 'stonebench', 'crate', 'barrelstack', 'sacks', 'trough', 'rainbarrel', 'barrow'];

export async function world({quick} = {}){
  const out = [], Z = await imp(SZ), PA = await imp(PA_), C = await imp('src/world/catalogue.js'), cm = px => px/25*Z.HERO_CM;
  const R = await imp('src/world/rules.js'); if (R.PERSON !== 25) out.push(F('error', 'world', `A hero is drawn ${R.PERSON} px tall, not 25: the sizes table's centimetres no longer match.`, SZ, 'Change HERO_CM\'s pixels in tools/police/propscale.mjs and src/world/rules.js together.'));
  const top = md => { let z = 0; for (const s of md.solids) z = Math.max(z, s.bb[5]); return z; }, info = {};
  for (const id of Object.keys(PA.MODELS)){ const e = C.CATALOGUE[id] || {};
    if (!['furniture', 'decor', 'home'].includes(e.g) && !STREET.includes(id)) continue;
    if (Z.exempt(id)) continue;
    const r = Z.sizeOf(id); if (!r){ out.push(F('error', 'world', `"${id}" has no size in life: nothing says how tall it stands against a hero.`, SZ, 'Give it its height in centimetres (overall, floor to top), or name it in EXEMPT with why.')); continue; }
    const bad = [];
    for (let v = 0; v < 16; v++){ let md; try { md = PA.MODELS[id](v, 1); } catch (err) { continue; } const h = cm(top(md)); if (!info[id]) info[id] = {h, seat: md.dims && md.dims.seat, top: md.dims && md.dims.top};
      if (h < r[0] - .5 || h > r[1] + .5) bad.push([v, Math.round(h)]); }
    if (bad.length) out.push(F('error', 'world', `"${id}" stands ${bad[0][1]} cm (variant${bad.length > 1 ? 's' : ''} ${bad.map(b => b[0]).slice(0, 6).join(', ')}) against a hero of ${Z.HERO_CM} cm: ${(bad[0][1]/Z.HERO_CM).toFixed(2)} of a hero; in life it is ${r[0]} to ${r[1]} cm (${(r[0]/Z.HERO_CM).toFixed(2)} to ${(r[1]/Z.HERO_CM).toFixed(2)}).`, PA_, 'Resize the model (src/view/propart.js, or its FIT), or, if the line is wrong, the line.')); }
  // the neighbours: seats beside tables in the hall as laid out
  const HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js'), ids = Object.keys(H.ROOMS), T = Z.SEAT_TABLE, seen = new Set();
  for (const t of quick ? [5] : [2, 5]){ const rooms = {}; ids.forEach((id, k) => rooms[id] = Math.min(H.maxTier ? H.maxTier(id) : 3, Math.floor(t*(k % 3 === 0 ? 1 : .8)))); rooms.vault = Math.min(5, t);
    const HV = new HM.HallMap(); HV.sync({rooms, realm: {rank: 'S'}, rank: 'S', heroes: {}, clock: 5000, relics: {owned: [], shown: []}, trophies: [], vault: {trophies: []}}, new Set());
    const sz = o => info[o.type] || {}, seats = HV.objs.filter(o => sz(o).seat && !sz(o).top && !T.child.includes(o.type)), tables = HV.objs.filter(o => sz(o).top && !sz(o).seat && cm(sz(o).top) >= T.low);      // (a table with its benches built in, a low table, a child's chair: none sat at another's table)
    for (const s of seats){ let best = null, bd = 9;
      for (const q of tables){ const dx = Math.max(q.x - (s.x + (s.w || 1)), s.x - (q.x + (q.w || 1)), 0), dy = Math.max(q.y - (s.y + (s.h || 1)), s.y - (q.y + (q.h || 1)), 0), d = Math.max(dx, dy); if (d < bd){ bd = d; best = q; } }
      if (!best || bd > 0) continue;      // (a seat set by a hearth or a wall, no table beside it)
      const S = info[s.type], Q = info[best.type], key = s.type + '|' + best.type; if (seen.has(key)) continue; seen.add(key);
      const gap = cm(Q.top - S.seat), lim = T.high.includes(s.type) ? T.highBack : T.back, ratio = S.h/cm(Q.top);
      if (gap < T.gap[0] || gap > T.gap[1]) out.push(F('error', 'world', `In the hall the "${s.type}" at the "${best.type}" sits ${Math.round(gap)} cm under its top; a sitter at a table wants ${T.gap[0]} to ${T.gap[1]} cm.`, PA_, 'Move the seat or the top (their dims and solids together).'));
      if (ratio > lim + 1e-6) out.push(F('error', 'world', `In the hall the "${s.type}" stands ${ratio.toFixed(2)} times the height of the "${best.type}" it is set at (${Math.round(S.h)} cm by a top at ${Math.round(cm(Q.top))} cm); a seat at a table is at most ${lim} times it.`, PA_, 'Bring the seat\'s back down to a sitter\'s shoulder.')); } }
  if (!seen.size) out.push(F('error', 'world', 'No seat was found at a table in the hall as laid out: the neighbours were not measured.', 'tools/police/propscale.mjs'));
  return out; }
