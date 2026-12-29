// The canaries (iq-m5-213, the history audit's recommendation 11): each major check against a small known-bad case it
// must catch (and, where it matters, a clean case it must pass). A canary that returns no finding is alive; one that
// returns an error means its check has gone blind. Run before each deploy, after the full tier: node tools/checks.mjs --tier=canary.
// An entry: {name, guards (the check it keeps honest), fn () => findings}.
import * as AR353 from './armoury353.mjs';
import * as PH10C from './phases_r10c.mjs';      // (R10c)
import * as AF412 from './ashfall412.mjs';      // (412)
import * as SPLIT416 from './split416.mjs';      // (wishlist 1)
import * as Q336A from './quarter336a.mjs';      // (iq-m5-336a)
import * as I336J from './inside336j.mjs';      // (iq-m5-336j)
import * as Q348 from './quarter348.mjs';
import * as SG412 from './sight412.mjs';      // (412)
import * as SG414 from './seg414.mjs';      // (414)
import * as D341 from './depth341.mjs';      // (iq-m5-341)      // (iq-m5-348)
import * as T437 from './tie437.mjs';
import * as SP330 from './spans330.mjs';      // (U9 in R1)
import * as DP330 from './dunpieces330.mjs';      // (R1)
import * as TR412 from './traps412.mjs';      // (412)
import * as SW7 from './sweep7.mjs';
import * as WFX from './warfx.mjs';      // (R7)
import * as R336B from './runs336b.mjs';      // (iq-m5-336b)
import * as SN336K from './snow336k.mjs';      // (iq-m5-336k)
import * as G336A from './guards336a.mjs';      // (iq-m5-336a)
import * as GP397 from './guardpaths397.mjs';      // (iq-m5-397)
import * as LV336G from './leave200.mjs';      // (iq-m5-336g)
import { F, ROOT } from './lib.mjs';
import { stream, withSeed, setupFail } from './honest.mjs';
import * as CML from './commentlint.mjs';
import * as LNT330 from './lint330.mjs';      /* code: no undefined names (iq-m5-330) */
import * as FG430 from './fixedguild.mjs';      // (430)
import * as SND283 from './sound283.mjs';      // sound and music (iq-m5-283)
import * as CL289 from './cloud289.mjs';
import * as H311 from './hall311.mjs';      // the trophy hall and the treasure room (iq-m5-311)
import * as TR335L from './trophy335l.mjs';      // a trophy hall that shows its trophies (iq-m5-335l)
import * as COLL310 from './coll310.mjs';      // the collections catching up with M6 (CG1)
import * as PATH319 from './pathstep319.mjs';      // the paths' higher forms (iq-m5-319)
import * as TOMES312 from './tomes312.mjs';      // TOMES AND DEEDS (iq-m5-312)      // the collections catching up with M6 (CG1)
import * as EM321 from './alastair321.mjs';      // the Master Emeritus (iq-m5-321)
import * as WC321 from './wrapcol321.mjs';      // a wrapped line keeps its colour (iq-m5-321)
import * as Q317B from './quests317b.mjs';      // quests in hand (iq-m5-317b)
import * as SLOTS314 from './skillslots314.mjs';
import * as SLOTS331 from './slots331.mjs';
import * as FOUNDERS from './founders.mjs';
import * as EMER from './emeritus.mjs';
import * as R3 from './r3.mjs';
import * as R8 from './r8.mjs';
import * as DOWNS458 from './downs458.mjs';
import * as NEWL from './newlands.mjs';
import * as SEATM from './seat.mjs';
import * as HUNTWAY from './huntway332.mjs';
import * as RAID205 from './raid205.mjs';
import * as ROUTE333 from './route333.mjs';      // the route line laid on its road (iq-m5-333)
import * as PASSIVE318 from './passive318.mjs';      // passives always on (iq-m5-318)      // the four skill slots (iq-m5-314)
// the cloud's save decisions (iq-m5-289)
import * as QL306 from './lights306.mjs';
import * as RL306 from './rivallayout306.mjs';      /* BC7 */
import * as MS307 from './masses307.mjs';      // the Quarter's lights (iq-m5-306)
import * as RG10 from './ranges10b.mjs';      // R10b: the ranges
import * as TH307 from './talkhook.mjs';
import * as FT327 from './fight327.mjs';
import * as WAR from './war.mjs';
import * as PT353 from './patrol353.mjs';
import * as BB368 from './bigbodies368.mjs';
import * as HDUN from './highdungeons.mjs';
import * as ND368 from './northdeeps368.mjs';
import * as AP21 from './atlaspage.mjs';
import * as LEDGER from './ledger.mjs';
import * as NS21 from './northsets21.mjs';
import * as NU22 from './northuq22.mjs';
import * as OB23 from './offbacks23.mjs';
import * as BR346 from './brute346.mjs';
import * as BLW from './blows.mjs';
import * as ASC9 from './asc_r9.mjs';
import * as FIN10 from './finale_r10.mjs';
import * as CLB10 from './climb_r10.mjs';
import * as TNT10 from './tents_r10.mjs';
import * as TOG10 from './together_r10.mjs';
import * as TU403 from './teamups403.mjs';
import * as AS411 from './allysquad411.mjs';
import * as CU412 from './cult412.mjs';
import * as NU368 from './northunique368.mjs';
import * as CU327 from './cult327.mjs';
import * as LR395 from './lastraid395.mjs';
import * as RR403 from './relicraid403.mjs';
import * as CU346 from './cult346.mjs';
import * as HR327 from './hourly327.mjs';      // fights start as fights do (iq-m5-327)
import * as DP428 from './deeptalk.mjs';      // friends talking inside dungeons (24 Dec)
import * as CF434 from './crowdfx434.mjs';
import * as GR457 from './gonereel457.mjs';      // while you were gone (28 Dec)
import * as BM457 from './bigmoment457.mjs';      // big moments (28 Dec)
import * as DR457 from './director457.mjs';      // the director (28 Dec)
import * as EB456 from './embar456.mjs';      // Alastair's health over his head (28 Dec)
import * as WL456 from './welcome456.mjs';      // a hello once, then friends (28 Dec)
import * as FP441 from './fightplace441.mjs';      // the speaker's place in a fight (27 Dec)
import * as BT460 from './bodytalk460.mjs'; import * as MS461 from './mishaps461.mjs';
import * as PT461 from './placetalk.mjs';      // talk that belongs to a place (29 Dec)
import * as LS431 from './listener431.mjs';      // talk is between people (25 Dec)
import * as TT428 from './talktruth.mjs';      // talk that is true (24 Dec)
import * as T326 from './talk326.mjs';      // memories rare and earned (iq-m5-326)
import * as SW290 from './sweep290.mjs';      // the speed box wherever time runs (iq-m5-290)
import * as MEM325 from './mem325.mjs';      // memory kept in bounds (iq-m5-325)
import * as KN from './known.mjs';
import * as PACE from './pace.mjs';
import fs from 'fs';
import os from 'os';
import path from 'path';
import * as GR308 from './grand308.mjs';      /* grander late skills and foes (iq-m5-308) */
const imp = p => import(new URL('../../' + p, import.meta.url));

const fail = (name, text, where) => [F('error', 'canary', `${name}: ${text}`, where || 'tools/police/canaries.mjs')];
/* a contract as the policing plays one (tools/realopts.mjs: the director's roster, the site's master, its weather and puzzles) */
async function contract(grade, seed){
  const R = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs'), site = RO.gradeSites(grade)[0], opts = RO.realOpts(site, seed, 1);
  opts.seed = seed; opts.party = [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']].map(([name, cls]) => ({name, cls, lv: site.level}));
  return {R, run: R.newRun(opts), site}; }
/* a contract cut short: its result reads as done once its clock passes secs (the run's own result kept if it ends first) */
function cutAt(run, secs){ let res = run.result || null; Object.defineProperty(run, 'result', {get: () => res || (run.t > secs ? {canary: true} : null), set(v){ res = v; }, configurable: true}); }
/* a hero who cannot move: wherever the sim puts them, they stay where they stood */
function pin(h){ const x = h.x, y = h.y; for (const [k, v] of [['x', x], ['y', y]]) Object.defineProperty(h, k, {get: () => v, set(){}, configurable: true}); }

/* nobody left behind (tools/police/straggle.mjs watch): a hero pinned at the way in while the others explore must be
   reported left behind, and nobody else */
async function straggleCanary(S){ S = S || await import('./straggle.mjs'); const {run} = await contract(1, 1063), h = run.heroes.find(q => q.name === 'Wren');
  pin(h); cutAt(run, 240); const W = await S.watch(run), other = W.bad.filter(b => b.who !== 'Wren');
  return W.bad.length && !other.length ? [] : fail('nobody left behind', W.bad.length ? `it reported ${other.map(b => b.who).join(', ')}, who walked with the leader.` : 'a hero pinned at the way in for 240 s while the others explored was not reported left behind.', 'tools/police/straggle.mjs'); }
/* bodies take up space (tools/police/collide.mjs watchSim): two heroes held in one place must be reported as an
   overlap; the same contract left alone, never */
async function collideCanary(C){ C = C || await import('./collide.mjs');
  const A0 = await contract(1, 4167), W0 = await C.watchSim(A0.run, A0.R.step, {cap: 30});
  const A1 = await contract(1, 4167), a = A1.run.heroes.find(h => h.name === 'Brann'), b = A1.run.heroes.find(h => h.name === 'Odrin');
  const W1 = await C.watchSim(A1.run, r => { A1.R.step(r); b.x = a.x + .01; b.y = a.y; }, {cap: 30}), hit = W1.bad.some(q => q.kind === 'overlap' && [q.a, q.b].sort().join() === 'Brann,Odrin');
  return hit && !W0.bad.length ? [] : fail('bodies take up space', !hit ? 'two heroes held in one place for 30 s were not reported as an overlap.' : `the contract left alone was reported (${W0.bad.map(q => q.kind).join(', ')}).`, 'tools/police/collide.mjs'); }
/* the continuity engine (src/sim/continuity.js): the Company put down in Highmoor an instant after it left the hall
   must be reported as a teleport; the moment before, compared with itself, must not */
async function continuityCanary(CO){ CO = CO || await imp('src/sim/continuity.js');
  const GU = await imp('src/sim/guild.js'), TR = await imp('src/sim/trip.js'), CP = await imp('src/sim/company.js'), now0 = Date.now;
  let g; Date.now = () => 1.7e12; try { g = GU.newGuild(); } finally { Date.now = now0; }
  CP.fixCompany(g); if (TR.tripStep(g) !== 'out' || !g.realm.trip) return [setupFail('canary', 'a new guild\'s Company did not set out.', 'tools/police/canaries.mjs')];
  const prev = CO.snapshot(g), clean = CO.continuity(g, prev).filter(b => b.k === 'teleport');
  Object.assign(g.realm.trip, {phase: 'home', place: 'highmoor'}); const jumped = new Set(CO.continuity(g, prev).filter(b => b.k === 'teleport').map(b => b.who));
  const missed = g.realm.trip.party.filter(n => !jumped.has(n));
  return !missed.length && !clean.length ? [] : fail('the continuity engine', missed.length ? `the Company put down in Highmoor in no time from the hall's road; not reported for ${missed.join(', ')}.` : `a moment compared with itself was reported as a teleport (${clean.map(b => b.who).join(', ')}).`, 'src/sim/continuity.js'); }
/* tooltips (tools/police/tips.mjs data, keys): a tip with no "what it is" and a key the glossary lacks must be caught */
async function tipsCanary(TP){ TP = TP || await import('./tips.mjs'); const T = await imp('src/view/tips.js'), K = 'zz_canary_bare', out = [];
  T.TIPS[K] = {title: 'A canary', forWhat: 'Nothing at all.'};
  try { const got = (await TP.data()).filter(f => f.sev === 'error' && f.text.includes(`"${K}"`) && /missing its what it is/.test(f.text)); if (!got.length) out.push(...fail('tooltips', `a tip with no "what it is" ("${K}") was not caught.`, 'tools/police/tips.mjs')); }
  finally { delete T.TIPS[K]; }
  const src = {'src/view/zz_canary.js': "h.tip('zz_canary_no_such_tip'); x = {tip: 'renown'};"}, got = await TP.keysIn(Object.keys(src), f => src[f]);
  if (!got.some(f => f.text.includes('zz_canary_no_such_tip'))) out.push(...fail('tooltip keys', 'a view asking for a tip the glossary lacks was not caught.', 'tools/police/tips.mjs'));
  if (got.some(f => f.text.includes('"renown"'))) out.push(...fail('tooltip keys', 'a key the glossary has ("renown") was flagged.', 'tools/police/tips.mjs'));
  return out; }
/* every file parses (tools/police/static.mjs syntax): a module with a slip must be caught; a sound one, never */
async function syntaxCanary(ST){ ST = ST || await import('./static.mjs'); const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'iq-canary-')), bad = path.join(dir, 'bad.js'), good = path.join(dir, 'good.js');
  try { fs.writeFileSync(bad, "import { a } from './good.js';\nexport function broken(x {\n  return a + x;\n}\n"); fs.writeFileSync(good, "export const a = 1;\nexport const here = import.meta.url;\n");
    const got = await ST.parses([bad, good]), b = got.some(f => f.text.includes('bad.js')), g = got.some(f => f.text.includes('good.js'));
    return b && !g ? [] : fail('every file parses', !b ? 'a module that does not parse was not caught.' : 'a sound module was flagged.', 'tools/police/static.mjs'); }
  finally { fs.rmSync(dir, {recursive: true, force: true}); } }
