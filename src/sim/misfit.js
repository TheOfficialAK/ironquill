/* Something that does not belong (the user, 27 Dec: "if company decides to go farm a low level dungeon how to make it
   'interesting'", then "Yes, build all of it"). Now and then a creature far too strong for a low dungeon has moved in at the
   bottom of it. Where and when:
     - Only in the Company's own contract in a dungeon more than four levels under it (company.js easyRun, as sim/cowed.js):
       about one visit in six, by the visit's own seed, never a Rift, a Red Rift, a quest, a guild raid, the tower or an epic,
       and never told by the summary (time away): what cannot be seen does not happen. One in the realm at a time, and
       MIS.rest days between one and the next.
     - It takes a dead-end room of the last floor for its den, never the lair. What lived there is gone. The dungeon, its
       monsters and its own master stay exactly as they were.
   What it is: one of the eight below, each a creature of its own with a level that never changes. It is not the dungeon
   made harder, nor is it matched to the Company, its gear or how many came (their level says only which of the eight could
   turn up, MIS.mine, so it is never one they cannot think of beating, nor one not worth the walk): measure() turns its own fixed numbers into the
   run's units and nothing more. A Company that is ready beats it; one that is not should leave it be and come back.
   What the player sees: its tracks as they reach the last floor, then the party gathers outside its den and is asked GO IN
   or LEAVE IT (the lair door's own pause and card). Leaving costs nothing and the contract goes on. Inside, a fight that
   turns is backed out of as any other (sim/run.js backOut). Met and left, it stays MIS.stay days, on the dungeon's own page.
   What it leaves: one sure piece from its hoard, epic, or legendary from the greater four, of a level somebody there can
   wear. No renown, and no more experience than a lieutenant. */
import { rng, hashSeed } from './rng.js';
import { GRADES, powerAt, levelFactor } from './realm.js';
import { bossSpec } from './monsters.js';
import { mouthsOf } from './dungeoncamp.js';

export const MIS = {odds: 6, rest: 20, stay: 28, over: 12, mine: [-8, 14], room: 5, leg: 50};
/* frame: how it fights (gravecaller calls others and casts, sentinel stands and hits); family: its body and its moves;
   body and bite: how much of it there is to cut through and how hard it hits, for its level */
export const MISFITS = {
  skarl: {name: 'Skarl', title: 'the Crag Drake', lv: 24, frame: 'gravecaller', family: 'crag', tint: '#c8703a', body: 1.4, bite: 2.1, why: 'It came down off the high crags looking for somewhere warm to lie.', signs: ['The stone is scored in fours, as deep as a finger.', 'Sheep bones, cracked for the marrow, and no sheep for miles.'], den: 'Something heavy breathes slowly in there, and the air tastes of old meat.'},
  hromund: {name: 'Hromund', title: 'the Outcast Jarl', lv: 33, frame: 'sentinel', family: 'giant', tint: '#8a94a8', body: .8, bite: 4.4, why: 'His own hall threw him out, and nobody here was big enough to argue.', signs: ['A bench has been snapped in half and used as a toothpick.', 'A boot has stood in the dust here. A child could sleep in the print.'], den: 'Somebody very large is muttering to himself in there.'},
  brakka: {name: 'Brakka', title: 'the Bottled Storm', lv: 42, frame: 'sentinel', family: 'bound', tint: '#5ac8ff', body: .8, bite: 5, why: 'Somebody broke what it was kept in, and it has not found the way out.', signs: ['The iron down here has all turned to point the same way.', 'Your hair lifts by itself, and there is a smell of rain.'], den: 'Light jumps along the walls in there, and the thunder comes after it, very small.'},
  guest: {name: 'Isvarr', title: 'the Winter Guest', lv: 50, frame: 'gravecaller', family: 'rimeborn', tint: '#bfe8ff', body: 1.3, bite: 2.1, why: 'It walked south with the last cold spell and stayed when the spell broke.', signs: ['There is frost on this floor, in a place that has never seen any.', 'A bucket of water stands frozen to the bottom.'], den: 'The doorway is white with rime. Whatever is in there is not troubled by the cold.'},
  gropes: {name: 'Old Gropes', title: 'the Blind Hulk', lv: 60, frame: 'sentinel', family: 'lightless', tint: '#d8c8b8', body: .75, bite: 5, why: 'It dug its way up from a long way further down, following a noise.', signs: ['A new tunnel has come up through the floor from below, and been filled in again behind.', 'Every torch bracket along here has been felt for and pulled out.'], den: 'It has stopped moving. It is listening.'},
  duke: {name: 'Vasharak', title: 'the Fallen Duke', lv: 70, frame: 'gravecaller', family: 'demon', tint: '#e0405a', body: 1, bite: 2.1, why: 'He lost a war somewhere worse than this and is hiding from the winners.', signs: ['A crown has been scratched into the wall, over and over, each one crossed out.', 'The rats have all left. They left in a hurry.'], den: 'It is warm in there, and somebody is holding court to an empty room.'},
  widow: {name: 'Queen Ysolde', title: 'the Weeping Queen', lv: 82, frame: 'gravecaller', family: 'wraith', tint: '#a8f0d8', body: .9, bite: 2.1, why: 'Her own grave was opened, and this was the nearest quiet place.', signs: ['Someone has been weeping here. The stones are still wet.', 'A place is laid for two. The dust on it is a hundred years old.'], den: 'A woman is singing in there, very low, and it is hard to stop listening.'},
  engine: {name: 'The Sleepless Engine', title: '', lv: 98, frame: 'sentinel', family: 'construct', tint: '#ffb040', body: .55, bite: 5, why: 'It was built to guard something. It has been walking, looking for it, ever since.', signs: ['A groove is worn in the floor here: the same steps, thousands of times.', 'Something ticks, far off, and has not once missed a beat.'], den: 'It paces in there. Eleven steps, a turn, eleven steps.'}};
