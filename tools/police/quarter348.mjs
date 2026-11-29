// The Guild Quarter spread out (iq-m5-348; the user, 29 Nov, of the great hall packed at a meal with 25 heroes home: "the
// main hall gets full too quickly. are we able to expand the entire grounds proportionally so we can have the hall
// bigger?"; "ok sure. proceed"):
//   world   the great hall half as big again each way as the old plan's (22 by 17); every building of the old plan keeps
//           its own size (only lanes, the wall and the great hall stretch); the great hall's seats (its tables' benches,
//           the high table apart) keep ahead of the guild's beds at every rank and tier sampled, by HALL_SEATS
//   saves   the corpus's saves of the last two builds laid into the new plan and the Quarter played for some hours:
//           nobody inside a wall, every building's door walked to from the gate (a jump only warned: one porter's at
//           13:00 in two of the saves is the same on the old plan)
// canary(): a hall whose tables were laid for a tenth of the roster must be caught
import { F } from './lib.mjs';
import fs from 'fs';
import zlib from 'zlib';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'the Guild Quarter spread out (iq-m5-348)', AT = 'src/sim/hallgrid.js', OLD = {w: 22, h: 17};
const RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];

/* the great hall's seats in the hall view (benches and chairs, the high table's and the family's kept apart) */
export async function hallSeats(g){ const HM = await imp('src/view/hallmap.js'), now0 = Date.now; Date.now = () => 1.7e12;
  try { const h = new HM.HallMap(); h.sync(g, new Set()); const r = h.L.rooms.great; if (!r || !h.seats) return {seats: 0, high: 0};
    // (every seat the hall holds, taken or free: counting only those nobody sat in as the Quarter first opened made the
    // number hang on who happened to be at table, iq-m5-351)
    let seats = 0, high = 0; for (const s of h.seats.spots){ if (!(s.cell[0] >= r.x && s.cell[0] < r.x + r.w && s.cell[1] >= r.y && s.cell[1] < r.y + r.h)) continue; if ((s.of && s.of.high) || s.own) high++; else seats++; }
    return {seats, high, w: r.w, h: r.h}; } finally { Date.now = now0; } }

/* the guild at a rank with its rooms at a tier and its lodgings at another */
async function guildAt(rank, tier, lt){ await imp('src/view/citymap.js'); const GU = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), now0 = Date.now; Date.now = () => 1.7e12;
  const g = GU.newGuild(); Date.now = now0; g.realm.rank = rank; g.rank = rank; g.project = null;
  for (const id of Object.keys(H.ROOMS)) g.rooms[id] = Math.min(H.maxTier(id), H.LODGINGS.includes(id) ? lt : tier); return g; }

export async function judge(o){ o = o || {}; await imp('src/view/citymap.js'); await imp('src/sim/guild.js'); const HG = await imp(AT), H = await imp('src/sim/hall.js'), bad = [], rows = [];
  const G = HG.PLAN.great; if (G.w < Math.round(OLD.w*1.45) || G.h < Math.round(OLD.h*1.45)) bad.push(`The great hall stands ${G.w} by ${G.h}: it should be half as big again each way as the old ${OLD.w} by ${OLD.h}.`);
  for (const [id, f] of Object.entries(HG.PLAN)) if (id !== 'great' && (f.w > 15 || f.h > 17)) bad.push(`The ${id}'s foot grew to ${f.w} by ${f.h}: buildings keep their size, the spread goes to lanes and green.`);
  for (const [ri, rank] of RANKS.entries()) for (const [tier, lt] of [[1, 0], [Math.min(5, ri), Math.min(3, ri - 1)], [5, 3]]){ if (lt < 0) continue;
    const g = await guildAt(rank, tier, lt); if (o.tweak) o.tweak(g, HG); const beds = H.guildBeds(g), {seats, high} = await hallSeats(g); const L = HG.buildHall(g); if (!(L.cond > 0)) continue;
    rows.push(`${rank} t${tier}/${lt}: ${beds} beds, ${seats} seats (+${high} high)`);
    if (seats < beds + HG.HALL_SEATS.staff) bad.push(`Rank ${rank}, rooms at tier ${tier}, lodgings at ${lt}: the great hall seats ${seats} at its long tables for ${beds} beds (it should keep ahead of the roster and the staff).`); }
  return {bad, rows}; }

