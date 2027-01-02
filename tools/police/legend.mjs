/* The legendary dungeons' chain (sim/legend.js) held to its rules: never the Company alone, the page's words when nobody is
   fit, two parties gathered, twelve floors in three legs, hurts carried down the stair, a camp that keeps, home and back,
   both beaten and out, shut after a clear, a level that follows levels and never gear nor falls, away, saves. The floors are
   settled by the summary model here (their own halls are played by split.mjs and vasthall.mjs); one is opened for real.
     node tools/police/legend.mjs            prints the way walked */
import path from 'node:path';
import { ROOT, F } from './lib.mjs';
const imp = p => import(path.join(ROOT, p));
export async function chain(o = {}){
  const SIM = await imp('tools/police/sim.mjs'), P = await SIM.player(o.seed || 4100), {g, M} = P, EP = await imp('src/sim/epic.js'), LE = await imp('src/sim/legend.js'), WR = await imp('src/sim/waitroom.js'), RE = await imp('src/sim/realm.js'), I = await imp('src/sim/items.js'), RNG = await imp('src/sim/rng.js'), OH = await imp('src/sim/ownhook.js'), RU = await imp('src/sim/run.js'), SQ = M.Sq;
  const ID = 'crucible', D = LE.LEGENDS[ID], K = LE.legendId(ID), out = [], say = [], fault = t => out.push(t), was = D.open;
  try { D.open = true;
  for (let i = 0; i < 12; i++) P.advance(RE.HOUR);
  Object.assign(g.realm, {rank: 'S', renown: 900000}); g.gold = 400000; const C = M.Co.fixCompany(g), lv = o.lv || 96;
  for (const r of Object.keys(M.H.ROOMS)) g.rooms[r] = Math.min(3, M.H.maxTier(r));
  const mk = (n, cls, L) => { g.heroes[n] = {cls, lv: L, xp: 0, perks: [], traits: [], mood: .1, duty: 'party', gear: I.starterKit(RNG.rng(RNG.hashSeed('leg', n)), cls, L - 1), joined: 1}; };
  for (const [n, h] of Object.entries(g.heroes)){ h.lv = lv; h.gear = I.starterKit(RNG.rng(RNG.hashSeed('leg', n)), h.cls, lv - 1); }
  for (const q of (g.realm.rivals || {}).list || []){ q.stand = 0; for (const h of q.heroes || []) h.lv = lv; }
  const at = (pl) => { g.realm.trip = {phase: 'home', place: pl, party: C.members.slice(), carry: [], arrived: g.clock, restUntil: g.clock, readyAt: g.clock, why: 'rests'}; };
  at(D.from); EP.fixEpics(g);
  /* nobody else fit: it cannot be begun, and the page says who is nearest */
  let ch = WR.climbChoices(g, ID, 1); const none = WR.hostClimb(g, ID, 1, []); if (ch.choices.some(c => !c.why)) fault('a guild that hardly knows us is ready to come'); if (!/two parties at least/.test(none || '') || !/Nearest is /.test(none || '')) fault(`with nobody fit it says: ${none}`); say.push('alone: ' + none);
  if (LE.startLegend(g, ID, null) == null) fault('the Company could set out alone');
  /* the level: levels and ranks, never gear; never back */
  const L0 = LE.legendLevel(g, ID), one = g.heroes[C.members[0]], gear = one.gear; one.gear = {}; if (LE.legendLevel(g, ID) !== L0) fault('its level reads gear'); one.gear = gear;
  if (L0 !== lv + LE.LEG.lead) fault(`for a Company of ${lv} it lies at ${L0}`); for (const n of C.members) g.heroes[n].lv = 40; if (LE.legendLevel(g, ID) !== D.low) fault('a green Company meets less than its lowest level'); for (const n of C.members) g.heroes[n].lv = lv;
  for (const n of C.members) g.heroes[n].asc = {rank: 200, marks: []}; if (LE.legendLevel(g, ID) !== LE.LEG.top) fault('past the last rank it goes on for ever'); for (const n of C.members) delete g.heroes[n].asc;
  /* a friend comes */
  const q = g.realm.rivals.list.find(z => z.alive && !z.cult && (z.heroes || []).length >= 4); q.stand = 80; q.trip = null; if (!q.heroes.some(h => h.cls === 'cleric')) q.heroes[0].cls = 'cleric'; for (const h of q.heroes) h.lv = lv;
  ch = WR.climbChoices(g, ID, 1); const c = ch.choices.find(z => z.key === 'g' + q.id); if (!c || c.why) fault(`a friendly guild cannot come: ${c && c.why}`); say.push('with: ' + (c && (c.why || c.line)));
  const host = WR.hostClimb(g, ID, 1, ['g' + q.id]); if (host) fault('hosting it: ' + host);
  const E = g.realm.epics, ad = secs => { M.H.tickHall(g, secs, M.Co.awayNames(g)); const d = RE.dayNo(g); if (g.realm.lastDay !== d){ g.realm.lastDay = d; M.Ch.worldDay(g); EP.fixEpics(g); } const hr = Math.floor(g.clock/RE.HOUR); if (g.realm.lastHour == null) g.realm.lastHour = hr - 1; for (let i = 0; g.realm.lastHour < hr && i < 48; i++){ g.realm.lastHour++; M.Co.fixCompany(g); SQ.squadsHour(g, {}); M.Ba.basesHour(g); M.Ri.rivalsHour(g); }
    for (let i = 0; i < 6; i++){ const r = M.Tr.tripStep(g); if (!r) return; if (r === 'delve') deep(); } };
  const floors = [], lvls = new Set(); let opened = false, lose = null;
  const deep = () => { const T = g.realm.trip; if (T.phase !== 'epic'){ T.phase = 'home'; return; } const O = EP.epicOn(g), S = EP.EPICS[O.id].stages[O.si], op = EP.epicDeepOpts(g), gs = M.G.startOf(g, null, T.party); lvls.add(op.level); if (!op.allies || !op.allies.length) fault(`${S.name}: the Company is alone on it`); if (!op.sprawl) fault(`${S.name}: not laid as a real dungeon`);
    if (!opened){ opened = true; const R = RU.newRun(Object.assign({seed: T.seed, heard: [], know: {}, growth: {}, guild: gs}, op)); for (let i = 0; i < 200; i++) RU.step(R); if (R.heroes.length < 8) fault('only one party goes in at the door'); }
    const X = M.Aw.resolveContract(gs, op, T.seed, {}); X.ropts = op; X.result.won = S.id !== lose; for (const h of X.heroes || []){ h.maxHp = h.maxHp || 100; h.hp = .5*h.maxHp; } if (!X.result.won) for (const n of T.party) X.result.fallen = X.result.fallen || [];
    M.H.tickHall(g, X.t || X.result.time || 600, T.party); M.G.settle(g, X); EP.epicAfterDeep(g, X); floors.push(S.id); };
  E.watching = true; const until = (f, h) => { for (let i = 0; i < h*6 && !f(); i++) ad(RE.HOUR/6); };
  until(() => E.on, 96); if (!E.on){ fault(`it never began: ${g.realm.trip.phase} at ${g.realm.trip.place}`); return {out, say, floors, g}; }
  if (EP.epicHolds(g)) fault('the whole realm would wait while he is away');
  const walk = (f, left) => { for (let i = 0; i < 9000 && E.on && !f(); i++){ const O = E.on; if (O.cur && O.cur.k === 'card' && !O.cur.answer) { const W = EP.cardWords(g, O.cur); if (O.cur.haven && (!/GO HOME/.test(W.opts[1][0]) || !/Osric would/.test(W.say))) fault('the camp does not offer home, with a reason'); EP.answerCard(g, O.cur.haven ? left ? 'leave' : 'on' : null); }; ad(60); } };
  walk(() => floors.length >= 2); { const O = E.on, hp = Object.values(O.hp || {}); if (!hp.length || hp.some(v => v >= 1)) fault('nobody takes a hurt down the stair'); }
  /* away: they wait between two floors, the clock goes on */
  const n0 = floors.length, c0 = g.clock; EP.climbAwayStart(g); for (let i = 0; i < 40; i++) ad(RE.HOUR/2); if (floors.length > n0 + 1) fault('floors were walked while he was away'); if (!E.on) fault('being away sent them home'); if (g.clock - c0 < 19*RE.HOUR) fault('the realm stood still while he was away'); EP.climbAwayEnd(g);
  /* a save in the middle, read again */
  const sv = JSON.parse(JSON.stringify(g)); if (!EP.epicOn(sv) || !LE.fixLegend(sv).party) fault('a save in the middle forgets who is there');
  /* the first camp: home, and back to it */
  walk(() => !E.on, true); const L = E.left[K]; if (!L || L.haven !== 4) fault(`home from the first camp, and the way kept is ${JSON.stringify(L && L.haven)}`); if (floors.join() !== 'stair,court,landings,row') fault(`the first leg was ${floors.join()}`); say.push('home: ' + g.realm.feed.slice(-1)[0].text);
  const lvA = LE.legendLevel(g, ID); for (const n of C.members) g.heroes[n].lv = 50; if (LE.legendLevel(g, ID) !== lvA) fault('its level fell back'); for (const n of C.members) g.heroes[n].lv = Math.max(lv, 96);
  const again = () => { at(D.from); q.trip = null; for (const h of Object.values(g.heroes)) h.injuredUntil = 0; const w = WR.hostClimb(g, ID, 1, ['g' + q.id]); if (w) fault('going back: ' + w); until(() => E.on, 96); };
  again(); walk(() => floors.length >= 5); if (floors[4] !== 'hoist') fault(`back at the camp, and the next floor was ${floors[4]}`);
  /* beaten in the second part: both out, the camp kept */
  lose = 'chain'; walk(() => !E.on); lose = null; if (E.on) fault('beaten, and still down there'); if (!E.left[K] || E.left[K].haven !== 4) fault('beaten, and the camp is lost'); say.push('beaten: ' + g.realm.feed.slice(-3).map(f => f.text).join(' / '));
  again(); walk(() => !E.on); const S = g.realm.legend.sites[ID]; if (S.clears !== 1) fault(`walked to the end and ${S.clears} clears are kept`); if (!LE.legendWhy(g, ID)) fault('its doors stand open again the same day'); if (E.left[K]) fault('a camp is kept after the end'); if (lvls.size !== 1 && !o.grow) say.push('levels met: ' + [...lvls].join()); if (g.realm.legend.party) fault('the other party is still down there after the end');
  say.push('end: ' + g.realm.feed.slice(-2).map(f => f.text).join(' / '));
  /* its own pieces: a part's master each, the last one's sure the first time; held ones only if better */
  const held = []; (await imp('src/sim/renownplay.js')).eachHeld(g, it => it && it.karn && held.push(it)); say.push('pieces: ' + held.map(i => `${i.name} ${i.power}`).join(', ')); if (!held.some(i => i.karn === 'mothermould')) fault('the first clear does not give the last master\'s piece'); if (new Set(held.map(i => i.karn)).size !== held.length) fault('the same piece twice');
  for (const i of held) if (i.power > RE.powerCap(100, i.rar)) fault(`${i.name} is more than anybody can wear`);
  { const g2 = JSON.parse(JSON.stringify(g)); for (let k = 0; k < 40; k++) for (const pt of [1, 2, 3]){ const it = LE.pieceFor(g2, D, pt, k*3 + pt, 110, pt === 3); if (!it) continue; let was = 0; (await imp('src/sim/renownplay.js')).eachHeld(g2, z => { if (z && z.karn === it.karn) was = Math.max(was, z.power); }); if (was && it.power <= was) fault(`${it.name} falls again no better than the one held`); g2.stash.push(it); } const ids = new Set(); (await imp('src/sim/renownplay.js')).eachHeld(g2, z => z && z.karn && ids.add(z.karn)); if (ids.size !== 9) fault(`after many clears only ${ids.size} of nine are held`); }
  /* a squad of ours beside the Company: it gathers by the road, goes down, comes home */
  { const SQW = await imp('src/sim/squads.js'), NS = ['Marra Vane', 'Tobin Hale', 'Isolde Kerr', 'Wat Sorrel']; NS.forEach((n, i) => mk(n, ['knight', 'cleric', 'mage', 'ranger'][i], 96)); for (const n of NS) g.heroes[n].duty = 'party';
    const Fx = SQW.fixSquads(g); Fx.list = [{id: 901, name: 'The Long Watch', members: NS.slice(), lead: NS[0], trip: null, readyAt: 0, order: 'guard', orderBy: 'you'}]; g.realm.legend.sites[ID].shut = 0; at(D.from); q.stand = 0;
    const c2 = WR.climbChoices(g, ID, 1).choices.find(z => z.key === 'sq901'); if (!c2 || c2.why) fault(`a fit squad of ours cannot go: ${c2 && c2.why}`); const w = WR.hostClimb(g, ID, 1, ['sq901']); if (w) fault('with a squad: ' + w); floors.length = 0; until(() => E.on, 24*8); if (!E.on) fault('with a squad of ours it never began'); else { walk(() => floors.length >= 1); if (!(g.realm.legend.party.allies || []).some(a => a.own)) fault('the squad is not with them'); walk(() => !E.on, true); for (let i = 0; i < 24*8; i++) ad(RE.HOUR); const S9 = SQW.fixSquads(g).list.find(z => z.id === 901); if (S9 && S9.trip && S9.trip.climbing) fault('the squad never came home'); } }
  /* a camp nobody goes back to */
  E.left[K] = {stage: 4, haven: 4, havenAt: 'the works\' chapel', way: [], remember: {}, day: RE.dayNo(g) - LE.LEG.keep - 1}; EP.fixEpics(g); if (E.left[K]) fault('a camp is kept for ever');
  for (const t of g.realm.feed.slice(-40).map(f => f.text).concat(say)) if (/undefined|NaN|\bnull\b/.test(t)) fault('words gone wrong: ' + t);
  return {out, say, floors, g}; } finally { D.open = was; } }