export const nameOf = id => { const M = MISFITS[id]; return M ? M.name + (M.title ? ' ' + M.title : '') : ''; };
/* the same in the middle of a sentence */
export const midName = id => nameOf(id).replace(/^The /, 'the ');
const dayOf = g => Math.floor((g.clock || 0)/1800) + 1;
export function fixMisfit(g){ const R = g && g.realm; if (!R) return null; return R.misfit || (R.misfit = {on: null, last: 0, n: 0}); }
/* the one standing now ({site, id, since, until, by}), or null */
export function misfitOn(g){ const F = g && g.realm && g.realm.misfit, O = F && F.on; return O && MISFITS[O.id] && dayOf(g) <= O.until ? O : null; }
export const misfitAt = (g, site) => { const O = misfitOn(g); return O && site && O.site === site.id ? O : null; };
/* what this visit meets (sim/trip.js contractOpts, which has already seen that it is the Company's own low contract) */
export function misfitFor(g, site, lv, seed){ const O = misfitOn(g); if (O) return O.site === site.id ? {id: O.id, known: true} : null; if (!site || site.dyn) return null;
  const F = g.realm.misfit; if (F && F.last && dayOf(g) - F.last < MIS.rest) return null; if (hashSeed('misfit', site.id, seed) % MIS.odds) return null;
  const C = ((g.company && g.company.members) || []).filter(n => g.heroes[n]).map(n => g.heroes[n].lv || 1), my = C.length ? C.reduce((a, b) => a + b, 0)/C.length : lv;
  const L = Object.keys(MISFITS).filter(k => { const M = MISFITS[k], d = M.lv - my; return M.lv - lv >= MIS.over && d >= MIS.mine[0] && d <= MIS.mine[1] && M.family !== site.family && k !== (F && F.was); }); if (!L.length) return null;
  return {id: L[hashSeed('misfit', 'who', site.id, seed) % L.length], known: false}; }

const gradeOf = lv => { let n = 1; for (let i = 1; i <= 10; i++) if (GRADES[i].lv[0] <= lv) n = i; return n; };
/* its own numbers in this run's units: how hard it is to bring down and how hard it hits follow from its level and the kit
   the game expects of that level, whoever came. lv the party's own level, only to undo what the run already gives them */
export function measure(id, run, lv, expected){ const L = MISFITS[id].lv, R = run.level || 1, E = expected(gradeOf(L)), q = powerAt(L)/powerAt(R), F = levelFactor(lv, R)/levelFactor(lv, L);
  const M = MISFITS[id], off = Math.pow(E.off, 1.35)*q*F*M.body, def = Math.pow(E.def, 1.1)*(.55 + .45*q)*F*M.bite; return {off, def, adds: Math.sqrt(off*def), even: off*def/M.body/M.bite*(.75 + Math.max(0, L - 45)*.025), pw: 45/Math.max(45, L), grade: GRADES[gradeOf(L)].bossF}; }