/* the handbook (tools/police/handbook.mjs data): a page missing its WHERE, and a tip with no HOW, must be caught */
async function handbookCanary(HB){ HB = HB || await import('./handbook.mjs'); const H = await imp('src/view/handbook.js'), T = await imp('src/view/tips.js'), K = 'zz_canary_nohow';
  const page = {id: 'zz_canary', title: 'A canary page', what: 'A page for the canary.', keys: [['gold', 'Nothing.']], where: ''};
  H.HANDBOOK.push(page); T.TIPS[K] = {title: 'A canary', what: 'A tip for the canary.', forWhat: 'Nothing at all.'};
  try { const got = (await HB.data()).filter(f => f.sev === 'error'), p = got.some(f => f.text.includes('A canary page') && f.text.includes('WHERE')), t = got.some(f => f.text.includes(`"${K}"`) && /has no HOW/.test(f.text));
    return p && t ? [] : fail('how and the handbook', `${p ? '' : 'a page with no WHERE was not caught'}${!p && !t ? '; ' : ''}${t ? '' : 'a tip with no HOW was not caught'}.`, 'tools/police/handbook.mjs'); }
  finally { const i = H.HANDBOOK.indexOf(page); if (i >= 0) H.HANDBOOK.splice(i, 1); delete T.TIPS[K]; } }
/* the handbook's short form (iq-m5-329, tools/police/handbook.mjs pages): a page with five key points, a key point that
   leads nowhere and a GO THERE to a sheet that does not exist must each be caught; the handbook as it stands, never */
async function handbookFormCanary(HB){ HB = HB || await import('./handbook.mjs'); const H = await imp('src/view/handbook.js'), T = await imp('src/view/tips.js');
  const pg = o => [H.HANDBOOK[0], Object.assign({id: 'zz_form', title: 'A canary form', what: 'A page for the canary.', keys: [['gold', 'Gold.']], where: 'Nowhere.', go: null}, o)];
  const caught = async (o, re) => (await HB.pages(H, T, null, {pages: pg(o)})).some(f => f.sev === 'error' && f.text.includes('A canary form') && re.test(f.text));
  const five = await caught({keys: [1, 2, 3, 4, 5].map(i => ['gold', `Point ${i}.`])}, /key points/), none = await caught({keys: [['zz_no_tip', 'Nowhere to go.']]}, /no tip or page/),
    lost = await caught({go: 'zz_nosheet'}, /GO THERE/), clean = !(await HB.pages(H, T)).some(f => f.sev === 'error');
  return five && none && lost && clean ? [] : fail('the handbook\'s short form', [five ? '' : 'a page with five key points was not caught', none ? '' : 'a key point with no tip was not caught', lost ? '' : 'GO THERE to a missing sheet was not caught', clean ? '' : 'the handbook as it stands is flagged'].filter(Boolean).join('; ') + '.', 'tools/police/handbook.mjs'); }
/* determinism (tools/determinism.mjs): the same seed played twice agrees to the tick, by the same signature it reads;
   another seed, or one tick more, must not */
const detSig = r => r.heroes.map(h => h.x.toFixed(4) + ',' + h.y.toFixed(4) + ',' + h.hp).join('|') + ' ' + r.foes.map(f => f.x.toFixed(4) + ',' + f.y.toFixed(4) + ',' + f.hp).join('|') + ' ' + r.slain + ' ' + r.gold + ' ' + r.floorIdx;      // (the foes too: the whole party stood its ground at blows for that one tick, so heroes alone read the same a tick apart, 12 Dec)
async function determinismCanary(sig){ sig = sig || detSig; const R = await imp('src/sim/run.js'), N = 1500;      /* well inside the contract (a finished run steps no further) */
  const play = (seed, n) => { const r = R.newRun({seed}); for (let i = 0; i < n; i++) R.step(r); return sig(r); };
  const a = play(7919, N), b = play(7919, N), c = play(7920, N), d = play(7919, N - 1), why = [];
  if (a !== b) why.push('the same seed played twice differs'); if (a === c) why.push('another seed reads the same'); if (a === d) why.push('one tick less reads the same');
  return why.length ? fail('determinism', why.join('; ') + '.', 'tools/determinism.mjs') : []; }
/* dashes keep to the floor (tools/police/fight289.mjs judgeDash): a charge drawn straight through a wall and one at the old
   blur's pace must each be caught, and a sound short hop passed */
async function dashCanary(){ const FT = await import('./fight289.mjs'), PA = await imp('src/sim/path.js'), RN = await imp('src/sim/run.js');
  const W = 7, H = 3, tiles = new Uint8Array(W*H).fill(1); for (let y = 0; y < H; y++) tiles[y*W + 3] = 0; const d = {W, H, tiles};
  const wall = FT.judgeDash(PA, RN.DASH, d, {type: 'dash', sk: 'p_charge', x0: 1.5, y0: 1.5, x1: 5.5, y1: 1.5, dur: 2}, false);
  const blur = FT.judgeDash(PA, RN.DASH, d, {type: 'dash', sk: 'hop', x0: 4.2, y0: .5, x1: 6.5, y1: 2.5, dur: .2}, false);
  const ok = FT.judgeDash(PA, RN.DASH, d, {type: 'dash', sk: 'hop', x0: 4.5, y0: 1.5, x1: 6.5, y1: 1.5, dur: 1}, false);
  if (!wall) return fail('dashes keep to the floor', 'a charge straight through a wall was not caught.', 'tools/police/fight289.mjs');
  if (!blur) return fail('dashes keep to the floor', 'a hop at fifteen paces a second was not caught.', 'tools/police/fight289.mjs');
  if (ok) return fail('dashes keep to the floor', `a sound hop was failed: ${ok}.`, 'tools/police/fight289.mjs');
  return []; }
/* a scouted raid met at the gate (tools/police/fight289.mjs judgeGate): a first blow on the vault level and one far up
   the Quarter must each be caught, and one at the gate passed */
async function gateCanary(){ await imp('src/sim/run.js'); const FT = await import('./fight289.mjs'), IT = await imp('src/sim/items.js'), RG = await imp('src/sim/rng.js'), r = RG.rng(9);
  const A = await FT.firstBlow(FT.GATE_RAID(4100, true, (c, lv) => IT.starterKit(r, c, lv))), P = A.P, gx = P.gate.x + P.gate.w/2;
  if (!FT.judgeGate(P, {x: P.zoneX + 3, y: 10})) return fail('a scouted raid met at the gate', 'a first blow on the vault level was not caught.', 'tools/police/fight289.mjs');
  if (!FT.judgeGate(P, {x: gx, y: P.gate.y - 30})) return fail('a scouted raid met at the gate', 'a first blow thirty paces inside the Quarter was not caught.', 'tools/police/fight289.mjs');
  if (FT.judgeGate(P, {x: gx, y: P.gate.y + 2})) return fail('a scouted raid met at the gate', 'a first blow at the gate was failed.', 'tools/police/fight289.mjs');
  return []; }
/* waiting monsters (tools/police/waitfoes281.mjs bySight): the old drawing (a foe not stirred drawn whenever any hero has
   it in a line, at any distance, popping in and out) at Brackley Fort in fog must be caught */
async function waitfoesCanary(WF){ WF = WF || await import('./waitfoes281.mjs'); const RL = await imp('src/sim/realm.js'), W = await imp('src/view/waitfoes.js'), PA = await imp('src/sim/path.js');
  const site = RL.SITES.find(s => /Brackley/.test(s.name)) || RL.SITES.find(s => s.grade === 1); if (!site) return [setupFail('waiting monsters', 'no Grade I site to play')];
  const old = (run, f) => !W.waiting(run, f) ? 1 : run.heroes.some(h => h.alive && !h.downed && PA.los(run.d, h.x, h.y, f.x, f.y)) ? 1 : 0;
  const R = await WF.oneRun(site, 1281, {k: 'fog', strength: 1}, {broken: old});
  return R.bad && R.bad !== 'the contract never finished' ? [] : fail('waiting monsters', 'the old drawing (unstirred foes in any line of sight, at any distance, popping in) was not caught.', 'tools/police/waitfoes281.mjs'); }
/* lairs (tools/police/waitfoes281.mjs, 446): a master idling as any guard does, as before lairlife.js, must be caught */
async function lairCanary(WF){ WF = WF || await import('./waitfoes281.mjs'); const RL = await imp('src/sim/realm.js'), site = RL.SITES.find(s => s.grade === 1 && !s.dyn && !/Brackley/.test(s.name)); if (!site) return [setupFail('lairs', 'no Grade I site to play')];
  const R = await WF.oneRun(site, 1014, {k: 'clear'}, {pose: () => ({work: 'shift', face: 1, why: 'guard'})});
  return /waits as a common guard/.test(R.bad || '') ? [] : fail('lairs', `a master idling as a common guard was not caught (${R.bad || 'passed'}).`, 'tools/police/waitfoes281.mjs'); }
/* sound (tools/police/sound283.mjs): an event the view draws with no entry in audio/hear.js must be caught, and
   reading the cues must not be allowed to change a contract */
async function soundCanary(){ const R = await imp('src/sim/run.js');
  // the shipped engine passes its own data and sim checks
  const clean = (await SND283.data()).filter(f => f.sev === 'error').length + (await SND283.sim({seeds: [7], ticks: 1500})).filter(f => f.sev === 'error').length;
  if (clean) return fail('sound', 'the data and sim checks flag the shipped engine.', 'tools/police/sound283.mjs');
  // the sim check's method is sharp enough: a reader that nudges a hero (as a bad cue read would) makes the run diverge
  const sig = r => r.heroes.map(h => h.x.toFixed(5)).join('|') + ' ' + r.gold + ' ' + r.tick;
  const play = (seed, bad) => { const r = R.newRun({seed}); let h = 0; for (let i = 0; i < 1500 && !r.result; i++){ R.step(r); if (bad && r.tick === 500 && r.heroes[0]) r.heroes[0].x += 1e-4; h = SND283.fold(h, sig(r)); } return h; };      /* (folded tick by tick, as the sim check reads it) */
  return play(7, false) !== play(7, true) ? [] : fail('sound', 'the sim check would not catch a cue read that nudged the run.', 'tools/police/sound283.mjs'); }