export async function world(){ const {bad, rows} = await judge(); const out = bad.map(t => F('error', NAME, t, AT));
  out.push(F('info', NAME, 'Seats against the roster: ' + rows.join('; ') + '.', AT)); return out; }

/* the corpus's saves of the last two builds laid into the new plan */
export async function saves(o){ o = o || {}; await imp('src/view/citymap.js'); await imp('src/sim/guild.js'); const out = [], SV = await imp('src/sim/save.js'), Q168 = await imp('tools/police/quarter168.mjs'), HG = await imp(AT), dir = new URL('../savecorpus/', import.meta.url);
  const builds = fs.readdirSync(dir).filter(b => /^iq-/.test(b)).sort().slice(-2); let n = 0;
  const R0 = Math.random, P0 = performance.now.bind(performance); let fake = 1e6, s = 348; Math.random = () => (s = (s*16807) % 2147483647)/2147483647; performance.now = () => (fake += .2);
  try { for (const b of builds) for (const f of fs.readdirSync(new URL(b + '/', dir)).filter(f => f.endsWith('.json.br')).slice(0, o.n || 99)){
    const S = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(new URL(b + '/' + f, dir))).toString('utf8')), snap = S.keys['ironquill.m1.run'] || null;
    let g; try { g = SV.loadGuild(S.keys['ironquill.guild'], snap).guild; } catch (e){ out.push(F('error', NAME, `${b}/${f}: could not be loaded (${e.message}).`, AT)); continue; }
    if (!g || !g.rooms) continue; n++;
    // every building's door reached from the gate on the grid the Quarter walks
    const L = HG.buildHall(g), d = L.d, W = d.W, gy = HG.WALL_RING.y + HG.WALL_RING.h - 1, st = gy*W + HG.GATE.x + 1, seen = new Uint8Array(W*d.H), q = [st]; seen[st] = 1;
    while (q.length){ const i = q.pop(), x = i % W; for (const j of [i + 1, i - 1, i + W, i - W]){ if (j < 0 || j >= W*d.H || seen[j] || Math.abs(j % W - x) > 1 || j % W >= L.zoneX) continue; if (!((d.tiles[j] === 1 || d.tiles[j] === 3) && !d.block[j])) continue; seen[j] = 1; q.push(j); } }
    for (const B of L.bld) for (const [x, y] of (B.doors || []).slice(0, 1)) if (!seen[y*W + x]) out.push(F('error', NAME, `${b}/${f}: the ${B.name || B.id}'s door at (${x}, ${y}) is not walked to from the gate.`, AT));
    const T = (await Q168.playQuarter(g, o.hours || 3, {from: 11})).T;
    if (T.wall) out.push(F('error', NAME, `${b}/${f}: ${T.wall} looks found someone inside a wall, e.g. ${T.wallAt.slice(0, 2).join('; ')}.`, 'src/view/hallmap.js'));
    if (T.jump) out.push(F('warn', NAME, `${b}/${f}: ${T.jump} times someone jumped across the Quarter (a porter at 13:00 jumps the same on the old plan: not the spread's), e.g. ${T.jumpAt.slice(0, 2).join('; ')}.`, 'src/view/hallmap.js')); } }
  finally { Math.random = R0; performance.now = P0; }
  out.push(F(n ? 'info' : 'error', NAME, n ? `${n} saves of ${builds.join(' and ')} laid into the spread Quarter and played.` : 'No saves found to lay into the spread Quarter.', AT));
  return out; }

/* the canary: tables laid for a tenth of the roster must be caught */
export async function canary(){ await imp('src/view/citymap.js'); await imp('src/sim/guild.js'); const HG = await imp(AT), saved = {per: HG.HALL_SEATS.per}; let r;
  try { r = await judge({tweak: () => { HG.HALL_SEATS.per = 50; }}); } finally { HG.HALL_SEATS.per = saved.per; }
  return r.bad.some(t => /keep ahead/.test(t)); }

if (import.meta.url === 'file://' + process.argv[1]){ const r = [...await world(), ...await saves()]; for (const f of r) console.log(f.sev, f.text); console.log('canary caught:', await canary()); }
