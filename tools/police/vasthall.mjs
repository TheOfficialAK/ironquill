// the vast hall (the endgame plan's C9; src/sim/vast.js) and the trial of it on the phone (src/view/trial.js).
//   the floor    laid each of its eight ways round: every room reached on foot, the hall and its stair as wide as planned,
//                nobody drawn up inside a column or over the gorge, the bridge the way over it
//   the stair    climbs: tread over tread, never lower than the one before, and its picture (src/view/vaststair.js) painted
//                whole, no hole under a foot and nothing but its near side's stone past the treads
//   the numbers  never more awake at once than a phone's worth (VAST.most of the troops, HARD.most with the host)
//   alike        the same seed lays the same floor, and a contract begun before it keeps the floor it had
//   the trial    writes nothing: no key of local storage but the crash notes, no IndexedDB, no cloud; the heroes at home untouched
// Its canary (canary()): a way shut, a foe in a column, a floor full awake, and a trial that writes the guild.
import { readFileSync } from 'node:fs';
import { F, ROOT } from './lib.mjs';
const A = 'the vast hall', imp = p => import(ROOT + '/' + p), src = p => readFileSync(ROOT + '/' + p, 'utf8');
const CLS = ['paladin', 'ranger', 'mage', 'berserker', 'cleric', 'rogue'];
export function judge(o){ const out = [], n = o.id;
  if (o.cut) out.push(`${n}: ${o.cut} of its rooms cannot be reached on foot.`);
  if (o.lost) out.push(`${n}: ${o.lost} of its foes stand in a column or over the gorge.`);
  if (o.hall && o.hall < 2000) out.push(`${n}: its hall is ${o.hall} cells, not the vast one planned.`);
  if (o.stair && o.stair < 10) out.push(`${n}: its stair is ${o.stair} wide.`);
  if (o.flat) out.push(`${n}: its stair does not climb (${o.flat} steps no higher than the one before).`);
  if (o.holes) out.push(`${n}: its stair's picture has ${o.holes} holes where feet stand.`);
  if (o.up > o.most) out.push(`${n}: ${o.up} awake at once, over ${o.most}.`);
  if (o.same === false) out.push(`${n}: the same seed lays another floor.`);
  if (o.old) out.push(`${n}: a contract begun before it has its floor laid again.`);
  for (const k of o.wrote || []) out.push(`${n}: it writes ${k}, and nothing of the trial may be kept.`);
  if (o.home) out.push(`${n}: the heroes at home are changed by it.`);
  return out; }
/* the flight as drawn: how many of its steps are no higher than the one before, how wide it is, and where a foot could stand on nothing */
export function steps(at, run, up){ let last = -1, flat = 0; for (let s = .5; s < run; s++){ const z = at(s).top; if (z < last) flat++; last = z; } return last < up*.95 ? flat + 1 : flat; }
async function flight(d){ const { FLIGHT, flightAt } = await imp('src/sim/vast.js'), was = ['document', 'ImageData'].map(k => [k, globalThis[k]]), cols = [];
  const o = {stair: FLIGHT.w, flat: steps(flightAt, FLIGHT.run, FLIGHT.up), holes: 0};
  try { globalThis.ImageData = class { constructor(w, h){ this.data = new Uint8ClampedArray(w*h*4); } };
    globalThis.document = {createElement: () => ({getContext: () => ({putImageData(im, x){ cols[x] = im.data.slice(); }, drawImage(){}})})};
    const V = await imp('src/view/vaststair.js'), F = V.stairOf(d), K = V.stairPicture(d, true), [bx, by] = F.sw ? [F.base, F.edge] : [F.edge, F.base];
    for (let i = 0; i < d.tread.length; i++) if (d.tread[i]){ const x = i % d.W + .5, y = ((i/d.W) | 0) + .5, q = cols[Math.floor((x - bx - y + by)*16 - K.x0)];
      if (!q || !q[Math.floor((x - bx + y - by)*8 - V.stairLift(d, x, y) - K.y0)*4 + 3]) o.holes++; } }
  finally { for (const [k, v] of was) if (v === undefined) delete globalThis[k]; else globalThis[k] = v; }
  return o; }
export function reached(d, from){ const seen = new Uint8Array(d.W*d.H), q = [Math.floor(from.cy)*d.W + Math.floor(from.cx)]; seen[q[0]] = 1;
  while (q.length){ const i = q.pop(); for (const j of [i - 1, i + 1, i - d.W, i + d.W]) if (!seen[j] && d.tiles[j] !== 0 && !(d.chasm && d.chasm[j]) && !(d.solid && d.solid[j])){ seen[j] = 1; q.push(j); } }
  return seen; }
async function runs(){ const { newRun, step } = await imp('src/sim/run.js'), { SITES } = await imp('src/sim/realm.js'), { realOpts } = await imp('tools/realopts.mjs'), { HARD } = await imp('src/sim/harder.js');
  const s = SITES.find(q => q.vast || q.id === 'longpetition'), mk = (i, gen) => { const seed = 7919*i + 8, o = realOpts(s, seed, i); o.from = 4; if (gen) o.gen = gen; return newRun(Object.assign({seed, party: CLS.map((cls, k) => ({name: 'Hero ' + k, cls, lv: 100}))}, o)); };
  const sum = r => r.foes.map(f => [f.kind, f.x.toFixed(2), f.y.toFixed(2)].join()).join(';') + Array.from(r.d.tiles).join('');
  return {step, mk, sum, HARD}; }
