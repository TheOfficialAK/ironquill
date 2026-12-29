/* The battle AI's fight plan (iq-m5-167, build 1 of 4; the user, 7 Nov: "redesign or fix the battle AI, it's to be more
   realistically strategic not just reactive. for both range and melee"; signed off "all as recommended", with two
   additions: it holds when several parties fight together or near each other, and it covers every calling and path).
   Each side of a fight keeps a shared plan, rethought every ten ticks while the fight is on: who matters most (a threat
   table), the order to bring them down in (the kill order), each fighter's job (hold, guard, strike, shoot, heal) and the
   place the line is held. Each fighter still acts on its own (dodging marked ground, kiting, healing), but picks its
   target from the plan.
     the heroes   the leader calls the plan: the tank, or the sharpest hero standing when there is none (1A). How well he
                  weighs the foes comes from his acumen: a green leader goes for whatever is close and hitting hard, a
                  veteran for the healer, the caster and the summoner first. The Charter's temperament and edicts feed it
                  (6A): Bold reaches further for the back line, Careful fights what is close; "Casters first" weighs the
                  healers, casters, summoners and archers up; "Clear servants first" and "Go for the leader" keep their old
                  meaning. A foe nearly dead is finished by whoever is on it; nobody else wastes a blow on a falling body.
                  The tank holds a point between the foes and his back line, keeps his taunt for a foe that has turned on
                  someone else, and peels it off them.
     allies       another party fighting beside the Company (a friendly guild or treasure hunters teamed up, sim/meet.js)
                  takes the same kill order, and a ranged one of theirs steps out of the Company's firing lanes.
     the foes     targets by role, sharper by grade and in each family's character (4A): archers and casters aim at the
                  softest hero they can see (the healer, a mage or warlock, then a ranger), and the tank's body in the line
                  of a shot makes them think again; brutes hold the front; skirmishers and swarms go for the back line,
                  and from Grade III packs go round the tank's flank and the ranks guard their casters. Grades I and II
                  fight by role only, and softly. Masters, lieutenants and the floor's guardians keep their own scripts
                  (build 3 gives them a voice in the plan). A foe weighs every party it can reach: a teamed party's
                  fighters are fair game too. A rival guild's brawlers fight to a plan of their own.
   Calls (5A): the leader's call in the chronicle and a bubble when the focus changes to a foe that matters, a small mark
   over the focused foe (view/world.js reads run.tac.mark), and the foes' own calls. Words only on the cosmetic stream.
   Determinism: the plan is made from what is on the floor, every list in a fixed order with ties broken by id, and no
   dice at all (the calls' words use the run's banter stream, which never touches the fight). */
import { CLASSES, classOf, isTank, isFront, isHealer, isBack, RANGE_K } from './classes.js';
import { passable, los } from './path.js';
import { stanceOf } from './phases.js';
import { witOf } from './bossmech.js';
import { stormAim, frostMind, heavyMind, STORM_SK, flameMind, stormAbout, dryStep, inWater } from './elements.js'; import { FROST_SK, CRACK_SK } from './ice.js';

export const TAC = {
  every: 10,                 // ticks between rethinks (half a second)
  callGap: 7, foeCallGap: 13,      // seconds between the leader's calls, and the foes'
  hold: 2.6,                 // paces in front of the back line the tank holds
  holdNear: 4,               // a foe this close to the hold point is the tank's to meet; further off, he goes for the focus
  keep: 1.4,                 // how much worse a new foe must be before the called one is let go
  low: .3,                   // a foe under this share of its health is being finished: whoever is on it stays on it
  reach: {Bold: .06, Steady: .1, Careful: .16},      // how much distance from the party counts against a foe in the kill order
  casters: 1.5,              // "Casters first": what the edict weighs the healers, casters, summoners and archers up by
  soft: 1.35,                // how many paces of distance a foe archer gives up for a soft target, at full sharpness (1.1 in build 1; raised with cover and the guard, iq-m5-171)
  shield: .3,                // a soft target behind the tank's body keeps this share of its pull
  flank: 1.7,                // how far round the tank's flank a pack goes
  doorHold: 8,               // seconds the holder keeps a passage before he presses on (no stand-off without end; 12 in build 2, shortened with the user's point 15, iq-m5-225: a hold must be short)
  /* the ground (iq-m5-171, build 2 of 4) */
  pullBack: 6,               // the most paces the line steps back into a passage for a pull (a few: never a retreat from the floor)
  mouth: 3,                 // a holder still in the passage this near the doorway of the foes' room pulls them from its mouth (iq-m5-337d)
  mouthBack: 1.8,            // the paces past the mouth the line stands for that pull (a pace or two into the passage)
  crowd: {Careful: [1.15, 2], Steady: [1.5, 2], Bold: [2, 3]},      // a pull or a passage held (2A) when the foes' weight clearly outweighs the party's (health × harm on each side: two great brutes count for more than three rats), or so many of their archers and casters stand beyond a few paces' reach; Careful (and the edict "Hold the doorways") at a small margin, Steady at a clear one, Bold only when badly outmatched (6A; the user, 8 Nov: "based on real world battle logic", iq-m5-175; heads in builds 1 and 2)
  far: 7,                    // a foe archer or caster this far from the line's holder, or behind one of its own blades, shoots from where the party cannot reach it in a few paces
  even: .3,                  // the bare reckoning of weight (health × harm a second) leaves out armour, healing, draughts and skills, which at level make a party some three times what the bare numbers say: a room weighing this much against the party is an even fight (set on the first plans of real contracts at Grades II to VII so that Steady uses a chokepoint about once in twenty to forty fights, as the user asked: the foes weighed .055 at the median, .3 to .38 at the 97th)
  standoff: 5,               // seconds the foes hang back from a held passage before they come on (no stand-off without end; 7 in build 2)
  regroup: {secs: 3.5, gap: 14, max: 2, hurt: .35, chased: 1.5, back: 2.2, far: 5},      // stepping back to regroup (3A): how long, how often, the line broken (two badly hurt, the healer chased so long, a second pack), how far
  farHeal: .7,               // a healer in the back line, to a foe archer or caster: as tempting as when she stood nearer
  pocket: 5,                 // paces behind the tank, away from the foes, the healer keeps to (her safe pocket, with the bows and staffs; an Inquisitor half of it)
  lane: 3, cover: 1.3, spread: 1, kite: .7,      // the ranged: a friend in the firing lane, cover from foe archers (a wall or the tank), room from a friend while a foe caster is about, kiting towards the tank
  leash: 4.6,                // the tank keeps within this of his back line while the foes come on (the line in front of the back line, build 1's measured step, now with cover and the regroup)
  screen: 1.4,               // paces behind its own brute a foe archer or caster keeps (4A's formations, from Grade III)
  flee: {hp: .22, secs: 3.5, p: .35},      // a badly hurt beast of a hunting family may break off and circle back (from Grade III; about one in three, by the beast)
  use: {focus: true, hold: true, taunt: true, foes: true, ranged: true, brute: true, pack: true, pull: true, regroup: true, ground: true, line: true, form: true, flee: true,
    skills: true, save: true, stun: true, combo: true, ahead: true, call: true, guard: true, place: true, raid: true},      // (build 3, iq-m5-175: skills spent for a reason, saved, stuns kept, combined, healing ahead, masters' calls, guards, summons placed, the raid's plan)      // the dials, each part of the plan on or off (for the measuring tools; all on in play)
  scene: 1,                  // a road fight's foes aim at this share of their sharpness (.6 in builds 1 and 2, a quick, confused skirmish; build 3 brings road fights and raids to the full plan, iq-m5-175)
  /* timing and leaders (iq-m5-175, build 3 of 4) */
  open: 4,                   // seconds a hard fight's opening lasts: marks and rallying cries go first, the heaviest blows after
  combo: 1.6,                // seconds a heavy blow waits for a mark on its way to its foe (a mark then the blow while it is on)
  stunHold: 9,               // seconds a stun or snare is kept for the foe about to do harm in a hard fight, before it goes on the focus
  near: 16,                  // paces from a master or lieutenant still to come within which the big skills are kept for it
  bigCd: 15,                 // a skill this slow to come back is one of the big ones
  ahead: 1.6, aheadLow: .25, // seconds before a telegraphed blow lands that the healer tops up or wards the one under it, when it would leave them under this share
  call: {grade: 5, every: 11, first: 3, dur: 7, reach: 10},      // a master or lieutenant calls a target for its servants (4A: from Grade V), every so often, for a few seconds
  guard: {grade: 3, n: 2, r: 6, at: 1.8},      // from Grade III the blades nearest a master or lieutenant (in its own room, within so many paces) step into the way of the hero coming for it; once that hero is this near it, at blows, there is no way left to stand in (iq-m5-337d)
  place: {grade: 3, n: 1},   // from Grade III so many of each summoning rise by the back line, on the side away from the tank
  allyHp: .3                 // a teamed party worn below this share of its strength drops out of the foes' reckoning
};
/* the foes' plan by role: a hero's softness to a foe archer or caster (healers first, the armoured last) */
export const SOFT = {cleric: 2.4, mage: 2.1, warlock: 1.9, bard: 1.5, ranger: 1.3, rogue: .8, paladin: .3, berserker: .25, knight: 0};
/* the heroes' plan: what each kind of foe is worth bringing down first, beyond the harm it deals */
export const ROLE_W = {healer: 2.3, summoner: 1.9, caster: 1.7, archer: 1.35, skirmisher: 1.05, brute: 1, minion: .65, boss: 1.15, lieutenant: 1.25};
/* each family in its own character (4A): press straight on, hold the ground, hunt as a pack, keep ranks round their
   casters, or swarm round */
export const FAM_STYLE = {undead: 'press', barrow: 'press', drowned: 'press', troll: 'press', giant: 'press', construct: 'hold', bound: 'hold',
  beast: 'pack', sylvan: 'pack', gloom: 'pack', lurker: 'pack', cultist: 'ranks', crone: 'ranks', demon: 'ranks', fey: 'swarm', fungal: 'swarm', wraith: 'swarm', brood: 'swarm',
  crag: 'pack', lightless: 'pack', blight: 'press', rimeborn: 'swarm',      // (the epic quests' four, E4)
  shard: 'hold', storm: 'swarm', beetle: 'hold', moon: 'pack', gaunt: 'press', finfolk: 'ranks', aurora: 'swarm',
  watchstone: 'press', hallowed: 'ranks', clockwrought: 'hold', hollowborn: 'pack', rootbound: 'press', moonlost: 'swarm', stoked: 'press', petitioner: 'ranks', folded: 'pack', wicker: 'swarm', donor: 'hold', hauler: 'press', wrecker: 'ranks'};      // (the Unending's six, R10 U7)      // (the north's seven, M6.8)
/* how sharp the foes are by grade (4A): I and II by role only and softly, III and IV sharper (packs flank, ranks guard
   their casters), V and up at full sharpness; people (raiders, a rival's brawlers, the road's bandits) think as people */
export const sharpOf = (run, f) => { const g = witOf(run), s = (g <= 2 ? .55 : g <= 4 ? .8 : 1)*(run.scene ? TAC.scene : 1); return f && (f.stranger || f.meetOf != null || (f.kind && f.kind.startsWith('r_'))) ? Math.max(s, .8) : s; };
export const styleOf = f => (f.m && FAM_STYLE[f.m.fam]) || (f.stranger || (f.kind && f.kind.startsWith('r_')) ? 'ranks' : 'press');

const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
let FOEK = () => null;
/* sim/run.js hands over its table of the old foe kinds (skeletons, raiders, the first bosses) once, at load */
export const bindFoes = fn => { FOEK = fn; };
const kf = (run, f) => f.k || FOEK(f) || {};
const byId = (a, b) => (a.id > b.id) - (a.id < b.id);
/* a foe's role in a fight, read the same for built monsters, the old kinds, raiders, a rival's brawlers and scene foes */
export function foeRole(run, f){
  if (f.kit || f.boss) return 'boss'; if (f.lt) return 'lieutenant'; if (f.job) return 'healer'; if (f.twinOf != null) return 'lieutenant';      // (a master's servant with a job first, its twin as a lieutenant: sim/bossmech.js, iq-m5-226)
  if (f.minion || f.summoned) return 'minion';
  if (f.role && ROLE_W[f.role]) return f.role;
  const k = kf(run, f); if (k.heal) return 'healer'; if (k.proj) return k.aoe || k.proj === 'fireball' ? 'caster' : 'archer';
  return (k.hp || 0) >= 250 || f.elite ? 'brute' : 'skirmisher';
}
const ranged = (run, f) => !!kf(run, f).proj;
/* the back line: the heroes who shoot, cast and heal from behind (and a bard) */
const backOf = isBack;
/* the leader (1A): the tank standing, else the sharpest hero standing (ties by id) */
/* Alastair's Battle Counsel (iq-m5-336e, the user's pick): a contract the Company set out on from the hall while he is home
   is planned a little better, as if the leader were a touch sharper; small and capped */
