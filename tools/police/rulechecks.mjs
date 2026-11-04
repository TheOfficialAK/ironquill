// Standing rules held by a check (iq-m5-099; the user, 3 Nov: "every task needs to go through all the engines for a pass
// first"). Small checks for rules in CLAUDE.md that no other check held, each named in the rules ledger
// (tools/police/rules.mjs) with the engines that own it:
//   signed    data: the numbers the user signed off stay as signed (toll fights and side wings by Charter, the puzzles'
//             span, lieutenants' moves, the walls-down zoom, drilling's cap, the calendar's first year, the Trophy hall's
//             cap, the squads' shares, the Greywater materials' mark-up, the quest and transient dungeon caps, the escort's
//             mending, the rebuilt town's call, the core's reach, the ranks' thresholds, the end game's relic mark, the
//             dungeon camera, the camp clock)
//   shut      live: a town ticked headless with nobody followed: homes never open; any other building opens only for a
//             Company hero inside it, the followed hero, or the guild's own (buildings and town services, 1 and 2, 29 Oct)
//   clock     static: time waits while a decision card is up, and pause stops every scene (the 12 points, 2; the 24, 7)
//   crowd     static: the realm map's crowd budget (about four traveller groups by day, two by night, two rival parties)
//   modelids  static: no model identifiers written into the repo's files (the brief for every helper)
import path from 'path';
import fs from 'fs';
import { ROOT, F, read } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));

