// Save compatibility (iq-m5-131): every build must load and play on any save an earlier build wrote.
//
// The corpus (tools/savecorpus/<build>/<label>.json.br) holds real saves: the game's own local storage (the guild, the
// live contract's seed, ticks and options, what the guild knows), written by the real game of that build in a headless
// browser, at varied points of a guild's life: fresh, day 3, mid-contract, day 30, a quest taken up, mid-road-scene,
// mid-raid, day 120, a forward camp, a Company of five, a late veteran.
//
//   node tools/savecompat.mjs                    check: every save in the corpus, loaded by this build (node, then the
//                                                real game in a browser), played on for days; prints a summary, exit 1
//                                                on any break
//   node tools/savecompat.mjs --quick            the node half only (the sim: no browser), as the policing's sim layer
//   node tools/savecompat.mjs --make <ref>       write saves with an older build (a commit, a branch, or '.' for this
//                                                checkout) into tools/savecorpus/<its APP_VERSION>/; at each release run
//                                                it with '.' so the release's own saves join the corpus
//   options: --only=<substring>  --days=N (days played on, node: 6, browser: 2)  --per-build=N (saves of each build booted
//            in the browser, 4)  --all-browser  PORT=19222 (the local server)
//
// A save fails on: a throw (load, replay, play), NaN anywhere in the guild, a hero, item, gold or renown lost in the load,
// a reset (the guild started over), a mid-contract run that cannot resume, a continuity break (src/sim/continuity.js: a
// teleport, a double, the wounded fighting, ...), "undefined" or "NaN" new in any text the player reads, the cloud's form
// of the save past Firestore's limits (src/net/cloudform.js: arrays in arrays, index entries, size), a page error in
// the browser, or a save that does not come back the same after the game saves it and starts again.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import zlib from 'node:zlib';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), CORPUS = join(ROOT, 'tools/savecorpus');
const args = process.argv.slice(2), flag = k => args.find(a => a === k || a.startsWith(k + '='));
const opt = (k, d) => { const a = flag(k); return a && a.includes('=') ? a.split('=')[1] : d; };
const PORT = +(process.env.PORT || 19222), ONLY = opt('--only', ''), QUICK = !!flag('--quick');
const SKIP_KEYS = new Set(['ironquill.device', 'ironquill.account', 'ironquill.uid', 'ironquill.boot', 'ironquill.cloud.last', 'ironquill.backup']);

/* ------------------------------------------------------------------ the corpus on disk */
export function readCorpus(){
  if (!existsSync(CORPUS)) return [];
  const out = [];
  for (const b of readdirSync(CORPUS).sort()) { const dir = join(CORPUS, b); if (!/^iq-/.test(b)) continue;
    for (const f of readdirSync(dir).sort()) if (f.endsWith('.json.br')){ const S = JSON.parse(zlib.brotliDecompressSync(readFileSync(join(dir, f))).toString('utf8')); S.file = `${b}/${f}`; out.push(S); } }
  return out;
}
function writeSave(S){
  const dir = join(CORPUS, S.build); mkdirSync(dir, {recursive: true});
  const buf = zlib.brotliCompressSync(Buffer.from(JSON.stringify(S)), {params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_LGWIN]: 24}});
  writeFileSync(join(dir, S.label + '.json.br'), buf); return buf.length;
}

/* ------------------------------------------------------------------ the browser */
function playwright(){ const req = createRequire(import.meta.url); try { return req('playwright'); } catch (e) {}
  for (const p of [process.env.NODE_PATH, '/opt/node22/lib/node_modules', '/usr/lib/node_modules', '/usr/local/lib/node_modules'].filter(Boolean)) try { return req(join(p, 'playwright')); } catch (e) {}
  throw new Error('playwright is not installed (npm i -g playwright)'); }
