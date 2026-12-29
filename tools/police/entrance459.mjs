/* How a scene settled first is come into (459; the user, 28 Dec: "always the same movements in a different skin"):
   view/entrance.js lays another beginning over the walk in of a great beast's hunt, a giant's hall and other guilds' hunts,
   and view/arrive.js over a tourney's bouts, a deck's fight, the ruins looked into and an epic journey's stages.
   Held here: every beginning can be laid on every beast's own ground; nobody walks through what stands there, leaps, or
   shares a spot; each is where the scene has them as it goes on; the scene ends as it was settled; no beginning twice
   running; and its talk (sim/talklines/enter1.js, private) is well made and heard. */
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'how hunts begin', AT = 'src/view/entrance.js';
const NAMES = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ['Sela', 'cleric'], ['Tam', 'rogue'], ['Ivo', 'knight'], ['Una', 'ranger']];
async function mods(){ return {E: await imp('src/view/entrance.js'), R: await imp('src/sim/run.js'), B: await imp('src/sim/beastdata.js'), P: await imp('src/sim/path.js'), A: await imp('src/view/arrive.js'), J: await imp('src/sim/epic.js'), S: await imp('src/sim/scene.js'), L: await imp('src/sim/placescenes.js'), G: await imp('src/sim/guild.js'), W: await imp('src/sim/wordfit.js')}; }
const hunt = (M, kind, seed, n, field) => { const K = M.B.KINDS[kind], T = M.B.TIERS[K.tier]; return {seed, id: 'beasthunt', map: field, land: {terrain: 'farm', region: K.homes[0], wx: 'clear', beast: kind}, level: T.lv, party: NAMES.slice(0, n).map(([name, cls]) => ({name, cls, lv: T.lv})), luck: 0, grade: T.grade, noMatch: true, foes: [{kind: 'wb_' + kind, n: 1, at: 'set'}]}; };
/* each beginning on each beast's grounds */
export function laid(M, o = {}){ const out = [], e = m => out.push(F('error', AREA, m, AT)); let n = 0; const kinds = Object.keys(M.B.KINDS);
  for (let a = 0; a < kinds.length; a++){ const kind = kinds[a], K = M.B.KINDS[kind], map = K.fields[a % K.fields.length]; for (const how of M.E.BEGINNINGS.beasthunt){ n++; const q0 = hunt(M, kind, 500 + n*17, [4, 6, 8][n % 3], map), P = M.E.planEntrance(q0, how) || M.E.planEntrance(q0, how, true); if (!P) continue; if (o.spoil) o.spoil(P);
    const at = `${kind} on ${map}, "${how}"`, run = M.R.newScene(q0); while (run.t < P.end - 1e-6) M.R.sceneStep(run); const L = [...run.heroes, ...run.foes].filter(h => P.at[h.id]);
    if (run.heroes.some(h => !P.at[h.id])) e(`${at}: somebody has no way in.`);
    let blk = 0, leap = 0; for (const h of L){ const S = P.at[h.id], z = M.E.whereAt(S, P.end).p; if (Math.hypot(z[0] - h.x, z[1] - h.y) > .1) e(`${at}: ${h.name || h.kind} is not where the scene goes on from.`);
      let w = M.E.whereAt(S, 0).p; for (let t = .1; t < P.end; t += .1){ const p = M.E.whereAt(S, t).p; if (Math.hypot(p[0] - w[0], p[1] - w[1]) > 1.2) leap++; if (h.team === 0 && !M.P.passable(run.d, Math.floor(p[0]), Math.floor(p[1]))) blk++; w = p; } }
    if (leap) e(`${at}: somebody leaps.`); if (blk > 6) e(`${at}: walks through what stands there.`); } }
  if (n < 40) e(`only ${n} beginnings to look at.`); return out.concat(F('info', AREA, `${n} beginnings laid.`)); }