export const COUNSEL = {q: .1};
export function leaderOf(list){ { const C = list.filter(h => !h.learner); if (C.length && C.length < list.length) list = C; }      /* (never the one who came to learn) */
  const T = list.filter(isTank).sort(byId)[0]; if (T) return T; return list.slice().sort((a, b) => (b.acumen || 0) - (a.acumen || 0) || byId(a, b))[0] || null; }
/* how well the leader plans: his acumen, a little less in a black mood */
const qOf = L => Math.max(0, Math.min(1, ((L.acumen || .6) - ((L.mood || 0) < -.55 ? .05 : 0) - .4)/.5));
/* the party's allies in the fight: another party teamed up with the Company (sim/meet.js team mode) */
export function alliesOf(run){ const M = run.meet; if (!M || !M.mode || M.mode.k !== 'team' || !run.strangers) return []; return run.strangers.filter(s => s.alive && !s.downed); }
const allyFit = run => { const M = run.meet; return !!(M && M.O && M.O.hp > TAC.allyHp); };
/* blows on the way to a foe (arrows and spells in flight from the heroes' side) */
/* the side planning: the Company (0), or a rival's raiding heroes planning on their own side in a hero raid (run.js onSide), whose foes are the hall's heroes (11 Dec 2026: their plan had found no foe to mark, so they never fought as one) */
const sideOf = run => run.heroes && run.heroes[0] ? run.heroes[0].team : 0;
function incoming(run){ const m = new Map(), side = sideOf(run); for (const s of run.shots || []) if (!s.done && s.team === side && s.target != null) m.set(s.target, (m.get(s.target) || 0) + (s.dmg || 0)); return m; }

/* ------------------------------------------------------------------ the heroes' plan */
function threat(run, f, P, from, E, q, T0){
  const k = kf(run, f), dmg = k.dmg ? (k.dmg[0] + k.dmg[1])/2 : 20, dps = dmg*(f.scale || 1)/Math.max(.4, k.rate || 1.3);
  const r = foeRole(run, f); let w = ROLE_W[r] || 1;
  if (E.includes('casters') && (r === 'healer' || r === 'caster' || r === 'summoner' || r === 'archer')) w *= TAC.casters;
  w = 1 + (w - 1)*q;      // a green leader barely tells a healer from a brute
  const t = f.target, onBack = t && t.team === sideOf(run) && !isTank(t) && D(f, t) < (k.proj ? (k.range || 5) : 2.2) ? 1.35 : 1;
  if (run.raid && TAC.use.raid) w *= f.carry ? 2.4 : f.phase === 'out' ? 1.3 : 1;      // a raid on the hall: a raider running with a sack first (iq-m5-175)
  const left = Math.max(0, f.hp)/Math.max(1, f.maxHp), low = 1 + 1.4*(1 - left)*(1 - left);
  const reach = 1/(1 + (TAC.reach[T0] || TAC.reach.Steady)*(1.4 - .6*q)*Math.max(0, D(f, from) - 2));
  return dps*w*onBack*low*reach;
}
export function heroPlan(run, heroes, near){
  const R = run.tac || (run.tac = {plan: null, foes: {}, mark: null, calls: 0, foeCalls: 0, lastKind: null});
  const pool = near.filter(f => f.alive && f.team !== sideOf(run) && f.kind !== 'cage' && !f.yielded && !f.fleeing && !f.hidden && !(f.flight > run.t)).sort(byId);
  if (!heroes.length || !pool.length){ R.plan = null; R.mark = null; return null; }
  const old = R.plan, due = !old || run.tick - old.tick >= TAC.every || !pool.some(f => f.id === old.focus) || (old.held && old.held.until <= run.t) || (old.regroup && old.regroup.until <= run.t);      // (a passage held or a regroup ends on its second, not at the next rethink)
  if (!due) return old;
  const L = leaderOf(heroes), q = Math.min(1, qOf(L) + (run.counsel ? COUNSEL.q : 0)), E = (run.charter && run.charter.edicts) || [], T0 = (run.charter && run.charter.temperament) || run.stance || 'Steady';
  const B = heroes.filter(backOf), from = L || heroes[0];
  const sc = new Map(pool.map(f => [f.id, threat(run, f, pool, from, E, q, T0)]));
  const order = pool.slice().sort((a, b) => sc.get(b.id) - sc.get(a.id) || byId(a, b)).map(f => f.id);
  // the focus held: a called foe still standing stays called unless another is clearly worse to leave (TAC.keep)
  if (old && old.focus !== order[0] && sc.has(old.focus) && sc.get(order[0]) < sc.get(old.focus)*TAC.keep){ order.splice(order.indexOf(old.focus), 1); order.unshift(old.focus); }
  // a master's turn answered (R10c, 5A): its summoned first in a Summons phase, the master itself chased in a Retreat (a green leader later: R.ph.from)
  const PA = R.ph && R.ph.from <= run.t ? R.ph : null, PM = PA && pool.find(f => f.id === PA.id && f.ph);
  if (PM){ const s = stanceOf(PM), up = ids => { for (const id of ids.slice().reverse()){ order.splice(order.indexOf(id), 1); order.unshift(id); } };
    if (s === 'summons') up(pool.filter(f => f.summoned === PM.id).map(f => f.id)); else if (s === 'retreat' && PM.retreat) up([PM.id]); }
  // the line to hold: a little in front of the back line, towards the melee foes
  const mel = pool.filter(f => !ranged(run, f)), fc = (mel.length ? mel : pool), cx = fc.reduce((a, f) => a + f.x, 0)/fc.length, cy = fc.reduce((a, f) => a + f.y, 0)/fc.length;
  let hold = null, door = false; if (B.length){ const bx = B.reduce((a, h) => a + h.x, 0)/B.length, by = B.reduce((a, h) => a + h.y, 0)/B.length, l = Math.hypot(cx - bx, cy - by) || 1, s = Math.min(1, TAC.hold/l); hold = [bx + (cx - bx)*s, by + (cy - by)*s]; }
  // the ground (iq-m5-171, build 2): a held passage or a pull (2A, 6A), stepping back to regroup (3A)
  const holder0 = heroes.filter(isTank).sort(byId)[0] || heroes.filter(isFront).sort(byId)[0], no = run.fightNo || 0;
  // (a passage is planned once a fight and held at most TAC.doorHold: never planned afresh at every rethink, which kept
  // its stand-off from ever ending; iq-m5-270)
  if (R.door && R.door.no === no){ if (R.door.until > run.t && pool.some(f => f.kit || f.boss || f.lt)) R.door.until = run.t;      /* (a master or lieutenant come into the fight: the passage is given up, its stand-off with it, iq-m5-324b) */
    door = R.door.until > run.t && (!holder0 || R.door.by === holder0.id) ? R.door : null; }
  else { R.door = doorPlan(run, holder0, heroes, pool, E, T0, no, cx, cy); door = R.door && R.door.until > run.t ? R.door : null; if (door) audit('door', run, door, heroes, pool); }
  // a friend caught alone far from the passage (a piece picked up, a foe that came round): the hold is given up and the
  // party goes to them (iq-m5-225: never a hero left on their own while the rest wait in a doorway)
  if (door && heroes.some(h => !heroes.some(o => o !== h && D(o, h) < 3.5) && pool.some(f => f.alive && f.kind !== 'cage' && D(f, h) < 2.2) && Math.hypot(h.x - door.at[0], h.y - door.at[1]) > 6)){ R.door.until = run.t; door = null; audit('why', run, 'alone'); }
  if (door && pool.every(f => !door.foes.includes(f.id))){ door.until = run.t; door = null; }      // (the room the passage was held against is empty: on)
  if (door) hold = door.at.slice();
  const rg = regroupPlan(run, R, heroes, pool, holder0, door, B, cx, cy, no);
  if (rg) hold = rg.at.slice();
  // jobs: the tank holds (else the first at the front), a second at the front guards the flank, the rest strike, shoot or heal
  const jobs = {}, holder = heroes.filter(isTank).sort(byId)[0] || heroes.filter(isFront).sort(byId)[0] || heroes.filter(h => !backOf(h)).sort(byId)[0];
  for (const h of heroes.slice().sort(byId)){ const role = (CLASSES[h.cls] || {}).role;
    jobs[h.id] = h === holder ? 'hold' : role === 'healer' ? 'heal' : !backOf(h) && !jobs.guard ? (jobs.guard = h.id, 'guard') : backOf(h) ? 'shoot' : 'strike'; }
  delete jobs.guard;
  const backC = B.length ? [B.reduce((a, h) => a + h.x, 0)/B.length, B.reduce((a, h) => a + h.y, 0)/B.length] : null;
  const P = {tick: run.tick, back: backC, leader: L ? L.id : null, lname: L ? L.name : null, q, order, focus: order[0], jobs, hold, door: !!door, pull: door && door.kind === 'pull' ? door : null, held: door || null, regroup: rg || null, n: pool.length, allies: alliesOf(run).map(s => s.id)};
  // timing (iq-m5-175, build 3): how hard the fight is, its opening, and the big skills kept for what waits ahead
  P.hard = hardFight(run, heroes, pool); P.open = run.t - (run.fightT0 || 0) < TAC.open; P.great = pool.some(f => f.kit);
  P.save = saveFor(run, heroes, pool, L, P.hard);
  { const M = pool.find(f => f.ph && f.ph.i < f.ph.n - 1 && (f.ph.turning || (f.ph.i === f.ph.n - 2 && f.hp/f.maxHp < f.ph.marks[f.ph.marks.length - 1] + .1)));      // the big blows kept for the last phase (R10c), as saveFor keeps them: never in a hard fight nor with someone badly hurt
    if (M && q >= .3 && !P.hard && !heroes.some(h => h.hp < h.maxHp*.4) && TAC.use.save && TAC.use.skills) P.save = {id: M.id, name: M.name, lt: false, d: 0, phase: true}; }
  if (P.save && !(old && old.save)) audit('saving', run, P);
  if (door && !door.slotted){ door.slotted = true; slotsFor(run, door, heroes, jobs); }
  R.plan = P; R.mark = P.focus;
  audit('plan', run, P, pool, heroes);
  return P;
}
/* ------------------------------------------------------------------ the ground (iq-m5-171, build 2 of 4)
   Doorways and pulls (2A): foes that outweigh the party (by health and harm, not heads: iq-m5-175, the user's "real world
   battle logic"), or archers and casters shooting from out of reach, with a cleared passage behind: the
   line's holder shows himself (the fight has begun), steps back a pace or two into the passage, and the foes come
   through the doorway a few at a time; the rest stand behind him in the passage, the ranged shooting through the gap.
   Never a hero drawn off alone (everyone within a few paces of the holder), never with an uncleared passage behind,
   never against a master in its own lair; held at most TAC.doorHold seconds, and the foes hang back at most
   TAC.standoff before they come on (no stand-off without end). Careful, or "Hold the doorways", at a small margin, Steady
   at a clear one, Bold only when badly outmatched (6A, TAC.crowd). */