export const CANARIES = [
  {name: 'a war built again without its answers', guards: 'sim:the Ashfall War built again a slice at a time, the one-pass replay\'s war (412)', fn: async () => (await AF412.canary()) ? [] : fail('a war built again without its answers', 'a war built again with its recorded answers dropped matched the one-pass replay', 'tools/police/ashfall412.mjs')},
  {name: 'a deeper floor paying every kill in full', guards: 'sim:the reward split: a deeper floor pays its usual total, the boss on top (wishlist 1)', fn: async () => (await SPLIT416.canary()) ? [] : fail('a deeper floor paying every kill in full', 'a deeper floor paid no more than the usual one with its share left out')},
  {name: 'a monster cut in strips', guards: 'data:a monster\'s body in one piece, in every frame (423)', fn: async () => (await import('./onebody423.mjs')).canary() ? [] : fail('a monster cut in strips', 'a wolf, a serpent and a giant cut through were not all caught.', 'tools/police/onebody423.mjs')},
  {name: 'a master with its turns taken out', guards: 'live:boss phases: every master turns at its marks (R10c)', fn: async () => (await PH10C.canary()) ? [] : fail('a master with its turns taken out', 'a master stripped of its turns went unnoticed', 'tools/police/phases_r10c.mjs')},
  {name: 'a set power played nowhere', guards: 'data:the Armoury Plan, the south: powers played, art, tips, names (iq-m5-353)', fn: async () => AR353.canary() ? [] : fail('a set power played nowhere', 'a power kind the fight never plays was not caught.', 'tools/police/armoury353.mjs')},
  {name: 'the old flat wash of snow', guards: 'world:real winter snow, trees by the month (iq-m5-336k)', fn: async () => (await SN336K.canary()) ? [] : fail('the old flat wash of snow', 'the old flat white wash over the lawn, or a blossom tree in flower out of spring, was not caught.', 'tools/police/snow336k.mjs')},
  {name: 'walkers across the grass', guards: 'live:walkers keep to the ways: the grass costed, guards on the lanes (15 Dec)', fn: async () => (await LV336G.waysCanary()) ? [] : fail('walkers across the grass', 'with the grass not costed the walkers cut across it unseen', 'src/sim/path.js')},
  {name: 'a hero walled in at the Quarter', guards: 'live:leaving the Quarter: never stuck at the gate, every stage (iq-m5-336g)', fn: async () => (await LV336G.canary()) ? [] : fail('a hero walled in at the Quarter', 'a hero at home with no way to the gate was not caught.', 'tools/police/leave200.mjs')},
  {name: 'a guard standing idle', guards: 'live:the guild\'s guards on their rounds (iq-m5-336a)', fn: async () => (await G336A.canary()) ? [] : fail('a guard standing idle', 'a guard left standing with no job was not caught.', 'tools/police/guards336a.mjs')},
  {name: 'a guard walked through a wall', guards: 'live:guards never walk through anything (iq-m5-397)', fn: async () => (await GP397.canary()) ? [] : fail('a guard walked through a wall', 'a guard put inside a wall was not caught.', 'tools/police/guardpaths397.mjs')},
  {name: 'a bar of counter cubes', guards: 'world:furniture that spans cells', fn: async () => (await SP330.canary()) ? [] : fail('a bar of counter cubes', 'a bar of three counter cubes or two chairs side by side was not caught, or two chairs back to back were')},
  {name: 'a lone trap plate in the open', guards: 'world:traps where the way must cross them, larger in larger rooms (412)', fn: async () => (await TR412.canary()) ? [] : fail('a lone trap plate in the open', 'a single plate laid in a room\'s open floor, or a passage row cut short with a way past it, was not caught', 'tools/police/traps412.mjs')},
  {name: 'two tombs cut to one cell', guards: 'world:dungeon pieces whole', fn: async () => (await DP330.canary()) ? [] : fail('two tombs cut to one cell', 'two one-cell sarcophagi side by side or a three-cell seal drawn as three doors were not caught, or two urns side by side were')},
  {name: 'a patron in the candelabra', guards: 'world:the sweep: nobody inside furniture', fn: async () => (await SW7.canary()) ? [] : fail('a patron in the candelabra', 'a walker deep in a solid cell was not caught, or one against its edge was')},
  {name: 'a gap in the war\'s wall', guards: 'data:the war field drawn whole', fn: async () => WFX.canary() ? [] : fail('a gap in the war\'s wall', 'a run with a cell missing or a shadowless model was not caught')},
  {name: 'a boss blown up past its pixels', guards: 'data:the sweep: bosses and mobs in 3D', fn: async () => (await SW7.upCanary()) ? [] : fail('a boss blown up past its pixels', 'the Bone Warden drawn at twice its old pixels was not caught')},
  {name: 'a scene\'s edge hidden by the fill', guards: 'static:the sweep: a scene\'s edge in its country', fn: async () => SW7.marginCanary() ? [] : fail('a scene\'s edge hidden by the fill', 'the margin painted before the fill was not caught')},
  {name: 'a flat northern figure', guards: 'data:the north lit (N9b)', fn: async () => SW7.north9bCanary() ? [] : fail('a flat northern figure', 'a figure of one tone was read as lit')},
  {name: 'names piled on a huddle', guards: 'data:the sweep: names over a huddle', fn: async () => (await SW7.namesCanary()) ? [] : fail('names piled on a huddle', 'names laid where they stood, over each other and the bars, were not caught')},
  {name: 'a tag on everyone', guards: 'data:the sweep: tags over outsiders', fn: async () => (await SW7.tagsCanary()) ? [] : fail('a tag on everyone', 'a tag over our own people and over each of a group was not caught')},
  {name: 'a flat sticker of a boss', guards: 'data:the sweep: bosses and mobs in 3D', fn: async () => SW7.mobCanary() ? [] : fail('a flat sticker of a boss', 'a sprite of one flat tone was not caught, or a banded one was')},
  {name: 'pieces copied along a row', guards: 'world:the Quarter rework, part 2: runs, rugs, trophies (iq-m5-336b)', fn: async () => (await R336B.canary()) ? [] : fail('pieces copied along a row', 'five identical fence pieces in a row, a rug of two pieces or a trophy on a front wall was not caught.', 'tools/police/runs336b.mjs')},
  {name: 'a building past the Quarter\'s wall', guards: 'world:every guild building inside the Quarter\'s wall (iq-m5-336j)', fn: async () => (await I336J.canary()) ? [] : fail('a building past the Quarter\'s wall', 'the lodge and the house laid past the old wall, or the house finished before the family is home, were not caught.', 'tools/police/inside336j.mjs')},
  {name: 'a side table level with the high table', guards: 'world:pieces drawn in their true order (iq-m5-341)', fn: async () => (await D341.canary()) ? [] : fail('a side table level with the high table', 'with the two-cell tie-break off, the family\'s side table sorting level with the high table\'s end was not caught.', 'tools/police/depth341.mjs')},
  {name: 'the man at the high table behind his own chair', guards: 'world:nobody drawn behind their own seat (437)', fn: async () => (await T437.canary()) ? [] : fail('the man at the high table behind his own chair', 'with people changing places across the pieces between them, a sitter sent behind their seat by somebody passing was not caught.', 'tools/police/tie437.mjs')},
  {name: 'feast boards drawn away from their cells', guards: 'world:the great hall\'s feast boards and benches drawn where they stand (414)', fn: async () => (await SG414.canary()) ? [] : fail('feast boards drawn away from their cells', 'with the sections laid as 412 laid them (the picture\'s offset counted twice), the moved boards were not caught.', 'tools/police/seg414.mjs')},
  {name: 'pillars among the great hall hearth\'s seats', guards: 'world:the great hall\'s hearth and high seat in clear sight (412)', fn: async () => (await SG412.canaryNook()) ? [] : fail('pillars among the great hall hearth\'s seats', 'with the hearth\'s nook closed, the arcade\'s pillars beside its seats were not caught.', 'tools/police/sight412.mjs')},
  {name: 'pillars before the great hall\'s hearth', guards: 'world:the great hall\'s hearth and high seat in clear sight (412)', fn: async () => (await SG412.canary()) ? [] : fail('pillars before the great hall\'s hearth', 'with the hearth\'s bay closed, the arcade\'s pillars standing in front of the fire were not caught.', 'tools/police/sight412.mjs')},
  {name: 'a great hall too small for the roster', guards: 'world:the Guild Quarter spread out, the great hall seating the roster (iq-m5-348)', fn: async () => (await Q348.canary()) ? [] : fail('a great hall too small for the roster', 'tables laid for a tenth of the roster were not caught.', 'tools/police/quarter348.mjs')},
  {name: 'the Quarter grown on its own ground', guards: 'world:the Guild Quarter grown tier by tier, the lodge\'s loft (iq-m5-336a)', fn: async () => (await Q336A.canary()) ? [] : fail('the Quarter grown on its own ground', 'a wing laid over a lane or a bed on the lodge\'s living floor was not caught.', 'tools/police/quarter336a.mjs')},
  {name: 'the hourly sim crashing', guards: 'data:the hourly and daily sim run without a crash (iq-m5-327)', fn: async () => HR327.canary() ? [] : fail('the hourly sim crashing', 'a branch naming a variable it never declared was not caught.', 'tools/police/hourly327.mjs')},
  {name: 'the Cult\'s web', guards: 'sim:the Cult\'s web: Heralds, cells and schemes (iq-m5-346)', fn: async () => CU346.canary() ? [] : fail('the Cult\'s web', 'a web shown before rank D, a cell that never raised another, a clue not learned, a hold under another name, a scheme that never landed, a count of what is left or another web from the same seed was not caught.', 'tools/police/cult346.mjs')},
  {name: 'the Cult\'s last raid', guards: 'sim:the Ashen Cult\'s last raid: planned once, warned, sized, the Cult broken (iq-m5-395)', fn: async () => LR395.canary() ? [] : fail('the Cult\'s last raid', 'a raid planned twice, too small, unwarned or a Cult that never broke was not caught')},
  {name: 'a relic taken by a roll', guards: 'sim:the trophy hall broken into: a relic taken only by the fight at its door, both ways (iq-m5-403)', fn: async () => RR403.canary() ? [] : fail('a relic taken by a roll', 'a strong raid that never broke into the trophy hall, or a weak one that did, was not caught', 'tools/police/relicraid403.mjs')},
  {name: 'the Cult pushed back and warned', guards: 'sim:the Cult pushed back and its raids warned (iq-m5-327)', fn: async () => CU327.canary() ? [] : fail('the Cult pushed back and warned', 'a Grade II win that left the meter, a crusade that let it rise or go under 0, an unwarned raid or a squad that ignored an urgent notice was not caught.', 'tools/police/cult327.mjs')},
  {name: 'the north\'s uniques', guards: 'live:the north\'s uniques in play (M6.11c)', fn: async () => NU368.judge(NU368.CANARY).length === 2 ? [] : fail('the north\'s uniques', 'a unique whose own thing never happened or a contract that stood still was not caught.', 'tools/police/northunique368.mjs')},
  {name: 'off-hands from behind', guards: 'data:off-hands from behind: every shield, book, quiver and lute its own back, the rest a stated reason', fn: async () => OB23.canary()},
  {name: 'climbs together: a fourth party and a Nemesis beside the Company', guards: 'data:climbs together: three parties, never a Nemesis, a wing a party, every guild credited (R10 U6)', fn: async () => (await TOG10.canary()).length ? [] : fail('climbs together', 'a fourth party and a Nemesis beside the Company were not caught.')},
  {name: 'team-ups: a squad climbing as a stranger, a war that ignores the line-up', guards: 'data:team-ups: squads and guilds picked for the Unending and the Ashfall War (iq-m5-403)', fn: async () => (await TU403.canary()).every(Boolean) ? [] : fail('team-ups', 'a squad climbing unmarked as the guild\'s own, or a war ignoring the line-up picked, was not caught.', 'tools/police/teamups403.mjs')},
  {name: 'ally calls: a squad offered while every one of it is wounded', guards: 'sim:ally calls: squads offered by the hour, the user picks, the fight settled by gear (411)', fn: async () => (await AS411.canary()).every(Boolean) ? [] : fail('ally calls', 'a squad offered for an ally\'s call with every one of it wounded was not caught.', 'tools/police/allysquad411.mjs')},
  {name: 'the squads push the Cult back as far as the Company', guards: 'sim:the Cult and the squads: a tenth as far, capped a day; SEND HELP; the urgent notice\'s squad (412)', fn: async () => (await CU412.canary()).every(Boolean) ? [] : fail('the Cult and the squads', 'a squad\'s win pushing the Cult back as far as the Company\'s was not caught.', 'tools/police/cult412.mjs')},
  {name: 'canvas tents: a tent with a stone wall', guards: 'world:canvas tents: no tent draws a stone wall (R10)', fn: async () => (await TNT10.canary()).length ? [] : fail('canvas tents', 'a tent with a stone wall cell was not caught.')},
  {name: 'the climb: a warden that opens nothing, a Company left on the stair', guards: 'data:the climb: floors, landings, wardens, bands, down by the lift while away (R10)', fn: async () => CLB10.canary()},
  {name: 'the climax: a snapshot that replays differently', guards: 'sim:the war\'s climax replayed from its snapshot ends as it did (R10)', fn: async () => FIN10.climaxCanary()},
  {name: 'the finale: a beat left out, due again once seen', guards: 'data:the finale: eight beats, every mark\'s scene, due once (R10)', fn: async () => FIN10.canary()},
  {name: 'Ascension: a mark past its cap, a rank that gives renown', guards: 'data:Ascension from 100: ranks by banked XP, marks capped, no renown (R9)', fn: async () => ASC9.canary()},
  {name: 'blows with a body', guards: 'sim:blows with a body: wound up, met by a shield or a step, never spammed', fn: async () => BLW.canary()},
  {name: 'the chunky berserker', guards: 'data:the chunky berserker: Brynja always, about half by name, his own rig rows and weapons (R6 U6)', fn: async () => BR346.canary()},
  {name: 'the north\'s uniques and named epics', guards: 'data:the north\'s uniques and named epics: each held to its region and base, each new power played, each named epic its master\'s own, every piece drawn (G22)', fn: async () => NU22.canary()},
  {name: 'the north\'s sets I', guards: 'data:the north\'s sets I: each power plays, each quest in its region, every piece drawn (G21)', fn: async () => NS21.canary()},
  {name: 'the roadmap ledger', guards: 'data:the roadmap ledger', fn: async () => LEDGER.canary()},
  {name: 'the atlas\'s pages', guards: 'data:the atlas\'s pages: every sprite read back from its own page (G21)', fn: async () => AP21.canary()},
  {name: 'the high dungeons', guards: 'data:the high dungeons: every rank opens some by the hall', fn: async () => HDUN.canary() ? [] : fail('the high dungeons', 'a dungeon known too early, two under one title and a pair on one spot went unseen.', 'tools/police/highdungeons.mjs')},
  {name: 'the north\'s dungeons', guards: 'data:the north\'s dungeons held whole (M6.8)', fn: async () => (await ND368.canary()) ? [] : fail('the north\'s dungeons', 'an epic plan under an ordinary site, a dungeon open too early or Karrowdeep open before its time was not caught.', 'tools/police/northdeeps368.mjs')},
  {name: 'the north\'s big bodies', guards: 'live:the north\'s big bodies: a footprint, never in a wall, reached (M6.8)', fn: async () => BB368.CANARY.every(r => BB368.judge(r).length) && !BB368.judge({big: 1, inWall: 0, hit: 1, ended: true}).length ? [] : fail('the north\'s big bodies', 'a record with no big body, one in a wall, one never reached or a contract never ended was not caught (or a clean one was).', 'tools/police/bigbodies368.mjs')},
  {name: 'monsters on patrol', guards: 'live:monsters on patrol: set, met, never a master, nobody still (iq-m5-353)', fn: async () => PT353.canary() ? [] : fail('monsters on patrol', 'a record with no patrol, none met, a master on its rounds, two plays apart or a foe still with no reason was not caught (or a clean one was).', 'tools/police/patrol353.mjs')},
  {name: 'the Ashfall War', guards: 'sim:the Ashfall War played to its end (AW2, AW3)', fn: async () => await WAR.canary() ? [] : fail('the Ashfall War', 'a war with the Ember Heart weaker than the parts, a hero fallen and not carried back or no end was not caught (or a sound one was).', 'tools/police/war.mjs')},
  {name: 'fights start realistically', guards: 'live:fights start realistically: the beat, ambushers, nobody still (iq-m5-327)', fn: async () => FT327.canary() ? [] : fail('fights start realistically', 'a record with no beat, a charger readying, a blow struck while readying, no hero readying or a foe still with no reason was not caught (or a clean one was).', 'tools/police/fight327.mjs')},
  {name: 'talk that is true', guards: 'live:the hall talks, and says what is so', fn: async () => (await TT428.canary()) ? [] : fail('talk that is true', 'the Company said to be back while in a dungeon, a line no claim tests, or a bubble on a long slanting pointer, was not caught.', 'tools/police/talktruth.mjs')},
  {name: 'a crowded fight', guards: 'data:a crowded fight never adds up to white (iq-m5-434)', fn: async () => CF434.canary() ? [] : fail('a crowded fight', 'two dozen effects laid whole on one spot were not caught.', 'tools/police/crowdfx434.mjs')},
  {name: 'a reel that forgets when he left', guards: 'data:while you were gone (457)', fn: async () => { const w = await GR457.canary(); return w ? fail('a reel that forgets when he left', w, 'tools/police/gonereel457.mjs') : []; }},
  {name: 'a big moment that keeps the view from a finger', guards: 'data:big moments (457)', fn: async () => { const w = await BM457.canary(); return w ? fail('a big moment that keeps the view from a finger', w, 'tools/police/bigmoment457.mjs') : []; }},
  {name: 'a director that never holds a view', guards: 'data:the director and the clean screen (457)', fn: async () => { const w = await DR457.canary(); return w ? fail('a director that never holds a view', w, 'tools/police/director457.mjs') : []; }},
  {name: 'Alastair\'s bar lost in the crowd', guards: 'data:Alastair\'s health over his head in every fight (456)', fn: async () => { const w = await EB456.canary(); return w ? fail('Alastair\'s bar lost in the crowd', w, 'tools/police/embar456.mjs') : []; }},
  {name: 'a friend greeted as new', guards: 'data:a hello once, then friends (456)', fn: async () => { const w = await WL456.canary(); return w ? fail('a friend greeted as new', w, 'tools/police/welcome456.mjs') : []; }},
  {name: 'a cleric calling the party in', guards: 'data:words that fit the speaker\'s place in a fight (441)', fn: async () => { const w = await FP441.canary(); return w ? fail('a cleric calling the party in', w, 'tools/police/fightplace441.mjs') : []; }},
  {name: 'mishaps', guards: 'data:mishaps: burnt dinners, pranks, lost bets', fn: async () => await MS461.canary() ? [] : fail('mishaps', 'everybody taking a prank alike, and cards won by nobody in particular')},
  {name: 'body language', guards: 'data:body language: laughing, sulking, hugging', fn: async () => await BT460.canary() ? [] : fail('body language', 'people who hear a joke, and friends who meet, and show nothing')},
  {name: 'talk between people', guards: 'live:nobody talks to nobody, and talk comes and goes as in life', fn: async () => await LS431.canary() ? [] : fail('talk between people', 'a guard talking alone on the grounds, or a hall that chatters all night, was not caught (or two by the fire were).', 'tools/police/listener431.mjs')},
  {name: 'other guilds\' people handed our own talk', guards: 'live:other guilds\' people talk too, inside dungeons', fn: async () => (await DP428.strangersCanary()) ? [] : fail('talk inside dungeons', 'people of another guild saying what is only ours to say was not caught.', 'tools/police/deeptalk.mjs')},
  {name: 'talk that belongs to a place', guards: 'live:a scene with its talk ends as without it (461)', fn: async () => (await PT461.canary()) ? [] : fail('talk that belongs to a place', 'a line no founder could say, or a scene its talk had changed, was not caught.', 'tools/police/placetalk.mjs')},
  {name: 'talk inside dungeons', guards: 'live:talk inside dungeons: quiet in danger, never twice', fn: async () => (await DP428.canary()) ? [] : fail('talk inside dungeons', 'small talk with a foe close at hand was not caught.', 'tools/police/deeptalk.mjs')},
  {name: 'memories rare and earned', guards: 'sim:memories rare and earned, talk varied', fn: async () => (await T326.canary()) ? [] : fail('memories rare and earned', 'a span full of looking back, a memory said twice in a day or a hundred lines of one line was not caught.', 'tools/police/talk326.mjs')},
  {name: 'memory that keeps climbing', guards: 'live:a long watch holds its memory, then plays offline (iq-m5-325)', fn: async () => MEM325.canary() ? [] : fail('memory that keeps climbing', 'a watch whose heap and canvases kept climbing, with five towns kept, was not caught (or a watch that held was failed).', 'tools/police/mem325.mjs')},
  {name: 'rival compounds crossed', guards: 'data:rival compounds laid out their own way (iq-m5-306)', fn: async () => (await RL306.canary()) ? [] : fail('rival compounds crossed', 'a hall whose way in is walled off was not caught.', 'tools/police/rivallayout306.mjs')},
  {name: 'the ranges', guards: 'data:town buildings as ranges, never one great roof (R10b)', fn: async () => (await RG10.canary()) ? [] : fail('the ranges', 'a part past its footprint or one great roof over a building was not caught.', 'tools/police/ranges10b.mjs')},
  {name: 'the mass grammar', guards: 'data:the mass grammar: masses inside their footprints (iq-m5-306)', fn: async () => (await MS307.canary()) ? [] : fail('the mass grammar', 'a tower past its footprint or two masses on one ground was not caught.', 'tools/police/masses307.mjs')},
  {name: 'the Quarter\'s lights', guards: 'world:the Quarter lit at night, every lamp a real light (iq-m5-306)', fn: async () => (await QL306.canary()) ? [] : fail('the Quarter\'s lights', 'a lamp lit by day, a lantern with no light or a lit window with nobody inside was not caught.', 'tools/police/lights306.mjs')},
  {name: 'everyday talk', guards: 'data:everyday talk, fitted to the moment (iq-m5-307)', fn: async () => (await TH307.everydayCanary()) ? [] : fail('everyday talk', 'a voice with too few lines or a tag nothing holds was not caught.', 'tools/police/talkhook.mjs')},
  {name: 'talk bank moods', guards: 'data:talk bank moods the engine knows (iq-m5-307)', fn: async () => (await TH307.bankMoodsCanary()) ? [] : fail('talk bank moods', 'a line keyed with a mood nobody knows was not caught')},
  {name: 'talk everywhere', guards: 'data:talk everywhere: every event kind has its row and its lines (iq-m5-307)', fn: async () => (await TH307.canary()) ? [] : fail('talk everywhere', 'a kind with no row or an enforced voice with no line was not caught.', 'tools/police/talkhook.mjs')},
  {name: 'grander casts', guards: 'data:grander casts (iq-m5-308)', fn: async () => (await GR308.canary()) ? [] : fail('grander casts', 'a level-1 skill made grand, foes out of order, a strong shake or the warnings under the casts was not caught.', 'tools/police/grand308.mjs')},
  {name: 'how a curio is found', guards: 'data:how a curio is found, on its page', fn: async () => (await (await import('./handbook.mjs')).curioCanary()) ? [] : fail('how a curio is found', 'a page that leaves out the ways a curio is found, or a new way, was not caught.', 'tools/police/handbook.mjs')},
  {name: 'the camp struck, bodies apart', guards: 'sim:the camp struck: nobody stands inside another (iq-m5-290)', fn: async () => (await SW290.strikeCanary()) ? [] : fail('the camp struck, bodies apart', 'every load set down on one spot was not caught.', 'tools/police/sweep290.mjs')},
  {name: 'the speed box wherever time runs', guards: 'static:the speed box wherever game time runs (iq-m5-290)', fn: async () => (await SW290.canary()) ? [] : fail('the speed box wherever time runs', 'a town card drawn without its speed box was not caught.', 'tools/police/sweep290.mjs')},
  {name: 'the trophy hall shows its trophies', guards: 'data:the trophy hall shows its trophies: walls first, finest nearest the door, the chest last (iq-m5-335l)', fn: async () => (await TR335L.canary()) ? [] : fail('the trophy hall shows its trophies', 'a trophy sent to the chest with a spot free, a spot holding two, or a case in the aisle was not caught', 'tools/police/trophy335l.mjs')},
  {name: 'the treasure room filled by what it holds', guards: 'world:the treasure room filled by what it holds (iq-m5-311)', fn: async () => (await H311.canary()) ? [] : fail('the treasure room filled by what it holds', 'a chamber left barren whatever the gold, or a piece on the loot\'s own cell, was not caught', 'tools/police/hall311.mjs')},
  {name: 'the collections catch up with M6', guards: 'sim:the collections catch up with M6: deeds reached, finds, a rival\'s head taken back (CG1)', fn: async () => (await COLL310.canary()) ? [] : fail('the collections catch up with M6', 'a rival\'s head left on its wall, the beasts\' curios lost or a leaking cap was not caught.', 'tools/police/coll310.mjs')},
  {name: 'the collections: the Rifts and the mythic grades', guards: 'sim:the collections: the Rifts and the mythic grades (CG2)', fn: async () => (await COLL310.canary2()) ? [] : fail('the collections: the Rifts and the mythic grades', 'a heart-shard drawn as a plain shard, a Rift curio held twice or a Rifts\' count out of step was not caught.', 'tools/police/coll310.mjs')},
  {name: 'the path\'s second step holds', guards: 'data:the path\'s second step: forms, names, kinds, casts, icons, looks, rows (iq-m5-319)', fn: async () => (await PATH319.canary()) ? [] : fail('the path\'s second step holds', 'two forms of one title, a skill of a kind the fight never plays, a look with no back or a title too wide for the rows was not caught.', 'tools/police/pathstep319.mjs')},
  {name: 'tomes and deeds keep their secrets', guards: 'sim:tomes and deeds: every tome and deed in the book, nothing unlearned named (iq-m5-312)', fn: async () => (await TOMES312.canary()) ? [] : fail('tomes and deeds keep their secrets', 'a book that names an unlearned skill, counts what is left, drops a deed\'s day or leaves out a tome was not caught.', 'tools/police/tomes312.mjs')},
  {name: 'a wrapped line keeps its colour', guards: 'static:a wrapped line keeps its colour (iq-m5-321)', fn: async () => WC321.canary() ? [] : fail('a wrapped line keeps its colour', 'the haul row coloured by its line index (before iq-m5-321) was not caught')},
  {name: 'Jovane never far from her mother', guards: 'world:the Master Emeritus\'s family in the Quarter: Jovane never far from her mother, their house their own (iq-m5-321)', fn: async () => (await EM321.canary()) ? [] : fail('Jovane never far from her mother', 'a Quarter with the toddler\'s leash cut (she wanders off alone) was not caught by the leash')},
  {name: 'quests in hand are all in the book', guards: 'sim:quests in hand: every open quest in the book, one count (iq-m5-317b)', fn: async () => (await Q317B.canary()) ? [] : fail('quests in hand are all in the book', 'a quest book that leaves out the legends the Company holds was not caught.', 'tools/police/quests317b.mjs')},
  {name: 'skill slots hold', guards: 'data:skill slots: set down stays free, carry fills, a chosen slot replaced (iq-m5-314)', fn: async () => (await SLOTS314.canary()) ? [] : fail('skill slots hold', 'a Steward that picks back a skill set down was not caught.', 'tools/police/skillslots314.mjs')},
  {name: 'a new land open early, a waypoint on an older road', guards: 'data:the new lands: opened by rank, reached from both seats', fn: async () => (await NEWL.canary()) ? [] : fail('a new land open early, a waypoint on an older road', 'Neither a land open before its rank nor a waypoint laid on an older road was caught.')},
  {name: 'a piece with no shadow, a sight\'s small things left out', guards: 'world:a shadow under everything that stands (458)', fn: async () => (await (await import('./shade458.mjs')).canary()) ? [] : fail('a piece with no shadow, a sight\'s small things left out', 'A piece that throws no shadow, or one left out where the ground holds none, was not caught.', 'tools/police/shade458.mjs')},
  {name: 'a land half built, a sight under cloud, a bare country', guards: 'world:the new lands lie clear and full on every realm', fn: async () => DOWNS458.judge({full: [['dungeons', 4, 24]], lost: ['kitedown'], bare: [['The White Downs', .39]]}).length === 3 ? [] : fail('a land half built, a sight under cloud, a bare country', 'A half built, clouded or bare land was not caught.')},
  {name: 'the Downs open too soon, a master\'s name twice, a strong new guild', guards: 'data:the White Downs: its places, masters, guild and pace', fn: async () => DOWNS458.judge({early: ['ramsfold'], masters: [['a', 'X'], ['b', 'X']], guilds: [[30, 9]]}).length === 3 ? [] : fail('the Downs open too soon, a master\'s name twice, a strong new guild', 'A land open at rank F, a master\'s name used twice or a guild founded strong was not caught.')},
  {name: 'a border ruled straight', guards: 'world:the new lands: no border straight, nothing old under the cloud', fn: async () => (await NEWL.canaryGround()) ? [] : fail('a border ruled straight', 'A border drawn with a ruler was not caught.')},
  {name: 'a mirrored seat read through the one transform', guards: 'data:Moving the Seat: one place in the middle, the item at rank A, the words', fn: async () => (await SEATM.canaryMirror()) ? [] : fail('a mirrored seat read through the one transform', 'a reader ignoring mx was not caught.', 'tools/police/seat.mjs')},
  {name: 'the vault\'s convoy settled by a roll', guards: 'sim:Moving the Seat: paid in parts, rooms raised, the hall moved, once only', fn: async () => (await SEATM.canaryConvoy()) ? [] : fail('a convoy won now and lost then by the same sides passed the check')},
  {name: 'the seat moved only at rank A', guards: 'data:Moving the Seat: one place in the middle, the item at rank A, the words', fn: async () => (await SEATM.canary()) ? [] : fail('the seat moved only at rank A', 'a move offered before rank A was not caught.', 'tools/police/seat.mjs')},
  {name: 'a northern set II\'s power the fight never reads', guards: 'data:the north\'s sets II and first ancestral sets: each power plays, every piece drawn (R8)', fn: async () => (await R8.canaryG23()) ? [] : fail('a northern set II\'s power the fight never reads was not caught')},
  {name: 'a raid let over the shut passes', guards: 'sim:the north\'s own guilds and the passes in winter (R8)', fn: async () => (await R8.canaryNriv()) ? [] : fail('a raid let over the shut passes was not caught')},
  {name: 'a mythic set\'s power the fight never reads', guards: 'data:the mythic ancestral sets: five pieces, each power plays, every piece drawn (R8)', fn: async () => (await R8.canaryMythic()) ? [] : fail('a mythic set\'s power the fight never reads was not caught')},
  {name: 'a story epic left its old size', guards: 'data:the story epics grown by about half, saves kept (R8)', fn: async () => (await R8.canaryStory()) ? [] : fail('a story epic left its old size was not caught')},
  {name: 'an elder beast with no prize of its own', guards: 'data:the north\'s elder beasts: art, moves, fields, prizes, heads, spoor (R8)', fn: async () => (await R8.canaryElder()) ? [] : fail('an elder beast with no prize of its own was not caught')},
  {name: 'a firebreak held for nothing', guards: 'sim:the north together: Greyhedge\'s firebreak and the sledge train (R8)', fn: async () => (await R8.canaryNtog()) ? [] : fail('a firebreak held for nothing', 'A held firebreak that pushed nothing back was not caught.', 'tools/police/r8.mjs')},
  {name: 'a ring in a keepsake slot', guards: 'data:the epics\' keepsakes: slots by level, nothing else in them (R8)', fn: async () => (await R8.canaryKeep()) ? [] : fail('a ring in a keepsake slot', 'A ring let into a keepsake slot was not caught.', 'tools/police/r8.mjs')},
  {name: 'the Starfall only after a great star', guards: 'data:the Starfall and Beyond the Hoarfast (R8)', fn: async () => (await R8.canaryStar()) ? [] : fail('the Starfall only after a great star', 'The Starfall offered with no great star was not caught.', 'tools/police/r8.mjs')},
  {name: 'an epic\'s way offered by a choice', guards: 'data:the north\'s epics doubled, their ways and their saves (R8)', fn: async () => (await R8.canary()) ? [] : fail('an epic\'s way offered by a choice', 'A stage on a way no choice offers was not caught.', 'tools/police/r8.mjs')},
  {name: 'a chapter house only grows at its rank', guards: 'sim:the Steward sets spare hands to work, your pick kept; a saved hero kept for the Company', fn: async () => (await R3.canaryStage()) ? [] : fail('a chapter house only grows at its rank', 'A chapter house raised before its rank was not caught.', 'tools/police/r3.mjs')},
  {name: 'a job you picked stays yours', guards: 'sim:the Steward sets spare hands to work, your pick kept; a saved hero kept for the Company', fn: async () => (await R3.canary()) ? [] : fail('a job you picked stays yours', 'A Steward overriding your picked job was not caught.', 'tools/police/r3.mjs')},
  {name: 'Alastair only once the family is home', guards: 'data:Alastair in battle: joins every major battle once home, said beforehand, drawn; the retinues', fn: async () => (await EMER.canary()) ? [] : fail('Alastair only once the family is home', 'Alastair joining before the family is home was not caught.', 'tools/police/emeritus.mjs')},
  {name: 'a founder\'s moment only on the founder', guards: 'data:the founders\' moments: each founder\'s own, never on anyone else, growing at 40 and 80', fn: async () => (await FOUNDERS.canary()) ? [] : fail('a founder\'s moment only on the founder', 'a moment given to anyone sharing a founder\'s name was not caught.', 'tools/police/founders.mjs')},
  {name: 'camp followers kept out of harm', guards: 'sim:grand camp: the followers at the way in by day and the camp by night, never in a fight', fn: async () => (await (await import('./grandcamp.mjs')).canary()) ? [] : fail('camp followers kept out of harm', 'a follower on unseen ground, beside an awake foe or in a plain dungeon was not caught.', 'tools/police/grandcamp.mjs')},
  {name: 'skill slots open at 40 and 80', guards: 'data:skill slots: a fifth at level 40, a sixth at 80, locked slots shown (iq-m5-331)', fn: async () => (await SLOTS331.canary()) ? [] : fail('skill slots open at 40 and 80', 'a loadout held to four at every level was not caught.', 'tools/police/slots331.mjs')},
  {name: 'a route that loops into a town and back', guards: 'data:the route line laid on its road: no loops, no shortcut, every kind of journey (iq-m5-333)', fn: async () => (await ROUTE333.canary()) ? [] : fail('a route that loops into a town and back', 'a line with a town\'s spur in it was not caught, or the same line laid still looped.', 'tools/police/route333.mjs')},
  {name: 'a called-back squad walks home', guards: 'data:the raiders\' road and the raid watched (iq-m5-197)', fn: async () => (await RAID205.turnedFaults(true)).some(x => /jumps/.test(x)) ? [] : fail('a called-back squad walks home', 'a squad turned from the road and called back the old way, home at once from wherever it had turned, was not caught')},
  {name: 'an older save\'s bonds dropped', guards: 'data:squads to a hunt from wherever they are: the road cut, nobody left behind, an older save\'s bonds dropped (iq-m5-332)', fn: async () => (await HUNTWAY.canary()) ? [] : fail('an older save\'s bonds dropped', 'a load that keeps an older save\'s bonds was not caught.', 'tools/police/huntway332.mjs')},
  {name: 'passives always on', guards: 'data:passives always on: never in a slot, applied when not carried (iq-m5-318)', fn: async () => (await PASSIVE318.canary()) ? [] : fail('passives always on', 'a loadout that puts a passive in a slot was not caught.', 'tools/police/passive318.mjs')},
  {name: 'code hidden by a line comment', guards: 'static:code hidden by a line comment', fn: () => CML.canary()},
  {name: 'the known failures', guards: 'the baseline (tools/police/known.mjs)', fn: () => KN.canary()},
  {name: 'the pace guard', guards: 'sim:the pace guard', fn: () => PACE.canary()},
  {name: 'raiding rival halls', guards: 'sim:raids on rival halls over weeks (iq-m5-276)', fn: async () => (await import('./raid276.mjs')).canary()},
  {name: 'a rival hall holds its gate', guards: 'data:raiding rival halls (iq-m5-276)', fn: async () => { const why = await (await import('./raid276.mjs')).canaryGate(); return why ? fail('a rival hall holds its gate', why + '.', 'tools/police/raid276.mjs') : []; }},
  {name: 'the war chest (insurance, ransom, sellswords)', guards: 'data:raiding rival halls (iq-m5-276)', fn: async () => (await import('./raid276.mjs')).canaryChest()},
  {name: 'sound never touches the sim', guards: 'sim:sound never touches the sim, data:every place and effect has a sound', fn: () => soundCanary()},
  {name: 'every check seeded', guards: 'every check (tools/police/honest.mjs)', fn: async () => {
    const a = await withSeed('x', () => [Math.random(), Math.random()]), b = await withSeed('x', () => [Math.random(), Math.random()]), c = await withSeed('y', () => Math.random());
    const d1 = await withSeed('x', () => Date.now()), d2 = await withSeed('x', () => Date.now()), d3 = await withSeed('y', () => Date.now());
    const s = stream(7), t = stream(7); return a[0] === b[0] && a[1] === b[1] && c !== a[0] && s() === t() && d1 === d2 && d1 !== d3 ? [] : fail('every check seeded', 'the same check drew different numbers or read a different clock, or two checks the same.'); }},
  {name: 'every check isolated', guards: 'every check (honest.mjs snapGlobals)', fn: async () => {
    await withSeed('a', () => { globalThis.document = {stub: 1}; globalThis.__IQ_LEFT = 1; Date.now = () => 1; });
    const ok = !('__IQ_LEFT' in globalThis) && (!globalThis.document || !globalThis.document.stub) && Date.now() > 1e12;
    return ok ? [] : fail('every check isolated', 'a stub one check left behind reached the next.'); }},
  {name: 'a check that cannot set up its case', guards: 'every check (setupFail)', fn: () => setupFail('x', 'y').sev === 'error' ? [] : fail('setupFail', 'it no longer fails.')},
  {name: 'the language engine\'s word rules', guards: 'static:language: the source\'s words', fn: async () => {
    const L = await import('./language.mjs'), bad = ['Welcome to the Godhand hall.', 'A natural 20 against DC 15!', 'On Day 4 they came.', '4 of 14 rooms seen.', 'The colour of the armor.'], good = 'Godhand rides out at dawn; LUCKY! SHRUGS IT OFF.';
    const missed = bad.filter(t => !L.wordFaults(t).length), wrong = L.wordFaults(good).map(r => r.id);
    return !missed.length && !wrong.length ? [] : fail('the language engine', `${missed.length ? `missed ${missed.map(t => `"${t}"`).join(', ')}` : ''}${wrong.length ? ` flagged a clean line (${wrong.join(', ')})` : ''}.`, 'tools/police/language.mjs'); }},
  {name: 'deploy checks play one guild', guards: 'static:deploy checks play one guild', fn: () => FG430.canary() ? [] : fail('deploy checks play one guild', 'a browser tool seeded by the clock was not caught.', 'tools/police/fixedguild.mjs')},
  {name: 'code: no undefined names', guards: 'static:code: no undefined names', fn: () => { const why = LNT330.canary(); return why.length ? fail('code: no undefined names', why.join('; ') + '.', 'tools/police/lint330.mjs') : []; }},
  {name: 'the rules ledger', guards: 'static:the rules ledger', fn: async () => {
    const R = await import('./rules.mjs'), md = '## User rules (standing)\n- **A rule nobody wrote down (1 Jan):** something.\n- English only.\n\n## Code map\n';
    const lines = R.ruleLines(md), orphan = lines.filter(l => !R.RULES.some(e => l.startsWith(e.in)));
    return orphan.length === 1 && /nobody wrote/.test(orphan[0]) ? [] : fail('the rules ledger', `a CLAUDE.md rule with no entry was ${orphan.length ? 'read wrong' : 'not caught'} (${lines.length} lines read).`, 'tools/police/rules.mjs'); }},
  {name: 'nobody left behind', guards: 'live:nobody left behind', fn: () => straggleCanary()},
  {name: 'through the door it opened', guards: 'live:through the door it opened (iq-m5-336h)', fn: async () => { const why = await (await import('./through336h.mjs')).canary(); return why.length ? fail('through the door it opened', why.join('; ') + '.', 'tools/police/through336h.mjs') : []; }},
  {name: 'a room at hand finished', guards: 'live:a room at hand finished (iq-m5-336l)', fn: async () => { const why = await (await import('./hand336l.mjs')).canary(); return why.length ? fail('a room at hand finished', why.join('; ') + '.', 'tools/police/hand336l.mjs') : []; }},
  {name: 'the party walks a hall in a clean file', guards: 'live:the party walks a hall in a clean file (iq-m5-405)', fn: async () => { const why = await (await import('./partywalk405.mjs')).canary(); return why.length ? fail('the party walks a hall in a clean file', why.join('; ') + '.', 'tools/police/partywalk405.mjs') : []; }},
  {name: 'a search finished where it was begun', guards: 'live:a search finished where it was begun (iq-m5-405)', fn: async () => { const why = await (await import('./partywalk405.mjs')).searchCanary(); return why.length ? fail('a search finished where it was begun', why.join('; ') + '.', 'tools/police/partywalk405.mjs') : []; }},
  {name: 'bodies take up space', guards: 'live:bodies take up space', fn: () => collideCanary()},
  {name: 'the continuity engine', guards: 'the continuity engine (src/sim/continuity.js; tools/continuity.mjs, the sim layer)', fn: () => continuityCanary()},
  {name: 'tooltips', guards: 'data:tooltips, static:tooltip keys', fn: () => tipsCanary()},
  {name: 'every file parses', guards: 'static:every file parses', fn: () => syntaxCanary()},
  {name: 'how and the handbook', guards: 'data:how and the handbook', fn: () => handbookCanary()},
  {name: 'the handbook\'s short form', guards: 'data:how and the handbook', fn: () => handbookFormCanary()},
  {name: 'determinism', guards: 'tools/determinism.mjs', fn: () => determinismCanary()},
  {name: 'asking first', guards: 'data:asking first: the card, every change that asks, nothing the game does itself', fn: async () => (await import('./askfirst406.mjs')).canary()},
  {name: 'choices taken back', guards: 'data:choices taken back: every choice button has its way back, or says why not (439)', fn: async () => { const why = await (await import('./takeback439.mjs')).canary(); return why ? fail('choices taken back', why) : []; }},
  {name: 'letting a hero go', guards: 'sim:letting a hero go: refused and allowed, gear, ledger, squads, nothing left dangling', fn: async () => (await import('./dismiss280.mjs')).canary()},
  {name: 'sights only on the way', guards: 'sim:sights: the Steward stops only on the way, never twice a month, capped (iq-m5-309)', fn: async () => (await (await import('./sights309.mjs')).canary()) ? [] : fail('sights only on the way', 'a Steward who stops on the way to your pick, forgets the month or stops for half a day')},
  {name: 'parties together', guards: 'data:parties together: every master drawn, the growth, the crowd\'s floors, the words (iq-m5-330b)', fn: async () => (await import('./raids330b.mjs')).canary()},
  {name: 'the dungeon card and the night\'s camp', guards: 'data:the dungeon\'s card in plain words (iq-m5-330c)', fn: async () => (await import('./dcard330c.mjs')).canary()},
  {name: 'fight endings', guards: 'live:fight endings: the foe leaves, the fallen helped up, nobody left idle (iq-m5-330c)', fn: async () => (await import('./end330c.mjs')).canary()},
  {name: 'roof snow', guards: 'world:snow lying on the buildings: a cap, uneven, never one tone (iq-m5-352)', fn: async () => (await (await import('./roofsnow352.mjs')).canary()) ? [] : fail('roof snow', 'a roof washed one flat white')},
  {name: 'the north\'s ways', guards: 'sim:the north: closed before rank C, older journeys unchanged, every place reachable every month, the passes, the ice road, the moving towns, the places\' own things (iq-m5-352)', fn: async () => (await (await import('./north352.mjs')).canary()) ? [] : fail('the north\'s ways', 'a pass open in winter, a north road walked at rank D or a moving town leaving with the Company')},
  {name: 'the hunts', guards: 'sim:the beasts made usable: the card from anywhere, squads, a waiting room, the fights kept (iq-m5-330)', fn: async () => (await import('./hunts330.mjs')).canary()},
  {name: 'the great beasts', guards: 'sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277)', fn: async () => (await import('./beasts277.mjs')).canary()},
  {name: 'several great beasts at once', guards: 'sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277)', fn: async () => (await import('./beasts277.mjs')).canaryMany()},
  {name: 'Brann rising twice', guards: 'live:the Rising: once a contract, Brann alone (iq-m5-353)', fn: async () => (await (await import('./phoenixdown353.mjs')).canary()) ? [] : fail('Brann rising twice', 'a contract where Brann rose twice was not caught.', 'tools/police/phoenixdown353.mjs')},
  {name: 'gems sold with their piece', guards: 'sim:gems never lost over months (iq-m5-353)', fn: async () => (await (await import('./gems353.mjs')).canary()) ? [] : fail('gems sold with their piece', 'a piece sold with its gems still set was not caught.', 'tools/police/gems353.mjs')},
  {name: 'the phoenix', guards: 'sim:the phoenix: the nest, the rising, the Undying Flame, rivals, Emberlings (iq-m5-337e)', fn: async () => (await import('./phoenix337.mjs')).canary()},
  {name: 'the turning year', guards: 'data:the turning year: seasons, the feast calendar, themed seasons (M6.4)', fn: async () => (await import('./year301.mjs')).canary()},
  {name: 'hero stats', guards: 'data:hero stats: calling, level, gear, drilling; the checks only (M6.6)', fn: async () => (await import('./stats299.mjs')).canary()},
  {name: 'Hollow Rifts', guards: 'sim:Hollow Rifts over weeks at ranks D to A (M6.5)', fn: async () => (await import('./rifts298.mjs')).canary()},
  {name: 'town works that matter', guards: 'sim:town works that matter: prosperity and what each work does (iq-m5-341)', fn: async () => (await (await import('./works341.mjs')).canary()) ? [] : fail('town works that matter', 'a town whose prosperity never climbs, or a plaque out of scale, was not caught.', 'tools/police/works341.mjs')},
  {name: 'other guilds\' calls', guards: 'sim:other guilds\' calls: the Steward\'s switch and joint raids (iq-m5-337a)', fn: async () => (await (await import('./calls337.mjs')).canary()) ? [] : fail('other guilds\' calls', 'a call or joint raid past the rules (ASK ME joined, below rank C, from a Rival, never won, past the band) was not caught.', 'tools/police/calls337.mjs')},
  {name: 'the tourney watched live', guards: 'sim:the Guild Tourney watched live (iq-m5-349)', fn: async () => (await (await import('./left349.mjs')).canary()) ? [] : fail('the tourney watched live', 'a bout shown ending otherwise than settled, the feed telling a bout before it is fought, or the staff house missing from a hall, not caught.', 'tools/police/left349.mjs')},
  {name: 'more with other guilds', guards: 'sim:more with other guilds: asks by warmth, the tourney, raiders in force (iq-m5-344)', fn: async () => (await (await import('./guilds344.mjs')).canary()) ? [] : fail('more with other guilds', 'an ask past its pact\'s step, the Company in the tourney or a warband of the whole roll was not caught.', 'tools/police/guilds344.mjs')},
  {name: 'renown made visible', guards: 'sim:renown made visible: small, capped, read only (iq-m5-345)', fn: async () => (await (await import('./livery345.mjs')).canary()) ? [] : fail('renown made visible', 'a haggle past the cap, or colours read before rank D, was not caught.', 'tools/police/livery345.mjs')},
  {name: 'guilds together', guards: 'sim:guilds together: every flow, and weeks of pacts (iq-m5-291)', fn: async () => (await import('./together291.mjs')).canary()},
  {name: 'waiting monsters', guards: 'live:waiting monsters', fn: () => waitfoesCanary()},
  {name: 'lairs', guards: 'live:waiting monsters', fn: () => lairCanary()},
  {name: 'dashes keep to the floor', guards: 'live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a)', fn: () => dashCanary()},
  {name: 'a scouted raid met at the gate', guards: 'live:a scouted raid met at the gate (iq-m5-289a)', fn: () => gateCanary()},
  {name: 'sleepers, sitters and the struck camp', guards: 'world:sleepers in their beds, every bed and facing (iq-m5-285), world:sitters on their seats, every seat and facing (iq-m5-285), sim:the camp struck before they go (iq-m5-285)', fn: () => campCanary()},
  {name: 'a stalled connection never piles saves up', guards: 'data:the cloud never asks needlessly (iq-m5-289)', fn: async () => { const {spawnSync} = await import('child_process'); const r = spawnSync(process.execPath, ['tools/cloudstall292.mjs', '--canary'], {cwd: ROOT, encoding: 'utf8'}); return r.status !== 0 && /piled up/.test(r.stdout) ? [] : fail('a stalled connection never piles saves up', 'saves sent behind a stalled one were not caught.', 'tools/cloudstall292.mjs'); }},
  {name: 'the cloud never asks needlessly', guards: 'data:the cloud never asks needlessly (iq-m5-289)', fn: async () => (await CL289.canary()) ? [] : fail('the cloud never asks needlessly', 'iq-m5-288\'s settle (the card on coming back after playing on offline) was not caught.', 'tools/cloudresume289.mjs')},
  {name: 'monsters never stand about ignored', guards: 'live:monsters never stand about ignored (iq-m5-289)', fn: () => ghostCanary()},
  {name: 'a hard line in the light', guards: 'data:no hard edge in the light (iq-m5-424)', fn: () => lightCanary()},
  {name: 'a watched scene drawn whole', guards: 'data:a watched scene drawn whole, its buttons kept (431)', fn: async () => { const why = (await import('./scenewhole431.mjs')).canary(); return why ? [] : fail('a watched scene drawn whole', 'a tourney drawn without its people was not caught.', 'tools/police/scenewhole431.mjs'); }},
  {name: 'another guild\'s hall lived in while it is raided', guards: 'world:another guild\'s hall lived in while it is raided', fn: async () => { const why = await (await import('./rivallife.mjs')).canary(); return why ? fail('another guild\'s hall lived in while it is raided', why + '.', 'tools/police/rivallife.mjs') : []; }},
  {name: 'a raid\'s numbers and ground', guards: 'data:a raid\'s numbers and ground (iq-m5-425)', fn: async () => { const why = await (await import('./raid425.mjs')).canary(); return why ? fail('a raid\'s numbers and ground', why + '.', 'tools/police/raid425.mjs') : []; }},
  {name: 'a crowded dungeon page', guards: 'data:a crowded dungeon page: every button a thumb\'s size, clear of the foot (438)', fn: async () => (await import('./dunpage438.mjs')).canary()},
  {name: 'the lasting line clear of cards', guards: 'data:the lasting line clear of cards and buttons (437)', fn: async () => (await import('./stirline437.mjs')).canary()},
  {name: 'a clear missing from the rankings', guards: 'sim:every guild\'s figures counted the same way', fn: async () => { const why = await (await import('./guildperf.mjs')).canary(); return why ? fail('a clear missing from the rankings', why, 'tools/police/guildperf.mjs') : []; }},
  {name: 'a rival hero on two parties', guards: 'sim:the other guilds grow by what they do', fn: async () => { const why = await (await import('./rivalsgrow.mjs')).canary(); return why ? fail('a rival hero on two parties', why, 'tools/police/rivalsgrow.mjs') : []; }},
  {name: 'orders for the night', guards: 'sim:orders for the night', fn: async () => { const why = await (await import('./nightorders.mjs')).canary(); return why ? fail('orders for the night', why, 'tools/police/nightorders.mjs') : []; }},
  {name: 'a stirring dungeon dealt with', guards: 'sim:a stirring dungeon dealt with', fn: async () => { const why = await (await import('./stir437.mjs')).canary(); return why ? fail('a stirring dungeon dealt with', why, 'tools/police/stir437.mjs') : []; }},
  {name: 'a replay left hanging over the hall', guards: 'data:watched fights left and come back to', fn: async () => { const why = await (await import('./awayfight.mjs')).canary(); return why ? fail('a replay left hanging over the hall', why + '.', 'tools/police/awayfight.mjs') : []; }},
  {name: 'a hall raid lost to monsters', guards: 'sim:a hall raid lost to monsters', fn: async () => { const why = await (await import('./raidloss434.mjs')).canary(); return why ? fail('a hall raid lost to monsters', why, 'tools/police/raidloss434.mjs') : []; }},
  {name: 'the line at the gate', guards: 'sim:the line at the gate, and raiders who run only when losing', fn: async () => { const why = await (await import('./raidline437.mjs')).canary(); return why ? fail('the line at the gate', why, 'tools/police/raidline437.mjs') : []; }},
  {name: 'the fight\'s table in order', guards: 'data:the fight\'s meter: tips, shell, the top ten from four parties (the owner, 14 Dec)', fn: async () => (await (await import('./meter407.mjs')).canary()).length ? [] : fail('the fight\'s table in order', 'rows kept in their first places while their numbers go on were not caught', 'tools/police/meter407.mjs')},
  {name: 'another guild\'s raiders whole', guards: 'sim:another guild\'s raiders fight whole', fn: async () => { const why = await (await import('./raiders434.mjs')).canary(); return why ? fail('another guild\'s raiders whole', why, 'tools/police/raiders434.mjs') : []; }},
  {name: 'a recruit nobody asked for', guards: 'sim:a recruit along to learn in a low dungeon', fn: async () => { const why = await (await import('./lowdungeons.mjs')).canary(); return why ? fail('a recruit nobody asked for', why, 'tools/police/lowdungeons.mjs') : []; }},
  {name: 'a master that gives way', guards: 'sim:weak monsters know the Company', fn: async () => { const why = await (await import('./lowdungeons.mjs')).cowCanary(); return why ? fail('a master that gives way', why, 'tools/police/lowdungeons.mjs') : []; }},
  {name: 'a misfit matched to the party', guards: 'sim:something that does not belong', fn: async () => { const why = await (await import('./lowdungeons.mjs')).misCanary(); return why ? fail('a misfit matched to the party', why, 'tools/police/lowdungeons.mjs') : []; }},
  {name: 'a party nobody asked for', guards: 'sim:parties brought along to a dungeon (438)', fn: async () => { const why = await (await import('./bring438.mjs')).canary(); return why ? fail('a party nobody asked for', why, 'tools/police/bring438.mjs') : []; }},
  {name: 'everyone holds the hall', guards: 'sim:who holds the hall: the fewest who make it a fair fight (441)', fn: async () => { const why = await (await import('./line441.mjs')).canary(); return why ? fail('everyone holds the hall', why, 'tools/police/line441.mjs') : []; }},
  {name: 'Alastair struck down, or out of his sickbed', guards: 'sim:Alastair badly hurt: he leaves on his feet and keeps to his bed (441)', fn: async () => (await EMER.canaryBed()) ? [] : fail('Alastair struck down, or out of his sickbed', 'Alastair struck down in a hunt, or up and about while badly hurt, was not caught.', 'tools/police/emeritus.mjs')},
  {name: 'a squad home sooner than its road', guards: 'sim:rivals drawn to the Company\'s dungeon', fn: async () => { const why = await (await import('./follow127.mjs')).roadCanary(); return why ? fail('a squad home sooner than its road', why + '.', 'tools/police/follow127.mjs') : []; }},
  {name: 'a squad called home that follows the Company in', guards: 'live:a squad that follows the Company in', fn: async () => (await (await import('./others110.mjs')).lateCanary()) ? [] : fail('a squad called home that follows the Company in', 'a squad its guild had called home was let in after the Company.', 'tools/police/others110.mjs')},
  {name: 'a raid worked out by other inputs', guards: 'sim:a raid worked out while the warband rides', fn: async () => { const why = await (await import('./ride448.mjs')).canary(); return why ? fail('a raid worked out by other inputs', why) : []; }},
  {name: 'a raid on the hall ended by other inputs', guards: 'sim:a raid on the hall worked out as it plays', fn: async () => { const why = await (await import('./ride448.mjs')).hallCanary(); return why ? fail('a raid on the hall ended by other inputs', why) : []; }},
  {name: 'a raid weighed for other defenders', guards: 'sim:the Steward weighs a raid ahead of his hour', fn: async () => { const why = await (await import('./ride448.mjs')).readCanary(); return why ? fail('a raid weighed for other defenders', why) : []; }},
  {name: 'a dungeon never fought in marching on the hall', guards: 'sim:only a dungeon the guild has fought in marches', fn: async () => { const why = await (await import('./monraid430.mjs')).foughtCanary(); return why ? fail('a dungeon never fought in marching on the hall', why, 'tools/police/monraid430.mjs') : []; }},
  {name: 'monsters at the hall', guards: 'sim:monsters at the hall, from the first warning to mended rooms', fn: async () => { const why = await (await import('./monraid430.mjs')).canary(); return why ? fail('monsters at the hall', why, 'tools/police/monraid430.mjs') : []; }},
  {name: 'a flat cloud and a box over the map', guards: 'data:the map\'s taps and clouds: the row pans, no box, no straight cut', fn: async () => { const why = (await import('./maptap432.mjs')).canary(); return why ? fail('a flat cloud and a box over the map', why + '.', 'tools/police/maptap432.mjs') : []; }},
  {name: 'a squad named as another guild is, or badly said', guards: 'data:the squads\' names: no clash, no repeat, plain grammar (433)', fn: async () => (await (await import('./squadnames433.mjs')).canary()) ? [] : fail('the squads\' names', 'a squad with a rival guild\'s name, or "No Quarter come home", was not caught.', 'tools/police/squadnames433.mjs')},
  {name: 'a lost dungeon that pays', guards: 'data:a lost dungeon costs renown (430)', fn: async () => (await (await import('./lost430.mjs')).canary()) ? [] : fail('a lost dungeon', 'a dungeon lost that paid renown, or cost near what a win pays, was not caught.', 'tools/police/lost430.mjs')},
  {name: 'a bridge lifted with people on it', guards: 'data:the new places (iq-m5-426)', fn: async () => (await (await import('./newplaces426.mjs')).canary()).length ? [] : fail('a bridge lifted with people on it', 'a bridge that lifts with people on it was not caught.', 'tools/police/newplaces426.mjs')},
  {name: 'the forward camp lasts', guards: 'sim:the forward camp lasts, no raid calls the Company home', fn: async () => { const why = await (await import('./camplast.mjs')).canary(); return why ? fail('the forward camp lasts', why, 'tools/police/camplast.mjs') : []; }},
  {name: 'mist laid in rows', guards: 'data:the mist lies in banks (iq-m5-424)', fn: async () => (await import('./mist424.mjs')).canary().length ? [] : fail('mist laid in rows', 'one picture laid in rows was not caught.', 'tools/police/mist424.mjs')},
  {name: 'nobody held nose to nose', guards: 'live:nobody held nose to nose (iq-m5-289)', fn: () => heldCanary()},
  {name: 'every gear name its own', guards: 'static:every gear name its own (iq-m5-302)', fn: async () => (await (await import('./gearnames.mjs')).canary()) ? [] : fail('every gear name its own', 'a set piece planted with another piece\'s name was not caught.', 'tools/police/gearnames.mjs')},
  {name: 'one whole set at a time', guards: 'sim:the chase for sets: copies, refits, renewing, the Steward\'s plan (iq-m5-303)', fn: async () => (await (await import('./chase303.mjs')).canary()) ? [] : fail('one whole set at a time', 'two whole sets\' powers at once were not caught.', 'tools/police/chase303.mjs')},
  {name: 'a unique never held twice', guards: 'sim:a played guild\'s pieces each named once (iq-m5-304)', fn: async () => (await (await import('./gearnames.mjs')).savedCanary()) ? [] : fail('a unique never held twice', 'two Emberwakes left as they were were not caught.', 'tools/police/gearnames.mjs')},
  {name: 'no old set bonus lost', guards: 'data:the five types of hero, no old bonus lost (iq-m5-302)', fn: async () => (await (await import('./types302.mjs')).canary()) ? [] : fail('no old set bonus lost', 'the Rimewalker without its bards was not caught.', 'tools/police/types302.mjs')},
  {name: 'the hall lives', guards: 'live:the hall lives: own hours, own beds, a redress nobody drops their work for (iq-m5-435)', fn: async () => { const why = await (await import('./hall435.mjs')).canary(); return why ? fail('the hall lives', why, 'tools/police/hall435.mjs') : []; }},
  {name: 'everyone walks the whole road', guards: 'live:everyone walks the whole road: the hall by day (27 Dec)', fn: async () => { const W = await import('./wholeroad.mjs'), bad = q => q.some(f => f.sev === 'error'), A = bad(await W.raids({sim: true}, 'guild')), B = bad(await W.people({sim: true}, 'night')); return A && B ? [] : fail('everyone walks the whole road', `raiders (${A ? 'caught' : 'let by'}) or heroes (${B ? 'caught' : 'let by'}) seen first or last by the gate were let by.`, 'tools/police/wholeroad.mjs'); }},
  {name: 'a haywain in the barn door', guards: 'world:towns\' placement: nothing on another, no seat facing a thing, each piece on the nearest spot its rule allows (place4)', fn: async () => { const why = await (await import('./place4.mjs')).canary(); return why ? fail('a haywain in the barn door', why, 'tools/police/place4.mjs') : []; }},
  {name: 'the realm map cut at its edge', guards: 'sim:the realm map fills when zoomed out: in Node', fn: async () => (await (await import('./realmholes292.mjs')).edges((i, j) => i >= 0 && j <= 17)).some(f => f.sev === 'error') ? [] : fail('the realm map cut at its edge', 'land cut off at the map\'s edge was not caught.', 'tools/police/realmholes292.mjs')},
  {name: 'a realm map only looked at paints ahead for ever on a full chip', guards: 'sim:the realm map fills when zoomed out: in Node', fn: async () => (await (await import('./realmholes292.mjs')).rest(true)).some(f => f.sev === 'error') ? [] : fail('a realm map only looked at paints ahead for ever on a full chip', 'pieces painted again and again while nothing moves', 'tools/police/realmholes292.mjs rest')},
  {name: 'the towns live', guards: 'live:the towns live: own hours, own doors, errands by day, the square never past its cap (iq-m5-436)', fn: async () => { const why = await (await import('./towns436.mjs')).canary(); return why ? fail('the towns live', why, 'tools/police/towns436.mjs') : []; }},
  {name: 'the big events', guards: 'live:the big events: a crowd that comes, stands and goes home, never past its cap (iq-m5-443)', fn: async () => { const why = await (await import('./events443.mjs')).canary(); return why ? fail('the big events', why, 'tools/police/events443.mjs') : []; }},
  {name: 'the camps live', guards: 'live:the camps live: own hours, meals by the fire, guests by the road, nobody leaps into bed (iq-m5-445)', fn: async () => { const why = await (await import('./camps445.mjs')).canary(); return why ? fail('the camps live', why, 'tools/police/camps445.mjs') : []; }},
  {name: 'tables and eating rooms', guards: 'world:eating rooms: what belongs in each, no plain back to the eye, a seat at every table (437)', fn: async () => { const why = await (await import('./tables437.mjs')).canary(); return why ? fail('tables and eating rooms', why, 'tools/police/tables437.mjs') : []; }},
  {name: 'bunks in their places', guards: 'world:bunks in their places and slept in (iq-m5-335p)', fn: async () => (await (await import('./bunks335p.mjs')).canary()) ? [] : fail('bunks in their places', 'a bunk drawn over the locker beside its head, a night with everyone in the Barracks and the Bunkhouse empty, or a captain\'s room lent while a bunk stood free, was not caught.', 'tools/police/bunks335p.mjs')},
  {name: 'rooms bare till built', guards: 'live:building sites: the plot dressed, walls rising, builders at work', fn: async () => (await (await import('./build206.mjs')).canary()) ? [] : fail('rooms bare till built', 'a forge at stage 4 with its walls hung as if finished was not caught.', 'tools/police/build206.mjs')},
  {name: 'fights with weight', guards: 'data:fights with weight: numbers only for big hits, crits and kills (iq-m5-342)', fn: async () => (await (await import('./weight342.mjs')).canary()) ? [] : fail('fights with weight', 'the old numbers (every blow shown) were not caught.', 'tools/police/weight342.mjs')},
  {name: 'a Company stuck in an epic', guards: 'data:epic journeys: nobody stuck for good, beaten or at the trailhead (459)', fn: async () => { const why = await (await import('./epics.mjs')).canaryStuck(); return why ? fail('a Company stuck in an epic', why, 'tools/police/epics.mjs') : []; }},
  {name: 'a party of six against its master', guards: 'data:epic journeys: the epics, words, tips, the director', fn: async () => (await (await import('./epics.mjs')).sizeFaults({hp: 1.5, dmg: 1.25, boss: 1.75, bossDmg: 1.75})).length ? [] : fail('a party of six against its master', 'the old growth (1.75) that beat six in Karrowdeep was not caught.')},
  {name: 'a great hall of one-cell pieces', guards: 'data:every rival\'s great hall laid in whole pieces, never one-cell tables or goods (R8)', fn: async () => (await R8.canaryPieces()) ? [] : fail('a great hall of one-cell pieces', 'a trading floor of one-cell crates and a hall of one-cell tables were not caught.', 'tools/police/r8.mjs')},
  {name: 'a Counting House door left unguarded', guards: 'sim:the Counting House: its pieces, its door never unguarded, the Steward at his desk (RAID-HALL)', fn: async () => (await (await import('./counting.mjs')).canary()) ? [] : fail('a Counting House door left unguarded', 'a door left with nobody at it at the turn of the watch was not caught.', 'tools/police/counting.mjs')},
  {name: 'a treasure room with its own door', guards: 'data:raids through the great hall: the treasure room behind it, the defence spread (RAID-HALL)', fn: async () => (await (await import('./raidhall.mjs')).canary()) ? [] : fail('a treasure room with its own door', 'a treasure room reached without crossing the great hall was not caught.', 'tools/police/raidhall.mjs')},
  {name: 'a war fought by stamped ranks', guards: 'data:the war\'s field: ranks like people, the lull\'s work', fn: async () => (await (await import('./warfield452.mjs')).canary()) ? [] : fail('a war fought by stamped ranks', 'a ruled block all in one stance, or a war\'s screen that closes a sheet as it draws, was not caught.', 'tools/police/warfield452.mjs')},
  {name: 'a host awake all at once', guards: 'live:the harder dungeons: hosts in ranks, pairs on the stairs, floors that change', fn: async () => (await import('./harder455.mjs')).canary() ? [] : [{text: 'a host awake at once, a lone keeper and a floor with no way through were not caught'}]},
  {name: 'a hunt and a climb settled by a roll', guards: 'live:other guilds by their strength: hunts fought, climbs by level and gear, no roll', fn: async () => { const L = (await (await import('./strength454.mjs')).canary()).map(o => o.text || o.msg || JSON.stringify(o)); return ['same climb', 'same hunt'].every(w => L.some(t => t.includes(w))) ? [] : [{text: 'a roll was not caught'}]; }},
  {name: 'a stop too full, and two alike', guards: 'live:the stops on an epic journey: a place each, and the hours there', fn: async () => (await (await import('./epicrests453.mjs')).canary()).filter(o => /same place|past the 16/.test(o.text || o.msg || JSON.stringify(o))).length > 1 ? [] : fail('a stop too full, and two alike', 'a crowd past the limit or two stops alike went unseen.', 'tools/police/epicrests453.mjs')},
  {name: 'a host all there at once', guards: 'live:the war, before and after: who comes, the nights, the field', fn: async () => (await (await import('./warcamp451.mjs')).canary()).length ? [] : fail('a host all there at once', 'a whole host on its ground from the first hour was not caught.', 'tools/police/warcamp451.mjs')},
  {name: 'a road view that writes to the journey', guards: 'live:on the road with the Company: watching writes nothing, what is met ends as settled', fn: async () => await (await import('./roadwalk.mjs')).canary() ? [] : fail('a road view that writes to the journey', 'a view that wrote to the trip was not caught.', 'tools/police/roadwalk.mjs')},
  {name: 'a village that never reads the beast near it', guards: 'live:the great beasts, living: their hours, who flees, the village near one', fn: async () => (await (await import('./beastlife450.mjs')).canary()).length ? [] : fail('a village that never reads the beast near it', 'a village going on as ever with a great beast near was not caught.', 'tools/police/beastlife450.mjs')},
  {name: 'a Foot that does not read who is up the tower', guards: 'live:the Foot, living: who climbs, the lift, the stone, the evenings', fn: async () => (await (await import('./foot447.mjs')).canary()).length ? [] : fail('a Foot that does not read who is up the tower', 'a guild\'s party never seen going up its climb was not caught.', 'tools/police/foot447.mjs')},
  {name: 'a landing nobody can cross, and two laid alike', guards: 'data:the tower\'s landings: every stop can be walked, no two alike', fn: async () => (await (await import('./landings449.mjs')).canary()).length ? [] : fail('a landing nobody can cross, and two laid alike', 'neither fault was caught.', 'tools/police/landings449.mjs')},
  {name: 'a tower gap over a passage, a pennant nobody earned', guards: 'data:the tower\'s floors: gaps in the far wall, and who has been here', fn: async () => (await (await import('./towerfloors448.mjs')).canary()).length ? [] : fail('a tower gap over a passage, a pennant nobody earned', 'neither fault was caught.', 'tools/police/towerfloors448.mjs')},
  {name: 'a Foot with a guild\'s plot taken away', guards: 'world:a plot for every climbing guild at the Foot (FOOT-PLOTS, the art pass of 11 Dec)', fn: async () => (await (await import('./footplots.mjs')).canary()).length ? [] : fail('a Foot with a plot taken away', 'a Foot laying 13 plots was not caught.', 'tools/police/footplots.mjs')},
  {name: 'a forge page that promises too much', guards: 'data:the forge from a hero: what helps, best first, and it gives what it says (442)', fn: async () => await (await import('./forgehelp434.mjs')).canary() ? [] : fail('a forge page that promises too much', 'a temper said to give a point more than it does was not caught.', 'tools/police/forgehelp434.mjs')},
  {name: 'a forge that makes another piece than the design', guards: 'data:three designs before you pay: the same till the month turns, and made as drawn (442)', fn: async () => await (await import('./forgehelp434.mjs')).designsCanary() ? [] : fail('a forge that makes another piece than the design', 'a piece unlike the design ordered was not caught.', 'tools/police/forgehelp434.mjs designs')},
  {name: 'a reforge that never asks', guards: 'data:a reforge keeps the old bonus or the new, never without asking (442)', fn: async () => await (await import('./forgehelp434.mjs')).keepsCanary() ? [] : fail('a reforge that never asks', 'a new bonus put on without asking was not caught.', 'tools/police/forgehelp434.mjs keeps')},
  {name: 'an order lost on the road', guards: 'data:work ordered for a hero who is away waits for them (442)', fn: async () => await (await import('./forgehelp434.mjs')).awaysCanary() ? [] : fail('an order lost on the road', 'an order whose piece came home as a copy was lost, unseen.', 'tools/police/forgehelp434.mjs aways')},
  {name: 'a hero nobody can pick', guards: 'data:the forge\'s hero picker: everyone once, squad by squad, found by name (442)', fn: async () => await (await import('./forgehelp434.mjs')).pickerCanary() ? [] : fail('a hero nobody can pick', 'a hero left out of the forge\'s picker was not caught.', 'tools/police/forgehelp434.mjs')},
  {name: 'a wall broken beside a hidden way', guards: 'world:the natural floors, and walls broken where they may be (world growth 5)', fn: async () => await (await import('./caves429.mjs')).canary() ? [] : fail('a wall broken beside a hidden way', 'a breach by a hidden way was not caught.', 'tools/police/caves429.mjs')},
  {name: 'a gate hung where a barrow stands', guards: 'world:yards and city walls by country, gates only where there is a way (world growth 6)', fn: async () => await (await import('./bounds430.mjs')).canary() ? [] : fail('a gate hung where a barrow stands', 'a gate with something standing in its way was not caught.', 'tools/police/bounds430.mjs')},
  {name: 'a villa on a poor plot', guards: 'world:homes by country and by means, each on a plot that suits it (world growth 4)', fn: async () => await (await import('./homes428.mjs')).canary() ? [] : fail('a villa on a poor plot', 'a rich house on a poor home\'s plot was not caught.', 'tools/police/homes428.mjs')},
  {name: 'a vault with its chest and both heaps', guards: 'world:the vault\'s chest in its vault, in place of a heap of its gold', fn: async () => await (await import('./vaultchest431.mjs')).canary() ? [] : fail('a vault with its chest and both heaps', 'a vault that pays more for its chest was not caught.', 'tools/police/vaultchest431.mjs')},
  {name: 'a doorway at a secret room', guards: 'world:a dungeon\'s doorways, its chest and its traps as they were left (world growth 3)', fn: async () => await (await import('./doors427.mjs')).canary() ? [] : fail('a doorway at a secret room', 'a doorway that gives a secret room away was not caught.', 'tools/police/doors427.mjs')},
  {name: 'a set\'s piece hidden on its stand', guards: 'data:a set\'s showpiece and its moments', fn: async () => await (await import('./setshow.mjs')).canary() ? [] : fail('a set\'s piece hidden on its stand', 'a piece hardly drawn was not caught.', 'tools/police/setshow.mjs')},
  {name: 'a tree like a cut-out', guards: 'world:trees that grow where they stand, no two neighbours alike (462)', fn: async () => await (await import('./trees462.mjs')).canary() ? [] : fail('a tree like a cut-out', 'a flat triangle on a post was not caught.', 'tools/police/trees462.mjs')},
  {name: 'open ground tiled cell by cell', guards: 'world:the open country\'s own grounds, never cut along a cell (world growth 2)', fn: async () => await (await import('./openland426.mjs')).canary() ? [] : fail('open ground tiled cell by cell', 'ground cut along its cells was not caught.', 'tools/police/openland426.mjs')},
  {name: 'a path worn into a secret room', guards: 'world:a dungeon\'s floor in its own stone, hiding what is hidden (world growth 1)', fn: async () => await (await import('./paving425.mjs')).canary() ? [] : fail('a path worn into a secret room', 'a floor that gives a secret room away was not caught.', 'tools/police/paving425.mjs')},
  {name: 'a snow patch cut to its cell', guards: 'world:ground overlays never cut to their cell (GROUND-NOCUT, the art pass of 11 Dec)', fn: async () => (await import('./groundcut.mjs')).canary() ? [] : fail('a snow patch cut to its cell', 'a cell\'s plain diamond or a plain square on the ground was not caught.', 'tools/police/groundcut.mjs')},
  {name: 'a cell-checker ground', guards: 'tools:the ground never square: no cell patches or checker (GROUND-NOSQ)', fn: async () => (await import('./groundsq.mjs')).canary() ? [] : fail('a cell-checker ground', 'a ground laid cell by cell was not caught.', 'tools/police/groundsq.mjs')},
  {name: 'an open-air dungeon on one flat colour', guards: 'world:the open country round a dungeon under the sky (447)', fn: async () => (await (await import('./groundedge.mjs')).skyCanary()) ? [] : fail('an open-air dungeon on one flat colour', 'no country laid round a dungeon under the open sky was not caught.', 'tools/police/groundedge.mjs')},
  {name: 'a seam along the edge of a map', guards: 'world:the ground past the edge of a map with no seam', fn: async () => (await (await import('./groundedge.mjs')).canary()) ? [] : fail('a seam along the edge of a map', 'the country past the edge an eighth darker, or a hairline of it left bare, was not caught')},
  {name: 'joining a town\'s happening', guards: 'data:joining a town\'s happening (iq-m5-403)', fn: async () => (await (await import('./towns403.mjs')).canary()) ? [] : fail('joining a town\'s happening', 'a coin flip deciding the tourney was not caught.', 'tools/police/towns403.mjs')},
  {name: 'a kept piece laid from an emptied picture', guards: 'data:the still frame kept on the graphics chip, pixel for pixel (413)', fn: async () => (await import('./still413.mjs')).canary() ? [] : fail('a kept piece laid from an emptied picture', 'a picture emptied or painted over with nothing said of it was not caught.', 'tools/police/still413.mjs')},
  {name: 'a folding screen across its row', guards: 'data:folding screens along their row (424)', fn: async () => (await (await import('./hallrooms.mjs')).screensCanary()) ? [] : fail('a folding screen across its row', 'a panel turned across its partition was not caught.', 'tools/police/hallrooms.mjs')},
  {name: 'a camp\'s kit on open floor', guards: 'live:camping inside a long dungeon: every night played', fn: async () => { const why = (await import('./nightcamp130.mjs')).layCanary(); return why ? fail('a camp\'s kit on open floor', why + '.', 'tools/police/nightcamp130.mjs') : []; }},
  {name: 'a view painted again each frame', guards: 'data:what is on the screen never let go for room, and the rain laid in strips (433)', fn: async () => (await import('./stores433.mjs')).canary() ? [] : fail('a view painted again each frame', 'a store that let go of what was still to be drawn this frame was not caught.', 'tools/police/stores433.mjs')},
  {name: 'calmer numbers', guards: 'data:calmer numbers (iq-m5-287)', fn: async () => (await (await import('./calm287.mjs')).canary()) ? [] : fail('calmer numbers', 'the old numbers (one for every blow, a 0 for an immune or dodged one) were not caught.', 'tools/police/calm287.mjs')},
  {name: 'a line lost in the start page\'s picture', guards: 'data:the start page\'s lines stand clear of its pictures (441)', fn: async () => (await import('./words441.mjs')).startCanary() ? [] : fail('a line lost in the start page\'s picture', 'the line under the title drawn with no edge, on snow, was not caught.', 'tools/police/words441.mjs')},
  {name: 'a light past a pressed button\'s edges', guards: 'data:a press lights the button alone (441)', fn: async () => { const r = (await import('./press441.mjs')).canary(); return r === true ? [] : fail('a light past a pressed button\'s edges', r, 'tools/police/press441.mjs'); }},
  {name: 'dark letters smeared by their shadow', guards: 'static:no dark shadow under dark letters (441)', fn: async () => (await (await import('./words441.mjs')).darkCanary()) ? [] : fail('dark letters smeared by their shadow', 'a dark shadow under dark letters was not caught.', 'tools/police/words441.mjs')},
  {name: 'a big line of its own', guards: 'static:big text only from its one drawer (433)', fn: async () => (await import('./bigtext433.mjs')).canary() ? [] : fail('a big line of its own', 'large text typed in the browser\'s font, or written under a scale, was not caught.', 'tools/police/bigtext433.mjs')},
  {name: 'WEAR IT for better pieces only', guards: 'data:the item page: WEAR IT, better or worse, or why not (433)', fn: async () => (await (await import('./gear433.mjs')).wear({betterOnly: true})).some(e => e.sev === 'error') ? [] : fail('WEAR IT for better pieces only', 'a page with no WEAR IT for a worse piece was not caught.', 'tools/police/gear433.mjs')},
  {name: 'an order to wear forgotten', guards: 'data:the item page: WEAR IT WHEN HOME kept, and off again (433)', fn: async () => (await (await import('./gear433.mjs')).later({lost: true})).some(e => e.sev === 'error') ? [] : fail('an order to wear forgotten', 'a piece ordered onto a hero that never goes on was not caught.', 'tools/police/gear433.mjs')},
  {name: 'a choice undone by what the guild had', guards: 'data:the item page: a later, better piece over your choice (433)', fn: async () => (await (await import('./gear433.mjs')).newer({frozen: true})).some(e => e.sev === 'error') ? [] : fail('a choice undone by what the guild had', 'a choice swapped straight back for a piece already in the stash was not caught.', 'tools/police/gear433.mjs')},
  {name: 'a set piece sold like any other', guards: 'data:the guild\'s only copy of a set piece never lost on the road (433)', fn: async () => (await (await import('./gear433.mjs')).kept({plain: true})).some(e => e.sev === 'error') ? [] : fail('a set piece sold like any other', 'an epic set piece treated as a plain one was not caught.', 'tools/police/gear433.mjs')},
  {name: 'a finished set put on piece by piece', guards: 'data:a finished set rides out whole to its hero (433)', fn: async () => (await (await import('./gear433.mjs')).whole({single: true})).some(e => e.sev === 'error') ? [] : fail('a finished set put on piece by piece', 'a set weighed one piece at a time was not caught.', 'tools/police/gear433.mjs')},
  {name: 'rares left in the stash', guards: 'data:gear for the whole guild (453)', fn: async () => (await (await import('./geared452.mjs')).canary()) ? [] : fail('rares left in the stash', 'gear handed out only as the Company sets out was not caught.', 'tools/police/geared452.mjs')},
  {name: 'ranks nobody can tell apart', guards: 'data:exalted, and ranks that matter (453)', fn: async () => (await (await import('./exalted452.mjs')).canary()) ? [] : fail('ranks nobody can tell apart', 'a flat ladder of ranks, or a load that weakens a piece, was not caught.', 'tools/police/exalted452.mjs')},
  {name: 'a squad keeping what the Company needs', guards: 'data:a squad\'s finds seen by the Company first (433)', fn: async () => (await (await import('./gear433.mjs')).bags({never: true})).some(e => e.sev === 'error') ? [] : fail('a squad keeping what the Company needs', 'a find the Company needs left with the squad was not caught.', 'tools/police/gear433.mjs')},
];
/* sleepers, sitters and the struck camp (tools/police/camp285.mjs): a sleeper head to foot, under the bed or beside it, a
   sitter behind a stump or beside it, a camp left half struck must each be caught */
