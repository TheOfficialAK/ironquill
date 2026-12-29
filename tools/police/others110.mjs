// Others in the dungeon the whole way (iq-m5-110; the user, 3 Nov: another guild's party "raced to the nearest treasure
// chest and just stood there without progressing"). The policing's pass:
//   data   every temperament has its meeting; the summary model's share of the haul a fair one; continuity: a rival
//          party is planned into a dungeon only when its own trip has it inside that site (sim/rivals.js rivalAt), never
//          one on the road or at home; the tips and the handbook page say how it works
//   live   real contracts with each temperament forced at a few grades: nobody stands idle more than IDLE seconds
//          outside a set piece (a fight, work at a chest or a barrier, a meeting, waiting at the lair door, lying hurt),
//          every meeting has an ending, nobody dies (a turncoat yields; no death among them), it settles the same twice,
//          and the guild remembers: standing moved and a deed written for the guild met, a line in the feed
// Run on its own: node tools/police/others110.mjs [n]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export const IDLE = 8;
const ENDS = ['ahead', 'back', 'beaten', 'boss', 'robbed', 'beat'];
const TEMPERS = ['friendly', 'trader', 'needy', 'neutral', 'greedy', 'cutthroat'];

export async function data(){
  const out = [], MT = await imp('src/sim/meet.js'), RV = await imp('src/sim/rivals.js'), RL = await imp('src/sim/realm.js'), TI = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), at = 'src/sim/meet.js';
  for (const t of TEMPERS) if (!MT.KIND[t]) out.push(F('error', 'others', `The temperament ${t} has no meeting.`, at));
  if (!(MT.MEET_AWAY.gold > .85 && MT.MEET_AWAY.gold <= 1)) out.push(F('error', 'others', `The summary model's share of the haul with others (${MT.MEET_AWAY.gold}) is not a fair one.`, at));
  // continuity: a party in the dungeon is the one its own trip has there
  const site = RL.SITES.find(s => s.grade === 4 && !s.dyn), other = RL.SITES.find(s => s.id !== site.id && !s.dyn), HOUR = RL.HOUR || 3600;
  const mk = (id, trip) => ({id, name: `Test Guild ${id}`, alive: true, heroes: [{cls: 'knight', lv: 30}, {cls: 'cleric', lv: 30}, {cls: 'ranger', lv: 29}], stand: 0, style: 'glory', banner: {cols: ['#335', '#ccc']}, trip});
  const clock = 100*HOUR, g = {clock, realm: {rivals: {list: [mk(1, {site: other.id, ent: 0, start: clock - HOUR, end: clock + 20*HOUR, oh: 0, ih: 10, lo: [], lb: []}), mk(2, null), mk(3, {site: site.id, ent: 0, start: clock + HOUR, end: clock + 30*HOUR, oh: 4, ih: 10, lo: [], lb: []})]}}};
  let rivalsMet = 0; for (let s = 1; s <= 300; s++){ const p = MT.planMeet(g, site, s*13, site.floors || 4, site.level); if (p && p.who === 'rival'){ rivalsMet++; } }
  if (rivalsMet) out.push(F('error', 'continuity', `A rival party not inside ${site.name} (on the road there, at home, or in another dungeon) was planned into it ${rivalsMet} times of 300.`, at));
  g.realm.rivals.list.push(mk(4, {site: site.id, ent: 0, start: clock - HOUR, end: clock + 20*HOUR, oh: 0, ih: 10, lo: [], lb: []}));
  let inside = 0, wrong = 0; for (let s = 1; s <= 200; s++){ const p = MT.planMeet(g, site, s*13, site.floors || 4, site.level); if (p && p.who === 'rival'){ inside++; if (p.id !== 4) wrong++; } }
  if (wrong) out.push(F('error', 'continuity', `A rival party other than the one inside was planned into ${site.name}.`, at));
  if (inside < 150) out.push(F('warn', 'others', `A rival party inside ${site.name} was met only ${inside} times of 200 contracts there.`, at));
  { const why = await lateFault(MT.planMeet); if (why) out.push(F('error', 'continuity', why, at)); }
  if (RV.rivalAt == null) out.push(F('error', 'continuity', 'sim/rivals.js rivalAt is missing.', 'src/sim/rivals.js'));
  const T = TI.tipOf('meeting'); if (!T || !/end to end/.test(T.what) || !T.how) out.push(F('error', 'tips', 'The meeting tip does not say others work the dungeon from end to end, or has no HOW.', 'src/view/tips.js'));
  const P = HB.HANDBOOK.find(p => p.id === 'meetings'); if (!P || !/Charter/.test(JSON.stringify(P))) out.push(F('error', 'handbook', 'The handbook page on others in the dungeons does not say how the Charter decides a race.', 'src/view/handbook.js'));
  return out;
}

