// Life in the Guild Quarter (iq-m5-168, the user, 8 Nov: "NPCs can wander around the guild compound and naturally like
// live life do stuff that needs to be done but also just live. we should have normal stuff for our staff to do as they
// wish."). On view/quarterday.js (everyone's day) and view/hallmap.js (the Quarter as drawn):
//
// data: every kind of person has a day of sleep, meals, work and their own time that fills the clock; every free-time kind
//       has its words; every temperament leans to kinds that exist; the new poses have frames and reach the rig.
// live: the Quarter played through whole days (the old seat in ruins, a restored hall at rank D, a seat at rank A with a
//       full household and more heroes at home, and a stormy day): everyone's time split between work, meals, free
//       time and sleep in believable shares; free time varied (several kinds in a day, a person's not the same each
//       day); nobody standing about with nothing shown; nobody walking through walls or jumping across the map; nobody
//       at their own time out of doors on a day of hard rain; the meals together but never everyone sitting down at
//       once; the seats used, never all at once; what the card says matches what is seen (the pose of what it says).
// Run on its own: node tools/police/quarter168.mjs [hours] (V=1 prints the shares)
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/view/quarterday.js', HMF = 'src/view/hallmap.js';
/* the bands a played day must keep (shares of everyone's looks across the day) */
/* "never everyone at once" is judged where there is a crowd to speak of (iq-m5-351): at the old seat's campfire, eight
   people answering the call to breakfast all walk the few steps to it together, which is how a camp is; with a dozen
   or more one standing still is the rule. The busiest twentieth of the day (walk95) is judged for every Quarter */
export const WALK_MIN = 12;
export const BANDS = {sleep: [.25, .45], meal: [.05, .16], work: [.22, .55], free: [.1, .38], bare: .04, kindsDay: 6, wrongPose: .04, seatsBusy: .75, wall: .002, walkMax: .95, walk95: .85};      // (walkMax: never everyone on the move at once; walk95: nor most of them most of the time; the Quarter is large and an hour of its day is under a minute) /* (sleep to .45: the night watch and the ward's night guards sleep by day, iq-m5-377 to 380) */

function seeded(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }

export async function data(){
  const out = [], Q = await imp(AT), RD = await imp('src/view/rigdata.js');
  for (const [k, T] of Object.entries(Q.DAYS)){ let tot = 0; const has = new Set();
    for (const [a, b, ph] of T){ tot += ((b - a) % 24 + 24) % 24 || 24; has.add(ph); }
    if (Math.abs(tot - 24) > .01) out.push(F('error', 'life in the Quarter', `The "${k}" day adds up to ${tot.toFixed(2)} hours, not 24.`, AT));
    for (const ph of ['sleep', 'meal', 'work', 'free']) if (!has.has(ph)) out.push(F('error', 'life in the Quarter', `The "${k}" day has no ${ph}.`, AT));
    const meals = T.filter(q => q[2] === 'meal').length; if (meals < 2) out.push(F('error', 'life in the Quarter', `The "${k}" day has ${meals} meal${meals === 1 ? '' : 's'}.`, AT)); }
  for (const k of Q.FREE_LIST){ const w = Q.freeWords(k, 'court', ['Wren']); if (!w || /undefined|\.\./.test(w)) out.push(F('error', 'life in the Quarter', `The free-time kind "${k}" has no plain words ("${w}").`, AT)); }
  for (const [v, L] of Object.entries(Q.LEAN)) for (const k of Object.keys(L)) if (!Q.FREE_KINDS[k]) out.push(F('error', 'life in the Quarter', `The "${v}" temperament leans to "${k}", which is no free-time kind.`, AT));
  for (const p of RD.QUARTER_POSES || []) if (!RD.CYCLES[p] || !RD.WORK_POSE[p]) out.push(F('error', 'life in the Quarter', `The pose "${p}" has no frames or no work entry in the rig.`, 'src/view/rigdata.js'));
  // a day differs from the next, and two people's days differ
  const a = JSON.stringify(Q.dayPlan('x1', 'staff', 10)), b = JSON.stringify(Q.dayPlan('x1', 'staff', 11)), c = JSON.stringify(Q.dayPlan('x2', 'staff', 10));
  if (a === b || a === c) out.push(F('error', 'life in the Quarter', 'Every day (or every person) has the same minutes: nobody\'s day is their own.', AT));
  return out; }