async function serve(dir, port){
  const p = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], {cwd: dir, stdio: 'ignore'});
  for (let i = 0; i < 50; i++){ try { const r = await fetch(`http://127.0.0.1:${port}/index.html`); if (r.ok) return p; } catch (e) {} await new Promise(r => setTimeout(r, 100)); }
  p.kill(); throw new Error('the local server did not start on port ' + port);
}
async function boot(page, port, errs){
  await page.goto(`http://127.0.0.1:${port}/index.html?dev=1`);
  await page.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 90000});
  for (let i = 0; i < 40 && await page.evaluate(() => !!(window.__iq.start && window.__iq.start.on)); i++){ await page.keyboard.press('Enter'); await page.waitForTimeout(250); }
  for (let i = 0; i < 400 && await page.evaluate(() => !!window.__iq.catching); i++) await page.waitForTimeout(100);      // time away settled behind its cover
  await page.evaluate(() => { window.__iq.setSpeed(0); window.__iq.hud.modal = null; });
}
// play in the page: whole contracts tick by tick as the game does, the hall clock between; stop after `days` or when
// `until` (an expression of I, g, S) holds; `pre` runs each turn (answering cards, ...)
const PLAY = async ({days, until, dt, pre, budget, every}) => {
  const I = window.__iq, S = window.__sc || (window.__sc = {}), g = () => I.guild;
  if (!S.mods){ S.mods = {}; for (const m of ['trip', 'company', 'camps', 'questlog', 'realm', 'items', 'rng']) try { S.mods[m] = await import(`./src/sim/${m}.js`); } catch (e) {} }
  if (S.end == null) S.end = (g().clock || 0) + days*1800;
  const U = until ? new Function('I', 'g', 'S', 'return ' + until) : null, P = pre ? new Function('I', 'g', 'S', pre) : null, t0 = performance.now();
  let n = 0;
  while (performance.now() - t0 < budget){
    if (P) P(I, g(), S);
    if (U && n++ % (every || 1) === 0 && U(I, g(), S)){ S.end = null; return {hit: true}; }
    if ((g().clock || 0) >= S.end){ S.end = null; return {hit: !U, done: true}; }
    const T = g().realm.trip;
    if (I.run && !I.run.result && T && T.phase === 'delve' && I.run.seed === T.seed) I.step(U ? 40 : 400); else I.advance(dt);
  }
  return {more: true, clock: g().clock, day: g().realm.lastDay};
};
// time away as the game settles it (four days away a time: about twelve days of the realm, contracts by the summary
// model), for the long stretches
async function away(page, n){ for (let k = 0; k < n; k++){ await page.evaluate(() => { window.__iq.away(4*86400); });
  for (let i = 0; i < 3000 && await page.evaluate(() => !!window.__iq.catching); i++) await page.waitForTimeout(100);
  await page.evaluate(() => { window.__iq.hud.modal = null; window.__iq.setSpeed(0); }); } }
async function play(page, o){ if (o.away) await away(page, o.away); if (o.away && !o.days && !o.until) return {hit: true}; for (let i = 0; i < 400; i++){ const r = await page.evaluate(PLAY, Object.assign({dt: 60, budget: 15000}, o)); if (!r.more) return r; } await page.evaluate(() => { window.__sc.end = null; }); return {hit: false, timeout: true}; }
const capture = page => page.evaluate(SK => { window.__iq.hud.onGuild(); const o = {}; for (const k of Object.keys(localStorage)) if (k.startsWith('ironquill.') && !SK.includes(k)) o[k] = localStorage.getItem(k); return o; }, [...SKIP_KEYS]);

/* ------------------------------------------------------------------ --make: saves written by an older build */
const ANSWER = `const R = g.realm; try { if (R.campAsk && !R.campAsk.answer) S.mods.camps.answerCamp(g, true); } catch (e) {} try { if (R.seatAsk && !R.seatAsk.answer && S.mods.company.answerSeat) S.mods.company.answerSeat(g, true); } catch (e) {}`;
const SEASON = (lv, rank, renown) => `const g = window.__iq.guild, M = window.__sc.mods; for (const [n, h] of Object.entries(g.heroes)){ h.lv = ${lv}; h.xp = 0; h.injuredUntil = 0; h.graveUntil = 0; try { h.gear = M.items.starterKit(M.rng.rng(n.length*31 + ${lv}), h.cls, ${lv}); } catch (e) {} }
  g.realm.renown = ${renown}; g.realm.rank = '${rank}'; g.gold = Math.max(g.gold, ${lv}*4000); g.rooms.maproom = Math.max(g.rooms.maproom || 0, 2); try { M.realm.chart(g); } catch (e) {} return true;`;
