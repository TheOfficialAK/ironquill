// Nobody left behind in a dungeon (iq-m5-062, the user's point 17: the archer stood alone and stopped following), the
// policing's live pass: contracts played across grades on sprawling floors with puzzles, and quest dungeons of every
// kind; every second outside fights, puzzle staging, a quest's set piece and the camp, each standing hero's walking
// distance to the one leading (the path's length, not the straight line) is measured (a hero busy searching counts:
// the archer was stuck on a crate she could not reach); a hero more than 12 tiles away,
// or with no way to them at all, for more than 20 seconds running fails. Run on its own: node tools/police/straggle.mjs [n]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export const FAR = 12, LONG = 20;
/* (after 459: a mage lifted from fifty paces off walked back alone) who got up this step with every friend more than FAR
   paces away, though a friend could have walked there: was, who lay fallen before the step */
export function liftedFar(run, was, path){ const st = run.heroes.filter(h => h.alive && !h.downed && !h.caged);
  return st.filter(h => was.has(h.id) && st.length > 1 && st.every(q => q === h || was.has(q.id) || Math.hypot(q.x - h.x, q.y - h.y) > FAR + 1) && st.some(q => !was.has(q.id) && path(q, h))); }

/* one contract played to its end; what it saw: the longest a hero was left behind, and each time it went past LONG */
export async function watch(run){
  const R = await imp('src/sim/run.js'), P = await imp('src/sim/path.js'), far = new Map(), worst = {s: 0}, bad = [], lifts = [], cell = new Map(), jumps = [];
  while (!run.result && run.t < 9000){ const was = new Set(run.heroes.filter(h => h.downed).map(h => h.id)), fl = run.floorIdx, f0 = run.fetch || 0; R.step(run);
    if (was.size && fl === run.floorIdx && !run.arena && !run.busy && !run.inFight && run.t - run.fightEnd < .2 && !(f0 && run.t - f0 > 85)) for (const h of liftedFar(run, was, (q, h) => P.findPath(run.d, q.x, q.y, h.x, h.y, {gateOpen: run.gateOpen}))) if (lifts.length < 3) lifts.push({who: h.name, cls: h.cls, floor: fl + 1, at: Math.round(run.t)});
    // (iq-m5-116) no sudden move (a charge, a leap) puts a hero where the others cannot walk: each step from cell to cell is
    // one a hero could walk about as directly (the Shield Charge once crossed a chasm through a corner's gap)
    for (const h of run.heroes){ if (!h.alive) continue; const c = [Math.floor(h.x), Math.floor(h.y), run.floorIdx], o = cell.get(h.id); cell.set(h.id, c);
      if (!o || o[2] !== c[2] || (o[0] === c[0] && o[1] === c[1]) || h.leap) continue;
      const p = P.findPath(run.d, o[0] + .5, o[1] + .5, c[0] + .5, c[1] + .5, {gateOpen: run.gateOpen}), st = Math.hypot(c[0] - o[0], c[1] - o[1]);
      if ((!p || st >= 1.5 && p.length > st*1.6 + 3) && jumps.length < 5)      // (a step into a neighbouring cell round a corner, the bodies easing past, is not a jump)
        jumps.push({who: h.name, cls: h.cls, floor: run.floorIdx + 1, at: Math.round(run.t), from: o.slice(0, 2), to: c.slice(0, 2), n: p ? p.length : Infinity}); }
    if (run.tick % 20) continue;
    const st = run.heroes.filter(h => h.alive && !h.downed && !h.caged), L = st.find(h => h.cls === 'knight') || st[0];
    const quiet = !run.inFight && !run.busy && !(run.fade > 0) && L && !L.act;
    for (const h of st){ if (h === L || !quiet || h.rooted){ far.set(h.id, 0); continue; }
      const p = P.findPath(run.d, h.x, h.y, L.x, L.y, {gateOpen: run.gateOpen}), n = p ? p.length : Infinity;
      const t = n > FAR ? (far.get(h.id) || 0) + 1 : 0; far.set(h.id, t);
      if (t > worst.s) Object.assign(worst, {s: t, who: h.name, cls: h.cls, floor: run.floorIdx + 1, n});
      if (t === LONG + 1) bad.push({who: h.name, cls: h.cls, floor: run.floorIdx + 1, n, at: Math.round(run.t), x: +h.x.toFixed(1), y: +h.y.toFixed(1), lx: +L.x.toFixed(1), ly: +L.y.toFixed(1)}); } }
  return {bad, lifts, worst, jumps, regroup: (run.stats && run.stats.regroup) || 0, done: !!run.result};
}