const cellRoom = (run, x, y) => run.d.roomOf[Math.floor(y)*run.d.W + Math.floor(x)];
const open = (run, x, y) => passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !(run.d.chasm && run.d.chasm[Math.floor(y)*run.d.W + Math.floor(x)]);
function doorPlan(run, H, heroes, pool, E, T0, no, cx, cy){
  const none = {no, until: -1, foes: []}, no_ = why => { audit('why', run, why); return none; };
  if (!H || !TAC.use.hold || run.scene || run.raid || !run.d || !run.d.roomOf || run.arena || run.night) return no_('none');
  if (pool.some(f => f.kit || f.boss || f.lt)) return no_('master');      // a master's or a lieutenant's own fight keeps its own ground (iq-m5-324b: the lieutenant too, the mage stood out of sight in a passage while the rest fought one)
  const rule = E.includes('doors') ? TAC.crowd.Careful : (T0 in TAC.crowd ? TAC.crowd[T0] : TAC.crowd.Steady); if (!rule) return no_('bold');
  const ratio = weightRatio(run, heroes, pool), archers = shootersOut(run, H, heroes, pool);
  audit('ratio', run, ratio, T0);
  if (!(ratio >= rule[0] || archers >= rule[1])) return no_('small');
  const ids = pool.map(f => f.id);
  // why a pull may not go (null: it may): never a hero drawn off alone (from him, or from the passage they step back
  // into), never stepping back under foes already at blows, never into a passage not cleared behind
  const pullNo = (P, room) => heroes.some(h => h.caged || h.leap || h.act || Math.hypot(h.x - H.x, h.y - H.y) > TAC.pullBack || Math.hypot(h.x - P.at[0], h.y - P.at[1]) > TAC.pullBack + 2) ? 'spread'
    : pool.some(f => Math.hypot(f.x - H.x, f.y - H.y) < 2.6) ? 'close'
    : run.foes.some(f => f.alive && f.kind !== 'cage' && !ids.includes(f.id) && Math.hypot(f.x - P.at[0], f.y - P.at[1]) < 7 && cellRoom(run, f.x, f.y) !== room) ? 'uncleared' : null;
  const pull = (P, room) => ({no, kind: 'pull', at: P.at, mouth: P.mouth, dir: P.dir, room, by: H.id, t0: run.t, until: run.t + TAC.doorHold, standoff: run.t + TAC.standoff, foes: ids});
  if (cellRoom(run, H.x, H.y) < 0){
    // at the room's doorway (iq-m5-337d): the foes see the party as far as it sees them (iq-m5-200, iq-m5-327), so a fight
    // in a room nearly always begins with the holder still in the passage at its mouth, and the pull from inside the room
    // was planned about once in twenty passages: he shows himself at the mouth and steps back a pace or two into the
    // passage, and the foes come through the doorway to him
    const M = TAC.use.pull ? mouthAhead(run, H, pool) : null;
    if (M && !pullNo(M, M.room)) return pull(M, M.room);
    const l = Math.hypot(H.x - cx, H.y - cy) || 1;      // deeper in a passage: he holds it where he stands
    return {no, kind: 'hold', at: [H.x, H.y], mouth: null, dir: [(H.x - cx)/l, (H.y - cy)/l], room: null, by: H.id, t0: run.t, until: run.t + TAC.doorHold, standoff: run.t + TAC.standoff, foes: ids}; }
  if (!TAC.use.pull) return no_('off');
  const room = cellRoom(run, H.x, H.y), P = passageBehind(run, H, room); if (!P) return no_('nopassage');
  const why = pullNo(P, room); if (why) return no_(why);
  return pull(P, room);
}
/* the doorway of the foes' room a holder still in the passage stands at (iq-m5-337d): the nearest cell of their room with
   the passage beside it, within TAC.mouth paces and in his sight, and where the line stands for the pull, back along the
   leader's trail until TAC.mouthBack paces from it, within TAC.pullBack walked (null: no doorway that near, or no way
   back down the passage) */
export function mouthAhead(run, H, pool){
  const d = run.d, W = d.W, fr = pool.filter(f => cellRoom(run, f.x, f.y) >= 0).sort((a, b) => D(a, H) - D(b, H) || byId(a, b))[0]; if (!fr) return null;
  const room = cellRoom(run, fr.x, fr.y), x0 = Math.floor(H.x), y0 = Math.floor(H.y), r = Math.ceil(TAC.mouth); let M = null, best = TAC.mouth + .01;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ const x = x0 + dx, y = y0 + dy; if (x < 1 || y < 1 || x >= W - 1 || y >= d.H - 1) continue;
    if (d.roomOf[y*W + x] !== room || !passable(d, x, y, run.gateOpen)) continue;
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => d.roomOf[(y + b)*W + x + a] < 0 && passable(d, x + a, y + b, run.gateOpen))) continue;
    const e = Math.hypot(x + .5 - H.x, y + .5 - H.y); if (e < best && los(d, H.x, H.y, x + .5, y + .5)){ best = e; M = [x + .5, y + .5]; } }
  if (!M) return null;
  let at = [H.x, H.y];
  if (Math.hypot(H.x - M[0], H.y - M[1]) < TAC.mouthBack){
    const T = run.trail || []; let i0 = -1, b0 = 1.6;
    for (let i = T.length - 1; i >= 0 && i >= T.length - 60; i--){ const e = Math.hypot(T[i].x - H.x, T[i].y - H.y); if (e < b0){ b0 = e; i0 = i; } }
    if (i0 < 0) return null;
    let walked = b0, px = T[i0].x, py = T[i0].y, got = null;
    for (let i = i0; i >= 0; i--){ const q = T[i]; walked += Math.hypot(q.x - px, q.y - py); px = q.x; py = q.y; if (walked > TAC.pullBack) return null;
      if (cellRoom(run, q.x, q.y) >= 0 || !open(run, q.x, q.y) || !run.explored[Math.floor(q.y)*W + Math.floor(q.x)]) return null;
      if (Math.hypot(q.x - M[0], q.y - M[1]) >= TAC.mouthBack){ got = [q.x, q.y]; break; } }
    if (!got) return null; at = got; }
  const l = Math.hypot(at[0] - M[0], at[1] - M[1]) || 1;
  return {at, mouth: M, dir: [(at[0] - M[0])/l, (at[1] - M[1])/l], room};
}
/* the foes' weight against the party's (iq-m5-175, the user's "real world battle logic"): each side's standing health
   times the harm it deals a second (a Lanchester reckoning: what wears the other side down), so two great brutes outweigh
   three rats, and a hurt party weighs less */
export function weightRatio(run, heroes, pool){
  let FH = 0, FD = 0, HH = 0, HD = 0;
  for (const f of pool){ const k = kf(run, f); FH += Math.max(0, f.hp); FD += (k.dmg ? (k.dmg[0] + k.dmg[1])/2 : 20)*(f.scale || 1)/Math.max(.4, k.rate || 1.3); }
  for (const h of heroes){ const c = CLASSES[h.cls] || {}; HH += Math.max(0, h.hp); HD += (c.dmg ? (c.dmg[0] + c.dmg[1])/2 : 15)*(h.mult || 1)*(h.lvF || 1)/Math.max(.4, c.rate || 1.2); }
  return FH*FD/Math.max(1, HH*HD)/TAC.even;
}
/* their archers and casters shooting from where the party cannot reach them in a few paces: far from the line's holder,
   or behind one of their own blades */
export function shootersOut(run, H, heroes, pool){
  const blades = pool.filter(f => !ranged(run, f));
  return pool.filter(f => ranged(run, f) && (D(f, H) > TAC.far || blades.some(b => screened(H, f, b)))).length;
}
/* the passage the party came in by: back along the leader's trail from the holder, out of his room and a pace and a
   half into the passage beyond its mouth, within TAC.pullBack paces (null: none that near, or it runs into another room) */
export function passageBehind(run, H, room){
  const T = run.trail || []; let i0 = -1, best = 1.6;
  for (let i = T.length - 1; i >= 0 && i >= T.length - 60; i--){ const e = Math.hypot(T[i].x - H.x, T[i].y - H.y); if (e < best){ best = e; i0 = i; } }
  if (i0 < 0) return null;
  let walked = best, px = T[i0].x, py = T[i0].y, mouth = null;
  for (let i = i0; i >= 0; i--){ const q = T[i]; walked += Math.hypot(q.x - px, q.y - py); px = q.x; py = q.y; if (walked > TAC.pullBack) return null;
    const r = cellRoom(run, q.x, q.y);
    if (r >= 0){ if (mouth || r !== room) return null; continue; }
    if (!open(run, q.x, q.y) || !run.explored[Math.floor(q.y)*run.d.W + Math.floor(q.x)]) return null;
    if (!mouth){ mouth = [q.x, q.y]; continue; }
    const l = Math.hypot(q.x - mouth[0], q.y - mouth[1]); if (l >= 1.5) return {at: [q.x, q.y], mouth, dir: [(q.x - mouth[0])/l, (q.y - mouth[1])/l]}; }
  return null;
}
/* where each of the others stands while the passage is held: the guard just behind the holder at his shoulder, the rest
   down the passage behind him, the healer furthest back */
function slotsFor(run, door, heroes, jobs){
  const u = door.dir, px = -u[1], py = u[0], out = {}, rank = {guard: 0, strike: 1, shoot: 2, heal: 3};
  const list = heroes.filter(h => jobs[h.id] !== 'hold').sort((a, b) => (rank[jobs[a.id]] - rank[jobs[b.id]]) || byId(a, b));
  let k = 0;
  // (iq-m5-324b, the user's screenshot: the mage stood down the passage out of sight while the rest fought): a bow or a
  // spell stands where it has a line of fire through the doorway into the room, at the mouth just behind the holder,
  // never further back where it can see nothing; one that can find no such place has no slot and fights as usual
  const into = [door.at[0] - u[0]*2.5, door.at[1] - u[1]*2.5], shoots = h => ['shoot', 'heal'].includes(jobs[h.id]) && ((classOf(h) || {}).range || 1.2) > 2.5;
  for (const h of list){ let at = null; const need = shoots(h);
    for (let tries = 0; tries < (need ? 6 : 4) && !at; tries++, k++){ const b = 1.05 + .95*(need ? tries*.6 : k), side = k % 2 ? -1 : 1;
      for (const lat of [.6*side, -.6*side, 0]){ const x = door.at[0] + u[0]*b + px*lat, y = door.at[1] + u[1]*b + py*lat;
        if (open(run, x, y) && !Object.values(out).some(q => Math.hypot(q[0] - x, q[1] - y) < .9) && (!need || los(run.d, x, y, into[0], into[1]))){ at = [x, y]; break; } } }
    if (at){ out[h.id] = at; k++; } }
  door.slot = out;
}
/* stepping back to regroup (3A): when the line breaks (two badly hurt, the healer chased, a second pack joining), the party
   gives a few paces, back to the passage it came by or to the tank, and the fight goes on from there (never a retreat
   from the floor: the lair's fall-back is its own) */
function regroupPlan(run, R, heroes, pool, H, door, B, cx, cy, no){
  const G = TAC.regroup;
  if (R.regroup && (R.regroup.no !== no || R.regroup.until <= run.t)) R.regroup = null;
  if (R.rgNo !== no){ R.rgNo = no; R.rgN = 0; R.rooms0 = new Set(pool.map(f => f.room)); R.ids0 = new Set(pool.map(f => f.id)); R.chase = null; }
  const healer = heroes.filter(h => (CLASSES[h.cls] || {}).role === 'healer').sort(byId)[0], on = healer && pool.find(f => !ranged(run, f) && D(f, healer) < 1.8);
  if (on){ if (!R.chase || R.chase.id !== healer.id) R.chase = {id: healer.id, since: run.t, by: on.id}; } else R.chase = null;
  if (R.regroup) return R.regroup;
  if (!TAC.use.regroup || run.scene || run.raid || run.arena || pool.some(f => f.kit || f.boss) || heroes.length < 3 || R.rgN >= G.max || run.t - (R.rgT == null ? -99 : R.rgT) < G.gap || run.t - (run.fightT0 || 0) < 3) return null;
  const hurt = heroes.filter(h => h.hp < h.maxHp*G.hurt).length >= 2, chased = !!R.chase && run.t - R.chase.since >= G.chased,
    joined = pool.filter(f => !R.ids0.has(f.id) && !R.rooms0.has(f.room) && !f.minion && !f.summoned).length >= 2;      // a second pack: foes from another room come into the fight
  if (!(hurt || chased || joined)) return null;
  const A = H || heroes.slice().sort(byId)[0]; let at = null;
  const held = door || (R.door && R.door.no === no && R.door.at ? R.door : null);
  if (held && Math.hypot(A.x - held.at[0], A.y - held.at[1]) < G.far) at = held.at.slice();
  if (!at && H && cellRoom(run, H.x, H.y) >= 0){ const pb = passageBehind(run, H, cellRoom(run, H.x, H.y));
    if (pb && Math.hypot(H.x - pb.at[0], H.y - pb.at[1]) < G.far && !run.foes.some(f => f.alive && f.kind !== 'cage' && !pool.includes(f) && Math.hypot(f.x - pb.at[0], f.y - pb.at[1]) < 6)) at = pb.at; }
  if (!at){ const l = Math.hypot(A.x - cx, A.y - cy) || 1;
    for (const k of [G.back, G.back*.6]){ const x = A.x + (A.x - cx)/l*k, y = A.y + (A.y - cy)/l*k; if (open(run, x, y) && run.explored[Math.floor(y)*run.d.W + Math.floor(x)] && los(run.d, A.x, A.y, x, y)){ at = [x, y]; break; } } }
  if (!at) return null;
  R.rgN++; R.rgT = run.t;
  R.regroup = {no, at, until: run.t + G.secs, why: hurt ? 'hurt' : chased ? 'chased' : 'joined', from: [A.x, A.y], by: A.id};
  audit('regroup', run, R.regroup, heroes);
  return R.regroup;
}
/* the others while the passage is held or the party regroups: a melee hero with no foe at them goes to their place
   behind the holder (or to the regroup) and waits there; null: fight as usual */
