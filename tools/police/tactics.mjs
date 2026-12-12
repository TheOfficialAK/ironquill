// The battle AI's fight plan (iq-m5-167, build 1 of 4; the user, 7 Nov, signed off "all as recommended", with two
// additions: it holds when several parties fight together or near each other, and for every calling and path, since any
// two can join the four founders). The policing's pass:
//   data   every calling has its softness to a foe archer, every monster family its character, every call its words; the
//          two new edicts on the Charter with their tips (a HOW) and the handbook's page; the foes sharper by grade
//   live   the plan in a fight, for line-ups of four, five and six covering all nine callings and both paths of each, with
//          no tank and with two healers: every plan has a leader standing and a job for everyone, no order onto a foe
//          fallen or out of reach, the focus held (heroes on the called foe, no needless switching), no fight without
//          end; the foes' targets by role, sharper from Grade III; and fights of several parties: another party teamed up
//          with the Company in a dungeon (it takes the kill order, keeps out of the Company's lanes, and the foes reckon
//          with it), a rival's brawlers, a road scene and a raid on the hall
// Run on its own: node tools/police/tactics.mjs [data|live]
import { F } from './lib.mjs';
import { setupFail } from './honest.mjs';      /* a check that cannot set up its case fails (iq-m5-213) */
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/sim/tactics.js';
/* line-ups: four, five and six, every calling, no tank, two healers (the founders first where the Company would have them) */
export const LINEUPS = [
  ['paladin', 'ranger', 'mage', 'berserker'],
  ['berserker', 'rogue', 'warlock', 'cleric'],                       // no tank
  ['paladin', 'cleric', 'ranger', 'bard'],                            // two healers
  ['paladin', 'ranger', 'mage', 'berserker', 'cleric'],
  ['paladin', 'ranger', 'mage', 'berserker', 'knight'],               // two tanks
  ['paladin', 'ranger', 'mage', 'berserker', 'rogue', 'warlock'],
  ['paladin', 'ranger', 'mage', 'berserker', 'bard', 'cleric'],       // six, two healers
  ['ranger', 'mage', 'warlock', 'bard', 'rogue', 'cleric']            // six, nobody at the front
];
const NAMES = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Ivo', 'Tam'];

export async function data(){
  const out = [], T = await imp(AT), C = await imp('src/sim/classes.js'), MO = await imp('src/sim/monsters.js'), TI = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), fs = await import('fs');
  for (const c of C.CALLINGS) if (T.SOFT[c] == null) out.push(F('error', 'tactics', `The calling ${c} has no softness to a foe archer (SOFT).`, AT));
  for (const fam of Object.keys(MO.FAMILIES)) if (!T.FAM_STYLE[fam]) out.push(F('error', 'tactics', `The family ${fam} has no character in a fight (FAM_STYLE).`, AT));
  for (const [k, c] of Object.entries(T.CALLS)){ for (const part of ['say', 'log']) if (c[part]) { if (!c[part].length) out.push(F('error', 'tactics', `The call ${k} has no ${part} words.`, AT));
    for (const line of c[part]) if (/\.\.\.|…/.test(line)) out.push(F('warn', 'tactics', `The call "${line}" is cut short.`, AT)); } }
  const sh = g => T.sharpOf({grade: g}, null); if (!(sh(1) < sh(3) && sh(3) < sh(5) && sh(2) === sh(1))) out.push(F('error', 'tactics', 'The foes are not sharper by grade (I and II simple, III and IV sharper, V and up the sharpest: the user\'s 4A).', AT));
  const hud = fs.readFileSync(new URL('../../src/view/hud.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('../../src/view/charterparts.js', import.meta.url), 'utf8');      /* (the Charter's edicts in view/charterparts.js since iq-m5-334u) */
  for (const [id, nm] of [['doors', 'Hold the doorways'], ['casters', 'Casters first']]){
    if (!hud.includes(`['${id}', '${nm}'`)) out.push(F('error', 'tactics', `The edict "${nm}" is not on the Charter's EDICTS.`, 'src/view/hud.js'));
    const t = TI.tipOf('edict:' + id); if (!t || !t.how || !t.what) out.push(F('error', 'tactics', `The edict "${nm}" has no tip with a HOW.`, 'src/view/tips.js')); }
  { const t = TI.tipOf('tacMark'); if (!t || !t.how) out.push(F('error', 'tactics', 'The focus mark has no tip with a HOW.', 'src/view/tips.js')); }
  { const t = TI.tipOf('tacCalled'); if (!t || !t.how) out.push(F('error', 'tactics', 'The crimson mark (a master\'s call) has no tip with a HOW.', 'src/view/tips.js')); if (HB.pageFor('tacCalled') !== 'tactics') out.push(F('error', 'tactics', 'The crimson mark does not lead to the handbook\'s page on how the party fights.', 'src/view/handbook.js')); }
  // timing and leaders (iq-m5-175): the big skills, the heavy blows, the stuns read the same for every calling; each
  // calling has something to spend for a reason (a stun, a mark, a heavy blow or a big one) or heals
  { const SK = await imp('src/sim/skills.js'); for (const c of C.CALLINGS){ const qs = Object.keys(SK.SKILLS[c] || {}).map(id => SK.skillOf(id));
      if (!qs.some(q => T.bigSkill(q) || T.heavySkill(q) || T.STUNK.has(q.kind) || q.kind === 'mark' || ['heal', 'hot', 'beacon', 'wardall', 'ward'].includes(q.kind))) out.push(F('warn', 'tactics', `The ${c} has no skill the plan times (no stun, mark, heavy blow, big skill or heal).`, AT)); }
    for (const k of ['combo', 'stun', 'ahead', 'save', 'spend', 'mcall', 'guard', 'place']) if (!T.CALLS[k]) out.push(F('error', 'tactics', `The call ${k} has no words.`, AT));
  { // the Steward carries a stun or a mark where the calling knows one, never in a player's set skill's place (the user, 11 Nov)
    const SK = await imp('src/sim/skills.js'), kind = id => (SK.skillOf(id) || {}).kind;
    for (const cls of C.CALLINGS) for (const lv of [6, 12, 25, 40, 60, 90]){ const h = {cls, lv}, K = SK.known(h), L = SK.loadout(h).map(q => q.id);
      if (Object.keys(K).some(id => SK.TIMED.has(kind(id))) && L.length >= 4 && !L.some(id => SK.TIMED.has(kind(id)))) out.push(F('error', 'tactics', `A ${cls} of level ${lv} knows a stun or a mark but the Steward carries none in the four.`, 'src/sim/skills.js'));
      const mine = Object.keys(K).filter(id => !SK.TIMED.has(kind(id)) && !SK.isPassive(id)).slice(0, 4), P = SK.loadout(Object.assign({}, h, {loadout: mine})).map(q => q.id);
      if (mine.some(id => !P.includes(id))) out.push(F('error', 'tactics', `A ${cls}'s four set by the player lost a skill to the Steward's stun or mark.`, 'src/sim/skills.js')); } }
    if (!(T.TAC.call.grade === 5)) out.push(F('error', 'tactics', 'The masters\' calls do not begin at Grade V (the user\'s 4A).', AT)); }
  if (!HB.HANDBOOK.some(p => p.id === 'tactics') || HB.pageFor('tacMark') !== 'tactics') out.push(F('error', 'tactics', 'The handbook has no page for how the party fights, or the focus mark does not lead to it.', 'src/view/handbook.js'));
  return out;
}

