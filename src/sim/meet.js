/* Others in the dungeon (iq-m5-067, the user's point 19; the whole way since iq-m5-110, the user, 3 Nov: "other parties
   met in a dungeon must be there all the way, not appear once"). On a real contract another party may be working the same
   halls: a party of another guild whose own trip has brought it into this very site (sim/rivals.js rivalAt: the same
   party the realm map shows there, never one from elsewhere), or a treasure hunter or two. They work the dungeon from end
   to end on their own (sim/others.js: their own way in, their own rooms, foes, chests and the stair down), and where their
   path and the Company's cross they meet, maybe more than once. What passes is theirs by temperament:
     - friendly:  they team up for a floor, or for the master, and the finds are split fairly by heads;
     - trader:    they swap a little of the haul for draughts and bandages, or a sketch of the level, then go their way;
     - needy:     one of them is hurt: the party's healer binds them, and they push on or turn back;
     - neutral:   a nod, and they keep out of the way;
     - greedy:    they race the party for the nearest chest or a rare find lying loose; the Charter decides whether the
                  Company contests it (Bold contests, Careful yields, Steady by the dice), and a contested race sours them;
     - cutthroat: they ambush the party (hunters) or it comes to blows (a bitter rival guild): nobody dies; the beaten
                  yield, are robbed and limp out.
   Every meeting has an ending: they push on ahead and down, turn back hurt (or at a barred way), are found beaten by the
   master (and the Company may carry them out), or fight the master beside the Company. The guild remembers (meetSettle:
   standing, deeds, the feed, the wall), and a rival party's own trip ends the way its day in here went.
   Seeded: the plan from the contract's seed (planMeet, in sim/trip.js contractOpts), the rest on the run's own meeting
   stream (run.mtr), so a contract with no others is exactly what it was. Time away has no one to meet; the summary model
   takes their expected effect on the haul instead (MEET_AWAY, sim/away.js). Driven from sim/run.js through mApi. */
import { WOUND } from './northspecial.js';
import { rng, hashSeed } from './rng.js';
import { isHealer, isScout, classOf } from './classes.js';
import { the, The } from './words.js';
import { partyOf, rivalAt, rivalSays, tripsOf, tripIn, PULL } from './rivals.js';
import { allyTarget, laneStep, allySpot, allyApproach } from './tactics.js';      // a party teamed up with the Company takes its kill order and keeps out of its lanes (iq-m5-167)
import { WORK, est, offFloor, onFloor, onWork, othersFoe, turnBack, follow, idleWatch, spawnParty, keepApart } from './others.js';
import { LADDER_HOOKS } from './ladder.js';      // the ladder's ambush, played here (iq-m5-116/122)
import { hookNow } from './talkhook.js';      /* a meeting inside told to the talk hook (TK7, iq-m5-307) */
import { largeSite } from './trip.js';
import { HOUR } from './realm.js';
import { jointHere, jointDone } from './waitroom.js';      // a joint run with another guild's party (iq-m5-291, 14A)

export const MEET = {base: .06, perFloor: .05, max: .4, large: .25, wide: 1.7, inSite: .9, near: 5.2, again: 90, againLog: 2, talk: 3.2, trade: {gold: .1, pots: 2, bandages: 2}, helpEvery: 1.6, helpHit: .07, helpBig: .02, helpBoss: .0015,
  race: 20, raceReach: 16, split: .3, purse: [30, 12], rob: .3, yieldAt: .15, brawl: .5, head: [-.8, 1.5]};
/* the summary model's share of the haul when others work the same halls (measured by tools/meettest.mjs; iq-m5-110) */
export const MEET_AWAY = {gold: .97};
/* the Company's fight close by (the user's point 13, iq-m5-200: "we met treasure hunters visually armed with bows but they
   didn't bother helping"): within `r` of a foe in it, in sight, friends, traders and the needy come to the party's side;
   the neutral and the greedy stand off, and fight back if set upon; cutthroats wait for their own moment */
export const JOIN = {r: 7, off: 3.2, back: 1.5, friendly: 'join', trader: 'join', needy: 'join', neutral: 'stand', greedy: 'stand'};
/* a large dungeon (sim/dungeon.js LARGE, 438): friends are seen, and come to a fight, from further off across its halls */
const wide = run => run.d.large ? MEET.wide : 1;
const HUNTERS = ['Corvin Ash', 'Mags Thimble', 'Old Pell', 'Ysolde Varre', 'Brother Ambrose', 'Ketti Two-Knives', 'Hal Greaves', 'Della Marsh', 'Ruan the Lamplighter', 'Ottilie Crane', 'Bram Tallow', 'Wenna Flint'];
const HUNT_CLS = ['ranger', 'rogue', 'knight', 'cleric', 'bard', 'mage'];
export const KIND = {friendly: 'help', trader: 'trade', needy: 'ask', neutral: 'nod', greedy: 'race', cutthroat: 'turn'};
export const TEMPER = {help: 'friendly', trade: 'trader', ask: 'in need', nod: 'keeping to themselves', race: 'greedy', turn: 'cutthroat'};
const FROM_KIND = {help: 'friendly', trade: 'trader', ask: 'needy', nod: 'neutral', race: 'greedy', turn: 'cutthroat'};
/* their temperament: a guild's by its standing with the Company and its way of doing things; a hunter's by chance */
function temperOf(r, q, big){
  if (!q) return r.weighted([['neutral', 3], ['trader', 3], ['needy', 2], ['friendly', big ? 6 : 2], ['greedy', 2], ['cutthroat', 1.2]]);
  const st = q.stand || 0;
  if (st >= 20) return r.weighted([['friendly', 5], ['trader', 2], ['needy', 1]]);
  if (st <= -60) return r.weighted([['cutthroat', 4], ['greedy', 2]]);
  if (st <= -20) return r.weighted([['greedy', 3], ['cutthroat', 2], ['neutral', 2]]);
  if (q.style === 'raider' && st < 0) return r.weighted([['greedy', 3], ['cutthroat', 2], ['neutral', 1]]);
  if (q.style === 'trader') return r.weighted([['trader', 4], ['friendly', 2], ['neutral', 2], ['needy', 1]]);
  return r.weighted([['neutral', 3], ['friendly', 2], ['trader', 2], ['greedy', 2], ['needy', 1]]);
}
/* a squad that comes in after the Company (28 Dec, the user: "yes let them follow, i mean its mostly fun interactions",
   "sometimes they observe, sometime they help"): what it means by it goes by what lies between the guilds. One with
   nothing against us comes to help, to watch how it is done, or to trade; only a guild with a reason (bad blood, a hall
   we raided, raiders who owe us nothing) sends anybody after our purses, and whether it dares is settled inside by what
   it sees (sim/others.js chaseStep) */
const sore = (g, q) => { const W = (g.realm || {}).war || {}, st = q.stand || 0; if (((W.truce || {})[q.id] || 0) > (g.clock || 0)) return 0; return (W.revenge || {})[q.id] || q.grudge >= 2 || st <= -60 ? 2 : q.grudge || st <= -20 || (q.style === 'raider' && st <= 0) ? 1 : 0; };
function temperLate(g, r, q){ const c = sore(g, q), st = q.stand || 0;
  if (c === 2) return r.weighted([['cutthroat', 4], ['greedy', 2], ['neutral', 2]]);
  if (c) return r.weighted([['cutthroat', 2], ['greedy', 2], ['neutral', 3]]);
  if (st >= 20) return r.weighted([['friendly', 5], ['neutral', 2], ['trader', 1]]);
  if (q.style === 'trader') return r.weighted([['trader', 3], ['friendly', 2], ['neutral', 3]]);
  return r.weighted([['friendly', 3], ['neutral', 4], ['trader', 1], ['greedy', 1]]);
}
/* the parties on the road to this very site, on trips of their own, that will be at its mouth within PULL.late hours: never
   one called home, brought along, holding a door or on a joint run */
