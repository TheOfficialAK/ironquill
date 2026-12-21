// Through the door it opened (iq-m5-336h; the user, watching a contract: "It's just odd to complete a door challenge
// then without entering turn around and head for the stairs"). The policing's live pass: real contracts as the game
// builds them (tools/realopts.mjs), played to their end; every time the party solves or forces a puzzle that opens a
// way, a shortcut or a sealed side room, the room (or ground) behind it must be stood in by a hero before the party
// leaves that floor. A contract lost or turned back is not judged for its last floor (the way out is not a choice).
// Run on its own: node tools/police/through336h.mjs [n] [grades]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export const ROLES = ['way', 'shortcut', 'room'];

/* where a puzzle's opening leads: the room behind it (a sealed room's own, else the room at its far side), or, in a
   corridor, its far point */
export function behind(d, p){ const c = q => Math.floor(q[1])*d.W + Math.floor(q[0]);
  const rm = p.role === 'room' && p.room != null ? p.room : d.roomOf[c(p.far)];
  return {room: rm >= 0 ? rm : -1, far: p.far.slice()}; }
const inside = (d, h, B) => B.room >= 0 ? d.roomOf[Math.floor(h.y)*d.W + Math.floor(h.x)] === B.room : Math.hypot(h.x - B.far[0], h.y - B.far[1]) < 1.6;

/* one contract played to its end: every opening, and whether the party went through it before the floor was left */
export async function watch(run, cap, untilFloor){
  const R = await imp('src/sim/run.js'), open = [], out = [];
  let d = run.d, floor = run.floorIdx, state = new Map(), opened = 0;
  const close = (lost) => { for (const o of open) if (!o.in) out.push(Object.assign(o, {lost})); open.length = 0; };
  while (!run.result && run.t < (cap || 9000)){ R.step(run); if (untilFloor != null && run.floorIdx >= untilFloor){ close(false); return {missed: out, all: out, opened, done: false, t: run.t, won: false}; }
    if (run.floorIdx !== floor || run.d !== d){ close(false); d = run.d; floor = run.floorIdx; state = new Map(); }
    for (const p of d.puzzles || []){ const was = state.get(p.id); state.set(p.id, p.state);
      if (was === 'shut' && p.state === 'open' && ROLES.includes(p.role) && (p.how === 'solved' || p.how === 'forced')){ opened++; open.push({id: p.id, kind: p.kind, role: p.role, how: p.how, floor: floor + 1, at: Math.round(run.t), B: behind(d, p), in: false}); } }
    for (const o of open) if (!o.in && run.heroes.some(h => h.alive && !h.downed && inside(d, h, o.B))) o.in = true; }
  close(!(run.result && run.result.won) || run.fellBack);
  return {missed: out.filter(o => !o.lost), all: out, opened, done: !!run.result, t: run.t, won: !!(run.result && run.result.won)};
}

/* real contracts at several grades, Steady and Bold, every opening judged */
export async function live(o){
  const out = [], R = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs'), at = 'src/sim/run.js';
  const n = (o && o.n) || 2; let runs = 0, opened = 0, missed = 0;
  for (const gr of (o && o.grades) || [2, 3, 5, 7]){ const pool = RO.gradeSites(gr);
    for (let s = 0; s < n; s++){ const site = pool[s % pool.length], seed = 3360 + gr*71 + s*29, opts = RO.realOpts(site, seed, 1);
      opts.seed = seed; opts.temperament = s % 2 ? 'Bold' : 'Steady';
      opts.party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']].map(([name, cls]) => ({name, cls, lv: site.level}));
      const W = await watch(R.newRun(opts)); runs++; opened += W.opened; missed += W.missed.length;
      if (o && o.v) console.log(`grade ${gr} ${site.name} seed ${seed}: t ${Math.round(W.t)} won ${W.won} opened ${W.opened} missed ${W.missed.length}`);
      for (const m of W.missed) out.push(F('error', 'through', `A grade ${gr} contract at ${site.name} (seed ${seed}, ${opts.temperament}): the party opened a ${m.role} puzzle (${m.kind}, ${m.how}) on floor ${m.floor} and left the floor without going through.`, at, `at ${m.at} s: pickGoal's run.through should take them into what they opened`)); } }
  out.push(F('info', 'through', `Contracts watched: ${runs}; puzzles opened: ${opened}; left not gone through: ${missed}.`, at));
  return out;
}

/* the canary (tools/police/canaries.mjs): the same contract with the party's going through switched off (THROUGH.roles
   emptied) must be caught leaving a sealed room it opened on the first floor unentered; with it on, nothing. Which first
   floors leave such a room unentered moves with any change to the fight (iq-m5-344: a hero's fight at their side walked
   them into The Ashen Court's), so a few known cases are tried in turn and the first one caught is judged */
export const CANARY_CASES = [[5, 2, 3860], [2, 0, 3862], [6, 1, 3863], [3, 1, 3851], [5, 1, 3851], [3, 0, 3852], [5, 0, 3852], [3, 1, 3853], [5, 1, 3856], [7, 0, 3857], [7, 1, 3863], [5, 1, 3853]];      /* (417: the first three found on the deeper floors, DUNGEON_GEN 5) */      /* (tried in turn until one opens a way the party never takes: any single floor comes and goes with the fight's changes, iq-m5-344, iq-m5-349; the floors' with the vault keys' chamber, DUNGEON_GEN 3, 406) */
export async function canary(){
  const R = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs'), why = [];
  const mk = (site, seed) => { const opts = RO.realOpts(site, seed, 1); opts.seed = seed; opts.temperament = 'Steady'; opts.party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']].map(([name, cls]) => ({name, cls, lv: site.level})); return R.newRun(opts); };
  for (const [gr, si, seed] of CANARY_CASES){ const site = RO.gradeSites(gr)[si];
    const keep = R.THROUGH.roles, hand = R.HAND.on; R.THROUGH.roles = []; R.HAND.on = false; let off; try { off = await watch(mk(site, seed), 2000, 1); } finally { R.THROUGH.roles = keep; R.HAND.on = hand; }      /* (a room at hand, iq-m5-336l, would walk them in too: off for the canary) */
    if (!off.missed.length) continue;
    const on = await watch(mk(site, seed), 2000, 1);
    if (on.missed.length) why.push(`with it on, ${on.missed.length} opening(s) were reported unentered at ${site.name} (seed ${seed})`);
    return why; }
  why.push(`with the party never going through, no sealed room it opened was reported in any of the ${CANARY_CASES.length} cases (${CANARY_CASES.map(c => c[2]).join(', ')})`);
  return why; }

if (import.meta.url === 'file://' + process.argv[1]){
  const r = await live({v: true, n: +(process.argv[2] || 2), grades: process.argv[3] ? process.argv[3].split(',').map(Number) : undefined}); for (const f of r) console.log(f.sev, f.text, f.fix);
}