/* a squad that follows the Company in (28 Dec): only one truly on the road there on a trip of its own, due within PULL.late
   hours, in at its own hour and no sooner; never one called home, brought along, still at home or too far off; and never
   after our purses with no reason between the guilds. Returns what is wrong with a planner, or null */
export async function lateFault(plan){
  const RL = await imp('src/sim/realm.js'), RV = await imp('src/sim/rivals.js'), HOUR = RL.HOUR, site = RL.SITES.find(s => s.grade === 4 && !s.dyn), clock = 100*HOUR;
  const world = (T, q = {}) => ({clock, realm: {rivals: {list: [Object.assign({id: 7, name: 'Test Guild 7', alive: true, heroes: [{cls: 'knight', lv: 30, pt: 71}, {cls: 'cleric', lv: 30, pt: 71}, {cls: 'ranger', lv: 29, pt: 71}], stand: 0, style: 'glory', banner: {cols: ['#335', '#ccc']}, trip: Object.assign({site: site.id, ent: 0, start: clock - 6*HOUR, end: clock + 40*HOUR, oh: 10, ih: 4, pid: 71}, T)}, q)]}}});
  const asked = (g, n = 60) => Array.from({length: n}, (_, i) => plan(g, site, i*17 + 3, site.floors || 4, site.level)).filter(p => p && p.who === 'rival');
  const on = asked(world({})), due = 4*HOUR;
  if (on.length < 60) return 'A squad due at the Company\'s dungeon a few hours after it did not follow it in';
  if (on.some(p => p.late !== due || p.pid !== 71)) return 'A squad following the Company in was planned at another hour than its own road brings it there';
  if (on.some(p => p.temper === 'cutthroat')) return 'A squad with no quarrel with the guild was planned to come after the Company\'s purses';
  if (asked(world({}, {stand: 40})).some(p => ['cutthroat', 'greedy'].includes(p.temper))) return 'A friendly guild\'s squad was planned to come after the Company\'s purses or its finds';
  for (const [w, T] of [['called home', {rc: 5, rcF: .5}], ['too far off', {oh: 6 + RV.PULL.late + 1}], ['holding the door for a hero of ours', {finder: 1}], ['on a joint run', {joint: true}], ['brought along', {bring: true}], ['not yet set out', {start: clock + HOUR}]]) if (asked(world(T)).some(p => p.late != null)) return `A squad ${w} was planned to follow the Company in`;
  return null;
}
/* and played: nobody of theirs is on a floor before their hour, all in order after it, the same twice */
export async function late({temps = ['friendly', 'neutral', 'cutthroat'], lates = [200]} = {}){
  const out = [], RL = await imp('src/sim/realm.js'), at = 'src/sim/others.js', site = RL.SITES.find(s => s.grade === 1 && !s.dyn); let met = 0;
  for (const temper of temps) for (const l of lates){ const seed = 771 + l, M = {temper, who: 'rival', id: 1, name: 'The Silver Keys', cols: ['#3a5a9a', '#e8d8a0'], n: 4, cls: ['knight', 'ranger', 'mage', 'cleric'], lv: site.level, siteLv: site.level, head: 0, brawl: true, pace: 1, uid: 3, pid: 1, late: l, warm: true}, what = `A squad ${l} s behind (${temper})`;
    let early = null; const a = await playOne(site, seed, M, run => { if (early == null && run.t < l && (run.strangers || []).length) early = Math.round(run.t); }), b = await playOne(site, seed, M), R = (a.run.result || {}).meet;
    if (!R){ out.push(F('error', 'others', `${what}: the contract never finished.`, at)); continue; }
    if (R.met) met++;
    if (early != null) out.push(F('error', 'continuity', `${what} was in the halls at ${early} s, before its road brought it there.`, at));
    if ((R.idleMax || 0) > IDLE) out.push(F('error', 'others', `${what}: someone of theirs stood idle for ${R.idleMax} s.`, at));
    if (a.deaths) out.push(F('error', 'others', `${what}: one of them was killed (nobody dies: the beaten yield).`, at));
    if (!ENDS.includes(R.end)) out.push(F('error', 'others', `${what}: the meeting has no ending (${R.end}).`, at));
    if (JSON.stringify([a.run.result.gold, R, a.run.t]) !== JSON.stringify([b.run.result.gold, b.run.result.meet, b.run.t])) out.push(F('error', 'determinism', `${what}: did not settle the same twice.`, at)); }
  if (!met) out.push(F('error', 'others', 'No squad that followed the Company in ever caught up with it.', at));
  return out;
}
/* the canary: a planner that lets in a squad its Steward has called home */
export async function lateCanary(){ const MT = await imp('src/sim/meet.js');
  return lateFault((g, ...a) => { const q = g.realm.rivals.list[0], T = Object.assign({}, q.trip); delete T.rc; return MT.planMeet({clock: g.clock, realm: {rivals: {list: [Object.assign({}, q, {trip: T})]}}}, ...a); }); }