export const lateOnes = (g, site, list) => list.flatMap(q => tripsOf(q).filter(T => T.site === site.id && T.start <= (g.clock || 0) && T.oh != null && T.rc == null && T.finder == null && !T.joint && !T.bring && !T.climb && (rivalAt(g, q, T) || {}).phase === 'out')
  .map(T => ({q, T, due: tripIn(T) - (g.clock || 0)})).filter(I => I.due > 0 && I.due <= PULL.late*HOUR)).sort((a, b) => a.due - b.due || a.q.id - b.q.id);
const light = c => { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return '#e8d8b0'; const n = parseInt(m[1], 16), mix = v => Math.round(v + (255 - v)*.45); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => mix(v).toString(16).padStart(2, '0')).join(''); };
/* a party of another guild's told with its guild's ways and how it stands with ours, for the talk alone (sim/deeptalk.js) */
export const said = (g, A) => { const q = A && A.id != null && (((g.realm || {}).rivals || {}).list || []).find(z => z.id === A.id), st = q && q.stand || 0; return q ? Object.assign({}, A, {say: {s: q.style, w: st >= 20 ? 1 : st <= -10 ? -1 : 0}}) : A; };
/* the plan for a contract: null, or who works these halls beside the Company */
/* (o.sure: somebody is there for certain, o.inside: whose party, a floor of the Unending, sim/towerodd.js, iq-m5-450) */
export function planMeet(g, site, seed, floors, lv, o = {}){
  const r = rng(hashSeed('meet', seed >>> 0, site.id)), R = g.realm || {}, big = largeSite(site),      /* (more work a large dungeon, and few care to work one alone: those met there look for friends) */
     list = ((R.rivals || {}).list || []).filter(q => q.alive && (q.heroes || []).length >= 3);
  const inside = o.inside || list.flatMap(q => tripsOf(q).filter(T => T.site === site.id && (rivalAt(g, q, T) || {}).phase === 'in').map(T => ({q, T}))).sort((a, b) => a.q.id - b.q.id);      // (continuity: only a party whose own trip has it here)
  // a party carrying a hero of the guild's on a Party Finder run (sim/finder.js, iq-m5-211, C1): always met, and friendly
  const ours = inside.map(I => [I, ((R.loans || []).find(L => L.kind === 'finder' && L.id === I.T.finder && L.phase === 'job') || null)]).find(([, L]) => L);
  // a joint run (iq-m5-291, the waiting room): the partner's party, in by its own way, met and teamed on every floor
  { const jq = !ours && jointHere(g, site.id); if (jq){ const hs = partyOf(jq, jq.trip).slice().sort((a, b) => b.lv - a.lv).slice(0, 4), plv = Math.round(hs.reduce((a, h) => a + h.lv, 0)/Math.max(1, hs.length));
      return {who: 'rival', id: jq.id, name: jq.name, cols: (jq.banner || {}).cols || null, n: hs.length, cls: hs.map(h => h.cls), lv: plv, siteLv: lv, temper: 'friendly', kind: KIND.friendly, head: .1 + r()*.25, brawl: false, pace: .95 + r()*.1, uid: jq.id, joint: true}; } }
  const L8 = !inside.length && !o.sure && lateOnes(g, site, list)[0];
  if (L8){ const {q, T, due} = L8, r8 = rng(hashSeed('late', seed >>> 0, site.id)), hs = partyOf(q, T).slice().sort((a, b) => b.lv - a.lv).slice(0, 4);
    if (hs.length){ const temper = temperLate(g, r8, q); return {who: 'rival', id: q.id, name: q.name, cols: (q.banner || {}).cols || null, n: hs.length, cls: hs.map(h => h.cls), lv: Math.round(hs.reduce((a, h) => a + h.lv, 0)/hs.length), siteLv: lv, temper, kind: KIND[temper],
      head: 0, brawl: true, pace: .92 + r8()*.16, uid: q.id, pid: T.pid, late: Math.round(due), warm: (q.stand || 0) >= 0 && !sore(g, q)}; } }
  const p = ours || o.sure ? 1 : inside.length ? MEET.inSite : site.special === 'wound' ? WOUND.meet : Math.min(MEET.max, MEET.base + MEET.perFloor*(floors || 1)) + (big ? MEET.large : 0);      /* (the Wound: other guilds' parties far more often, M6.11b) */
  if (r() >= p) return null;
  const I = ours ? ours[0] : inside.length ? r.pick(inside) : null, q = I && I.q, temper0 = temperOf(r, q, big), temper = ours ? 'friendly' : temper0, head = r.range(MEET.head[0], MEET.head[1]);
  if (q){ const hs = partyOf(q, I.T).slice().sort((a, b) => b.lv - a.lv).slice(0, ours ? 3 : 4), plv = Math.round(hs.reduce((a, h) => a + h.lv, 0)/hs.length), oh = ours && g.heroes[ours[1].name];
    return Object.assign({who: 'rival', id: q.id, name: q.name, cols: (q.banner || {}).cols || null, n: hs.length + (oh ? 1 : 0), cls: (oh ? [oh.cls] : []).concat(hs.map(h => h.cls)), lv: plv, siteLv: lv, temper, kind: KIND[temper], head, brawl: !oh, pace: .92 + r()*.16, uid: q.id, pid: I.T.pid}, oh ? {ours: ours[1].name} : {}); }
  const n = temper === 'cutthroat' ? r.int(2, 3) : temper === 'needy' ? 2 : r.weighted([[1, .35], [2, .45], [3, .2]]), cls = Array.from({length: n}, () => r.pick(HUNT_CLS));
  return {who: 'hunter', id: null, name: r.pick(HUNTERS), cols: null, n, cls, lv: Math.max(1, lv + r.int(-3, 1)), siteLv: lv, temper, kind: KIND[temper], head, brawl: false, pace: .9 + r()*.16, uid: r.int(1, 999)};
}
const callIt = M => M.who === 'rival' ? `a party of ${the(M.name)}${M.ours ? ` with ${M.ours} of the «G» among them` : ''}` : M.n > 1 ? `${M.name} and ${M.n > 2 ? 'two partners' : 'a partner'}, treasure hunters` : `${M.name}, a treasure hunter`;
const LINES = {
  help: ['Well met. Shall we clear this level together?', 'Two parties are better than one down here.', 'We will take the left flank.', 'Room for a few more blades?'],
  trade: ['A trade? We have spare draughts.', 'Coin for kit, friend. Fair?', 'We drew a map of this level. Interested?'],
  ask: ['Thank the gods. Our friend is hurt.', 'Please, can you spare a bandage?', 'We were jumped. Help us.'],
  nod: ['Evening.', 'Mind the halls further on. Something in the walls.', 'We will keep out of your way.', 'Good hunting.'],
  race: ['Whatever is down here is ours!', 'Race you to it!', 'Out of our way.', 'Finders keepers.'],
  turn: ['Your purses, or your lives.', 'Nothing personal. Just the haul.', 'Should have stayed home.'],
  join: ['With you!', 'We have your flank!', 'Hold on, we are coming!', 'Together, then!'], stand: ['Not our fight.', 'Keep it off us.', 'Back, back.'],
  brawl: ['You again. Come on, then.', 'This hall is ours. Out.', 'We owe you one. Here it is.'],
  again: ['You again! Still breathing, then.', 'Small world down here.', 'Any luck?', 'Same way down, it seems.'],
  boss: ['We waited for you. In together?', 'It is in there. Shall we?', 'Better with two parties. After you.'],
  hail: ['Well met.', 'Easy. We mean no harm.', 'Who goes there?', 'Hold. Friend or foe?'],
  reply: {help: ['Gladly. Stay close.', 'Fair enough. Together, then.'], trade: ['Show us what you have.', 'Let us see it.'], ask: ['Easy now. Let us look at them.', 'Hold still, we have bandages.'],
    nod: ['Good hunting to you.', 'And you. Watch yourselves.'], race: ['Not if we get there first.', 'We will see about that.'], turn: ['Try it.', 'Steel it is, then.'], boss: ['Together, then.', 'After you.']},
  thanks: ['Thank you. We owe you.', 'We will not forget it.', 'Bless you.'], curse: ['Curse it!', 'Next time.', 'Fine. Keep it.'], beg: ['Enough! Enough. Take it.', 'We yield!', 'All right, all right!']};