/* one contract with a line-up, to its end or `secs` of play; the plan's audit (sim/tactics.js audit) and what was seen */
async function play(o, secs, look){
  const RN = await imp('src/sim/run.js'), run = RN.newRun(o), S = {fights: 0, longest: 0, fightT: 0, att: 0, onFocus: 0, plans: 0, swLive: 0, team: 0, teamOn: 0, lane: 0, laneT: 0, vsAlly: 0};
  let t0 = null, last = null;
  while (!run.result && run.t < secs){ RN.step(run);
    if (run.inFight){ if (t0 == null){ t0 = run.t; S.fights++; } S.longest = Math.max(S.longest, run.t - t0); } else t0 = null;
    const P = run.tac && run.tac.plan; if (!P || !run.inFight){ last = null; continue; }
    if (P.tick === run.tick){ S.plans++; if (last && last.focus !== P.focus){ const pf = run.foes.find(q => q.id === last.focus); if (pf && pf.alive && P.order.includes(pf.id)) S.swLive++; } last = {focus: P.focus}; }
    for (const h of run.heroes){ if (h.downed || !h.alive || !h.target || !h.target.alive || h.target.team === 0 || h.cls === 'cleric') continue; S.att++; if (h.target.id === P.focus) S.onFocus++; }
    if (look) look(run, S, P); }
  return {run, S};
}
const lane = async () => (await imp(AT)).inLane;
export async function live({grades = [2, 5], secs = 420, pre = 0} = {}){      /* pre: the preflight tier's short case (iq-m5-330), the first pre line-ups, no statistics */
  const out = [], RL = await imp('src/sim/realm.js'), RO = await imp('tools/realopts.mjs'), SC = await imp('src/sim/subclasses.js'), at = AT;
  const A = globalThis.__IQ_TAC = {}; const paths = new Set(), callings = new Set(); let att = 0, onF = 0, plans = 0, swLive = 0, longest = 0;
  // the line-ups, at a low and a high grade, each hero on a path (alternating, so both paths of every calling are played)
  for (const gr of grades){ const site = RO.gradeSites(gr)[1] || RO.gradeSites(gr)[0];
    LINEUPS.forEach((L, li) => { L.forEach(c => callings.add(c)); });
    for (let li = 0; li < (pre || LINEUPS.length); li++){ const L = LINEUPS[li], seed = 4100 + gr*31 + li*7, lv = Math.max(site.level, 12);
      const party = L.map((cls, i) => { const sub = (SC.SUBS_OF[cls] || [])[(li + i + gr) % 2] || null; if (sub) paths.add(cls + ':' + sub); return {name: NAMES[i], cls, lv, sub}; });
      const o = Object.assign(RO.realOpts(site, seed, 1), {seed, party}); const {S} = await play(o, secs);
      att += S.att; onF += S.onFocus; plans += S.plans; swLive += S.swLive; longest = Math.max(longest, S.longest);
      if (!S.plans) out.push(F('error', 'tactics', `No fight plan was made for ${L.join(', ')} at Grade ${gr} in ${secs} s of play.`, at));
      if (S.longest > 240) out.push(F('warn', 'tactics', `A fight ran ${S.longest.toFixed(0)} s without end for ${L.join(', ')} at Grade ${gr}.`, at)); } }
  if (pre){ for (const b of new Set(A.bad || [])) out.push(F('error', 'tactics', `The plan: ${b} (${(A.bad || []).filter(x => x === b).length} times).`, at));
    out.push(F('info', 'tactics', `Preflight: ${pre} line-ups at Grades ${grades.join(', ')}, ${plans} plans.`, at)); return out; }
  for (const c of (await imp('src/sim/classes.js')).CALLINGS){ if (!callings.has(c)) out.push(F('error', 'tactics', `The calling ${c} is in no line-up the check plays.`, 'tools/police/tactics.mjs'));
    for (const sub of SC.SUBS_OF[c] || []) if (!paths.has(c + ':' + sub)) out.push(F('warn', 'tactics', `The path ${sub} (${c}) was not played.`, 'tools/police/tactics.mjs')); }
  const share = onF/Math.max(1, att), sw = swLive/Math.max(1, plans);
  if (share < .35) out.push(F('error', 'tactics', `Focus not held: only ${(100*share).toFixed(0)}% of the heroes' blows are on the called foe (35% at least).`, at));
  if (sw > .25) out.push(F('warn', 'tactics', `The plan switches away from a living foe in ${(100*sw).toFixed(0)}% of rethinks (a quarter at most).`, at));
  // the foes by role, by grade
  const fo = A.foe || {}, part = (g, r, k) => fo[`${g}.${r}.${k}`] || 0, of = (g, r) => ['tank', 'front', 'back'].reduce((a, k) => a + part(g, r, k), 0);
  const back = g => part(g, 'ranged', 'back')/Math.max(1, of(g, 'ranged')), lo = back('low'), hi = back('high');
  if (!(hi > lo)) out.push(F('error', 'tactics', `Foe archers and casters are not sharper with the grade: ${(100*lo).toFixed(0)}% at the back line at Grades I and II, ${(100*hi).toFixed(0)}% from Grade V.`, at));
  if (hi < .3) out.push(F('error', 'tactics', `Foe archers and casters from Grade V aim at the back line only ${(100*hi).toFixed(0)}% of the time (30% at least: the soft target, the user's 4A).`, at));
  const bf = (part('low', 'brute', 'front') + part('high', 'brute', 'front'))/Math.max(1, of('low', 'brute') + of('high', 'brute')); if (of('high', 'brute') && bf < .6) out.push(F('error', 'tactics', `Brutes hold the front only ${(100*bf).toFixed(0)}% of the time.`, at));
  for (const b of new Set(A.bad || [])) out.push(F('error', 'tactics', `The plan: ${b} (${(A.bad || []).filter(x => x === b).length} times).`, at));
  out.push(F('info', 'tactics', `Line-ups ${LINEUPS.length} at Grades ${grades.join(', ')}: ${plans} plans, ${(100*share).toFixed(0)}% of blows on the called foe, ${(100*sw).toFixed(0)}% of rethinks leave a living focus, longest fight ${longest.toFixed(0)} s; foe archers at the back line ${(100*lo).toFixed(0)}% (I, II) and ${(100*hi).toFixed(0)}% (V up), brutes at the front ${(100*bf).toFixed(0)}%; ${Object.keys(A.lineups || {}).length} line-ups planned for, ${paths.size} paths.`, at));
  out.push(...await several());
  out.push(...await ground());
  out.push(...await freezes(grades.length === 1 ? {grades: [5], n: 2, under: 3} : {}));
  out.push(...await timing(grades.length === 1 ? {grades: [5, 7], secs: 900, lineups: [LINEUPS[0], LINEUPS[1], LINEUPS[3], LINEUPS[7]]} : {}));      /* (Grades V and VII in the quick pass: Grade V alone met about 30 big skills, too few to read a third by; iq-m5-260) */
  delete globalThis.__IQ_TAC;
  return out;
}
/* the ground (iq-m5-171, build 2 of 4): doorways and pulls, firing lanes and cover, the healer's pocket, the regroup, the
   foes' formations and their answer to a held passage, flight by family. Line-ups under a Careful Charter with "Hold the
   doorways" (pulls when a room is a little crowded) and under the default Steady one, at Grades III and V */