export function groundGoal(run, h, list){
  const P = run.tac && run.tac.plan; if (!P || !TAC.use.ground || run.scene) return null;
  const reach = ((classOf(h) || {}).range || 1.2) + .7;
  if (list.some(f => f.alive && f.kind !== 'cage' && D(f, h) < reach)) return null;      // a foe at them: they fight it
  if (P.jobs[h.id] === 'hold') return !isTank(h) && (P.door || P.regroup) && P.hold ? P.hold : null;      // (a line-up with no tank: the first at the front holds; the tank's own way is holdTarget)
  if (P.regroup){ const a = P.regroup.at; return Math.hypot(a[0] - h.x, a[1] - h.y) > TAC.regroup.back*.8 ? a : null; }
  const S = P.held && P.held.slot && P.held.slot[h.id]; return S || null;
}
/* a back-liner's spot (sim/run.js pickSpot adds this): a firing lane clear of friends to the kill target, cover from foe
   archers behind a wall or the tank, room from friends while a foe caster is about, kiting towards the tank rather than
   into ground nobody has seen, the healer's safe pocket behind the tank, and the place held or the regroup */
export function spotCtx(run, h, tgt, foes){
  if (!TAC.use.ground) return null;      // (on the road too since build 3, iq-m5-175)
  const P = run.tac && run.tac.plan, d = run.d, healer = (CLASSES[h.cls] || {}).role === 'healer';
  const others = run.heroes.filter(o => o !== h && o.alive && !o.downed), bodies = [...others, ...alliesOf(run)];
  const tank = others.filter(isTank).sort(byId)[0] || others.filter(isFront).sort(byId)[0] || null;
  const live = foes.filter(f => f.alive && f.kind !== 'cage'), archers = live.filter(f => ranged(run, f) && D(f, h) < 13), melee = live.filter(f => !ranged(run, f));
  const casting = live.some(f => foeRole(run, f) === 'caster');
  let pocket = null; if (healer && tank && melee.length){ const mx = melee.reduce((a, f) => a + f.x, 0)/melee.length, my = melee.reduce((a, f) => a + f.y, 0)/melee.length, l = Math.hypot(tank.x - mx, tank.y - my) || 1;
    const pk = TAC.pocket*(isBack(h) ? 1 : .46); pocket = [tank.x + (tank.x - mx)/l*pk, tank.y + (tank.y - my)/l*pk]; }
  const anchor = P && P.regroup ? P.regroup.at : null, slot = P && P.held && P.held.slot ? P.held.slot[h.id] : null, room = P && P.held && P.held.kind === 'pull' ? P.held.room : null;
  const pressed = melee.some(f => D(f, h) < 2.6), aim = tgt && tgt.alive && tgt.team !== h.team && (isBack(h) || !healer) ? tgt : null, lanes = aim ? bodies.filter(o => D(o, aim) > 1.3) : [];      // (a friend at blows with the foe is past the line, not in it)
  const dry = run.elm && isBack(h) && stormAbout(run);      // (lightning about: dry ground under the back line where there is any, sim/elements.js)
  return (x, y) => {
    let s = 0; const a = {x, y};
    if (aim && inLane(a, aim, lanes)) s -= TAC.lane;
    if (archers.length){ let c = 0; for (const f of archers) if (!los(d, f.x, f.y, x, y) || (tank && screened(f, a, tank))) c++; s += TAC.cover*c/archers.length; }
    if (casting) for (const o of others) if (Math.hypot(o.x - x, o.y - y) < 1.5) s -= TAC.spread;
    if (dry && inWater(run, a)) s -= 1.2;
    if (pocket) s -= .7*Math.hypot(pocket[0] - x, pocket[1] - y);
    if (pressed && tank) s -= TAC.kite*Math.max(0, Math.hypot(tank.x - x, tank.y - y) - 2);
    if (!run.explored[Math.floor(y)*d.W + Math.floor(x)]) s -= 3;
    if (anchor){ const e = Math.hypot(anchor[0] - x, anchor[1] - y); if (e > TAC.regroup.back) s -= 2*(e - TAC.regroup.back); }
    if (slot){ const e = Math.hypot(slot[0] - x, slot[1] - y); if (e > .9) s -= 1.6*(e - .9); }
    if (room != null && d.roomOf[Math.floor(y)*d.W + Math.floor(x)] === room) s -= 3;
    return s; };
}
/* an ally of another party while the passage is held or the party regroups: behind the Company's people in the passage,
   or by the regroup (null: as before) */
export function allySpot(run, s, i){
  const P = run.tac && run.tac.plan; if (!P || !TAC.use.ground) return null;
  if (P.regroup){ const a = P.regroup.at, x0 = a[0] - .8 + (i % 3)*.8, y0 = a[1] + .9;      /* (clear of the Company's lanes where a spot near it is, iq-m5-330) */
    for (const [ox, oy] of [[0, 0], [0, .9], [-.9, 0], [.9, 0], [0, 1.8], [-1.8, .9], [1.8, .9]]){ const x = x0 + ox, y = y0 + oy; if ((ox || oy) && !open(run, x, y)) continue; if (laneClear(run, x, y)) return [x, y]; }
    return [x0, y0]; }
  const H = P.held; if (!H || !H.dir) return null;
  const k = Object.keys(H.slot || {}).length + 1 + i, x = H.at[0] + H.dir[0]*(1.05 + .95*k), y = H.at[1] + H.dir[1]*(1.05 + .95*k);
  return open(run, x, y) ? [x, y] : null;
}
/* the plan's next foe for a hero, from those the hero can act on (`list`, already filtered by what the hero has read: the
   boss's servants first, a bulwark held off): the focus, or the next in the kill order; a foe already falling to blows
   in flight, or about to fall to another hero's next blow, is left to them */
export function planTarget(run, h, list, role){
  const P = run.tac && run.tac.plan; if (!P || !list.length || !TAC.use.focus) return null;
  const live = list.filter(f => f.alive), inc = incoming(run), avail = new Set(live.map(f => f.id)), byid = new Map(live.map(f => [f.id, f]));      // (a foe felled earlier this tick is still in the tick's list: never ordered onto)
  const falling = f => (inc.get(f.id) || 0) >= f.hp;
  // a foe nearly dead that this hero is already on: finish it
  const cur = h.target && h.target.alive && avail.has(h.target.id) ? h.target : null;
  if (cur && cur.hp < cur.maxHp*TAC.low && !falling(cur)) return cur;
  // already on one of the first two of the order, in reach: stay on it (no turning about every half second)
  if (cur && !falling(cur) && P.order.slice(0, 2).includes(cur.id) && D(h, cur) <= ((classOf(h) || {}).range || 1.2) + .4) return cur;
  const melee = role === 'tank' || role === 'bruiser' || role === 'skirmisher' || (role === 'healer' && !isBack(h));
  const reach = ((classOf(h) || {}).range || 1.2) + .3;
  // a blade already in a foe stays in it unless the called foe is as close (no walking off a foe mid-swing)
  if (melee && cur && !falling(cur) && D(h, cur) <= reach){ const foc = byid.get(P.focus); if (!foc || D(h, foc) > reach) return cur; }
  const blowOf = o => { const c = CLASSES[o.cls] || {}; return c.dmg ? (c.dmg[0] + c.dmg[1])/2*(o.mult || 1) : 0; };
  const claimed = f => run.heroes.some(o => o !== h && o.alive && !o.downed && o.target === f && o.cd <= .6 && D(o, f) <= ((classOf(o) || {}).range || 1.2) + .2 && blowOf(o) >= f.hp);
  for (const id of P.order){ const f = byid.get(id); if (!f) continue;
    if (falling(f) || claimed(f)) continue;
    if (melee && D(h, f) > (role === 'skirmisher' ? 4.5 : role === 'healer' ? 3 : 4)) continue;      // the front does not run the length of the room past other foes
    audit('order', run, f, list); return f; }
  return null;
}
/* the tank's line: holding a passage (a pull, or one he already stands in) or the regroup, the foes come to him ('wait');
   else, while the foes come on and none is at him, he keeps within a few paces of his back line rather than running
   out to meet them (build 1 measured this alone as worse; with cover, the pocket and the regroup beside it, it is
   build 2's); else null, and he takes the called foe when it is close, else the nearest, as the front always has */
/* the foes that never come on to the line by their role (a monster's healer, archer or caster without a missile of its
   own): the tank waiting at his leash for them stepped out to the foe he could reach and back to the line every other
   tick for ever (Sexton's Cellar, a barrow bowman and two healers, the quest dungeons' seed 102; iq-m5-290) */
const STAYS_BACK = new Set(['healer', 'archer', 'caster']);
export function holdTarget(run, h, list){
  const P = run.tac && run.tac.plan; if (!P || P.jobs[h.id] !== 'hold' || !TAC.use.hold) return null;      // (the open road too since build 3, iq-m5-175: the line in front of the back line)
  const on = list.filter(f => !ranged(run, f) && f.kind !== 'cage' && f.alive && D(f, h) < 1.7).sort((a, b) => D(a, h) - D(b, h) || byId(a, b))[0];
  if (P.door || P.regroup) return on || 'wait';      // holding the passage: he fights what reaches him, and the rest come to him
  if (TAC.use.line && P.back && !on && !list.some(f => f.kit || f.boss || f.lt) && Math.hypot(h.x - P.back[0], h.y - P.back[1]) > TAC.leash && list.some(f => f.alive && f.kind !== 'cage' && !ranged(run, f) && !STAYS_BACK.has(foeRole(run, f)) && D(f, h) < 7)) return 'wait';      // (a master or a lieutenant: he goes to meet it, as its script expects)
  return null;
}
/* the guard (the second at the front, a berserker or a rogue): a melee foe at someone of the back line, close by, first */
export function guardTarget(run, h, list){
  const P = run.tac && run.tac.plan; if (!P || P.jobs[h.id] !== 'guard' || !TAC.use.hold) return null;
  return list.filter(f => f.alive && !ranged(run, f) && f.kind !== 'cage' && f.target && f.target.team === h.team && backOf(f.target) && D(f, f.target) < 2.4 && D(h, f) < 5).sort((a, b) => D(h, a) - D(h, b) || byId(a, b))[0] || null;
}
/* the tank's taunt is kept for when it matters (build 1): a foe close by that has turned on someone else, or the
   opening of a crowded fight; a green leader with no plan spends it as soon as it is ready, as before */
export function tauntNow(run, h, foesNear){
  const P = run.tac && run.tac.plan; if (!P || (h.acumen || .6) < .55 || !TAC.use.taunt) return true;
  const close = foesNear.filter(f => f.kind !== 'cage' && f.alive && D(h, f) < 4);
  if (close.some(f => f.target && f.target !== h && f.target.team === h.team)) return true;      // someone else is being hit
  return close.length >= 2;      // a crowd at him: hold them all (one foe already on him needs no taunt)
}
/* an ally of another party, fighting beside the Company: the same kill order, the nearest when it is far */
export function allyTarget(run, s, foes){
  const P = run.tac && run.tac.plan, near = foes.slice().sort((a, b) => D(a, s) - D(b, s) || byId(a, b));
  if (!P) return near[0];
  const inc = incoming(run);
  for (const id of P.order){ const f = foes.find(q => q.id === id); if (f && (inc.get(f.id) || 0) < f.hp && D(s, f) < 8) return f; }
  return near[0];
}
/* a spot out of the Company's firing lanes for an ally of theirs: the lane from each ranged hero to its target; an ally
   within a pace of one steps to the side, to the nearest free spot clear of every lane (iq-m5-330: it had stepped a
   pace and a half one way only, into a wall, a body or the next lane, and then stood where it was; null: nothing in the
   way, or nowhere clear) */
const laneOff = (h, t, x, y) => { const dx = t.x - h.x, dy = t.y - h.y, l = Math.hypot(dx, dy); if (l < 1) return Infinity; const u = ((x - h.x)*dx + (y - h.y)*dy)/(l*l);
  if (u <= .05 || u >= .95) return Infinity; return Math.hypot(x - (h.x + dx*u), y - (h.y + dy*u)); };
