// Two saves, rolling (iq-m5-223; the user, 11 Nov: "a new game button small one, below the continue, that wipes, we will
// have a rolling 2 game save (the current, and 1 other)"). src/sim/twosaves.js swapSaves driven against fake stores (the
// device's local storage and IndexedDB, the cloud's two lanes), with every failure it can meet: NEW GAME keeps exactly two
// guilds, never loses one, and refuses without the two-second hold; SWITCH swaps them and loses neither; a swap cut short
// is finished or undone at the next launch (finishSwap); a contract under way and the time it was put aside travel with
// the guild. Static: the start page shows the buttons only when ready and never NEW GAME on a new guild's BEGIN, the
// cloud's swap is one batch, and nothing is saved while the swap is under way.
import { F, read } from './lib.mjs';
import { swapSaves, finishSwap, payloadOf, recordOf, TWO, saveSummary, askWords } from '../../src/sim/twosaves.js';
import { fixGuild } from '../../src/sim/guild.js';

function world(o = {}){
  let n = 0; const mk = (name, extra) => { const g = fixGuild(null); g.name = name; g.gold = 1000 + (n++); Object.assign(g, extra || {}); return g; };
  const A = mk('Alpha', {at: 1000, wipe: 'w-a'}), B = mk('Beta', {at: 500});
  const snapA = {seed: 77, ticks: 1200, ropts: {grade: 2}, site: 'palewatch', speed: 1, at: 1000, know: {k: 1}, growth: {}, guildStart: null, baseV: 4, baseSeed: 77};
  const recB = {guild: JSON.stringify(B), run: JSON.stringify({seed: null, ticks: 0}), know: {b: 1}, growth: {}, heard: ['x'], at: 500, summary: saveSummary(B, 500)};
  A.other = recB.summary;
  const S = {local: {guild: JSON.stringify(A), run: JSON.stringify(snapA), know: {a: 1}, growth: {}, heard: ['y']}, idb: {other: o.noDevOther ? null : recB}, cloud: {run: payloadOf({...recordOfLocal({guild: JSON.stringify(A), run: JSON.stringify(snapA), know: {a: 1}, growth: {}, heard: ['y']}, 1000)}), run_previous: o.noCloudOther ? null : payloadOf(recB), v: 4}};
  let ids = 0;
  const io = {cloudOn: o.cloudOn !== false, cloudReady: o.cloudReady !== false, cloudState: o.cloudState, now: () => 2000,
    current: now => { const L = S.local, g = JSON.parse(L.guild); g.at = now; return {guild: JSON.stringify(g), run: L.run, know: L.know, growth: L.growth, heard: L.heard, at: now, summary: saveSummary(g, now)}; },
    other: async () => S.idb.other || null, cloudOther: async () => recordOf(S.cloud.run_previous),
    keepLocal: async map => { if (o.failLocal && map.pending) return false; for (const [k, v] of Object.entries(map)){ if (v === undefined) continue; if (v === null) delete S.idb[k]; else S.idb[k] = JSON.parse(JSON.stringify(v)); } return true; },
    keepCloud: async (R, P) => { if (o.failCloud) return 0; S.cloud.v++; S.cloud.run = JSON.parse(JSON.stringify(R)); S.cloud.run_previous = JSON.parse(JSON.stringify(P)); return S.cloud.v; },
    writeCurrent: (rec, v) => { if (o.failWrite) return false; S.local = {guild: rec.guild, run: rec.run, know: rec.know, growth: rec.growth, heard: rec.heard, baseV: v}; return true; },
    newId: () => 'ng-t' + (++ids)};
  return {S, io, A, B};
}
function recordOfLocal(L, at){ return {guild: L.guild, run: L.run, know: L.know, growth: L.growth, heard: L.heard, at, summary: saveSummary(JSON.parse(L.guild), at)}; }
const nameOf = s => { try { return JSON.parse(typeof s === 'string' ? s : JSON.stringify(s)).name; } catch (e) { return null; } };
/* the distinct guilds the stores hold once a swap has settled: in play and kept aside, on the device and in the cloud */
function held(S){ const dev = [nameOf(S.local.guild), S.idb.other ? nameOf(S.idb.other.guild) : null], cl = [S.cloud.run && S.cloud.run.guild && S.cloud.run.guild.name, S.cloud.run_previous && S.cloud.run_previous.guild && S.cloud.run_previous.guild.name];
  return {dev, cl, all: new Set([...dev, ...cl].filter(Boolean))}; }
const same = (S, S0) => JSON.stringify(S) === S0;