/* a guild for the Quarter at a rank: rooms at a tier, the household filled (its beds), heroes at home on every duty */
export async function quarterGuild(rank, tier, o){
  o = o || {}; await imp('src/view/citymap.js'); const GU = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), HH = await imp('src/sim/household.js');
  const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0;
  for (const id of Object.keys(H.ROOMS)) g.rooms[id] = tier; g.realm.rank = rank; g.rank = rank; g.project = null;
  const L = HH.fixHousehold(g), roles = ['novice', 'porter', 'cook', 'clerk', 'courier', 'scout', 'aide', 'apprentice', 'groom', 'gardener'], nh = o.helpers != null ? o.helpers : HH.beds(g);
  L.list.length = 0; for (let k = 0; k < nh; k++) L.list.push({id: L.n++, name: ['Ada', 'Bram', 'Cora', 'Dun', 'Elsie', 'Finn', 'Greta', 'Hal', 'Ivy', 'Jory', 'Kit', 'Lena', 'Milo', 'Nan', 'Oswy', 'Pip'][k % 16] + ' ' + ['Reed', 'Hale', 'Moss', 'Thorn', 'Brook'][Math.floor(k/16) % 5], role: roles[k % roles.length], since: 1, state: 'home', by: 'you'});
  const f = Object.values(g.heroes)[0]; for (let k = 0; k < (o.heroes || 0); k++){ const n = ['Aldric', 'Bess', 'Corin', 'Dena', 'Edric', 'Faye', 'Gil', 'Hesta', 'Ivo', 'Jessa', 'Kell', 'Lark'][k % 12]; g.heroes[n] = Object.assign(JSON.parse(JSON.stringify(f)), {name: n, duty: ['train', 'rest', 'guard', 'smith'][k % 4], traits: [], mood: 0}); }
  return g; }

