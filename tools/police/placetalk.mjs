// Talk that belongs to a place (461; the owner, 29 Dec: "unique, creative and naturally crafted conversations ... for the new
// instances and places of visit").
//
// data: the scenes' library (src/sim/placetalk.js) and the towns' and roads' share of the hall's (src/view/lifetalk.js, topics
//       saw. at. road.places): every condition and slot known, every bubble short enough with a long name in it, no
//       conversation twice anywhere, none about what this world has not got; every topic on a scene that is there; and every
//       conversation one that some two people could really say.
// live: a scene with its talk ends as the same scene without it (hurts, falls, the fight, the finds), talk is heard, nothing
//       is said twice, and what was said once is not said on the next visit.
// Counts only: the lines are private. On its own: node tools/police/placetalk.mjs
import { F } from './lib.mjs'; import { setupFail } from './honest.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url)), PT = 'src/sim/placetalk.js', AREA = 'talk that belongs to a place';
const NOT_OURS = /\b(mon|tues|wednes|thurs|fri|satur|sun)days?\b|\bfootball\b|\bsoccer\b|\bdelv(e|es|ing|ed)\b|\b(our|the) bond\b/i, LONG = 'Bartholomew', OURS = /^(saw\.|at\.|road\.places)/;
const PEOPLE = () => { const T = ['brave', 'cautious', 'curious', 'greedy', 'loyal', 'vigilant', 'lazy', 'strong', 'pious', 'bookish', 'grumpy', 'cheerful', 'glory', 'superstitious'], C = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard'], N = ['Tamsin', 'Corin', 'Hesper', 'Dunstan', 'Mirel', 'Osric', 'Pell', 'Yarrow', 'Aldith', 'Brannoc'], S = ['Reed', 'Marsh', 'Voss', 'Hale', 'Thorn', 'Quill', 'Ash'];
  const P = [['Brann', 'paladin', ['brave']], ['Wren', 'ranger', ['curious']], ['Odrin', 'mage', ['bookish']], ['Brynja', 'berserker', ['brave']]]; let i = 0; for (const s of S) for (const n of N){ P.push([`${n} ${s}`, C[i % 9], [T[i % 14], ...i % 3 ? [T[(i*3 + 5) % 14]] : []]]); i++; } return P.map(([name, cls, traits]) => ({name, cls, traits, lv: 40})); };
/* every casting, each part from those it could be, till one can say it */
function someone(L, test){ const go = (i, Q) => i === L.length ? test(Q) : L[i].some(p => !Q.includes(p) && go(i + 1, [...Q, p])); return go(0, []); }

export async function data(extra){ const T = await imp(PT), H = await imp('src/view/lifetalk.js'), D = await imp('src/sim/deeptalk.js'), L = await imp('src/sim/lifefacts.js'), { SCENES } = await imp('src/sim/scene.js'), out = [], bad = t => out.push(F('error', AREA, t, PT)), seen = new Map(), P = PEOPLE();
  const lib = T.library().concat(extra || []), town = H.library().filter(q => OURS.test(q.id));
  for (const q of H.library()) if (!OURS.test(q.id)) for (const l of q.lines) seen.set(l.turns.map(t => t[1]).join(' / '), q.id); for (const q of D.library()) for (const l of q.lines) seen.set(l.turns.map(t => t[1]).join(' / '), q.id);
  for (const [q, M] of [...lib.map(q => [q, T]), ...town.map(q => [q, H])]) for (const l of q.lines){ const all = l.turns.map(t => t[1]).join(' / ');
    for (const k of [...q.cond, ...l.cond]) if (!M.condition(k)) bad(`A conversation of ${q.id} waits on "${k}", which nothing answers.`); if (seen.has(all)) bad(`A conversation of ${q.id} is also in ${seen.get(all)}.`); seen.set(all, q.id);
    if (NOT_OURS.test(all)) bad(`A conversation of ${q.id} speaks of something this world has not got.`); if (new Set(l.turns.map(t => t[0])).size < 2 && M === H) bad(`A conversation of ${q.id} has one voice.`);
    for (const [, t] of l.turns){ if (T.breaths(t.replace(/\{[\w.]+\}/g, LONG)).some(x => x.length > T.PLACETALK.max)) bad(`A turn of ${q.id} has a sentence longer than a bubble.`); if (T.breaths(t).length > 3) bad(`A turn of ${q.id} runs past three bubbles.`); for (const m of t.matchAll(/\{([\w.]+)\}/g)) if (!M.slotKnown(m[1])) bad(`A conversation of ${q.id} asks for {${m[1]}}, which nothing fills.`); } }
  for (const q of lib){ const S = SCENES['sight_' + q.scene] || SCENES[q.scene]; if (!S) bad(`The topic ${q.id} is for a scene that is not there.`); else if (q.branch !== '*' && !S.branches.includes(q.branch)) bad(`The topic ${q.id} is for a way that scene never goes.`); if (!T.MOMENTS.includes(q.moment)) bad(`The topic ${q.id} is for a moment that never comes.`); }
  /* could anybody say it? */
  const says = (l, conds, M) => { const X = {run: {warm: null, heroes: [], bb: [], t: 0}, g: {heroes: {}, clock: 0}, past: {n: 1, who: []}, S: {vars: {}, downed: new Set()}, o: {}}, mine = [...new Set(l.turns.map(t => t[0]))].filter(q => (M === D ? /[a-f]/ : /[abc]/).test(q)), W = conds.filter(k => /^!?[a-f]\.(t|v|c|n)\.|^!?[a-f]\.(home|kin|sister|brother|sweet|single|old|young|pet|founder|critter|fear)/.test(k)); if (!mine.length) return true;
    const as = p => M === H ? {name: p.name, cls: p.cls, id: 1, h: p} : p, own = q => P.filter(p => { const Y = Object.assign({}, X, {[q]: as(p), F: {[q]: L.factsOf(p)}}); return W.filter(k => k.replace('!', '')[0] === q).every(k => M.condition(k)(Y)); });
    return someone(mine.map(own), Q => { const Y = Object.assign({}, X, {F: {}}); mine.forEach((q, i) => { Y[q] = as(Q[i]); Y.F[q] = L.factsOf(Q[i]); });
      return l.turns.every(([q, t]) => { if (!mine.includes(q) || /^\.+$/.test(t)) return true; let miss = false; const s = t.replace(/\{([a-f])\.(\w+)\}/g, (_, p, k) => { const v = k === 'name' ? L.first(Y[p].name) : Y.F[p] && Y.F[p][k]; if (!v) miss = true; return v; }); return !miss && T.breaths(s).every(x => D.mouthOk(Y[q], Y.F[q], x)); }); }); };
  for (const q of lib) for (const l of q.lines) if (!says(l, [...q.cond, ...l.cond], T)) bad(`A conversation of ${q.id} that nobody could ever say (${l.turns.length} turns, conditions "${l.cond.join(' ')}").`);
  for (const q of town) if (q.cond.includes('h.h')) for (const l of q.lines) if (!says(l, l.cond, H)) bad(`A conversation of ${q.id} that nobody could ever say (${l.turns.length} turns, conditions "${l.cond.join(' ')}").`);
  const deep = D.library().filter(q => q.cond.some(k => /^site\.|^hard$/.test(k)));      /* one dungeon's own talk (sim/talklines/deep14.js) */
  for (const q of deep) for (const l of q.lines) if (!says(l, [...q.cond, ...l.cond], D)) bad(`A conversation of ${q.id} that nobody could ever say (${l.turns.length} turns, conditions "${l.cond.join(' ')}").`);
  const n = a => a.reduce((s, q) => s + q.lines.length, 0); out.push(F('info', AREA, `${n(lib)} conversations in scenes on ${lib.length} topics, ${n(town)} of the same places in towns, on the road and at home on ${town.length}; ${n(deep)} of one dungeon on ${deep.length}.`, PT)); return out; }

