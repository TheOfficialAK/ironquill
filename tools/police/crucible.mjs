// the first legendary dungeon, the Crucible Under Karn (the plan: world-growth/legendary-1-plan.md), as far as it is built: its homes
// and street (src/sim/dungeon.js HOME_KIT and case 'row', src/view/karnstreet.js), its people (src/sim/karn.js), its nine
// pieces (src/sim/karngear.js).
//   nothing twice   no two pieces drawn the same (art and turn) and no two house fronts the same within a phone's screen
//                   (24 cells); what a thing looks like is read from its model, never from its number
//   on foot         every room of the street's floor reached
//   the people      four bodies a kind, front and back, on the dungeon's own page of art; an enemy's habit is one the fight knows
//   the pieces      drawn in the hand or worn, as an icon and on the floor; never rolled from a common drop, never learned
// Its canary (canary()): two pieces alike side by side, a body missing, a piece that rolls anywhere.
import { F, ROOT } from './lib.mjs';
const A = 'the Crucible Under Karn', imp = p => import(ROOT + '/' + p), NEAR = 24;
export function alike(L, near = NEAR){ const out = []; for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++){ const a = L[i], b = L[j]; if (a.look === b.look && Math.abs(a.x - b.x) < near && Math.abs(a.y - b.y) < near) out.push([a, b]); } return out; }
export function judge(o){ const out = [];
  for (const [n, a, b] of o.twice || []) out.push(`Floor ${n}: two of ${a.id} drawn the same, ${Math.round(Math.hypot(a.x - b.x, a.y - b.y))} cells apart.`);
  if (o.cut) out.push(`Floor ${o.n}: ${o.cut} of its rooms cannot be reached on foot.`);
  for (const k of o.noart || []) out.push(`${k} is not drawn.`);
  for (const k of o.rolls || []) out.push(`${k} can be rolled or learned; it belongs to the dungeon alone.`);
  return out; }
export async function floorOf(seed, set = 'tenement', vast = 'row'){ const RU = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), RO = await imp('tools/realopts.mjs'), o = RO.realOpts(RL.SITES.find(s => s.id === 'levygate'), seed, 1);
  o.where = Object.assign({}, o.where, {set, kind: set, vast, id: 'crucible'});
  return RU.newRun(Object.assign(o, {seed, site: 'levygate', guild: undefined, party: ['paladin', 'ranger', 'mage', 'cleric'].map((cls, i) => ({name: 'Hero ' + i, cls, lv: 99})), from: (o.floors || 3) >> 1})); }
export async function looks(d, where){ const P = await imp('src/view/propart.js'), C = await imp('src/world/catalogue.js'), K = await imp('src/view/karnstreet.js'), memo = new Map();
  const look = (id, v) => { const k = id + ':' + C.lookOf(v); if (!memo.has(k)) memo.set(k, JSON.stringify(P.MODELS[id](C.lookOf(v)), (q, x) => typeof x === 'function' ? String(x) : x)); return memo.get(k); };
  const L = d.props.filter(p => p.big && /^kx_/.test(p.big)).map(p => ({id: p.big, x: p.x, y: p.y, look: p.big + ((p.bv >> 10) & 3) + look(p.big, p.bv)}));
  const W = (P0 => P0.fronts.map(q => ({id: P0.pre + q.w, x: q.x, y: q.y, look: 'f' + q.w + (q.side ? 1 : 0) + look(P0.pre + q.w, q.v)})))(K.planStreet(d, where));
  return L.concat(W); }
export async function data(){ const out = [], { reached } = await import('./vasthall.mjs');
  for (const n of [901, 902, 903, 904, 905, 906]){ const r = await floorOf(n), d = r.d; if (!d.vast){ out.push(`Floor ${n}: no street is laid.`); continue; }
    const seen = reached(d, d.rooms[d.entrance]), cut = d.rooms.filter(q => { for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) if (seen[y*d.W + x]) return false; return true; }).length;
    out.push(...judge({n, cut, twice: alike(await looks(d, r.where)).map(([a, b]) => [n, a, b])})); }
  /* the works under them (the second part): its great hall whole, and furnished as a foundry, no tomb nor bookcase in it */
  for (const n of [911, 912, 913]) for (const vast of ['hall', undefined]){ const r = await floorOf(n, 'works', vast), d = r.d, alien = d.props.filter(p => /sarc|coffin|bookcase|throne|altar/.test(p.big || p.type) && !(d.rooms[d.exit] && d.roomOf[(p.y | 0)*d.W + (p.x | 0)] === d.exit)).map(p => p.big || p.type); if (vast && !d.vast) out.push(`Floor ${n}: no great hall is laid in the works.`); if (alien.length) out.push(`Floor ${n}: the works keep ${[...new Set(alien)].join(', ')}.`);
    const tw = alike(await looks(d, r.where)).filter(([a]) => !/sand|pier|lamp/.test(JSON.stringify(a))); if (process.env.V) console.log(n, vast, d.rooms.length, 'twins', tw.length, JSON.stringify(tw.slice(0, 4)).slice(0, 300)); if (tw.length > 3) out.push(`Floor ${n}: ${tw.length} pieces of the works stand near their own twin.`); }
  const { META } = await imp('src/gfx/atlas-meta.js'), M = await imp('src/sim/monsters.js'), noart = [], rolls = [];
  for (const f of ['kept', 'poured']) for (const [b] of Object.values(M.ROLEBODY[f])) for (let v = 0; v < 4; v++) for (const s of ['', '_bk']) if (!META[b + v + s] || META[b + v + s][6] !== 3) noart.push(b + v + s);
  const G = await imp('src/sim/karngear.js'), P = await imp('src/sim/powers.js');
  for (const k of Object.keys(G.KARN_GEAR)) for (const p of ['ic_n_', 'lf_n_']) if (!META[p + k]) noart.push(p + k);
  for (const s of ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'ring', 'amulet']) for (const q of P.powersFor(s, () => true)) if (/^k_/.test(q)) rolls.push(q);
  return out.concat(judge({noart, rolls})).map(t => F('error', A, t)); }
export const canary = () => judge({n: 1, twice: alike([{id: 'kx_tub', x: 3, y: 3, look: 'a'}, {id: 'kx_tub', x: 9, y: 4, look: 'a'}, {id: 'kx_tub', x: 60, y: 4, look: 'a'}]).map(q => [1, ...q]), cut: 1, noart: ['cu_kept0'], rolls: ['k_mould']}).length === 4;
