// Tables that read as tables, and rooms that are what they are (437; the user, 26 December: "i'd like tables to be fixed,
// all of these types or weird looking turn need rework", "a mess hall should look like one and have activity like one",
// "taverns or bars should have the types of furniture it should have"). On src/world/eatrooms.js (what belongs in each
// eating room), src/view/eathall.js (the Quarter's tavern and mess hall), src/view/citymap.js commonRoom (every town's inns
// and taverns), src/world/catalogue.js blankBack and src/world/place.js (a plain back never turned to the eye). View only.
//
// world: nothing seen into stands with its plain back to the eye, in every town and at every step of the Quarter; every
//        table in an inn or a tavern has a seat somebody can reach; every one of them has a bar with its back bar, stools
//        and round tables; the mess hall has its serving counter, its long table and its seats from the first step.
// live:  a midday in the mess hall: its cook at work, people served at the counter, most of its seats eaten at.
// Run on its own: node tools/police/tables437.mjs
import { F } from './lib.mjs';
import { quarterGuild } from './quarter168.mjs';
import { fullHall } from './hall435.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url)), CF = 'src/view/citymap.js', EF = 'src/view/eathall.js', HF = 'src/view/hallmap.js', NAME = 'tables and eating rooms';
/* the seats a mess hall has at the least; the share of them eaten at over a midday; how many of the inns and taverns have
   a booth */
