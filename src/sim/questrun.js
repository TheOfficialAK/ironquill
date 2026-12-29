/* A quest dungeon played out (iq-m5-058; the sim side of sim/questdungeons.js). Driven from sim/run.js through the small
   api it hands over (the puzzles' api and a few more of the run's own helpers), so the fight's code stays in one place.
   - On the last floor the quest's aim waits in a room on the way to the lair (never a dead end: the way there is the way
     on, and a barrier on it is forced at worst): a captive in a cage, behind a fall of rock or wound in roots; the thing
     an escort came for (an inscription, a tomb, a door that wants a verse); or the thieves' cache with its guards. The
     party goes there before it faces the lair; it is heard, felt or seen from the stair, so nobody wanders.
   - A captive is freed by the best hand at it (a lock picked, rock dug, roots cut, else forced by the strongest), then
     walks behind the party. An escort walks behind the party from the first step in, and does the work at the end while
     the party stands guard. Either can be hurt: a foe at them hurts them, and the nearest hero steps between (taunts
     it); downed, they are carried by a hero and come out that way. The dice show in plain words.
   - A thieves' cache is searched once its guards are beaten.
   - A named foe's lair has its say when the party comes for it.
   Seeded: the quest's own stream (run.qr) for its dice, so a contract without a quest is exactly as it was. */
import { inPlace } from './fightplace.js';
import { like, isScout, isFront, isTank } from './classes.js';
import { rng, hashSeed } from './rng.js';
import { proOf, HeOf } from './questdungeons.js';

export const QR = {gather: 2.4, work: [4, 5.5], free: 2.8, read: [5, 6.5], search: [3, 4.2], tries: 3, force: [6, 8], back: 2.4, hurt: .055, bossHurt: .1, guard: 1.7, bandage: .25};
/* how each cell is opened, by whom, and the words over their heads */
const OPEN = {
  cage: {best: ['ranger', 'rogue'], also: ['mage'], traits: ['vigilant', 'curious'], verb: 'rummage', words: ['PICKED THE LOCK', 'THE PICK SLIPS'], cost: 0,
    try: ['Hold still. Nearly...', 'Old lock. Rusted, too.', 'Give me light here.'], win: '{who} picks the cage\'s lock. The door swings open with a shriek of rust.', lose: '{who}\'s pick slips in the lock.'},
  cell: {best: ['ranger', 'rogue'], also: ['knight'], traits: ['vigilant', 'curious'], verb: 'rummage', words: ['PICKED THE LOCK', 'THE PICK SLIPS'], cost: 0,
    try: ['Barred and bolted. Let me see.', 'Three wards. Two down.', 'Quiet, all of you.'], win: '{who} works the cell\'s lock open, ward by ward.', lose: 'The last ward will not turn for {who}.'},
  rockfall: {best: ['knight'], also: ['cleric'], traits: ['strong', 'stubborn'], verb: 'pry', words: ['DUG THROUGH', 'IT SLIDES BACK'], cost: .02,
    try: ['Pass me the bar.', 'Stone by stone.', 'Mind your heads!'], win: '{who} heaves the last stone aside: there is a way through to them.', lose: 'The rock slides back on {who}, bruising an arm.'},
  roots: {best: ['knight'], also: ['ranger'], traits: ['strong', 'stubborn'], verb: 'pry', words: ['CUT FREE', 'THE ROOTS HOLD'], cost: .02,
    try: ['Hold on. I will cut you out.', 'They are tough as rope.', 'Do not move.'], win: '{who} hacks the last of the roots away.', lose: 'The roots whip back and catch {who}.'}};
