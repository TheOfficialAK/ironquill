// How long a forward camp stands and how often the Company goes home (the user, 24 Dec: "the forward base needs more
// use ... so we don't keep returning south"). Plays one guild with no input but this: ASK=yes (the default) answers the
// camp question yes, ASK=no leaves it to the Steward. node tools/camplife.mjs <seed> <days>
import { player } from './police/sim.mjs';
import { FOUNDERS } from '../src/sim/people.js';
const seed = +(process.argv[2] || 4100), DAYS = +(process.argv[3] || 700), yes = process.env.ASK !== 'no';
const {g, advance, M} = await player(seed), {Re, Ba} = M, day = () => Re.dayNo(g);
const at = {}, home = [], camps = [], leaves = {}, founders = FOUNDERS.map(f => f.name); let T0 = null, C0 = null, runs = 0, campRuns = 0, atCamp = 0, atHall = 0, road = 0, hrs = 0;
const cut = s => String(s || 'none').replace(/"[^"]*"/g, '"..."').replace(/for [A-Z].*?\(/, 'for a feast (').replace(/\(.*\)/, '').trim();
while (day() < DAYS){
  if (yes && g.realm.campAsk && !g.realm.campAsk.answer) Ba.answerCamp(g, true);
  advance(Re.HOUR); const T = g.realm.trip, C = Ba.theCamp(g), d = day(); hrs++;
  if (T && T.phase === 'out' && (!T0 || T0.start !== T.start || T0.to !== (T.dest || T.site))){ T0 = {start: T.start, to: T.dest || T.site};
    if (T.kind === 'move' && T.dest === 'hall') home.push({d, from: T.from, why: cut(T.why), camp: !!C, h: (T.end - T.start)/Re.HOUR});
    else if (C && !Ba.nearCamp(g, C, T.dest || T.site)){ const k = cut(T.why); leaves[k] = (leaves[k] || 0) + 1; }
    if (T.kind === 'contract'){ runs++; if (C && Ba.nearCamp(g, C, T.site)) campRuns++; } }
  if (T && T.phase === 'home'){ if (String(T.place).startsWith('camp:')) atCamp++; if ((T.place || 'hall') === 'hall') atHall++; } else if (T && T.phase === 'out') road++;
  if (C && (!C0 || C0.at !== C.at)){ C0 = {at: C.at, place: C.place, by: C.by, d}; camps.push(C0); }
  if (!C && C0 && !C0.end){ C0.end = d; C0.days = Math.round((g.clock - C0.at)/Re.DAY*10)/10; C0.why = (g.realm.lastCamp || {}).why; } else if (C && C0){ C0.runs = C.runs || 0; C0.days = Math.round((g.clock - C.at)/Re.DAY*10)/10; }
  const top = Math.max(...founders.map(n => (g.heroes[n] || {}).lv || 1)); for (const L of [20, 30, 40, 50]) if (top >= L && at['lv' + L] == null) at['lv' + L] = d;
  for (const r of ['D', 'C', 'B']) if (at['rank' + r] == null && Re.rankIndex(g.realm.rank) >= Re.rankIndex(r)) at['rank' + r] = d;
  for (const n of [300, 500, 600]) if (at['renown' + n] == null && d >= n) at['renown' + n] = Math.round(g.realm.renown || 0); }
const top = L => Object.entries(L.reduce((a, x) => (a[x] = (a[x] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1]);
const span = camps.reduce((a, c) => a + (c.days || 0), 0);
console.log(JSON.stringify({seed, days: DAYS, ask: yes ? 'yes' : 'steward', at, end: {rank: g.realm.rank, renown: Math.round(g.realm.renown), lv: founders.map(n => (g.heroes[n] || {}).lv), gold: Math.round(g.gold)}, runs, campRuns, home: home.length, homeWithCamp: home.filter(h => h.camp).length, homeLate: home.filter(h => h.d > 300).length, share: {camp: +(atCamp/hrs).toFixed(3), hall: +(atHall/hrs).toFixed(3), road: +(road/hrs).toFixed(3)}, camps: camps.length, campDays: Math.round(span), avg: +(span/Math.max(1, camps.length)).toFixed(1)}));
console.log('home why', JSON.stringify(top(home.map(h => h.why + (h.camp ? ' [camp up]' : '')))));
console.log('left the camp\'s country for', JSON.stringify(Object.entries(leaves).sort((a, b) => b[1] - a[1]).slice(0, 14)));
console.log('packed', JSON.stringify(top(camps.map(c => c.why || 'still up'))));
console.log('camps', camps.map(c => `${c.place} d${c.d} ${c.days}d ${c.runs || 0} runs`).join('; '));
{ const S = await import('../src/sim/steward.js'), A = S.allBooks(g), r = o => JSON.stringify(Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, Math.round(v)]).filter(q => q[1]))); console.log('in', r(A.i), 'out', r(A.o));
  const V = ((g.realm.raids || {}).log || []); console.log('raids on the hall', V.length, 'held', V.filter(x => x.won || x.held).length); }