export const TABLES437 = {seats: 9, fed: .6, booths: .5};
function seeded(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
const own = async fn => { const R0 = Math.random; Math.random = seeded(437); try { return await fn(); } finally { Math.random = R0; } };

/* one building's faults; objs and props its map's, spots every seat of it that can be reached */
export function roomFaults(q, objs, props, spots, C, T){ const out = [], inB = o => o.x >= q.x && o.x < q.x + q.w && o.y >= q.y && o.y < q.y + q.h, O = objs.filter(inB), all = O.concat(props.filter(inB)), has = re => all.some(o => re.test(o.type)), st = spots.filter(inB);
  for (const o of O) if (C.blankBack(o.type, o.v)) out.push(`the ${o.type} stands with its plain back to the eye`);
  if (/^(inn|tavern)$/.test(q.svc)){ if (!has(/^(bx_backbar|f_kegs)/) || !has(/^(counter|barcounter\d)$/)) out.push('no bar'); if (!has(/^bx_barstool$/)) out.push('no stool at the bar'); if (!has(/^bx_pubtable$/)) out.push('no round table'); }
  if (/^(inn|tavern|mess)$/.test(q.svc)) for (const t of all) if (T.test(t.type)){ const x = Math.floor(t.x), y = Math.floor(t.y); if (!st.some(s => s.x >= x - 1 && s.x < x + (t.w || 1) + 1 && s.y >= y - 1 && s.y < y + (t.h || 1) + 1)) out.push(`the ${t.type} at ${x - q.x},${y - q.y} has no seat anyone can reach`); }
  return out; }

export async function world(){ return own(async () => { await imp('src/sim/guild.js'); const out = [], bad = (s, f) => out.push(F('error', NAME, s, f)), C = await imp('src/world/catalogue.js'), W = await imp('src/sim/world.js'), CM = await imp(CF), S = await imp('src/world/seats.js'), HM = await imp(HF);
  let pubs = 0, booths = 0;
  for (const p of W.PLACES){ const L = new CM.CityMap(p.id).L, d = L.d, sp = S.seatsOf(d, L.objs); for (const q of L.bld){ if (!q.svc || /^home/.test(q.svc)) continue;
    for (const s of roomFaults(q, L.objs, d.props || [], sp, C, S.TABLES)) bad(`${p.name || p.id}, ${q.name || q.svc}: ${s}.`, CF);
    if (/^(inn|tavern)$/.test(q.svc)){ pubs++; booths += L.objs.some(o => o.type === 'bx_booth' && o.x >= q.x && o.x < q.x + q.w && o.y >= q.y && o.y < q.y + q.h) ? 1 : 0; } } }
  if (booths < pubs*TABLES437.booths) bad(`only ${booths} of ${pubs} inns and taverns have a booth.`, CF);
  for (const n of [0, 2, 4]){ const { h, M } = await mess(n), L = h.L; for (const B of L.bld) if (B.state === 'built') for (const s of roomFaults({x: B.ix, y: B.iy, w: B.iw, h: B.ih, svc: B.id === 'tavern' ? '' : B.id}, h.objs, L.d.props, h.seats.spots, C, S.TABLES)) bad(`The Quarter with ${n} of the ward's lodgings, ${B.name || B.id}: ${s}.`, EF);
    const seats = h.seats.spots.filter(s => s.x >= M.ix && s.x < M.ix + M.iw && s.y >= M.iy && s.y < M.iy + M.ih).length; if (seats < TABLES437.seats) bad(`The mess hall seats ${seats} with ${n} lodgings, ${TABLES437.seats} at the least.`, EF);
    for (const t of ['bx_servery', 'cookpot']) if (!h.objs.concat(L.d.props).some(o => o.type === t && o.x >= M.ix && o.x < M.ix + M.iw && o.y >= M.iy && o.y < M.iy + M.ih)) bad(`The mess hall with ${n} lodgings has no ${t}.`, EF); }
  return out; }); }

async function mess(n, g){ const HM = await imp(HF), H = await imp('src/sim/hall.js'); g = g || await quarterGuild('A', 3, {}); ['bunkhouse', 'captains', 'longbarracks', 'keep'].forEach((id, k) => { g.rooms[id] = k < n ? 1 : 0; });
  const h = new HM.HallMap(); h.sync(g, new Set()); return {h, g, H, M: (h.L.bld || []).find(q => q.id === 'mess')}; }

export async function live(){ return own(async () => { const out = [], q = await midday(); if (!q.cook) out.push(F('error', NAME, 'nobody cooked in the mess hall over midday.', HF)); if (!q.served) out.push(F('error', NAME, 'nobody was served at the mess hall\'s counter over midday.', HF));
  if (q.ate < q.seats*TABLES437.fed) out.push(F('error', NAME, `${q.ate} ate in the mess hall over midday, of the ${q.seats} it seats.`, HF)); out.push(F('info', NAME, `${q.served} were served at the counter and ${q.ate} ate at the mess hall's ${q.seats} seats over midday.`, HF)); return out; }); }
async function midday(){ const { h, g, H, M } = await mess(0, await fullHall(24)), perH = H.DAY/24, inM = w => w.x >= M.ix && w.x < M.ix + M.iw && w.y >= M.iy && w.y < M.iy + M.ih, ate = new Set(), served = new Set(); let cook = 0;
  g.clock = 11*perH; for (let k = 0; g.clock < 14.6*perH; k++){ g.clock += .15; if (k % 10 === 0) h.sync(g, new Set()); h.tick(g, .1); if (k % 5) continue; for (const w of h.walkers.values()) if (inM(w)){ if (w.staff && w.staff.id === 's_messcook') cook++; else if (w.job && w.job.act === 'queue' && !(w.path && w.path.length)) served.add(w.id); else if (w.seated && !w.staff) ate.add(w.id); } }
  return {ate: ate.size, served: served.size, cook, seats: h.seats.spots.filter(inM).length}; }

/* a settle turned round in a tavern, a room without its bar and a midday nobody goes to are caught */
export async function canary(){ const C = await imp('src/world/catalogue.js'), S = await imp('src/world/seats.js'), q = {x: 0, y: 0, w: 9, h: 9, svc: 'tavern'}, f = roomFaults(q, [{type: 'settle', v: C.faced(0, 0), x: 2, y: 2}, {type: 'bx_pubtable', v: 0, x: 5, y: 5}], [], [], C, S.TABLES);
  for (const re of [/plain back/, /no bar/, /no stool/, /no seat/]) if (!f.some(s => re.test(s))) return `a bad tavern was let by (${re.source}).`; return ''; }

if (import.meta.url === 'file://' + process.argv[1]){ const w = process.argv[2] || 'all'; if (w !== 'live') for (const f of await world()) console.log(f.sev, f.text); if (w !== 'world') for (const f of await live()) console.log(f.sev, f.text); console.log('canary:', await canary() || 'caught'); process.exit(0); }