const laneClear = (run, x, y) => run.heroes.every(h => !h.alive || h.downed || !isBack(h) || !h.target || !h.target.alive || laneOff(h, h.target, x, y) >= LANE_STEP.clear);
export const LANE_STEP = {near: .8, clear: .9, steps: [1, 1.5, 2.1, 2.8], back: [1.2, 1.9, 2.7]};      /* (back: paces behind the one shooting, iq-m5-402) */
export function laneStep(run, s, free){
  const lanes = run.heroes.filter(h => h.alive && !h.downed && isBack(h) && h.target && h.target.alive).map(h => [h, h.target]);
  const hit = lanes.find(([h, t]) => laneOff(h, t, s.x, s.y) < LANE_STEP.near); if (!hit) return null;
  const [h, t] = hit, dx = t.x - h.x, dy = t.y - h.y, l = Math.hypot(dx, dy) || 1, px = -dy/l, py = dx/l;
  const base = ((s.x - h.x)*px + (s.y - h.y)*py) >= 0 ? 1 : -1;
  const ok = (x, y) => (!free || free(x, y)) && lanes.every(([a, b]) => laneOff(a, b, x, y) >= LANE_STEP.clear);
  const side = []; for (const d of LANE_STEP.steps) for (const sd of [base, -base]) side.push([s.x + px*sd*d, s.y + py*sd*d]);
  /* a step aside walked straight there first; then behind the one shooting, the party's side of the lane; then a step
     aside the long way round, as before. In a narrow passage held by the Company (the bigger dungeons' long ways in),
     the step aside lay past a wall, through the Company's own bodies, and the ally stood in the lane for seconds on end
     trying to reach it (iq-m5-402) */
  for (const [x, y] of side) if (ok(x, y) && straight(run, s.x, s.y, x, y)) return [x, y];
  for (const k of LANE_STEP.back) for (const o of [0, .6, -.6]){ const x = h.x - dx/l*k + px*o, y = h.y - dy/l*k + py*o; if (ok(x, y) && open(run, x, y)) return [x, y]; }
  for (const [x, y] of side) if (ok(x, y)) return [x, y];
  return null;
}
/* open ground all the way along a short line (a quarter pace at a time) */
const straight = (run, x0, y0, x1, y1) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)*4)); for (let i = 1; i <= n; i++){ if (!open(run, x0 + (x1 - x0)*i/n, y0 + (y1 - y0)*i/n)) return false; } return true; };
/* where an ally of theirs closes on its foe from (14 Nov): with the Company's shots reaching half as far again, an ally
   walking straight at the foe the Company shoots at walked down the length of the lane; it comes in from the side
   instead, at its reach, to a spot clear of every lane (the nearest of those round the foe, a pace or so of walk spared
   for it), kept a second so it does not waver (null: none clear, straight in as before) */
export const APPROACH = {dirs: 12, clear: 1.1, every: 1, lane: 6};
export function allyApproach(run, s, f, reach, free){
  const A = s.appr; if (A && A.id === f.id && A.until > run.t) return A.at;
  const lanes = run.heroes.filter(h => h.alive && !h.downed && isBack(h) && h.target && h.target.alive).map(h => [h, h.target]);
  if (!lanes.length){ s.appr = {id: f.id, until: run.t + APPROACH.every, at: null}; return null; }
  const r = Math.max(.9, reach*.85); let best = null;
  for (let i = 0; i < APPROACH.dirs; i++){ const a = i/APPROACH.dirs*Math.PI*2, x = f.x + Math.cos(a)*r, y = f.y + Math.sin(a)*r;
    if (free && !free(x, y)) continue;
    let cost = Math.hypot(x - s.x, y - s.y);
    for (const [h, t] of lanes){ const dx = t.x - h.x, dy = t.y - h.y, l = Math.hypot(dx, dy); if (l < 1) continue;
      const u = ((x - h.x)*dx + (y - h.y)*dy)/(l*l); if (u <= .05 || u >= .95) continue;
      const off = Math.hypot(x - (h.x + dx*u), y - (h.y + dy*u)); if (off < APPROACH.clear) cost += APPROACH.lane*(APPROACH.clear - off + .5); }
    if (!best || cost < best.c - 1e-9) best = {at: [x, y], c: cost}; }
  s.appr = {id: f.id, until: run.t + APPROACH.every, at: best ? best.at : null}; return s.appr.at;
}
/* in the lane: a body of the given side standing within half a pace of the line between a shooter and its target */
export function inLane(a, t, bodies){ const dx = t.x - a.x, dy = t.y - a.y, l = Math.hypot(dx, dy); if (l < 1) return null;
  for (const b of bodies){ if (b === a || b === t) continue; const u = ((b.x - a.x)*dx + (b.y - a.y)*dy)/(l*l); if (u <= .08 || u >= .92) continue;
    if (Math.hypot(b.x - (a.x + dx*u), b.y - (a.y + dy*u)) < .5) return b; }
  return null; }

/* ------------------------------------------------------------------ timing and leaders (iq-m5-175, build 3 of 4)
   Skills spent for a reason: a hard fight opens with its marks and rallying cries, then the heaviest blows while they
   last; a stun or snare is kept for the foe about to do harm (a caster or healer about to act, a blade on the healer, a
   champion on someone); a mark goes on the called foe and a heavy blow waits a moment for a mark on its way; the big
   skills are kept back as a master's or lieutenant's door nears, and spent in its fight; in an easy fight nothing is held.
   Every hold has an end (TAC.stunHold, TAC.combo), and none outlasts a hard fight turning bad. */
const OFFK = new Set(['flurry', 'bloodprice', 'shockwave', 'hook', 'detonate', 'strike', 'splash', 'chain', 'whirl', 'blast', 'multi', 'dot', 'line', 'judge', 'shatter', 'form', 'meteors', 'roomshot', 'spirits', 'timestop', 'tomb', 'vortex', 'unmake', 'zone', 'leapin', 'leapshot', 'fiendfury', 'pact', 'frenzy', 'buff', 'avenge', 'tauntall']);
const HEAVYK = new Set(['flurry', 'bloodprice', 'detonate', 'strike', 'splash', 'chain', 'blast', 'line', 'judge', 'unmake', 'meteors', 'roomshot', 'dot']);
export const STUNK = new Set(['stun', 'charm', 'tomb']);
const MARKS = new Set(['mark', 'judge', 'shatter']);      // what lays a foe open (the paladin's hammer and the breakers mark as they strike)
const OPENK = new Set(['buff', 'mark']);
/* one of the big ones: slow to come back, and for harm or a rallying cry (never a heal, a revive or a way out) */
export const bigSkill = q => !!q && q.cd >= TAC.bigCd && OFFK.has(q.kind) && !(q.kind === 'zone' && q.holy);
/* a heavy blow: one that hits hard enough to be worth laying the foe open for first */
export const heavySkill = q => !!q && HEAVYK.has(q.kind) && (q.power || 0) >= 1 && q.cd >= 7;
/* a hard fight: a master, lieutenant, champion or elite in it, more foes than heroes, two or more of their healers,
   casters or summoners, or someone already badly hurt; anything else is easy, and in an easy fight nothing is held */
function hardFight(run, heroes, pool){
  if (pool.some(f => f.kit || f.boss || f.lt || f.rank === 'champion' || f.elite)) return true;
  if (pool.length >= heroes.length + 1) return true;
  if (pool.filter(f => { const r = foeRole(run, f); return r === 'healer' || r === 'caster' || r === 'summoner'; }).length >= 2) return true;
  return heroes.some(h => h.hp < h.maxHp*.45);
}
/* the big skills kept for what waits ahead: a master or lieutenant still on the floor, not yet in the fight, within
   TAC.near paces of the leader, and this fight not hard and nobody badly hurt (null: nothing kept) */
function saveFor(run, heroes, pool, L, hard){
  if (!TAC.use.save || !TAC.use.skills || run.scene || run.raid || !run.d || !L || hard || heroes.some(h => h.hp < h.maxHp*.4)) return null;
  const G = (run.foes || []).filter(f => f.alive && f.kit && (f.boss || f.lt) && !pool.includes(f)).sort((a, b) => D(a, L) - D(b, L) || byId(a, b))[0];
  if (!G) return null; const at = G.home || [G.x, G.y], d = Math.hypot(at[0] - L.x, at[1] - L.y);
  return d < TAC.near ? {id: G.id, name: G.name, lt: !!G.lt, d} : null;
}
/* the foe about to do harm, in reach and in sight: a caster, healer or summoner of theirs about to act, a channel under
   way, a blade on someone at the back (the healer most), a champion on anyone; masters and lieutenants are not stunned
   (their channels are cut short instead) (null: none) */
export function dangerFoe(run, h, reach){
  let best = null, bs = 0, side = sideOf(run);      // (side-neutral: a fair bout reads theirs the same way, iq-m5-arena)
  for (const f of run.foes || []){ if (!f.alive || f.team === side || f.kind === 'cage' || f.kit || f.boss || f.lt || !f.aware || f.stunT > run.t || f.yielded || f.fleeing || f.hidden) continue;
    const d = D(f, h); if (d > reach || !los(run.d, h.x, h.y, f.x, f.y)) continue;
    const r = foeRole(run, f), k = kf(run, f), t = f.target; let s = 0;
    const about = f.m ? (f.roleCD == null || f.roleCD < 1.2) : k.heal ? f.cd2 < 1.2 : !!(k.proj && k.aoe && f.cd < .6);
    if ((r === 'healer' || r === 'caster' || r === 'summoner') && about) s = r === 'healer' ? 2.6 : 2.4;
    if (f.cast && !f.cast.cut) s = Math.max(s, 3);
    if (!ranged(run, f) && t && t.team === side && backOf(t) && D(f, t) < 2.4) s = Math.max(s, (CLASSES[t.cls] || {}).role === 'healer' ? 3 : 2.2);
    if (f.rank === 'champion' && t && t.team === side && D(f, t) < 2.2) s = Math.max(s, 2);
    if (!s) continue; s -= d*.05; if (s > bs || (s === bs && best && byId(f, best) < 0)){ bs = s; best = f; } }
  return best;
}
/* a mark on its way to a foe: someone standing (this hero too) with a mark ready that reaches it, the foe worth marking */
function markComing(run, h, T){
  if (!(T.kit || T.boss || T.lt || T.hp > T.maxHp*.4)) return false;
  for (const o of run.heroes){ if (!o.alive || o.downed || o.asleep || (o.skG || 0) > .4) continue; const c = classOf(o) || {}, reach = c.proj ? (c.range || 9) : (c.range || 1.2) + .4;
    if (D(o, T) > reach + .6) continue;
    if ((o.skills || []).some(q => MARKS.has(q.kind) && q.cdT <= 0 && (q.kind !== 'shatter' || T.kit || T.boss || T.elite || T.rank === 'champion'))) return true; }
  return false;
}
/* the order a hero tries their skills in: a hard fight's opening, marks and rallying cries first; in any hard fight a
   mark before the blows it opens the way for (the same list back when nothing changes) */
export function skillOrder(run, h, list){
  const P = run.tac && run.tac.plan; if (!P || !P.hard || !TAC.use.skills) return list;
  const pri = q => P.open && OPENK.has(q.kind) ? 0 : q.kind === 'mark' ? 1 : 2;
  if (!list.some(q => pri(q) < 2)) return list;
  return list.map((q, i) => [q, i]).sort((a, b) => pri(a[0]) - pri(b[0]) || a[1] - b[1]).map(e => e[0]);
}
/* whether a skill goes now, and at whom: false keeps it (the big ones near a lair, a stun kept for danger, a heavy blow
   waiting a moment for a mark), else the skill's context, its target changed where the plan wants it elsewhere */