const FORCE = {cage: '{who} wrenches the cage door off its hinges.', cell: '{who} smashes the cell\'s bolt with a hammer.', rockfall: '{who} drags the rock aside by main force.', roots: '{who} tears the roots apart by main force.'};
const THANKS = ['Thank you. Oh, thank you.', 'I thought nobody would come.', 'Get me out of here.', 'They come back at night. Please.', 'I can walk. Just about.'];
/* (somebody caught by the water, sim/films.js: glad to be out, as they come, while it rises) */
const WET = ['I heard you coming. I did not dare believe it.', 'My legs have gone. Give me your arm.', 'Get me out of here.', 'It was round my ankles an hour ago!', 'It is cold. It is so cold.', 'It is past my knees!', 'Quick, it is still coming in!', 'Do not leave me in this!'];
const PLEAD = ['Hurry!', 'They will come back!', 'Please...', 'Is it open?', 'I can hear them.'];
const DOES = {read: {verb: 'browse', ok: 'READ IT', no: 'THE WORDS SLIP', try: ['The old tongue, cut deep.', 'Hold the light still.', 'This line, then this...'], win: '{who} reads the inscription aloud to the end. The words are kept.', lose: '{who} loses the line, and starts again.'},
  bless: {verb: 'browse', ok: 'BLESSED', no: 'NOT YET', try: ['Peace on you. Peace.', 'Stand back, please.', 'Be still, old one.'], win: '{who} speaks the blessing over the tomb. The air goes warm and still.', lose: 'The cold pushes back against {who}\'s blessing; they try again.'},
  sing: {verb: 'browse', ok: 'THE VERSE HOLDS', no: 'A WRONG NOTE', try: ['The last verse goes so...', 'Hush now.', 'The door listens.'], win: '{who} sings the last verse at the door, and the door listens.', lose: '{who} falters on a note, and begins the verse again.'}};
