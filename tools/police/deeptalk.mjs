// Friends talking inside dungeons (24 Dec, the owner: "yes please do, variety is king and it should be naturally sounding
// like friends actually speak").
//
// data: the library (src/sim/deeptalk.js) whole: at least as many conversations and topics as dungeons had before it, every
//       condition known, every joke that comes back on a topic that is there, every line a bubble's length with the longest
//       names in it, no conversation twice (the hall's library counted too), no weekday, no football, no delving.
// live: a contract with a night's camp played: small talk never begins while a foe is close in sight or a friend is down, and
//       stops there when either happens; nobody asleep speaks or is spoken to; nothing said twice; they talk as they settle
//       down and as they get up; and it moves no die: the same contract with nobody saying any of it ends the same tick by tick.
// carried: a guild plays contract after contract: a joke rests before it comes back, only among those who were there or were
//       told of it, never with danger close, somebody new asks and is in on it after, one whose hero has left is spoken of
//       once and not at once; the save keeps few, and reads none or broken ones as none.
// crowds: a party of six with a squad of the guild's and another guild's party beside it: four to six share a talk, the others
//       are spoken with, and no name from another guild is ever written into the guild's jokes; and jokes away from a contract
//       over years in a guild of a hundred: only among those together, the same twice over, the save held to its size.
// strangers: other guilds' people and treasure hunters met inside (28 Dec): theirs among themselves and with ours, each on a
//       topic written for just those people, only while they are there, near enough to hear and on speaking terms; nobody of
//       theirs in a joke of ours; the same contract with none of it said.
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
  for (const T of lib){ const VO = ['three', 'four', 'five', 'six'].findIndex(k => T.cond.includes(k)), solo = T.cond.includes('solo'); if (!T.lines.length) bad(`The topic ${T.id} has no conversation.`);
    for (const l of T.lines){ const all = l.turns.map(t => t[1]).join(' / ');
      for (const k of T.cond.concat(l.cond)){ if (!D.condition(k)) bad(`A conversation of ${T.id} waits on "${k}", which nothing answers.`); const m = /^!?did\.(.+)$/.exec(k); if (m && !ids.has(m[1])) bad(`A conversation of ${T.id} looks back to ${m[1]}, which is no topic.`); }
      if (seen.has(all) && all.length > 24) bad(`A conversation of ${T.id} is also in ${seen.get(all)}.`); seen.set(all, T.id); if (NOT_OURS.test(all)) bad(`A conversation of ${T.id} speaks of something this world has not got.`);
      if (solo && l.turns.some(t => t[0] !== 'a')) bad(`A conversation of ${T.id} answers somebody who is alone.`); if (l.n > (VO < 0 ? 2 : VO + 3)) bad(`A conversation of ${T.id} has ${l.n} voices, more than its topic brings together.`);
      for (const [, t] of l.turns){ if (t.replace(/\{[\w.]+\}/g, LONGEST).length > D.DEEP.max) bad(`A turn of ${T.id} is longer than a bubble.`); for (const m of t.matchAll(/\{([\w.]+)\}/g)) if (!D.slotKnown(m[1])) bad(`A conversation of ${T.id} asks for {${m[1]}}, which nothing fills.`); } } }
  const K = await imp('src/sim/jokes.js'), jokes = K.jokeLibrary(), KIND = ['new', '1', '2', '3', 'tell', 'gone', 'home'], jid = new Set();
  for (const T of jokes){ if (jid.has(T.id)) bad('Two jokes share a name.'); jid.add(T.id); for (const k of KIND) if (!T.lines.some(l => l.cond[0] === k)) bad(`The joke ${T.id} has nothing to say for "${k}".`);
    for (const l of T.lines){ const all = l.turns.map(t => t[1]).join(' / '); if (!KIND.includes(l.cond[0]) || l.cond.slice(1).some(k => !D.condition(k))) bad(`A line of the joke ${T.id} waits on a word nothing answers.`); if (seen.has(all) && all.length > 24 || NOT_OURS.test(all)) bad(`A line of the joke ${T.id} is said elsewhere too, or speaks of something this world has not got.`); seen.set(all, T.id);
      if (/\{owner\}/.test(all) && !/tell|gone/.test(l.cond[0])) bad(`The joke ${T.id} speaks of its owner to their face.`); for (const [q, t] of l.turns) if (t.replace(/\{[\w.]+\}/g, LONGEST).length > D.DEEP.max || [...t.matchAll(/\{([\w.]+)\}/g)].some(m => !D.slotKnown(m[1]))) bad(`A turn of the joke ${T.id} is too long, or nobody can say it.`); } }
  for (const T of jokes) if (T.lines.filter(l => l.n > 2).length < 1) bad(`Only two can ever share the joke ${T.id}.`);
  if (jokes.length < 48) bad(`There are ${jokes.length} jokes, fewer than the 48 asked for.`); if (jokes.length > K.JOKE.cap) bad('There are more jokes than a save keeps.');
  out.push(F('info', AREA, `${jokes.length} jokes that come back in a later dungeon, ${jokes.reduce((s, T) => s + T.lines.length, 0)} conversations.`, DT));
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
/* jokes from one dungeon to a later one: a guild plays contract after contract, its jokes always to hand */
export async function carried(rest){ const { newRun, step } = await imp('src/sim/run.js'), { realOpts, gradeSites } = await imp('tools/realopts.mjs'), K = await imp('src/sim/jokes.js'), D = await imp(DT), out = [], bad = t => out.push(F('error', AREA, t, 'src/sim/jokes.js')), site = gradeSites(4)[0], was = Object.assign({}, K.JOKE), DAY = 1800;
  const NEW = ['Tilda', 'cleric', ['kind']], g = {clock: 0, heroes: {}, bonds: {}}, count = {new: 0, back: 0, tell: 0, gone: 0}; for (const p of [...PARTY, NEW]) g.heroes[p[0]] = {}; for (const a of PARTY) for (const b of PARTY) if (a[0] < b[0]) g.bonds[a[0] + '|' + b[0]] = .5;
  const go = (party, seed, secs) => { const jokes = K.jokesFor(g), kept = JSON.stringify(jokes), run = newRun({seed, party: party.map(([name, cls, traits]) => ({name, cls, lv: site.level, traits})), guild: {memory: [], bonds: Object.assign({}, g.bonds), jokes}, ...realOpts(site, seed, 1)}); let last = null, loud = 0;
    while (!run.result && run.t < secs){ step(run); run.events.length = 0; const c = run.talk.cur; if (c && c !== last && c.joke && (D.hushed(run) || run.heroes.some(h => h.downed && h.alive && !h.dead)) && !(run.busy && run.busy.kind === 'night')) loud++; last = c; }
    const said = run.talk.jokes ? run.talk.jokes.said : [], before = new Map((g.jokes || []).map(j => [j.id, JSON.parse(JSON.stringify(j))]));
    if (loud) bad(`${loud} jokes began with a foe close or a friend down.`); if (JSON.stringify(jokes) !== kept) bad('A contract writes in the jokes it was handed, so it would not replay the same.');
    for (const s of said){ count[s.v]++; const j = before.get(s.id); if (s.v !== 'new' && s.v !== 'tell' && (!j || Math.floor(g.clock/DAY) - j.d < was.rest)) bad('A joke came back before it had rested.'); if (s.v === 'new' && j && !j.h && Math.floor(g.clock/DAY) - j.d < was.again) bad('A joke the guild already has was told as new.'); }
    for (const v of ['new', 'back', 'gone']) if (said.filter(s => s.v === v).length > 1) bad(`More than one joke of the kind "${v}" in one contract.`); K.keepJokes(g, run); return said; };
  try { Object.assign(K.JOKE, {p: 1, fresh: 1}, rest ? {rest: -1} : {}); K.JOKE.ask = 20;
    go(PARTY, 811, 500); if (!count.new || !g.jokes || g.jokes[0].in.length < 2) return [setupFail(AREA, 'no joke began in a contract', DT)];
    go(PARTY, 812, 800); for (let i = 0; rest && !count.back && i < 4; i++) go(PARTY, 813 + i, 800); if (rest) return out; if (count.back) bad('A joke came back the same day.');
    for (let i = 0; i < 3; i++){ g.clock += 4*DAY; const J = JSON.stringify(g.jokes.map(j => [j.id, j.in.includes('Tilda')])), said = go([...PARTY, NEW], 820 + i, 600); if (said.some(s => s.v === 'back' && s.in.includes('Tilda') && !JSON.parse(J).some(([id, t]) => id === s.id && t) && !said.some(q => q.v === 'tell' && q.id === s.id))) bad('Somebody is in on a joke nobody told them.'); }
    if (!count.back) bad('No joke ever came back.'); if (!count.tell) bad('Nobody new ever asks what a joke is.');
    if (!g.jokes.some(j => j.in.includes('Tilda'))) bad('Somebody told of a joke is not in on it after.');
    const old = g.jokes.slice().sort((p, q) => q.k - p.k)[0], back0 = count.back; g.jokes = [old]; delete g.heroes[old.o]; const left = PARTY.filter(p => p[0] !== old.o); g.clock += 4*DAY; go(left, 830, 500); if (count.gone) bad('A hero who has only just left is spoken of already.'); if (count.back > back0) bad('A joke came back with nobody there whose it was.');
    g.clock += 10*DAY; for (let i = 0; i < 5; i++){ g.clock += 4*DAY; go([...left, ...(left.some(p => p[1] === 'paladin') ? [] : [['Aldith', 'paladin', []]])], 840 + i, 900); } if (count.gone > 1) bad('A hero who has left is spoken of more than once for one joke.');
    const { rng } = await imp('src/sim/rng.js'), sad = {clock: 20*DAY, heroes: {Wren: {}, Odrin: {}, Brynja: {}}, jokes: [{id: K.jokeLibrary()[0].id, o: 'Tilda', by: 'Wren', in: ['Wren', 'Odrin', 'Tilda'], k: 1, d: 15}]}, st = Object.keys(sad.heroes).map(name => ({name, x: 0, y: 0, alive: true}));
    const ask = calm => { K.JOKE.fresh = 0; const run = {t: 0, heroes: st, bonds: {}, jokes: K.jokesFor(sad), talk: {}}, P = K.pickJoke(run, rng(5), st, calm); if (P) K.jokeSaid(run, {joke: P}); K.keepJokes(sad, run); return P && [P[1], P[2].name, P[3].name, P[4]].join(); };
    if (ask(true)) bad('A hero who left five days ago is joked about already.'); sad.clock = 40*DAY; if (ask(false)) bad('A hero who has left is spoken of in the thick of it.'); if (ask(true) !== 'gone,Wren,Odrin,Tilda') bad('Nobody ever speaks of a hero who has left, or somebody does who never knew the joke.'); sad.clock = 80*DAY; if (ask(true)) bad('A hero who has left is spoken of twice for one joke.');
    if (K.jokesFor({clock: 5, heroes: {}}).length || K.jokesFor({jokes: 'x'}).length || K.jokesFor({jokes: [null, {}, {id: 'a'}]}).length) bad('A save with no jokes, or broken ones, does not read as none.');
    const full = {clock: 9e6, heroes: {A: {}, B: {}}, jokes: Array.from({length: 90}, (_, i) => ({id: 'j' + i, o: 'A', by: 'B', in: ['A', 'B'], k: 0, d: i}))}; K.keepJokes(full, {talk: {jokes: {said: [{id: 'j89', v: 'back', o: 'A', by: 'B', in: Array.from({length: 30}, (_, i) => 'A')}]}}}); if (full.jokes.length > was.cap || JSON.stringify(full.jokes).length > 8000) bad('The jokes a save keeps are not held to their number.');
    out.push(F('info', AREA, `Jokes over a run of contracts: ${count.new} begun, ${count.back} back, ${count.tell} explained, ${count.gone} of somebody who has left; ${JSON.stringify(g.jokes).length} letters in the save.`, 'src/sim/jokes.js')); return out; }
  finally { Object.assign(K.JOKE, was); } }