/* Osric and it: silent while its doors are shut to everyone, once a month when it opens and somebody is fit, never with
   his mouth shut by the Charter, and never more than a word */
export async function steward(){ const LE = await imp('src/sim/legend.js'), GU = await imp('src/sim/guild.js'), WR = await imp('src/sim/waitroom.js'), CO = await imp('src/sim/company.js'), out = [], D = LE.LEGENDS.crucible, was = D.open;
  const g = GU.newGuild(9), C = CO.fixCompany(g).members; for (const n of C) g.heroes[n].lv = 104; (await imp('src/sim/rivals.js')).freshRivals(g.realm); g.realm.rivals.list.forEach(q => { q.stand = 90; (q.heroes || []).forEach(h => { h.lv = 104; }); }); g.realm.trip = {phase: 'home', place: 'hall'}
  const before = JSON.stringify([g.realm.epics, g.realm.next]); D.open = false; if (WR.legendWord(g)) out.push('Osric names a dungeon whose way in nobody has found'); D.open = true;
  const a = WR.legendWord(g), b = WR.legendWord(g); if (!a) out.push('Osric never says a legendary dungeon is worth a visit, with the Company and other parties fit'); if (b) out.push('Osric says it twice in the same month'); g.clock = (g.clock || 0) + 29*1800; if (!WR.legendWord(g)) out.push('Osric says it once and never again');
  g.charter.epics = 'never'; g.clock += 29*1800; if (WR.legendWord(g)) out.push('Osric speaks of it under NEVER SUGGEST'); if (JSON.stringify([g.realm.epics, g.realm.next]) !== before) out.push('Osric sends the Company to it by himself'); D.open = was; return out; }
