/* How a scene settled first is come into (459; the user, 28 Dec: "always the same movements in a different skin"):
   view/entrance.js lays another beginning over the walk in of a great beast's hunt, a giant's hall and other guilds' hunts.
   Held here: every beginning can be laid on every beast's own ground; nobody walks through what stands there, leaps, or
   shares a spot; each is where the scene has them as it goes on; the scene ends as it was settled; no beginning twice
   running; and its talk (sim/talklines/enter1.js, private) is well made and heard. */
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'how hunts begin', AT = 'src/view/entrance.js';
const NAMES = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ['Sela', 'cleric'], ['Tam', 'rogue'], ['Ivo', 'knight'], ['Una', 'ranger']];
async function mods(){ return {E: await imp('src/view/entrance.js'), R: await imp('src/sim/run.js'), B: await imp('src/sim/beastdata.js'), P: await imp('src/sim/path.js'), W: await imp('src/sim/wordfit.js')}; }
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
export function words(M, L = M.E.library()){ const out = [], e = m => out.push(F('error', AREA, m, 'src/sim/talklines/enter1.js')), seen = new Set(), ok = new Set(M.E.TALK_WORDS);
  for (const k of new Set(Object.values(M.E.BEGINNINGS).flat())) if (!L.some(T => T.id === k && T.lines.length >= 8)) e(`too little to say for "${k}".`);
  for (const T of L) for (const l of T.lines) { for (const c of l.cond){ const k = c.replace(/^!/, ''); if (!ok.has(k) && !/^[a-d]\.[ncv]\.\w+$/.test(k)) e(`a condition nobody knows, "${c}" (${l.id}).`); } if (l.turns.length < 2 || l.turns.length > 5) e(`${l.id} is ${l.turns.length} turns long.`);
    for (const [, t] of l.turns){ if (t.length > 84) e(`a line too long for a bubble (${l.id}).`); if (t !== '...' && t.length > 12 && seen.has(t)) e(`a line said twice (${l.id}).`); seen.add(t); if (!/\bgran\b/.test(l.turns[0][1]) && /\b(he|she|his|her|him)\b/i.test(t)) e(`calls somebody he or she (${l.id}).`); } }
  return out; }
export async function check(){ const M = await mods(); return [...laid(M), ...shown(M), ...words(M)]; }
export async function canary(){ const M = await mods(), bad = L => L.some(q => q.sev === 'error'), out = [];
  if (!bad(laid(M, {spoil: P => { const k = Object.keys(P.at)[0], S = P.at[k]; S.last = [S.last[0] + 3, S.last[1]]; S.end = 0; S.length = 0; }}))) out.push('somebody never where the scene goes on from was let through');
  if (!bad(shown(M, {push: B => { B.foes[0].hp *= .7; }}))) out.push('a beginning that touches the scene was let through');
  if (!bad(words(M, [{id: 'tracks', lines: [{id: 'x', cond: ['nowhere'], turns: [['a', 'one']]}]}]))) out.push('a line for nobody was let through');
  return out; }