export async function sim(){
  const out = [], bad = (t, f) => out.push(F('error', 'two saves', t, 'src/sim/twosaves.js', f || 'Nothing may change without the hold, and nothing may be lost.'));
  // the refusal says why as it is (iq-m5-279: it said "connect to the internet" while online and the account was still being read)
  for (const st of ['reading', 'signedout', 'question', 'error', 'offline']){ const {io} = world({cloudReady: false, cloudState: st}), r = await swapSaves('new', {held: 2.1}, io);
    if (r.ok) bad(`NEW went through with the cloud ${st}.`); else if ((st !== 'offline') === /internet/i.test(r.why)) bad(`With the cloud ${st} the refusal reads: ${r.why}`); }
  // refused without the hold, or held too briefly, or offline: nothing changes
  for (const [why, proof, o] of [['no hold', null, {}], ['a short hold', {held: TWO.hold - .3}, {}], ['the cloud not ready', {held: 2.1}, {cloudReady: false}], ['signed out', {held: 2.1}, {cloudReady: false, cloudState: 'signedout'}], ['offline', {held: 2.1}, {cloudReady: false, cloudState: 'offline'}], ['the device could not keep it', {held: 2.1}, {failLocal: true}], ['the cloud could not keep it', {held: 2.1}, {failCloud: true}]]){
    for (const kind of ['new', 'switch']){ const {S, io} = world(o), S0 = JSON.stringify(S), r = await swapSaves(kind, proof, io);
      if (r.ok) bad(`${kind.toUpperCase()} went through with ${why}.`);
      if (!r.why) bad(`${kind.toUpperCase()} refused with ${why} but said nothing.`);
      if (!same(S, S0)) bad(`${kind.toUpperCase()} with ${why} changed the saves.`);
      if (S.idb.pending) bad(`${kind.toUpperCase()} with ${why} left a swap staged on the device.`); } }
  // NEW GAME with a guild kept aside: refused without the second confirmation; with none kept aside, one hold is enough
  { const {S, io} = world(), S0 = JSON.stringify(S), r = await swapSaves('new', {held: 2.5}, io);
    if (r.ok || !same(S, S0) || !/second/.test(r.why || '')) bad('NEW GAME wiped the guild kept aside without the second confirmation.');
    const W = world(); const g = JSON.parse(W.S.local.guild); delete g.other; W.S.local.guild = JSON.stringify(g); W.S.idb = {}; W.S.cloud.run_previous = null;
    const r2 = await swapSaves('new', {held: 2.1}, W.io); if (!r2.ok) bad(`NEW GAME with nothing kept aside asked for a second confirmation: ${r2.why}`); }
  // the card says what is wiped and what moves
  { const A = askWords('new', {name: 'Alpha', rank: 'C', day: 9, heroes: 5, gold: 10}, {name: 'Beta', rank: 'D', day: 3}), N = askWords('new', {name: 'Alpha', rank: 'C', day: 9, heroes: 5, gold: 10}, null), W2 = askWords('new', {name: 'Alpha'}, {name: 'Beta', rank: 'D', day: 3}, true);
    if (!/Wiped for good: Beta/.test(A.lines.join(' ')) || !/switch to it first/.test(A.lines.join(' ')) || !/Moves to the previous slot: Alpha/.test(A.lines.join(' '))) bad('NEW GAME\'s card does not say which guild is wiped for good and which moves to the previous slot.', 'askWords');
    if (!/Nothing is wiped/.test(N.lines.join(' '))) bad('NEW GAME\'s card does not say nothing is wiped when no guild is kept aside.', 'askWords');
    if (!/WIPE BETA FOR GOOD/.test(W2.title)) bad('The second confirmation does not name the guild wiped.', 'askWords'); }
  // NEW GAME: the guild in play becomes the previous one, the older previous one is gone, a new guild from zero in play
  { const {S, io} = world(), r = await swapSaves('new', {held: 2.05, wipe: true}, io), H = held(S);
    if (!r.ok) bad(`NEW GAME did not go through: ${r.why}`);
    if (H.all.size !== TWO.keep) bad(`After NEW GAME the stores hold ${H.all.size} guilds (${[...H.all].join(', ')}), not two.`);
    if (H.dev[1] !== 'Alpha' || H.cl[1] !== 'Alpha') bad('After NEW GAME the guild put aside is not the previous one on both the device and the cloud.');
    if (H.all.has('Beta')) bad('After NEW GAME the older previous guild is still kept: only two are kept.');
    const g = JSON.parse(S.local.guild); if (!g.wipe || g.wipe === 'w-a') bad('The new guild carries no new wipe id: another device would ask which save to keep.');
    if (!g.other || g.other.name !== 'Alpha') bad('The new guild does not name the guild put aside (its SWITCH line).');
    if ((g.realm && g.realm.rank) !== 'F' || (g.contracts || 0) > 0) bad('The new guild does not start from zero.');
    if (S.cloud.run.guild.wipe !== g.wipe) bad('The cloud\'s guild is not the new one.');
    if (S.idb.pending) bad('NEW GAME left a swap staged on the device.');
    if (S.local.baseV !== S.cloud.v) bad('The new guild\'s base is not the cloud\'s version: the next launch would ask which to keep.'); }
  // SWITCH: the two swap, neither lost; then SWITCH again brings the first back, with its contract and the time it was put aside
  for (const o of [{}, {noDevOther: true}, {noCloudOther: true}, {cloudOn: false}]){
    const {S, io} = world(o); if (o.cloudOn === false){ S.cloud.run_previous = null; }
    const r = await swapSaves('switch', {held: 2.2}, io), H = held(S), tag = JSON.stringify(o);
    if (!r.ok){ bad(`SWITCH ${tag} did not go through: ${r.why}`); continue; }
    if (H.dev[0] !== 'Beta' || H.dev[1] !== 'Alpha') bad(`SWITCH ${tag}: the device holds ${H.dev.join(' and ')}, not Beta in play and Alpha kept.`);
    if (o.cloudOn !== false && (H.cl[0] !== 'Beta' || H.cl[1] !== 'Alpha')) bad(`SWITCH ${tag}: the cloud holds ${H.cl.join(' and ')}.`);
    if (H.all.size !== 2) bad(`SWITCH ${tag}: ${H.all.size} guilds kept, not two.`);
    if (JSON.stringify(S.local.know) !== '{"b":1}' || S.local.heard[0] !== 'x') bad(`SWITCH ${tag}: the previous guild's lessons and talk heard did not come back with it.`);
    const r2 = await swapSaves('switch', {held: 2.2}, io), H2 = held(S), sn = JSON.parse(S.local.run), g = JSON.parse(S.local.guild);
    if (!r2.ok || H2.dev[0] !== 'Alpha' || H2.dev[1] !== 'Beta') bad(`SWITCH back ${tag}: ${r2.why || H2.dev.join(' and ')}.`);
    if (sn.seed !== 77 || sn.ticks !== 1200 || !sn.ropts) bad(`SWITCH back ${tag}: the contract under way did not travel with the guild (resumeRun picks it up from its seed and ticks).`);
    if (g.at !== 2000) bad(`SWITCH back ${tag}: the guild's time away does not count from when it was put aside.`); }
  // a swap cut short, at the next launch
  { const P = {cur: {guild: '{"name":"Alpha"}'}, target: {guild: '{"name":"Beta"}'}, id: 'ng-x'};
    const a = finishSwap(P, 'ng-x', true), b = finishSwap(P, 'w-a', true), c = finishSwap(P, null, false);
    if (!a || !a.other || !a.drop) bad('A swap that went through but was cut short does not keep the guild put aside at the next launch.', 'finishSwap');
    if (!b || b.other || !b.drop) bad('A swap that never went through is not undone at the next launch.', 'finishSwap');
    if (!c || !c.restore) bad('A swap cut short with the device\'s guild lost does not bring back the guild being swapped in.', 'finishSwap'); }
  return out;
}
export function statics(){
  const out = [], sp = read('src/view/startpage.js'), mn = read('src/main.js'), cl = read('src/net/cloud.js');
  const bad = (t, w) => out.push(F('error', 'two saves', t, w));
  if (!/if \(sv && !I\.fresh\)\{ quiet\(g, W\/2, sy, 'NEW GAME'/.test(sp)) bad('NEW GAME is not drawn only below CONTINUE and never on a new guild\'s BEGIN.', 'src/view/startpage.js card');
  if (!/else if \(ready\)\{ button\(g, W\/2, ly, I\.fresh \? 'BEGIN' : 'CONTINUE'/.test(sp)) bad('The two saves\' buttons are not kept to the ready card (never while loading).', 'src/view/startpage.js card');
  if (!/TWO\.hold/.test(sp) || !/holdDown/.test(mn)) bad('The confirming hold is not wired.', 'src/view/startpage.js holdStep');
  if (!/writeBatch[\s\S]{0,200}run_previous[\s\S]{0,120}'run'/.test(cl)) bad('The cloud\'s swap does not write both lanes in one batch.', 'src/net/cloud.js swapLanes');
  if (!/function saveGuild\(\)\{ if \(swapping\) return;/.test(mn) || !/function save\(\)\{ if \(paused \|\| swapping\) return;/.test(mn)) bad('The game may save over a swap under way.', 'src/main.js');
  if (!/holdPush/.test(cl)) bad('A cloud push may land over a swap under way.', 'src/net/cloud.js flush');
  return out;
}
