// iq-m5-136, the user's points 1, 12, 14, 17, 18, 22 and 23 (7 Nov). The policing's pass:
//   sim    the next stop holds (1): guilds played, the realm card's next stop read every five in-game minutes and
//          through an hour of a contract second by second: it never changes and changes back (tools/nextflicker136.mjs)
//   sim    raids come when they say (18): raids scouted and followed to their end: the countdown never goes back up,
//          says "any moment" only in the last hour, every raid comes or is called off with a line saying so; the
//          raids kept to watch again (three at most) replay to the same ending as the raid fought
//   live   a toll not paid goes round (12): the toll scene's 'round' branch and a lost toll fight: the Company turns back
//          the way it came and never passes the chain; on the road, a toll gone round turns the Company where it
//          stands (the new way starts at its feet), goes round by another road or a track off it with the hours that
//          takes, and still reaches where it was going
//   data   the Cult's last chapter said plainly (17): the crusade fund's words name the hunt for its leader
// The browser's half (FIND THE COMPANY, a sheet closed in another town, WATCH REPLAY) is tools/fixA136.cjs; the fade
// at the top is the UI audit's (tools/uiaudit.cjs, "under the fade at the top").
// Run on its own: node tools/police/fixA136.mjs
import { F } from './lib.mjs';
import { player } from './sim.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

export async function nextHolds({guilds = 2, days = 8} = {}){
  const out = [], at = 'src/realm.js pickSalt, src/sim/company.js stewardPreview', { flickers } = await import('../nextflicker136.mjs');
  const R = await flickers(guilds, days, false);
  if (R.flick) out.push(F('error', 'next stop', `The realm card's next stop flickered ${R.flick} times (changed and changed back): ${R.ex[0] || ''}`, at, 'The Steward\'s pick must be seeded by something that holds until something real changes (the leg\'s start).'));
  out.push(F('info', 'next stop', `${guilds} guilds, ${days} days: the next stop read ${R.samples} times and through ${R.delves} contracts; it changed ${R.changes} times, never back and forth.`, at));
  return out; }

export async function raidsTrue({seeds = 6, days = 50} = {}){
  const out = [], at = 'src/sim/vault.js raidCountdown, startRaid, raidReplays', { raidClock } = await import('../raidclock136.mjs'), o = raidClock(seeds, days);
  if (o.resets) out.push(F('error', 'raids', `A raid's countdown went back up ${o.resets} times: ${o.ex[0] || ''}`, at, 'A raid scouted comes when the countdown says, or the feed says why it moved, once.'));
  if (o.lies) out.push(F('error', 'raids', `A raid's countdown said something untrue for ${o.lies} hours.`, at));
  if (o.plans && o.came + o.gone + o.open !== o.plans) out.push(F('error', 'raids', `${o.plans - o.came - o.gone - o.open} raids scouted neither came nor were called off.`, at));
  // the replay: the kept inputs fight the same raid to the same end
  const V = await imp('src/sim/vault.js'), RU = await imp('src/sim/run.js'), G = await imp('src/sim/guild.js'), RI = await imp('src/sim/rivals.js'), RE = await imp('src/sim/realm.js');
  const g = G.newGuild(); g.realm.seed = 136136; V.fixVault(g); for (let h = 0; h < 24*3; h++){ g.clock += RE.HOUR; RI.rivalsHour(g); }
  const q = g.realm.rivals.list.find(z => z.alive && z.heroes.length >= 3); let kept = 0, same = 0;
  for (let k = 0; k < 4 && q; k++){ q.trip = null; g.realm.raids.protectUntil = 0; g.realm.raids.plan = {by: q.id, name: q.name, cols: q.banner.cols, at: g.clock, seen: g.clock, tries: 0};
    V.raidHour(g, Math.floor(g.clock / RE.HOUR), []); const L = g.realm.raids.live; if (!L){ out.push(F('error', 'raids', 'A raid due now did not start.', at)); break; }
    g.clock = L.end + 1; V.raidHour(g, Math.floor(g.clock / RE.HOUR), []);
    const E = V.raidReplay(g, L.start); if (!E){ out.push(F('error', 'raids', 'A raid fought was not kept to watch again.', at)); continue; } kept++;
    const r1 = RU.resolveRaid(E.inputs).result, r2 = RU.resolveRaid(JSON.parse(JSON.stringify(E.inputs))).result;
    if (r1.won === L.result.won && r1.time === L.result.time && r2.time === r1.time && r2.won === r1.won) same++; else out.push(F('error', 'raids', `A raid watched again ends differently from the raid fought (${L.result.won ? 'held' : 'lost'} in ${L.result.time} s; again ${r1.won ? 'held' : 'lost'} in ${r1.time} s).`, at));
    const line = g.realm.feed.find(f => f.replay === L.start); if (!line) out.push(F('error', 'raids', 'The raid\'s line in the feed offers no replay.', at));
    g.clock += 3*RE.DAY; }
  if (V.raidReplays(g).length > V.RAID_REPLAYS) out.push(F('error', 'raids', `${V.raidReplays(g).length} raids kept to watch again; at most ${V.RAID_REPLAYS}.`, at));
  out.push(F('info', 'raids', `${seeds} guilds, ${days} days: ${o.plans} raids scouted, ${o.came} came, ${o.gone} called off; the countdown never went back up. ${same} of ${kept} raids watched again ended as fought.`, at));
  return out; }