export async function signed(){
  const out = [], bad = (what, got, want, at, src) => out.push(F('error', 'signed off', `${what} is ${JSON.stringify(got)}, signed off as ${JSON.stringify(want)} (${src}).`, at, 'Change it only with the user\'s sign-off, and then here too.'));
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const EV = await imp('src/sim/events.js'), PZm = await imp('src/sim/puzzles.js'), MO = await imp('src/sim/monsters.js'), PE = await imp('src/sim/people.js'), CA = await imp('src/sim/calendar.js'),
    HA = await imp('src/sim/hall.js'), SQ = await imp('src/sim/squads.js'), ST = await imp('src/sim/steward.js'), QD = await imp('src/sim/questdungeons.js'), CH = await imp('src/sim/changes.js'),
    WK = await imp('src/sim/works.js'), GR = await imp('src/world/grow.js'), RE = await imp('src/sim/realm.js'), EN = await imp('src/sim/endgame.js');
  { const t = Object.fromEntries(Object.entries(EV.TOLL_FIGHT).map(([k, v]) => [k, v.p])); if (!eq(t, {Bold: .95, Steady: .5, Careful: .25})) bad('A toll turning to a fight (no deal)', t, {Bold: .95, Steady: .5, Careful: .25}, 'src/sim/events.js TOLL_FIGHT', 'round 9'); }
  if (!eq(PZm.PZ.wing, {Bold: .95, Steady: .85, Careful: .7})) bad('Side wings explored', PZm.PZ.wing, {Bold: .95, Steady: .85, Careful: .7}, 'src/sim/puzzles.js PZ.wing', 'round 9');
  if (PZm.PZ.span !== 16) bad('The puzzles\' span', PZm.PZ.span, 16, 'src/sim/puzzles.js PZ.span', 'round 9');
  if (PZm.perFloor(1, 0, 3) !== 1 || PZm.perFloor(2, 0, 3) !== 2) bad('Puzzles a floor at Grades I and II', [PZm.perFloor(1, 0, 3), PZm.perFloor(2, 0, 3)], [1, 2], 'src/sim/puzzles.js perFloor', 'round 9');
  if (MO.LT_HP !== .85) bad('Lieutenants\' moves from', MO.LT_HP, .85, 'src/sim/monsters.js LT_HP', 'round 9');
  if (PE.DRILL.cap !== 24) bad('Drilling\'s cap', PE.DRILL.cap, 24, 'src/sim/people.js DRILL.cap', 'answers 30 Oct');
  if (CA.FIRST_YEAR !== 1137) bad('The realm\'s first year', CA.FIRST_YEAR, 1137, 'src/sim/calendar.js FIRST_YEAR', 'round 7: never Year 1');
  { const names = CA.MONTHS.map(m => m.name || m), want = ['Thawmoot', 'Seedtide', 'Blossomtide', 'Highsun', 'Haysel', 'Reaping', 'Leaffall', 'Mistmoon', 'Hearthfall', 'Frostmoot', 'Deepwinter', 'Candlemark'];
    if (!eq(names, want)) bad('The months', names, want, 'src/sim/calendar.js MONTHS', 'round 7'); }
  if (HA.TROPHY_CAP !== .25) bad('The Trophy hall\'s cap', HA.TROPHY_CAP, .25, 'src/sim/hall.js TROPHY_CAP', 'round 1');
  if (!eq(SQ.SQ_TUNE, {share: .1, renown: .25})) bad('The squads\' gold and renown shares', SQ.SQ_TUNE, {share: .1, renown: .25}, 'src/sim/squads.js SQ_TUNE', '28 Oct feedback; look and pace');
  { const w = {scrap: 10, dust: 25, essence: 60, ember: 150}, k = Object.entries(ST.MAT_PRICE).map(([m, p]) => p / w[m]); if (k.some(x => Math.abs(x - 2.5) > .13)) bad('The Greywater materials\' mark-up', k, [2.5, 2.5, 2.5, 2.5], 'src/sim/steward.js MAT_PRICE', 'materials and salvage, 28 Oct'); }
  if (QD.QD_TUNE.cap !== 3 || QD.QD_TUNE.mend !== 2) bad('Town quest dungeons at once, and an escort\'s mending days', [QD.QD_TUNE.cap, QD.QD_TUNE.mend], [3, 2], 'src/sim/questdungeons.js QD_TUNE', 'round 10');
  if (CH.TRANSIENT.cap !== 7) bad('Transient dungeons at once', CH.TRANSIENT.cap, 7, 'src/sim/changes.js TRANSIENT.cap', 'round 8 and 10');
  if (WK.REBUILD_CALL.reach !== 6) bad('The rebuilt town\'s call (hours)', WK.REBUILD_CALL.reach, 6, 'src/sim/works.js REBUILD_CALL.reach', 'round 8');
  if (GR.GROW.core.port !== 70 || GR.GROW.core.mining !== 60) bad('The core\'s reach (port, mining)', [GR.GROW.core.port, GR.GROW.core.mining], [70, 60], 'src/world/grow.js GROW.core', 'round 8');
  { const want = [['F', 0], ['E', 150], ['D', 2500], ['C', 15000], ['B', 60000], ['A', 200000], ['S', 600000]]; if (!eq(RE.RANKS, want)) bad('The ranks\' thresholds', RE.RANKS, want, 'src/sim/realm.js RANKS', 'M4 numbers, 28 Oct'); }
  { const r = (EN.EXTRA || {}).relics; if (!r || !/\bsix\b/i.test(r.text || '')) bad('The end game\'s relic mark', r && r.text, 'six relics', 'src/sim/endgame.js EXTRA.relics', 'answers 30 Oct'); }
  { const main = read('src/main.js'), z = main.match(/run:\s*\[[^\]]*?,\s*[^\],]+,\s*([.\d]+)\]/), cp = main.match(/const CAMP_PACE = ([\d.]+)/);
    if (!z || +z[1] !== .64) bad('The dungeon camera', z && +z[1], .64, 'src/main.js ZOOM.run', 'round 9');
    if (!cp || +cp[1] !== 4) bad('The camp clock', cp && +cp[1], 4, 'src/main.js CAMP_PACE', 'answers 30 Oct'); }
  { const HM = read('src/view/hallmap.js').match(/export const WHOLE_Z = ([\d.]+)/); if (!HM || +HM[1] !== .7) bad('The Quarter standing whole past zoom', HM && +HM[1], .7, 'src/view/hallmap.js WHOLE_Z', 'round 8'); }
  if (!out.length) out.push(F('info', 'signed off', 'Every signed-off number checked stands as the user signed it.', 'tools/police/rulechecks.mjs'));
  return out; }

