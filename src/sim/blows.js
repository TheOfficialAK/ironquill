/* Blows with a body (the user, 11 Dec 2026: "fights always seem to pass so quickly and everyone is just spamming attacks,
   across guild raids, monster fights, every single battle ... can we rework and see it can be more natural?").

   Every basic blow now has three parts. A wind-up the other side can see (a weapon drawn back, a bow drawn, a staff raised),
   the strike, and the recovery while the next one comes round. A blow seen coming can be met: a shield goes up and takes
   most of it, or a light fighter steps aside and it lands on nothing. A target that has stepped out of reach by the strike
   is missed.

   And fights last longer. The pace below stretches every cooldown on both sides (blows, heals, skills, a monster's role
   moves) and divides what lands and what is mended alike, so a party's healing keeps its place against the harm it meets.
   One table per kind of fight: the dungeon's, a raid's on a hall, and the road's (scenes and great beasts). Targets (the
   user's yes, 11 Dec: "go with your picks"): an ordinary dungeon fight 12 to 20 s, a raid 2 to 4 minutes. Measured by
   tools/fightpace.mjs and held by tools/police/blows.mjs. */
export const BLOW = {
  rate: {dungeon: 1.5, raid: 1.45, scene: 1.2},      // cooldowns this many times longer
  stay: {dungeon: 2.0, raid: 1.9, scene: 1.1},      // harm and healing in a fight divided by this (the fighters last longer)
  wind: {hero: .32, caster: .4, foe: .42, brute: .62, boss: .7, raider: .36},      // seconds from the wind-up to the strike
  reach: .55,      // a target this much further than the blow's reach at the strike is missed
  guard: {knight: .5, paladin: .42, berserker: .15, brute: .3, elite: .3, boss: .2},      // the chance a blow seen coming meets a raised shield
  guardK: .3,      // what a raised shield lets through
  guardT: .3,      // how long the shield stays up after the strike was due
  side: {rogue: .2, ranger: .14, bard: .1, mage: .08, warlock: .08, cleric: .06, skirmisher: .14},      // the chance a light fighter steps aside
  step: .45,       // how far a sidestep carries it
  keep: .6,       // a wind-up let go of for less than this (a step to keep in reach, a shove) goes on where it was, at the same target; it had started over, and a fighter at the edge of its reach drew back for ever without striking
  commit: .15,     // a fighter this close to its own strike is committed to it and can't step aside (before, anyone drawing back at all stood and took it, and with blows wound up most of the time a light fighter all but never stepped aside)
  missK: .7,       // a blow that met nothing: the next comes round this share of the usual time sooner
  overMax: .1,     // the most of a late strike carried into the next blow's time
  gapMin: 1.9,     // a foe's blows never come round quicker than this many seconds; a quick biter bites harder for it (its damage kept)
  lesser: {from: 3, per: .25, max: 1.6},      // from Grade III up a dungeon fight with no master or lieutenant in it lasts longer
                                            // (the user, 11 Dec: "Fix both"): its staying power times 1 + per a grade past II, at most max (gentler once a ranger's Double Shot stopped firing every tick: Grades I to VII about 14 to 18 s)
  awayClock: 2.5,  // our raid on a rival's hall: the warband's break (5 min) and the raid's end (8 min) stretched by this, since its blows land at the away pace; the fixed clocks had sent a winning warband home empty-handed (11 Dec 2026)
  master: 2,       // a master or lieutenant in a dungeon takes this much more of what lands: a ranger's Double Shot no longer looses twenty shots a second at a lone foe (11 Dec 2026), and the masters had been made to stand up to it
  away: 5,         // our warband on a rival's hall: fighters there last this much longer again (the user, 11 Dec: "Fix both"; the fight was over in under a
                   // minute, as the warband is usually outnumbered by the watch and the bell, so a bigger watch would only end it sooner)
  tele: {k: 1.3, upTo: 2.2, hit: .35},      // a master's or a great beast's heavy move: its marked ground and its drawing back last k times longer
                                            // (those of upTo seconds or less), and it is seen to strike when the move lands
};