/* how the party stands against it: 1 an even fight, from the party's own strength and its fixed numbers */
export const standing = (P, own) => Math.pow(P.off*P.def/own.even, own.pw);      /* (kit climbs faster than what it wins as levels rise, so the greater ones are read more gently) */
export const reading = k => k < .3 ? 'far too strong for you as you are' : k < .8 ? 'stronger than you: it would be a hard fight' : k < 1.6 ? 'about your match' : 'no match for you, if you keep your heads';
export const specOf = id => { const M = MISFITS[id], S = bossSpec({id: 'mis_' + id, name: nameOf(id), family: M.family, grade: 8, terrain: 'hills'}, M.frame, 0); return Object.assign({}, S, {name: nameOf(id), given: M.name, tint: M.tint, size: Math.min(1.15, (S.size || .9)/.82), great: undefined}); };

/* the last floor laid: a dead-end room becomes its den. A = the run's own hands (sim/run.js msApi) */
export function denFloor(run, A){ const O = run.misfit; run.den = null; if (!O || !run.d.lastFloor || !MISFITS[O.id]) return; const d = run.d, M = MISFITS[O.id];
  const bad = new Set([d.entrance, d.exit, d.vault]); for (const p of d.puzzles || []){ if (p.room != null) bad.add(p.room); for (const c of (p.cells || []).concat(p.keyAt != null ? [p.keyAt] : [], (p.devices || []).map(q => Math.floor(q.y)*d.W + Math.floor(q.x)))) if (d.roomOf[c] >= 0) bad.add(d.roomOf[c]); }
  if (run.lad && run.lad.ev) bad.add(run.lad.ev.room); for (const f of run.foes) if (f.keeper || f.boss || f.lt || f.rank === 'champion') bad.add(f.room); for (const p of d.props) if (p.key) bad.add(d.roomOf[Math.floor(p.y)*d.W + Math.floor(p.x)]);
  const cand = []; for (const r of d.rooms){ if (bad.has(r.id) || ['boss', 'vault', 'secret', 'entrance', 'stairs', 'key'].includes(r.type) || Math.min(r.w, r.h) < MIS.room) continue;
    const E = (d.edges || []).filter(e => e.a === r.id || e.b === r.id); if (E.length !== 1) continue; if ((d.puzzles || []).some(p => (p.cells || []).some(c => E[0].cells.includes(c)))) continue; if (!mouthsOf(d, r.id).length || !A.reach(r)) continue;
    cand.push({r, e: E[0], k: (r.wing != null ? 100 : 0) + Math.min(60, r.w*r.h)}); }
  if (!cand.length) return; cand.sort((a, b) => b.k - a.k || a.r.id - b.r.id); const {r, e} = cand[0];
  if (!d.wings) d.wings = []; if (!d.mouth) d.mouth = new Int8Array(d.W*d.H); const wid = d.wings.reduce((m, w) => Math.max(m, w.id + 1), 0);
  for (const w of d.wings) if ((w.rooms || []).includes(r.id)) w.rooms = w.rooms.filter(i => i !== r.id);
  r.wing = wid; for (const i of e.cells) if (d.roomOf[i] < 0) d.mouth[i] = wid + 1; d.wings.push({id: wid, rooms: [r.id], mouth: e.cells.slice(), dir: 'far', den: true, stash: false}); run.wingDone.add(wid); run.skipWing.add(wid);
  run.foes = run.foes.filter(f => f.room !== r.id); const R = rng(hashSeed(run.seed, 'den'));
  for (const i of e.cells) if (R() < .28) d.decals.push({c: i % d.W, r: (i/d.W) | 0, type: R.pick(['d_crack', 'd_bones', 'd_stain'])});      // its tracks, to be seen on the way
  const f = A.spawn(O.id, r); run.den = {id: O.id, lv: M.lv, room: r.id, wid, foe: f.id, state: 'near', own: f.p0, t: run.t};
  A.log(M.signs[Math.floor(R()*M.signs.length)], 'warn'); A.log(O.known ? `${nameOf(O.id)} is still down here somewhere.` : 'Whatever did that does not belong down here.', 'warn'); }