/* many heroes: a party of six and those beside it; then years of a big guild's days */
export async function crowds(){ const { newRun, step } = await imp('src/sim/run.js'), { realOpts, gradeSites } = await imp('tools/realopts.mjs'), K = await imp('src/sim/jokes.js'), D = await imp(DT), out = [], bad = t => out.push(F('error', AREA, t, 'src/sim/jokes.js')), site = gradeSites(4)[0], lv = site.level, wasJ = Object.assign({}, K.JOKE), wasD = {ally: D.DEEP.ally, crowd: D.DEEP.crowd, chance: D.DEEP.chance};
  const six = [...PARTY, ['Tilda', 'cleric', ['kind']], ['Corin', 'rogue', ['greedy']]], SQ = [['Hale', 'knight'], ['Mabyn', 'ranger'], ['Osk', 'cleric']], THEM = [['Perrin', 'knight'], ['Sorrel', 'mage'], ['Dunn', 'cleric']], H = L => L.map(([name, cls, traits]) => ({name, cls, lv, traits: traits || ['brave']}));
  const g = {clock: 0, heroes: {}, bonds: {}}; for (const p of [...six, ...SQ]) g.heroes[p[0]] = {}; const N = Object.keys(g.heroes).sort(); for (const a of N) for (const b of N) if (a < b) g.bonds[a + '|' + b] = .5;
  const S = {crowd: 0, ally: 0, squad: 0, joke: 0, many: 0};
  try { Object.assign(K.JOKE, {p: 1, fresh: 1, ask: 20}); Object.assign(D.DEEP, {ally: .6, crowd: .5, chance: 1});
    for (let i = 0; i < 2; i++){ const run = newRun({seed: 911 + i, party: H(six), allies: [{id: 'sq1', name: 'First', heroes: H(SQ).map(h => Object.assign(h, {sq: 1}))}, {id: 'r1', name: 'The Lanterns', heroes: H(THEM)}], guild: {memory: [], bonds: Object.assign({}, g.bonds), jokes: K.jokesFor(g)}, bonds: Object.assign({}, g.bonds), ...realOpts(site, 911 + i, 1)}); let last = null;
      while (!run.result && run.t < 700){ step(run); run.events.length = 0; const c = run.talk.cur; if (!c || c === last || c.topic !== 'deep'){ last = c; continue; } last = c; const who = [...new Set(c.lines.map(l => l.h))];
        if (who.some(h => h.downed || h.asleep || !h.alive)) bad('Somebody down or asleep is in a talk among many.'); if (who.length > 3) S.crowd++; if (who.some(h => !K.isOurs(h))) S.ally++; if (who.some(h => h.sq != null)) S.squad++; if (c.joke){ S.joke++; if (who.length > 2) S.many++; if (who.some(h => !K.isOurs(h))) bad('Another guild is in on a joke of the guild\'s.'); } }
      K.keepJokes(g, run); g.clock += 5*1800; }
    if (!S.crowd || !S.ally || !S.squad) return [setupFail(AREA, `among many: ${JSON.stringify(S)}`, DT)];
    const names = (g.jokes || []).flatMap(j => [j.o, j.by, ...j.in]); if (names.some(n => !g.heroes[n])) bad('A name from outside the guild is written into its jokes.'); if (!(g.jokes || []).some(j => j.in.length >= 6)) bad('A party of six is not all in on a joke that began among them.'); }
  finally { Object.assign(K.JOKE, wasJ); Object.assign(D.DEEP, wasD); }
  /* a guild of a hundred, three years of days: two groups that never meet */
  const years = () => { const G = {clock: 0, realm: {seed: 77}, company: {members: ['H00', 'H01', 'H02', 'H03']}, heroes: {}, bonds: {}}, A = [], B = []; for (let i = 0; i < 100; i++){ const n = 'H' + String(i).padStart(2, '0'); G.heroes[n] = {}; (i < 50 ? A : B).push(n); } for (const L of [A, B]) for (const a of L) for (const b of L) if (a < b) G.bonds[a + '|' + b] = .5;
    let most = 0, live = 0; for (let d = 0; d < 1000; d++){ G.clock = d*1800; K.jokesTogether(G, [A, B], 'day', true); if (d === 600) for (const n of A.slice(0, 25)) delete G.heroes[n]; const J = G.jokes || []; most = Math.max(most, JSON.stringify(J).length); live = Math.max(live, J.length); for (const j of J){ if (j.in.some(n => A.includes(n)) && j.in.some(n => B.includes(n))) return {fault: 'A joke passed between heroes who were never together.'}; if (j.in.some(n => G.company.members.includes(n)) && j.by !== j.in.find(n => G.company.members.includes(n))) return {fault: 'One of the Company was told a joke out of sight.'}; } } return {most, live, J: JSON.stringify(G.jokes)}; };
  const y = years(), z = years(); if (y.fault) bad(y.fault); else { if (y.J !== z.J) bad('The same days pass different jokes round.'); if (y.live > K.JOKE.out.live + 2) bad(`${y.live} jokes begun out of sight at once.`); if (!y.live) bad('No joke ever begins at home.'); }
  const G = {clock: 9e6, heroes: {}, jokes: null}, all = Array.from({length: 100}, (_, i) => 'Aldhelm' + i); for (const n of all) G.heroes[n] = {}; G.jokes = K.jokeLibrary().map((T, i) => ({id: T.id, o: all[i], by: all[i + 1], in: all.slice(0, 40), k: 0, d: 4990})); K.keepJokes(G, {talk: {jokes: {said: G.jokes.map(j => ({id: j.id, v: 'tell', o: j.o, by: j.by, in: all}))}}}); const top = JSON.stringify(G.jokes).length;
  if (top > 10000 || G.jokes.some(j => j.in.length > K.JOKE.names || !j.in.includes(j.o))) bad(`A full save's jokes are ${top} letters, or past their number of names.`);
  out.push(F('info', AREA, `Among many: ${S.crowd} talks of four or more, ${S.ally} with another guild, ${S.squad} with a squad of ours, ${S.joke} jokes (${S.many} of three or more); at home ${y.live} at once at most, ${y.most} letters; a full guild's worst save ${top} letters.`, 'src/sim/jokes.js')); return out; }