/* how much longer an ordinary dungeon fight lasts at this grade (1 below Grade III, in raids and on the road) */
export const lesserK = run => run.raid || run.scene || !(run.grade >= BLOW.lesser.from) ? 1 : Math.min(BLOW.lesser.max, 1 + BLOW.lesser.per*(run.grade - BLOW.lesser.from + 1));
export const blowCtx = run => run.raid ? 'raid' : run.scene ? 'scene' : 'dungeon';
/* how much longer cooldowns run, and how much longer fighters last, in this kind of fight */
export const blowRate = run => BLOW.rate[blowCtx(run)];
export const blowStay = run => BLOW.stay[blowCtx(run)]*(run.lesserOn || 1)*(run.raid && run.raid.away ? BLOW.away : 1);
/* how much longer the whole fight runs: what an enrage or a fight's time limit stretches by */
export const blowLong = run => blowRate(run)*blowStay(run);

const LIGHT = new Set(['rogue', 'ranger', 'bard', 'mage', 'warlock', 'cleric']);
function guardOf(t){
  if (t.meetsNone) return 0;      // (a training foe in the checks: tools/police/gearG1.mjs)
  if (t.team === 0 || t.hh) return BLOW.guard[t.cls] || 0;
  if (t.kit || t.boss) return BLOW.guard.boss;
  if (t.role === 'brute' || (t.m && t.m.role === 'brute')) return BLOW.guard.brute;
  if (t.elite || t.lt) return BLOW.guard.elite;
  return 0;
}
function sideOf(t){
  if (t.meetsNone) return 0;
  if (t.team === 0 || t.hh) return BLOW.side[t.cls] || 0;
  if (t.kit || t.boss || t.elite || t.lt) return 0;
  if (t.role === 'skirmisher' || (t.m && t.m.role === 'skirmisher')) return BLOW.side.skirmisher;
  return 0;
}
/* the wind-up's length by the one swinging */
export function windOf(a, melee){
  if (a.team === 0) return melee ? BLOW.wind.hero : BLOW.wind.caster;
  if (a.hh) return BLOW.wind.raider;
  if (a.kit || a.boss) return BLOW.wind.boss;
  if (a.role === 'brute' || (a.m && a.m.role === 'brute')) return BLOW.wind.brute;
  return melee ? BLOW.wind.foe : BLOW.wind.caster;
}
/* how far ahead of its cooldown's end a blow starts winding up, so the wind-up falls inside the time between blows and a
   fighter's blows come round as often as its cooldown says (the card's damage a second holds): a blow that has waited for
   its target winds up whole from where it stands */
/* a foe's next blow: never sooner than gapMin at this fight's pace; [its cooldown, the damage kept by hitting harder] */
export function blowGap(run, cd){ const lo = BLOW.gapMin/blowRate(run); return cd < lo ? [lo, lo/cd] : [cd, 1]; }
export const blowLead = (run, a, melee) => windOf(a, melee)*1.1/blowRate(run);
/* the one seeing a blow drawn back at it: a shield comes up (it is drawn as raised; sim/run.js hurt lets a share through) */
function seen(run, a, t, d){
  if (!t.alive || t.downed || (t.wu && t.wu.at > run.t) || t.guardT > run.t) return;
  const g = guardOf(t); if (g && run.r() < g){ t.guardT = run.t + d + BLOW.guardT; t.guardBy = a.id; t.anim.guard = d + BLOW.guardT; run.events.push({type: 'guard', id: t.id, by: a.id}); }
}
/* the light fighter stepping aside from a blow at the strike (across the line of it, either way, onto ground it can stand on) */
function sidestep(run, t, a, ok){
  const dx = t.x - a.x, dy = t.y - a.y, L = Math.hypot(dx, dy) || 1, s = run.r() < .5 ? 1 : -1;
  for (const k of [s, -s]){ const nx = t.x - dy/L*BLOW.step*k, ny = t.y + dx/L*BLOW.step*k; if (!ok || ok(nx, ny)){ t.x = nx; t.y = ny; break; } }
  t.anim.dodge = .3; run.events.push({type: 'dmg', x: t.x, y: t.y, n: 0, image: true, team: t.team, kind: 'melee'}); run.events.push({type: 'sidestep', id: t.id, by: a.id});
}
/* Called where a fighter's blow comes round (its cooldown run out, its target in reach). Returns false while the blow
   winds up (the fighter holds still, its weapon drawn back), 'miss' when the strike meets nothing (the caller sets the next
   blow's cooldown), and true at the strike (the caller's own blow lands as it always did).
   reach: the blow's reach; melee: a blow in hand, which a light fighter can step aside from; ok(x, y): ground it may step to. */