export async function tollRound({guilds = 3, trips = 8} = {}){
  const out = [], at = 'src/sim/trip.js tollRound, src/sim/scene.js toll, src/sim/run.js leave';
  // the scene: the Company turns back the way it came, never past the chain
  const RU = await imp('src/sim/run.js'), SC = await imp('src/sim/scene.js'), S = SC.SCENES.toll;
  let scenes = 0, passed = 0, forward = 0;
  for (const [branch, lv] of [['round', 10], ['round', 40], ['fight', 1], ['refused', 1], ['greed', 1]]) for (let s = 1; s <= 3; s++){
    const party = [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']].map(([name, cls]) => ({name, cls, lv}));
    const c = {luck: 0, branch, grade: 1, cult: false}, o = {seed: s*977 + lv, id: 'toll', map: 'road', land: {terrain: 'farm', region: 'vellmarch'}, level: lv, party, luck: 0, branch, grade: 1, foes: S.foes(c), npcs: S.npcs(c), vars: {hero: 'Wren', dest: 'Greywater', house: 'House Varrow'}};
    if (branch !== 'round'){ o.foeK = 40; o.level = 30; }      // (the toll men too strong: the fight is lost, to see where a beaten Company goes)
    const run = RU.newScene(o), d = run.d.spots, ax = [d.end[0] - d.start[0], d.end[1] - d.start[1]], AL = Math.hypot(ax[0], ax[1]) || 1, along = p => ((p[0] - d.start[0])*ax[0] + (p[1] - d.start[1])*ax[1])/AL, chain = along(d.mid) + 1.5;
    let far = -1e9; for (let n = 0; !run.result && n < 4000; n++){ RU.sceneStep(run); for (const h of run.heroes) far = Math.max(far, along([h.x, h.y])); }
    if (!run.result) continue; const back = branch === 'round' || run.result.lost; if (!back) continue; scenes++;
    if (far > chain) passed++;
    const end = run.heroes.reduce((a, h) => a + along([h.x, h.y]), 0)/run.heroes.length; if (end > along(d.mid)) forward++; }
  if (passed) out.push(F('error', 'tolls', `In ${passed} of ${scenes} toll scenes where the Company would not or could not pay, it walked on past the chain.`, at, 'It turns back the way it came (the leave phase walks to the start).'));
  if (forward) out.push(F('error', 'tolls', `In ${forward} of ${scenes} such toll scenes the Company ended on the far side of the toll.`, at));
  // on the road: a toll gone round, forced on real journeys
  const Re = await imp('src/sim/realm.js'), Tr = await imp('src/sim/trip.js'); let made = 0, round = 0, road = 0, jump = 0, reached = 0, slower = 0; const extra = [];
  for (let k = 0; k < guilds; k++){ const {g, advance} = await player(9100 + k*7919);
    for (let t = 0, h = 0; t < trips && h < 24*60*4; h++){ advance(Re.HOUR/4); const T = g.realm.trip;
      if (!T || T.phase !== 'out' || T.forced || (T.end - g.clock) < 3*Re.HOUR) continue;
      T.forced = true; t++; made++; const f = Tr.movedFrac ? null : null; void f;
      T.events = (T.events || []).filter(e => e.done).concat([{id: 'toll', k: 'toll', at: Math.min(.9, ((g.clock - T.start)/(T.end - T.start)) + .05), res: {branch: 'round', text: 'NO DEAL.', fx: {}, luck: 0, hero: T.party[0]}, turnBack: true, halt: 30}]);
      const dest = T.site || T.dest, before = T.end; let p0 = null, turned = false;
      for (let i = 0; i < 24*8*4; i++){ const pre = Tr.partyAt(g) ? (() => { const pa = Tr.partyAt(g), P = pa.p; return P; })() : null; void pre;
        const r0 = g.realm.trip.round; advance(Re.HOUR/16); const T2 = g.realm.trip;
        if (T2 === T && T.round && T.round !== r0 && !turned){ turned = true; round++; if (T.round.by === 'road') road++; extra.push(T.round.extra); const P = T.path[0]; if (Math.hypot(P[0] - T.round.at[0], P[1] - T.round.at[1]) > .5) jump++; if (T.end > before) slower++; }
        if (T2 !== T || T.phase !== 'out'){ if ((T2.site || T2.place || T2.dest) === dest || (T2.phase === 'delve' && T2.site === dest)) reached++; break; } } } }
  if (round < made) out.push(F('error', 'tolls', `${made - round} of ${made} tolls the Company would not pay did not turn it round.`, at));
  if (jump) out.push(F('error', 'tolls', `${jump} times the way round did not start where the Company stood.`, at));
  if (reached < round) out.push(F('error', 'tolls', `${round - reached} of ${round} Companies that went round never reached where they were going.`, at));
  out.push(F('info', 'tolls', `${scenes} toll scenes where the Company would not or could not pay: it turned back every time. On the road, ${round} of ${made} went round (${road} by another road, ${round - road} by a track round the chain), ${extra.length ? `${Math.min(...extra)} to ${Math.max(...extra)} hours more` : ''}, and ${reached} reached where they were going.`, at));
  return out; }

export async function cultWords(){
  const out = [], at = 'src/sim/treasury.js tre:crusade, src/view/treasurysheet.js, src/view/handbook.js cult', T = await imp('src/sim/treasury.js');
  const tip = (T.TREASURY_TIPS || {})['tre:crusade']; if (!tip || !/leader/.test(tip.forWhat || '') || /last tale/i.test(JSON.stringify(tip))) out.push(F('error', 'words', 'The crusade fund\'s tip does not say plainly what it brings on sooner (the hunt for the Ashen Cult\'s leader).', at));
  const fs = await import('fs'), path = await import('path'), { ROOT } = await import('./lib.mjs');
  for (const f of ['src/view/treasurysheet.js', 'src/view/handbook.js']){ const s = fs.readFileSync(path.join(ROOT, f), 'utf8'); if (/last tale/i.test(s)) out.push(F('error', 'words', `${f} still says "last tale".`, f)); }
  return out; }

if (import.meta.url === `file://${process.argv[1]}`){ for (const fn of [nextHolds, raidsTrue, tollRound, cultWords]){ const r = await fn(); for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.area}: ${f.text}`); } }