const CHAINS = [
  {name: 'young', steps: [
    {label: 'fresh', note: 'a new guild, an hour in', play: {days: .05}},
    {label: 'day3', note: 'day 3', play: {days: 2}},
    {label: 'contract', note: 'mid-contract: the live run saved as seed, ticks and options', play: {days: 8, until: 'I.run && !I.run.result && g.realm.trip && g.realm.trip.phase === "delve" && I.run.seed === g.realm.trip.seed && I.run.tick > 600'}},
    {label: 'day30', note: 'day 30 (time away, then played)', play: {away: 2, days: 2}},
    {label: 'quest', note: 'day 30, a town quest or story step taken up by the player', act: `const g = window.__iq.guild, Q = window.__sc.mods.questlog; if (!Q || !Q.questLog) return false; const L = Q.questLog(g), e = L.find(e => e.state === 'offered'); const track = k => Q.pursueQuest ? Q.pursueQuest(g, k) : Q.trackQuest && Q.trackQuest(g, k);
        if (e){ Q.acceptQuest(g, e.key); track(e.key); return 'taken up ' + e.key; } const a = L.find(e => e.state === 'accepted' || e.state === 'inhand'); if (a){ track(a.key); return 'pursued ' + a.key; } return false;`,
      play: {days: 6, until: 'S.mods.questlog && S.mods.questlog.questLog(g).some(e => e.state === "offered")', dt: 60, every: 40}, after: true},
    {label: 'scene', note: 'mid-road-scene: a road event playing on its small map', play: {days: 10, dt: 4, until: 'S.mods.trip.sceneNow && !!S.mods.trip.sceneNow(g)'}},
    {label: 'raid', note: 'mid-raid on the hall', act: `const p = window.__iq.raidSoon(.4); return !!p;`, play: {days: 1, dt: 1, until: '!!(g.realm.raids && g.realm.raids.live)'}},
    {label: 'day120', note: 'day 120 (time away, then played)', play: {away: 7, days: 1}}]},
  {name: 'seasoned', steps: [
    {label: 'camp', note: 'level 24, rank C, at Highmoor far from the hall: a forward camp', act: SEASON(24, 'C', 16000) + ` window.__sc.mods.company.setNext(g, 'highmoor');`, pre: ANSWER,
      play: {days: 20, until: '!!(g.realm.camp && (g.realm.camp.state === "up" || g.realm.camp.place || g.realm.camp.at))'}},
    {label: 'company5', note: 'rank C opened a fifth seat: a Company of five', pre: ANSWER, play: {days: 12, until: '(g.company && g.company.members.length >= 5)'}},
    {label: 'veteran', note: 'a late veteran: level 80, rank S, the vault and rooms built up', act: SEASON(80, 'S', 650000) + ` for (const k of Object.keys(g.rooms)) g.rooms[k] = Math.max(g.rooms[k] || 0, 3); g.gold = 450000;`, pre: ANSWER, play: {days: 3}},
    // (iq-m5-187) mid-epic: the Company on The Long Dark of Karrowdeep, in its first deep (the cards answered by the Charter)
    {label: 'epic', note: 'mid-epic: on The Long Dark of Karrowdeep, in the Lamp Road', act: `const I = window.__iq; if (!I.testEpic) return false; return I.testEpic('karrow', {gear: false}).then(() => { I.guild.realm.epics.watching = true; return true; });`,
      pre: ANSWER + ` const O = g.realm.epics && g.realm.epics.on; if (O && O.cur && O.cur.k === 'card' && !O.cur.answer) O.cur.answer = O.cur.def; if (g.realm.epics) g.realm.epics.watching = true;`, play: {days: 4, dt: 20, until: '!!(I.run && I.run.epic && !I.run.result)'}}]},
];
async function make(ref){
  const local = ref === '.', wt = local ? ROOT : mkdtempSync(join(tmpdir(), 'iq-savecompat-'));
  if (!local) execSync(`git worktree add --detach "${wt}" ${ref}`, {cwd: ROOT, stdio: 'ignore'});
  const build = (readFileSync(join(wt, 'index.html'), 'utf8').match(/APP_VERSION = '([^']+)'/) || [])[1], commit = execSync('git rev-parse --short HEAD', {cwd: wt}).toString().trim();
  console.log(`making saves with ${build} (${commit})`);
  const srv = await serve(wt, PORT), {chromium} = playwright(), br = await chromium.launch();
  try {
    for (const C of CHAINS){
      const ctx = await br.newContext({viewport: {width: 390, height: 844}}), page = await ctx.newPage(), errs = [];
      page.on('pageerror', e => errs.push(e.message));
      await page.goto(`http://127.0.0.1:${PORT}/index.html?dev=1`); await page.evaluate(() => localStorage.clear()); await boot(page, PORT, errs);
      await page.evaluate(PLAY, {days: 0, dt: 1, budget: 1});      // (loads the modules)
      for (const st of C.steps){
        let acted = null; if (st.act && !st.after) acted = await page.evaluate(new Function(st.act));
        const r = await play(page, Object.assign({pre: st.pre}, st.play));
        if (st.act && st.after) acted = await page.evaluate(new Function(st.act));
        const keys = await capture(page), g = JSON.parse(keys['ironquill.guild']), snap = JSON.parse(keys['ironquill.m1.run'] || 'null');
        const ok = st.play.until ? r.hit : true, live = !!(snap && snap.ropts);
        const S = {v: 1, build, commit, label: st.label, chain: C.name, note: st.note, made: new Date().toISOString(), reached: ok, acted, day: g.realm && g.realm.lastDay, live, keys};
        if (!ok) console.log(`  ${st.label}: did not reach its moment (${st.play.until}); saved as it stands`);
        const n = writeSave(S); console.log(`  ${st.label.padEnd(9)} day ${S.day}  live run ${live ? 'yes' : 'no '}  ${(keys['ironquill.guild'].length/1024).toFixed(0)} KB guild, ${(n/1024).toFixed(0)} KB stored${errs.length ? '  ERRORS ' + errs.join(' | ') : ''}`);
      }
      await ctx.close();
    }
  } finally { await br.close(); srv.kill(); if (!local){ execSync(`git worktree remove --force "${wt}"`, {cwd: ROOT, stdio: 'ignore'}); } }
}