const FEAR = ['Stay close to me!', 'Keep back!', 'Behind me!', 'Not them, you brute!', 'Over here!'];
/* a foe as the chronicle names it mid-sentence: a proper name kept, else "the" and the kind, Cult kept capital */
const foeWord = f => { const n = String(f.name || 'foe').replace(/^The /, ''); return /^[A-Z][a-z'-]+ [A-Z]/.test(n) ? n : 'the ' + n.charAt(0).toLowerCase() + n.slice(1).replace(/^cult/, 'Cult'); };
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? String(v[k]) : m);

/* ---------------------------------------------------------------- set up */
export function questInit(run, opts){
  const Q = opts.quest; if (!Q) return; run.quest = Q; run.qr = rng(hashSeed(run.seed, 'quest'));
  run.qd = {done: Q.kind === 'lair', freed: false, down: false, missed: false, taunt: false, guarded: {}, fights: 0};
  if (Q.kind === 'escort') run.qnpc = npc(run, Q.npc, 1, 'follow');
}
function npc(run, N, hp, st){ return {id: run.nextId++, team: 2, npc: true, qnpc: true, nameTag: true, name: N.name, role: N.role, layers: [N.look || 'tf_man_a'], x: 0, y: 0, px: 0, py: 0, hp, maxHp: 1, alive: true, downed: false, facing: 1,
  anim: {atk: 0, hit: 0, cast: 0, walk: 0, work: 0}, path: null, pathT: 0, st}; }
/* the quest's first words, after the party goes in */
export function questIntro(run, A){ const Q = run.quest; if (!Q) return;
  const by = Q.way ? `, by ${Q.way}` : '', S = Q.kind === 'lair' ? `They have come for ${Q.boss ? Q.boss.name : 'a foe out of the story'}${by}.` : Q.kind === 'rescue' ? `They have come for ${Q.npc.name}, ${Q.npc.role}${by}.`
    : Q.kind === 'escort' ? `${Q.npc.name}, ${Q.npc.role}, goes in with them${by}.` : `They have come for ${Q.relic.name}${by}.`;
  A.log(S, 'warn'); }
/* a floor begins (sim/run.js enterFloor): the escort comes in behind the party; on the last floor, the quest's aim */
export function questFloor(run, A){
  const Q = run.quest, d = run.d; if (!Q) return; run.qo = null;
  const N = run.qnpc; if (N && N.st !== 'caged'){ const [sx, sy] = d.start, p = spotNear(run, A, sx - .5, sy + 1.5) || [sx, sy]; N.x = N.px = p[0]; N.y = N.py = p[1]; N.path = null; N.st = N.downed ? 'carried' : 'follow'; }
  if (!d.lastFloor || Q.kind === 'lair') return;
  const room = routeRoom(d), spot = cellIn(run, A, d.rooms[room]); if (!spot) return;
  const front = frontOf(run, A, spot, d.rooms[room]) || [spot[0] + 1, spot[1]];
  const o = run.qo = {x: spot[0], y: spot[1], front, room, kind: Q.kind, state: 'shut', cell: Q.npc ? Q.npc.cell : null, does: Q.npc ? Q.npc.does : null, blocked: false};
  // it stands solid (the party walks round it), unless that would cut the way to the lair
  const i = Math.floor(o.y)*d.W + Math.floor(o.x); if (d.block && !d.block[i]){ d.block[i] = 1; if (!A.reach(d.start, bossAt(d))) d.block[i] = 0; else o.blocked = true; }
  if (Q.kind === 'rescue'){ run.qnpc = npc(run, Q.npc, Q.npc.hp || .6, 'caged'); const C = run.qnpc; C.x = C.px = o.x; C.y = C.py = o.y; A.log(Q.film ? 'Under the noise of the water, somebody down here is calling out.' : `Somewhere on this level, ${Q.npc.name} is calling for help.`, 'warn'); }
  else if (Q.kind === 'escort'){ const C = run.qnpc; if (C && !C.downed) A.say(C, ['It is on this level. I can feel it.', 'Close now. Very close.', 'Down here. I am sure of it.'][run.qr.int(0, 2)]); A.log(`${Q.npc.name} knows the place is on this level, and leads them to it.`); }
  else if (Q.kind === 'relic'){ const n = run.grade >= 4 ? 3 : 2; for (let k = 0; k < n; k++){ const a = k*2.1 + .4, p = spotNear(run, A, o.x + Math.cos(a)*1.6, o.y + Math.sin(a)*1.6); if (p){ const f = A.spawn(p[0], p[1], room); if (f && f.thiefName !== false){ f.thief = true; f.name = /grave/i.test(Q.thieves || '') ? 'Grave-robber' : 'Cult thief'; } } }
    A.log(`Lantern-light somewhere on this level: ${(Q.thieves || 'the thieves').toLowerCase()} and their cache.`, 'warn'); }
}
/* the room on the way to the lair nearest it (not the lair, the stair or a sealed or side room); else the entrance */
function routeRoom(d){
  const R = d.rooms, prev = new Map([[d.entrance, -1]]), q = [d.entrance];
  while (q.length){ const c = q.shift(); if (c === d.exit) break; for (const n of R[c].links || []) if (!prev.has(n) && R[n].type !== 'vault' && R[n].type !== 'secret'){ prev.set(n, c); q.push(n); } }
  const path = []; for (let c = d.exit; c != null && c >= 0 && prev.has(c); c = prev.get(c)) path.unshift(c);
  const ok = path.filter(i => i !== d.exit && i !== d.entrance && R[i].wing == null && R[i].type !== 'vault' && R[i].type !== 'secret');
  return ok.length ? ok[ok.length - 1] : d.entrance; }
const bossAt = d => { const rm = d.rooms[d.exit]; return [rm.cx, rm.cy]; };
/* a free cell well inside a room: open on most sides, no trap, no prop, nearest its middle */
function cellIn(run, A, rm){ const d = run.d, cand = [];
  for (let y = rm.y + 1; y < rm.y + rm.h - 1; y++) for (let x = rm.x + 1; x < rm.x + rm.w - 1; x++){ if (!A.free(x + .5, y + .5) || d.roomOf[y*d.W + x] !== rm.id) continue;
    if ((d.traps || []).some(t => Math.floor(t.x) === x && Math.floor(t.y) === y)) continue;
    let open = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (A.free(x + i + .5, y + j + .5)) open++; if (open < 8) continue;
    cand.push([x + .5, y + .5, Math.hypot(x + .5 - rm.cx, y + .5 - rm.cy)]); }
  if (!cand.length) for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (A.free(x + .5, y + .5)) cand.push([x + .5, y + .5, Math.hypot(x + .5 - rm.cx, y + .5 - rm.cy)]);
  cand.sort((a, b) => a[2] - b[2]); return cand.length ? [cand[0][0], cand[0][1]] : null; }
/* where a hero stands to work at it: the free side towards the way they came in */
function frontOf(run, A, s, rm){ const d = run.d, [ex, ey] = d.start; let best = null;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const x = s[0] + dx, y = s[1] + dy; if (!A.free(x, y)) continue; const k = Math.hypot(x - ex, y - ey); if (!best || k < best[2]) best = [x, y, k]; }
  return best ? [best[0], best[1]] : null; }