/* a squad that came in after the Company: what it says on catching up, what the first of ours to hear it says */
const LATE = {
  help: ['There you are! We followed the empty halls.', 'You leave a tidy trail. Want company?', 'We came in an hour behind you. Room for us?', 'You did all the hard floors. Let us earn our share.', 'Our guild sent us here too. Better together?', 'We could hear you two halls back. Need hands?'],
  trade: ['Caught you! We are carrying more than we need. Swap?', 'You are quick. Slow down, we have goods to trade.', 'We set out late and packed heavy. Care to lighten us?', 'Nothing left to loot behind you, so we thought: trade.'],
  nod: ['Do not mind us. We want to see how you do it.', 'Carry on. We are only watching.', 'Our master said to learn from you lot. So here we are.', 'We will stay back here, out of your way.', 'Every hall was empty. We had to see who did it.', 'Pretend we are not here.'],
  race: ['So it was you, leaving us empty chests!', 'You took the last three halls. The next is ours.', 'We did not walk all this way for scraps.', 'Late, are we? We will see who is first to the next one.'],
  hear: ['Behind us!', 'Boots behind. Turn round!', 'I knew I heard somebody.', 'We are being followed. Blades!', 'Mind your backs!', 'Those steps are not ours.'],
  back: ['Thought so. Come on out.', 'You could have knocked.', 'So that was the noise behind us.', 'How long have you been there?', 'Watch all you like. Keep up.', 'You came all this way after us?']};
/* who of ours hears someone creeping up: a vigilant one always, a scout with no fight to mind */
const sharpEar = run => run.heroes.find(h => h.alive && !h.dead && !h.downed && ((h.traits || []).includes('vigilant') || (isScout(h) && !run.inFight))) || null;
const hearSay = run => LATE.hear[(hashSeed(run.seed >>> 0, 'hear', Math.floor(run.t)) >>> 0) % LATE.hear.length];

/* ---------------------------------------------------------------- on the run */
export function meetInit(run, opts){ if (!opts.meet) return;
  const P = Object.assign({}, opts.meet); if (!P.temper || !KIND[P.temper]) P.temper = FROM_KIND[P.kind] || 'neutral'; P.kind = KIND[P.temper];
  if (!P.cls) P.cls = P.who === 'rival' ? ['knight', 'ranger', 'mage', 'cleric'] : ['ranger', 'rogue'];
  if (P.head == null) P.head = P.floor ? P.floor + .2 : .15; if (!P.pace) P.pace = 1; if (P.brawl == null) P.brawl = P.who === 'rival';
  const M = run.meet = Object.assign(P, {met: false, done: false, metT: 0, meets: [], mode: null, apart: null, helped: false, traded: null, raced: null, beaten: false, robbed: 0, carried: false, split: 0, joined: false, found: false, hits: 0, idleMax: 0, seenNow: false, spotted: false});
  M.str = Math.max(.55, Math.min(1.5, 1 + ((P.lv || run.level) - (P.siteLv || run.level))*.05)); M.plural = M.who === 'rival' || M.n > 1;
  M.They = M.who === 'rival' ? The(M.name) : M.n > 1 ? `${M.name} and ${M.n > 2 ? 'the others' : 'a partner'}` : M.name; M.they = M.who === 'rival' ? the(M.name) : M.They;
  M.tag = M.name; M.tagCol = M.who === 'rival' && M.cols ? light(M.cols[0]) : '#e8d8b0';
  run.mtr = rng(hashSeed(run.seed >>> 0, 'meeting')); run.strangers = [];
  M.members = Array.from({length: M.n}, (_, i) => M.who === 'rival' ? `${({knight: 'A knight', paladin: 'A paladin', berserker: 'A berserker', ranger: 'An archer', rogue: 'A rogue', mage: 'A mage', warlock: 'A warlock', cleric: 'A cleric', bard: 'A bard'})[M.cls[i]] || 'A hero'} of ${the(M.name)}` : i === 0 ? M.name : run.mtr.pick(HUNTERS.filter(h => h !== M.name)));
  const h = M.head, O = M.O = {depth: 0, t: 0, phase: 'virtual', end: null, hp: M.temper === 'needy' ? .5 : 1, loot: 0, chests: 0, kills: 0, route: [], ri: 0, lastT: run.t, arrive: null, own: true, trail: []};
  if (M.late){ O.phase = 'road'; O.due = run.t + M.late; O.chase = true; }      // (still on its own road: nobody is here until then)
  else if (h < 0) O.arrive = -h*est(M, 0); else { O.depth = Math.min(run.floors - 1, Math.floor(h)); O.t = (h - O.depth)*est(M, O.depth); }
}
/* the Company comes onto a floor (sim/run.js enterFloor) */
export function meetFloor(run, A){ const M = run.meet; if (!M) return;
  if (M.mode && M.mode.k === 'team'){ split(run, M, A, 'floor'); M.mode = null; M.apart = run.t; const O = M.O; O.phase = 'virtual'; O.depth = run.floorIdx; O.arrive = 9 + run.mtr()*6; O.t = 0; run.strangers = []; return; }      // they come down a little behind, and go their own way
  if (M.mode) endMode(run, M, A);
  onFloor(run, M, A);
}
/* each step */
export function meetTick(run, heroes, fighting, A){
  const M = run.meet; if (!M || M.done) return; const O = M.O, dt = Math.max(0, run.t - O.lastT); O.lastT = run.t;
  const held = fighting && joinFight(run, M, A, dt);      // the Company's fight close by: joined, or stood off from (iq-m5-200)
  if (M.reply && run.t >= M.reply.t){ const L = A.lead(); if (L && !L.downed) A.bubble(L, M.reply.line, 2.4); M.reply = null; }
  if (M.mode) modeStep(run, M, A, heroes, fighting, dt);
  else if (held) {}
  else if (O.phase === 'here') onWork(run, M, A, dt);
  else if (O.phase === 'lair' && run.strangers.some(s => s.alive)){ O.lairT += dt; lairAtDoor(run, M, A); }
  else offFloor(run, M, A, dt);
  idleWatch(run, M, dt);
  // seen: in the light the party throws (the fog of war kept: sim/run.js reveal)
  const vis = s => !!run.visible[Math.floor(s.y)*run.d.W + Math.floor(s.x)], S = (run.strangers || []).filter(s => s.alive);
  M.seenNow = S.some(vis);
  if (M.seenNow && !M.spotted && !M.met){ M.spotted = true; A.log(M.late ? `Lantern light behind them: ${callIt(M)} has come in after the party.` : M.who === 'rival' ? `Lantern light in a far hall: ${callIt(M)} is working these halls too.` : `Someone else is down here: ${callIt(M)}.`, 'warn'); }
  if (O.phase === 'lair' && O.lair === 'beaten' && !M.found && S.some(vis)){ M.found = true; M.met = true; M.meets.push({k: 'found', t: run.t}); A.log(`${M.They} lie${M.plural ? '' : 's'} beaten by the lair door: the master saw them off.`, 'warn'); }
  // the master's fight begins: a friendly party on this floor comes to it
  if (run.arena && M.temper === 'friendly' && S.some(s => !s.downed)){
    if (M.mode && M.mode.k === 'team'){ M.mode.boss = true; M.joined = true; }
    else if (!M.joined && (!M.mode || M.mode.k !== 'fight')){ if (M.mode) endMode(run, M, A); M.joined = true; M.met = true; M.meets.push({k: 'boss', t: run.t}); M.mode = {k: 'team', t: 0, gold0: run.gold, boss: true}; A.log(`${M.They} come${M.plural ? '' : 's'} running to join the fight.`, 'gold'); } }
  if (M.mode || (fighting && M.temper !== 'cutthroat') || O.hang || (O.chase && M.met && !M.greet)) return;      // (a squad watching from a few paces back is no new meeting)
  // the paths cross
  if (M.apart != null && run.t - M.apart < MEET.again) return;
  const st = S.filter(s => !s.downed && vis(s)); if (!st.length) return;
  const near = st.find(s => heroes.some(h => Math.hypot(h.x - s.x, h.y - s.y) < MEET.near*wide(run))); if (!near) return;
  begin(run, M, A, heroes, near);
}
/* a foe they are fighting turns on them (sim/run.js foeAct) */
export function meetFoe(run, f, A){ othersFoe(run, f, A); }