/* ------------------------------------------------------------------ checks shared by both halves */
const RENAME = {Sefa: 'Brynja'};
const nameOf = n => RENAME[n] || n;
// every item the guild holds: worn, in the stash, the vault, the pack, a camp's stash (anything with a uid and a rarity)
export function itemsOf(g){ const seen = new Set(); const walk = v => { if (!v || typeof v !== 'object') return; if (Array.isArray(v)){ for (const x of v) walk(x); return; }
  if (v.uid != null && v.rar && v.name && typeof v.power === 'number') seen.add(String(v.uid)); for (const k of Object.keys(v)) if (k !== 'feed' && k !== 'log' && k !== 'rivals') walk(v[k]); };
  walk(g.heroes); walk(g.stash); walk(g.vault); walk(g.company); walk(g.realm && g.realm.camp); walk(g.realm && g.realm.couriers); return seen; }
export function nanPaths(o, path = 'g', out = [], depth = 0){
  if (out.length > 8 || depth > 40) return out;
  if (typeof o === 'number'){ if (Number.isNaN(o)) out.push(path); return out; }
  if (!o || typeof o !== 'object') return out;
  for (const k of Object.keys(o)) nanPaths(o[k], path + '.' + k, out, depth + 1);
  return out;
}
// "undefined" or "NaN" as a word in any text the guild keeps (feed lines, the journal, notes): a field read that was not there
export function badWords(o){ const out = []; const walk = (v, p, d) => { if (out.length > 20 || d > 40) return; if (typeof v === 'string'){ if (/\bundefined\b|\bNaN\b|\[object Object\]/.test(v)) out.push(p + ': ' + v.slice(0, 120)); return; }
  if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], p + '.' + k, d + 1); }; walk(o, 'g', 0); return out; }
const stats = g => ({rn: g.renamed391, heroes: Object.keys(g.heroes || {}).map(nameOf).sort(), items: itemsOf(g), gold: g.gold || 0, renown: (g.realm && g.realm.renown) || 0, contracts: g.contracts || 0, clock: g.clock || 0, name: g.name});
function lossCheck(before, after, fail, when){
  const RN = after.rn || {}, lost = before.heroes.filter(n => !after.heroes.includes(RN[n] || n)); if (lost.length) fail(`${when}: heroes lost: ${lost.join(', ')}`);
  const goneItems = [...before.items].filter(u => !after.items.has(u)); if (goneItems.length) fail(`${when}: ${goneItems.length} items lost (of ${before.items.size})`);
  if (after.gold < before.gold - .5) fail(`${when}: gold ${before.gold} -> ${after.gold}`);
  if (after.renown < before.renown - .5) fail(`${when}: renown ${before.renown} -> ${after.renown}`);
  if (after.clock < before.clock - 1 || (before.contracts > 0 && after.contracts === 0)) fail(`${when}: the guild was reset (clock ${before.clock | 0} -> ${after.clock | 0}, contracts ${before.contracts} -> ${after.contracts})`);
}

/* ------------------------------------------------------------------ the cloud: the save as src/net/cloud.js sends it */
// every document of the save as the cloud would get it (head and parts) within Firestore's limits (no array inside an
// array, depth, 40,000 index entries, 1 MiB, the rules' 40 fields), and read back the same
export async function cloudCheck(S){
  const fails = [], {pack, unpack, firestoreLimits} = await import('../src/net/cloudform.js'), L = JSON.parse(S.keys['ironquill.m1.run'] || 'null');
  if (!L) return {fails, notes: []};
  const save = JSON.parse(JSON.stringify({seed: L.seed, ticks: L.ticks, ropts: L.ropts || null, site: L.site || null, speed: L.speed, at: L.at, know: L.know || {}, growth: L.growth || {}, guildStart: L.guildStart || null, guild: L.guild || (() => { try { return JSON.parse(S.keys['ironquill.guild']); } catch (e) { return null; } })(), v: 3, editedBy: 'dev'}));      // (iq-m5-145: the snapshot no longer carries the guild; the cloud's payload takes the guild's own)
  const {head, parts} = await pack(save); head.serverAt = 'ts';
  const docs = [['head', head], ...parts.map((z, i) => [`part ${i + 1}`, {v: head.v, i: i + 1, n: parts.length, z}])];
  for (const [name, d] of docs){ const F = firestoreLimits(d); for (const p of F.problems) fails.push(`cloud ${name}: ${p}`); }
  const back = await unpack(head, async i => docs[i][1]);
  if (JSON.stringify(back.guild) !== JSON.stringify(save.guild) || back.seed !== save.seed || JSON.stringify(back.ropts) !== JSON.stringify(save.ropts)) fails.push('cloud: the save does not read back the same');
  const old = firestoreLimits(Object.assign({}, save, {v: 3}));
  return {fails, notes: [`cloud ${Math.round(JSON.stringify(head).length/1024)} KB in ${docs.length} document${docs.length > 1 ? 's' : ''}${old.problems.length ? ' (the old nested map: refused)' : ''}`]};
}