export function skillGate(run, h, q, X){
  const P = run.tac && run.tac.plan; if (!P || !TAC.use.skills) return X;
  if (!h.skHold || h.skHoldNo !== (run.fightNo || 0)){ h.skHoldNo = run.fightNo || 0; h.skHold = {}; }
  const S = h.skHold, t = run.t, low = h.hp < h.maxHp*.35;
  // lightning where there is water: never through a friend, and where it runs to the most of them (sim/elements.js)
  if (run.elm && STORM_SK.has(q.id)){ const f = stormAim(run, h, X.tgt, X.near, X.reach, (CLASSES[h.cls].dmg[0] + CLASSES[h.cls].dmg[1])/2*(h.mult || 1)*(h.lvF || 1)*(q.power || 1), () => t - (S[q.id] ?? (S[q.id] = t)));
    if (f === false) return false; delete S[q.id]; if (f && f !== X.tgt) return Object.assign({}, X, {tgt: f}); }
  if (run.elm && FROST_SK[q.id] && !frostMind(run, h, q, X)) return false;
  if (run.elm && X.tgt && OFFK.has(q.kind) && (q.burn || CLASSES[h.cls].role === 'caster' && !STORM_SK.has(q.id) && !FROST_SK[q.id]) && !flameMind(run, h, X.tgt)) return false;
  if (run.elm && CRACK_SK[q.id] && X.tgt){ const F = CRACK_SK[q.id], at = F[1] === 'me' ? h : X.tgt; if (!heavyMind(run, h, at.x, at.y, F[0])) return false; }
  if (run.elm && q.kind === 'leapin' && X.tgt && !heavyMind(run, h, X.tgt.x, X.tgt.y, (q.r || 2)*.75, true)) return false;      /* nor the ice broken under one's own */
  // the big ones kept for the master or lieutenant ahead (never when this hero is in trouble)
  if (P.save && bigSkill(q) && !low){ audit('save', run, h, q); return false; }
  // a stun or snare: kept for the foe about to do harm (a hard fight only; held at most TAC.stunHold, then on the focus)
  if (STUNK.has(q.kind) && TAC.use.stun && P.hard){
    const d = dangerFoe(run, h, X.reach); if (d) return Object.assign({}, X, {tgt: d, why: 'danger'});
    if (S[q.id] == null) S[q.id] = t; if (t - S[q.id] < TAC.stunHold && !low) return false;
    return Object.assign({}, X, {why: 'focus'}); }
  // a mark: on the called foe when it is in reach and not already laid open
  if (q.kind === 'mark' && TAC.use.combo){ const f = (run.foes || []).find(z => z.id === P.focus && z.alive);
    if (f && f !== X.tgt && !(f.vuln && f.vuln.until > t) && D(h, f) <= X.reach && los(run.d, h.x, h.y, f.x, f.y)) return Object.assign({}, X, {tgt: f}); return X; }
  // a heavy blow in a hard fight: on a foe laid open it goes at once; with a mark on its way, it waits a moment for it
  if (heavySkill(q) && TAC.use.combo && P.hard && X.tgt && X.tgt.kind !== 'cage' && X.tgt.alive){
    const T = X.tgt; if (T.vuln && T.vuln.until > t){ delete S[q.id]; return Object.assign({}, X, {combo: true}); }
    if (!low && markComing(run, h, T)){ if (S[q.id] == null) S[q.id] = t; if (t - S[q.id] < TAC.combo){ audit('wait', run, h, q); return false; } } }
  return X;
}
/* the skill went: its hold, if any, is over; a heavy blow on a foe laid open is told (the plan's combo) */
export function skillDone(run, h, q, X){ if (h.skHold) delete h.skHold[q.id];
  if (X && X.combo) audit('combo', run, h, q, X.tgt);
  if (X && STUNK.has(q.kind) && X.why) audit('stun', run, h, X.tgt, X.why === 'danger');      // counted as cast, not as tried (iq-m5-225)
  const P = run.tac && run.tac.plan; if (P && P.great && bigSkill(q)) audit('spent', run, h, q); }

/* ------------------------------------------------------------------ masters and lieutenants that lead (4A, from Grade V)
   A master or lieutenant calls a target every so often (the softest hero it can see that is not the tank, the more so
   when hurt) and its servants (those it raised, and those of its own room) turn on that hero together for a few
   seconds; its own marked moves go to that hero too, as fair as ever (the same telegraph, the same time to read it).
   The tank's taunt still pulls them back. */
export function masterCall(run, f, heroes){
  if (!TAC.use.call || !f.kit || witOf(run) < TAC.call.grade || run.scene || run.raid || !f.aware) return null;
  const R = run.tac || (run.tac = {plan: null, foes: {}, mark: null, calls: 0, foeCalls: 0, lastKind: null}), C = R.mcalls || (R.mcalls = {}), t = run.t;
  let c = C[f.id]; if (c && (c.until <= t || !heroes.some(h => h.id === c.on))){ delete C[f.id]; c = null; }
  if (c) return c;
  const last = (R.mcallAt || (R.mcallAt = {}))[f.id]; if ((f.ft || 0) < TAC.call.first || (last != null && t - last < TAC.call.every)) return null;
  const cands = heroes.filter(h => !isTank(h) && /* (never a tank: every one left out, not only the first, as a party may field two; iq-m5-316) */ !(h.hidden > t) && D(h, f) < TAC.call.reach && los(run.d, f.x, f.y, h.x, h.y)); if (!cands.length) return null;
  const sc = h => (SOFT[h.cls] != null ? SOFT[h.cls] : 1) + (1 - h.hp/h.maxHp) - .08*D(h, f);      // (the soft first: a hurt blade only before a whole archer when badly hurt)
  const on = cands.sort((a, b) => sc(b) - sc(a) || byId(a, b))[0];
  R.mcallAt[f.id] = t; c = C[f.id] = {by: f.id, on: on.id, t0: t, until: t + TAC.call.dur, room: f.room, lt: !!f.lt, told: false};
  audit('mcall', run, c, f, heroes); return c;
}
/* the call a foe answers: its master's or lieutenant's (it raised them, or they share its room), while it lasts */
export function callFor(run, f){
  const C = run.tac && run.tac.mcalls; if (!C || f.kit || f.boss || f.lt || f.team !== 1) return null;
  for (const id in C){ const c = C[id]; if (c.until > run.t && (f.summoned === c.by || (f.room >= 0 && f.room === c.room))) return c; }
  return null;
}
/* the called hero, for a master's own marked move (null: no call, or the hero is not among those it would aim at) */
export function calledOf(run, f, among){ const c = run.tac && run.tac.mcalls && run.tac.mcalls[f.id]; if (!c || c.until <= run.t) return null; return among.find(h => h.id === c.on) || null; }
/* guards (from Grade III): the blades nearest a master or lieutenant, in its own room, step into the way of the hero
   coming for it (the tank first), standing between them; {h, at, K} or null */
export function guardOf(run, f, cands){
  if (!TAC.use.guard || witOf(run) < TAC.guard.grade || f.kit || f.boss || f.lt || f.rank === 'champion' || ranged(run, f) || run.scene || run.raid || f.room == null || f.room < 0 || f.minion && !f.summoned) return null;
  const R = run.tac || (run.tac = {plan: null, foes: {}, mark: null, calls: 0, foeCalls: 0, lastKind: null}), blk = run.tick - run.tick % TAC.every;
  if (R.guardBlk !== blk){ R.guardBlk = blk; R.guards = {};
    for (const K of (run.foes || []).filter(q => q.alive && q.aware && q.kit && q.room >= 0).sort(byId)){
      const g = run.foes.filter(q => q !== K && q.alive && q.aware && q.team === K.team && q.kind !== 'cage' && !q.kit && !q.lt && q.rank !== 'champion' && !ranged(run, q) && q.room === K.room && D(q, K) < TAC.guard.r).sort((a, b) => D(a, K) - D(b, K) || byId(a, b)).slice(0, TAC.guard.n);
      for (const q of g) R.guards[q.id] = K.id; } }
  const kid = R.guards[f.id]; if (kid == null) return null; const K = run.foes.find(q => q.id === kid && q.alive); if (!K) return null;
  const T = cands.filter(h => !isBack(h) && D(h, K) < 4.5).sort((a, b) => (isTank(b) - isTank(a)) || D(a, K) - D(b, K) || byId(a, b))[0];
  if (!T) return null; const l = D(T, K) || 1, s = Math.min(.95, l*.5);
  // the hero already at blows with its master (iq-m5-337d): the place between them is inside the two bodies, and the guard
  // kept walking at it, pushed off round them for the rest of the fight; it turns on that hero where it can reach him
  if (l < TAC.guard.at) return {h: T, at: null, K};
  return {h: T, at: [T.x + (K.x - T.x)/l*s, T.y + (K.y - T.y)/l*s], K};
}
/* a summoning placed with intent (from Grade III): one of each summoning rises by the back line, at the softest hero the
   summoner can see, on the side away from the tank (a bowman a few paces off with a clear shot), inside the summoner's
   room; `ok(x, y)` is open ground; null: the old way, beside the summoner */
export function placeAdd(run, f, ranged_, rnd, ok){
  if (!TAC.use.place || witOf(run) < TAC.place.grade || run.scene || run.raid || !run.d) return null;
  const H = (run.heroes || []).filter(h => h.alive && !h.downed && backOf(h) && D(h, f) < 11 && los(run.d, f.x, f.y, h.x, h.y)); if (!H.length) return null;
  const tank = run.heroes.filter(h => h.alive && !h.downed && isTank(h)).sort(byId)[0];
  const T = H.sort((a, b) => ((SOFT[b.cls] || 1) - (SOFT[a.cls] || 1)) || D(a, f) - D(b, f) || byId(a, b))[0];
  const r0 = ranged_ ? 4 : 1.7, base = tank && D(tank, T) > .5 ? Math.atan2(T.y - tank.y, T.x - tank.x) : Math.atan2(T.y - f.y, T.x - f.x);
  for (let k = 0; k < 8; k++){ const a = base + (k % 2 ? 1 : -1)*Math.ceil(k/2)*.55 + (rnd() - .5)*.3, x = T.x + Math.cos(a)*r0, y = T.y + Math.sin(a)*r0;
    if (!ok(x, y) || (f.room >= 0 && cellRoom(run, x, y) !== f.room) || (ranged_ && !los(run.d, x, y, T.x, T.y))) continue;
    if (run.heroes.some(h => h.alive && Math.hypot(h.x - x, h.y - y) < .9) || run.foes.some(q => q.alive && Math.hypot(q.x - x, q.y - y) < .7)) continue;
    audit('place', run, T, [x, y], f); if (run.tac) run.tac.placed = {on: T.id, t: run.t}; return [x, y]; }
  return null;
}

export const tacAudit = (k, run, a, b, c) => audit(k, run, a, b, c);
/* the policing's eyes (tools/police/tactics.mjs sets globalThis.__IQ_TAC): every plan made and every order given, read
   only, never changing a fight */
function audit(k, run, a, b, c){ const A = globalThis.__IQ_TAC; if (!A) return;
  if (k === 'plan'){ A.plans = (A.plans || 0) + 1; const f = b.find(q => q.id === a.focus); if (!f || !f.alive) (A.bad || (A.bad = [])).push('a plan called a fallen foe');
    if (a.leader == null || !c.some(h => h.id === a.leader)) (A.bad || (A.bad = [])).push('a plan with no leader standing');
    for (const h of c) if (!a.jobs[h.id]) (A.bad || (A.bad = [])).push(`${h.cls} with no job in the plan`);
    const key = c.map(h => h.cls).sort().join(','); (A.lineups || (A.lineups = {}))[key] = (A.lineups[key] || 0) + 1; }
  if (k === 'order'){ A.orders = (A.orders || 0) + 1; if (!a.alive || !b.includes(a)) (A.bad || (A.bad = [])).push('an order onto a foe fallen or out of reach'); }
  if (k === 'door'){ const n = A.doors || (A.doors = []), E = (run.charter && run.charter.edicts) || [], T0 = (run.charter && run.charter.temperament) || 'Steady';
    const Hh = b.find(h => h.id === a.by) || b[0];
    n.push({kind: a.kind, at: a.at.slice(), t: run.t, until: a.until, standoff: a.standoff, room: a.room, by: a.by, heroes: b.map(h => [h.id, h.x, h.y]), foes: c.length, archers: c.filter(f => ranged(run, f)).length, ratio: weightRatio(run, b, c), far: Hh ? shootersOut(run, Hh, b, c) : 0, n: b.length, temper: T0, doors: E.includes('doors'), master: c.some(f => f.kit || f.boss),
      uncleared: a.kind === 'pull' ? run.foes.filter(f => f.alive && f.kind !== 'cage' && !c.includes(f) && Math.hypot(f.x - a.at[0], f.y - a.at[1]) < 7 && cellRoom(run, f.x, f.y) !== a.room).length : 0, grade: run.grade || 1});
    if (a.kind === 'pull' && b.some(h => Math.hypot(h.x - a.at[0], h.y - a.at[1]) > TAC.pullBack + 1.5)) (A.bad || (A.bad = [])).push('a pull with a hero left more than a few paces off'); }
  if (k === 'regroup'){ (A.regroups || (A.regroups = [])).push({at: a.at.slice(), from: a.from, why: a.why, t: run.t, grade: run.grade || 1});
    if (a.from && Math.hypot(a.at[0] - a.from[0], a.at[1] - a.from[1]) > TAC.regroup.far + .5) (A.bad || (A.bad = [])).push('a regroup further back than a few paces'); }
  if (k === 'retreat'){ (A.retreats || (A.retreats = [])).push(a); }
  if (k === 'stair'){ (A.stairs || (A.stairs = [])).push(a); }      // the read at each stair down (iq-m5-225)
  if (k === 'ratio'){ (A.ratios || (A.ratios = [])).push([Math.round(a*100)/100, b]); }
  if (k === 'why'){ const w = A.why || (A.why = {}); w[a] = (w[a] || 0) + 1; }
  if (k === 'flee' || k === 'hang' || k === 'screen'){ A[k] = (A[k] || 0) + 1; if (k === 'hang' && b && run.t > b.standoff + .1) (A.bad || (A.bad = [])).push('archers hanging back past the stand-off'); }
  // build 3 (iq-m5-175): the skills' timing, the masters' calls, the guards, the summonings placed
  if (k === 'save' || k === 'wait' || k === 'combo' || k === 'spent'){ A[k] = (A[k] || 0) + 1; if (k === 'save'){ const P = run.tac && run.tac.plan; if (P && P.hard) (A.bad || (A.bad = [])).push('a big skill kept back in a hard fight'); } (A.byCls || (A.byCls = {}))[a.cls + '.' + k] = ((A.byCls || {})[a.cls + '.' + k] || 0) + 1; }
  if (k === 'saving'){ (A.savings || (A.savings = [])).push({t: run.t, d: a.save.d, lt: a.save.lt, grade: run.grade || 1}); }
  if (k === 'stun'){ const s = A.stuns || (A.stuns = {danger: 0, focus: 0}); s[c ? 'danger' : 'focus']++; (A.byCls || (A.byCls = {}))[a.cls + '.stun'] = ((A.byCls || {})[a.cls + '.stun'] || 0) + 1; }
  if (k === 'mcall'){ (A.mcalls || (A.mcalls = [])).push({t: run.t, on: a.on, by: a.by, grade: run.grade || 1, ally: !(c || []).some(h => h.id === a.on), tank: (c || []).some(h => h.id === a.on && isTank(h)), lt: a.lt});
    if (witOf(run) < TAC.call.grade) (A.bad || (A.bad = [])).push('a master called a target below Grade V'); }
  if (k === 'servant' || k === 'guard'){ A[k] = (A[k] || 0) + 1; }
  if (k === 'place'){ (A.places || (A.places = [])).push({t: run.t, d: Math.hypot(a.x - b[0], a.y - b[1]), room: cellRoom(run, b[0], b[1]), want: c.room, grade: run.grade || 1}); }
  if (k === 'ahead'){ (A.aheads || (A.aheads = [])).push({t: run.t, id: a.id, how: b, seed: run.seed, at: c}); }
  if (k === 'foe'){ const g = (run.grade || 1) <= 2 ? 'low' : (run.grade || 1) <= 4 ? 'mid' : 'high', key = `${g}.${a}.${b}`; (A.foe || (A.foe = {}))[key] = (A.foe[key] || 0) + 1; }
}
/* ------------------------------------------------------------------ the foes' plan */
/* a foe's pick among the heroes (and a teamed party's fighters) it can reach, by role, grade and family. `cands` are the
   heroes standing (already narrowed by what hides from it); returns null to keep the old pick (nearest) */