const PARTIES = [{who: 'rival', id: 3, name: 'The Lanterns', cls: ['knight', 'ranger', 'cleric', 'mage'], temper: 'neutral', late: 60, warm: true, say: {s: 'glory', w: -1}}, {who: 'rival', id: 3, name: 'Iron Finches', cls: ['knight', 'ranger', 'cleric', 'mage'], temper: 'friendly', late: 60, warm: true, say: {s: 'trader', w: 1}}, {who: 'hunter', name: 'Old Pell', cls: ['ranger', 'rogue', 'bard'], temper: 'trader'}];
/* one contract with a party met inside; mute: nobody talks with them or hears them; loose: they are handed our own topics */
async function besideThem(i, o){ const { newRun, step } = await imp('src/sim/run.js'), { realOpts, gradeSites } = await imp('tools/realopts.mjs'), D = await imp(DT), site = gradeSites(4)[0], seed = 9001 + i, Q = PARTIES[i], was = Object.assign({}, D.DEEP), S = {met: 0, theirs: 0, wrong: 0, far: 0, foul: 0, joke: 0, trail: []};
  const run = newRun(Object.assign({seed, party: PARTY.map(([name, cls, traits]) => ({name, cls, lv: site.level, traits})), guild: {memory: [], bonds: {}}, bonds: {}}, realOpts(site, seed, 1), {meet: Object.assign({n: Q.cls.length, lv: site.level, siteLv: site.level, head: .1, pace: 1}, Q)}));
  Object.assign(D.DEEP, {met: o.mute ? 0 : 1, chance: o.mute ? 0 : 1});
  const own = o.loose ? D.library().filter(t => !t.cond.some(k => ['met', 'theirs', 'ally'].includes(k))) : [], sorts = own.map(t => t.sort); for (const t of own) t.sort = 'theirs'; const T = new Map(D.library().map(t => [t.id, t.cond])); let c0 = null, i0 = -1, was0 = 0;
  try { while (!run.result && run.t < o.secs){ step(run); run.events.length = 0; const M = run.meet, c = run.talk.cur; if (Math.floor(run.t/25) !== was0){ was0 = Math.floor(run.t/25); S.trail.push(run.heroes.concat(run.strangers).map(h => `${h.x.toFixed(2)},${h.y.toFixed(2)},${Math.round(h.hp)}`).join(' ') + run.gold); }
      if (!c || c === c0 && c.i === i0) continue; const fresh = c !== c0; c0 = c; i0 = c.i; const L = c.lines.map(l => l.h).filter(Boolean), X = L.filter(h => h.stranger); if (!X.length) continue;
      const all = X.length === L.length, C = c.topic === 'deep' && T.get(c.id.slice(5).split('#')[0]) || []; if (fresh) S[all ? 'theirs' : 'met']++; if (c.joke) S.joke++; if (C.includes('theirs') !== all || !all && !C.includes('met') && !C.includes('ally')) S.wrong++;
      if (X.some(h => !run.strangers.includes(h) || !run.heroes.some(q => q.alive && Math.hypot(q.x - h.x, q.y - h.y) < 9.6))) S.far++; if (M.turned || M.beaten || M.temper === 'cutthroat' || M.mode && M.mode.k !== 'team' && M.mode.k !== 'talk') S.foul++; } }
  finally { Object.assign(D.DEEP, was); own.forEach((t, k) => { t.sort = sorts[k]; }); } S.end = `${run.t.toFixed(2)} ${run.gold} ${run.floorIdx}`; return S; }