function spotNear(run, A, x, y){ for (let r = 0; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++){ const px = Math.floor(x + i) + .5, py = Math.floor(y + j) + .5; if (A.free(px, py)) return [px, py]; } return null; }

/* ---------------------------------------------------------------- where the party goes, and when it may face the lair */
export function questGoal(run, L, A){
  const o = run.qo; if (!o || o.state !== 'shut' || run.descending || run.engaging || (run.qnpc && run.qnpc.downed && o.kind === 'escort')) return null;
  return A.reach([L.x, L.y], o.front) ? {x: o.front[0], y: o.front[1], why: 'quest', near: .7} : null;
}
/* the lair waits until the quest's aim is met; out of reach with nothing left to look at, it is missed (the quest goes on) */
export function questHold(run, A, force){
  const o = run.qo; if (!o || o.state !== 'shut') return false; const L = A.leader();
  if (run.quest.kind === 'escort' && (!run.qnpc || run.qnpc.downed)){ o.state = 'missed'; run.qd.missed = true; A.log(`${run.quest.npc.name} cannot do it now. ${HeOf(run.quest.npc.name)} will have to come back.`, 'bad'); return false; }
  if (force && L && !A.reach([L.x, L.y], o.front)){ o.state = 'missed'; run.qd.missed = true;
    A.log(run.quest.kind === 'rescue' ? `There is no way through to ${run.quest.npc.name}. They mean to come back for ${proOf(run.quest.npc.name)}.` : run.quest.kind === 'relic' ? 'There is no way through to the thieves\' cache. Another time.' : 'There is no way through to the place. Another time.', 'bad'); return false; }
  return true;
}
export function questArrive(run, A){ const o = run.qo; if (!o || o.state !== 'shut') return; run.busy = {kind: 'quest', ph: 'gather', t: 0, tries: 0, done: [], cur: null}; run.events.push({type: 'quest', ph: 'begin', kind: o.kind}); }
/* a fight breaks it off; it starts again when the party comes back to it */
export function questBreak(run){ for (const h of run.heroes) h.anim.work = 0; if (run.qnpc) run.qnpc.anim.work = 0; }

/* ---------------------------------------------------------------- the work, staged for watching */
const knack = (O, h) => (like(h.cls, O.best) >= 1 ? 6 : like(h.cls, O.best) > 0 || like(h.cls, O.also) >= 1 ? 3 : like(h.cls, O.also) > 0 ? 1.5 : 0) + (h.traits || []).filter(t => O.traits.includes(t)).length*2;
function ring(run, A, heroes, o, skip){ const list = heroes.filter(h => h !== skip), [fx, fy] = o.front, dx = fx - o.x, dy = fy - o.y, L = Math.hypot(dx, dy) || 1, ux = dx/L, uy = dy/L;
  list.forEach((h, i) => { const a = (i - (list.length - 1)/2)*.95, x = fx + ux*1.3 - uy*a, y = fy + uy*1.3 + ux*a; if (!A.move(h, x, y, .3, .8)) h.facing = ((o.x - h.x) - (o.y - h.y)) > 0 ? 1 : -1; }); }
