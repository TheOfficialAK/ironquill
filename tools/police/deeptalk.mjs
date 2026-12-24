// Friends talking inside dungeons (24 Dec, the owner: "yes please do, variety is king and it should be naturally sounding
// like friends actually speak").
//
// data: the library (src/sim/deeptalk.js) whole: at least as many conversations and topics as dungeons had before it, every
//       condition known, every joke that comes back on a topic that is there, every line a bubble's length with the longest
//       names in it, no conversation twice (the hall's library counted too), no weekday, no football, no delving.
// live: a contract with a night's camp played: small talk never begins while a foe is close in sight or a friend is down, and
//       stops there when either happens; nobody asleep speaks or is spoken to; nothing said twice; they talk as they settle
//       down and as they get up; and it moves no die: the same contract with nobody saying any of it ends the same tick by tick.
// Counts only: the lines are private. Run on its own: node tools/police/deeptalk.mjs
import { F } from './lib.mjs'; import { setupFail } from './honest.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url)), DT = 'src/sim/deeptalk.js', AREA = 'talk inside dungeons';
export const WAS = {conversations: 1571, topics: 170};      /* before it (iq-m5-427), every bank a contract's talk draws on */
const NOT_OURS = /\b(mon|tues|wednes|thurs|fri|satur|sun)day\b|\bfootball\b|\bsoccer\b|\bdelv(e|es|ing|ed)\b/i, LONGEST = 'Bartholomew';

export async function data(){ const D = await imp(DT), H = await imp('src/view/lifetalk.js'), out = [], bad = t => out.push(F('error', AREA, t, DT)), lib = D.library(), n = D.deepCounts(), ids = new Set(lib.map(T => T.id)), seen = new Map();
  if (n.conversations < WAS.conversations) bad(`The library has ${n.conversations} conversations, fewer than the ${WAS.conversations} there were before it: the talk is no longer doubled.`);
  if (n.topics < WAS.topics) bad(`The library has ${n.topics} topics, fewer than the ${WAS.topics} there were before it.`);
  if (ids.size !== lib.length) bad('Two topics share a name.');
  for (const T of H.library()) for (const l of T.lines) seen.set(l.turns.map(t => t[1]).join(' / '), 'the hall\'s ' + T.id);
  for (const T of lib){ const three = T.cond.includes('three'), solo = T.cond.includes('solo'); if (!T.lines.length) bad(`The topic ${T.id} has no conversation.`);
    for (const l of T.lines){ const all = l.turns.map(t => t[1]).join(' / ');
      for (const k of T.cond.concat(l.cond)){ if (!D.condition(k)) bad(`A conversation of ${T.id} waits on "${k}", which nothing answers.`); const m = /^!?did\.(.+)$/.exec(k); if (m && !ids.has(m[1])) bad(`A conversation of ${T.id} looks back to ${m[1]}, which is no topic.`); }
      if (seen.has(all) && all.length > 24) bad(`A conversation of ${T.id} is also in ${seen.get(all)}.`); seen.set(all, T.id); if (NOT_OURS.test(all)) bad(`A conversation of ${T.id} speaks of something this world has not got.`);
      if (solo && l.turns.some(t => t[0] !== 'a')) bad(`A conversation of ${T.id} answers somebody who is alone.`); if (!three && l.turns.some(t => t[0] === 'c')) bad(`A conversation of ${T.id} has a third voice and no third person.`);
      for (const [, t] of l.turns){ if (t.replace(/\{[\w.]+\}/g, LONGEST).length > D.DEEP.max) bad(`A turn of ${T.id} is longer than a bubble.`); for (const m of t.matchAll(/\{([\w.]+)\}/g)) if (!D.slotKnown(m[1])) bad(`A conversation of ${T.id} asks for {${m[1]}}, which nothing fills.`); } } }
  out.push(F('info', AREA, `${n.conversations} conversations on ${n.topics} topics, beside the ${WAS.conversations} dungeons had.`, DT)); return out; }