export async function data(){ const { mk, sum } = await runs(), L = [];
  for (let i = 1; i <= 8; i++){ const r = mk(i), d = r.d, o = {id: `turn ${i}`}; if (!d.vast){ L.push({id: o.id, cut: 'all'}); continue; }
    const seen = reached(d, d.rooms[d.entrance]), H = d.rooms.find(q => q.vast === 'hall');
    o.cut = d.rooms.filter(q => { for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) if (seen[y*d.W + x]) return false; return true; }).length;
    o.lost = r.foes.filter(f => { const k = Math.floor(f.y)*d.W + Math.floor(f.x); return d.chasm[k] || (d.solid && d.solid[k]) || !seen[k]; }).length;
    o.hall = H.w*H.h; if (i < 3) Object.assign(o, await flight(d)); if (i === 1){ o.same = sum(mk(1)) === sum(r); o.old = !!mk(1, 7).d.vast; } L.push(o); }
  return L.flatMap(o => judge(o)).map(t => F('error', A, t)).concat(await trial('1'), await trial('down'), await trial('lake')); }
/* the trial's own gate, met by a stand-in for the browser's storage */
async function trial(mark = '1'){ class Storage { constructor(){ Object.defineProperty(this, 'm', {value: new Map()}); } getItem(k){ return this.m.has(k) ? this.m.get(k) : null; } setItem(k, v){ this.m.set(k, String(v)); } removeItem(k){ this.m.delete(k); } clear(){ this.m.clear(); } }
  const was = ['Storage', 'localStorage', 'sessionStorage'].map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]), put = (k, v) => Object.defineProperty(globalThis, k, {value: v, configurable: true, writable: true});
  const o = {id: 'the trial', wrote: []};
  try { put('Storage', Storage); put('localStorage', new Storage()); put('sessionStorage', new Storage()); localStorage.setItem('ironquill.m1.run', 'home'); sessionStorage.setItem('ironquill.try', mark);
    const T = await import(`${ROOT}/src/view/trial.js?try=${mark}${Date.now()}`); if (!T.TRIAL.on || T.TRIAL.kind !== (mark === '1' ? 'hall' : mark)) o.wrote.push('nothing at all, for it never begins');
    localStorage.setItem('ironquill.m1.run', 'trial'); localStorage.removeItem('ironquill.m1.run'); localStorage.setItem('ironquill.new', 'x'); localStorage.clear(); if (localStorage.getItem('ironquill.m1.run') !== 'home') o.wrote.push('the guild on the phone'); if (localStorage.getItem('ironquill.new')) o.wrote.push('a key of its own');
    if (sessionStorage.getItem('ironquill.try')) o.wrote.push('its mark again, so the real game would not come back');
    const g = {company: {members: ['A', 'B']}, heroes: {A: {lv: 40, gear: {w: 1}}, B: {lv: 41, scars: [1]}, C: {lv: 12}, D: {lv: 30}, E: {lv: 5}}}, home = JSON.stringify(g), P = T.trialParty(g, (q, n) => Object.assign({name: n}, q.heroes[n]));
    if (JSON.stringify(g) !== home) o.home = true; if (P.length !== 4 || P.some(e => e.lv !== T.TRIAL.level || e.gear || e.scars)) o.home = true;
  } finally { for (const [k, d] of was) if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; }
  if (!/TRIAL\.on/.test(src('src/net/backup.js'))) o.wrote.push('the copies in IndexedDB'); if (!/TRIAL\.on/.test(src('src/net/cloud.js'))) o.wrote.push('the cloud');
  if (!/guild\.applied !== run\.seed && !TRIAL\.on\) settleRun/.test(src('src/main.js'))) o.wrote.push('its haul to the guild');
  return judge(o).map(t => F('error', A, t)); }
export async function live(){ const { mk, step, HARD } = await runs(), out = [], run = mk(3), most = HARD.most; let up = 0, t0 = run.t;
  while (!run.result && run.floorIdx === 4 && run.t - t0 < 650){ step(run); if (run.tick % 10 === 0) up = Math.max(up, run.foes.filter(f => f.alive && f.aware).length); }
  if (!up) out.push('nobody was met on the vast floor.');
  return judge({id: 'a party through it', up, most}).concat(out).map(t => F('error', A, t)); }
export async function canary(){ const bad = judge({id: 'x', cut: 2, lost: 1, flat: steps(() => ({top: 0}), 38, 128), up: 61, most: 30, wrote: ['the guild on the phone']});
  const { mk } = await runs(), r = mk(1), d = r.d, st = d.vast.stair, [x, y, w, h] = st; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) d.tiles[j*d.W + i] = 0;      /* (the stair walled up) */
  const seen = reached(d, d.rooms[d.entrance]), H = d.rooms.find(q => q.vast === 'hall');
  return bad.length === 5 && !seen[Math.floor(H.cy)*d.W + Math.floor(H.cx)]; }