/* ---------------------------------------------------------------- meetings */
function begin(run, M, A, heroes, s0){
  const first = !M.met || M.greet, O = M.O, L = A.lead(); M.met = true; M.greet = false; M.metT = run.t; M.meets.push({k: first ? M.kind : 'again', t: run.t});
  for (const s of run.strangers) if (s.alive && !s.downed && L) s.facing = L.x > s.x ? 1 : -1;
  if (M.temper !== 'neutral') O.chase = false;      // (caught up)
  // at the lair door: a friendly party waiting takes it on with the Company; lurkers spring their ambush
  if (O.phase === 'lair' && O.lair === 'wait'){ M.mode = {k: 'team', t: 0, gold0: run.gold, boss: true}; M.joined = true; A.log(`${M.They} ${M.plural ? 'have' : 'has'} waited at the lair door for the party. They go in together.`, 'gold'); A.bubble(s0, run.mtr.pick(LINES.boss), 3); return; }
  if (O.phase === 'lair' && O.lair === 'lurk'){ turnOn(run, M, A, s0, true); return; }
  if (!first){ // crossed again: a nod, or (friendly, on the last floor) the master together
    if (M.joint && !M.joined){ M.mode = {k: 'team', t: 0, gold0: run.gold, boss: !!run.arena}; if (run.arena) M.joined = true; A.log(`${M.They} join up with the party again, as agreed.`, 'gold'); A.bubble(s0, run.mtr.pick(LINES.help), 2.6); return; }      // (a joint run: together on every floor, iq-m5-291)
    if (M.temper === 'friendly' && run.d.lastFloor && !M.joined){ M.joined = true; M.mode = {k: 'team', t: 0, gold0: run.gold, boss: true}; A.log(`${M.They} fall${M.plural ? '' : 's'} in beside the party for the master.`, 'gold'); A.bubble(s0, run.mtr.pick(LINES.boss), 3); return; }
    if (M.temper === 'cutthroat' && !M.beaten && !M.robbed){ turnOn(run, M, A, s0, false); return; }
    const nAgain = M.meets.filter(q => q.k === 'again').length; if (nAgain <= MEET.againLog) A.log(`The party crosses paths with ${M.they} again.`);
    A.bubble(s0, run.mtr.pick(LINES.again), 2.6); s0.anim.work = 'wave'; M.mode = {k: 'talk', t: 0, dur: 1.6, what: 'again'}; return; }
  const k = M.kind, cp = (list, salt) => list[(hashSeed(run.seed >>> 0, 'greet', salt, Math.floor(run.t)) >>> 0) % list.length];      /* a greeting exchange (iq-m5-362; cosmetic, never a stream) */
  if (L) A.bubble(L, cp(LINES.hail, 'h'), 2.2);
  M.reply = {t: run.t + 2.6, line: M.late && k !== 'race' && k !== 'turn' ? cp(LATE.back, 'r') : cp(LINES.reply[k] || LINES.reply.nod, 'r')};
  if (M.late && LATE[k]) A.log({help: `${callIt(M)} catches up with them from behind, and offers to clear this level together.`, trade: `${callIt(M)} catches up with them, with goods to trade.`, nod: `${callIt(M)} has followed them in. They hang back a few paces to watch.`, race: `${callIt(M)} catches up with them, and it turns into a race for the loot.`}[k].replace(/^a /, 'A '), k === 'race' ? 'bad' : k === 'nod' ? '' : 'gold');
  else A.log({help: `They meet ${callIt(M)}, who offer${M.plural ? '' : 's'} to clear this level together.`, trade: `They meet ${callIt(M)}, who want${M.plural ? '' : 's'} to trade.`, ask: `They find ${callIt(M)}: one of them is hurt, and they ask for help.`,
    nod: `They pass ${callIt(M)}. A nod, and they keep their distance.`, race: `They meet ${callIt(M)}, and it turns into a race for the loot.`, turn: `They meet ${callIt(M)}, and ${M.plural ? 'they turn' : 'it turns'} on the party!`}[k], k === 'turn' || k === 'race' ? 'bad' : k === 'nod' ? '' : 'gold');
  if (k === 'turn'){ turnOn(run, M, A, s0, false); return; }
  A.bubble(s0, M.late && LATE[k] ? cp(LATE[k], 'l') : run.mtr.pick(LINES[k]), 3);
  if (k === 'help'){ M.mode = {k: 'team', t: 0, gold0: run.gold, boss: !!run.arena}; if (run.arena) M.joined = true; return; }
  if (k === 'race'){ startRace(run, M, A, heroes, s0); return; }
  if (k === 'ask'){ const hurt = run.strangers.find(s => s.alive && s !== s0) || s0; hurt.downed = true; hurt.doing = 'down'; M.mode = {k: 'talk', t: 0, dur: 9, what: 'ask', hurt}; return; }
  if (k === 'nod'){ s0.anim.work = 'salute'; M.mode = {k: 'talk', t: 0, dur: 1.8, what: 'nod'}; return; }
  M.mode = {k: 'talk', t: 0, dur: MEET.talk, what: k};
}
function modeStep(run, M, A, heroes, fighting, dt){
  const D = M.mode, S = run.strangers.filter(s => s.alive && !s.downed); D.t += dt;
  if (D.k === 'talk'){ for (const s of S) s.doing = 'talk';
    if (D.what === 'trade' && !M.traded && D.t > 1.6){ const s0 = S[0]; if (s0) s0.anim.work = 'give';
      if (run.mtr() < .5){ const cost = Math.max(1, Math.round(run.gold*MEET.trade.gold)); run.gold -= cost; M.O.loot += cost; run.supplies.pot_hp += MEET.trade.pots; run.supplies.bandage += MEET.trade.bandages; M.traded = {cost, what: 'draughts and bandages'};
        A.log(`A fair trade: ${cost} gold of the haul for ${MEET.trade.pots} healing draughts and ${MEET.trade.bandages} bandages.`, 'gold'); }
      else { const d = run.d; for (let i = 0; i < d.W*d.H; i++) if (!run.explored[i] && d.tiles[i] && !(d.hidden && d.hidden[i])) run.explored[i] = 1; M.traded = {cost: 0, what: 'a sketch of the level'};
        A.log('They trade a sketch of this level for news of the roads: the party knows its way now.', 'gold'); } }
    if (D.what === 'ask' && !M.helped){ const H = heroes.find(h => isHealer(h) && !h.downed) || A.lead(), s = D.hurt;
      if (H && s && Math.hypot(H.x - s.x, H.y - s.y) > 1.2 && D.t < 7){ A.moveE(H, s.x, s.y, A.speed, .9); return; }
      if (H && s && D.t > 1.2){ let how = 'water and a kind word'; if (run.supplies.bandage > 0){ run.supplies.bandage--; how = 'a bandage'; } else if (run.supplies.pot_hp > 0){ run.supplies.pot_hp--; how = 'a draught'; }
        M.helped = how; s.downed = false; s.doing = 'talk'; H.anim.work = 'bandage'; A.bubble(s, run.mtr.pick(LINES.thanks), 3); A.log(`${H.name} binds the wounded ${M.who === 'rival' ? 'hero' : 'hunter'} with ${how}. They will not forget it.`, 'gold');
        M.O.hp = how === 'a draught' ? .8 : .5; D.dur = D.t + 2.4; D.healer = H; } }
    if (D.t >= D.dur){ if (D.healer && D.healer.anim.work === 'bandage') D.healer.anim.work = 0;
      if (D.hurt && D.hurt.downed){ D.hurt.downed = false; }      // (nobody to bind them: they get up and manage)
      const back = D.what === 'ask' && M.O.hp < .7; endMode(run, M, A);
      if (back) turnBack(run, M, A, 'hurt'); }
    return; }
  if (D.k === 'team') return teamStep(run, M, A, heroes, fighting, D, S, dt);
  if (D.k === 'race') return raceStep(run, M, A, heroes, D, S, dt);
  if (D.k === 'fight') return fightStep(run, M, A, D);
}
function endMode(run, M, A){ M.mode = null; M.apart = run.t;
  for (const s of run.strangers) if (s.alive && !s.downed && s.anim.work) s.anim.work = 0;
  if (M.O.phase === 'here' && M.O.task && M.O.task.kind !== 'leave') M.O.task = null; }