/* its three masters, each fought from its door by two parties: it is itself, sets its two posts, and they are seen to (or
   not, when nobody can go: o.idle); the same fight twice is the same fight */
export async function masters(o = {}){ const LE = await imp('src/sim/legend.js'), EP = await imp('src/sim/epic.js'), GU = await imp('src/sim/guild.js'), RU = await imp('src/sim/run.js'), PA = await imp('src/sim/path.js'), out = [];
  const mk = (N, C) => N.map((name, k) => ({name, cls: C[k], lv: 100})), party = () => mk(['Brann', 'Wren', 'Odrin', 'Brynja', 'Alia', 'Corin'], ['paladin', 'ranger', 'mage', 'berserker', 'cleric', 'rogue']), ally = () => [{id: 'saga', name: 'The Saga Hand', heroes: mk(['Hod', 'Sunniva', 'Ketil', 'Ase', 'Ulf', 'Ragna'], ['knight', 'ranger', 'mage', 'berserker', 'cleric', 'warlock']), joint: true}];
  const fight = (sid, seed) => { const g = GU.newGuild(5); EP.fixEpics(g); LE.fixLegend(g); g.realm.legend.party = {allies: ally()}; const E = EP.EPICS['legend:crucible']; g.realm.epics.on = {id: 'legend:crucible', si: E.stages.findIndex(s => s.id === sid), lv: 100, seed, try: 0, party: party().map(p => p.name), hp: {}, remember: {}, bud: {warm: 9, light: 9, food: 9}, way: [], cur: {k: 'deep', seed: seed*7919}};
    const r = RU.newRun(Object.assign(EP.epicDeepOpts(g), {seed: seed*7919, party: party(), allies: ally()})), b = r.foes.find(f => f.boss), rm = r.d.rooms[b.room]; r.foes = r.foes.filter(f => f.room === b.room); let k = 0;
    for (const h of r.heroes) for (;; k++){ const x = rm.x + 1 + k % 6, y = rm.y + rm.h - 2 - (k/6 | 0); if (PA.passable(r.d, x, y) && !r.d.block[y*r.d.W + x]){ h.x = h.px = x + .5; h.y = h.py = y + .5; k++; break; } } r.stairsOpen = true;
    let woke = 0, posts = 0, done = 0, was = null; while (!r.result && r.t < 1500 && (!woke || r.t - woke < 420)){ RU.step(r); if (!woke && r.inFight && b.hp < b.maxHp) woke = r.t; if (o.idle) for (const h of r.heroes) h.post = null; if (r.posts !== was){ if (r.posts) posts++; was = r.posts; } for (const e of r.events) if (e.type === 'postdone') done++; r.events.length = 0; }
    return {b, r, posts, done, won: !!(r.result && r.result.won), log: r.log.map(l => l.text || l[0] || '').join('|')}; };
  if (!o.only) for (const S of LE.LEGENDS.crucible.stages) if (S.k !== 'haven'){ const g = GU.newGuild(5); EP.fixEpics(g); LE.fixLegend(g); g.realm.legend.party = {allies: ally()}; g.realm.epics.on = {id: 'legend:crucible', si: EP.EPICS['legend:crucible'].stages.findIndex(s => s.id === S.id), lv: 100, seed: 5, try: 0, party: party().map(p => p.name), hp: {}, remember: {}, bud: {warm: 9, light: 9, food: 9}, way: [], cur: {k: 'deep', seed: 77}};      // (every floor is stood over by one of its own, and the lesser never with a master's ways)
      const B = (EP.epicDeepOpts(g).bosses || {}).final; if (!B || !S.boss || B.karn !== S.boss.form || B.layers[0] !== 'mg_karn_' + S.boss.form) out.push(`${S.id}: nobody of its own stands over it`); else if (!!B.minor !== (S.k !== 'master')) out.push(`${S.id}: ${B.name} is taken for ${B.minor ? 'a lesser one' : 'a master'}`); }
  for (const [sid, own, art] of [['row', 'knocker', 'mg_karn_knocker'], ['ladle', 'tilter', 'mg_karn_tilter'], ['pour', 'forewoman', 'mg_karn_forewoman']]){ if (o.only && o.only !== sid) continue; const F = fight(sid, 5); if (!F.b.bspec || F.b.bspec.karn !== own || F.b.layers[0] !== art) out.push(`${sid}: its master is ${F.b.name}, not the one of that floor`); if (!F.posts) out.push(`${sid}: the master never set its posts`); if (!F.done) out.push(`${sid}: nobody saw to any of them`); if (!F.won) out.push(`${sid}: two full parties at level 100 did not finish it in seven minutes`);
    const W = F.r.watch && F.r.watch.faults || []; for (const w of W.slice(0, 3)) out.push(`${sid}: ${typeof w === 'string' ? w : JSON.stringify(w).slice(0, 160)}`); if (F.r.posts || F.r.heroes.some(h => h.post)) out.push(`${sid}: somebody still has a post with the fight over`); }
  return out; }
