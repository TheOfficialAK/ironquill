// Leaving together (iq-m5-194, the user, 8 Nov: "when heroes leave locations they should gather then walk out the entrance
// not just disappear suddenly from the map"). Every place the Company is shown in is ticked headless while it is looked
// at, the Company (and a rival party, a squad of heroes from the Quarter) sent on its way, and every walker that goes is
// followed:
//   gone    a walker of the group taken off the map while it could be seen, anywhere but at the entrance (within NEAR
//           of the gate) or faded out on the road a few steps beyond it (LEAVE.past) fails; one taken off the map without the leaving step at all (popped) fails;
//   gather  a group that sets out before all are gathered (its members' spread round the gathering place over SPREAD),
//           or never sets out, fails;
//   cap     a group still about after LEAVE.cap fails (the tail must never lag far behind the sim);
//   unseen  a place not looked at drops them at once, as before (no tail is played).
// Places: Greywater (the Company and a rival party), Saltmere (a big town), the Guild Quarter (the Company, then two
// heroes on their own), a forward camp (with a wounded hero helped along) and the Company's camp by the road.
// Run on its own: node tools/police/leave200.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export const NEAR = 1.2, SPREAD = 5.5;
const AT = 'src/view/leave.js';

function stubCanvas(){ if (globalThis.document) return;
  const ctx = () => new Proxy({}, {get: (t, k) => { if (k in t) return t[k]; if (k === 'getImageData' || k === 'createImageData') return (a, b, w, h) => ({data: new Uint8ClampedArray(Math.max(4, (w || a || 1)*(h || b || 1)*4)), width: w || a, height: h || b});
    if (k === 'measureText') return () => ({width: 1}); if (k === 'canvas') return {width: 1, height: 1}; return () => ({addColorStop(){}}); }, set: (t, k, v) => { t[k] = v; return true; }});
  globalThis.document = {__leave200: true, createElement: () => ({width: 1, height: 1, getContext: ctx, style: {}})};
  if (!globalThis.Image) globalThis.Image = class { constructor(){ this.width = 1; this.height = 1; } set src(v){ this.onload && this.onload(); } };
  if (!globalThis.OffscreenCanvas) globalThis.OffscreenCanvas = class { constructor(w, h){ this.width = w; this.height = h; } getContext(){ return ctx(); } };
  if (!globalThis.window) globalThis.window = {addEventListener(){}, devicePixelRatio: 1}; }
function seeded(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }

/* the words and numbers: plain, British, the cap short */
export async function data(){
  const out = [], LV = await imp(AT);
  for (const [k, s] of Object.entries(LV.LEAVE_WORDS)){ if (/\.\.\.|  |\{|undefined/.test(s) || !/^[A-Z]/.test(s)) out.push(F('error', 'leaving together', `The card's words "${k}" are not plain: "${s}".`, AT));
    if (/\b(color|center|gather around)\b/i.test(s)) out.push(F('error', 'leaving together', `American wording in "${k}": "${s}".`, AT)); }
  if (!(LV.LEAVE.cap <= 120)) out.push(F('error', 'leaving together', `LEAVE.cap is ${LV.LEAVE.cap} s: the tail may lag far behind the sim.`, AT));
  if (!(LV.LEAVE.hurt < LV.LEAVE.walk && LV.LEAVE.walk < LV.LEAVE.run)) out.push(F('error', 'leaving together', 'The paces are out of order (the wounded slower than a walk, a walk slower than a run).', AT));
  const S = (await import('fs')).readFileSync(new URL('../../src/view/leave.js', import.meta.url), 'utf8');
  if (/g\.(heroes|realm|clock)\s*=|\.trip\.\w+\s*=/.test(S)) out.push(F('error', 'leaving together', 'view/leave.js writes to the guild: it must stay cosmetic.', AT));
  return out; }

/* one place through a departure: mk() the map, tick(dt) one frame (looked at), go() sends them, heroes() who is drawn */
async function play(name, o, LV){
  const out = [], {map, tick, go, heroes, inView, gate} = o, dt = 1/30;
  /* looked at the whole time: seenT a minute ahead, so a frame slowed by a starved machine (the release pool, 12 Nov) never reads as
     the town put away, which drops the walkers at once by design and read as heroes vanishing (iq-m5-270) */
  const look = () => { map.seenT = performance.now() + 60000; };
  for (let i = 0; i < (o.warm || 10)/dt; i++){ look(); tick(dt); }
  const before = heroes(); if (!before.length){ out.push(F('warn', 'leaving together', `${name}: nobody of the group was on the map to leave.`, AT)); return {out, rows: []}; }
  LV.LEAVE_LOG.on = true; LV.LEAVE_LOG.gone.length = 0; LV.LEAVE_LOG.groups.length = 0; go();
  let t = 0, seenAll = new Map(before.map(w => [w, true]));
  for (; t < LV.LEAVE.cap + 10; t += dt){ look(); const was = heroes(); tick(dt); const now = new Set(heroes());
    for (const w of was) if (!now.has(w) && !LV.LEAVE_LOG.gone.some(q => q.id === w.id)) out.push(F('error', 'leaving together', `${name}: ${w.name || w.id} vanished at ${w.x.toFixed(1)}, ${w.y.toFixed(1)} without walking out (taken off the map by something else).`, AT));
    if (!now.size) break; }
  const G = gate(); for (const q of LV.LEAVE_LOG.gone){ if (q.seen && q.how !== 'gate' && q.how !== 'out' && q.how !== 'past') out.push(F('error', 'leaving together', `${name}: ${q.id} was taken off the map in sight (${q.how}) at ${q.x.toFixed(1)}, ${q.y.toFixed(1)}.`, AT));
    if (q.how === 'past' && q.past < 1.2) out.push(F('error', 'leaving together', `${name}: ${q.id} faded out in the gateway itself, not down the road beyond it.`, AT));
    if (q.how === 'gate' && Math.hypot(q.x - G[0], q.y - G[1]) > NEAR + .3) out.push(F('error', 'leaving together', `${name}: ${q.id} left ${Math.hypot(q.x - G[0], q.y - G[1]).toFixed(1)} tiles short of the entrance.`, AT));
    if (q.phase === 'gather' && q.seen) out.push(F('error', 'leaving together', `${name}: ${q.id} left before the group had gathered.`, AT)); }
  for (const R of LV.LEAVE_LOG.groups){ if (R.outAt == null) out.push(F('error', 'leaving together', `${name}: the group ${R.id} never gathered and set out.`, AT));
    else if (R.spread > SPREAD) out.push(F('error', 'leaving together', `${name}: the group ${R.id} set out spread over ${R.spread.toFixed(1)} tiles, not gathered.`, AT)); }
  if (heroes().length) out.push(F('error', 'leaving together', `${name}: ${heroes().length} still about ${t.toFixed(0)} s after they set off (past LEAVE.cap).`, AT));
  LV.LEAVE_LOG.on = false; void seenAll; void inView;
  const R0 = LV.LEAVE_LOG.groups[0];
  return {out, rows: [`${name}: ${before.length} gathered in ${R0 && R0.gatheredAt != null ? R0.gatheredAt.toFixed(0) : '?'} s, through the entrance by ${t.toFixed(0)} s`]};
}

export async function live(){
  stubCanvas(); const out = [], LV = await imp(AT), GU = await imp('src/sim/guild.js'), rows = [];
  const R0 = Math.random; Math.random = seeded(200);
  try {
    const fresh = () => { const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0; g.clock = 1800*3 + 11*75; return g; };
    // the towns: the Company staying, then on the road
    const CM = await imp('src/view/citymap.js');
    for (const id of ['town', 'saltmere']){ const g = fresh(), names = Object.keys(g.heroes).slice(0, 4), away = new Set(names); g.realm.trip = {phase: 'home', place: id, party: names, carry: []};
      const c = new CM.CityMap(id); c.sync(g, away); c.ready = true; c.cam = [c.L.gate[0] - 3, c.L.gate[1] - 3]; c.setWin();
      const r = await play(`${c.P.name}, the Company`, {map: c, tick: dt => { c.sync(g, away); c.tick(g, dt); }, go: () => { g.realm.trip.phase = 'out'; }, heroes: () => [...c.walkers.values()].filter(w => w.hero && w.company), gate: () => c.L.gate}, LV);
      out.push(...r.out); rows.push(...r.rows); }
    // a rival party in Greywater (its visit over)
    { const g = fresh(), c = new CM.CityMap('town'), away = new Set(Object.keys(g.heroes)); let vis = [{q: {name: 'the Wolves', banner: {cols: ['#333', '#ccc']}}, h: {name: 'Garran', cls: 'knight'}}, {q: {name: 'the Wolves', banner: {cols: ['#333', '#ccc']}}, h: {name: 'Isolde', cls: 'ranger'}}, {q: {name: 'the Wolves', banner: {cols: ['#333', '#ccc']}}, h: {name: 'Tamsin', cls: 'cleric'}}];
      c.visitors = () => vis; c.sync(g, away); c.ready = true; c.cam = [c.L.gate[0] - 3, c.L.gate[1] - 3]; c.setWin();
      const r = await play('Greywater, a rival party', {map: c, tick: dt => { c.sync(g, away); c.tick(g, dt); }, go: () => { vis = []; }, heroes: () => [...c.walkers.values()].filter(w => w.rival), gate: () => c.L.gate}, LV);
      out.push(...r.out); rows.push(...r.rows); }
    // the Guild Quarter: the Company sets out; then two heroes on their own (a squad)
    { const HM = await imp('src/view/hallmap.js'); const g = fresh(), names = Object.keys(g.heroes).slice(0, 4); g.realm.trip = {phase: 'home', place: 'hall', party: names, carry: []}; let away = new Set();
      const h = new HM.HallMap(); h.sync(g, away);
      const r = await play('the Guild Quarter, the Company', {map: h, tick: dt => { h.sync(g, away); h.tick(g, dt); }, go: () => { away = new Set(names); g.realm.trip.phase = 'out'; }, heroes: () => [...h.walkers.values()].filter(w => !w.staff && !w.animal), gate: () => h.leaveA().gate, warm: 12}, LV);
      out.push(...r.out); rows.push(...r.rows); }
    // a forward camp, one of them wounded
    { const CP = await imp('src/view/campmap.js'); const g = fresh(), names = Object.keys(g.heroes).slice(0, 4); g.realm.trip = {phase: 'home', place: 'fc1', party: names.slice(0, 3), carry: [names[3]]};
      const c = new CP.CampMap({id: 'fc1', place: 'saltmere', at: 0});
      const r = await play('a forward camp, one wounded', {map: c, tick: dt => { c.sync(g); c.tick(g, dt); }, go: () => { g.realm.trip.phase = 'out'; }, heroes: () => [...c.walkers.values()].filter(w => w.hero), gate: () => c.leaveA().gate}, LV);
      out.push(...r.out); rows.push(...r.rows); }
    // the Company's camp by the road, struck
    { const CW = await imp('src/view/campwatch.js'), CN = await imp('src/sim/campnight.js'); const g = fresh(), names = Object.keys(g.heroes).slice(0, 4);
      CN.testRecord(g, {party: names.slice(0, 3), carry: [names[3]], loc: 'forest'}); const b = new CW.CampWatch();
      const r = await play('the camp by the road, struck', {map: b, tick: dt => { if (b.sync(g)) b.tick(g, dt); }, go: () => { CN.CN_TEST.rec = null; }, heroes: () => b.run ? b.run.heroes.slice() : [], gate: () => b.tail ? b.tail.gate : [0, 0], warm: 5}, LV);
      CN.CN_TEST.rec = null; out.push(...r.out); rows.push(...r.rows); }
    // not looked at: dropped at once, no tail
    { const g = fresh(), names = Object.keys(g.heroes).slice(0, 4), away = new Set(names); g.realm.trip = {phase: 'home', place: 'saltmere', party: names, carry: []};
      const c = new CM.CityMap('saltmere'); c.sync(g, away); c.ready = true; c.setWin(); for (let i = 0; i < 60; i++) c.tick(g, 1/30);
      g.realm.trip.phase = 'out'; c.sync(g, away); if ([...c.walkers.values()].some(w => w.hero && w.company)) out.push(F('error', 'leaving together', 'A town nobody is looking at kept the Company after it left (the tail must play only while it is looked at).', AT)); }
  } finally { Math.random = R0; }
  out.push(F('info', 'leaving together', rows.join('; ') + '.', AT));
  return out; }

/* the Guild Quarter at every stage with a crowd setting out (iq-m5-336g; the user, on iq-m5-336a: a group of heroes
   stood at the Quarter's gate "for ages" while leaving): about two dozen heroes at home, then all of them set out at
   once (the Company and the guild's other heroes, two groups by the one gate). Fails on:
     reach     a hero at home with no way to the gate (a doorway walled in by the dressing: the treasure house's door was
               ringed with braziers by its every spot, so its guard could never come out and the group waited for him);
     stand     a group standing gathered by the gate more than STAND s before it sets out (LEAVE.waitMax and the hold:
               the gathered never wait long for the rest, the stragglers follow on);
     stranded  a hero taken off the map in sight with no way to the gate;
     cap       anyone still about past LEAVE.cap.
   o.block(hm) may wall someone in first (the canary) */
export const STAND = 18, QUARTER_CASES = [['F', 0], ['E', 1], ['D', 2], ['C', 3], ['B', 4], ['A', 5], ['S', 5]];
export async function quarter(o){
  o = o || {}; stubCanvas(); const out = [], LV = await imp(AT), HM = await imp('src/view/hallmap.js'), HG = await imp('src/sim/hallgrid.js'), H = await imp('src/sim/hall.js'), P = await imp('src/sim/path.js'), { quarterGuild } = await imp('tools/police/quarter168.mjs');
  const R0 = Math.random, rows = [], err = t => out.push(F('error', 'leaving the Quarter', t, 'src/view/leave.js')), stages = new Set(); Math.random = seeded(+(process.env.LSEED || 336));
  const NAMES = ['Aldric', 'Bess', 'Corin', 'Dena', 'Edric', 'Faye', 'Gil', 'Hesta', 'Ivo', 'Jessa', 'Kell', 'Lark', 'Maren', 'Nils', 'Orla', 'Piers', 'Quill', 'Rhosyn', 'Stig', 'Tilda', 'Ulric'];
  try { for (const [rank, tier] of o.cases || QUARTER_CASES){
    const g = await quarterGuild(rank, tier, {heroes: 0}), f = Object.values(g.heroes)[0];
    NAMES.forEach((n, k) => { g.heroes[n] = Object.assign(JSON.parse(JSON.stringify(f)), {name: n, duty: ['train', 'rest', 'guard', 'smith', 'party'][k % 5], traits: [], mood: 0}); });
    g.clock = 30*H.DAY + 10*H.DAY/24; const names = Object.keys(g.heroes), st = HG.hallStage(g); stages.add(st);
    g.realm.trip = {phase: 'home', place: 'hall', party: names.slice(0, 4), carry: []}; let away = new Set(); const hm = new HM.HallMap(), dt = 1/30;
    const look = () => { hm.seenT = performance.now() + 60000; }, step = () => { look(); hm.sync(g, away); hm.tick(g, dt); g.clock += dt; }, heroes = () => [...hm.walkers.values()].filter(w => !w.staff && !w.animal);
    for (let i = 0; i < 12/dt; i++) step();
    if (o.block) o.block(hm);
    const A = hm.leaveA(), d = A.d, gate = A.gate, here = heroes();
    for (const w of here){ if (w.upstairs || w.onLoft || w.loftMove) continue; const P0 = d.raid; if (P0 && P0.zoneX != null && w.x >= P0.zoneX) continue;
      if (!P.findPath(d, w.x, w.y, gate[0], gate[1])) err(`Rank ${rank} (stage ${st}): ${w.name} at (${w.x.toFixed(1)}, ${w.y.toFixed(1)}) has no way to the gate (walled in by what stands about).`); }
    LV.LEAVE_LOG.on = true; LV.LEAVE_LOG.gone.length = 0; LV.LEAVE_LOG.groups.length = 0;
    away = new Set(names); g.realm.trip.phase = 'out'; let t = 0;
    for (; t < LV.LEAVE.cap + 10; t += dt){ step(); if (!heroes().length) break; }
    for (const q of LV.LEAVE_LOG.gone) if (q.how === 'stranded') err(`Rank ${rank} (stage ${st}): ${q.id} was taken off the map in sight at (${q.x.toFixed(1)}, ${q.y.toFixed(1)}) with no way to the gate.`);
    for (const R of LV.LEAVE_LOG.groups){ if (R.outAt == null) err(`Rank ${rank} (stage ${st}): the group ${R.who} of ${R.n} never set out.`);
      else if (R.stand > STAND) err(`Rank ${rank} (stage ${st}): the group ${R.who} stood gathered by the gate ${R.stand.toFixed(0)} s before it set out (at most ${STAND}).`); }
    if (heroes().length) err(`Rank ${rank} (stage ${st}): ${heroes().length} heroes still about ${t.toFixed(0)} s after they set out (past LEAVE.cap).`);
    LV.LEAVE_LOG.on = false;
    rows.push(`stage ${st} (rank ${rank}): ${here.length} out by ${t.toFixed(0)} s, ` + LV.LEAVE_LOG.groups.map(R => `${R.who} ${R.n} stood ${R.stand != null ? R.stand.toFixed(0) : '?'} s, ${R.following || 0} following`).join(', ')); }
  } finally { Math.random = R0; }
  if (!o.cases) for (const s0 of [0, 1, 2, 3]) if (!stages.has(s0)) err(`No case reached the Quarter's stage ${s0}.`);
  out.push(F('info', 'leaving the Quarter', rows.join('; ') + '.', 'src/view/leave.js'));
  return out; }
/* the canary: a hero at home walled in where they stand must be caught */
export async function canary(){ const r = await quarter({cases: [['C', 3]], block: hm => { const d = hm.L.d, w = [...hm.walkers.values()].find(q => !q.staff && !q.animal && !q.upstairs && !q.onLoft && !(d.raid && d.raid.zoneX != null && q.x >= d.raid.zoneX)); if (!w) return;
  const x0 = Math.floor(w.x), y0 = Math.floor(w.y); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === 2){ const i = (y0 + dy)*d.W + x0 + dx; if (i >= 0 && i < d.block.length) d.block[i] = 1; } }});
  return r.some(f => f.sev === 'error'); }

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await data(), ...await live(), ...await quarter()]; for (const f of r) console.log(f.sev.padEnd(5), f.text); console.log(r.filter(f => f.sev === 'error').length ? 'FAIL' : 'leaving together holds'); }
/* the gate both ways, by squads (15 Dec, the owner: "everyone crowding then slowly moving off but a team(s) still stand
   around waiting"). Forty heroes in their squads, rank C. Everyone sets out at once: each squad gathers as its own group,
   no two stand on one spot (closer than CLOSE) while gathered, the plate counts them setting out. Then everyone comes
   home at once: they come in as several groups, no two stand on one spot inside the gate, and by LEAVE.arriveCap and a
   little none is still coming in; nobody is taken off the map and sent in again. */
