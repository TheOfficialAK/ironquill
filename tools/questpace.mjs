// The story's pace and the quests worked (iq-m5-111, the quest rework; the user, 3 Nov: "no need to push the story too
// fast if possible. however the algo decides that"): plays guilds for days as the game plays them while you are away,
// with nobody touching the log, and prints by day block how far the main story has gone (acts done), side tales done,
// town quests done, lapsed and taken up, and the share of the Company's stays that were quest errands. Used before and
// after a change to the Steward's handling of quests: the story must not come sooner.
// Usage: node tools/questpace.mjs [guilds=4] [days=120] [block=20]
import { player } from './police/sim.mjs';
const GUILDS = +(process.argv[2] || 4), DAYS = +(process.argv[3] || 120), BLOCK = +(process.argv[4] || 20);
const RE = await import('../src/sim/realm.js'), A = await import('../src/sim/arcs.js');
const rows = {};
if (process.env.PACE === '0'){ const AR = await import('../src/sim/arcs.js'); Object.assign(AR.STORY_PACE, {first: 0, gap: 0, side: 0}); }      // (PACE=0: the story without the Steward's pace, for comparison)
if (process.env.LATER === '0'){ const LF = await import('../src/sim/life.js'); LF.QL_TUNE.later = false; }      // (LATER=0: the Steward takes up offers only as they are asked, as before iq-m5-111, for comparison)
const add = (b, k, v) => { const r = rows[b] || (rows[b] = {}); r[k] = (r[k] || 0) + v; };
const acts = [], per = [];
for (let k = 0; k < GUILDS; k++){
  const {g, advance} = await player(4100 + k*1100); let lastStay = null; const firstAct = {}, rankDay = {};
  for (let h = 0; h < DAYS*24; h++){ advance(RE.HOUR); const day = Math.floor(h/24), b = Math.floor(day/BLOCK)*BLOCK;      // (days since the guild began)
    const L = g.life; if (L && L.place && L.since !== lastStay){ lastStay = L.since; add(b, 'stays', 1); if ((L.purpose || {}).k === 'quest') add(b, 'questStays', 1); }
    if (h % 24 === 23 && rankDay[g.realm.rank] == null) rankDay[g.realm.rank] = day;
    if (h % 24 === 23){ const AR = g.arcs || {done: {}, on: {}}; const mainDone = Object.keys(AR.done).filter(id => /^main/.test(id)).length;
      for (const [id, st] of Object.entries(AR.on)) if (/^main/.test(id) && st.step > 0 && firstAct[id + ':' + st.step] == null) firstAct[id + ':' + st.step] = day;
      for (const id of Object.keys(AR.done)) if (firstAct[id] == null){  firstAct[id] = day; add(b, /^main/.test(id) ? 'actsDone' : 'talesDone', 1); }
      if (day % BLOCK === BLOCK - 1){ add(b, 'mainSum', mainDone); add(b, 'lv', Math.round(((g.company || {}).members || []).reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0) / Math.max(1, ((g.company || {}).members || []).length))); }
    }
  }
  for (const q of (g.life || {}).quests || []) add('all', 'tq_' + q.state, 1);
  add('all', 'qd', (((g.realm || {}).qd || {}).list || []).length); add('all', 'contracts', g.contracts || 0);
  acts.push(Object.entries(firstAct).filter(([id]) => /^main/.test(id)).map(([id, d]) => `${id}@${d}`).join(' '));      // (mainN:k: the day the story reached step k of act N; mainN: the act done)
  add('all', 'rank_' + g.realm.rank, 1); add('all', 'renown', Math.round(g.realm.renown || 0)); per.push(`g${k}: renown ${Math.round(g.realm.renown || 0)}, rank ${g.realm.rank} (${Object.entries(rankDay).map(([k, d]) => k + '@' + d).join(' ')}), level ${Math.round(((g.company || {}).members || []).reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0) / Math.max(1, ((g.company || {}).members || []).length))}`);
}
console.log(`${GUILDS} guilds, ${DAYS} days (seeds 4100 + k*1100)`);
console.log('days    acts done  tales done  avg acts done (end)  avg level  stays  quest stays');
for (const [b, r] of Object.entries(rows)){ if (b === 'all') continue;
  console.log(`${String(b).padStart(4)}+   ${String(r.actsDone || 0).padStart(5)}      ${String(r.talesDone || 0).padStart(5)}      ${((r.mainSum || 0)/GUILDS).toFixed(2).padStart(8)}         ${((r.lv || 0)/GUILDS).toFixed(1).padStart(6)}   ${String(r.stays || 0).padStart(5)}  ${String(r.questStays || 0).padStart(5)}`); }
console.log('main acts by guild:', acts.map((a, i) => `g${i}: ${a || 'none'}`).join(' | '));
console.log('by guild:', per.join(' | '));
console.log('end:', JSON.stringify(rows.all));