/* ------------------------------------------------------------------ the node half: this build's sim on the save */
export async function nodeCheck(S, days){
  const fails = [], fail = m => fails.push(m), notes = [];
  const G = await import('../src/sim/guild.js'), H = await import('../src/sim/hall.js'), TR = await import('../src/sim/trip.js'), RE = await import('../src/sim/realm.js');
  const AW = await import('../src/sim/away.js'), TO = await import('../src/sim/town.js'), RI = await import('../src/sim/rivals.js'), LI = await import('../src/sim/life.js');
  const CH = await import('../src/sim/changes.js'), VA = await import('../src/sim/vault.js'), FO = await import('../src/sim/forge.js'), ST = await import('../src/sim/steward.js');
  const HO = await import('../src/sim/houses.js'), CU = await import('../src/sim/cult.js'), NA = await import('../src/sim/names.js'), CO = await import('../src/sim/company.js');
  const SQ = await import('../src/sim/squads.js'), RL = await import('../src/sim/relics.js'), CT = await import('../src/sim/continuity.js'), CA = await import('../src/sim/camps.js');
  const RUN = await import('../src/sim/run.js'), SV = await import('../src/sim/save.js');
  const raw = S.keys['ironquill.guild'], snap = JSON.parse(S.keys['ironquill.m1.run'] || 'null');
  { const C = await cloudCheck(S); fails.push(...C.fails); notes.push(...C.notes); }
  let raw0 = null; try { raw0 = JSON.parse(raw); } catch (e) { raw0 = snap && snap.guild; }      // (a save the game cannot read: measured by its other copy)
  if (!raw0){ fail('neither copy of the guild can be read'); return {fails, notes}; }
  const before = stats(raw0), words0 = new Set(badWords(raw0).map(s => s.split(':')[0]));
  // the load, as src/main.js does it (src/sim/save.js loadGuild)
  let g; try { const L = SV.loadGuild(raw, snap ? JSON.stringify(snap) : null); g = L.guild; if (L.problem) fail('load: ' + L.problem); if (L.migrated) notes.push(`migrated ${L.from} -> ${L.to}`); }
  catch (e){ fail('load threw: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' / ')); return {fails, notes}; }
  lossCheck(before, stats(g), fail, 'load');
  if (((g.realm && g.realm.beasts && g.realm.beasts.list) || []).some(b => b.kind === 'dragon' && !b.gone)) fail('a dragon still roams to be hunted after the load: Ashgrave is met only in the Ashfall War');      /* (save version 9) */
  const know = Object.assign({}, snap && snap.know || {});
  // the live contract: replayed from its seed to where it was saved, then played out (a run this build cannot replay is
  // ended as src/main.js ends it: the contract begins again at the dungeon's door)
  const T0 = g.realm.trip;
  if (snap && snap.ropts && T0 && T0.phase === 'delve' && T0.seed === snap.seed){
    let run = null; const R = SV.resumeRun(snap, {heard: [], know, growth: snap.growth || {}}, o => RUN.newRun(o), r => RUN.step(r));
    if (R.problem) notes.push('contract: ' + R.problem);
    run = R.run;
    if (!run){ try { const site = RE.siteById(T0.site), opts = TR.contractOpts(g, site); run = RUN.newRun(Object.assign({seed: T0.seed, heard: [], know, growth: {}, guild: G.startOf(g, site, T0.party)}, opts)); run.site = site.id; run.ropts = opts; }
      catch (e){ fail('mid-contract run cannot start again: ' + e.message); } }
    if (run){ try { let n = 0; while (!run.result && n < 400000){ RUN.step(run); n++; } if (!run.result) fail('mid-contract run never ends');
        else { G.settle(g, run); TR.tripBack(g); notes.push(`contract resumed at tick ${R.ticks || 0} and settled (${run.result.won ? 'won' : 'lost'})`); } }
      catch (e){ fail('mid-contract run threw: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' / ')); } }
  } else if (T0 && T0.phase === 'delve') notes.push('in a dungeon with no live run saved: summary');
  // play on: the game's hour (src/main.js advance), contracts by the summary model as while away; the continuity engine
  // checks every hour
  const DAY = RE.DAY, HOUR = RE.HOUR, end = (g.clock || 0) + days*DAY; let prev = CT.snapshot(g), breaks = 0;
  const advance = secs => {
    H.tickHall(g, secs, CO.awayNames(g));
    const day = RE.dayNo(g); if (g.realm.lastDay !== day){ g.realm.lastDay = day; RE.realmDay(g); TO.townDay(g); VA.vaultDay(g); FO.forgeDay(g); HO.housesDay(g); CU.cultDay(g); CH.worldDay(g); ST.stewardDay(g); }
    const hr = Math.floor(g.clock / HOUR); if (g.realm.lastHour == null) g.realm.lastHour = hr - 1;
    for (let i = 0; g.realm.lastHour < hr && i < 48; i++){ g.realm.lastHour++; CO.fixCompany(g); RL.fixRelics(g); RL.seedRivalRelics(g); SQ.squadsHour(g, know); LI.lifeHour(g); CH.postHour(g, it => G.addToStash(g, it)); CA.basesHour(g);
      RI.rivalsHour(g); RI.wallHour(g); VA.raidHour(g, g.realm.lastHour, CO.awayNames(g)); HO.housesHour(g, CO.awayNames(g)); }
    NA.nameRivals(g); g.realm.lastHour = hr;
    if (g.realm.request && g.clock > g.realm.request.until) RI.answerRequest(g, RI.charterAnswer(g), it => G.addToStash(g, it), () => null);
    for (let i = 0; i < 4; i++){ const r = TR.tripStep(g); if (!r) break;
      if (r === 'delve'){ const T = g.realm.trip, site = RE.siteById(T.site), opts = TR.contractOpts(g, site), gs = G.startOf(g, site, T.party);
        for (const b of CT.checkDelve(g, T.party)) if (breaks++ < 6) fail(`continuity at delve: ${b.k}: ${b.text || ''}`);
        const R = AW.resolveContract(gs, opts, T.seed, know); R.ropts = opts; H.tickHall(g, R.t, T.party); G.settle(g, R); TR.tripBack(g); } }
  };
  try {
    while (g.clock < end){ advance(HOUR/2);
      for (const b of CT.continuity(g, prev)) if (breaks++ < 6) fail(`continuity on day ${b.day}: ${b.k}: ${(b.text || '').slice(0, 140)}`);
      prev = CT.snapshot(g); }
  } catch (e){ fail(`play threw on day ${RE.dayNo(g)}: ` + (e.stack || e.message).split('\n').slice(0, 4).join(' / ')); }
  const nan = nanPaths(g); if (nan.length) fail('NaN: ' + nan.join(', '));
  const words = badWords(g).filter(s => !words0.has(s.split(':')[0])); if (words.length) fail('text with undefined/NaN: ' + words.slice(0, 3).join(' | '));
  const after = stats(g), lost = before.heroes.filter(n => !after.heroes.includes((g.renamed391 || {})[n] || n)); if (lost.length) fail('heroes gone after play: ' + lost.join(', '));
  if (!Number.isFinite(after.gold) || !Number.isFinite(after.renown)) fail('gold or renown not a number');
  // and the guild survives its own save: JSON round trip, loaded again, the same
  try { const again = SV.loadGuild(JSON.stringify(g), null).guild; if (JSON.stringify(again.heroes) !== JSON.stringify(g.heroes) || again.gold !== g.gold) fail('the save does not load back the same'); }
  catch (e){ fail('loading the guild again threw: ' + e.message); }
  notes.push(`played ${days} days to day ${RE.dayNo(g)}, ${after.contracts - before.contracts} contracts`);
  // fields a guild of this build has from its first day that this one still lacks after loading and playing on: read,
  // they are undefined (reported; the ones that matter get a default in fixGuild or a migration)
  const ref = G.newGuild(), miss = [];
  for (const [path, a, b] of [['g', ref, g], ['g.realm', ref.realm, g.realm], ['g.charter', ref.charter, g.charter], ['g.company', ref.company, g.company]])
    if (a && b) for (const k of Object.keys(a)) if (a[k] !== undefined && b[k] === undefined) miss.push(path + '.' + k);
  const h0 = Object.values(ref.heroes)[0]; for (const [n, h] of Object.entries(g.heroes)) for (const k of Object.keys(h0)) if (h0[k] !== undefined && h[k] === undefined && !miss.includes('hero.' + k)) miss.push('hero.' + k);
  if (miss.length) (S.strict ? fail : m => notes.push(m))('fields missing: ' + miss.join(', '));
  return {fails, notes};
}

/* ------------------------------------------------------------------ the browser half: the real game boots the save */
const BOOT_CLOCK = 120;      // clock seconds (a game day is 1800) the boot may run before the check sets the speed to 0
async function browserCheck(br, S, days){
  const fails = [], fail = m => fails.push(m), notes = [], errs = [];
  const ctx = await br.newContext({viewport: {width: 390, height: 844}}), page = await ctx.newPage();
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
  try {
    const keys = Object.assign({}, S.keys), now = Date.now(), away = S.label === 'day30' ? 3*86400e3 : 0;      // (one save comes back after three days away; the rest at once, so what boots is the save as it was)
    // (iq-m5-278) the server stamp moves with the device stamp: since iq-m5-216 time away is read by the server's clock
    // from atS (src/net/servertime.js awayFrom), so a save rebased by `at` alone still came back after however long
    // ago it was made (a day for an older build's save, minutes for one just made) and the Steward's spending and the
    // stash rule over that absence read as gold and items lost
    const restamp = o => { if (!o) return; o.at = now - away; if (o.atS != null) o.atS = now - away; };
    const rebase = s => { const o = JSON.parse(s); restamp(o); restamp(o.guild); return JSON.stringify(o); };
    keys['ironquill.guild'] = rebase(keys['ironquill.guild']); if (keys['ironquill.m1.run']) keys['ironquill.m1.run'] = rebase(keys['ironquill.m1.run']);
    const before = stats(JSON.parse(S.keys['ironquill.guild'])), snap = JSON.parse(S.keys['ironquill.m1.run'] || 'null');
    await page.goto(`http://127.0.0.1:${PORT}/index.html?dev=1`);
    await page.evaluate(K => { localStorage.clear(); for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, keys);
    await page.reload(); await boot(page, PORT, errs);
    const loaded = await page.evaluate(() => { const g = window.__iq.guild; return {g: JSON.parse(JSON.stringify(g)), live: !!(window.__iq.run && !window.__iq.run.result), phase: g.realm.trip && g.realm.trip.phase, tick: window.__iq.run ? window.__iq.run.tick : 0, loadNote: window.__iq.loadNote || null}; });
    // gold and renown may have moved with time away; heroes and items may not vanish
    // (when time away was lived, or a contract that replayed to its end was settled, the Steward may have sold or
    // salvaged gear and spent gold: only heroes and a reset are held then)
    const st = stats(loaded.g), moved = away > 0 || st.contracts > before.contracts;
    // (iq-m5-278) an honest setup: a save meant to come back at once must not have lived time away, or its losses
    // are the absence's, not the load's (the boot itself runs the clock for a moment before the speed is set to 0)
    if (!away && st.clock - before.clock > BOOT_CLOCK) fail(`setup: the save came back after time away it was not meant to (clock ${before.clock | 0} -> ${st.clock | 0})`);
    if (process.env.SC_CLOCK) notes.push(`boot clock +${(st.clock - before.clock).toFixed(0)}`);
    if (moved){ st.gold = Math.max(st.gold, before.gold); st.renown = Math.max(st.renown, before.renown); for (const u of before.items) st.items.add(u); }
    lossCheck(before, st, fail, 'boot');
    if (loaded.loadNote) notes.push('load: ' + loaded.loadNote);
    if (snap && snap.ropts && JSON.parse(S.keys['ironquill.guild']).realm.trip.phase === 'delve'){
      if (loaded.phase === 'delve' && !loaded.live) fail('mid-contract: in the dungeon with no run');
      notes.push(loaded.live ? `contract resumed at tick ${loaded.tick}` : `contract ended while away (${loaded.phase})`); }
    // the backup slot holds the save as this build found it (src/net/backup.js), so an update can be undone
    const B = await page.evaluate(async () => { const {readBackup} = await import('./src/net/backup.js'); const b = await readBackup(); if (!b) return null; const g = JSON.parse(b.guild); return {clock: g.clock, heroes: Object.keys(g.heroes).length, build: b.build, by: b.by, why: b.why}; });
    const here = (readFileSync(join(ROOT, 'index.html'), 'utf8').match(/APP_VERSION = '([^']+)'/) || [])[1];
    if (!B && S.build !== here) fail('no backup was kept of the save before this build loaded it');      // (a save of this very build needs none)
    else if (B && B.clock !== JSON.parse(S.keys['ironquill.guild']).clock) fail(`the backup is not the save as it was (clock ${B.clock} against ${JSON.parse(S.keys['ironquill.guild']).clock})`);
    const r = await play(page, {days}); if (r.timeout) notes.push('play took long');
    const mid = await page.evaluate(() => { window.__iq.hud.onGuild(); const g = window.__iq.guild; return {gold: g.gold, heroes: Object.keys(g.heroes).sort(), clock: g.clock, renown: g.realm.renown}; });
    // the game saved: start it again from what it wrote (a minute later), and it must come back the same
    await page.evaluate(() => { for (const k of ['ironquill.guild', 'ironquill.m1.run']){ const o = JSON.parse(localStorage.getItem(k) || 'null'); if (!o) continue; o.at = Date.now() - 5000; if (o.atS != null) o.atS = o.at; if (o.guild){ o.guild.at = o.at; if (o.guild.atS != null) o.guild.atS = o.at; } localStorage.setItem(k, JSON.stringify(o)); } });
    await page.reload(); await boot(page, PORT, errs);
    const back = await page.evaluate(() => { const g = window.__iq.guild; return {gold: g.gold, heroes: Object.keys(g.heroes).sort(), clock: g.clock, renown: g.realm.renown}; });
    /* (453: gold already may move once the clock has gone on 30; so may a hero join then: on a slow machine the start ran past the day's
       turn and the Steward hired one, 7 heroes to 8, clock 43082 to 43214. Nobody may be missing, ever) */
    const still = back.clock - mid.clock < 30, gone = mid.heroes.some(n => !back.heroes.includes(n));
    if (gone || still && back.heroes.length !== mid.heroes.length || back.clock < mid.clock - 1 || back.gold < mid.gold - 1 && still) fail(`after a save and a restart: clock ${mid.clock | 0} -> ${back.clock | 0}, gold ${mid.gold} -> ${back.gold}, heroes ${mid.heroes.length} -> ${back.heroes.length}`);
    const g2 = await page.evaluate(() => JSON.parse(JSON.stringify(window.__iq.guild)));
    const nan = nanPaths(g2); if (nan.length) fail('NaN: ' + nan.join(', '));
    notes.push(`booted, played ${days} days, saved and booted again`);
  } catch (e){ fail('browser: ' + (e.message || e).split('\n')[0]); }
  for (const e of [...new Set(errs)].slice(0, 4)) fail('page error: ' + e.slice(0, 200));
  try { await ctx.close(); } catch (e) {} return {fails, notes};
}

async function check(){
  const all = readCorpus().filter(S => !ONLY || S.file.includes(ONLY));
  if (!all.length){ console.log('savecompat: the corpus is empty (node tools/savecompat.mjs --make <ref>)'); return 1; }
  const nd = +opt('--days', 6), bd = +opt('--days', 2), rows = [];
  // the browser half takes the four most telling saves of each build (all of them with --all-browser): a mid-contract,
  // a raid, a road scene, day 120, then the rest; the node half takes every save
  const PRI = ['contract', 'raid', 'scene', 'epic', 'day120', 'veteran', 'camp', 'company5', 'quest', 'day30', 'day3', 'fresh'], perBuild = flag('--all-browser') ? 99 : +opt('--per-build', 4);
  const inBrowser = new Set(); for (const b of new Set(all.map(S => S.build))) all.filter(S => S.build === b).sort((x, y) => PRI.indexOf(x.label) - PRI.indexOf(y.label)).slice(0, perBuild).forEach(S => inBrowser.add(S.file));
  let br = null, srv = null;
  if (!QUICK){ srv = await serve(ROOT, PORT); br = await playwright().chromium.launch(); }
  try {
    for (const S of all){
      const t0 = Date.now(), N = await nodeCheck(S, nd);
      // (a save the browser cannot finish with in six minutes fails rather than hanging the run)
      const B = br && inBrowser.has(S.file) ? await Promise.race([browserCheck(br, S, bd), new Promise(r => setTimeout(() => r({fails: ['the browser did not finish with it in 6 minutes'], notes: []}), 360000))]) : {fails: [], notes: []};
      rows.push({S, N, B, ms: Date.now() - t0});
      const bad = N.fails.length + B.fails.length;
      console.log(`${bad ? 'FAIL' : 'ok  '} ${S.file.padEnd(28)} day ${String(S.day).padStart(4)}  ${((Date.now() - t0)/1000).toFixed(1)}s  ${[...N.notes, ...B.notes].join('; ')}`);
      for (const f of N.fails) console.log('       node: ' + f);
      for (const f of B.fails) console.log('       browser: ' + f);
    }
  } finally { if (br) await br.close(); if (srv) srv.kill(); }
  const bad = rows.filter(r => r.N.fails.length || r.B.fails.length), builds = [...new Set(rows.map(r => r.S.build))];
  console.log(`\nsavecompat: ${rows.length} saves from ${builds.join(', ')} loaded by this build (node${QUICK ? ' only' : `; ${inBrowser.size} booted in the browser`}): ${bad.length ? bad.length + ' FAILED' : 'all load and play on'}`);
  return bad.length ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]){
  const mk = args.indexOf('--make');
  if (mk >= 0){ await make(args[mk + 1] || '.'); process.exit(0); }
  process.exit(await check());
}
