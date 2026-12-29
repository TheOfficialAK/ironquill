// Talk is between people (iq-m5-431; the owner, 25 Dec, of a guard alone on the grounds at five in the morning: "who is he
// talking to lol", and "they don't HAVE to speak every few seconds ... it has to be realistic and true to life how it is").
// live: the Quarter with nobody, 10, 30 and 56 heroes home, at supper, at work, in the evening and in the small hours, a
//       town by day and by night, a forward camp in the evening and at night: nobody says a word with nobody awake near
//       enough to hear (but for what is meant to carry, a cry, a tune, an order, a word to a horse: the bubble says so),
//       the small hours all but silent, a full supper lively, a working morning far quieter than supper with long spells.
// Counts only: the lines are private. Run on its own: node tools/police/listener431.mjs [secs] (prints every situation)
import { F } from './lib.mjs'; import { setupFail } from './honest.mjs'; import { quarterGuild } from './quarter168.mjs'; import { guild } from './talktruth.mjs'; import { stubCanvas } from './leave200.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url)), CH = 'src/view/chatter.js', AREA = 'talk between people', DAY = 1800, HOUR = 75;
const abc = k => String.fromCharCode(65 + k % 26) + 'e' + String.fromCharCode(97 + Math.floor(k/26)) + 'ric';
const awake = q => !q.animal && !q.cart && !q.away && !q.inTent && !q.lying && !q.downed && !q.upstairs && !q.dead && !(q.job && /^(sleep|loft|ownroom)$/.test(q.job.act));
const HEAR = 6.3;      /* (a conversation holds to six tiles, CHAT.apart) */
/* m played for secs: lines a minute, those said to nobody, the longest quiet spell; same(a, b): in one place */
export function heard(m, g, secs, same){ const S = {lines: 0, alone: 0, quiet: 0, people: 0, poses: 0, on: 0}, seen = new Set(); let q0 = 0, n = 0;
  for (let i = 0; i < secs*20; i++){ m.tick(g, .05); g.clock += .05; const W = [...m.walkers.values()];
    const up = m.bubbles.filter(b => b.t >= 0); S.on += up.length; if (up.length) q0 = 0; else S.quiet = Math.max(S.quiet, q0 += .05);
    for (const b of up) if (!seen.has(b)){ seen.add(b); const w = m.walkers.get(b.id) || W.find(q => q.id === b.id); if (!w) continue; S.lines++;
      if (!b.carry && !W.some(o => o !== w && awake(o) && Math.hypot(o.x - w.x, o.y - w.y) <= HEAR && (!same || same(w, o) || Math.hypot(o.x - w.x, o.y - w.y) < 2.2))){ S.alone++; if (process.env.V) console.log('  alone', w.id, w.job && w.job.act, w.staff && w.staff.fam || '', b.c != null ? 'talk' : 'word', b.kind || '', W.filter(o => o !== w && awake(o)).map(o => Math.hypot(o.x - w.x, o.y - w.y)).sort((a, c) => a - c).slice(0, 2).map(q => q.toFixed(1)).join()); } }
    if (i % 20 === 0){ n++; S.people += W.filter(w => awake(w) && (!m.onScreen || m.onScreen(w.x, w.y)) && !(m.inside && m.inside(w))).length; } }
  S.lines *= 60/secs; S.alone *= 60/secs; S.people /= n; S.on /= secs*20; return S; }
/* the Quarter with n heroes home, looking at a room (or the grounds by the gate, 'court') */
export async function hall(n, hour, room, secs){ const M = await imp('src/view/hallmap.js'), g = await quarterGuild('A', 3, {heroes: 0}), f = Object.values(g.heroes)[0];
  for (let k = Object.keys(g.heroes).length; k < n; k++){ const nm = abc(k); g.heroes[nm] = Object.assign(JSON.parse(JSON.stringify(f)), {name: nm, duty: ['train', 'rest', 'guard', 'smith'][k % 4], traits: [], mood: 0}); }
  const m = new M.HallMap(); g.clock = 40*DAY + hour*HOUR - 45; const away = new Set(n ? [] : Object.keys(g.heroes)); m.sync(g, away); m.vw = 402; m.vh = 700; m.zoom = 1;
  for (let i = 0; i < 900; i++){ m.tick(g, .05); g.clock += .05; } const r = m.L.rooms[room] || m.L.rooms.court; m.cam = [r.x + r.w/2, r.y + r.h/2]; return heard(m, g, secs, (a, b) => m.roomAt(a.x, a.y) === m.roomAt(b.x, b.y)); }