/* watched to the end: as settled, drawn without a leap or two in one spot, never the same beginning twice running, and talk heard */
export function shown(M, o = {}){ const out = [], e = m => out.push(F('error', AREA, m, AT)), sig = q => JSON.stringify([q.t, q.result, q.heroes.map(h => [h.x, h.y, h.hp]), q.foes.map(f => [f.x, f.y, f.hp, f.alive])]); let last = null, talk = 0;
  const kinds = Object.keys(M.B.KINDS).slice(0, 7); kinds.forEach((kind, a) => { const q0 = hunt(M, kind, 9100 + a*31, [4, 6, 8][a % 3], M.B.KINDS[kind].fields[0]), A = M.R.newScene(q0), B = M.E.enter(M.R.newScene(q0), q0), how = M.E.entering(B); let leap = 0, near = 0, said = 0, w = B.heroes.map(h => [h.x, h.y]);
    if (!how) return e(`${kind}: begins as they all used to.`); if (how === last || o.same) e(`"${how}" twice running.`); last = how;
    while (!A.result && A.tick < 9000) M.R.sceneStep(A);
    while (!B.result && B.tick < 9000){ const on = M.E.entering(B); M.E.stepShown(B); if (o.push && B.tick === 40) o.push(B); if (on){ B.heroes.forEach((h, i) => { if (Math.hypot(h.x - w[i][0], h.y - w[i][1]) > .6) leap++; for (let k = 0; k < i; k++) if (Math.hypot(h.x - B.heroes[k].x, h.y - B.heroes[k].y) < .3) near++; }); said = said || B.bubbles.length; } w = B.heroes.map(h => [h.x, h.y]); }
    if (sig(A) !== sig(B)) e(`${kind}, "${how}": ends another way than it was settled.`); if (leap) e(`${kind}, "${how}": somebody leaps.`); if (near > 25) e(`${kind}, "${how}": two in one spot.`); if (said) talk++; });
  if (!talk) e('nobody says a word on the way to any hunt.'); return out; }
/* the scenes of view/arrive.js, one of each and the stages of a journey or two: what the scene has to begin with */
function placed(M, few){ const g = M.G.newGuild(4100), party = M.L.partyOf(g, Object.keys(g.heroes).slice(0, 4)), out = [], ALONE = new Set(['lists', 'gamesfinal', 'joust', 'tourneymelee', 'tourneybutts']); g.realm.rank = 'S'; M.J.fixEpics(g);
  for (const id of Object.keys(M.A.ARRIVE)) if (!/^epic/.test(id)){ const S = M.S.SCENES[id], c = {grade: 4, luck: 0, branch: {pirates: 0, seabeast: 1, seam: 'shift', gullrock: 'calm'}[id] ?? 'fight'}; out.push({seed: 77, id, map: S.map, land: S.land || {terrain: 'farm', region: 'heartland'}, level: 10, party: ALONE.has(id) ? party.slice(0, 1) : party, luck: 0, grade: 4, branch: c.branch, foes: S.foes ? S.foes(c) : [], npcs: S.npcs ? S.npcs(c) : [], vars: S.vars || {}}); }
  const seen = {}; Object.keys(M.J.EPICS).filter(id => M.J.EPICS[id].stages).forEach((id, a) => M.J.EPICS[id].stages.forEach((S, si) => { for (const kind of ['leg', 'set', 'haven', 'after', 'approach']){ if (kind === 'set' && !S.puzzle || kind === 'haven' && S.k !== 'haven' || kind === 'leg' && S.k !== 'trek') continue; const o = M.J.sceneOpts(g, {id, si, seed: 900 + a*7 + si, party: party.map(p => p.name), try: 0, seq: 0, puz: [], cost: 0, haven: 0}, {k: 'scene', kind, i: 0}), key = kind + o.map + o.land.region; if (!seen[key]){ seen[key] = 1; out.push(o); } } }));
  return few ? out.filter((o, i) => i % 5 === 0) : out; }
