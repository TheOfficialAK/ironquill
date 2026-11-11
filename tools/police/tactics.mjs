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
  const hud = fs.readFileSync(new URL('../../src/view/hud.js', import.meta.url), 'utf8');
  for (const [id, nm] of [['doors', 'Hold the doorways'], ['casters', 'Casters first']]){
    if (!hud.includes(`['${id}', '${nm}'`)) out.push(F('error', 'tactics', `The edict "${nm}" is not on the Charter's EDICTS.`, 'src/view/hud.js'));
    const t = TI.tipOf('edict:' + id); if (!t || !t.how || !t.what) out.push(F('error', 'tactics', `The edict "${nm}" has no tip with a HOW.`, 'src/view/tips.js')); }
  { const t = TI.tipOf('tacMark'); if (!t || !t.how) out.push(F('error', 'tactics', 'The focus mark has no tip with a HOW.', 'src/view/tips.js')); }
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
export async function live({grades = [2, 5], secs = 420} = {}){
  const out = [], RL = await imp('src/sim/realm.js'), RO = await imp('tools/realopts.mjs'), SC = await imp('src/sim/subclasses.js'), at = AT;
  const A = globalThis.__IQ_TAC = {}; const paths = new Set(), callings = new Set(); let att = 0, onF = 0, plans = 0, swLive = 0, longest = 0;
  // the line-ups, at a low and a high grade, each hero on a path (alternating, so both paths of every calling are played)
  for (const gr of grades){ const site = RO.gradeSites(gr)[1] || RO.gradeSites(gr)[0];
    LINEUPS.forEach((L, li) => { L.forEach(c => callings.add(c)); });
    for (let li = 0; li < LINEUPS.length; li++){ const L = LINEUPS[li], seed = 4100 + gr*31 + li*7, lv = Math.max(site.level, 12);
      const party = L.map((cls, i) => { const sub = (SC.SUBS_OF[cls] || [])[(li + i + gr) % 2] || null; if (sub) paths.add(cls + ':' + sub); return {name: NAMES[i], cls, lv, sub}; });
      const o = Object.assign(RO.realOpts(site, seed, 1), {seed, party}); const {S} = await play(o, secs);
      att += S.att; onF += S.onFocus; plans += S.plans; swLive += S.swLive; longest = Math.max(longest, S.longest);
      if (!S.plans) out.push(F('error', 'tactics', `No fight plan was made for ${L.join(', ')} at Grade ${gr} in ${secs} s of play.`, at));
      if (S.longest > 240) out.push(F('warn', 'tactics', `A fight ran ${S.longest.toFixed(0)} s without end for ${L.join(', ')} at Grade ${gr}.`, at)); } }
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
  delete globalThis.__IQ_TAC;
  return out;
}
/* the ground (iq-m5-171, build 2 of 4): doorways and pulls, firing lanes and cover, the healer's pocket, the regroup, the
   foes' formations and their answer to a held passage, flight by family. Line-ups under a Careful Charter with "Hold the
   doorways" (pulls when a room is a little crowded) and under the default Steady one, at Grades III and V */
export async function ground({grades = [3, 5], secs = 900} = {}){
  const out = [], RO = await imp('tools/realopts.mjs'), T = await imp(AT), P0 = await imp('src/sim/path.js'), C = await imp('src/sim/classes.js'), at = AT, inLane = T.inLane;
  const A0 = globalThis.__IQ_TAC; const A = globalThis.__IQ_TAC = {};
  const W = {heldT: 0, alone: 0, aloneLong: 0, overLong: 0, rgFloor: 0, lane: 0, laneT: 0, cover: 0, coverT: 0, pocket: 0, pocketT: 0, held: new Set(), lineups: new Set(), rgSeen: new Set(), fights: 0};
  const lineups = [LINEUPS[0], LINEUPS[1], LINEUPS[3], LINEUPS[7]];      // the founders, no tank, five, six with nobody at the front
  for (const gr of grades) for (const [li, L] of lineups.entries()) for (const temper of ['Careful', 'Steady']){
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
    if (!rule || !(d.foes - d.n >= rule[0] || d.archers >= rule[1])) out.push(F('error', 'tactics', `A pull into a passage for a room that was neither crowded nor full of archers (${d.foes} foes, ${d.archers} archers, ${d.n} heroes, ${d.temper}${d.doors ? ', Hold the doorways' : ''}).`, at));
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
  const r = w === 'data' ? await data() : w === 'several' ? await several() : w === 'ground' ? await ground() : await live();
  for (const f of r) console.log(f.sev.toUpperCase().padEnd(5), f.text); console.log(r.filter(f => f.sev === 'error').length ? 'tactics: FAIL' : 'tactics: pass'); }