/* play the Quarter from hour a for n hours, looking at everyone every few ticks: the tallies */
export async function playQuarter(g, n, o){
  o = o || {}; const HM = await imp(HMF), H = await imp('src/sim/hall.js'), Q = await imp(AT), dt = .1, PACE = 1.5, perH = H.DAY/24;
  const hm = new HM.HallMap(); g.clock = Math.floor((g.clock || 0)/H.DAY)*H.DAY + (o.from != null ? o.from : 0)*perH; hm.sync(g, new Set()); if (o.sky) hm.sky = o.sky;
  const T = o.T || {looks: 0, by: {}, groups: {}, bare: 0, bareAt: [], walk: 0, wall: 0, wallAt: [], jump: 0, jumpAt: [], wetOut: 0, wetAt: [], wrong: 0, poseLooks: 0, wrongAt: [], kinds: new Map(), kindsDay: new Map(), seatMax: 0, mealSit: {}, words: 0, wordBad: [], walkMax: 0, people: new Set()};
  const prev = new Map(), d = () => hm.L.d, ticks = Math.round(n*perH/(dt*PACE));
  const cat = (w, J) => w.upstairs || (J && (J.act === 'sleep' || J.act === 'loft')) ? 'sleep' : J && (J.meal || J.phase === 'meal') ? 'meal' : J && (J.kind || J.spare || J.phase === 'free' || J.phase === 'wake') ? 'free' : 'work';
  const grp = w => w.staff ? (w.staff.hh ? 'household' : w.staff.visitor ? 'visitor' : 'staff') : 'hero';
  for (let t = 0; t < ticks; t++){
    g.clock += dt*PACE; if (t % 5 === 0){ hm.sync(g, new Set()); if (o.sky) hm.sky = o.sky; } hm.tick(g, dt);
    const D = d(), P = D.raid;
    for (const w of hm.walkers.values()){ if (w.animal) { prev.delete(w.id); continue; }
      const p = prev.get(w.id), st = P && (Math.hypot(w.x - P.landing[0] - 1.5, w.y - P.landing[1] - 1.5) < 2.5 || Math.hypot(w.x - P.stairsUp[0] - .5, w.y - P.stairsUp[1] - 1.5) < 2.5);
      if (p && !p.up && !w.upstairs && !st && !p.st && Math.hypot(w.x - p.x, w.y - p.y) > 1.2){ T.jump++; if (T.jumpAt.length < 4) T.jumpAt.push(`${w.name} ${Math.hypot(w.x - p.x, w.y - p.y).toFixed(1)} cells at ${(((g.clock % H.DAY)/perH)).toFixed(2)}h (${w.job && w.job.act})`); }
      prev.set(w.id, {x: w.x, y: w.y, up: w.upstairs, st}); }
    if (t % 6) continue;
    const hr = (g.clock % H.DAY)/perH; let walking = 0, people = 0, sat = 0;
    for (const w of hm.walkers.values()){ if (w.animal || (w.staff && w.staff.visitor)) continue; const J = w.job; people++; T.people.add(w.id); T.looks++;
      const c = cat(w, J), G = grp(w); T.by[c] = (T.by[c] || 0) + 1; const GG = T.groups[G] || (T.groups[G] = {}); GG[c] = (GG[c] || 0) + 1;
      if (w.upstairs) continue; const moving = w.path && w.path.length; if (moving) walking++; if (w.seated) sat++; const WG = T.walkG || (T.walkG = {}); const wg = WG[G] || (WG[G] = [0, 0]); wg[1]++; if (moving) wg[0]++;
      if (moving){ const x = Math.floor(w.x), y = Math.floor(w.y), i = y*D.W + x; if (D.tiles[i] !== 1 && D.tiles[i] !== 3){ T.wall++; if (T.wallAt.length < 4) T.wallAt.push(`${w.name} on a ${D.tiles[i]} cell at ${x},${y}`); } }
      if (!moving && !w.glide && J && !w.seated && /^(idle|rest)$/.test(J.act) && !w.anim.work && !J.words){ T.bare++; if (T.bareAt.length < 4) T.bareAt.push(`${w.name} (${J.act}${J.room ? ' in ' + J.room : ''})`); }
      if (J && J.kind){ const day = Math.floor(g.clock/H.DAY); T.kinds.set(J.kind, (T.kinds.get(J.kind) || 0) + 1); const key = w.id + '@' + day; let s = T.kindsDay.get(key); if (!s) T.kindsDay.set(key, s = new Set()); s.add(J.kind); }
      const wetDay = o.sky && (o.sky.shelter || o.sky.k === 'storm'); if (wetDay && !moving && J && (J.kind || J.spare)){ const r = hm.roomAt(w.x, w.y); if (r && /^(court|garden|orchard|pond|paddock|yard|range|approach|gate)$/.test(r)){ T.wetOut++; if (T.wetAt.length < 4) T.wetAt.push(`${w.name} ${J.kind || J.act} in the ${r}`); } }
      // the card's words against what is seen: at their spot a while, the pose the job is (a meal's three at table)
      if (!moving && !w.glide && J && J.pose && w.t > 1.5 && !w.downed){ T.poseLooks++; const want = J.meal && w.seated ? ['eatsit', 'talksit', 'sipsit'] : J.act === 'chat' ? ['talk', 'look'] : [J.pose];
        if (!want.includes(w.anim.work)){ T.wrong++; if (T.wrongAt.length < 4) T.wrongAt.push(`${w.name}: "${hm.doingOf(w)}" but drawn ${w.anim.work || 'standing'} (${J.act}/${J.pose})`); } }
      if (!moving && J && J.act === 'sleep' && w.t > 3){ T.poseLooks++; if (!w.downed){ T.wrong++; if (T.wrongAt.length < 4) T.wrongAt.push(`${w.name}: "${hm.doingOf(w)}" but drawn standing`); } }      // (said asleep, lying in the bed)
      const words = hm.doingOf(w); T.words++; if (!words || /undefined|NaN|null/.test(words)){ if (T.wordBad.length < 4) T.wordBad.push(`${w.name}: "${words}"`); }
      if (J && J.meal && (w.seated || (J.act === 'meal' && !moving)) && J.phase === 'meal' && !w.glide){ const k = J.meal + '@' + Math.floor(g.clock/H.DAY), M = T.mealSit[k] || (T.mealSit[k] = {first: new Map()}); if (!M.first.has(w.id)) M.first.set(w.id, hr); } }
    if (people > 6 && t*dt*PACE > perH) (T.walkS || (T.walkS = [])).push(walking/people);
    if (people >= WALK_MIN && t*dt*PACE > perH && walking/people > T.walkMax){ T.walkMax = walking/people; T.walkAt = `${hr.toFixed(2)}h: ` + [...hm.walkers.values()].filter(w => !w.animal && w.path && w.path.length).slice(0, 8).map(w => (w.job && (w.job.phase + ':' + w.job.act)) || '?').join(' '); }      // (after the first hour: at the first look everyone sets off for where their day has them)
    T.seats = hm.seats ? hm.seats.size : 0; if (hm.seats && hm.seats.size) T.seatMax = Math.max(T.seatMax, sat/hm.seats.size);
  }
  return {T, hm}; }