export async function ground({grades = [3, 5], secs = 900, more = [4, 6]} = {}){
  const out = [], RO = await imp('tools/realopts.mjs'), T = await imp(AT), P0 = await imp('src/sim/path.js'), C = await imp('src/sim/classes.js'), at = AT, inLane = T.inLane;
  const A0 = globalThis.__IQ_TAC; const A = globalThis.__IQ_TAC = {};
  const W = {heldT: 0, alone: 0, aloneLong: 0, overLong: 0, rgFloor: 0, lane: 0, laneT: 0, cover: 0, coverT: 0, pocket: 0, pocketT: 0, held: new Set(), lineups: new Set(), rgSeen: new Set(), fights: 0};
  const lineups = [LINEUPS[0], LINEUPS[1], LINEUPS[3], LINEUPS[7]];      // the founders, no tank, five, six with nobody at the front
  // a pull is rare (about one fight in four hundred, on main and since): when none comes in the first grades, a second
  // sample is played before a pull is called missing, so chance alone never decides it (iq-m5-289)
  const pulled = () => (A.doors || []).some(d => d.kind === 'pull');
  function* gradesToPlay(){ for (const gr of grades) yield gr; if (!pulled()) for (const gr of more || []) yield gr; }
  for (const gr of gradesToPlay()) for (const [li, L] of lineups.entries()) for (const temper of ['Careful', 'Steady']){
    const site = RO.gradeSites(gr)[li % 2] || RO.gradeSites(gr)[0], seed = 5200 + gr*29 + li*11 + (temper === 'Careful' ? 1 : 0);
    const o = Object.assign(RO.realOpts(site, seed, 2), {seed, party: L.map((cls, i) => ({name: NAMES[i], cls, lv: site.level})), guild: {charter: {temperament: temper, edicts: temper === 'Careful' ? ['doors'] : []}}});
    const aloneT = new Map(); let rgAt = null;
    const {S} = await play(o, secs, (run, S, P) => {
      const H = run.heroes.filter(h => h.alive && !h.downed), foes = run.foes.filter(f => f.alive && f.aware && f.kind !== 'cage' && f.team === 1);
      if (P.held){ W.heldT += .05; W.held.add(P.held); W.lineups.add(L.join(','));
        if (run.t > P.held.until + .2) W.overLong++;
        for (const h of H){ const lone = !H.some(o => o !== h && Math.hypot(o.x - h.x, o.y - h.y) < 3.5) && foes.some(f => Math.hypot(f.x - h.x, f.y - h.y) < 2) && Math.hypot(h.x - P.held.at[0], h.y - P.held.at[1]) > 7;
          const t = lone ? (aloneT.get(h.id) || 0) + .05 : 0; aloneT.set(h.id, t); if (lone) W.alone++; if (t > 2 && t < 2.06) W.aloneLong++; } }
      if (P.regroup){ if (!W.rgSeen.has(P.regroup)){ W.rgSeen.add(P.regroup); rgAt = {floor: run.floorIdx, rg: P.regroup}; } else if (rgAt && rgAt.rg === P.regroup && run.floorIdx !== rgAt.floor) W.rgFloor++; }
      const tank = H.filter(C.isTank)[0], arch = foes.filter(f => f.k && f.k.proj);
      for (const h of H){ if (C.isRanged(h) && !P.held && h.target && h.target.alive && h.target.team === 1){ W.laneT++; if (inLane(h, h.target, H.filter(o => o !== h && Math.hypot(o.x - o.px, o.y - o.py) < .01 && Math.hypot(o.x - h.target.x, o.y - h.target.y) > 1.3))) W.lane++; }      // (a friend standing in it: one at blows with the foe is past the line, one walking through is gone in a moment)
        if (C.isRanged(h) || h.cls === 'cleric') for (const f of arch) if (Math.hypot(f.x - h.x, f.y - h.y) < 10){ W.coverT++; if (!P0.los(run.d, f.x, f.y, h.x, h.y) || (tank && tank !== h && inLane(f, h, [tank]))) W.cover++; }
        if (h.cls === 'cleric' && tank){ W.pocketT++; W.pocket += Math.hypot(tank.x - h.x, tank.y - h.y); } } });
    W.fights += S.fights;
    if (S.longest > 240) out.push(F('warn', 'tactics', `A fight ran ${S.longest.toFixed(0)} s without end (${L.join(', ')}, Grade ${gr}, ${temper}).`, at)); }
  const doors = A.doors || [], pulls = doors.filter(d => d.kind === 'pull'), holds = doors.filter(d => d.kind === 'hold'), rg = A.regroups || [];
  // pulls only where allowed (2A): a crowded or archer-heavy room, the passage behind cleared, never a master's lair, never under a Bold Charter without the edict
  for (const d of pulls){ const rule = d.doors ? T.TAC.crowd.Careful : T.TAC.crowd[d.temper] || null;
    if (!rule || !(d.ratio >= rule[0] - 1e-9 || d.far >= rule[1])) out.push(F('error', 'tactics', `A pull into a passage for a room whose foes neither outweighed the party (${d.ratio.toFixed(2)} of its weight) nor shot from out of reach (${d.far}; ${d.foes} foes, ${d.n} heroes, ${d.temper}${d.doors ? ', Hold the doorways' : ''}).`, at));
    if (d.uncleared) out.push(F('error', 'tactics', `A pull back into a passage with ${d.uncleared} foe${d.uncleared > 1 ? 's' : ''} still behind it.`, at));
    if (d.master) out.push(F('error', 'tactics', 'A pull from a master\'s own fight.', at));
    const far = d.heroes.filter(([, x, y]) => Math.hypot(x - d.at[0], y - d.at[1]) > T.TAC.pullBack + 2.5).length; if (far) out.push(F('error', 'tactics', `A pull with ${far} hero${far > 1 ? 'es' : ''} further off than a few paces (drawn off alone).`, at)); }
  if (!pulls.length) out.push(F('error', 'tactics', 'No pull into a passage in any of the line-ups under a Careful Charter with "Hold the doorways".', at));
  if (W.aloneLong) out.push(F('error', 'tactics', `A hero was drawn off alone while the passage was held (${W.aloneLong} time${W.aloneLong > 1 ? 's' : ''}: no friend within a few paces, a foe at them, far from the passage, over two seconds).`, at));
  if (W.overLong) out.push(F('error', 'tactics', `A passage held past its limit (${T.TAC.doorHold} s): a stand-off without end.`, at));
  // the regroup is a few paces, never a retreat from the floor
  for (const r of rg) if (r.from && Math.hypot(r.at[0] - r.from[0], r.at[1] - r.from[1]) > T.TAC.regroup.far + .5) out.push(F('error', 'tactics', `A regroup ${Math.hypot(r.at[0] - r.from[0], r.at[1] - r.from[1]).toFixed(1)} paces back (a few at most: never a retreat).`, at));
  if (W.rgFloor) out.push(F('error', 'tactics', 'A regroup took the party off the floor.', at));
  if (!rg.length) out.push(setupFail('tactics', 'No regroup in any of the line-ups: the line never broke, or the regroup never comes.', at));
  // lanes, cover, the pocket
  const lane = W.lane/Math.max(1, W.laneT), cover = W.cover/Math.max(1, W.coverT), pocket = W.pocket/Math.max(1, W.pocketT);
  if (lane > .1) out.push(F('error', 'tactics', `A friend stands still in a ranged hero's firing lane (not at blows with the foe, out of a held passage) ${(100*lane).toFixed(0)}% of the time (a tenth at most).`, at));
  if (W.coverT > 200 && cover < .25) out.push(F('error', 'tactics', `The back line is in cover from foe archers only ${(100*cover).toFixed(0)}% of the time (a quarter at least).`, at));
  if (W.pocketT && pocket > 6) out.push(F('error', 'tactics', `The cleric keeps ${pocket.toFixed(1)} paces from the tank on average (her pocket is behind him).`, at));
  // the foes: formations, the answer to a held passage, flight by family
  if (!(A.screen > 0)) out.push(F('error', 'tactics', 'No foe archer or caster ever kept one of its own blades between itself and the heroes (formations, from Grade III).', at));
  if (doors.some(d => d.grade >= 3 && d.archers) && !(A.hang > 0)) out.push(F('error', 'tactics', 'Foe archers never hung back out of a held passage\'s lane (their answer to a held door).', at));
  if (!(A.flee > 0)) out.push(F('warn', 'tactics', 'No badly hurt beast broke off and circled back (flight by family) in these fights.', at));
  for (const b of new Set(A.bad || [])) out.push(F('error', 'tactics', `The ground: ${b} (${(A.bad || []).filter(x => x === b).length} times).`, at));
  out.push(F('info', 'tactics', `The ground: ${lineups.length} line-ups at Grades ${grades.join(', ')}, Careful with Hold the doorways and Steady, ${W.fights} fights: ${pulls.length} pulls and ${holds.length} passages held (${W.lineups.size} line-ups), ${W.heldT.toFixed(0)} s held, ${rg.length} regroups (${[...new Set(rg.map(r => r.why))].join(', ') || 'none'}); a friend standing in the firing lane ${(100*lane).toFixed(1)}%, the back line in cover ${(100*cover).toFixed(1)}%, the cleric ${pocket.toFixed(1)} paces from the tank; foes: ${A.screen || 0} ticks screened, ${A.hang || 0} ticks hanging back, ${A.flee || 0} flights.`, at));
  if (A0) globalThis.__IQ_TAC = Object.assign(A0, {plans: (A0.plans || 0) + (A.plans || 0)}); else delete globalThis.__IQ_TAC;
  return out;
}
/* timing and leaders (iq-m5-175, build 3 of 4): skills spent for a reason (stuns kept for the foe about to do harm, the
   big ones kept near a lair and spent in its fight, a mark then the heavy blow), heals and wards ahead of a telegraphed
   blow, a master's call followed by its servants (from Grade V, never on an ally), guards stepping into the tank's way,
   summonings by the back line inside their master's room; every calling and path; road fights and raids on the full plan
   with no stall; a party teamed up with the Company */