export const CLOSE = .3;
export async function arrive(){
  stubCanvas(); const out = [], LV = await imp(AT), HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js'), SQ = await imp('src/sim/squads.js'), { quarterGuild } = await imp('tools/police/quarter168.mjs');
  const R0 = Math.random, rows = [], err = t => out.push(F('error', 'the gate by squads', t, AT)), crowd = ws => { let n = 0; for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) if (Math.hypot(ws[i].x - ws[j].x, ws[i].y - ws[j].y) < CLOSE) n++; return n; };
  Math.random = seeded(410);
  try {
    const g = await quarterGuild('C', 3, {heroes: 0}), f = Object.values(g.heroes)[0], CL = ['knight', 'cleric', 'rogue', 'ranger', 'mage'];
    for (let k = 0; k < 40; k++){ const n = 'Hero' + k; g.heroes[n] = Object.assign(JSON.parse(JSON.stringify(f)), {name: n, cls: CL[k % 5], duty: 'party', traits: [], mood: 0}); }
    g.clock = 30*H.DAY + 10*H.DAY/24; const names = Object.keys(g.heroes), hs = names.filter(n => /^Hero/.test(n));
    g.squads = {nextId: 7, list: [0, 1, 2, 3, 4, 5].map(i => ({id: i + 1, name: `Hero${i*6}'s Lanterns`, members: hs.slice(i*6, i*6 + 6), captain: hs[i*6]}))};
    const S = SQ.fixSquads(g), nSq = S.list.length;
    g.realm.trip = {phase: 'home', place: 'hall', party: names.slice(0, 4), carry: []}; let away = new Set(); const hm = new HM.HallMap(), dt = 1/30;
    const step = () => { hm.seenT = performance.now() + 60000; hm.sync(g, away); hm.tick(g, dt); g.clock += dt; }, heroes = () => [...hm.walkers.values()].filter(w => !w.staff && !w.animal);
    for (let i = 0; i < 12/dt; i++) step();
    away = new Set(names); g.realm.trip.phase = 'out'; let t = 0, groups = 0, worst = 0, plate = 0;
    for (; t < LV.LEAVE.cap + 10; t += dt){ step(); const L = hm._leave || hm.leaves || [];
      groups = Math.max(groups, LV.settingOut ? (Array.isArray(L) ? L.filter(q => q.kind === 'leave').length : 0) : 0); plate = Math.max(plate, LV.settingOut(hm));
      worst = Math.max(worst, crowd(heroes().filter(w => w.leave && w.leave.state === 'there' && w.leave.grp && w.leave.grp.phase === 'gather'))); if (!heroes().length) break; }
    if (nSq > 1 && groups < 2) err(`Setting out with ${nSq} squads, they went as ${groups} group: one crowd.`);
    if (worst > 2) err(`Setting out, ${worst} pairs of heroes stood on one spot by the gate.`);
    if (heroes().length) err(`${heroes().length} heroes still on the grounds ${t.toFixed(0)} s after setting out.`);
    if (!plate) err('While they set out, the plate counted nobody as setting out.');
    rows.push(`${nSq} squads; out as ${groups} groups, ${worst} pairs on one spot, gone by ${t.toFixed(0)} s, ${plate} counted setting out`);
    away = new Set(); g.realm.trip.phase = 'home'; let ag = 0, worstIn = 0; const made = new Set();
    for (t = 0; t < LV.LEAVE.arriveCap + 8; t += dt){ step(); const L = hm._leave || hm.leaves || []; if (Array.isArray(L)) ag = Math.max(ag, L.filter(q => q.kind === 'arrive').length);
      for (const w of heroes()) made.add(w); worstIn = Math.max(worstIn, crowd(heroes().filter(w => w.leave && w.leave.state === 'there'))); }
    const still = heroes().filter(w => w.leave);
    if (nSq > 1 && ag < 2) err(`Coming home with ${nSq} squads, they came as ${ag} group: one crowd.`);
    if (worstIn > 2) err(`Coming home, ${worstIn} pairs of heroes stood on one spot inside the gate.`);
    if (still.length) err(`${still.length} heroes still "${LV.leaveWords(still[0])}" ${t.toFixed(0)} s after coming home (LEAVE.arriveCap ${LV.LEAVE.arriveCap} s).`);
    if (made.size > names.length) err(`Coming home, ${made.size - names.length} heroes were taken off the map and sent in again.`);
    rows.push(`home as ${ag} groups, ${worstIn} pairs on one spot, ${still.length} still coming in after ${t.toFixed(0)} s`);
  } finally { Math.random = R0; }
  out.push(F('info', 'the gate by squads', rows.join('; ') + '.', AT));
  return out; }
