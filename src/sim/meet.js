/* Others met inside a dungeon (iq-m5-067, the user's point 19: "other guilds and treasure hunters met in dungeons, more
   often in bigger dungeons"). On a real contract another party may be working the same halls: a party of one of the
   other guilds (more likely when one is already inside this very site, sim/rivals.js rivalAt), or a lone treasure hunter
   or two. They are met on one floor, in a room on the way, and what happens is theirs by temperament:
     - help:  they fight beside the party on that floor (a friendly guild, a decent hunter), then go their own way;
     - trade: they swap: a little of the haul for draughts and bandages, or a sketch of the floor they have walked;
     - ask:   one of them is hurt and they ask for help: the party's healer binds the wound (a bandage, else a draught);
     - race:  they run for the floor's richest cache, and empty it if they reach it first;
     - turn:  they turn on the party (a raider guild, a bitter rival, a cutthroat), and it comes to blows.
   Seeded: the plan is drawn from the contract's own seed (planMeet, in sim/trip.js contractOpts), and played out on the
   run's own meeting stream (run.mtr), so a contract with no meeting is exactly what it was, and one with a meeting
   replays the same. Bigger dungeons see more of other people: the chance grows with the floors. The guild remembers
   what passed (meetSettle, from sim/guild.js settle): standing with that guild, its deeds, the feed. Only played
   contracts meet anyone; the summary model of time away does not.
   Driven from sim/run.js through the small api it hands over (run.js mApi: the quest api and a few more). */
import { rng, hashSeed } from './rng.js';
import { isHealer } from './classes.js';
import { the, The } from './words.js';

export const MEET = {seek: 30, base: .06, perFloor: .055, inSite: .55, max: .42, wait: 1.6, helpEvery: 1.6, helpHit: .07, trade: {gold: .12, pots: 2, bandages: 2}, race: 4.6, leave: 22, turnN: [2, 3]};
const HUNTERS = ['Corvin Ash', 'Mags Thimble', 'Old Pell', 'Ysolde Varre', 'Brother Ambrose', 'Ketti Two-Knives', 'Hal Greaves', 'Della Marsh', 'Ruan the Lamplighter', 'Ottilie Crane'];
const HUNT_CLS = ['ranger', 'rogue', 'knight', 'cleric', 'bard', 'mage'];
/* what kind of meeting, by who they are */
function kindOf(r, who, q){
  if (who === 'rival'){ const st = q.stand || 0;
    if (st > 20 || q.style === 'trader') return r.weighted([['help', 4], ['trade', 3], ['ask', 1]]);
    if (st < -30 || (q.style === 'raider' && st < 0)) return r.weighted([['turn', 3], ['race', 3]]);
    return r.weighted([['help', 2], ['trade', 2], ['race', 2], ['ask', 1], ['turn', st < -10 ? 1 : 0]]); }
  return r.weighted([['trade', 3], ['ask', 2], ['help', 2], ['race', 2], ['turn', 1]]);
}
export const TEMPER = {help: 'friendly', trade: 'trader', ask: 'in need', race: 'greedy', turn: 'cutthroat'};
/* the plan for a contract: null, or {kind, who: 'rival' | 'hunter', id, name, cols, n, lv, floor, temper} */
export function planMeet(g, site, seed, floors, lv){
  const r = rng(hashSeed('meet', seed >>> 0, site.id)), R = g.realm || {}, list = ((R.rivals || {}).list || []).filter(q => q.alive && (q.heroes || []).length);
  const inside = list.filter(q => q.trip && q.trip.site === site.id);
  const p = Math.min(MEET.max, MEET.base + MEET.perFloor*(floors || 1) + (inside.length ? MEET.inSite : 0));
  if (r() >= p) return null;
  const floor = r.int(0, Math.max(0, (floors || 1) - 1));
  let q = inside.length ? r.pick(inside) : null;
  if (!q && list.length && r() < .55) q = r.pick(list.slice().sort((a, b) => a.id - b.id));
  if (q){ const kind = kindOf(r, 'rival', q); return {kind, who: 'rival', id: q.id, name: q.name, cols: (q.banner || {}).cols || null, n: Math.min(3, Math.max(2, q.heroes.length)), lv, floor, temper: TEMPER[kind]}; }
  const kind = kindOf(r, 'hunter'), name = r.pick(HUNTERS);
  return {kind, who: 'hunter', id: null, name, cols: null, n: kind === 'turn' ? r.int(MEET.turnN[0], MEET.turnN[1]) : kind === 'ask' ? 2 : r.int(1, 2), lv, floor, temper: TEMPER[kind]};
}
const callIt = M => M.who === 'rival' ? `a party of ${the(M.name)}` : M.n > 1 ? `${M.name} and a partner, treasure hunters` : `${M.name}, a treasure hunter`;
const they = M => M.who === 'rival' ? The(M.name) : M.name;
const LINES = {
  help: ['Well met. Shall we clear this level together?', 'Two parties are better than one down here.', 'We will take the left flank.'],
  trade: ['A trade? We have spare draughts.', 'Coin for kit, friend. Fair?', 'We drew a map of this level. Interested?'],
  ask: ['Thank the gods. Our friend is hurt.', 'Please, can you spare a bandage?', 'We were jumped. Help us.'],
  race: ['Whatever is down here is ours!', 'Race you to it!', 'Out of our way.'],
  turn: ['Your purses, or your lives.', 'Nothing personal. Just the haul.', 'Should have stayed home.']};