export async function timing({grades = [3, 5, 7], secs = 1500, lineups = LINEUPS} = {}){
  const out = [], RO = await imp('tools/realopts.mjs'), T = await imp(AT), RN = await imp('src/sim/run.js'), SK = await imp('src/sim/skills.js'), SC = await imp('src/sim/subclasses.js'), C = await imp('src/sim/classes.js'), SCN = await imp('src/sim/scene.js'), at = AT;
  const A0 = globalThis.__IQ_TAC; const A = globalThis.__IQ_TAC = {};
  const W = {servT: 0, servOn: 0, cast: {}, paths: new Set(), tele: 0, aided: 0, bossBig: 0, bossBigSpent: 0, afterHit: 0, aheadT: 0, betweenT: 0, between: 0, contracts: 0, gradeV: 0};
  const watch = (run, S, P) => {
    for (const e of run.events){ if (e.type === 'skill'){ const h = run.heroes.find(q => q.id === e.id); if (h) W.cast[h.cls] = (W.cast[h.cls] || 0) + 1; (W.lastCast || (W.lastCast = new Map())).set(run.seed + ':' + e.id + ':' + e.sid, run.t); }
      if ((e.type === 'mechhit' || e.type === 'bolt') && e.id != null){ W.tele++; for (const a of A.aheads || []) if (a.seed === run.seed && a.id === e.id && run.t - a.t >= 0 && run.t - a.t < T.TAC.ahead + 1.2){ W.aided++; a.hit = true; break; } } }
    const live = run.foes.filter(f => f.alive && f.aware && f.team === 1);
    /* (masters and lieutenants, as the plan keeps them for both, sim/tactics.js saveFor; masters alone came to 2 to 4 skills in 27 contracts, too few to read: iq-m5-227) */
    for (const K of live.filter(f => (f.boss || f.lt) && f.kit)) if (!K._seenBig){ K._seenBig = true; for (const h of run.heroes) for (const q of h.skills || []) if (T.bigSkill(q)){ W.bossBig++; const lc = W.lastCast && W.lastCast.get(run.seed + ':' + h.id + ':' + q.id); if (q.cdT > 0 && !(lc != null && lc >= (run.fightT0 || 0))) W.bossBigSpent++; } }      // (one cast in this very fight's opening is spent in its fight, as it should be: only one cast before it is still coming back)
    const MC = run.tac && run.tac.mcalls || {};
    for (const f of live){ if (f.kit || f.lt || f.taunt > 0) continue; const c = T.callFor(run, f); if (!c || run.t - c.t0 < 1 || !f.target || f.target.team !== 0) continue; W.servT++; if (f.target.id === c.on) W.servOn++; }
    for (const f of live) if (f.guardAt && f.guardFor != null){ const K = live.find(q => q.kit && q.room === f.room), Hh = run.heroes.find(h => h.id === f.guardFor); if (!K || !Hh) continue; W.betweenT++;
      const dx = K.x - Hh.x, dy = K.y - Hh.y, l = Math.hypot(dx, dy) || 1, u = ((f.x - Hh.x)*dx + (f.y - Hh.y)*dy)/(l*l); if (u > -.2 && u < 1.1 && Math.hypot(f.x - (Hh.x + dx*u), f.y - (Hh.y + dy*u)) < 1.3) W.between++; } };
  // and a line-up carrying its stuns and marks, as a player may set them on the hero page (the default four rarely carry
  // either: the rarest and the most used first, sim/skills.js loadout)
  const CHOSEN = [['knight', ['k_sunder']], ['ranger', ['r_mark', 'r_snare']], ['rogue', ['g_cheap', 'g_death']], ['bard', ['v_lull', 'v_discord']], ['cleric', []]];
  for (const gr of grades) for (let li = 0; li <= lineups.length; li++){ const ch = li === lineups.length, L = ch ? CHOSEN.map(c => c[0]) : lineups[li], site = RO.gradeSites(gr)[(li + gr) % RO.gradeSites(gr).length], seed = 6300 + gr*37 + li*13;
    const party = L.map((cls, i) => { const sub = (SC.SUBS_OF[cls] || [])[(li + i + gr) % 2] || null; if (sub) W.paths.add(cls + ':' + sub); return Object.assign({name: NAMES[i], cls, lv: Math.max(site.level, 12), sub}, ch && CHOSEN[i][1].length ? {loadout: CHOSEN[i][1]} : {}); });
    const o = Object.assign(RO.realOpts(site, seed, 3), {seed, party}); const {S} = await play(o, secs, watch); W.contracts++; if (gr >= 5) W.gradeV++;
    if (S.longest > 240) out.push(F('warn', 'tactics', `A fight ran ${S.longest.toFixed(0)} s without end (${L.join(', ')}, Grade ${gr}).`, at)); }
  // stuns kept for the foe about to do harm
  const st = A.stuns || {danger: 0, focus: 0}, stn = st.danger + st.focus, sd = st.danger/Math.max(1, stn);
  if (!stn) out.push(F('error', 'tactics', 'No stun or snare was cast in a hard fight by any line-up.', at));
  else if (sd < .45) out.push(F('error', 'tactics', `Stuns and snares in hard fights went on the foe about to do harm only ${(100*sd).toFixed(0)}% of the time (the rest held to their limit and spent on the focus; 45% at least).`, at));
  // the big skills: kept near a lair, spent in its fight, never held in a hard one
  if (!(A.save > 0)) out.push(F('error', 'tactics', 'The big skills were never kept back as a master\'s or lieutenant\'s door neared.', at));
  if (!(A.spent > 0)) out.push(F('error', 'tactics', 'No big skill was spent in a master\'s or lieutenant\'s fight.', at));
  const bs = W.bossBigSpent/Math.max(1, W.bossBig), bsLo = bs - 1.645*Math.sqrt(bs*(1 - bs)/Math.max(1, W.bossBig));      /* (the share's lower 90% bound: the keeping fails only when the sample clearly says more than a third; 11 of 30 read 37% and was luck, iq-m5-260) */
  if (W.bossBig >= 12 && bsLo > 1/3) out.push(F('error', 'tactics', `${(100*bs).toFixed(0)}% of the big skills (${W.bossBigSpent} of ${W.bossBig}) were still coming back when a master or lieutenant was met (a third at most: they are kept for it).`, at));
  else if (W.bossBig && W.bossBig < 12) out.push(F('info', 'tactics', `Only ${W.bossBig} big skills in hand when a master or lieutenant was met: too few to judge the keeping (12 at least).`, at));
  // a mark, then the heavy blow while it is on
  if (!(A.combo > 0)) out.push(F('error', 'tactics', 'No heavy blow ever went in on a foe laid open by a mark (skills combined).', at));
  // heals and wards ahead of a telegraphed blow
  const ah = A.aheads || [], hit = ah.filter(a => a.hit).length;
  if (!ah.length) out.push(F('error', 'tactics', 'No heal or ward went on ahead of a telegraphed blow.', at));
  // a master's call and its servants
  const mc = A.mcalls || [];
  if (W.gradeV && !mc.length) out.push(F('error', 'tactics', 'No master or lieutenant called a target at Grade V or deeper.', at));
  if (mc.some(c => c.grade < T.TAC.call.grade)) out.push(F('error', 'tactics', 'A master called a target below Grade V (the user\'s 4A: from Grade V).', at));
  if (mc.some(c => c.ally)) out.push(F('error', 'tactics', 'A master\'s call fell on someone outside the Company.', at));
  if (mc.some(c => c.tank)) out.push(F('error', 'tactics', 'A master called its servants onto the tank (it calls the soft).', at));
  const so = W.servOn/Math.max(1, W.servT); if (W.servT > 100 && so < .45) out.push(F('error', 'tactics', `While a master's call is on, its servants (not taunted) are on the called hero only ${(100*so).toFixed(0)}% of the time (45% at least).`, at));
  // the guards
  if (!(A.guard > 0)) out.push(F('error', 'tactics', 'No blade by a master or lieutenant ever stepped into the way of the hero coming for it.', at));
  const bw = W.between/Math.max(1, W.betweenT); if (W.betweenT > 60 && bw < .25) out.push(F('error', 'tactics', `A guard stands between its hero and its master only ${(100*bw).toFixed(0)}% of the time it guards (a quarter at least; once at blows the bodies spread round them).`, at));
  // summonings by the back line, inside their master's room
  const pl = A.places || []; if (!pl.length) out.push(F('error', 'tactics', 'No summoning rose by the back line (from Grade III).', at));
  for (const p of pl){ if (p.grade < T.TAC.place.grade) out.push(F('error', 'tactics', 'A summoning placed by the back line below Grade III.', at));
    if (p.want >= 0 && p.room !== p.want) out.push(F('error', 'tactics', 'A summoning rose outside its master\'s room.', at));
    if (p.d > 4.6) out.push(F('error', 'tactics', `A summoning meant for the back line rose ${p.d.toFixed(1)} paces from it.`, at)); }
  // every calling and path
  for (const c of C.CALLINGS) if (lineups.some(L => L.includes(c)) && !W.cast[c]) out.push(F('error', 'tactics', `The ${c} cast no skill in any fight the check played.`, at));
  for (const b of new Set(A.bad || [])) out.push(F('error', 'tactics', `Timing: ${b} (${(A.bad || []).filter(x => x === b).length} times).`, at));
  // road fights and raids on the full plan: no stall, the blades on the call
  const A1 = {}; globalThis.__IQ_TAC = A1; let scenes = 0, stuck = 0, sceneLost = 0, onCall = 0, mel = 0;
  for (const id of ['ambush', 'wolves', 'banditcamp', 'deserters', 'waylay']) for (const lv of [8, 40, 80]){ const Sx = SCN.SCENES[id]; if (!Sx) continue;
    const c = {luck: -1, branch: Sx.branches ? Sx.branches[0] : Sx.beats[0] ? 0 : null, grade: Math.min(8, 1 + Math.floor(lv/12)), cult: false};
    const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv}));
    const run = RN.newScene({seed: 77 + lv*5 + scenes, id, map: Sx.map, land: Sx.land || {terrain: 'farm', region: 'vellmarch'}, level: lv, party, luck: c.luck, branch: c.branch, grade: c.grade, foes: Sx.foes ? Sx.foes(c) : [], npcs: Sx.npcs ? Sx.npcs(c) : [], vars: Object.assign({hero: 'Wren', dest: 'Greywater', house: 'House Varrow', rival: 'The Gilded Horn'}, Sx.vars || {})});
    let n = 0; while (!run.result && n++ < 4000){ RN.sceneStep(run); const P = run.tac && run.tac.plan; if (!P || !run.inFight) continue;
      for (const h of run.heroes) if (!h.downed && ['paladin', 'berserker'].includes(h.cls) && h.target && h.target.alive && h.target.team === 1){ mel++; if (h.target.id === P.focus) onCall++; } }
    scenes++; if (!run.result || run.result.time >= 170) stuck++; if (run.result && run.result.lost) sceneLost++; }
  if (stuck) out.push(F('error', 'tactics', `${stuck} of ${scenes} road fights on the full plan ran to the scene's limit.`, at));
  if (mel > 200 && onCall/mel < .3) out.push(F('error', 'tactics', `On the road the blades are on the called foe only ${(100*onCall/mel).toFixed(0)}% of the time (the full plan: 30% at least).`, at));
  const { starterKit } = await imp('src/sim/items.js'), { rng } = await imp('src/sim/rng.js'), r = rng(9), kit = (c, lv) => starterKit(r, c, lv); let raids = 0, raidStuck = 0, raidPlans0 = A1.plans || 0;
  for (const seed of [303, 4049, 777]){ const vt = seed % 6, o = {seed, level: 30, rooms: {vault: vt, barracks: 1, yard: 1}, vt,
      defenders: [{name: 'Brann', cls: 'paladin', lv: 30, acumen: .74, traits: ['loyal'], post: 'guard', gear: kit('paladin', 30)}, {name: 'Ivo', cls: 'cleric', lv: 29, acumen: .7, traits: ['pious'], post: 'sleep', room: 'barracks', gear: kit('cleric', 29)},
        {name: 'Wren', cls: 'ranger', lv: 31, acumen: .78, traits: ['vigilant'], post: 'home', room: 'yard', gear: kit('ranger', 31)}],
      raiders: [{cls: 'knight', lv: 31}, {cls: 'mage', lv: 30}, {cls: 'cleric', lv: 29}, {cls: 'rogue', lv: 32}], rival: {name: 'Test', cols: ['#a00', '#ff0']}};
    const run = RN.resolveRaid(o); raids++; if (run.result.time >= 420) raidStuck++; }
  if (!((A1.plans || 0) - raidPlans0)) out.push(F('error', 'tactics', 'No fight plan was made for the hall\'s defenders in a raid on the full plan.', at));
  if (raidStuck) out.push(F('error', 'tactics', `${raidStuck} raid${raidStuck > 1 ? 's' : ''} on the full plan ran to the bells.`, at));
  // a party teamed up with the Company at Grade V: the plan holds, no call on them
  { globalThis.__IQ_TAC = A1; const site = RO.gradeSites(5)[0], seed = 919; const M = {temper: 'friendly', who: 'rival', id: 1, name: 'The Silver Keys', cols: ['#3a5a9a', '#e8d8a0'], n: 4, cls: ['knight', 'ranger', 'mage', 'cleric'], lv: site.level, siteLv: site.level, head: -.3, pace: 1};
    const o = Object.assign(RO.realOpts(site, seed, 2), {seed, party: ['paladin', 'ranger', 'mage', 'berserker'].map((c, i) => ({name: NAMES[i], cls: c, lv: site.level})), heard: new Set(), meet: M});
    const {run, S} = await play(o, 14000); if (S.longest > 240) out.push(F('warn', 'tactics', `A fight beside a teamed party at Grade V ran ${S.longest.toFixed(0)} s.`, at));
    if ((A1.mcalls || []).some(c => c.ally)) out.push(F('error', 'tactics', 'A master\'s call fell on a party teamed up with the Company.', at));
    for (const b of new Set(A1.bad || [])) out.push(F('error', 'tactics', `Timing beside another party: ${b}.`, at)); }
  out.push(F('info', 'tactics', `Timing and leaders: ${W.contracts} contracts (${lineups.length + 1} line-ups at Grades ${grades.join(', ')}, ${W.paths.size} paths): stuns in hard fights ${stn} (${(100*sd).toFixed(0)}% on danger); big skills kept ${A.save || 0} times near ${(A.savings || []).length} lairs, ${A.spent || 0} spent in a master's or lieutenant's fight, ${(100*bs).toFixed(0)}% (${W.bossBigSpent} of ${W.bossBig}) still coming back when a master or lieutenant was met; ${A.combo || 0} heavy blows on a marked foe, ${A.wait || 0} waits for a mark; ${ah.length} heals and wards ahead (${hit} met by the blow), ${W.aided} of ${W.tele} telegraphed blows met so; ${mc.length} masters' calls, servants on the called ${(100*so).toFixed(0)}%; ${A.guard || 0} guard ticks, between ${(100*bw).toFixed(0)}%; ${pl.length} summonings by the back line; ${scenes} road fights (${sceneLost} lost), blades on the call ${(100*onCall/Math.max(1, mel)).toFixed(0)}%; ${raids} raids.`, at));
  if (A0) globalThis.__IQ_TAC = Object.assign(A0, {plans: (A0.plans || 0) + (A.plans || 0)}); else delete globalThis.__IQ_TAC;
  return out;
}
/* nobody frozen, nobody left behind, a retreat only when the danger is plain (iq-m5-225; the user's points 15, 17 and 18
   of 11 Nov: "everyone sometimes freezes except one hero and the boss"; "heroes freeze while the rest move on"; "back out
   if they feel in imminent danger ... without feeling like a safety net"). Real contracts at level and four levels under:
   while a fight is on, all but one hero standing still and not acting for over 3 s (outside a cage, a cast, a camp or
   sleep) is a freeze (a bulwark held off by stepping back and circling, a held passage by shuffling: never stood still);
   a hero still for over 6 s alone is one too; a hero more than 12 tiles from the leader for 20 s outside a fight; every
   retreat called only with heroes down by the Charter, the rest badly hurt and the foes outweighing them; tries and
   successes counted and kept modest */