const PACK_STICK = .6;      // how much softer another mark must be before a pack beast leaves its own
export function foeTarget(run, f, cands, o){
  if (!cands.length || !TAC.use.foes || f.kit || f.boss || f.lt || f.rank === 'champion') return null;      // masters, lieutenants, champions and guardians keep their scripts (build 3)
  const k = kf(run, f), r = foeRole(run, f), sh = sharpOf(run, f), st = styleOf(f), los = o && o.los;
  { const call = TAC.use.call && callFor(run, f); if (call){ const h = cands.find(q => q.id === call.on); if (h && D(h, f) < 11 && (!k.proj || (backOf(h) && (!los || los(f, h))))){ audit('servant', run, f, call); if (k.proj) audit('foe', run, 'ranged', isFront(h) || h.cls === 'rogue' ? 'front' : 'back'); return h; } } }      // their master's call: the servants turn on that hero together (iq-m5-175; its archers and casters only when the one called is at the back, else they keep to the soft)
  const tank = cands.filter(isTank).sort(byId)[0] || null;
  if (k.proj && TAC.use.ranged){
    // archers and casters: the softest they can see, the tank's body in the line of the shot weighing against it
    const rng = (k.range || 5)*((o && o.rangeK) || 1) + 2, n0 = cands.reduce((a, b) => D(b, f) < D(a, f) || (D(b, f) === D(a, f) && byId(b, a) < 0) ? b : a);
    const pick = cands.map(h => { const d = D(f, h)/RANGE_K; if (d*RANGE_K > rng && h !== n0) return null; if (los && !los(f, h)) return {h, s: d + 6, hid: true};      /* (a pace weighed against the soft target as a pace was before the reaches grew by half: the back line standing further off is no less tempting, 14 Nov) */
      let soft = ((SOFT[h.cls] != null ? SOFT[h.cls] : 1) + (h.cls === 'cleric' && isBack(h) ? TAC.farHeal : 0))*TAC.soft*sh;      /* (farHeal: the healer in the back line stands a pace and a half further off, and is no less tempting to a sharp archer) */
      if (tank && h !== tank && screened(f, h, tank)) soft *= TAC.shield;
      return {h, s: d - soft - (h.maxHp - h.hp)*.004}; }).filter(Boolean).sort((a, b) => a.s - b.s || byId(a.h, b.h));
    /* (the policing counts the soft target only for an archer free to choose: one with a blade at arm's reach shoots
       that blade, cornered or backing off, and is counted apart; since monsters are never left unfought, iq-m5-289, a
       cornered archer fights on and its picks had pulled the measure down: iq-m5-290) */
    const kr = (k.range || 5)*((o && o.rangeK) || 1), shot = p => !p.hid && D(f, p.h) <= kr - .05, cur = pick.find(p => p.h === f.target && !shot(p));
    const got = cur && !shot(pick[0]) && cur.s - pick[0].s < PACK_STICK ? cur.h : pick.length ? pick[0].h : null;      /* (412: walking to a mark it cannot shoot yet, it keeps to it unless another it cannot shoot either is clearly better: two near-even marks out of reach, one seen a step up a passage and the other a step down, flipped it every tick and it stepped up and back for good, Plague acid slug at Weeping seed 19860) */
    if (got) audit('foe', run, 'ranged', cands.some(h => D(h, f) < 2.4) ? 'close' : got === tank ? 'tank' : isFront(got) || got.cls === 'rogue' ? 'front' : 'back'); return got; }
  const near = cands.slice().sort((a, b) => D(a, f) - D(b, f) || byId(a, b)), n0 = near[0], d0 = D(n0, f);
  if (k.proj) return null;
  if ((r === 'brute' || r === 'lieutenant') && TAC.use.brute){
    // brutes hold the front: the nearest at the front when not much further than the nearest of all
    const ranks = st === 'ranks' && witOf(run) >= 3 ? guardCaster(run, f, cands) : null; if (ranks) return ranks;
    const fr = near.find(h => isFront(h)), got = fr && D(fr, f) < d0 + 1.8 ? fr : n0; audit('foe', run, 'brute', isFront(got) ? 'front' : 'back'); return got; }
  if ((r === 'skirmisher' || r === 'minion') && TAC.use.pack){
    if (st === 'press' || st === 'hold' || witOf(run) <= 2) return null;      // the undead and the constructs press on at whatever is nearest; at Grades I and II a pack goes for whoever is not the tank (by role only, 4A)
    const back = near.filter(h => !isTank(h)); if (!back.length) return null;
    // a pack or a swarm hunts the soft: the softest within a few paces of the nearest, sharper by grade
    const sc = h => D(h, f) - (SOFT[h.cls] || 0)*.5*sh, best = back.slice().sort((a, b) => sc(a) - sc(b) || byId(a, b))[0], cur = back.includes(f.target) ? f.target : null;
    const got = cur && sc(cur) - sc(best) < PACK_STICK ? cur : best; audit('foe', run, 'pack', backOf(got) ? 'back' : 'front'); return got; }      /* (kept on its mark unless another is clearly softer: two near-even marks flipped it every tick and it shuffled in place between them, the stillness watchdog, R1) */
  return null;
}
function screened(f, h, tank){ const dx = h.x - f.x, dy = h.y - f.y, l = Math.hypot(dx, dy); if (l < 1.2) return false;
  const u = ((tank.x - f.x)*dx + (tank.y - f.y)*dy)/(l*l); if (u <= .1 || u >= .95) return false;
  return Math.hypot(tank.x - (f.x + dx*u), tank.y - (f.y + dy*u)) < .75; }
/* the ranks (from Grade III) guard their casters: a brute turns on the hero closest to a caster, healer or summoner of
   its own side that is under attack */
function guardCaster(run, f, cands){
  const mine = run.foes.filter(q => q !== f && q.alive && q.aware && q.team === f.team && !q.kit && ['healer', 'caster', 'summoner'].includes(foeRole(run, q)) && D(q, f) < 5).sort(byId);
  for (const c of mine){ const h = cands.filter(x => !isBack(x) && D(x, c) < 2.2).sort((a, b) => D(a, c) - D(b, c) || byId(a, b))[0]; if (h) return h; }
  return null; }
/* from Grade III a pack going for the back line goes round the tank's flank, not through his shield: a point beside the
   target on the side away from the tank, while the tank stands near the straight way there (null: go straight) */
export function flankPoint(run, f, tgt, cands){
  if (witOf(run) < 3 || isTank(tgt)) return null; const st = styleOf(f); if (st !== 'pack' && st !== 'swarm') return null;
  const T = cands.filter(isTank).sort(byId)[0]; if (!T) return null;
  const dx = tgt.x - f.x, dy = tgt.y - f.y, l = Math.hypot(dx, dy); if (l < 2.4) return null;
  const u = ((T.x - f.x)*dx + (T.y - f.y)*dy)/(l*l); if (u <= 0 || u >= 1) return null;
  const off = Math.hypot(T.x - (f.x + dx*u), T.y - (f.y + dy*u)); if (off > 1.5) return null;
  const side = ((T.x - f.x)*(-dy) + (T.y - f.y)*dx) >= 0 ? -1 : 1;      // the side away from the tank
  return [tgt.x - dx/l*1.2 - dy/l*side*TAC.flank, tgt.y - dy/l*1.2 + dx/l*side*TAC.flank];
}
/* the foes on the ground (iq-m5-171, 4A): a badly hurt beast of a hunting family breaks off and circles back; their
   answer to a held passage (archers hang back out of its lane until the stand-off ends, casters drop their blasts into
   it, brutes force the doorway); and from Grade III their archers and casters keep a brute or a minion between
   themselves and the heroes' blades. `mv(f, x, y)` walks the foe; returns true when the tick is spent on it */