/* a town ticked headless at noon with nobody followed (the World Builder's buildings rule) */
function seeded(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
export async function shut(o = {}){
  const out = [], at = 'src/view/citymap.js tick (openFor)', CM = await imp('src/view/citymap.js'), GU = await imp('src/sim/guild.js'), R0 = Math.random; Math.random = seeded(4099);
  try {
    for (const id of o.places || ['town', 'saltmere']){
      const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0;
      const c = new CM.CityMap(id); c.sync(g, new Set()); c.ready = true; g.clock = 1800*3 + 12*75; c.cam = c.L.square.slice(); c.setWin();
      let homes = 0, stray = 0, ex = '';
      for (let i = 0; i < (o.secs || 12)*30; i++){ c.tick(g, 1/30); if (i % 15) continue; const open = c.openFor();
        c.closed.forEach((b, k) => { if (!(b.openK > .02)) return; if (b.svc === 'home'){ homes++; ex = ex || `a home at ${b.x},${b.y}`; return; }
          if (!b.chapter && !b.guild && !open.has(k) && k !== c.peek && b.openK > .5){ stray++; ex = ex || `${b.name || b.svc} with nobody of the Company in it nor followed, nor panned over`; } }); }      // (iq-m5-115: the one the player pans over, if heroes can visit it: tools/police/peek115.mjs)
      if (homes) out.push(F('error', 'buildings', `In ${id} a home opened to view (${ex}): homes stay shut.`, at, 'Buildings and town services, 1 (29 Oct).'));
      if (stray) out.push(F('error', 'buildings', `In ${id} a building stood open with no reason (${ex}).`, at, 'Buildings and town services, 2 (29 Oct, amended 3 Nov): open only while a Company hero is inside, the followed hero is in it or at its door, or the player pans over it and heroes can visit it.'));
      out.push(F('info', 'buildings', `${id}: ${c.closed.length} closed buildings ticked ${o.secs || 12} s at noon with nobody followed: ${homes + stray} opened without a reason.`, at)); }
  } finally { Math.random = R0; }
  return out; }

/* time waits for a decision card, and a pause stops every scene */
export async function clock(){
  const out = [], m = read('src/main.js'), at = 'src/main.js';
  if (!/function hallTime\(\)[\s\S]{0,300}if \([^)]*\bpaused\b[^)]*hud\.deciding\) return;/.test(m)) out.push(F('error', 'decisions', 'The hall\'s clock no longer waits while a decision card is up (hud.deciding).', at, 'Decisions and surprises (30 Oct): time stops while a decision card is waiting.'));
  if (!/acc \+= [^;]*;/.test(m) || !/!paused && !catchUp && !hud\.deciding\)\s*acc \+=/.test(m)) out.push(F('error', 'decisions', 'A fight\'s ticks no longer wait for a decision card and the pause (the accumulator is not guarded by paused and hud.deciding).', at, 'The 24 points, 7: pausing pauses the whole game.'));
  if (!/\bvdt\b/.test(m)) out.push(F('warn', 'decisions', 'The scenes\' own clock (vdt) is gone: check a pause still stops every scene.', at));
  return out; }

/* the launch wipe (iq-m5-132; "Before the live launch: wipe everything; the guild starts from absolute zero"): one epoch,
   set once; the boot puts a save from before it away before anything reads the save; the cloud's copy from before is kept
   in run_prelaunch and the payload carries the epoch; the offline shell has the module; a new guild starts from nothing */