/* each beginning of each: laid, and nobody astray; one of them watched: the scene goes on as settled, and somebody talks */
export function placedCheck(M, o = {}){ const out = [], e = m => out.push(F('error', AREA, m, 'src/view/arrive.js')), Q = placed(M, o.few), told = {}; let n = 0, none = 0;
  const sig = q => JSON.stringify([q.t, q.heroes.map(h => [h.x, h.y, h.hp]), q.foes.map(f => [f.x, f.y, f.hp])]);
  Q.forEach((q0, a) => { const at0 = `${q0.id} on ${q0.map}`, L = M.E.entrances(q0); if (!L.length) return e(`${at0}: has no beginnings.`);
    const run = M.R.newScene(q0); let end = 0; const G = {}; for (const how of L){ n++; const P = M.E.planEntrance(q0, how) || M.E.planEntrance(q0, how, true); if (!P){ none++; continue; } G[how] = P; if (o.spoil) o.spoil(P); end = P.end; }
    if (!end) return e(`${at0}: none of its beginnings can be laid.`); while (run.t < end - 1e-6) M.R.sceneStep(run);
    for (const [how, P] of Object.entries(G)) for (const h of run.heroes){ const S = P.at[h.id], z = S && M.E.whereAt(S, P.end).p; const r = P.room && P.room[h.id] || [0, 0]; if (!z || Math.hypot(z[0] - h.x - r[0], z[1] - h.y - r[1]) > .1){ e(`${at0}, "${how}": ${h.name} is not where the scene goes on from.`); break; } }
    // two sides drawn up: every name to be read, on a phone that shows the whole field
    for (const [how, P] of Object.entries(G)) if (M.A.sayOf(how) === 'bout' && run.heroes.length > 1){ if (!P.room){ e(`${at0}, "${how}": no room to draw up.`); break; } const L = run.heroes.map(h => { const r = o.tight ? [0, 0] : P.room[h.id], x = h.x + r[0], y = h.y + r[1]; return [(x - y)*16, (x + y)*8]; }); if (L.some((p, i) => L.some((q, k) => k > i && Math.abs(p[0] - q[0]) < 62 && Math.abs(p[1] - q[1]) < 15))){ e(`${at0}, "${how}": names over one another.`); break; } }
    if (a % 2 && !/^tourney/.test(q0.id)) return; const A = M.R.newScene(q0), B = M.E.enter(M.R.newScene(q0), q0); if (!M.E.entering(B)) return e(`${at0}: begins as it used to.`); let leap = 0, w = B.heroes.map(h => [h.x, h.y]); while (M.E.entering(B)){ M.R.sceneStep(A); M.E.stepShown(B); B.heroes.forEach((h, i) => { if (Math.hypot(h.x - w[i][0], h.y - w[i][1]) > .9) leap++; w[i] = [h.x, h.y]; }); if (B.bubbles.length) told[q0.id] = 1; } for (let i = 0; i < 40; i++){ if (A.tick < B.tick) M.R.sceneStep(A); else { M.R.sceneStep(A); M.E.stepShown(B); } }
    if (sig(A) !== sig(B)) e(`${at0}: goes on another way than it was settled.`); if (leap) e(`${at0}: somebody leaps.`); });
  if (none > n*.1) e(`${none} of ${n} beginnings cannot be laid.`); if (!Object.keys(told).length) e('nobody says a word on the way in.'); return out.concat(F('info', AREA, `${Q.length} places, ${n} beginnings, talk in ${Object.keys(told).length}.`)); }
export function words(M, L = M.E.library()){ const out = [], e = m => out.push(F('error', AREA, m, 'src/sim/talklines/enter1.js')), seen = new Set(), ok = new Set(M.E.TALK_WORDS);
  for (const k of new Set([...Object.values(M.E.BEGINNINGS).flat().map(k => M.A.PLACES.has(k) ? M.A.sayOf(k) : k), 'quay'])) if (!L.some(T => T.id === k && T.lines.length >= 8)) e(`too little to say for "${k}".`);
  for (const T of L) for (const l of T.lines) { for (const c of l.cond){ const k = c.replace(/^!/, ''); if (!ok.has(k) && !/^[a-d]\.[ncv]\.\w+$/.test(k)) e(`a condition nobody knows, "${c}" (${l.id}).`); } if (l.turns.length < 2 || l.turns.length > 5) e(`${l.id} is ${l.turns.length} turns long.`);
    for (const [, t] of l.turns){ if (t.length > 84) e(`a line too long for a bubble (${l.id}).`); if (t !== '...' && t.length > 12 && seen.has(t)) e(`a line said twice (${l.id}).`); seen.add(t); if (!/\bgran\b/.test(l.turns[0][1]) && /\b(he|she|his|her|him)\b/i.test(t)) e(`calls somebody he or she (${l.id}).`); } }
  return out; }
export async function check(){ const M = await mods(); return [...laid(M), ...shown(M), ...placedCheck(M), ...words(M)]; }
export async function canary(){ const M = await mods(), bad = L => L.some(q => q.sev === 'error'), out = [];
  if (!bad(laid(M, {spoil: P => { const k = Object.keys(P.at)[0], S = P.at[k]; S.last = [S.last[0] + 3, S.last[1]]; S.end = 0; S.length = 0; }}))) out.push('somebody never where the scene goes on from was let through');
  if (!bad(shown(M, {push: B => { B.foes[0].hp *= .7; }}))) out.push('a beginning that touches the scene was let through');
  if (!bad(placedCheck(M, {few: true, spoil: P => { for (const S of Object.values(P.at)){ S.last = [S.last[0] + 3, S.last[1]]; S.end = 0; S.length = 0; } }}))) out.push('a bout nobody comes to was let through');
  if (!placedCheck(M, {tight: true}).some(q => /names over/.test(q.text))) out.push('a side stood all in one knot was let through');
  if (!bad(words(M, [{id: 'tracks', lines: [{id: 'x', cond: ['nowhere'], turns: [['a', 'one']]}]}]))) out.push('a line for nobody was let through');
  return out; }
