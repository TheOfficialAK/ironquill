/* Where the main story's time goes on the long road (iq-m5-272): the long road of tools/epicroad219.mjs (no input, the
   Charter's calls), and a line each time the story's step changes or every [every] days: the act and step's kind and
   place, the day it came up, the guild's rank, renown and the Company's level, and why a dungeon step waits (realm.js
   blocked: not charted, the rank it needs, the Map Room's reach). Ends with each act's days and the rank-ups' days.
     node tools/storyroad272.mjs [days] [seed] [with|without] [every]
   No step's words are printed, only kinds, places and reasons. */
import { road } from './epicroad219.mjs';
import { arcById, fixArcs } from '../src/sim/arcs.js';
import { siteById, blocked } from '../src/sim/realm.js';
import { fixCompany } from '../src/sim/company.js';
const [days, seed, mode, every] = process.argv.slice(2), EV = +every || 250;
let last = '', rank = null; const acts = {}, ranks = [];
road({days: +days || 2500, seed: +seed || 4100, epics: mode === 'with', block: 1e9, onDay(g, d){
  const A = fixArcs(g), m = fixCompany(g).members, lv = Math.round(m.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/Math.max(1, m.length));
  if (g.realm.rank !== rank){ rank = g.realm.rank; ranks.push(`${rank} day ${d}`); }
  for (const k of [1, 2, 3, 4, 5]){ const id = 'main' + k, X = acts[id] || (acts[id] = {}); if (A.on[id] && X.from == null) X.from = d; if (A.done[id] && X.to == null) X.to = d; }
  const parts = Object.keys(A.on).filter(id => arcById(id).kind === 'main').map(id => { const st = A.on[id], s = arcById(id).steps[st.step], S = s.site && siteById(s.site), why = S ? blocked(g, S) : null;
    return `${id} step ${st.step + 1} ${s.k} ${s.site || s.place || s.region || s.rank || s.epic || ''} (since day ${st.since})${why ? ' waits: ' + why : ''}`; });
  const key = parts.join(' | ') + (A.ask ? ' | a turning point waits' : '');
  if (key !== last || d % EV === 0){ console.log(`day ${d}: level ${lv}, rank ${g.realm.rank}, renown ${Math.round(g.realm.renown || 0).toLocaleString('en')}: ${key || 'between acts'}`); last = key; } }});
console.log('acts: ' + Object.entries(acts).filter(([, X]) => X.from != null).map(([id, X]) => `${id} days ${X.from} to ${X.to != null ? X.to : 'open'}`).join('; '));
console.log('ranks: ' + ranks.join(', '));