export async function live(o){
  o = o || {}; await imp('src/view/citymap.js'); const out = [], H = await imp('src/sim/hall.js'), hours = o.hours || 24;
  const R0 = Math.random, P0 = performance.now.bind(performance); let fake = 1e6; Math.random = seeded(+(process.env.QSEED || 1680)); performance.now = () => (fake += .2);
  const runs = [];
  try {
    runs.push(['the old seat in ruins (rank F)', await playQuarter(await quarterGuild('F', 0), hours, {from: 0})]);
    runs.push(['a restored hall (rank D)', await playQuarter(await quarterGuild('D', 1, {heroes: 2}), hours, {from: 0})]);
    const gA = await quarterGuild('A', 3, {heroes: 8}); const A1 = await playQuarter(gA, hours, {from: 0}); const A2 = await playQuarter(gA, hours, {from: 0, T: A1.T}); runs.push(['the seat at rank A, two days, a full household', A2]);
    runs.push(['a stormy day at rank B', await playQuarter(await quarterGuild('B', 2, {heroes: 4}), Math.min(hours, 12), {from: 8, sky: {k: 'storm', sev: 3, shelter: true}})]);
  } finally { Math.random = R0; performance.now = P0; }
  for (const [name, {T}] of runs){ const N = T.looks || 1, sh = k => (T.by[k] || 0)/N, full = hours >= 24 && !/stormy/.test(name);
    const line = `${name}: ${T.people.size} people; sleep ${Math.round(sh('sleep')*100)}%, meals ${Math.round(sh('meal')*100)}%, work ${Math.round(sh('work')*100)}%, their own time ${Math.round(sh('free')*100)}%`;
    out.push(F('info', 'life in the Quarter', line + '. By group: ' + Object.entries(T.groups).map(([g0, c]) => { const n0 = Object.values(c).reduce((a, b) => a + b, 0) || 1; return `${g0} ${['sleep', 'meal', 'work', 'free'].map(k => Math.round((c[k] || 0)/n0*100)).join('/')}`; }).join(', ') + ` (sleep/meals/work/own); on the move (awake) ${Object.entries(T.walkG || {}).map(([g0, [a, b]]) => g0 + ' ' + Math.round(a/Math.max(1, b)*100) + '%').join(', ')}. Free time: ${[...T.kinds].sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', ')}.`, AT));
    if (full) for (const k of ['sleep', 'meal', 'work', 'free']){ const [a, b] = BANDS[k]; if (sh(k) < a || sh(k) > b) out.push(F('error', 'life in the Quarter', `${name}: ${k} took ${Math.round(sh(k)*100)}% of everyone's day (the band is ${Math.round(a*100)} to ${Math.round(b*100)}%).`, AT)); }
    if (full && T.kinds.size < Math.min(BANDS.kindsDay, /ruins/.test(name) ? 4 : 99)) out.push(F('error', 'life in the Quarter', `${name}: only ${T.kinds.size} kinds of free time in a day (${[...T.kinds.keys()].join(', ')}): it should be varied.`, AT));
    if (T.bare/N > BANDS.bare) out.push(F('error', 'life in the Quarter', `${name}: ${T.bare} of ${N} looks found someone standing about with nothing shown, e.g. ${T.bareAt.join('; ')}.`, HMF));
    if (T.wall/N > BANDS.wall) out.push(F('error', 'life in the Quarter', `${name}: ${T.wall} looks found someone walking where there is no floor (through a wall), e.g. ${T.wallAt.join('; ')}.`, HMF));
    if (T.jump) out.push(F('error', 'life in the Quarter', `${name}: ${T.jump} times someone jumped across the map without walking, e.g. ${T.jumpAt.join('; ')}.`, HMF));
    if (T.wetOut) out.push(F('error', 'life in the Quarter', `${name}: ${T.wetOut} looks found someone at their own time out of doors in a downpour, e.g. ${T.wetAt.join('; ')}.`, HMF));
    if (T.poseLooks && T.wrong/T.poseLooks > BANDS.wrongPose) out.push(F('error', 'life in the Quarter', `${name}: the card's words did not match what was drawn in ${T.wrong} of ${T.poseLooks} looks, e.g. ${T.wrongAt.join('; ')}.`, HMF));
    if (T.wordBad.length) out.push(F('error', 'life in the Quarter', `${name}: the card's words broken: ${T.wordBad.join('; ')}.`, HMF));
    if (T.seatMax > BANDS.seatsBusy && T.seats >= 6) out.push(F('error', 'life in the Quarter', `${name}: ${Math.round(T.seatMax*100)}% of the Quarter's seats were taken at once: they should come and go.`, HMF));
    const WS = (T.walkS || []).sort((a, b) => a - b), w95 = WS.length ? WS[Math.floor(WS.length*.95)] : 0;
    if (T.walkMax > BANDS.walkMax || w95 > BANDS.walk95) out.push(F('error', 'life in the Quarter', `${name}: up to ${Math.round(T.walkMax*100)}% of everyone on the move at once (${Math.round(w95*100)}% at the busiest twentieth of the day): never everyone at once (${T.walkAt}).`, HMF));
    const spread = Object.entries(T.mealSit).map(([k, M]) => { const v = [...M.first.values()]; return [k, v.length, v.length ? Math.max(...v) - Math.min(...v) : 0]; }).filter(q => q[1] >= 4);
    if (full){ if (!spread.length) out.push(F('error', 'life in the Quarter', `${name}: nobody sat down together at a meal.`, HMF));
      for (const [k, n0, s] of spread) if (s < .2) out.push(F('error', 'life in the Quarter', `${name}: all ${n0} sat down to ${k.split('@')[0]} within ${Math.round(s*60)} minutes of each other: never everyone at once.`, HMF));
      if (spread.length) out.push(F('info', 'life in the Quarter', `${name}: meals together: ${spread.map(([k, n0, s]) => `${k.split('@')[0]} ${n0} at table, sat down over ${Math.round(s*60)} minutes`).join('; ')}; at most ${Math.round(T.seatMax*100)}% of seats taken, at most ${Math.round(T.walkMax*100)}% on the move at once.`, HMF)); }
    if (/two days/.test(name)){ const per = new Map(); for (const [key, s] of T.kindsDay){ const id = key.split('@')[0]; if (!per.has(id)) per.set(id, []); per.get(id).push([...s].sort().join(',')); }
      const twice = [...per.values()].filter(L => L.length >= 2), same = twice.filter(L => L[0] === L[1]).length;
      if (twice.length && same/twice.length > .35) out.push(F('error', 'life in the Quarter', `${name}: ${same} of ${twice.length} people spent their free time the same way two days running.`, AT));
      out.push(F('info', 'life in the Quarter', `${name}: ${twice.length - same} of ${twice.length} people spent their own time differently from one day to the next.`, AT)); } }
  return out; }

if (import.meta.url === 'file://' + process.argv[1]){
  const r = [...await data(), ...await live({hours: +(process.argv[2] || 24)})];
  for (const f of r) console.log(f.sev, f.text);
}
