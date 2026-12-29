/* Calmer numbers (iq-m5-287; the user, 13 Nov: battles looked sped up, "digits flying nonstop"). The fight's own pace is
   unchanged: only how its numbers are drawn.
   - Hits landing on one target close together (within NUMS.merge of the last, a number never gathering for longer than
     NUMS.span) add into the number already rising over it, which grows and stays a little longer, instead of a new
     number each blow; heals the same (a party's heal on friends standing close summed into one, as before), and life
     drawn back by its look (view/skillfx.js).
   - Each number by its weight against the target's health: a small hit (under NUMS.small of it) faint and quickly gone,
     an ordinary one as ever, a big one (NUMS.big of it or more), a critical blow and a skill's blow drawn twice the size
     and kept longer (NUMS.life).
   - Never a 0: a blow the target is immune to reads IMMUNE, one a rogue slips reads DODGED, one blocked to nothing BLOCK,
     each once a moment over a target (NUMS.word); a blow a ward soaks up whole shows nothing; a number is never less
     than 1. (The word IMMUNE was written for it long ago but never reached: its 0 was drawn first.)
   - At most NUMS.cap numbers in the air: past it the faintest and oldest give way.
   Every colour keeps its meaning (world.js draws them: red on the Company, white on foes, gold on a critical blow, green
   for healing, life drawn back in its own look's colour). The sim and its events are never touched. View only.
   Fights with weight (iq-m5-342, the user's 16A): a number is drawn only for a big hit, a critical blow, a skill's blow
   or a kill; every other blow lands as its flash, spark and recoil alone (view/weight.js). A quiet number is still kept
   and summed (m.quiet): a flurry of small blows that adds up to a big hit, or ends in a kill, is drawn then. */
export const NUMS = {merge: .45, span: 1.1, small: .05, big: .15, cap: 8, word: .7, life: {small: .55, normal: .85, big: 1.2}, jitter: 12, skillNear: 2.5, skillFor: .6,
  /* a raid of squads: whatever lands on one person within a moment is one number, small or large by what it adds up to */
  raid: {merge: 1, span: 2.4, word: 3, cap: 3}};
export const squadRaid = run => !!(run && (run.siege || run).raid && (run.siege || run).raid.cap);
const N_ = run => squadRaid(run) ? NUMS.raid : NUMS;

/* the one hit: its target by where it landed (the event says where, not who: the nearest of its side within a pace) */
export function unitAt(run, e){
  const L = e.team === 0 ? run.heroes : e.team === 1 ? run.foes : (run.heroes || []).concat(run.foes || []); if (!L) return null;
  let best = null, bd = .9; for (const u of L){ const d = Math.abs(u.x - e.x) + Math.abs(u.y - e.y); if (d < bd){ bd = d; best = u; } } return best; }
/* a number's weight: small, normal or big, by how much of the target's health it took (raw sim units), a critical blow
   or a skill's blow always big */
export function tierOf(raw, maxHp, crit, skill){
  if (crit || skill) return 'big'; if (!(maxHp > 0)) return 'normal'; const f = raw/maxHp;
  return f >= NUMS.big ? 'big' : f < NUMS.small ? 'small' : 'normal'; }
/* how a number is drawn: its scale (whole pixels) and how strongly (a small hit fainter) */
export function numLook(n){ return n.tier === 'big' ? {sc: 2, a: 1} : n.tier === 'small' ? {sc: 1, a: .72} : {sc: 1, a: 1}; }
const lifeOf = tier => NUMS.life[tier] || NUMS.life.normal;
const isNum = m => m.dmg || m.heal;
/* a blow's number shown at all: a big hit, a critical blow (big by tierOf), a skill's (big), or a kill */
export const shownBlow = m => !!(m.kill || m.crit || m.tier === 'big');
/* the cap: the faintest and oldest give way first (a cast's name, a word, a roll are never pushed out) */
export function capNums(nums, cap = NUMS.cap){
  let k = nums.filter(isNum).length; if (k <= cap) return;
  const rank = m => (m.quiet ? -1 : m.tier === 'small' ? 0 : m.tier === 'big' ? 2 : 1);
  const order = nums.filter(isNum).sort((a, b) => rank(a) - rank(b) || b.t - a.t);
  for (const m of order){ if (k <= cap) break; const i = nums.indexOf(m); if (i >= 0){ nums.splice(i, 1); k--; } } }
/* a number's height over its fighter's head as it rises, in world px (view/world.js draws it by this) */
export const riseOf = m => (m.dmg || m.heal ? (m.t < .8 ? m.t : .8 + (m.t - .8)*.35) : m.t)*26 + (m.dy || 0);
/* a new number or word where another is still rising (iq-m5-290: a heal and a BLOCK over one hero were drawn one over the
   other) takes the nearest free place by its own fighter: its own line, else one a line or so lower, never under STACK.low
   (its fighter's chest), else a step to its right or left. (Alastair, 23 Dec: in a big raid they stood far below the
   fighters. Each had started a line under the lowest one near it with no end to it, so a crowd's blows handed the line on
   from fighter to fighter: up to 833 px down.) Whatever still meets is lifted apart as it is drawn (world.js drawLabels) */