/* the two camps as drawn: a fire, seats and a bed for everyone of two parties, and a clear way through */
export async function camps(o = {}){ const V = await imp('src/view/epicrest.js'), S = await imp('src/sim/scene.js'), PA = await imp('src/sim/path.js'), LT = await imp('src/view/lifetalk.js'), out = [];
  for (const id of ['chapel', 'rest']){ const d = S.buildArea(7, 'karncamp', {camp: id}), G = V.restGround(d, o.id || id, false), beds = G.rolls.filter(Boolean).length; if (!G.two) out.push(`${id}: one fire for two parties`); if (G.rolls.slice(0, 6).filter(Boolean).length < 6 || G.rolls.slice(7, 13).filter(Boolean).length < 6) out.push(`${id}: ${beds} beds, and two parties of six to sleep`);
    const p = PA.findPath(G.d, ...G.d.spots.start, ...G.d.spots.end); if (!p || !p.length) out.push(`${id}: no way through it`); const want = V.RESTS[id].pcs.length, have = G.pieces.length - 10; if (have < want - 1) out.push(`${id}: ${want - have} of its pieces found no room`); }
  const T = LT.library().filter(t => t.id.startsWith('now.leg.')); if (T.reduce((n, t) => n + t.lines.length, 0) < 30) out.push('the camps have hardly anything to say'); for (const t of T) for (const c of t.cond) if (!LT.condition(c)) out.push(`nobody knows the condition ${c}`); return out; }
export async function data(){ const R = await chain(), C = (await camps()).concat(await masters(), await steward()); return R.out.concat(C).map(t => F('error', 'the legendary chain', t, 'src/sim/legend.js')); }
/* the Company sent down alone, and a camp nobody may go home from: the chain must say so */
export async function canary(){ await imp('src/sim/legend.js'); const H = (await imp('src/sim/ownhook.js')).LEGEND, a = H.allies, w = H.advice; try { H.allies = () => null; H.advice = () => ({v: 'on', why: ''}); const R = await chain(); return R.out.some(t => /alone on it/.test(t)) && R.out.some(t => /with a reason/.test(t)) && (await camps({id: 'bivouac'})).some(t => /one fire/.test(t)) && (await masters({idle: true, only: 'row'})).some(t => /nobody saw to/.test(t)); } finally { H.allies = a; H.advice = w; } }
if (process.argv[1] && process.argv[1].endsWith('police/legend.mjs')){ const R = await chain(); for (const s of R.say) console.log(s); console.log(R.floors.join(' ')); R.out.push(...await camps(), ...await masters(), ...await steward()); console.log(R.out.length ? 'FAULTS\n' + R.out.join('\n') : 'holds'); }
