/* Boss phases that matter (R10c, BOSS-PH; the design docs/designs/boss-phases.html, signed off "all as recommended",
   1A to 9A). A master turns at set marks of its health: none at Grades I and II, one at half at III and IV, two (66%, 33%)
   from V, three (75, 50, 25%) for a mythic master. Harm stops at each mark until the turn's cast ends (never skipped);
   the cast is named, cannot be stunned, and the master takes no harm while it turns. Then its next phase: one stance drawn
   by its family from the site's own seed (Wrath, Summons, the arena turns, Shell, Retreat), and from Grade V the last
   phase is always the last stand (full strength from VIII). The ward (VI) is folded in as a Shell turn, the last stand
   (VIII) as the final phase; the servants, ground, rite and twin come in phase by phase (sim/bossmech.js `open`). Only
   moves that exist are used. Played through sim/run.js's api (bApi): phaseDress (dressBoss), phaseTurn (a mark reached in
   hurt), phaseStep (bossAct), phaseTaken (hurt). Seeded by the site, never the fight's stream, except where the fight's own
   stream already picks (spawnAdds). The heroes' lines are in sim/mechtalk.js (private: counts only). */
import { hashSeed, rng } from './rng.js';
import { MECH, witOf } from './bossmech.js';

export const PH = {
  cast: 2.5,                                 // a turn's cast (s)
  hp: .03,                                   // a master's health trimmed for each turn it has
  calm: 8,                                   // no other change within this long of a turn (never two back to back)
  wrath: {cd: 1.22, dmg: 1.1},
  summons: {n: 3, taken: .7},
  arena: {first: 3, every: 9, n: 2, r: 1.2, warn: 1.9, pct: .13},
  shell: {share: .15},
  retreat: {t: 10, every: 1.7, pct: .09, far: 5},
  last: {cd: [1.15, MECH.last.cd], fury: [1.5, MECH.last.fury]},      // [Grades V to VII, VIII and up]
  fury: 1.25,                                // the soft enrage a step faster in a final phase that is not a last stand
  odds: .985                                 // the time-away model: a little harder lair for each turn
};
export const STANCES = ['wrath', 'summons', 'arena', 'shell', 'retreat'];
export const marksOf = (grade, mythic) => mythic ? [.75, .5, .25] : grade <= 2 ? [] : grade <= 4 ? [.5] : [.66, .33];
/* the family's leaning (over 1 drawn more often) */
const LEAN = {undead: {summons: 2}, barrow: {summons: 1.6}, wraith: {retreat: 1.6}, cultist: {summons: 1.3, retreat: 1.3}, giant: {arena: 2}, crag: {arena: 2},
  troll: {wrath: 1.6}, construct: {shell: 2}, bound: {shell: 1.6}, beast: {wrath: 1.6}, brood: {summons: 1.6}, gloom: {summons: 1.5}, crone: {retreat: 1.6},
  fey: {retreat: 1.4}, demon: {arena: 1.5}, fungal: {arena: 1.5}, drowned: {arena: 1.4}, lurker: {arena: 1.3}, sylvan: {arena: 1.3}, rimeborn: {shell: 1.4},
  lightless: {retreat: 1.3}, blight: {arena: 1.4}};
const ADJ = {fire: 'Burning', frost: 'White', shadow: 'Black', poison: 'Green', physical: 'Iron'};
const NOUN = {wrath: ['Wrath', 'Fury', 'Rage'], summons: ['Host', 'Calling', 'Gathering'], arena: ['Ground', 'Breaking', 'Ruin'], shell: ['Shell', 'Ward', 'Hardening'],
  retreat: ['Withdrawal', 'Far Fire', 'Long Reach'], last: ['Last Stand', 'Last Fire', 'End']};
export const STANCE_LINE = {wrath: '{b} swells with rage: its blows come faster and harder!', summons: '{b} calls up a wave of servants, and shelters behind them!',
  arena: 'The ground of the lair turns on the party round {b}!', shell: '{b} hardens itself behind a shell. Break it!',
  retreat: '{b} draws back across its lair and rains harm from afar. After it!', last: '{b} makes its last stand: everything it knows, its fury rising fast!'};
/* the look of each phase: its aura's colour (r,g,b) */
const GLOW = {wrath: '255,70,50', summons: '170,110,255', arena: '255,170,60', shell: '140,210,255', retreat: '120,255,190', last: '255,40,40'};
const CAST = {wrath: 'Rising Wrath', summons: 'The Calling', arena: 'The Breaking', shell: 'Hardening', retreat: 'The Withdrawal', last: 'The Last Stand'};

