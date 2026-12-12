// Boss phases that matter (R10c, BOSS-PH; docs/designs/boss-phases.html, signed off "all as recommended", 1A to 9A).
//   data  the marks by grade (none at I and II, one at III and IV, two from V, three for a mythic master), each master's draw
//         the same every time, the last phase the last stand from V, a ward folded in as a Shell turn, every stance worded
//         and its leader's call written, the turn's talk in every voice, the tip with a HOW
//   live  a master at every grade from III to VIII and a mythic one, fought from its lair: it turns at each of its marks
//         and is never skipped, each turn with its cast, a chronicle line, a look and the card's name, the plan answering
//         each stance; the same fight twice is the same (the watchdogs wrap it: nobody still through a turn)
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/sim/phases.js', NAME = 'boss phases (R10c)';
const CLS = ['paladin', 'ranger', 'mage', 'berserker'], NAMES = ['Brann', 'Wren', 'Odrin', 'Brynja'];

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || AT));
  const P = await imp(AT), T = await imp('src/sim/mechtalk.js'), V = await imp('src/sim/voices.js'), TC = await imp('src/sim/tactics.js'), TIP = await imp('src/view/tips.js');
  const want = {1: 0, 2: 0, 3: 1, 4: 1, 5: 2, 6: 2, 7: 2, 8: 2};
  for (const [g, n] of Object.entries(want)) if (P.marksOf(+g, false).length !== n) err(`Grade ${g} turns ${P.marksOf(+g, false).length} times, not ${n}.`);
  if (P.marksOf(5, true).length !== 3) err('A mythic master does not turn three times.');
  for (const s of [...P.STANCES, 'last']){ if (!P.STANCE_LINE[s]) err(`The stance ${s} has no chronicle line.`); if (!(TC.CALLS['ph_' + s] || {}).log) err(`The leader has no call for ${s}.`, 'src/sim/tactics.js CALLS'); if (!(T.PHASE_SHOUT[s] || []).length) err(`No shout for ${s}.`, 'src/sim/mechtalk.js'); }
  for (const k of ['phaseCall', 'phaseBack']) for (const v of Object.keys(V.VOICES)) if (!((T.MECH_TALK[k] || {})[v] || []).length) err(`The talk ${k} has no lines for the ${v} voice.`, 'src/sim/mechtalk.js');
  const tp = TIP.tipOf('bossPhase'); if (!tp || !tp.how) err('The tip bossPhase has no HOW.', 'src/view/tips.js');
  if (!out.length) out.push(F('info', NAME, 'Marks by grade, every stance worded and called, the turn\'s talk in every voice.', AT));
  return out; }

/* a master's fight from its lair; o.strip removes its turns (the canary) */
async function fight(grade, seed, o = {}){
  const Run = await imp('src/sim/run.js'), { realOpts, gradeSites } = await imp('tools/realopts.mjs'), P = await imp(AT);
  const site = gradeSites(grade)[0]; if (!site) return null;
  const ro = Object.assign(realOpts(site, seed, 3), {floors: 1, lts: []});
  const run = Run.newRun(Object.assign({seed, party: CLS.map((c, i) => ({name: NAMES[i], cls: c, lv: site.level + 2}))}, ro));
  const d = run.d, X = d.rooms[d.exit]; if (!X) return null;
  run.pushOn = true; run.arenaSeen = true; run.heroes.forEach((h, i) => { h.x = h.px = X.cx + (i % 2)*.6 - .3; h.y = h.py = X.cy + Math.floor(i/2)*.6 - .3; });
  const R = {site: site.name, grade: ro.grade, turns: [], skipped: 0, casts: 0, lines: 0, answers: [], names: [], looks: 0, log: []};
  let boss = null;
  while (!run.result && run.t < 1500){ run.events.length = 0; Run.step(run);
    if (!boss){ boss = run.foes.find(f => f.boss && f.ph); if (boss){ R.n0 = boss.ph.marks.length; if (o.strip){ boss.ph = null; boss.gates = []; } } }
    const f = boss; if (!f) continue;
    for (const e of run.events){ if (e.type === 'phase' && e.id === f.id) R.turns.push(e.stance); if (e.type === 'cast' && e.id === f.id && f.cast && f.cast.turn) R.casts++; if (e.type === 'log' && (e.text || '').startsWith(f.name + ' turns. ')) R.lines++; }      /* (every line the fight wrote, not only the last 80 the scroll keeps: a long fight's turns scroll off, iq-m5-405) */
    if (f.ph){ const P0 = f.ph; if (!P0.turning && P0.i < P0.marks.length && f.alive && f.hp < f.maxHp*P0.marks[P0.i] - 1) R.skipped++;
      if (P0.i > R.names.length){ R.names.push(P.phaseName(f)); if (f.phK > 1 && f.glow) R.looks++; const A = run.tac && run.tac.ph; R.answers.push(A && A.id === f.id ? A.s : null); } } }
  R.n = R.n0 || 0; R.won = !!(run.result && run.result.won); R.bossDead = !!(boss && !boss.alive); R.t = Math.round(run.t);
  R.sig = run.log.map(l => l.text || l.t || l).join('|').length + ':' + R.t;
  return R; }

export async function live(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || AT)), seen = [];
  for (const [g, myth] of [[3], [4], [5], [6], [7], [8], [9, true]]){ const R = await fight(g, 7700 + g + (myth ? 50 : 0), {mythic: myth}); if (!R){ err(`No Grade ${g} site to fight at.`, 'tools/realopts.mjs'); continue; }
    const tag = `${R.site} (${myth ? 'mythic' : 'Grade ' + g})`; seen.push(`${tag} ${R.turns.length}/${R.n}${R.bossDead ? '' : ' (stood)'}`);
    if (R.skipped) err(`${tag}: the master went past a mark without turning (${R.skipped} ticks).`, 'src/sim/run.js hurt');
    if (R.bossDead && R.turns.length !== R.n) err(`${tag}: the master fell after ${R.turns.length} of its ${R.n} turns.`);
    if (R.turns.length && R.casts < R.turns.length) err(`${tag}: a turn without its cast.`);
    if (R.lines < R.turns.length) err(`${tag}: a turn without its line in the chronicle.`);
    if (R.names.some(n => !n)) err(`${tag}: a phase without its name on the card.`, 'src/view/hud.js bossCard');
    if (R.looks < R.names.length) err(`${tag}: a phase without its look.`);
    if (R.answers.some((a, i) => a !== R.turns[i])) err(`${tag}: the plan did not answer a turn (${R.answers.join(',')} against ${R.turns.join(',')}).`, 'src/sim/run.js phaseAnswer');
    if (R.n && !R.turns.length) err(`${tag}: the master never turned.`); }
  const a = await fight(5, 7731), b = await fight(5, 7731); if (!a || a.sig !== b.sig || a.turns.join() !== b.turns.join()) err('The same master\'s fight twice is not the same.');
  if (!out.length) out.push(F('info', NAME, `Masters fought from their lairs, turns taken of their marks: ${seen.join('; ')}; every turn with its cast, line, look, name and the plan's answer; the same fight twice the same.`, AT));
  return out; }

/* the canary: a master with its turns taken out must be caught (true: caught) */
export async function canary(){ const R = await fight(5, 7735, {strip: true}); return !!R && R.n > 0 && R.turns.length === 0; }