/* its den is no room to wander into: passed by like a wing until the word is given, whatever else sends them looking */
export function denTick(run){ const D = run.den; if (D && D.state !== 'in' && !run.skipWing.has(D.wid)) run.skipWing.add(D.wid); }
/* time to go and look: they have come on the way to it, or are about to turn to the master. Nothing once it is settled */
export function denDue(run){ const D = run.den; if (!D || D.state !== 'near' || run.inFight || run.arena || run.descending) return false; const w = run.d.wings.find(q => q.id === D.wid); return run.toDoor || run.pushOn || run.engaging || w.mouth.some(i => run.explored[i]); }

/* after the contract (sim/guild.js settle, the Company's own and played out): slain, or known and left where it is */
export function misfitAfter(g, run){ const D = run && run.den; if (!D || !run.site || (run.result && run.result.summary)) return null; const F = fixMisfit(g); if (!F) return null; const day = dayOf(g), where = run.name || 'the dungeon', M = MISFITS[D.id], who = nameOf(D.id);
  if (D.state === 'near') return null;      // (its tracks and no more: they never came to it)
  let text; const known = !!misfitOn(g);
  if (D.state === 'slain'){ F.on = null; F.last = day; F.was = D.id; F.n = (F.n || 0) + 1; F.won = {id: D.id, day, site: where, by: D.by || null}; text = `${who} is dead at the bottom of ${where}. The Company brought home what it had been sitting on.`; }
  else { if (!known) F.on = {site: run.site, at: where, id: D.id, since: day, until: day + MIS.stay}; const O = F.on; if (D.state === 'in') O.fought = day; else O.left = day;
    text = D.state === 'in' ? `${who} drove the Company out of its den in ${where}. It is still there.` : known ? null : `Something that does not belong has moved in at the bottom of ${where}: ${midName(D.id)}, level ${M.lv}. The Company left it be. It will be there a while yet.`; }
  if (text) feed(g, day, text); return F; }
function feed(g, day, text){ const R = g.realm; R.feed = R.feed || []; R.feed.push({day, text}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
/* each day (sim/changes.js worldDay): one nobody came back for moves on */
export function misfitDay(g){ const F = g && g.realm && g.realm.misfit, O = F && F.on; if (!O) return; const day = dayOf(g); if (day <= O.until && MISFITS[O.id]) return; F.on = null; F.last = day; F.was = O.id; if (MISFITS[O.id]) feed(g, day, `${nameOf(O.id)} has moved on. Nobody saw it go.`); }

/* the words on its card (view/hud.js, the lair door's own card) */
export const denCard = D => { const M = MISFITS[D.id], who = nameOf(D.id); return {lines: [`${who} has a den in there. Level ${D.lv}; the Company is about ${D.mine}. ${M.why}`, `This is ${D.word}.`],
  ask: {in: `Go in after ${midName(D.id)} now? The fight begins at once.`, back: `Leave ${midName(D.id)} where it is? The contract goes on, and it stays about four weeks.`}, sub: {in: 'Fight it now. A sure piece from its hoard if it falls', back: 'Costs nothing; it stays about four weeks'}}; };
/* and on the dungeon's own page, while one stands there */
export function siteWord(g, site){ const O = misfitAt(g, site); if (!O) return null; const n = Math.max(1, O.until - dayOf(g)); return `${nameOf(O.id)}, level ${MISFITS[O.id].lv}, has its den at the bottom. ${O.fought ? 'It drove the Company out once. ' : ''}It should be there another ${n} day${n === 1 ? '' : 's'}. Only the Company goes in after it.`; }
/* and on the dungeon's card, once they are down there with it */
export const denLine = run => { const D = run && run.den; return !D ? null : D.state === 'near' ? 'Something down here does not belong' : D.state === 'slain' ? `${nameOf(D.id)} is dead` : D.state === 'left' ? `${nameOf(D.id)} left in its den` : `In the den of ${midName(D.id)}, level ${D.lv}`; };

export const MIS_TIPS = {misfit: {title: 'Something that does not belong', what: 'A creature far too strong for a low dungeon, moved in at the bottom of it and made its den in a side room.',
  forWhat: 'A real fight in an easy place. It leaves one sure piece from its hoard, epic or legendary, that somebody in the Company can wear.',
  how: 'Now and then the Company comes on one in a dungeon more than 4 levels under it. Its level never changes, so gear, skills and levels settle it. At its den you choose GO IN or LEAVE IT; leaving costs nothing, and it stays about four weeks.', page: 'lowdungeons'}};