/* together: they walk behind the party and strike at its foes; the master too (lightly: it is the Company's fight) */
const LANE_KEEP = .8;      /* (seconds a step out of the Company's lane is kept to, once begun) */
function teamStep(run, M, A, heroes, fighting, D, S, dt){
  const foes = run.foes.filter(f => f.alive && f.aware && !f.hidden && f.team === 1);
  if (D.assist && !D.boss && !fighting && D.t > 1.2){ split(run, M, A, 'assist'); const greet = M.greet; endMode(run, M, A); if (greet) M.apart = null; return; }      // the fight over: their own way again (a first meeting still to come, they greet the party now)
  S.forEach((s, i) => { s.doing = fighting ? 'fight' : 'walk';
    if (fighting && A.mends && A.mends(s, dt)) return;      /* (a healer of theirs mends their own, then ours, 14 Nov: sim/run.js friendMends) */
    if (fighting && foes.length){ const f = allyTarget(run, s, foes), ranged = !!(classOf(s) || {}).proj, reach = ranged ? 3.6 : 1.3;      // the Company's kill order, shared (iq-m5-167, sim/tactics.js)
      const lane = ranged || Math.hypot(f.x - s.x, f.y - s.y) > reach + .5 ? laneStep(run, s, A.free) : null;      // out of the Company's firing lanes (a blade on its way in too; one at the foe is past the line)
      const held = Math.hypot(f.x - s.x, f.y - s.y) > reach + .6 ? allySpot(run, s, i) : null;      // a passage held or a regroup: they share it, behind the Company's people (iq-m5-171)
      const LK = s.lk && s.lk.until > run.t && A.free(s.lk.p[0], s.lk.p[1]) && Math.hypot(s.lk.p[0] - s.x, s.lk.p[1] - s.y) > .25 ? s.lk : null;
      if (lane && A.free(lane[0], lane[1])){ s.lk = {p: lane, until: run.t + LANE_KEEP}; A.moveE(s, lane[0], lane[1], A.speed, .2); }      /* (out of a lane first, even on the way to a place held: they crossed the Company's shots walking to it, iq-m5-403) */
      else if (LK) A.moveE(s, LK.p[0], LK.p[1], A.speed, .2);      /* (the step aside walked to its end: half-way out, they turned back to their foe through the same lane and stepped out again by turns, iq-m5-403) */
      else if (held && Math.hypot(held[0] - s.x, held[1] - s.y) > .5 && A.free(held[0], held[1])) A.moveE(s, held[0], held[1], A.speed, .3);
      else if (held) s.facing = f.x > s.x ? 1 : -1;
      else if (Math.hypot(f.x - s.x, f.y - s.y) > reach){ const ap = allyApproach(run, s, f, reach, A.free);      // in from the side of the Company's lanes, at its reach (14 Nov)
        if (ap && Math.hypot(ap[0] - s.x, ap[1] - s.y) > .3) A.moveE(s, ap[0], ap[1], A.speed, .2); else A.moveE(s, f.x, f.y, A.speed, reach*.85); }
      else blow(run, M, A, s, f, dt, ranged); }
    else { const ls = laneStep(run, s, A.free);      /* (behind the party while it shoots at a foe they are not yet at: never in its lanes; they trailed into them in the bigger dungeons' long rooms, iq-m5-402) */
      if (ls && A.free(ls[0], ls[1])) A.moveE(s, ls[0], ls[1], A.speed, .2);
      else { const T = A.trail(3.9 + i*.9); if (Math.hypot(T.x - s.x, T.y - s.y) > .8) A.moveE(s, T.x, T.y, A.speed*1.05, .6); else s.doing = 'talk'; } } });
  if (fighting) keepApart(run, A, S, A.speed*.6);
  if (!M.helped && M.hits >= 3){ M.helped = true; A.log(`${M.They} fight${M.plural ? '' : 's'} beside the party.`, 'gold'); }
}
/* the finds while together, split by heads (sim/run.js finish calls meetEnd for the master's) */
function split(run, M, A, why){ const D = M.mode; if (!D || D.k !== 'team' || D.split) return;
  const gain = Math.max(0, run.gold - D.gold0), heads = M.n/(M.n + run.heroes.length), cut = Math.min(Math.round(gain*heads), Math.round((run.gold + M.split)*MEET.split) - M.split);      /* (the cap on all they take in a contract, not each share: two shares could pass it, iq-m5-318) */
  if (cut > 0){ run.gold -= cut; M.split += cut; M.O.loot += cut; A.log(`${M.They} take${M.plural ? '' : 's'} a fair share of what was found together: ${cut} gold.`); }
  if (why !== 'assist') M.O.end = M.O.end || (why === 'boss' ? 'boss' : 'ahead'); D.split = why !== 'assist'; }