export async function town(id, hour, secs){ const CM = await imp('src/view/citymap.js'), g = await guild('day120'); if (!g) return null; g.clock = Math.floor(g.clock/DAY)*DAY + hour*HOUR - 20; const m = new CM.CityMap(id); m.vw = 502; m.vh = 1092; m.zoom = 1; m.sync(g, new Set()); m.ready = true; m.cam = m.L.square.slice(); for (let i = 0; i < 400; i++){ m.tick(g, .05); g.clock += .05; } return heard(m, g, secs, (a, b) => m.inside(a) === m.inside(b) && a.pub === b.pub); }
export async function camp(hour, secs){ stubCanvas(); if (!globalThis.Image) globalThis.Image = class {}; const CP = await imp('src/view/campmap.js'), g = await guild('day120'); if (!g) return null; const c = {id: 'fc1', place: 'saltmere', at: 0}; g.realm.trip = Object.assign({}, g.realm.trip, {phase: 'home', place: c.id, party: Object.keys(g.heroes).slice(0, 6), carry: []}); g.clock = Math.floor(g.clock/DAY)*DAY + hour*HOUR - 45; const m = new CP.CampMap(c); m.sync(g); m.vw = 502; m.vh = 1092;
  for (let i = 0; i < 900; i++){ if (i % 20 === 0) m.sync(g); m.tick(g, .05); g.clock += .05; } return heard(m, g, secs); }
export const CASES = [...[0, 10, 30, 56].flatMap(n => [['supper', 18.9, 'great'], ['evening', 20.6, 'great'], ['work', 10.2, 'court'], ['small hours', 2.5, 'court']].map(([w, h, r]) => ({k: w, n, name: `the hall, ${n} home, ${w}`, run: s => hall(n, h, r, s)}))),
  {k: 'town day', name: 'Greywater by day', run: s => town('greywater', 12, s)}, {k: 'town evening', name: 'Greywater in the evening', run: s => town('greywater', 20.5, s)}, {k: 'town night', name: 'Greywater in the small hours', run: s => town('greywater', 3, s)},
  {k: 'camp evening', name: 'the forward camp in the evening', run: s => camp(18.5, s)}, {k: 'camp night', name: 'the forward camp in the small hours', run: s => camp(2, s)}];
/* what is held: S a case's counts, k its situation */
export function verdict(k, n, S){ const bad = []; if (S.lines < 0 || !(S.people >= 0)) bad.push('nothing counted');
  if (S.alone > 0) bad.push(`${S.alone.toFixed(1)} lines a minute with nobody near enough to hear`);
  if (k === 'supper' && S.on < 1.2) bad.push(`a table of ${S.people.toFixed(0)} with only ${S.on.toFixed(2)} speaking at once`);
  if (k === 'work' && n === 56 && S.on > 1.6) bad.push(`talk without a pause at work (${S.on.toFixed(2)} at once)`);
  if (/small hours|night/.test(k) && S.on > .4) bad.push(`too much talk in the small hours (${S.on.toFixed(2)} at once)`);
  return bad; }
/* a guard alone on the grounds with something to say, and a hall that chatters all night: both must be caught, two by the fire not */
/* an answer that waited its turn while whoever it was for walked off, or lay down (iq-m5-434): never said */
const late = async () => { const { stillHeard } = await imp('src/view/chatter.js'), n = (x, job) => stillHeard([{id: 'a', text: 'x', t: 0, c: 1}, {id: 'b', text: 'y', t: -2, c: 1}], new Map([['a', {id: 'a', x: 0, y: 0}], ['b', {id: 'b', x, y: 0, job}]])).length; return n(9) === 0 && n(2, {act: 'sleep'}) === 0 && n(2) === 2; };
export async function canary(){ if (!await late()) return false; const map = far => ({walkers: new Map([['a', {id: 'a', x: 0, y: 0}], ['b', {id: 'b', x: far, y: 0}]]), bubbles: [{id: 'a', text: 'x', t: 0}], tick(){} });
  const S = far => heard(map(far), {clock: 0}, 1); return verdict('work', 0, S(20)).length > 0 && !verdict('work', 0, S(2)).length && verdict('small hours', 0, {lines: 9, alone: 0, on: 2, people: 2}).length > 0; }
/* supper is over within the hour (75 s): played on for 180 s it was read into the evening, a hall long up from table
   (447: "a table of 17 with only 0.87 speaking"). Three suppers of an hour, their average held to the same line */
async function suppers(C){ const R = []; for (let k = 0; k < 3; k++) R.push(await C.run(75)); const m = f => R.reduce((a, S) => a + f(S), 0)/3; return {lines: m(S => S.lines), alone: m(S => S.alone), quiet: Math.max(...R.map(S => S.quiet)), people: m(S => S.people), on: m(S => S.on)}; }
export async function live(full){ const out = []; for (const C of CASES){ if (!full && !(C.n == null || C.n === 0 || C.n === 56)) continue; const S = C.k === 'supper' ? await suppers(C) : await C.run(/small|night/.test(C.k) ? 60 : full || C.k === 'work' ? 180 : 75); if (!S) setupFail(C.name); for (const t of verdict(C.k, C.n, S)) out.push(F('error', AREA, `${C.name}: ${t}`, CH)); } return out; }
if (import.meta.url === `file://${process.argv[1]}`){ const secs = +(process.argv[2] || 120), only = process.argv[3]; for (const C of CASES){ if (only && !C.name.includes(only)) continue; const S = await C.run(secs); console.log(C.name.padEnd(42), `${S.people.toFixed(0)} up on screen, ${S.lines.toFixed(1)} lines/min, ${S.alone.toFixed(1)} to nobody, ${S.on.toFixed(2)} at once, longest quiet ${S.quiet.toFixed(0)}s`); } }