/* one contract with others forced in, played to its end; what it saw */
export async function playOne(site, seed, M, watch){
  const RN = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs'), LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Sefa', 'berserker']];
  const run = RN.newRun(Object.assign({seed, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, RO.realOpts(site, seed, 1), {meet: M}));
  let deaths = 0; const spare = new Set();
  while (!run.result && run.t < 14000){ RN.step(run); if (watch) watch(run); for (const f of run.foes) if (f.spare) spare.add(f.id); for (const e of run.events) if (e.type === 'die' && spare.has(e.id)) deaths++; }
  return {run, deaths};
}
export async function live({n = 1, grades = [1, 4, 7]} = {}){
  const out = [], RL = await imp('src/sim/realm.js'), MT = await imp('src/sim/meet.js'), at = 'src/sim/others.js'; let runs = 0, met = 0, idle = 0; const ends = {};
  for (const gr of grades){ const site = RL.SITES.find(s => s.grade === gr && !s.dyn); if (!site) continue;
    for (const temper of TEMPERS) for (let k = 1; k <= n; k++){ const seed = 300 + 1000*gr + k*97 + TEMPERS.indexOf(temper)*7, rival = (k + gr) % 2 === 1;
      const M = {temper, who: rival ? 'rival' : 'hunter', id: rival ? 1 : null, name: rival ? 'The Silver Keys' : 'Corvin Ash', cols: rival ? ['#3a5a9a', '#e8d8a0'] : null, n: rival ? 4 : 2, cls: rival ? ['knight', 'ranger', 'mage', 'cleric'] : ['ranger', 'rogue'], lv: site.level, siteLv: site.level, head: ((k + gr) % 3)*.45 - .3, pace: 1};
      const {run, deaths} = await playOne(site, seed, M), what = `G${gr} ${temper} (${M.who})`; runs++;
      if (!run.result){ out.push(F('error', 'others', `${what}: the contract never finished.`, at)); continue; }
      const R = run.result.meet || {}; if (R.met) met++; idle = Math.max(idle, R.idleMax || 0); ends[R.end] = (ends[R.end] || 0) + 1;
      if ((R.idleMax || 0) > IDLE) out.push(F('error', 'others', `${what}: someone of theirs stood idle for ${R.idleMax} s outside a set piece.`, at, `seed ${seed}`));
      if (!ENDS.includes(R.end)) out.push(F('error', 'others', `${what}: the meeting has no ending (${R.end}).`, 'src/sim/meet.js', `seed ${seed}`));
      if (deaths) out.push(F('error', 'others', `${what}: one of them was killed (nobody dies: the beaten yield).`, 'src/sim/meet.js', `seed ${seed}`));
      if (k === 1 && gr === grades[0]){ const b = (await playOne(site, seed, M)).run; if (JSON.stringify([b.result.gold, b.result.meet, Math.round(b.t*20)]) !== JSON.stringify([run.result.gold, run.result.meet, Math.round(run.t*20)])) out.push(F('error', 'determinism', `${what}: did not settle the same twice.`, at)); }
      // the guild remembers: standing, a deed, the feed
      if (R.met && M.who === 'rival'){ const q = {id: 1, name: 'The Silver Keys', alive: true, heroes: [], stand: 0, banner: {cols: ['#3a5a9a', '#e8d8a0']}, hist: [], deeds: []}, g = {clock: 0, realm: {rivals: {list: [q]}, feed: [], seed: 1}}, feed = [];
        let touched = 0; MT.meetSettle(g, {meet: R}, site.name, (gg, qq, d, kind, text) => { touched++; qq.hist.push({d, kind, text}); }, text => feed.push(text));
        if (!touched || !q.hist.length || !q.hist[0].text) out.push(F('error', 'others', `${what}: the meeting moved no standing and wrote no deed for the guild met.`, 'src/sim/meet.js'));
        if (!feed.length) out.push(F('error', 'others', `${what}: the meeting left no line in the feed.`, 'src/sim/meet.js')); } } }
  if (runs && !met) out.push(F('error', 'others', 'No contract with others in it ever met them.', at));
  out.push(F('info', 'others', `${runs} contracts with others forced in: met in ${met}; the longest anyone stood idle outside a set piece ${idle} s; endings ${Object.entries(ends).map(([k, v]) => `${k} ${v}`).join(', ')}.`, at));
  return out;
}
if (import.meta.url === 'file://' + process.argv[1]){ const n = +(process.argv[2] || 1); const r = [...await data(), ...await live({n})]; for (const f of r) console.log(f.sev.toUpperCase(), f.area, f.text, f.fix || ''); }