/* a master dressed (sim/run.js dressBoss, after mechDress): its marks and its stances, the site's own draw */
export function phaseDress(run, f){
  if (!f || !f.boss || f.lt || run.epic || f.great || run.scene || run.raid && !run.raid.mon || f.ph || !f.kit) return;
  if (!f.bspec && !run.site) return;      // (a test run with no site keeps the M1 tuning exactly)
  const G = witOf(run), myth = !!f.mythic || (run.grade || 1) >= 9, marks = marksOf(G, myth); if (!marks.length) return;
  const fam = f.bspec ? f.bspec.fam : 'undead', nm = f.bspec ? f.bspec.name : f.name, r = rng(hashSeed(String(run.site || ''), String(nm), 'phases', G));
  const L = Object.assign({}, LEAN[fam] || {}); if (f.kit === 'gravecaller') L.retreat = (L.retreat || 1)*1.5;      // (the casters lean to retreat)
  const lastStand = G >= 5, free = marks.length - (lastStand ? 1 : 0), st = [];
  if (f.mech && f.mech.keys.includes('ward') && free > 0) st.push('shell');      // the ward folded in as a Shell turn (4A)
  while (st.length < free){ const pool = STANCES.filter(s => !st.includes(s)), w = pool.map(s => L[s] || 1), tot = w.reduce((a, b) => a + b, 0);
    let x = r()*tot, i = 0; while (i < pool.length - 1 && (x -= w[i]) > 0) i++; st.push(pool[i]); }
  if (lastStand) st.push('last');
  const el = (f.bspec && f.bspec.el) || 'physical', names = st.map(s => `THE ${(s === 'last' ? '' : ADJ[el] + ' ').toUpperCase()}${NOUN[s][Math.floor(r()*3)].toUpperCase()}`);
  f.ph = {marks: marks.slice(), st, names, i: 0, n: st.length + 1, at: -99, turning: false, open: [], said: []};
  f.gates = marks.slice();      // harm halts at each mark (sim/run.js hurt): the frame's own gates give way to the phases
  f.hp = f.maxHp = Math.round(f.maxHp*(1 - PH.hp*st.length));
  if (f.mech){ const M = f.mech, ks = M.keys.filter(k => k !== 'ward' && k !== 'last'); f.ph.ks = ks; f.ph.open = ks.slice(0, ks.length ? 1 : 0); if (M.keys.includes('ward')) M.warded = true; if (lastStand) M.lastByPhase = true; }
}
export const phaseName = f => f.ph && f.ph.i > 0 ? f.ph.names[f.ph.i - 1] : null;
export const inTurn = f => !!(f.ph && f.ph.turning);
export const lastPhase = f => !!(f.ph && f.ph.i >= f.ph.n - 1);
/* the master's stance now (null before its first turn) */
export const stanceOf = f => f.ph && f.ph.i > 0 ? f.ph.st[f.ph.i - 1] : null;
/* a mark reached (sim/run.js hurt): the turn's cast begins, nothing cuts it short */
export function phaseTurn(run, f, A){
  const P = f.ph; if (!P || P.turning || P.i >= P.st.length) return; const s = P.st[P.i];
  P.turning = true; P.at = run.t; f.stagger = 0; f.stunT = 0; f.immune = false; f.retreat = null; f.cast = null;
  A.cast(f, CAST[s], PH.cast, false, () => phaseBegin(run, f, A), {turn: true});
  A.log(`${f.name} turns. ${CAST[s]}!`, 'warn'); run.events.push({type: 'phase', id: f.id, n: P.i + 2, stance: s}); }
function phaseBegin(run, f, A){
  const P = f.ph, s = P.st[P.i]; P.i++; P.turning = false; P.at = run.t; const G = run.grade || 1, full = G >= 8;
  f.phase = Math.min(P.i + 1, f.kit === 'warden' ? 3 : 2);      // the frame's own later moves come with it
  f.glow = GLOW[s]; f.phK = 1 + .06*P.i;      // its look: the aura's colour, a little larger (view only)
  if (f.ph.ks){ const nx = f.ph.ks.slice(0, Math.min(f.ph.ks.length, P.i + 1 + (P.i >= P.n - 1 ? 9 : 0))); P.open = nx; }      // its ways come in phase by phase
  if (s === 'wrath'){ f.cdK = (f.cdK || 1)*PH.wrath.cd; f.scale *= PH.wrath.dmg; }
  else if (s === 'summons') A.adds(f, PH.summons.n + (f.addN || 0));
  else if (s === 'shell'){ if (f.mech && f.mech.keys.includes('ward')) A.ward(f); else { f.shield = Math.round(f.maxHp*PH.shell.share); run.events.push({type: 'shield', id: f.id}); } }
  else if (s === 'retreat') f.retreat = {t: PH.retreat.t, shot: 1};
  else if (s === 'arena') P.arenaT = PH.arena.first;
  else if (s === 'last'){ const k = full ? 1 : 0; f.cdK = (f.cdK || 1)*PH.last.cd[k]; f.furyK = Math.max(f.furyK || 1, PH.last.fury[k]); if (f.mech){ f.mech.last = true; if (f.mech.keys.includes('last') && !f.mech.seen.includes('last')) f.mech.seen.push('last'); } }
  if (s !== 'last' && P.i >= P.n - 1) f.furyK = (f.furyK || 1)*PH.fury;      // the final phase's fury a step faster (7A; the last stand's own above)
  run.events.push({type: 'shout', x: f.x, y: f.y, el: (f.mech && f.mech.el) || 'physical'});
  A.log(`${STANCE_LINE[s].replace('{b}', f.name)} (${P.names[P.i - 1].toLowerCase().replace(/\b\w/g, c => c.toUpperCase())})`, 'warn');
  if (!P.said.includes(s)){ P.said.push(s); run.events.push({type: 'phaseseen', id: f.id, stance: s}); }
  A.phaseTalk(f, s); A.answer(f, s); }