/* ---------------------------------------------------------------- on the run */
export function meetInit(run, opts){ if (!opts.meet) return; run.meet = Object.assign({}, opts.meet, {met: false, done: false, metT: 0, turned: false, raced: null, helped: false, traded: null, beaten: false, left: false, hits: 0}); run.mtr = rng(hashSeed(run.seed >>> 0, 'meeting')); run.strangers = []; }
/* the floor the meeting is on: they wait in a room on the way, some way from the stair down */
export function meetFloor(run, A){
  const M = run.meet; if (!M || run.floorIdx !== M.floor || M.placed) return;
  const d = run.d, e0 = d.rooms[typeof d.entrance === 'number' ? d.entrance : 0] || d.rooms[0], E = [e0.cx, e0.cy], cands = d.rooms.filter((rm, i) => i !== d.vault && !['vault', 'boss', 'entrance', 'stairs'].includes(rm.type) && Math.hypot(rm.cx - E[0], rm.cy - E[1]) > 5)
    .sort((a, b) => Math.hypot(a.cx - E[0], a.cy - E[1]) - Math.hypot(b.cx - E[0], b.cy - E[1]));
  const rm = cands[Math.floor(cands.length*.35)] || cands[0]; if (!rm) return;
  M.placed = true; M.room = rm.id; M.at = [rm.cx, rm.cy]; M.floorT = run.t;
  const R = run.mtr, cls = M.who === 'rival' ? ['knight', 'ranger', 'mage', 'cleric'] : HUNT_CLS;
  for (let i = 0; i < M.n; i++){ let x = rm.cx + (i - (M.n - 1)/2)*1.1, y = rm.cy + (i % 2 ? .6 : -.4); if (!A.free(x, y)){ x = rm.cx; y = rm.cy; }
    const c = M.who === 'rival' ? cls[i % 4] : R.pick(cls), nm = M.who === 'rival' ? `${({knight: 'A knight', ranger: 'An archer', mage: 'A mage', cleric: 'A cleric'})[c]} of ${the(M.name)}` : i === 0 ? M.name : R.pick(HUNTERS.filter(h => h !== M.name));
    const s = {id: run.nextId++, team: 2, npc: true, stranger: true, nameTag: true, name: nm, cls: c, gear: A.kit(c, run.level, i), banner: M.cols, x, y, px: x, py: y, hp: 1, maxHp: 1, alive: true, downed: M.kind === 'ask' && i === 0, facing: -1,
      anim: {atk: 0, hit: 0, cast: 0, walk: 0, work: 0}, path: null, pathT: 0, cd: 1 + i*.5};
    run.strangers.push(s); }
  A.log(M.who === 'rival' ? `Voices and lantern light on this level: ${callIt(M)} is down here too.` : `Someone else is down here: ${callIt(M)}.`, 'warn');
}
/* each step on the floor */
export function meetTick(run, heroes, fighting, A){
  const M = run.meet; if (!M || !M.placed || M.done) return; const S = run.strangers.filter(s => s.alive);
  if (run.floorIdx !== M.floor){ for (const s of run.strangers) s.alive = false; M.done = true; return; }
  const L = A.lead(); if (!L) return;
  if (!M.met){ // not come upon by now: they have heard the party, and come to it (so no meeting is missed on a side room)
    if (run.t - M.floorT > MEET.seek && !fighting){ const s0 = S.find(q => !q.downed) || S[0]; if (s0){ for (const q of S) if (!q.downed) A.moveE(q, L.x, L.y, A.speed*.9, 2.5); if (s0.downed !== true) M.at = [s0.x, s0.y]; } }
    const near = heroes.some(h => Math.hypot(h.x - M.at[0], h.y - M.at[1]) < 4.2 && A.sees(h, M.at));
    if (!near) return;
    M.met = true; M.metT = run.t; const s0 = S[0] || run.strangers[0];
    A.log(meetLine(M), M.kind === 'turn' || M.kind === 'race' ? 'bad' : 'gold'); if (s0 && !s0.downed) A.bubble(s0, run.mtr.pick(LINES[M.kind]), 3);
    if (M.kind === 'turn'){ M.turned = true; for (const s of S){ const f = A.rivalFoe(s.cls, s.x, s.y, M.room, s.name, M.cols, s.gear); f.aware = true; s.alive = false; } A.bark(L, 'fight'); }
    return; }
  const since = run.t - M.metT;
  if (M.kind === 'turn'){ if (!M.beaten && !run.foes.some(f => f.stranger && f.alive)){ M.beaten = true; M.done = true; const purse = Math.round(run.gs*(30 + 12*run.grade)*M.n); A.gold(purse, M.at[0], M.at[1]);
      A.log(`${M.who === 'rival' ? `The party of ${the(M.name)}` : they(M)} ${M.n > 1 ? 'are' : 'is'} beaten. They leave their purses behind (${purse} gold) and run for the stair.`, 'gold'); } return; }
  if (M.kind === 'ask' && !M.helped && since > MEET.wait){ const H = heroes.find(h => isHealer(h) && !h.downed) || L, s = S.find(q => q.downed) || S[0];
    if (s && Math.hypot(H.x - s.x, H.y - s.y) > 1.2 && since < MEET.wait + 8){ A.moveE(H, s.x, s.y, A.speed, .9); return; }      // (one who cannot get there in time calls them over)
    let how = 'water and a kind word'; if (run.supplies.bandage > 0){ run.supplies.bandage--; how = 'a bandage'; } else if (run.supplies.pot_hp > 0){ run.supplies.pot_hp--; how = 'a draught'; }
    M.helped = how; if (s){ s.downed = false; A.bubble(s, 'Thank you. We owe you.', 3); } H.anim.work = .6; A.log(`${H.name} binds the wounded ${M.who === 'rival' ? 'hero' : 'hunter'} with ${how}. They will not forget it.`, 'gold'); return; }
  if (M.kind === 'trade' && !M.traded && since > MEET.wait){ if (run.mtr() < .5){ const cost = Math.max(1, Math.round(run.gold*MEET.trade.gold)); run.gold -= cost; run.supplies.pot_hp += MEET.trade.pots; run.supplies.bandage += MEET.trade.bandages; M.traded = {cost, what: 'draughts and bandages'};
      A.log(`A fair trade: ${cost} gold of the haul for ${MEET.trade.pots} healing draughts and ${MEET.trade.bandages} bandages.`, 'gold'); }
    else { const d = run.d; let n = 0; for (let i = 0; i < d.W*d.H; i++) if (!run.explored[i] && d.tiles[i] && !(d.hidden && d.hidden[i])){ run.explored[i] = 1; n++; } M.traded = {cost: 0, what: 'a sketch of the level'};
      A.log(`They trade a sketch of this level for news of the roads: the party knows its way now.`, 'gold'); }
    return; }
  if (M.kind === 'race'){ if (!M.raced){ const p = A.cache(M.at); M.raced = p ? {p, won: null} : {p: null, won: false}; if (p) A.log(`${M.who === 'rival' ? `The party of ${the(M.name)}` : they(M)} run${M.who === 'rival' || M.n > 1 ? '' : 's'} for the level's richest cache.`, 'warn'); }
    const T = M.raced; if (T.p && T.won == null){ if (T.p.searched){ T.won = false; A.log(`The party got to the cache first. ${they(M)} curse${M.who === 'rival' || M.n > 1 ? '' : 's'} and go${M.who === 'rival' || M.n > 1 ? '' : 'es'} on.`, 'gold'); }
      else { const s = S[0]; if (s && Math.hypot(s.x - T.p.x, s.y - T.p.y) < 1.3){ T.won = true; T.p.searched = true; if (T.p.after) T.p.type = T.p.after; A.log(`${they(M)} got to the cache first and emptied it.`, 'bad'); }
        else for (const q of S) A.moveE(q, T.p.x, T.p.y, A.speed*.8, 1); } return; } }
  if (M.kind === 'help'){ // beside the party: follow it, and strike at its foes in a fight
    S.forEach((s, i) => { const foes = run.foes.filter(f => f.alive && f.aware && !f.hidden);
      if (fighting && foes.length){ const f = foes.reduce((a, b) => Math.hypot(b.x - s.x, b.y - s.y) < Math.hypot(a.x - s.x, a.y - s.y) ? b : a);
        if (Math.hypot(f.x - s.x, f.y - s.y) > 1.3) A.moveE(s, f.x, f.y, A.speed, 1.1); else { s.cd -= .05; s.facing = f.x > s.x ? 1 : -1; if (s.cd <= 0){ s.cd = MEET.helpEvery; s.anim.atk = .3; A.hurt(f, Math.max(1, Math.round(f.maxHp*MEET.helpHit))); M.hits++; } } }
      else { const T = A.trail(2.4 + i*.9), tx = T.x, ty = T.y; if (Math.hypot(tx - s.x, ty - s.y) > .8) A.moveE(s, tx, ty, A.speed, .6); } });
    if (!M.helped && M.hits >= 3){ M.helped = true; A.log(`${they(M)} fight${M.who === 'rival' || M.n > 1 ? '' : 's'} beside the party.`, 'gold'); }
    return; }
  // the rest go their own way after a while
  if (since > MEET.leave && !M.left){ M.left = true; for (const s of S) s.alive = false; M.done = true; }
}
const meetLine = M => ({help: `They meet ${callIt(M)}, who offer${M.who === 'rival' || M.n > 1 ? '' : 's'} to clear this level together.`, trade: `They meet ${callIt(M)}, who want${M.who === 'rival' || M.n > 1 ? '' : 's'} to trade.`,
  ask: `They find ${callIt(M)}: one of them is hurt, and they ask for help.`, race: `They meet ${callIt(M)}, and it turns into a race for the level's loot.`, turn: `They meet ${callIt(M)}, and ${M.who === 'rival' || M.n > 1 ? 'they turn' : 'it turns'} on the party!`})[M.kind];