export const STACK = {step: 11, big: 20, low: -24, side: 40};
const halfW = m => (String(m.n).length*5 + 2)*numLook(m).sc/2;
export function stackUp(nums, m){
  const X = o => (o.x - o.y)*16 + (o.dx || 0), Y = o => (o.x + o.y)*8 - riseOf(o), x0 = m.dx || 0, y0 = m.dy || 0, wide = halfW(m);
  const near = nums.filter(o => o !== m && !o.quiet && (o.dmg || o.heal || o.wordOf));      /* (numbers and words only: a cast's name keeps its own place above) */
  const gap = o => o.tier === 'big' || m.tier === 'big' ? STACK.big : STACK.step, hit = () => near.find(o => Math.abs(X(o) - X(m)) < halfW(o) + wide && Math.abs(Y(o) - Y(m)) < gap(o));
  for (let i = 0, d = 0; Math.abs(d) <= STACK.side; i++, d = (i % 2 ? 1 : -1)*Math.ceil(i/2)*(wide*2 + 2)){ m.dx = x0 + d; m.dy = y0;
    for (let o; (o = hit());){ m.dy -= gap(o) - (Y(m) - Y(o)) + .01; if (m.dy < STACK.low) break; }
    if (m.dy >= STACK.low) return m; }
  m.dx = x0; m.dy = y0; return m; }
/* a word over a target (IMMUNE, DODGED, BLOCK), once a moment there; BLOCK keeps its side's colour as before (team) */
function wordAt(nums, e, u, text, team, W = NUMS){
  if (nums.some(m => m.wordOf === text && (u ? m.uid === u.id : Math.abs(m.x - e.x) + Math.abs(m.y - e.y) < .9) && m.t < Math.min(W.word, 1.2)) || u && (WORDED.get(u) || -99) > e.at - W.word) return; if (u) WORDED.set(u, e.at);
  nums.push(stackUp(nums, {x: e.x, y: e.y, t: 0, n: text, blocked: true, wordOf: text, team, uid: u ? u.id : null, dx: (Math.random() - .5)*8, dy: 4})); }
/* a 'dmg' event into the world's numbers (view/world.js ingest); skill: the blow lands where a skill was just cast */
const WORDED = new WeakMap();
export function dmgNum(nums, e, run, skill, kill){ const W = N_(run); if (W !== NUMS) skill = false; e.at = run.t;
  const u = unitAt(run, e);
  if (W !== NUMS && !(e.n > 0 && !e.blocked)) return;      /* (in a crowd a blow turned aside is seen in the shield and the step back, not read) */
  if (e.immune) return wordAt(nums, e, u, 'IMMUNE', undefined, W);
  if (e.image) return wordAt(nums, e, u, 'DODGED', undefined, W);
  if (!(e.n > 0)) return e.blocked ? wordAt(nums, e, u, 'BLOCK', e.team, W) : undefined;      // (soaked up whole by a ward: nothing to show)
  if (e.blocked) return wordAt(nums, e, u, 'BLOCK', e.team, W);      // (a blocked blow has always read BLOCK, not its number)
  const v = e.n*(run.ns || 1), max = u ? u.maxHp : 0;
  const q = u ? nums.find(m => m.dmg && m.uid === u.id && m.team === e.team && m.t - m.lastT < W.merge && m.t < W.span) : null;
  if (q){ q.raw += e.n; q.sum += v; q.n = Math.max(1, Math.round(q.sum)); q.crit = q.crit || !!e.crit && (W === NUMS || e.n >= max*NUMS.small); q.skill = q.skill || !!skill; q.tier = tierOf(q.raw, max, q.crit, q.skill); q.kill = q.kill || !!kill; q.lastT = q.t; q.life = Math.max(q.life, q.t + lifeOf(q.tier)); if (q.quiet && shownBlow(q)){ q.quiet = false; q.t = Math.min(q.t, .1); q.lastT = q.t; q.life = q.t + lifeOf(q.tier); stackUp(nums, q); } return q; }
  const crit = !!e.crit && (W === NUMS || e.n >= max*NUMS.small), tier = tierOf(e.n, max, crit, skill), m = {x: e.x, y: e.y, t: 0, lastT: 0, n: Math.max(1, Math.round(v)), raw: e.n, sum: v, dmg: true, crit, skill: !!skill, team: e.team, kind: e.kind, tier,
    uid: u ? u.id : null, id: u ? u.id : undefined, foe: e.team === 1, follow: !!u, dx: (Math.random() - .5)*NUMS.jitter, dy: Math.random()*6, life: lifeOf(tier), kill: !!kill};
  m.quiet = !shownBlow(m); nums.push(stackUp(nums, m)); capNums(nums, W.cap); return m; }
/* a heal into the numbers (view/foefx.js foeIngest): the same target, or friends standing close, summed while it rises */
export function healNum(nums, e, run, o){
  const v = e.n*(run.ns || 1); if (!(v >= .5)) return null;      // (never a +0)
  const tgt = (o.foe ? run.foes : run.heroes).find(h => h.id === e.id) || null, max = tgt ? tgt.maxHp : 0;
  const q = nums.find(m => m.heal && !m.leech && !!m.foeHeal === !!o.foe && m.t - (m.lastT || 0) < N_(run).merge && m.t < N_(run).span && (m.hid === e.id || Math.abs(m.x - e.x) + Math.abs(m.y - e.y) < 1.5));
  if (q){ q.raw = (q.raw || 0) + e.n; q.sum += v; q.n = '+' + Math.max(1, Math.round(q.sum)); q.tier = tierOf(q.raw, max, false, false); q.lastT = q.t; q.life = Math.max(q.life || NUMS.life.normal, q.t + lifeOf(q.tier)); return q; }
  const tier = tierOf(e.n, max, false, false), m = {x: e.x, y: e.y, t: 0, lastT: 0, n: '+' + Math.max(1, Math.round(v)), sum: v, raw: e.n, heal: true, hid: e.id, foeHeal: !!o.foe, col: o.col, dx: 0, dy: o.dy || 0, tier, life: lifeOf(tier), uid: e.id};
  nums.push(stackUp(nums, m)); capNums(nums, N_(run).cap); return m; }