/* every tick of the master's turn (sim/run.js bossAct, after its cast): what a stance runs on its own clock (true: it acted) */
export function phaseStep(run, f, heroes, tgt, e, A){
  const P = f.ph; if (!P || P.turning) return false; const s = stanceOf(f) === 'last' ? P.st[P.i - 2] : stanceOf(f);
  // the arena turned: hazards from its own ground at the heroes' feet, the back line first (the last stand keeps it on)
  if ((s === 'arena') && (P.arenaT = (P.arenaT == null ? PH.arena.first : P.arenaT) - .05) <= 0){ P.arenaT = PH.arena.every*(lastPhase(f) ? .7 : 1);
    const back = heroes.filter(h => !A.isTank(h)), pick = A.shuffle(back.length ? back : heroes.slice()).slice(0, PH.arena.n);
    for (const h of pick) A.zone({shape: 'circle', x: h.x, y: h.y, r: PH.arena.r, t: PH.arena.warn, pct: PH.arena.pct*e, kit: f.kit, big: false, kind: 'ground', fx: [A.groundFx(f)], el: null, ash: 3, ashPct: .03}); }
  // the retreat: to the far side of its lair, pouring down shots, until it is chased down or its time runs out
  const R = f.retreat; if (R){ R.t -= .05;
    if (R.t <= 0 || heroes.some(h => A.isTank(h) && A.dist(h, f) < 1.6)){ f.retreat = null; return false; }
    if (!R.to) R.to = A.far(f, heroes);
    if (R.to && Math.hypot(R.to[0] - f.x, R.to[1] - f.y) > .5){ A.move(f, R.to[0], R.to[1]); return true; }
    if ((R.shot -= .05) <= 0){ R.shot = PH.retreat.every; const v = A.calledOf(f, heroes) || heroes[Math.floor((run.t*7) % heroes.length)];
      if (v){ run.events.push({type: 'bolt', from: f.id, id: v.id}); A.hurt(f, v, v.maxHp*PH.retreat.pct*e); } }
    f.still = 'pouring down harm from afar'; f.stillT = run.t; return true; }
  return false; }
/* a blow on the master: nothing while it turns, less while its summoned live in a Summons phase */
export function phaseTaken(run, f){ if (!f.ph) return 1; if (f.ph.turning) return 0;
  if (stanceOf(f) === 'summons' && run.foes.some(q => q.alive && q.summoned === f.id)) return PH.summons.taken; return 1; }
/* never two changes back to back: a mechanic's own change (the twin) waits this long after a turn */
export const phaseCalm = (run, f) => !f.ph || run.t - f.ph.at > PH.calm;
/* the time-away model: a little harder lair for each turn (the health trimmed pays most of it back) */
export const phaseAway = (grade, mythic) => Math.pow(PH.odds, marksOf(grade || 1, mythic).length);
/* the fight's turning, for the plan (sim/tactics.js): the master's stance, its last phase, a turn coming */
export const PHASE_TIPS = {
  bossPhase: {title: 'A master\'s phases', what: 'From Grade III a master turns at marks of its health: once at half at Grades III and IV, twice from Grade V, three times for a mythic master. Each turn is a named cast it cannot be stunned out of, then a new phase: Wrath, Summons, the arena turning, a Shell or a Retreat, and from Grade V the last phase is its last stand.',
    forWhat: 'Each phase asks something new of the party. Harm stops at each mark until the turn ends, so every phase is seen.',
    how: 'The leader calls the answer on their own: servants first, off the marked ground, the shell broken, a retreat chased with the tank in front, the big blows kept for the last phase. A sharper leader answers sooner. The boss card names the phase.', page: 'bossmech'}};
