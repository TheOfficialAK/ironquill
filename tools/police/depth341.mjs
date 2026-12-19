// Pieces drawn in their true order (iq-m5-341; the user, 29 Nov, of the great hall at dinner: "the drawing order position of
// that small table is not right, check for the towers too"):
//   world   every 3D piece the Guild Quarter draws (its furniture, the great hall's high table, the family's side table, the
//           pillars, standards, braziers, lamp posts, the wings' and the grounds' things) at ranks D, B and S, with the
//           family home: for every two pieces whose footprints do not meet and whose pictures share a half-cell column of
//           the screen, the one standing behind (the separating axis between their footprints) must sort first in that
//           column, by the keys view/world.js draws by (view/steady.js pieceKey for a one- or two-cell piece, stripKey for
//           a longer one's strips). A tie counts as a fault: the sort then keeps whatever order the pieces were listed in.
//           Greywater and Saltmere's pieces the same, towns sharing the rule.
// canary(): with the two-cell tie-break off (PIECE.tie 0) the family's side table ties with the high table's end and must
//           be caught.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'pieces drawn in their true order (iq-m5-341)', AT = 'src/view/steady.js';

/* the guild at a rank, every room at a tier, the family home */
async function guildAt(rank, tier, lt){ await imp('src/view/citymap.js'); const GU = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), now0 = Date.now; Date.now = () => 1.7e12;
  const g = GU.newGuild(); Date.now = now0; g.realm.rank = rank; g.rank = rank; g.project = null;
  for (const id of Object.keys(H.ROOMS)) g.rooms[id] = Math.min(H.maxTier(id), H.LODGINGS.includes(id) ? lt : tier); return g; }

/* each 3D piece of a list (a view's objs and r3): its footprint, its height and its keys by half-cell column */
async function piecesFrom(list, hide, W){ const PA = await imp('src/view/propart.js'), CA = await imp('src/world/catalogue.js'), ST = await imp('src/view/steady.js'), out = [], dims = new Map();
  for (const o of list){ if (hide && hide[Math.floor(o.y)*W + Math.floor(o.x)]) continue; const type = CA.modelOf(o.type), mk = PA.MODELS[type]; if (!mk) continue;
    const dk0 = type + ':' + (o.v | 0); let D = dims.get(dk0);
    if (!D){ const md = mk(CA.lookOf(o.v | 0), 1, '', 0); let hz = 0; for (const s of md.solids || []) hz = Math.max(hz, s.bb ? s.bb[5] : 0); const turned = (CA.rotOf(type, o.v | 0) & 1) === 1; D = {w: turned ? md.h : md.w, h: turned ? md.w : md.h, hz}; dims.set(dk0, D); }
    const sn = ST.segN(type, D.w, D.h); if (sn){ for (const [dx, dy, sw, sh] of ST.segRects(D.w, D.h, sn)){ const x = o.x + dx, y = o.y + dy, keys = new Map(), c0 = Math.round(x - y);      /* (a long feast board or bench drawn in two-cell sections, each its own piece: 412) */
        for (let k = -sh; k <= sw - 1; k++) keys.set(c0 + k, ST.pieceKey(x, y, sw, sh, o.dk)); out.push({o, type: o.type, x, y, w: sw, h: sh, hz: D.hz, keys, y0: (x + y)*8 - D.hz, y1: (x + sw + y + sh)*8}); } continue; }
    const {w, h, hz} = D, c0 = Math.round(o.x - o.y), keys = new Map();
    for (let k = -h; k <= w - 1; k++) keys.set(c0 + k, w + h <= 3 ? ST.pieceKey(o.x, o.y, w, h, o.dk) : o.x + o.y + ST.stripKey(w, h, k) - .01 + (o.dk || 0));
    out.push({o, type: o.type, x: o.x, y: o.y, w, h, hz, keys, y0: (o.x + o.y)*8 - hz, y1: (o.x + w + o.y + h)*8}); }
  return out; }
async function hallPieces(g){ const HM = await imp('src/view/hallmap.js'), now0 = Date.now; Date.now = () => 1.7e12; let h; try { h = new HM.HallMap(); h.sync(g, new Set()); } finally { Date.now = now0; }
  const d = h.L.d; return piecesFrom((h.objs || []).concat(h.r3 || []), d.hide, d.W); }
async function townPieces(id, g){ const CM = await imp('src/view/citymap.js'), c = new CM.CityMap(id); c.sync(g, new Set()); const L = c.L; return piecesFrom((L.objs || []).concat(L.r3 || []).filter(o => !o.low), null, L.d.W); }

/* which of two pieces stands behind the other: -1 a, 1 b, 0 neither (they never share the screen) */
function behind(a, b){ const E = 1e-6, aw = a.x + a.w <= b.x + E, bw = b.x + b.w <= a.x + E, an = a.y + a.h <= b.y + E, bn = b.y + b.h <= a.y + E;
  const aB = aw || an, bB = bw || bn; if (aB && !bB) return -1; if (bB && !aB) return 1; return 0; }

export async function judge(o){ o = o || {}; const bad = [], rows = [];
  const check = (where, pieces) => { let pairs = 0, n = 0;
    for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++){ const a = pieces[i], b = pieces[j];
      if (a.y1 <= b.y0 || b.y1 <= a.y0) continue; const s = behind(a, b); if (!s) continue; const [far, near] = s < 0 ? [a, b] : [b, a];
      for (const [c, kf] of far.keys){ const kn = near.keys.get(c); if (kn == null) continue; pairs++;
        if (kf >= kn){ n++; if (bad.length < (o.max || 40)) bad.push(`${where}: the ${far.type} at (${far.x}, ${far.y}) stands behind the ${near.type} at (${near.x}, ${near.y}) but sorts ${kf === kn ? 'level with it, which leaves which is drawn over the other to the order they are listed in' : 'after it, so it is drawn over it'} (${kf.toFixed(3)} against ${kn.toFixed(3)}).`); break; } } }
    rows.push(`${where}: ${pieces.length} pieces, ${pairs} shared columns, ${n} out of order`); };
  for (const [rank, tier, lt] of o.sets || [['D', 2, 1], ['B', 4, 3], ['S', 5, 3]]){ const g = await guildAt(rank, tier, lt); check('The Quarter at rank ' + rank, await hallPieces(g)); }
  if (o.towns !== false){ const g = await guildAt('C', 3, 2); for (const id of o.towns || ['greywater', 'saltmere']) check(id, await townPieces(id, g)); }
  return {bad, rows}; }

export async function world(){ const {bad, rows} = await judge(); const out = bad.map(t => F('error', NAME, t, AT)); out.push(F('info', NAME, rows.join('; ') + '.', AT)); return out; }

/* the canary: the two-cell tie-break off, the family's side table level with the high table's end must be caught */
export async function canary(){ const ST = await imp('src/view/steady.js'), t0 = ST.PIECE.tie; let r;
  try { ST.PIECE.tie = 0; r = await judge({sets: [['B', 4, 3]], towns: false}); } finally { ST.PIECE.tie = t0; }
  return r.bad.some(t => /hightable2/.test(t) && /hightable[3-8]/.test(t)); }

if (import.meta.url === 'file://' + process.argv[1]){ const r = await world(); for (const f of r) console.log(f.sev, f.text); console.log('canary caught:', await canary()); }
