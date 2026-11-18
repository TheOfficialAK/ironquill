// Quests in hand (iq-m5-317b; the user, 18 Nov: the quest book showed nothing PURSUING or IN HAND, yet ACCEPT said the
// Company's hands were full: the legends it was looking into counted against the limit and were never listed).
//   data   the limit by rank (4 at F and E, 6 at D and C, 8 at B, 10 at A and S) from one function; no hard-coded count of
//          open quests left in the quest code; the tips carry a HOW; a quest that can no longer be finished lapses with
//          its reason, and a legend held away from its place goes back among the LEGENDS (tidyQuests)
//   sim    guilds played for weeks: every open quest the guild holds is in the book under PURSUING or IN HAND, the count
//          the limit uses is the book's, and the refusal to take up more agrees with what the book shows
// The canary: a book that leaves out the legends (the bug of 18 Nov) must be caught (canary()).
// Run on its own: node tools/police/quests317b.mjs
import { F } from './lib.mjs';
import { readFileSync } from 'node:fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const src = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const WANT = {F: 4, E: 4, D: 6, C: 6, B: 8, A: 10, S: 10};

export async function data(){
  const out = [], LF = await imp('src/sim/life.js'), QL = await imp('src/sim/questlog.js'), TP = await imp('src/view/tips.js');
  for (const [r, n] of Object.entries(WANT)){ const got = LF.questCap({realm: {rank: r}}); if (got !== n) out.push(F('error', 'logic', `At rank ${r} the Company holds ${got} town quests, not ${n}.`, 'src/sim/life.js questCap')); }
  for (const p of ['src/sim/life.js', 'src/sim/questlog.js']){ const s = src(p);
    if (/state === 'open'\)\.length >= (\d|QL_TUNE)/.test(s) || /open\.length >= \d/.test(s)) out.push(F('error', 'logic', 'A count of open quests against a fixed number is left in the quest code: use questsFull.', p)); }
  for (const k of ['legendQuest', 'questAccept', 'questGroup:inhand']){ const t = TP.tipOf(k); if (!t || !t.what || !t.how) out.push(F('error', 'language', `The tip '${k}' is missing or has no HOW.`, 'src/view/tips.js')); }
  // tidyQuests on a guild played a few days: an open quest whose place is gone lapses with its reason; a legend held away
  // from its place leaves the book and its LEGENDS record is heard again
  const { player } = await imp('tools/police/sim.mjs'), RE = await imp('src/sim/realm.js'), {g, advance} = await player(9311);
  for (let h = 0; h < 24*4; h++) advance(RE.HOUR);
  const L = LF.fixLife(g), H = RE.dayNo(g)*24, here = L.place;
  L.quests.push({id: 9001, kind: 'letter', name: 'A Gone Errand', giver: null, place: 'nowhere_gone', steps: [{k: 'visit', place: 'nowhere_gone'}], step: 0, state: 'open', start: H, until: H + 240});
  const away = here === 'saltmere' ? 'highmoor' : 'saltmere';
  L.legends = L.legends || {}; L.legends.zz_test = {state: 'looking', place: away};
  L.quests.push({id: 9002, kind: 'legend', legend: 'zz_test', name: 'A Test Legend', giver: null, place: away, steps: [{k: 'legend', id: 'zz_test', place: away}], step: 0, state: 'open', start: H, until: H + 960});
  LF.tidyQuests(g);
  const gone = L.quests.find(q => q.id === 9001);
  if (!gone || gone.state !== 'lapsed' || !gone.why) out.push(F('error', 'logic', 'An open quest whose place is gone did not lapse with its reason.', 'src/sim/life.js tidyQuests'));
  if (L.quests.some(q => q.id === 9002)) out.push(F('error', 'logic', 'A legend held away from its place stayed open.', 'src/sim/life.js tidyQuests'));
  if (L.legends.zz_test.state !== 'heard') out.push(F('error', 'logic', 'A legend let go did not go back among the LEGENDS as heard.', 'src/sim/life.js tidyQuests'));
  delete L.legends.zz_test;
  for (const f of QL.heldFaults(g)) out.push(F('error', 'logic', f.text, 'src/sim/questlog.js'));
  return out;
}
export async function sim(o){
  const out = [], days = (o && o.days) || 40, guilds = (o && o.guilds) || 2, { player } = await imp('tools/police/sim.mjs'), RE = await imp('src/sim/realm.js'), QL = await imp('src/sim/questlog.js'), LF = await imp('src/sim/life.js');
  const seen = new Set(); let checks = 0, maxHeld = 0;
  for (let k = 0; k < guilds; k++){ const {g, advance} = await player(5100 + k*7919);
    for (let h = 0; h < days*24; h++){ advance(RE.HOUR); if (h % 6) continue; checks++;
      const log = QL.questLog(g), held = LF.heldQuests(g).length; maxHeld = Math.max(maxHeld, held);
      for (const f of QL.heldFaults(g, log)){ const key = f.k + f.text.replace(/\d+/g, '#'); if (seen.has(key)) continue; seen.add(key); out.push(F('error', 'logic', `guild ${k}, day ${RE.dayNo(g)}: ${f.text}`, 'src/sim/questlog.js questLog')); }
      const listed = QL.bookInHand(g, log).length, offer = log.find(e => e.state === 'offered' && e.src === 'life');
      if (offer && LF.questsFull(g) !== (listed >= LF.questCap(g))){ out.push(F('error', 'logic', `guild ${k}, day ${RE.dayNo(g)}: the limit says ${LF.questsFull(g) ? 'full' : 'room'} with ${listed} in the book.`, 'src/sim/life.js questsFull')); } } }
  if (!checks) out.push(F('error', 'logic', 'quests in hand: no guild was played (setup failed).', 'tools/police/quests317b.mjs'));
  return out;
}
/* a book that leaves out the legends (the bug of 18 Nov) must be caught */
export async function canary(){
  const { player } = await imp('tools/police/sim.mjs'), RE = await imp('src/sim/realm.js'), QL = await imp('src/sim/questlog.js'), LF = await imp('src/sim/life.js');
  const {g, advance} = await player(9312); for (let h = 0; h < 24*2; h++) advance(RE.HOUR);
  const L = LF.fixLife(g), H = RE.dayNo(g)*24, place = L.place || 'town';
  L.quests.push({id: 9003, kind: 'legend', legend: 'zz_canary', name: 'A Canary Legend', giver: null, place, steps: [{k: 'legend', id: 'zz_canary', place}], step: 0, state: 'open', start: H, until: H + 960});
  const blind = QL.questLog(g).filter(e => !(e.src === 'life' && e.kind === 'A LOCAL LEGEND'));
  return QL.heldFaults(g, blind).length > 0;
}
if (import.meta.url === `file://${process.argv[1]}`){ const fs = [...await data(), ...await sim({guilds: 2, days: +(process.argv[2] || 40)})]; for (const x of fs) console.log(x.level || x.sev || '', x.msg || x.text || JSON.stringify(x)); console.log('canary caught:', await canary()); console.log(fs.length ? `${fs.length} faults` : 'quests in hand hold'); }