export async function live(o){
  const out = [], R = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), QT = await imp('tools/questtest.mjs'), at = 'src/sim/run.js';
  const n = (o && o.n) || 3; let runs = 0, left = 0, regroup = 0, worst = 0;
  const judge = async (run, what) => { const W = await watch(run); runs++; regroup += W.regroup; worst = Math.max(worst, W.worst.s);
    for (const j of W.jumps) out.push(F('error', 'straggle', `${what}: ${j.who} (${j.cls}) moved in one step from ${j.from} to ${j.to} on floor ${j.floor}, a place the others ${j.n === Infinity ? 'cannot walk to' : `reach only by ${j.n} cells`}.`, at, `at ${j.at} s: a charge or leap must land where a hero could walk (run.js walkTo)`));
    for (const b of W.lifts) out.push(F('error', 'straggle', `${what}: ${b.who} (${b.cls}) was lifted from more than ${FAR} paces away on floor ${b.floor}, and the others never went back.`, at, `at ${b.at} s: run.js leftBehind, fetchGoal`));
    for (const b of W.bad){ left++; out.push(F('error', 'straggle', `${what}: ${b.who} (${b.cls}) was left ${b.n === Infinity ? 'with no way to the others' : `${b.n} tiles behind`} for over ${LONG} seconds on floor ${b.floor}.`, at, `at ${b.at} s, ${b.x},${b.y}; the leader at ${b.lx},${b.ly}`)); } };
  // real contracts as the game builds them (the encounter director's monsters, the dungeon's weather, the site's puzzles)
  const GU = await imp('src/sim/guild.js'), TR = await imp('src/sim/trip.js'), now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0;      // (iq-m5-116: the realm's seed fixed, so a failure plays again the same)
  for (const gr of (o && o.cgrades) || [1, 2, 3, 4, 5, 6, 7, 8]){ const pool = RL.SITES.filter(s => s.grade === gr && !s.dyn);      /* o.cgrades, o.grand, o.kinds: the preflight tier's short case (iq-m5-330) */
    for (let s = 0; s < n; s++){ const site = pool[s % pool.length], seed = 1000 + gr*61 + s*37, opts = TR.contractOpts(g, site);
      opts.seed = seed; opts.level = site.level; opts.party = [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']].map(([name, cls]) => ({name, cls, lv: site.level}));
      await judge(R.newRun(opts), `A grade ${gr} contract at ${site.name} (seed ${seed})`); } }
  // the grand dungeons (iq-m5-126): wide corridors, larger floors, set pieces and longer bridges, with four and with six
  for (let gr = 4; gr <= 8 && !(o && o.grand === false); gr++){ const pool = RL.SITES.filter(s => s.grade === gr && !s.dyn && TR.grandOf(s));
    for (let s = 0; s < Math.min(n, pool.length); s++){ const site = pool[s], seed = 2000 + gr*53 + s*41, opts = TR.contractOpts(g, site), six = s % 2 === 1;
      opts.seed = seed; opts.level = site.level; if (six) opts.big = TR.bigOf(site, 6), opts.floors += opts.big >= 2 ? 1 : 0;
      opts.party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ...(six ? [['Ash', 'cleric'], ['Tam', 'rogue']] : [])].map(([name, cls]) => ({name, cls, lv: site.level}));
      await judge(R.newRun(opts), `A grade ${gr} grand contract at ${site.name} with ${six ? 'six' : 'four'} (seed ${seed})`); } }
  for (const gr of (o && o.grades) || [1, 3, 5, 8]){ const site = RL.SITES.filter(q => q.grade === gr && !q.dyn)[1];
    for (const kind of (o && o.kinds) || ['lair', 'rescue', 'escort', 'relic']) await judge(QT.questRun(site, kind, 300 + gr), `A grade ${gr} ${kind} quest dungeon`); }
  out.push(F('info', 'straggle', `Contracts watched: ${runs}; heroes left behind past ${LONG} s: ${left}; the longest anyone was over ${FAR} tiles behind: ${worst} s; regrouped by the last resort: ${regroup}.`, at));
  return out;
}

if (import.meta.url === 'file://' + process.argv[1]){
  const r = await live({n: +(process.argv[2] || 2)}); for (const f of r) console.log(f.sev, f.text, f.fix);
}