export async function wipe(){
  const out = [], E = await imp('src/net/epoch.js'), GU = await imp('src/sim/guild.js'), boot = read('src/boot.js'), cl = read('src/net/cloud.js'), sw = read('sw.js');
  if (E.SAVE_EPOCH !== 'launch-1') out.push(F('error', 'launch wipe', `The save epoch is ${JSON.stringify(E.SAVE_EPOCH)}, not 'launch-1': changing it wipes every device's guild on its next open.`, 'src/net/epoch.js', 'Change it only when the user asks for another wipe, and then here too.'));
  for (const k of ['ironquill.guild', 'ironquill.m1.run', 'ironquill.start']) if (!E.GUILD_KEYS.includes(k)) out.push(F('error', 'launch wipe', `The wipe leaves ${k} behind.`, 'src/net/epoch.js GUILD_KEYS'));
  for (const k of ['ironquill.account', 'ironquill.device', 'ironquill.uid']) if (E.GUILD_KEYS.includes(k)) out.push(F('error', 'launch wipe', `The wipe takes ${k}, which is the account's or the device's, not the guild's.`, 'src/net/epoch.js GUILD_KEYS'));
  const iw = boot.indexOf('launchWipe()'), ir = boot.indexOf('readInfo()'), im = boot.indexOf("import('./main.js')");
  if (iw < 0 || (ir >= 0 && iw > ir) || (im >= 0 && iw > im)) out.push(F('error', 'launch wipe', 'The boot no longer puts a save from before the epoch away before the start page and the game read it.', 'src/boot.js'));
  if (!/epoch: SAVE_EPOCH/.test(cl) || !/fromBefore\(R\)/.test(cl) || !/run_prelaunch/.test(cl)) out.push(F('error', 'launch wipe', 'The cloud no longer carries the epoch, keeps the save from before in run_prelaunch, or treats it as not this guild\'s.', 'src/net/cloud.js'));
  if (!sw.includes("'src/net/epoch.js'")) out.push(F('error', 'launch wipe', 'The offline shell lacks src/net/epoch.js.', 'sw.js'));
  const st = {d: {'ironquill.guild': '{}', 'ironquill.device': 'd'}, getItem(k){ return k in this.d ? this.d[k] : null; }, setItem(k, v){ this.d[k] = v; }, removeItem(k){ delete this.d[k]; }};
  if (!E.launchWipe(st) || st.d['ironquill.guild'] || st.d['ironquill.device'] !== 'd' || E.launchWipe(st)) out.push(F('error', 'launch wipe', 'launchWipe does not put an old save away once (and only once), keeping the device.', 'src/net/epoch.js'));
  const g = GU.newGuild(); if (g.gold || (g.contracts || 0) || Object.values(g.heroes).some(h => h.lv !== 1 || Object.keys(h.gear || {}).length) || g.realm.rank !== 'F' || (g.realm.renown || 0)) out.push(F('error', 'launch wipe', 'A new guild does not start from absolute zero (gold, contracts, levels, gear, rank or renown).', 'src/sim/guild.js newGuild'));
  return out; }

/* the realm map's crowd budget */
export async function crowd(){
  const out = [], s = read('src/view/realmmap.js'), at = 'src/view/realmmap.js';
  const m = s.match(/crowd = Math\.round\(\(lit \? (\d+) : (\d+)\)\*area\)/);
  if (!m || +m[1] !== 2 || +m[2] !== 4) out.push(F('error', 'crowd', `The realm map's crowd budget is ${m ? `${m[2]} by day and ${m[1]} by night` : 'gone'}: about four traveller groups by day and two by night.`, at, 'Realism engine, crowds (28 Oct).'));
  const r = s.match(/_rivShown = \(this\._rivShown \|\| 0\) \+ 1\) > (\d+)/); if (!r || +r[1] !== 2) out.push(F('error', 'crowd', `The realm map shows ${r ? r[1] : 'any number of'} rival parties at once: two at most.`, at, 'Realism engine, crowds (28 Oct).'));
  return out; }

/* no model identifiers in the repo's files (the helpers' brief: "No model identifiers in the repo") */
export async function modelIds(){
  const out = [], re = /\bclaude-(opus|sonnet|haiku|fable|instant)-[0-9][\w.-]*|\bclaude-[0-9](\.[0-9])?-(opus|sonnet|haiku)\b/i;
  const walk = d => fs.readdirSync(path.join(ROOT, d), {withFileTypes: true}).flatMap(e => /^(\.git|node_modules|assets|icons)$/.test(e.name) || e.name.startsWith('.') ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : /\.(m?js|cjs|md|json|html|py|txt)$/.test(e.name) ? [path.join(d, e.name)] : []);
  for (const f of walk('.')){ const src = fs.readFileSync(path.join(ROOT, f), 'utf8'); const i = src.search(re); if (i >= 0) out.push(F('error', 'repo', `A model identifier is written into ${f}: "${src.slice(i, i + 30)}"`, `${f}:${src.slice(0, i).split('\n').length}`, 'Keep model identifiers out of the repo.')); }
  return out; }

/* a native app's feel (the user's standing rule): no page drag, zoom, bounce or scroll bars */
export async function feel(){
  const out = [], h = read('index.html'), at = 'index.html';
  for (const [re, what] of [[/user-scalable=no/, 'the page can be zoomed (user-scalable=no is gone)'], [/touch-action:\s*none/, 'the page can be dragged (touch-action: none is gone)'], [/overscroll-behavior:\s*none/, 'the page bounces (overscroll-behavior: none is gone)'], [/overflow:\s*hidden/, 'the page can show scroll bars (overflow: hidden is gone)']])
    if (!re.test(h)) out.push(F('error', 'feel', `In index.html ${what}.`, at, 'Feel: it must feel like a native app (standing rule).'));
  return out; }