export async function strangers(){ const out = [], bad = t => out.push(F('error', AREA, t, DT)), N = {met: 0, theirs: 0};
  for (const i of [0, 1, 2]){ const S = await besideThem(i, {secs: 700}); N.met += S.met; N.theirs += S.theirs; if (S.wrong) bad(`${S.wrong} lines with another party on a topic not written for them.`); if (S.far) bad(`${S.far} lines said by people of another party who had gone, or with nobody of ours near enough to hear.`); if (S.foul) bad(`${S.foul} lines of small talk with people in a race or a brawl with ours.`); if (S.joke) bad('Somebody met inside is in on a joke of the guild\'s.');
    if (i === 1){ const Q = await besideThem(i, {secs: 700, mute: true}); if (Q.end !== S.end || Q.trail.some((t, k) => t !== S.trail[k])) bad('The talk with another party changes the contract itself.'); } }
  if (!N.met || !N.theirs) return [setupFail(AREA, `with others met inside: ${JSON.stringify(N)}`, DT)];
  out.push(F('info', AREA, `With other parties met inside: ${N.met} talks with ours, ${N.theirs} of theirs overheard, the contract the same without them.`, DT)); return out; }
export async function strangersCanary(){ for (const i of [1, 0, 2]) if ((await besideThem(i, {secs: 400, loose: true})).wrong) return true; return false; }
/* a foe always close: every light word must be caught */
export async function canary(){ const S = await played({secs: 200, near: () => true}); return S.n > 0 && S.loud > 0 && (await carried(true)).some(f => /before it had rested/.test(JSON.stringify(f))); }
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())){ const [d, l, c, m] = await Promise.all([data(), live(), carried(), crowds()]), x = await strangers(); for (const f of d.concat(l, c, m, x)) console.log(f.sev || f[0], JSON.stringify(f).slice(0, 300)); console.log('canary', await canary()); }