const PARTY = s => { const lv = 30 + s*7, P = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv, traits: s % 2 ? ['curious'] : ['grumpy']})); if (s % 2) P.push({name: 'Tamsin Reed', cls: 'cleric', lv, traits: ['pious', 'cautious']}); return P; };
export async function live(broken){ const { resolveScene } = await imp('src/sim/run.js'), { SCENES } = await imp('src/sim/scene.js'), T = await imp(PT), out = [], bad = t => out.push(F('error', AREA, t, PT)); let said = 0, n = 0;
  for (const id of Object.keys(SCENES)){ if (!T.topicsOf(id).length) continue; const S = SCENES[id];
    for (const b of S.branches) for (const s of [2, 5]){ const c = {luck: s % 5 ? 1 : -1, branch: b, grade: 4, cult: false}, o = more => Object.assign({seed: s*977 + 13, id, map: S.map, land: S.land || {terrain: 'farm', region: 'vellmarch'}, level: 30 + s*7, party: PARTY(s), luck: c.luck, branch: b, grade: 4, foes: S.foes ? S.foes(c) : [], npcs: S.npcs ? S.npcs(c) : [], vars: Object.assign({hero: 'Wren', dest: 'Greywater', house: 'House Varrow', rival: 'The Gilded Horn'}, S.vars ? typeof S.vars === 'function' ? S.vars(c) : S.vars : {}), night: s === 5, past: {n: 0, who: []}}, more);
      const A = resolveScene(o({noTalk: true})).result, B = resolveScene(broken ? broken(o({})) : o({})).result, K = R => JSON.stringify([R.min, R.downed, R.lost, R.duelWon, R.hp, R.slain, R.gold]), k = B.said || []; n++; said += k.length;
      if (K(A) !== K(B)) bad(`The talk changes how ${id} (${b}) ends.`); if (new Set(k).size !== k.length) bad(`Something is said twice in ${id} (${b}).`);
      if (k.length){ const C = resolveScene(o({heard: k})).result.said || []; if (C.some(q => k.includes(q))) bad(`${id} (${b}) says again what was said there before.`); } } }
  if (said < n*.6) bad(`Only ${said} conversations were heard in ${n} scenes.`); out.push(F('info', AREA, `${n} scenes played with their talk and without: the same ends, ${said} conversations.`, PT)); return out; }
export async function canary(){ const A = await data([{id: 'ninemaids.*.work', scene: 'ninemaids', branch: '*', moment: 'work', cond: [], lines: [{cond: ['a.n.Brann'], turns: [['a', 'My mother would have liked it.'], ['b', 'Would she?']], n: 2}]}]); if (!A.some(f => f.sev === 'error' || f.level === 'error')) return false;
  const B = await live(o => { o.party[0].lv -= 25; return o; }); return B.some(f => f.sev === 'error' || f.level === 'error'); }
if (process.argv[1] && process.argv[1].endsWith('placetalk.mjs')){ const t = Date.now(); for (const f of [...await data(), ...await live()]) console.log(JSON.stringify(f).slice(0, 260)); console.log('canary', await canary(), Date.now() - t, 'ms'); }