export function foeGround(run, f, k, tgt, heroes, mv){
  if (!TAC.use.foes || f.kit || f.boss || f.lt || f.rank === 'champion' || run.raid || f.meetOf != null || !run.d.roomOf) return false;
  const d = run.d, g = witOf(run), st = styleOf(f), sh = sharpOf(run, f), R = run.tac || {};
  if (run.scene && !(TAC.use.form && k.proj)) return false;      // on the road (build 3, iq-m5-175): only the formations, archers behind their blades
  // flight by family: a hunting family's beast, badly hurt, breaks off a few seconds and circles back (the undead and the
  // constructs never; from Grade III)
  if (TAC.use.flee && !run.scene && g >= 3 && st === 'pack' && !f.elite && !f.minion && !f.fledOnce && f.hp > 0 && f.hp < f.maxHp*TAC.flee.hp){ f.fledOnce = true; if (((f.id | 0)*7919 % 100) >= TAC.flee.p*100) return false; f.flight = run.t + TAC.flee.secs; audit('flee', run, f); (R.flees || (R.flees = [])).push(f.id); }
  if (f.flight > run.t){ const n = heroes.slice().sort((a, b) => D(a, f) - D(b, f) || byId(a, b))[0];
    if (n){ const l = D(n, f) || 1; for (const a of [0, .7, -.7, 1.4, -1.4]){ const ca = Math.cos(a), sa = Math.sin(a), ux = (f.x - n.x)/l, uy = (f.y - n.y)/l, x = f.x + (ux*ca - uy*sa)*2, y = f.y + (ux*sa + uy*ca)*2;
      if (open(run, x, y)){ mv(f, x, y); return true; } } }
    return false; }
  const P = R.plan, H = P && P.held;
  // archers hang back out of a held passage's lane until the stand-off ends (from Grade III; I and II come on)
  if (H && k.proj && sh >= .8 && run.t < H.standoff && cellRoom(run, f.x, f.y) >= 0 && H.foes.includes(f.id)){
    const rng = (k.range || 5) + .5, out = heroes.filter(h => cellRoom(run, h.x, h.y) >= 0 && D(h, f) <= rng && los(d, f.x, f.y, h.x, h.y));
    if (!out.length){ const seen = (x, y) => los(d, x, y, H.at[0], H.at[1]) || (H.mouth && los(d, x, y, H.mouth[0], H.mouth[1]));
      if (!seen(f.x, f.y)){ f.facing = (H.at[0] - f.x - (H.at[1] - f.y)) > 0 ? 1 : -1; audit('hang', run, f, H); return true; }
      if (!f.hideAt || f.hideT < run.t){ f.hideT = run.t + 1.5; f.hideAt = null; const r0 = cellRoom(run, f.x, f.y); let best = null;
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++){ const x = Math.floor(f.x) + dx + .5, y = Math.floor(f.y) + dy + .5; if (cellRoom(run, x, y) !== r0 || !open(run, x, y) || seen(x, y)) continue;
          const c = Math.abs(dx) + Math.abs(dy); if (!best || c < best[2]) best = [x, y, c]; }
        f.hideAt = best; }
      if (f.hideAt){ mv(f, f.hideAt[0], f.hideAt[1]); audit('hang', run, f, H); return true; } } }
  // lightning has run through the water they stand in: the archers and casters that think go up on dry ground between shots
  if (k.proj && sh >= .8 && st !== 'pack' && f.cd > .3 && run.elm){ if ((run.tick + f.id) % 10 === 0){ const q = dryStep(run, f); f.dryAt = q && tgt && Math.hypot(tgt.x - q[0], tgt.y - q[1]) < (k.range || 5)*.95 && los(d, q[0], q[1], tgt.x, tgt.y) ? q : null; }
    if (f.dryAt && Math.hypot(f.dryAt[0] - f.x, f.dryAt[1] - f.y) > .3){ mv(f, f.dryAt[0], f.dryAt[1]); audit('dry', run, f); return true; } }
  // formations: an archer or caster keeps one of its own blades between itself and the heroes' (from Grade III, the
  // families that think; between shots)
  if (TAC.use.form && k.proj && g >= 3 && st !== 'press' && st !== 'hold' && f.cd > .3){
    if ((run.tick + f.id) % 10 === 0){ f.screenAt = null;
      const blade = heroes.filter(h => !isBack(h)).sort((a, b) => D(a, f) - D(b, f) || byId(a, b))[0];
      if (blade && D(blade, f) < 5.5){
        const mates = run.foes.filter(q => q !== f && q.alive && q.aware && q.team === f.team && q.kind !== 'cage' && !ranged(run, q) && !q.kit && D(q, f) < 4.5).sort((a, b) => D(a, f) - D(b, f) || byId(a, b));
        const shielded = mates.some(q => screened(blade, f, q));
        if (mates.length && !shielded){ const m = mates[0], l = D(m, blade) || 1, x = m.x + (m.x - blade.x)/l*TAC.screen, y = m.y + (m.y - blade.y)/l*TAC.screen, rng = (k.range || 5)*.95;
          if (open(run, x, y) && tgt && Math.hypot(tgt.x - x, tgt.y - y) < rng && los(d, x, y, tgt.x, tgt.y) && Math.hypot(blade.x - x, blade.y - y) > D(blade, f) - .3) f.screenAt = [x, y]; } } }
    if (f.screenAt && Math.hypot(f.screenAt[0] - f.x, f.screenAt[1] - f.y) > .3){ mv(f, f.screenAt[0], f.screenAt[1]); audit('screen', run, f); return true; } }
  return false;
}
/* a foe caster's mark while a passage is held: the hero in it with the most friends about them (a blast into the passage) */
export function passTarget(run, f, heroes){
  const H = run.tac && run.tac.plan && run.tac.plan.held; if (!H || !TAC.use.foes || f.kit || f.boss || f.lt || foeRole(run, f) !== 'caster' || sharpOf(run, f) < .8) return null;
  const seen = heroes.filter(h => D(h, f) < 7 && los(run.d, f.x, f.y, h.x, h.y)); if (!seen.length) return null;
  const crowd = h => heroes.filter(o => o !== h && D(o, h) < 1.6).length;
  return seen.sort((a, b) => crowd(b) - crowd(a) || D(a, f) - D(b, f) || byId(a, b))[0];
}
/* the foes' plan, one per side of theirs (the dungeon's own, and a rival guild's brawlers fighting to their own): who they
   are going for now, for their calls; rethought with the heroes' */
export function foePlans(run, heroes){
  const R = run.tac || (run.tac = {plan: null, foes: {}, mark: null, calls: 0, foeCalls: 0, lastKind: null});
  if (run.tick % TAC.every) return R.foes;
  const out = {};
  for (const f of (run.foes || []).filter(q => q.alive && q.aware && q.team === 1 && q.kind !== 'cage').sort(byId)){ const key = f.meetOf != null ? 'rival' : 'own';
    const G = out[key] || (out[key] = {n: 0, on: {}, sharp: sharpOf(run, f), style: {}});
    G.n++; if (f.target && f.target.team === 0) G.on[f.target.id] = (G.on[f.target.id] || 0) + 1; const s = styleOf(f); G.style[s] = (G.style[s] || 0) + 1; }
  for (const key in out){ const G = out[key], ids = Object.keys(G.on).map(Number).sort((a, b) => G.on[b] - G.on[a] || a - b), top = ids[0];
    G.focus = top != null && G.on[top] >= 2 ? top : null; const prev = R.foes[key]; G.since = prev && prev.focus === G.focus ? prev.since : run.t; }
  R.foes = out; return out;
}

/* ------------------------------------------------------------------ calls (5A): the words, written once
   Plain, natural and short, said in the leader's own voice (sim/talk.js voiceLine); never the same line twice running
   (sim/talk.js freshBark). The chronicle names who called it. */
export const CALLS = {
  healer:   {say: ['Their healer first!', 'Get the healer!', 'Down the one mending them!', 'Stop that healer!', 'Healer first, then the rest!'],
             log: ['{L} calls their healer first.', '{L} points out their healer: it goes down first.', 'At {L}\'s word the party turns on their healer.']},
  caster:   {say: ['Caster first!', 'Get the caster!', 'Down the spellcaster!', 'Stop that caster before it lets fly!'],
             log: ['{L} calls the caster first.', '{L} wants the caster down before it lets fly.', 'At {L}\'s word the party turns on the caster.']},
  summoner: {say: ['Get the summoner!', 'Kill the caller first!', 'Stop the one calling them up!'],
             log: ['{L} calls the summoner first, before it calls up more.', '{L} wants the summoner down before anything else.']},
  archer:   {say: ['Archers first!', 'Get the archer!', 'Bring down the archer!', 'Take the bowman!'],
             log: ['{L} calls the archer first.', '{L} turns the party on the archer.']},
  focus:    {say: ['On this one!', 'All together, this one!', 'With me, this one first!', 'Together now!'],
             log: ['{L} calls the party onto {F}.', '{L} picks {F} to bring down first.']},
  peel:     {say: ['Over here!', 'Face me, not them!', 'I\'ve got it!', 'Leave them be!']},
  ally:     {log: ['{A} take the same foe as the party, at {L}\'s call.', '{A} follow {L}\'s call.']},
  foe:      {say: ['Go for the healer!', 'The healer! Cut them down!', 'Take the soft ones!', 'Get past the shield!', 'Kill the mage!', 'Behind the big one!'],
             log: ['Their side turns on {H}.', 'They go for {H}, past the shields.', 'Their blows and shots turn to {H}.']},
  pack:     {log: ['The pack turns on {H}.', 'They circle round towards {H}.', 'They hunt {H}, away from the shields.']},
  /* the ground (iq-m5-171) */
  pull:     {say: ['Back to the door!', 'Into the passage, let them come!', 'Back! Make them come to us!', 'Pull back, hold the doorway!'],
             log: ['{L} draws the foes out, then pulls back into the passage: they must come through the doorway.', 'At {L}\'s word the party steps back into the passage to meet them at the doorway.', '{L} draws them out and back into the passage, to take them a few at a time.']},
  hold:     {say: ['Hold here!', 'Let them come to us!', 'Hold the passage!', 'Nobody steps out!'],
             log: ['{L} holds the passage and lets them come.', 'The party holds the passage: the foes must come to them.', 'At {L}\'s word nobody steps out of the passage: let them come.', '{L} plants the line in the passage and waits for them.']},
  regroup:  {say: ['Back to me!', 'On me, pull together!', 'Fall in on me!', 'Give ground, to me!'],
             log: ['{L} calls the party back a few paces to regroup.', 'The line gives a little ground and pulls together round {L}.', 'At {L}\'s word they step back together, then press on again.', 'The party gives a few paces at {L}\'s call and closes up again.', '{L} pulls the line back a step to stop it coming apart.']},
  help:     {say: ['Help me!', 'Get it off me!', 'I\'m beset, help!', 'It\'s right on top of me!', 'Somebody, quickly!', 'I can\'t shake this one!']},
  door:     {say: ['Break through!', 'Force the door!', 'Through them!', 'Drag them out!'],
             log: ['They throw themselves at the doorway.', 'The brutes try to force their way through the doorway.']},
  hang:     {log: ['Their archers hang back out of sight of the doorway.', 'Their archers will not show themselves to the passage.']},
  blast:    {log: ['Their caster sends a blast into the passage.', 'A spell comes down the passage at the party.']},
  flee:     {log: ['{F} breaks off, badly hurt, and circles out of reach.', '{F} limps off, then turns back to the fight.', 'Badly hurt, {F} breaks away to circle back.']},
  /* a master's turn answered (R10c) */
  ph_wrath:  {log: ['{L} pulls the line in behind the shields as {M} rages.', 'At {L}\'s word the party braces for harder blows.']},
  ph_summons: {log: ['{L} turns the party on what {M} called up first.', '{L} calls the servants first: {M} shelters behind them.']},
  ph_arena:  {log: ['{L} spreads the party out, off the breaking ground.', 'At {L}\'s word they spread and watch their feet.']},
  ph_shell:  {log: ['{L} calls everyone onto the shell.', 'At {L}\'s word every blow goes into the shell.']},
  ph_retreat: {log: ['{L} sends the tank after {M}, the bows keeping their lanes.', '{L} calls the chase: after {M}, the shields in front.']},
  ph_last:   {log: ['{L} calls for everything they kept: {M} is at its last.', 'Now they let loose all they saved, at {L}\'s word.']},
  /* timing and leaders (iq-m5-175) */
  combo:    {say: ['Now, while it\'s open!', 'It\'s marked, hit it!', 'There, now!', 'While the mark holds!']},
  stun:     {say: ['Not this time!', 'Stay down!', 'Hold still!', 'Not on my watch!']},
  ahead:    {say: ['Brace!', 'I\'ve got you!', 'Hold on, it\'s coming!', 'Shield up!']},
  save:     {log: ['{L} keeps the heavy blows back for what waits ahead.', 'Something waits close by: {L} has the party save its best.', 'Near the lair now, {L} keeps the best of it in hand.']},
  spend:    {log: ['Now they let loose everything they saved.', 'Everything held back goes into this fight.', 'The heavy blows they kept come out now.']},
  mcall:    {say: ['That one! Bring them down!', 'Kill that one first!', 'Them! All of you!', 'Tear that one apart!'],
             log: ['{M} singles out {H}: its servants turn on them together.', '{M} marks {H} for its servants.', '{M} sets its servants on {H}.']},
  guard:    {log: ['Guards step into the way in front of {K}.', 'The blades round {K} close up in front of it.', 'The ones guarding {K} put themselves in the way.']},
  place:    {log: ['More of them rise beside {H}, away from the shields.', 'Something rises right by {H}.', 'The summoned come up behind the line, by {H}.']}
};
/* what kind of call a new focus earns (null: none: a plain foe close by needs no call) */
export function callKind(run, f){ const r = foeRole(run, f); return r === 'healer' || r === 'caster' || r === 'summoner' || r === 'archer' ? r : (f.rank === 'champion' || f.elite) ? 'focus' : null; }
/* the families that speak a call aloud (people and the cults); the rest only in the chronicle */
export const speaks = f => !f.butt && !!(f.stranger || f.meetOf != null || f.sceneKind || (f.kind && f.kind.startsWith('r_')) || (f.m && ['cultist', 'crone', 'demon', 'gloom'].includes(f.m.fam)));
/* words for a tip, the handbook and the Charter (the two new edicts, the focus mark) */
export const TACTICS_TIPS = {
  doors: 'A standing order to the Company: when the foes are a little stronger than the party, or their archers shoot from out of reach, stop at the doorway and fight them as they come through.',
  casters: 'A standing order to the Company: the leader calls healers, casters, summoners and archers first, before the brutes in front of them.',
  mark: 'The small gold mark over a foe in a fight: the one the party\'s leader has called, that everyone turns on together.'
};