/* one blow of theirs at a foe in reach: a blade's swing, or an archer's arrow (a mage's bolt, a bard's note) loosed for
   real (sim/run.js shoot), landing as the share of strength a blow of theirs has always been */
function blow(run, M, A, s, f, dt, ranged){ s.cd -= dt; s.facing = f.x > s.x ? 1 : -1; if (s.cd > 0) return;
  const lift = k => ((M.O && M.O.buffs) || []).reduce((a, b) => a + (b.k === k && b.until > run.t ? b.v : 0), 0);      /* (a song or a rallying cry of the Company's on them, 14 Nov) */
  s.cd = MEET.helpEvery/(1 + lift('aspd'));
  const pct = f.boss || f.kit ? MEET.helpBoss : f.lt || f.elite || f.rank === 'champion' ? MEET.helpBig : MEET.helpHit, n = Math.max(1, Math.round(f.maxHp*pct*M.str*(1 + lift('dmg'))));
  if (ranged){ s.anim.cast = .35; const P = (classOf(s) || {}).proj; A.shoot(s, f, P === 'fireball' ? 'fireball' : P, n); }
  else { s.anim.atk = .3; A.hurt(f, n); }
  M.hits++; }
/* the Company's fight is close to them: friends join it (a team for the fight), the others stand off and fight back only
   when set upon; true when it held them this tick (their own work waits) */