export function blowReady(run, a, t, o = {}){
  const W = a.wu;
  if (!W || run.t - W.last > (W.id === t.id ? BLOW.keep : .12)){      // a new wind-up (one broken off, its fighter moved away or turned to other work, starts over; a moment's step at the same target keeps it)
    const d = (a.cd || 0) > 0 ? a.cd*blowRate(run) : windOf(a, o.melee !== false)*(.9 + run.r()*.2);      // (begun ahead of the cooldown's end: it strikes as the cooldown runs out)
    a.wu = {t: run.t, at: run.t + d, last: run.t, id: t.id}; a.anim.wind = d; seen(run, a, t, d); run.events.push({type: 'windup', id: a.id, tid: t.id, d});
    return false;
  }
  W.last = run.t; if (W.id !== t.id){ W.id = t.id; seen(run, a, t, Math.max(.05, W.at - run.t)); }      // turned on another mid-swing: the blow goes on at it
  if (run.t < W.at - 1e-9) return false;
  a.wu = null; a.anim.wind = 0; a.lateBy = Math.min(BLOW.overMax, run.t - W.at);      // (the part of a tick the strike came late: the next blow comes round that much sooner; its own name, since a body's over is its size past the cap, sim/bodies.js)
  if (o.reach != null && Math.hypot(t.x - a.x, t.y - a.y) > o.reach + BLOW.reach){ run.events.push({type: 'whiff', id: a.id}); a.anim.atk = .3; return 'miss'; }
  if (o.melee !== false && !(t.wu && t.wu.at > run.t && t.wu.at - run.t < BLOW.commit)){ const s = sideOf(t); if (s && run.r() < s){ a.anim.atk = .3; sidestep(run, t, a, o.ok); return 'miss'; } }
  return true;
}
/* in hurt(): a raised shield takes most of a blow in hand or an arrow; true when it did */
export const guarded = (run, t, kind) => t.guardT > run.t && (kind === 'melee' || kind === 'shot');
/* Staying power: while a fight is on, what lands is divided by the pace (hurt() does it, keeping track in e.harm) and what
   is mended in the same tick is cut back alike here, so healing keeps its place against the slower harm. Marked at the
   start of each tick, cut at its end; a fighter down or dead at the start (a revive) is left as it is. Mending already
   counted against a divided blow (a leech, a paladin's smite) goes in e.free and is left whole. */
export const fightOn = run => !!(run.raid || run.scene || run.inFight);
export function mendMark(run){
  run.lesserOn = 1;      // (an ordinary fight from Grade III up: no master or lieutenant awake in it)
  if (run.inFight && !run.raid && !run.scene){ const lk = lesserK(run); if (lk > 1 && !run.foes.some(f => f.alive && f.aware && (f.kit || f.boss || f.lt))) run.lesserOn = lk; }
  run.mendOn = blowStay(run) !== 1 && fightOn(run);
  if (!run.mendOn) return;
  for (const L of [run.heroes, run.foes]) for (const e of L){ e.hp0 = e.alive && !e.downed ? e.hp : null; e.harm = 0; e.free = 0; }
}
/* a killing blow turned aside (the Rising, the Ember Heart, a Mercy, an Emberling's ash): what it stands up with is the
   rescue's own share, not mending, so the tick's count starts again from there and nothing of it is cut back */
export function mendRise(e){ if (e.hp0 == null) return; e.hp0 = e.hp; e.harm = 0; e.free = 0; }
export function mendCut(run){
  if (!run.mendOn) return; const k = 1 - 1/blowStay(run);
  for (const L of [run.heroes, run.foes]) for (const e of L){
    if (e.hp0 == null || !e.alive || e.downed) continue;
    const gain = e.hp - (e.hp0 - e.harm) - e.free; if (gain > 0) e.hp -= gain*k;
  }
}