export function questBusy(run, heroes, A){
  const b = run.busy, o = run.qo, Q = run.quest; if (!o){ run.busy = null; return; } b.t += A.DT;
  if (Q.kind === 'escort') return escortStep(run, heroes, A, b, o, Q);
  const who = () => heroes.find(h => h.id === b.cur);
  if (b.ph === 'gather'){ ring(run, A, heroes, o); if (b.t > QR.gather){ if (Q.kind === 'rescue' && run.qnpc && !b.told){ b.told = true; A.say(run.qnpc, run.qr.pick(Q.film ? WET.slice(2, 5) : THANKS.slice(2))); } next(run, heroes, A, b, o, Q); } return; }
  const h = who(); if (!h){ next(run, heroes, A, b, o, Q); return; }
  if (b.ph === 'walk'){ ring(run, A, heroes, o, h); if (A.move(h, o.front[0], o.front[1], .3, 1.05) || b.t > 7){ b.ph = 'work'; b.t = 0; b.dur = Q.kind === 'relic' ? A.r.range(QR.search[0], QR.search[1]) : b.force ? A.r.range(QR.force[0], QR.force[1]) : A.r.range(QR.work[0], QR.work[1]);
      const O = OPEN[o.cell] || OPEN.cage; A.say(h, Q.kind === 'relic' ? run.qr.pick(['Let us see what they took.', 'Locked. Not for long.', 'Sacks, a box... here.']) : b.force ? run.qr.pick(['Stand back.', 'Enough of this.', 'Then by force.']) : run.qr.pick(O.try)); }
    return; }
  if (b.ph === 'work'){ ring(run, A, heroes, o, h); h.facing = ((o.x - h.x) - (o.y - h.y)) > 0 ? 1 : -1; const O = OPEN[o.cell] || OPEN.cage; h.anim.work = Q.kind === 'relic' ? 'rummage' : b.force ? 'pry' : O.verb;
    if (Q.kind === 'rescue' && !b.plea && b.t > b.dur*.5 && run.qnpc){ b.plea = true; A.say(run.qnpc, run.qr.pick(Q.film ? WET.slice(5) : PLEAD)); }
    if (b.t < b.dur) return; h.anim.work = 0;
    if (Q.kind === 'relic'){ o.state = 'open'; run.qd.done = true; const gg = Math.round((60 + 30*run.floorIdx)*A.gs); A.gold(gg, o.x, o.y);
      A.log(`${h.name} prises open the thieves' strongbox: ${Q.relic.name}, wrapped in sacking, and a purse of their takings.`, 'gold'); A.earn(3); A.mood('cache', h); A.say(h, run.qr.pick(['Got it.', 'Here. Safe now.', 'Still all there.'])); b.ph = 'after'; b.t = 0; run.events.push({type: 'quest', ph: 'open', kind: 'relic'}); return; }
    if (b.force){ A.hurtPct(h, .03); A.log(fill(FORCE[o.cell] || FORCE.cage, {who: h.name}), 'warn'); return freed(run, heroes, A, b, o, Q, h); }
    const ok = A.check(h, 11 + Math.round(run.grade*.5), knack(O, h), O.words);
    if (ok){ A.log(fill(O.win, {who: h.name}), 'gold'); return freed(run, heroes, A, b, o, Q, h); }
    A.log(fill(O.lose, {who: h.name})); if (O.cost) A.hurtPct(h, O.cost); A.say(h, run.qr.pick(['Blast it.', 'Again.', 'Nearly.', 'Not like that.'])); b.ph = 'after'; b.t = 0; b.again = true; return; }
  if (b.ph === 'after'){ ring(run, A, heroes, o); if (b.t < 1.6) return; if (b.again){ b.again = false; next(run, heroes, A, b, o, Q); return; }
    run.busy = null; run.events.push({type: 'quest', ph: 'end'}); }
}
/* the next to try: best knack first; out of tries, the strongest forces it (never a dead end) */
function next(run, heroes, A, b, o, Q){
  if (Q.kind === 'relic'){ const h = heroes.slice().sort((a, c) => ((isScout(c) ? 1 : 0) - (isScout(a) ? 1 : 0)))[0]; b.cur = h.id; b.ph = 'walk'; b.t = 0; return; }
  const O = OPEN[o.cell] || OPEN.cage;
  if (b.tries >= Math.min(QR.tries, heroes.length)){ const s = heroes.slice().sort((a, c) => (isFront(c) ? 1 : 0) - (isFront(a) ? 1 : 0))[0]; b.cur = s.id; b.force = true; b.ph = 'walk'; b.t = 0;
    A.log(`Nobody can work it. ${s.name} means to force it.`, 'warn'); return; }
  const order = heroes.slice().sort((a, c) => (knack(O, c) + (c.acumen || .65)*4) - (knack(O, a) + (a.acumen || .65)*4)), h = order.find(q => !b.done.includes(q.id)) || order[0];
  b.done.push(h.id); b.tries++; b.cur = h.id; b.ph = 'walk'; b.t = 0;
}
function freed(run, heroes, A, b, o, Q, h){
  o.state = 'open'; run.qd.freed = true; const C = run.qnpc; if (o.blocked){ run.d.block[Math.floor(o.y)*run.d.W + Math.floor(o.x)] = 0; o.blocked = false; }
  if (C){ C.st = 'follow'; A.say(C, run.qr.pick(run.quest && run.quest.film ? WET.slice(0, 3) : THANKS)); const RE = ['You are safe now. Stay close.', 'Easy. We have you.', 'Up you get. Behind us.']; (run.tqq || (run.tqq = [])).push({t: run.t + 2.4, id: h.id, line: RE[Math.floor(run.t*7) % RE.length]}); }      /* the rescuer answers (iq-m5-362, cosmetic) */
  A.log(`${Q.npc.name} is free, and stays close behind the party.`, 'gold'); A.earn(3); A.mood('cache', h); run.events.push({type: 'quest', ph: 'open', kind: 'rescue'});
  b.ph = 'after'; b.t = 0;
}
/* the escort's own work: they walk up, the party stands round them, they read, bless or sing; their own dice */
function escortStep(run, heroes, A, b, o, Q){
  const C = run.qnpc, D = DOES[o.does] || DOES.read;
  if (!C || C.downed){ run.busy = null; return; }
  if (b.ph === 'gather'){ ring(run, A, heroes, o); if (A.moveE(C, o.front[0], o.front[1], A.speed*.95, .3) || b.t > 9){ b.ph = 'work'; b.t = 0; b.dur = A.r.range(QR.read[0], QR.read[1]); C.st = 'work'; A.say(C, run.qr.pick(D.try)); } return; }
  if (b.ph === 'work'){ ring(run, A, heroes, o); C.facing = ((o.x - C.x) - (o.y - C.y)) > 0 ? 1 : -1; C.anim.work = D.verb;
    if (!b.chip && b.t > b.dur*.5){ b.chip = true; const w = heroes.filter(h => !h.downed); if (w.length && A.br() < .7) A.say(A.br.pick(w), A.br.pick(['Take your time.', 'We have you.', 'Go on, we are watching the door.', 'Is that it?'])); }
    if (b.t < b.dur) return; C.anim.work = 0; b.chip = false;
    const r = 1 + Math.floor(run.qr()*20), bonus = 6, dc = 12 + Math.round(run.grade*.5), ok = (b.tries || 0) >= 2 || r === 20 || (r !== 1 && r + bonus >= dc);
    run.events.push({type: 'roll', id: C.id, kind: 'puzzle', r, b: bonus, dc, ok, word: ok ? D.ok : D.no});
    if (!ok){ b.tries = (b.tries || 0) + 1; A.log(fill(D.lose, {who: Q.npc.name})); b.t = 0; b.dur = A.r.range(QR.read[0], QR.read[1])*.8; return; }
    o.state = 'open'; run.qd.done = true; C.st = 'follow'; A.log(fill(D.win, {who: Q.npc.name}), 'gold'); A.say(C, run.qr.pick(['There. It is done.', 'Thank you, all of you.', 'Now we can go.'])); A.earn(3); A.mood('cache', heroes[0]);
    run.events.push({type: 'quest', ph: 'open', kind: 'escort'}); b.ph = 'after'; b.t = 0; return; }
  if (b.ph === 'after'){ ring(run, A, heroes, o); if (b.t > 1.8){ run.busy = null; run.events.push({type: 'quest', ph: 'end'}); } }
}