function joinFight(run, M, A, dt){
  const O = M.O, how = M.late && M.temper === 'neutral' && M.warm && run.heroes.some(h => h.downed && !h.dead) ? 'join' : JOIN[M.temper]; if (!how || M.turned || M.beaten || M.done || O.phase !== 'here' || (O.task && O.task.kind === 'leave')) return false;
  if (M.mode && M.mode.k !== 'talk') return false;
  const S = run.strangers.filter(s => s.alive && !s.downed); if (!S.length) return false;
  const foes = run.foes.filter(f => f.alive && f.aware && f.team === 1 && !f.hidden && f.kind !== 'cage' && !f.spare && S.some(s => Math.hypot(f.x - s.x, f.y - s.y) < JOIN.r*wide(run) && A.los(s, f)));
  if (!foes.length) return false;
  if (how === 'join'){ if (M.mode) endMode(run, M, A); if (!M.met) M.greet = true; M.met = true; M.meets.push({k: 'assist', t: run.t});
    M.mode = {k: 'team', t: 0, gold0: run.gold, boss: !!run.arena, assist: true}; if (run.arena) M.joined = true;
    if (!M.assisted){ M.assisted = true; A.log(`${M.They} ${M.plural ? 'see' : 'sees'} the party's fight and ${M.plural ? 'join' : 'joins'} it.`, 'gold'); A.bubble(S[0], run.mtr.pick(LINES.join), 2.4); }
    return false; }
  if (O.hp < WORK.back){ turnBack(run, M, A, 'hurt'); return false; }      // (hurt too badly to stand there: away, the way they came)
  if (M.mode) endMode(run, M, A);
  if (!M.stood){ M.stood = true; A.bubble(S[0], run.mtr.pick(LINES.stand), 2.2); }
  M.standT = run.tick;
  for (const s of S){ const on = foes.filter(f => f.vsO === s.id || Math.hypot(f.x - s.x, f.y - s.y) < 1.4).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y) || a.id - b.id)[0];
    s.anim.work = 0;
    if (on){ s.doing = 'fight'; const ranged = !!(classOf(s) || {}).proj; if (Math.hypot(on.x - s.x, on.y - s.y) > (ranged ? 3.6 : 1.3)) A.moveE(s, on.x, on.y, A.speed, 1); else blow(run, M, A, s, on, dt, ranged); continue; }      // set upon: they fight back
    const nf = foes.reduce((a, b) => Math.hypot(b.x - s.x, b.y - s.y) < Math.hypot(a.x - s.x, a.y - s.y) ? b : a), dd = Math.hypot(nf.x - s.x, nf.y - s.y);
    s.facing = nf.x > s.x ? 1 : -1; s.doing = 'wait';
    if (dd < JOIN.off){ const l = dd || 1, tx = s.x + (s.x - nf.x)/l*JOIN.back, ty = s.y + (s.y - nf.y)/l*JOIN.back; if (A.free(tx, ty)){ A.moveE(s, tx, ty, A.speed, .2); s.doing = 'walk'; } } }      // keeping their distance, weapons out
  keepApart(run, A, S, A.speed*.6);
  return true;
}
/* a race: for the nearest chest (or a rare find lying loose), contested or not by the Charter */
function startRace(run, M, A, heroes, s0){
  const at = [s0.x, s0.y], p = A.cache(at), pOk = p && Math.hypot(p.x - at[0], p.y - at[1]) < MEET.raceReach ? p : null;
  const dr = pOk ? null : (run.drops || []).filter(q => !q.taken && ['rar', 'epi', 'exa', 'leg', 'anc'].includes(q.rar) && Math.hypot(q.x - at[0], q.y - at[1]) < 9).sort((a, b) => Math.hypot(a.x - at[0], a.y - at[1]) - Math.hypot(b.x - at[0], b.y - at[1]))[0];
  if (!pOk && !dr){ M.raced = null; A.log(`There is nothing close worth a race. ${M.They} push${M.plural ? '' : 'es'} on.`); M.mode = {k: 'talk', t: 0, dur: 1.2, what: 'race'}; return; }
  const tmp = (run.charter || {}).temperament || 'Steady', contest = tmp === 'Bold' ? true : tmp === 'Careful' ? false : run.mtr() < .5;
  const D = M.mode = {k: 'race', t: 0, p: pOk, dr, contest, hero: null};
  if (contest && pOk){ const H = heroes.filter(h => !h.downed && !h.act).sort((a, b) => Math.hypot(a.x - pOk.x, a.y - pOk.y) - Math.hypot(b.x - pOk.x, b.y - pOk.y))[0];
    if (H && A.search(H, pOk)){ D.hero = H; A.log(`${H.name} runs for it too.`, 'warn'); } else D.contest = false; }
  if (contest && dr){ const dH = Math.min(...heroes.filter(h => !h.downed).map(h => Math.hypot(h.x - dr.x, h.y - dr.y))), dS = Math.hypot(s0.x - dr.x, s0.y - dr.y); D.ours = run.mtr() < Math.max(.15, Math.min(.85, .5 + (dS - dH)*.08)); }
  if (!D.contest) A.log(tmp === 'Careful' ? 'The Charter says let it go: the party lets them have it.' : 'The party lets them have it.');
}
function raceStep(run, M, A, heroes, D, S, dt){
  const L = S[0], O = M.O, end = (won, line) => { M.raced = {won, contested: !!D.contest}; if (line) A.log(line, won ? 'bad' : 'gold'); if (L) A.bubble(L, run.mtr.pick(won ? ['Ha! Ours.', 'Too slow!', 'Better luck next time.'] : LINES.curse), 2.4); endMode(run, M, A); };
  if (!L || D.t > MEET.race){ M.raced = {won: null, contested: !!D.contest}; endMode(run, M, A); return; }
  for (const s of S) s.doing = 'walk';
  const lost = `The party got there first. ${M.They} curse${M.plural ? '' : 's'} and go${M.plural ? '' : 'es'} on.`;
  if (D.p){ const p = D.p, H = D.hero;
    if (D.ours){ if (p.searched) end(false, lost); else if (!H || !H.act || H.act.prop !== p) D.ours = false; else for (const s of S) s.doing = 'talk'; return; }
    if (p.searched){ end(false, lost); return; }
    if (H && H.act && H.act.prop === p && H.act.phase === 'do'){ D.ours = true; return; }
    const at = D.at || (D.at = besideP(A, p, L) || [p.x, p.y]), dd = Math.hypot(at[0] - L.x, at[1] - L.y);
    if (dd > .6 && !D.w){ A.moveE(L, at[0], at[1], A.speed*1.12, .3); follow(run, M, A, S, A.speed*1.12); if (D.t > 14) D.t = MEET.race + 1; return; }
    if (H && H.act && H.act.prop === p){ H.act = null; H.anim.work = 0; H.path = null; }      // (they got there first: the hero's hand comes down on an empty lid)
    p.claim = 0;
    D.w = (D.w || 0) + dt; L.anim.work = 'rummage'; for (const s of S) s.doing = 'work'; L.facing = p.x > L.x ? 1 : -1;
    if (D.w > 1.2){ L.anim.work = 0; p.searched = true; p.byOthers = true; if (p.after) p.type = p.after; run.events.push({type: 'dust', x: p.x, y: p.y}); O.chests++; O.loot += Math.round((60 + 30*run.floorIdx)*run.gs); end(true, `${M.They} got there first and emptied it.`); }
    return; }
  const dr = D.dr; if (!dr || dr.taken){ end(false, `The party has it. ${M.They} curse${M.plural ? '' : 's'} and go${M.plural ? '' : 'es'} on.`); return; }
  if (D.contest && D.ours){ for (const s of S) s.doing = 'talk'; if (D.t > 2) end(false, `The party has a foot on it first. ${M.They} curse${M.plural ? '' : 's'} and go${M.plural ? '' : 'es'} on.`); return; }
  if (Math.hypot(dr.x - L.x, dr.y - L.y) > .7){ A.moveE(L, dr.x, dr.y, A.speed*1.12, .2); follow(run, M, A, S, A.speed*1.12); return; }
  dr.taken = true; run.drops = run.drops.filter(q => q !== dr); O.loot += Math.round(80*run.gs); end(true, `${M.They} snatch${M.plural ? '' : 'es'} up a find lying loose and keep${M.plural ? '' : 's'} it.`);
}
function besideP(A, p, s){ let best = null; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){ const x = Math.floor(p.x) + dx + .5, y = Math.floor(p.y) + dy + .5; if (!A.free(x, y)) continue; const dd = Math.hypot(x - s.x, y - s.y); if (!best || dd < best[2]) best = [x, y, dd]; } return best; }
/* they turn on the party: an ambush (hunters, cutthroats) or a brawl (a bitter rival guild); nobody dies (f.spare) */
function turnOn(run, M, A, s0, lurk){
  const brawl = M.brawl, S = run.strangers.filter(s => s.alive && !s.downed), L = A.lead(); A.bubble(s0, run.mtr.pick(brawl ? LINES.brawl : LINES.turn), 3);
  if (lurk) A.log(`${M.They} ${M.plural ? 'were' : 'was'} lying in wait by the lair door, and spring${M.plural ? '' : 's'} an ambush!`, 'bad');
  else if (M.late && M.rush){ const E = sharpEar(run); M.heard = !!E; A.log(E ? `${E.name} hears boots behind them and turns in time: ${M.they} came after the party's purses!` : `${M.They} come${M.plural ? '' : 's'} out of the dark behind the party, blades drawn!`, 'bad'); if (E) A.bubble(E, hearSay(run), 2.2); }
  else if (M.met && M.meets.length > 1) A.log(`${M.They} turn${M.plural ? '' : 's'} on the party!`, 'bad');
  const foes = []; for (const s of S){ const f = A.rivalFoe(s.cls, s.x, s.y, -1, s.name, M.cols, s.gear, brawl ? MEET.brawl : 1); f.aware = true; f.spare = true; f.meetOf = s.id; if (!brawl || (M.rush && !M.heard)) f.cd = 0; else if (M.heard) f.cd = 1; f.nameTag = s.nameTag; f.tag = s.tag; f.tagCol = s.tagCol; foes.push(f); s.alive = false; }
  M.mode = {k: 'fight', t: 0, foes}; M.turned = true; if (L) A.bark(L, 'fight');
  M.O.phase = 'here'; M.O.task = null;
}
function fightStep(run, M, A, D){
  for (const f of D.foes) if (f.alive && f.hp <= f.maxHp*MEET.yieldAt){ f.alive = false; f.yielded = true; run.foes = run.foes.filter(q => q !== f); for (const h of run.heroes) if (h.target === f) h.target = null;
    const s = spawnParty(run, Object.assign({}, M, {n: 1, cls: [f.cls], members: [f.name]}), A, [f.x, f.y])[0]; if (s){ s.x = s.px = f.x; s.y = s.py = f.y; s.anim.work = 'kneel'; s.doing = 'talk'; s.nameTag = !!f.nameTag; s.torch = !!f.nameTag; if (run.mtr() < .6) A.bubble(s, run.mtr.pick(LINES.beg), 2.4); } }
  if (D.foes.every(f => !f.alive)){ if (D.done != null){ if (D.t - D.done > 2.4){ for (const s of run.strangers) if (s.alive) s.anim.work = 0; M.mode = null; M.apart = run.t; turnBack(run, M, A, 'robbed'); M.O.end = 'robbed'; } return; }
    D.done = D.t; M.beaten = true; const purse = Math.round(run.gs*(MEET.purse[0] + MEET.purse[1]*run.grade)*M.n) + Math.round(M.O.loot*.5); M.O.loot = Math.round(M.O.loot*.5); M.purse = purse; const at = run.strangers.find(s => s.alive) || run.heroes[0]; A.gold(purse, at.x, at.y);
    A.log(`${M.They} ${M.plural ? 'are' : 'is'} beaten and yield${M.plural ? '' : 's'}. The party takes their purses (${purse} gold), and they limp off the way they came.`, 'gold'); }
}
/* the lair door, with the party on the last floor: a friendly party waits for it (busy with its kit), lurkers lurk */
function lairAtDoor(run, M, A){ const O = M.O, S = run.strangers.filter(s => s.alive && !s.downed);
  for (const s of S) s.doing = 'wait';
  if (S[0] && O.lair === 'wait') S[0].anim.work = Math.floor(O.lairT/5) % 2 ? 'rummage' : 0;
  if ((O.lair === 'wait' && O.lairT > WORK.lairWait) || (O.lair === 'lurk' && O.lairT > WORK.lurk)){ O.lair = 'beaten'; O.hp = .15; O.loot = Math.round(O.loot*.5);
    if (O.door) for (const s of S){ s.downed = true; s.anim.work = 0; s.doing = 'down'; s.x = s.px = O.door.ins[0] + (run.mtr() - .5)*.8; s.y = s.py = O.door.ins[1] + (run.mtr() - .5)*.8; }
    if (M.seenNow) A.log(`${M.They} could not wait any longer and went in after the master. It did not go well for them.`, 'warn'); }
}
/* the contract ends (sim/run.js finish): the master's haul split, the beaten carried out, the robbed robbed */
export function meetEnd(run, A){ const M = run.meet; if (!M || M.done) return; const O = M.O, won = run.state === 'won';
  if (M.mode && M.mode.k === 'team'){ split(run, M, A, M.mode.boss ? 'boss' : 'floor'); if (won && M.mode.boss) O.end = 'boss'; }
  if (M.mode && M.mode.k === 'fight' && !M.beaten && run.allDown){ const cut = Math.round(run.gold*MEET.rob); run.gold -= cut; O.loot += cut; M.robbed = cut; O.end = 'beat'; A.log(`${M.They} go${M.plural ? '' : 'es'} through the party's packs and take${M.plural ? '' : 's'} ${cut} gold, then leave${M.plural ? '' : 's'} them where they lie.`, 'bad'); }
  if (M.mode && M.mode.k === 'fight' && !M.beaten && !run.allDown){ O.end = O.end || 'back'; O.why = O.why || 'fled'; }
  if (O.phase === 'lair' && O.lair === 'beaten'){ O.end = 'beaten'; if (won && M.found){ M.carried = true; A.log(`On the way out the party carries ${M.they} up with them. They will not forget it.`, 'gold'); } }
  if (!O.end) O.end = O.phase === 'gone' ? (O.why ? 'back' : 'ahead') : 'ahead';
  M.mode = null; M.done = true;
}
export function meetResult(run){ const M = run.meet; if (!M) return undefined;
  return {kind: M.kind, temper: M.temper, who: M.who, id: M.id, name: M.name, met: M.met, helped: M.helped || false, traded: M.traded ? M.traded.what : null, raced: M.raced ? M.raced.won : null, contested: M.raced ? !!M.raced.contested : null,
    beaten: M.beaten, robbed: M.robbed || 0, carried: M.carried, joined: M.joined, split: M.split, found: M.found, end: M.O.end || 'ahead', why: M.O.why || null, kills: M.O.kills, chests: M.O.chests, purse: M.purse || 0,
    meets: M.meets.length, assisted: !!M.assisted, stood: !!M.stood, idleMax: Math.round(M.idleMax*10)/10, turned: !!M.turned}; }