export function meetResult(run){ const M = run.meet; if (!M) return undefined;
  return {kind: M.kind, who: M.who, id: M.id, name: M.name, met: M.met, helped: M.helped || false, traded: M.traded ? M.traded.what : null, raced: M.raced ? M.raced.won : null, beaten: M.beaten, floor: M.floor}; }
/* the guild remembers what passed (sim/guild.js settle): standing and deeds with a guild, and the feed */
export function meetSettle(g, R, siteName, touchRival, feedPush){
  const M = R.meet; if (!M || !M.met) return;
  const q = M.id != null ? (((g.realm || {}).rivals || {}).list || []).find(z => z.id === M.id) : null;
  const D = {help: 8, trade: 5, ask: M.helped ? 14 : 0, race: M.raced ? -8 : -3, turn: M.beaten ? -18 : -10}[M.kind];
  const text = {help: `Cleared a level of ${siteName} beside the Ironquill.`, trade: `Traded with the Ironquill in ${siteName}.`, ask: `Were helped by the Ironquill when hurt in ${siteName}.`,
    race: M.raced ? `Beat the Ironquill to a cache in ${siteName}.` : `Raced the Ironquill for a cache in ${siteName}, and lost.`, turn: M.beaten ? `Turned on the Ironquill in ${siteName}, and were beaten.` : `Turned on the Ironquill in ${siteName}.`}[M.kind];
  if (q) touchRival(g, q, D, 'dungeon', text);
  const who = M.who === 'rival' ? the(M.name) : `${M.name}, a treasure hunter,`;
  feedPush({help: `In ${siteName} the Company met ${who} and cleared a level together.`, trade: `In ${siteName} the Company traded with ${who}: ${M.traded || 'a fair swap'}.`,
    ask: `In ${siteName} the Company found ${who} hurt, and helped.`, race: M.raced ? `In ${siteName} ${who} beat the Company to a cache.` : `In ${siteName} the Company beat ${who} to a cache.`,
    turn: M.beaten ? `In ${siteName} ${who} turned on the Company, and were beaten off.` : `In ${siteName} ${who} turned on the Company.`}[M.kind], M.kind === 'ask' || M.kind === 'help' || (M.kind === 'turn' && M.beaten), M.kind === 'turn' ? 1 : 0);
}