/* ---------------------------------------------------------------- every tick: the captive or escort with the party */
export function questTick(run, heroes, fighting, A){
  const C = run.qnpc, Q = run.quest; if (!Q) return;
  if (run.tqq && run.tqq.length && run.tqq[0].t <= run.t){ const q = run.tqq.shift(), h = heroes.find(x => x.id === q.id); if (h && !h.downed) A.say(h, q.line); }
  if (Q.kind === 'lair' && run.engaging && !run.qd.taunt && run.d.lastFloor && Q.boss){ run.qd.taunt = true; A.log(`${Q.boss.name}: "${Q.boss.say || 'You should not have come.'}"`, 'warn'); }
  if (!C || C.st === 'caged') return;
  if (fighting && !run.qd.inFight){ run.qd.inFight = true; run.qd.guarded = {}; }
  if (!fighting && run.qd.inFight){ run.qd.inFight = false; if (!C.downed && C.hp < .45 && A.supplies.bandage > 0){ A.supplies.bandage--; C.hp = Math.min(1, C.hp + QR.bandage); const by = A.leader(); if (by) A.log(`${by.name} binds ${Q.npc.name}'s cuts.`); } }
  if (C.downed){ const k = heroes.find(h => h.id === run.qd.carrier) || A.leader(); if (k){ run.qd.carrier = k.id; C.x = k.x - .3; C.y = k.y - .3; C.facing = k.facing; } return; }      // carried over a shoulder
  if (C.st === 'work') return;
  const L = A.leader(); if (!L) return;
  const back = 1.1 + heroes.length*1.0 + .5 + (fighting ? QR.back : 0), tp = A.trail(back), dd = Math.hypot(tp.x - C.x, tp.y - C.y);
  if (dd > .4) A.moveE(C, tp.x, tp.y, A.speed*(dd > 4 ? 1.5 : dd > 1.5 ? 1.1 : .85), .3);
  if (!fighting) return;
  // danger: what stands at them hurts them; the nearest hero steps between
  let hit = 0;
  for (const f of A.foes()){ if (!f.alive || f.hidden || f.kind === 'cage') continue; const d0 = Math.hypot(f.x - C.x, f.y - C.y);
    if (d0 < 1.25) hit += (f.kit || f.boss || f.lt ? QR.bossHurt : QR.hurt)*A.DT;
    if (d0 < QR.guard && !(f.taunt > 0) && !run.qd.guarded[f.id]){ const h = heroes.filter(q => !q.downed).sort((a, c) => (isTank(c) ? 1 : 0) - (isTank(a) ? 1 : 0) || Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(c.x - f.x, c.y - f.y))[0];
      if (h && Math.hypot(h.x - f.x, h.y - f.y) < 7){ run.qd.guarded[f.id] = 1; f.taunt = 2.5; f.target = h; if (Object.keys(run.qd.guarded).length === 1){ A.say(h, run.qr.pick(inPlace(run, h, FEAR, 'escort'))); A.log(`${h.name} steps between ${foeWord(f)} and ${Q.npc.name}.`); } } } }
  if (hit > 0){ C.hp -= hit; if (run.tick % 8 === 0) C.anim.hit = .12;
    if (C.hp <= 0){ C.hp = 0; C.downed = true; run.qd.down = true; const k = heroes.filter(q => !q.downed).sort((a, c) => Math.hypot(a.x - C.x, a.y - C.y) - Math.hypot(c.x - C.x, c.y - C.y))[0];
      if (k){ run.qd.carrier = k.id; A.log(`${Q.npc.name} goes down! ${k.name} gets ${proOf(Q.npc.name)} up over a shoulder.`, 'bad'); A.say(k, run.qr.pick(['I have them!', 'Got you. Hold on.', 'Cover me!'])); } else A.log(`${Q.npc.name} goes down!`, 'bad'); } }
}
/* the escort helps at a rune door, a riddle or a seal (sim/run.js, as a puzzle begins) */
export function questChip(run, p, A){ const C = run.qnpc; if (!C || C.downed || C.st === 'caged' || p.qchip || !['runes', 'riddle', 'seal'].includes(p.kind)) return; p.qchip = true; p.bonus = (p.bonus || 0) + 4;
  A.log(`${run.quest.npc.name} knows old words like these, and helps whoever tries it.`); A.say(C, run.qr.pick(['Let me see that.', 'I know this hand.', 'Read it with me.'])); }
/* what came of it, for the guild (sim/questdungeons.js qdSettle) */
export function questResult(run){ const Q = run.quest; if (!Q) return null; const C = run.qnpc;
  return {kind: Q.kind, done: Q.kind === 'lair' ? run.state === 'won' : Q.kind === 'rescue' ? run.qd.freed : run.qd.done, down: !!(C && C.downed), hurt: !!(C && C.hp < .5), missed: run.qd.missed}; }