/* the guild remembers what passed (sim/guild.js settle): standing and deeds with a guild, the feed, and the wall */
export function meetSettle(g, R, siteName, touchRival, feedPush){
  const M = R.meet; if (!M || !M.met) return;
  hookNow(g, 'meet:' + (FROM_KIND[M.kind] || 'neutral'));
  const q = M.id != null ? (((g.realm || {}).rivals || {}).list || []).find(z => z.id === M.id) : null, k = M.kind, raced = M.raced;      // raced: true they won, false the Company won, null no race
  const D = ({help: 10 + (M.joined ? 5 : 0), trade: 0, ask: M.helped ? 14 : 0, nod: 0,      /* (regard by real deeds only, iq-m5-334m, the user: a trade or a nod in passing moves nothing) */ race: raced == null ? 0 : M.contested ? -7 : 1, turn: M.beaten ? -16 : -10})[k] + (M.carried ? 12 : 0);
  const text = M.carried ? `Were found beaten in ${siteName} and carried out by the «G».` : ({help: M.joined ? `Fought the master of ${siteName} beside the «G».` : `Cleared a level of ${siteName} beside the «G».`, trade: `Traded with the «G» in ${siteName}.`, ask: `Were helped by the «G» when hurt in ${siteName}.`,
    nod: `Passed the «G» in ${siteName}.`, race: raced === true ? `Beat the «G» to a chest in ${siteName}.` : raced === false ? `Raced the «G» for a chest in ${siteName}, and lost.` : `Met the «G» in ${siteName}.`,
    turn: M.beaten ? `Turned on the «G» in ${siteName}, and were beaten and robbed.` : M.robbed ? `Turned on the «G» in ${siteName}, and robbed them.` : `Turned on the «G» in ${siteName}.`})[k];
  if (q && M.joint) jointDone(g, q, siteName, !!R.won);      // a joint run shared (iq-m5-291): the pact warmed, the record
  if (q){ touchRival(g, q, D, 'dungeon', text);
    const T = M.pid ? tripsOf(q).find(x => x.pid === M.pid) : q.trip; if (T && T.site && ['back', 'robbed', 'beaten'].includes(M.end)) T.lost = true;      // their own trip ends the way their day in here went (sim/rivals.js finishTrip)
    if (M.beaten || M.robbed || (raced != null && M.contested) || M.carried || (k === 'ask' && M.helped) || M.joined) rivalSays(g, q, D > 0 ? 'met_good' : 'met_bad', {site: siteName}, rng(hashSeed('metwall', q.id, g.clock | 0))); }
  const who = M.who === 'rival' ? the(M.name) : `${M.name}, a treasure hunter,`;
  const end = {back: ' They turned back before the end.', beaten: M.carried ? ' The master beat them; the Company carried them out.' : ' The master beat them.'}[M.end] || '';
  feedPush(({help: M.joined ? `In ${siteName} the Company and ${who} took on the master together.` : `In ${siteName} the Company met ${who} and cleared a level together.`, trade: `In ${siteName} the Company traded with ${who}: ${M.traded || 'a fair swap'}.`,
    ask: `In ${siteName} the Company found ${who} hurt, and helped.`, nod: `In ${siteName} the Company passed ${who} working the same halls.`, race: raced === true ? `In ${siteName} ${who} beat the Company to a chest.` : raced === false ? `In ${siteName} the Company beat ${who} to a chest.` : `In ${siteName} the Company met ${who}, out for what they could find.`,
    turn: M.beaten ? `In ${siteName} ${who} turned on the Company, and were beaten off and robbed.` : M.robbed ? `In ${siteName} ${who} turned on the Company and robbed it.` : `In ${siteName} ${who} turned on the Company.`})[k] + (k === 'turn' ? '' : end),
    k === 'ask' || k === 'help' || (k === 'turn' && M.beaten) || M.carried, k === 'turn' && !M.beaten ? 1 : 0);
}

/* ---------------------------------------------------------------- the unlock ladder's ambush (iq-m5-116/122) */
/* From Grade IV the ladder may plan one ambush in a contract (sim/ladder.js LAD.ambush, drawn from its own stream): on
   that floor, when nobody else works these halls already, a band of cutthroat treasure hunters does, the meeting's own
   cutthroat (they lie in wait where their path crosses the party's, turn on it, and the beaten yield and are robbed;
   nobody dies). Never a second band beside a planned meeting, and never a rival guild (only a party the realm map has
   in this site may be one: sim/rivals.js rivalAt). Driven from sim/delve.js ladderFloor through the ladder's api, which
   holds the meeting's own */
export function ladderAmbush(run, A, idx){
  if (run.meet || !A || run.raid || run.scene) return null;
  const r = rng(hashSeed(run.seed >>> 0, 'ladderambush', idx)), n = r.int(2, 3), lv = run.level || 1;
  meetInit(run, {meet: {who: 'hunter', id: null, name: r.pick(HUNTERS), cols: null, n, cls: Array.from({length: n}, () => r.pick(HUNT_CLS)), lv: Math.max(1, lv + r.int(-2, 1)), siteLv: lv,
    temper: 'cutthroat', kind: KIND.cutthroat, head: idx + .1 + r()*.3, brawl: false, pace: .9 + r()*.16, uid: r.int(1, 999), ladder: true}});
  if (run.meet) meetFloor(run, A); return run.meet; }
LADDER_HOOKS.ambush = ladderAmbush;