const PARTY = [['Brann', 'paladin', ['brave']], ['Wren', 'ranger', ['curious']], ['Odrin', 'mage', ['bookish']], ['Brynja', 'berserker', ['brave']]];
/* one contract; mute: none of this library said */
export async function played(o){ const { newRun, step } = await imp('src/sim/run.js'), { realOpts, gradeSites } = await imp('tools/realopts.mjs'), D = await imp(DT), site = gradeSites(4)[o.site || 0], seed = 7004 + (o.site || 0)*31, run = newRun(Object.assign({seed, party: PARTY.map(([name, cls, traits]) => ({name, cls, lv: site.level, traits})), guild: {memory: [], bonds: {}}, bonds: {}}, realOpts(site, seed, 1)));
  const chance = [D.DEEP.chance, D.DEEP.joined], S = {n: 0, loud: 0, on: 0, asleep: 0, twice: 0, night: 0, trail: []}, ids = new Set(); let last = null, was = 0; if (o.mute) D.DEEP.chance = D.DEEP.joined = 0;
  try { while (!run.result && run.t < (o.secs || 1500)){ const N0 = run.talk && run.talk.cur, i0 = N0 && N0.i; step(run); run.events.length = 0; const c = run.talk.cur, N = run.busy && run.busy.kind === 'night' ? run.busy.phase : null;
      if (Math.floor(run.t) % 25 === 0 && Math.floor(run.t) !== was){ was = Math.floor(run.t); S.trail.push(run.heroes.map(h => `${h.x.toFixed(2)},${h.y.toFixed(2)},${Math.round(h.hp)}`).join(' ')); }
      if (!c || c.topic !== 'deep') { last = c; continue; } const down = run.heroes.some(h => h.downed && h.alive && !h.dead), grave = down || !N && (o.near || D.hushed)(run);
      if (c.lines.some(l => l.h.asleep)) S.asleep++;
      if (c !== last){ last = c; S.n++; if (ids.has(c.id)) S.twice++; ids.add(c.id); if (N === 'pitch' || N === 'strike') S.night++; if (grave && !c.plain) S.loud++; } else if (c === N0 && c.i > i0 && grave && !c.plain) S.on++; } }
  finally { [D.DEEP.chance, D.DEEP.joined] = chance; }
  S.end = `${run.t.toFixed(2)} ${run.gold} ${run.floorIdx}`; return S; }
export async function live(){ const out = [], bad = t => out.push(F('error', AREA, t, DT)), A = await played({}), M = await played({mute: true});
  if (A.n < 6) return [setupFail(AREA, `only ${A.n} of these conversations in a contract`, DT)];
  if (A.loud) bad(`${A.loud} conversations began with a foe close in sight or a friend down.`); if (A.on) bad(`${A.on} lines of small talk said on with a foe close in sight or a friend down.`);
  if (A.asleep) bad('Somebody asleep is in a conversation.'); if (A.twice) bad(`${A.twice} conversations said twice in one contract.`); if (!A.night) bad('Nobody spoke as they settled down for the night or got up.');
  const k = A.trail.findIndex((t, i) => t !== M.trail[i]); if (k >= 0 || A.end !== M.end) bad(`The talk changes the contract itself${k >= 0 ? ` by ${k*25} s` : ''}.`);
  out.push(F('info', AREA, `${A.n} of them in one contract, ${A.night} at the night's camp, the contract the same without them.`, DT)); return out; }
/* a foe always close: every light word must be caught */
export async function canary(){ const S = await played({secs: 200, near: () => true}); return S.n > 0 && S.loud > 0; }
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())){ const [d, l, c] = await Promise.all([data(), live(), 0]); for (const f of d.concat(l)) console.log(f.sev || f[0], JSON.stringify(f).slice(0, 300)); console.log('canary', await canary()); }