async function campCanary(M){ M = M || await import('./camp285.mjs'); const bad = await M.canary(); return bad.length ? fail('sleepers, sitters and the struck camp', bad.join('; ') + '.', 'tools/police/camp285.mjs') : []; }
/* monsters never stand about ignored (tools/police/ghostfoes289.mjs): a foe held beside the leader that neither side
   touches, and the old drawing of the fallen (a foe fallen where the view never read its fall drawn standing for ever),
   must each be caught */
async function ghostCanary(G){ G = G || await import('./ghostfoes289.mjs'); const why = await G.canary(); return why ? fail('monsters never stand about ignored', why + '.', 'tools/police/ghostfoes289.mjs') : []; }
/* nobody held nose to nose (tools/police/held289.mjs): a leader held where he stands must be caught */
async function heldCanary(H){ H = H || await import('./held289.mjs'); const why = await H.canary(); return why ? fail('nobody held nose to nose', why + '.', 'tools/police/held289.mjs') : []; }
/* no hard edge in the light (tools/police/light424.mjs): a veil that is on or off must be caught */
async function lightCanary(L){ L = L || await import('./light424.mjs'); const why = await L.canary(); return why ? fail('no hard edge in the light', why + '.', 'tools/police/light424.mjs') : []; }
/* the canaries' own bodies, each taking the module it tests (for proving a canary bites: hand it a broken copy) */
export const BODIES = {straggleCanary, collideCanary, continuityCanary, tipsCanary, syntaxCanary, handbookCanary, handbookFormCanary, determinismCanary, waitfoesCanary, lairCanary, campCanary, ghostCanary, heldCanary, lightCanary};