export async function freezes({grades = [2, 4, 6], n = 3, under = 6} = {}){
  const out = [], RO = await imp('tools/realopts.mjs'), T = await imp(AT), RN = await imp('src/sim/run.js'), at = AT;
  const A0 = globalThis.__IQ_TAC; const A = globalThis.__IQ_TAC = {};
  const W = {fightT: 0, group: 0, single: 0, strag: 0, contracts: 0, under: 0, wonAt: 0, wonUnder: 0, groupWhy: {}, singleWhy: {}, blind: 0, blindWhy: {}};
  const CL = (await imp('src/sim/classes.js')).CLASSES, PA = await imp('src/sim/path.js');
  const one = async (site, seed, party, tag, guild) => { const o = Object.assign(RO.realOpts(site, seed, 2), {seed, party}, guild ? {guild} : {}); const run = RN.newRun(o), st = new Map(), bl = new Map(); let sg = 0; const s0 = (A.stairs || []).length, r0 = (A.retreats || []).length;
    while (!run.result && run.t < 12000){ RN.step(run);
      const H = run.heroes.filter(h => h.alive && !h.downed && !h.caged && !h.asleep), Lh = run.leaderRef;
      if (!run.inFight && !run.busy && Lh){ sg = H.some(h => Math.hypot(h.x - Lh.x, h.y - Lh.y) > 12) ? sg + .05 : 0; if (sg > 20 && sg < 20.06) W.strag++; }
      if (!run.inFight || run.state !== 'run'){ st.clear(); bl.clear(); continue; } W.fightT += .05;
      // (iq-m5-324b, the user's screenshot: the mage stood in a passage out of sight while the others fought a master) a
      // bow or a spell that can neither see nor reach any foe in the fight for more than a moment is sitting it out
      for (const h of H){ if (((CL[h.cls] || {}).range || 1) <= 2.5){ bl.delete(h.id); continue; }
        const F0 = run.foes.filter(f => f.alive && f.aware && f.kind !== 'cage' && !f.hidden && H.some(o => o !== h && Math.hypot(o.x - f.x, o.y - f.y) < 2.2) && Math.hypot(f.x - h.x, f.y - h.y) < 14);      // (the foes the others are at blows with, close by)
        const sees = !F0.length || F0.some(f => PA.los(run.d, h.x, h.y, f.x, f.y)) || run.foes.some(f => f.alive && Math.hypot(f.x - h.x, f.y - h.y) < 1.6) || (h.target && h.target.alive && h.target.team !== 0 && Math.hypot(h.target.x - h.x, h.target.y - h.y) < 14 && PA.los(run.d, h.x, h.y, h.target.x, h.target.y));      /* (a bow or a spell shooting its own foe, one that came for it away from the others, is in the fight, not sitting it out, iq-m5-405) */
        if (sees){ bl.delete(h.id); continue; } const t0 = bl.get(h.id) ?? run.t; bl.set(h.id, t0);
        if (run.t - t0 > 8 && !bl.get('x' + h.id)){ bl.set('x' + h.id, 1); W.blind++; const k = h.cls + (run.tac && run.tac.plan && run.tac.plan.held ? ' held' : '') + (F0.some(f => f.kit || f.boss || f.lt) ? ' master' : ''); W.blindWhy[k] = (W.blindWhy[k] || 0) + 1; } }      /* (once the contract is won or lost the fight is over: the party stands through the closing beat while inFight is still set, which read as a freeze, main's ten too, 14 Nov) */
      const act = new Set(run.events.filter(e => ['swing', 'skill', 'heal', 'taunt', 'ward', 'interrupt', 'bash', 'fiend', 'song'].includes(e.type)).map(e => e.id ?? e.src));
      for (const h of run.heroes) if (!H.includes(h)){ st.delete(h.id); bl.delete(h.id); }      /* (caged, down or asleep has its own reason: the idle clock starts again when they are back, never counting the cage; iq-m5-327) */
      for (const h of H){ let r = st.get(h.id); if (!r){ r = {x: h.x, y: h.y, t: run.t, a: run.t}; st.set(h.id, r); }
        if (Math.hypot(h.x - r.x, h.y - r.y) > .04){ r.x = h.x; r.y = h.y; r.t = run.t; } if (h.anim.atk > 0 || h.anim.cast > 0 || act.has(h.id) || h.leap) r.a = run.t;
        const still = run.t - Math.max(r.t, r.a); if (still > 6 && !r.lg){ r.lg = true; W.single++; const k = h.cls + (run.foes.some(f => f.alive && f.mode === 'bulwark') ? ' bulwark' : '') + (run.tac && run.tac.plan && run.tac.plan.held ? ' held' : ''); W.singleWhy[k] = (W.singleWhy[k] || 0) + 1; } if (still < .1) r.lg = false; }
      const stillH = H.filter(h => { const r = st.get(h.id); return r && run.t - Math.max(r.t, r.a) > 3; });
      if (H.length >= 3 && stillH.length >= H.length - 1){ if (!run._gf){ run._gf = true; W.group++; const k = (run.foes.some(f => f.alive && f.mode === 'bulwark') ? 'bulwark ' : '') + stillH.map(h => h.cls).join(','); W.groupWhy[k] = (W.groupWhy[k] || 0) + 1; } } else run._gf = false; }
    for (const x of (A.stairs || []).slice(s0)){ x.tag = tag; } for (const x of (A.retreats || []).slice(r0)){ x.tag = tag; } if (run.result && run.result.stairBack) W[tag === 'under' ? 'stairUnder' : 'stairAt'] = (W[tag === 'under' ? 'stairUnder' : 'stairAt'] || 0) + 1;
    W.contracts++; if (tag === 'under') W.under++; if (run.result && run.result.won) W[tag === 'under' ? 'wonUnder' : 'wonAt']++; };
  for (const gr of grades) for (let s = 1; s <= n; s++){ const pool = RO.gradeSites(gr), site = pool[s % pool.length];
    await one(site, s*7919 + gr*13 + 11, LINEUPS[0].map((cls, i) => ({name: NAMES[i], cls, lv: site.level})), 'at'); }
  // the Charter's "Hold the doorways" (the user's screenshot): a doorway held never leaves a bow or a spell out of the fight
  for (const gr of grades) for (let s = 1; s <= Math.max(1, n - 1); s++){ const pool = RO.gradeSites(gr), site = pool[(s + 1) % pool.length];
    await one(site, s*6151 + gr*29 + 5, LINEUPS[0].map((cls, i) => ({name: NAMES[i], cls, lv: site.level})), 'doors', {charter: {edicts: ['doors'], temperament: 'Careful'}}); }
  for (let s = 1; s <= under; s++){ const gr = 2 + (s % 2), pool = RO.gradeSites(gr), site = pool[s % pool.length];
    await one(site, s*1543 + gr*17, ['paladin', 'ranger', 'berserker'].map((cls, i) => ({name: NAMES[i], cls, lv: Math.max(1, site.level - 4)})), 'under'); }
  const perMin = W.group/Math.max(1, W.fightT/60);
  if (W.group > 2 && perMin > .1) out.push(F('error', 'tactics', `Everyone but one hero stood frozen in a fight ${W.group} times (${perMin.toFixed(2)} a fight-minute; ${Object.entries(W.groupWhy).map(([k, v]) => k + ' ' + v).join('; ')}).`, at));
  if (W.single > 6*Math.max(1, W.contracts/15)) out.push(      /* (six in the fifteen contracts this was set for; iq-m5-324b added the Charter's doorways, so it is read as a rate) */F('error', 'tactics', `A hero stood still and idle over 6 s in a fight ${W.single} times (${Object.entries(W.singleWhy).map(([k, v]) => k + ' ' + v).join('; ')}).`, at));
  if (W.blind > Math.max(3, W.contracts/5)) out.push(      /* (rare at most: about one contract in five; 21 to 24 in 21 contracts before iq-m5-324b, 3 to 4 since) */F('error', 'tactics', `A bow or a spell could neither see nor reach a foe in the fight for over 8 s ${W.blind} times (${Object.entries(W.blindWhy).map(([k, v]) => k + ' ' + v).join('; ')}).`, at));
  if (W.strag) out.push(F('error', 'tactics', `A hero was left more than 12 tiles behind the leader for over 20 s ${W.strag} times.`, at));
  const R = A.retreats || [];
  for (const r of R){ if (r.down < r.need || r.hp > RN.BACKOUT.hp + 1e-9 || r.w < (RN.BACKOUT.weight[r.temper] || 1.5) - 1e-9) out.push(F('error', 'tactics', `A retreat called without the danger being plain (${r.down} of ${r.n} down, the rest at ${(100*r.hp).toFixed(0)}%, the foes ${r.w.toFixed(2)} of the party's weight).`, at)); }
  const okAt = R.filter(r => r.ok).length, tries = R.length;
  // kept modest at level and under-levelled alike: a quarter of the contracts at most at level, half four levels under
  // with a hero short (they are meant to be in real danger there), counted by contracts, not by tries
  const cAt = new Set(R.filter(r => r.tag !== 'under').map(r => r.seed)).size, cUn = new Set(R.filter(r => r.tag === 'under').map(r => r.seed)).size;
  if (cAt > Math.max(2, .25*(W.contracts - W.under))) out.push(F('error', 'tactics', `Retreats called in ${cAt} of ${W.contracts - W.under} contracts at level: a safety net, not a last resort.`, at));
  if (cUn > Math.max(2, .5*W.under)) out.push(F('error', 'tactics', `Retreats called in ${cUn} of ${W.under} contracts four levels under: a safety net, not a last resort.`, at));
  if (tries >= 4 && okAt/tries > .75) out.push(F('error', 'tactics', `Retreats get clear ${okAt} times of ${tries}: too sure a way out (the danger must stay real).`, at));
  // the read at each stair down: only far under the Charter's bar, rare at level, never a safety net
  const SR = A.stairs || [], turned = SR.filter(x => x.turn);
  for (const x of turned) if (!(x.read < x.bar*RN.STAIR.far + 1e-9)) out.push(F('error', 'tactics', `The party turned back at a stair with the read ${(100*x.read).toFixed(0)}% against a bar of ${(100*x.bar).toFixed(0)}% (only far under it).`, at));
  const atN = W.contracts - W.under, sAt = W.stairAt || 0, sUn = W.stairUnder || 0;
  if (sAt > Math.max(1, .1*atN)) out.push(F('error', 'tactics', `Parties at their level turned back at a stair in ${sAt} of ${atN} contracts (rare at level: the floor below must be clearly beyond them).`, at));
  if (sAt + sUn + cAt + cUn > Math.max(2, .35*W.contracts)) out.push(F('error', 'tactics', `Turned back or backed out in ${sAt + sUn + tries} of ${W.contracts} contracts: a safety net, not a last resort.`, at));
  W.stairNote = `${SR.length} stair reads, turned back ${sAt} at level and ${sUn} under`;
  for (const b of new Set(A.bad || [])) out.push(F('error', 'tactics', `Fights: ${b}.`, at));
  out.push(F('info', 'tactics', `Freezes and retreats: ${W.contracts} contracts (${W.contracts - W.under} at level, Grades ${grades.join(', ')}; ${W.under} four levels under with three heroes), ${(W.fightT/60).toFixed(0)} fight-minutes: ${W.group} group freezes, ${W.single} heroes idle over 6 s, ${W.strag} left behind; wins ${W.wonAt} at level and ${W.wonUnder} under; retreats tried ${tries} (in ${cAt} contracts at level and ${cUn} under), got clear ${okAt}; ${W.stairNote}.`, at));
  if (A0) globalThis.__IQ_TAC = Object.assign(A0, {plans: (A0.plans || 0) + (A.plans || 0)}); else delete globalThis.__IQ_TAC;
  return out;
}
/* fights of several parties: a party teamed up with the Company, a rival's brawlers, a road scene, a raid on the hall */
export async function several(){
  const out = [], RO = await imp('tools/realopts.mjs'), RN = await imp('src/sim/run.js'), SC = await imp('src/sim/scene.js'), inLane = await lane(), at = AT;
  const A = globalThis.__IQ_TAC = globalThis.__IQ_TAC || {}; let team = 0, teamOn = 0, laneT = 0, laneIn = 0, vsAlly = 0, brawls = 0;
  for (const [gr, temper, cls] of [[1, 'friendly', ['knight', 'ranger', 'mage', 'cleric']], [4, 'friendly', ['ranger', 'rogue']], [1, 'needy', ['ranger', 'warlock']], [4, 'needy', ['knight', 'ranger', 'mage', 'cleric']]]){
    const site = RO.gradeSites(gr)[0], seed = 900 + gr*41 + cls.length;
    const M = {temper, who: cls.length > 2 ? 'rival' : 'hunter', id: cls.length > 2 ? 1 : null, name: cls.length > 2 ? 'The Silver Keys' : 'Corvin Ash', cols: cls.length > 2 ? ['#3a5a9a', '#e8d8a0'] : null, n: cls.length, cls, lv: site.level, siteLv: site.level, head: -.3, pace: 1};
    const o = Object.assign(RO.realOpts(site, seed, 1), {seed, party: ['paladin', 'ranger', 'mage', 'berserker'].map((c, i) => ({name: NAMES[i], cls: c, lv: site.level})), heard: new Set(), meet: M});
    const {run, S} = await play(o, 14000, (run, S, P) => { const Md = run.meet && run.meet.mode; if (!Md || Md.k !== 'team') return;
      for (const s of run.strangers || []){ if (!s.alive || s.downed) continue; team++; }
      for (const f of run.foes) if (f.alive && f.vsAlly) vsAlly++;
      for (const h of run.heroes){ if (h.downed || !h.alive || !['ranger', 'mage', 'warlock', 'bard'].includes(h.cls) || !h.target || !h.target.alive) continue; laneT++; if (inLane(h, h.target, (run.strangers || []).filter(s => s.alive && !s.downed && !run.foes.some(f => f.alive && f.team === 1 && Math.hypot(s.x - f.x, s.y - f.y) < 1.8)))) laneIn++; } });      // (one of theirs at a foe with a blade is in the thick of it, wherever the line runs: only those free to stand aside count)
    if (!run.result) out.push(F('warn', 'tactics', `A contract with ${temper} others at Grade ${gr} did not end.`, at));
    if (S.longest > 240) out.push(F('warn', 'tactics', `A fight beside another party ran ${S.longest.toFixed(0)} s without end (Grade ${gr}, ${temper}).`, at)); }
  if (laneT && laneIn/laneT > .12) out.push(F('error', 'tactics', `Another party fighting beside the Company, free to stand aside, stands in its firing lanes ${(100*laneIn/laneT).toFixed(0)}% of the time (12% at most).`, at));
  // a rival's brawlers fight to their own plan
  { const site = RO.gradeSites(2)[0], seed = 1777; const M = {temper: 'cutthroat', who: 'rival', id: 1, name: 'The Silver Keys', cols: ['#3a5a9a', '#e8d8a0'], n: 4, cls: ['knight', 'ranger', 'mage', 'cleric'], lv: site.level, siteLv: site.level, head: -.3, pace: 1};
    const o = Object.assign(RO.realOpts(site, seed, 1), {seed, party: ['paladin', 'ranger', 'mage', 'berserker'].map((c, i) => ({name: NAMES[i], cls: c, lv: site.level})), heard: new Set(), meet: M});
    const {run, S} = await play(o, 14000, run => { if (run.foes.some(f => f.alive && f.meetOf != null)) brawls++; });
    if (S.longest > 240) out.push(F('warn', 'tactics', `A brawl with a rival's party ran ${S.longest.toFixed(0)} s without end.`, at)); }
  // road scenes with a fight
  const p0 = A.plans || 0; let scenes = 0, stuck = 0;
  for (const id of ['ambush', 'wolves', 'banditcamp', 'deserters', 'waylay']) for (const lv of [8, 40]){ const Sx = SC.SCENES[id]; if (!Sx) continue;
    const c = {luck: -1, branch: Sx.branches ? Sx.branches[0] : Sx.beats[0] ? 0 : null, grade: Math.min(8, 1 + Math.floor(lv/12)), cult: false};
    const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ['Ivo', 'cleric']].map(([name, cls]) => ({name, cls, lv}));
    const run = RN.resolveScene({seed: 31 + lv*7 + scenes, id, map: Sx.map, land: Sx.land || {terrain: 'farm', region: 'vellmarch'}, level: lv, party, luck: c.luck, branch: c.branch, grade: c.grade, foes: Sx.foes ? Sx.foes(c) : [], npcs: Sx.npcs ? Sx.npcs(c) : [], vars: Object.assign({hero: 'Wren', dest: 'Greywater', house: 'House Varrow', rival: 'The Gilded Horn'}, Sx.vars || {})});
    scenes++; if (run.result.time >= 170) stuck++; }
  if (stuck) out.push(F('error', 'tactics', `${stuck} of ${scenes} road fights ran to the scene's limit.`, at));
  const pScenes = (A.plans || 0) - p0; if (!pScenes) out.push(F('error', 'tactics', 'No fight plan was made in the road scenes\' fights.', at));
  // a raid on the hall: the defenders plan, the raiders' archers and casters go for the soft
  const { starterKit } = await imp('src/sim/items.js'), { rng } = await imp('src/sim/rng.js'), r = rng(5), kit = (c, lv) => starterKit(r, c, lv); const p1 = A.plans || 0; let raids = 0, raidStuck = 0;
  for (const seed of [101, 2027]){ const vt = seed % 6, o = {seed, level: 20, rooms: {vault: vt, barracks: 1, yard: 1}, vt,
      defenders: [{name: 'Brann', cls: 'knight', lv: 20, acumen: .74, traits: ['loyal'], post: 'guard', gear: kit('knight', 20)}, {name: 'Brynja', cls: 'cleric', lv: 19, acumen: .7, traits: ['pious'], post: 'sleep', room: 'barracks', gear: kit('cleric', 19)},
        {name: 'Wren', cls: 'ranger', lv: 21, acumen: .78, traits: ['vigilant'], post: 'home', room: 'yard', gear: kit('ranger', 21)}],
      raiders: [{cls: 'knight', lv: 21}, {cls: 'mage', lv: 20}, {cls: 'cleric', lv: 19}, {cls: 'ranger', lv: 22}], rival: {name: 'Test', cols: ['#a00', '#ff0']}};
    const run = RN.resolveRaid(o); raids++; if (run.result.time >= 420) raidStuck++; }
  if (!((A.plans || 0) - p1)) out.push(F('error', 'tactics', 'No fight plan was made for the hall\'s defenders in a raid.', at));
  if (raidStuck) out.push(F('error', 'tactics', `${raidStuck} raid${raidStuck > 1 ? 's' : ''} ran to the bells.`, at));
  out.push(F('info', 'tactics', `Several parties: ${team} ally-ticks teamed up, ${vsAlly} foe-ticks on the allies (the foes reckon with them), the Company's lanes blocked by an ally ${(100*laneIn/Math.max(1, laneT)).toFixed(1)}% of ${laneT} shooting ticks; a rival's brawl ${brawls ? 'fought' : 'not met'}; ${scenes} road fights, ${pScenes} plans; ${raids} raids planned for.`, at));
  if (!vsAlly && team) out.push(F('warn', 'tactics', 'The foes never turned on a party teamed up with the Company.', at));
  return out;
}

if (process.argv[1] && process.argv[1].endsWith('tactics.mjs')){ const w = process.argv[2] || 'data';
  const r = w === 'data' ? await data() : w === 'several' ? await several() : w === 'ground' ? await ground() : w === 'freezes' ? await freezes(process.argv[3] === 'quick' ? {grades: [5], n: 2, under: 3} : {}) : w === 'timing' ? await timing(process.argv[3] === 'quick' ? {grades: [5], secs: 900, lineups: [LINEUPS[0], LINEUPS[1], LINEUPS[3], LINEUPS[7]]} : {}) : await live();
  for (const f of r) console.log(f.sev.toUpperCase().padEnd(5), f.text); console.log(r.filter(f => f.sev === 'error').length ? 'tactics: FAIL' : 'tactics: pass'); }
